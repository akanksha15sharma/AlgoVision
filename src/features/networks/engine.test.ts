import { describe, it, expect } from 'vitest';
import { tree, graph, run, ready, code, type Algorithm } from './engine';
import { visualFrame } from './adapter';
import { layout } from '../structures/layout';
const finish = (m: ReturnType<typeof tree>, op: Algorithm, value?: number) => run(m, op, undefined, value).at(-1)!;
describe('tree traces', () => {
    for (const kind of ['binary', 'bst'] as const)
        for (const [op, expected] of Object.entries({ inorder: [1, 2, 3, 4, 5, 6, 7], preorder: [4, 2, 1, 3, 6, 5, 7], postorder: [1, 3, 2, 5, 7, 6, 4], level: [4, 2, 6, 1, 3, 5, 7] }))
            it(`${kind} ${op}`, () => { const m = tree(kind, '4,2,6,1,3,5,7'), copy = structuredClone(m), frames = run(m, op as Algorithm); expect(frames.at(-1)!.order).toEqual(expected); expect(m).toEqual(copy); for (const f of frames) {
                expect(f.line).toBeLessThan(code[op as Algorithm].length);
                expect(layout(visualFrame(f)).nodes.every(n => n.position.every(Number.isFinite))).toBe(true);
            } });
    it('supports sparse binary trees', () => expect(finish(tree('binary', '1,null,2,3'), 'inorder').order).toEqual([1, 3, 2]));
    for (const input of ['', '3', '3,2,1', '3,1,5,4,6'])
        it(`inserts into ${input || 'empty'}`, () => { const m = finish(tree('bst', input), 'insert', 7).model; expect(finish(m, 'inorder').order).toEqual([...input.split(',').filter(Boolean).map(Number), 7].sort((a, b) => a - b)); });
    for (const [input, value, expected] of [['4,2,6,1,3,5,7', 4, [1, 2, 3, 5, 6, 7]], ['4,2,6,1,3,5,7', 2, [1, 3, 4, 5, 6, 7]], ['4,2', 4, [2]], ['4', 4, []], ['4,2,6', 2, [4, 6]], ['4,2,6', 99, [2, 4, 6]]] as [
        string,
        number,
        number[]
    ][])
        it(`deletes ${value} from ${input}`, () => { const m = finish(tree('bst', input), 'delete', value).model; expect(finish(m, 'inorder').order).toEqual(expected); expect(m.edges.every(e => m.nodes.some(n => n.id === e.from) && m.nodes.some(n => n.id === e.to))).toBe(true); });
    it('preserves BST identity on duplicate insert', () => { const m = tree('bst', '2,1,3'); expect(finish(m, 'insert', 2).model).toEqual(m); });
    it('rejects malformed and orphan binary entries', () => { for (const value of ['null,2', '1,null,null,2', 'abc'])
        expect(() => tree('binary', value)).toThrow(); expect(() => tree('bst', '1,1')).toThrow(); });
    it('handles empty traversals and missing deletion', () => { for (const op of ['inorder', 'preorder', 'postorder', 'level', 'delete'] as Algorithm[])
        expect(finish(tree('bst', ''), op, 1).model.nodes).toHaveLength(0); });
});
describe('graph traces', () => {
    const make = () => graph('0,1,2,3,4', '0 1 4;0 2 1;2 1 2;1 3 1;2 3 5', true);
    it('BFS discovers once, in edge order', () => expect(run(make(), 'bfs', 0).at(-1)!.order).toEqual([0, 1, 2, 3]));
    it('DFS handles cycles', () => expect(run(graph('0,1,2', '0 1;1 2;2 0', true), 'dfs', 0).at(-1)!.order).toEqual([0, 1, 2]));
    it('Dijkstra relaxes and leaves disconnected distances infinite', () => { const result = run(make(), 'dijkstra', 0).at(-1)!; expect(result.distances).toEqual({ 0: 0, 1: 3, 2: 1, 3: 4, 4: Infinity }); expect(result.parents).toEqual({ 1: 2, 2: 0, 3: 1 }); });
    it('uses reverse undirected edges and zero weights', () => { const m = graph('0,1,2', '0 1 0;1 2 3', false); expect(run(m, 'dijkstra', 2).at(-1)!.distances).toEqual({ 0: 3, 1: 3, 2: 0 }); expect(run(m, 'bfs', 2).at(-1)!.order).toEqual([2, 1, 0]); });
    it('handles self loops and equal distance alternatives', () => { const m = graph('0,1,2', '0 0 0;0 1 1;0 2 1;1 2 0', true); expect(run(m, 'dijkstra', 0).at(-1)!.distances).toEqual({ 0: 0, 1: 1, 2: 1 }); });
    it('rejects invalid nodes, negative weights, missing endpoints and duplicates', () => { for (const args of [['0,0', ''], ['a', ''], ['0,1', '0 1 -1'], ['0,1', '0 2 1'], ['0,1', '0 1;1 0']])
        expect(() => graph(args[0], args[1], false)).toThrow(); expect(() => run(make(), 'bfs', 99)).toThrow(); });
    it('matches Floyd–Warshall distances over seeded graphs', () => { let seed = 123; const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; for (let trial = 0; trial < 20; trial++) {
        const n = 6, edges: string[] = [], d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 0 : Infinity));
        for (let i = 0; i < n; i++)
            for (let j = 0; j < n; j++)
                if (i !== j && random() < .35) {
                    const w = Math.floor(random() * 9);
                    edges.push(`${i} ${j} ${w}`);
                    d[i][j] = w;
                }
        for (let k = 0; k < n; k++)
            for (let i = 0; i < n; i++)
                for (let j = 0; j < n; j++)
                    d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
        const m = graph('0,1,2,3,4,5', edges.join(';'), true), copy = structuredClone(m);
        for (let i = 0; i < n; i++)
            expect(Object.values(run(m, 'dijkstra', i).at(-1)!.distances)).toEqual(d[i]);
        expect(m).toEqual(copy);
    } });
    it('creates empty and ready graphs', () => { const m = graph('', '', false); expect(ready(m)[0].line).toBe(-1); expect(run(m, 'bfs').at(-1)!.order).toEqual([]); });
});
