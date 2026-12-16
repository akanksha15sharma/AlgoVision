import { describe, it, expect } from 'vitest';
import { buildTrace, defaults, type Inputs } from './engine';
import { algorithms, catalog, type Algorithm } from './catalog';
import { callPositions, sceneFrame } from './adapter';
const trace = (algorithm: Algorithm, patch: Partial<Inputs> = {}) => buildTrace(algorithm, { ...defaults, ...patch });
const end = (algorithm: Algorithm, patch: Partial<Inputs> = {}) => trace(algorithm, patch).frames.at(-1)!;
describe('recursion correctness', () => {
    it.each([[0, 1], [1, 1], [4, 24], [10, 3628800]])('factorial(%i)', (n, expected) => expect(end('factorial', { n: String(n) }).result).toBe(expected));
    it.each([[0, 0], [1, 1], [2, 1], [5, 5], [8, 21]])('fibonacci(%i)', (n, expected) => expect(end('fibonacci', { n: String(n) }).result).toBe(expected));
    it('enumerates each subset exactly once including empty', () => { for (let n = 0; n <= 5; n++) {
        const values = Array.from({ length: n }, (_, i) => i - 2), f = end('subsets', { values: values.join(',') });
        expect(f.solutions).toHaveLength(2 ** n);
        expect(new Set(f.solutions.map(s => JSON.stringify(s))).size).toBe(2 ** n);
        expect(f.solutions).toContainEqual([]);
        for (const s of f.solutions)
            expect(s.every(v => values.includes(v))).toBe(true);
    } });
    it('enumerates all distinct permutations, including the empty permutation', () => { for (const [values, count] of [['', 1], ['1', 1], ['1,2,3', 6], ['-2,0,3,8', 24]] as [
        string,
        number
    ][]) {
        const f = end('permutations', { values });
        expect(f.solutions).toHaveLength(count);
        expect(new Set(f.solutions.map(s => JSON.stringify(s))).size).toBe(count);
        for (const p of f.solutions)
            expect([...p].sort((a, b) => a - b)).toEqual(values ? values.split(',').map(Number).sort((a, b) => a - b) : []);
    } });
    it.each([[1, 1], [2, 0], [3, 0], [4, 2], [5, 10]])('solves %i queens', (n, count) => { const f = end('queens', { n: String(n) }); expect(f.solutions).toHaveLength(count); for (const board of f.solutions) {
        expect(board).toHaveLength(n);
        expect(new Set(board).size).toBe(n);
        for (let i = 0; i < n; i++)
            for (let j = i + 1; j < n; j++)
                expect(Math.abs(board[i] - board[j])).not.toBe(j - i);
    } expect(f.board).toEqual([]); expect(f.stack).toEqual([]); });
});
describe('dynamic programming correctness', () => {
    it.each([[0, 1], [1, 1], [2, 2], [5, 8], [16, 1597]])('stairs(%i)', (n, expected) => expect(end('stairs', { n: String(n) }).result).toBe(expected));
    it('knapsack excludes reuse and reconstructs feasible items', () => { const f = end('knapsack', { weights: '2,3,4', values: '4,5,7', capacity: '6' }); expect(f.result).toBe(11); expect(f.chosen).toEqual([0, 2]); expect(end('knapsack', { weights: '2', values: '3', capacity: '4' }).result).toBe(3); expect(end('knapsack', { weights: '', values: '', capacity: '5' }).result).toBe(0); expect(end('knapsack', { capacity: '0' }).result).toBe(0); });
    it('matches brute force knapsack across capacities', () => { const weights = [1, 2, 4, 5], values = [2, 5, 7, 9]; for (let cap = 0; cap <= 12; cap++) {
        let best = 0;
        for (let mask = 0; mask < 16; mask++) {
            let w = 0, v = 0;
            for (let i = 0; i < 4; i++)
                if (mask & (1 << i)) {
                    w += weights[i];
                    v += values[i];
                }
            if (w <= cap)
                best = Math.max(best, v);
        }
        expect(end('knapsack', { weights: weights.join(','), values: values.join(','), capacity: String(cap) }).result).toBe(best);
    } });
    it('coin change supports impossible amounts, zero, and reusable coins', () => { expect(end('coins', { values: '2', amount: '3' }).result).toBe(-1); expect(end('coins', { values: '', amount: '0' }).result).toBe(0); expect(end('coins', { values: '', amount: '3' }).result).toBe(-1); const f = end('coins', { values: '1,3,4', amount: '6' }); expect(f.result).toBe(2); expect(f.chosen).toEqual([3, 3]); });
    it('coin change matches shortest breadth-first amount search', () => { for (let target = 0; target <= 15; target++) {
        const coins = [2, 3, 7], distance = new Map([[0, 0]]), q = [0];
        while (q.length) {
            const a = q.shift()!;
            for (const c of coins)
                if (a + c <= target && !distance.has(a + c)) {
                    distance.set(a + c, distance.get(a)! + 1);
                    q.push(a + c);
                }
        }
        expect(end('coins', { values: coins.join(','), amount: String(target) }).result).toBe(distance.get(target) ?? -1);
    } });
    it.each([['', 'ABC', 0], ['ABC', '', 0], ['ABC', 'DEF', 0], ['AAAA', 'AA', 2], ['ABCBDAB', 'BDCABA', 4], ['😀A', '😀B', 1]])('LCS of %s and %s', (a, b, length) => { const f = end('lcs', { a, b }); expect(f.result).toBe(length); expect([...f.sequence!]).toHaveLength(length); for (const text of [a, b]) {
        let i = 0;
        for (const c of text)
            if (c === [...f.sequence!][i])
                i++;
        expect(i).toBe(length);
    } });
    it('LCS matches exhaustive subsequence comparison', () => { for (const a of ['ABCA', 'BABA', 'CAB'])
        for (const b of ['ACA', 'BAAB', '']) {
            const subs = (s: string) => Array.from({ length: 1 << s.length }, (_, m) => [...s].filter((_, i) => m & (1 << i)).join(''));
            const set = new Set(subs(b));
            expect(end('lcs', { a, b }).result).toBe(Math.max(...subs(a).filter(s => set.has(s)).map(s => s.length)));
        } });
});
describe('trace and input contracts', () => {
    it.each(algorithms)('%s snapshots stay immutable and code/visual state stays synchronized', algorithm => { const input = { ...defaults }, before = { ...input }, t = buildTrace(algorithm, input), positions = callPositions(t); expect(input).toEqual(before); expect(t.frames[0].answer).toBeUndefined(); expect(t.frames.at(-1)!.answer).toBeTruthy(); expect(t.frames.at(-1)!.stack).toEqual([]); for (const f of t.frames) {
        expect(f.line).toBeGreaterThanOrEqual(-1);
        expect(f.line).toBeLessThan(catalog[algorithm].code.length);
        const scene = sceneFrame(f, positions);
        expect(scene.visual!.nodes.every(n => n.position.every(Number.isFinite))).toBe(true);
        expect(new Set(f.stack).size).toBe(f.stack.length);
        for (let i = 1; i < f.stack.length; i++)
            expect(f.calls[f.stack[i]].parent).toBe(f.stack[i - 1]);
        for (const dep of [...f.cells, ...f.dependencies, ...f.selected]) {
            const [r, c] = dep.split(':').map(Number);
            expect(f.table[r]?.[c]).not.toBeUndefined();
        }
    } if (t.frames.length > 1) {
        const finalMessage = t.frames.at(-1)!.message;
        t.frames[0].message = 'changed';
        expect(t.frames.at(-1)!.message).toBe(finalMessage);
    } });
    it.each([['factorial', { n: '11' }], ['factorial', { n: '-1' }], ['fibonacci', { n: '1.5' }], ['fibonacci', { n: '9' }], ['queens', { n: '0' }], ['queens', { n: '6' }], ['stairs', { n: '17' }], ['subsets', { values: '1,1' }], ['subsets', { values: '1,,2' }], ['permutations', { values: '1,2,3,4,5' }], ['knapsack', { weights: '1,2', values: '1' }], ['knapsack', { weights: '0', values: '3' }], ['knapsack', { values: '-1,2,3' }], ['coins', { values: '0,1' }], ['coins', { values: '2,2' }], ['coins', { amount: '21' }], ['lcs', { a: '123456789' }]] as [
        Algorithm,
        Partial<Inputs>
    ][])('rejects invalid %s input', (algorithm, patch) => expect(() => trace(algorithm, patch)).toThrow());
});
