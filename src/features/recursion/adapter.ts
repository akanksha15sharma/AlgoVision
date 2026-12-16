import type { Frame, Trace } from './engine';
import type { LabFrame } from '../structures/engine';
import type { Point } from '../structures/layout';
/** Compute the full call-tree layout once, so positions do not jump as calls appear. */
export function callPositions(trace: Trace): Map<number, Point> {
    const calls = trace.frames.at(-1)!.calls, children = new Map<number, number[]>();
    for (const c of calls)
        if (c.parent !== undefined) {
            const list = children.get(c.parent) ?? [];
            list.push(c.id);
            children.set(c.parent, list);
        }
    const positions = new Map<number, Point>();
    let leaf = 0;
    const place = (id: number): number => { const kids = children.get(id) ?? [], xs = kids.map(place), x = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : leaf++ * 2.1; positions.set(id, [x, 1, calls[id].depth * 1.8]); return x; };
    if (calls.length)
        place(0);
    for (const p of positions.values())
        p[0] -= Math.max(0, leaf - 1) * 1.05;
    return positions;
}
export function sceneFrame(frame: Frame, positions: Map<number, Point>): LabFrame {
    const table = frame.table.length > 0;
    const nodes = table ? frame.table.flatMap((row, r) => row.map((v, c) => ({ id: r * frame.columns.length + c, value: v === null ? 0 : Number.isFinite(v) ? v : -1, slot: c, position: [(c - (row.length - 1) / 2) * 1.5, 1, r * 1.7] as Point, label: `[${r},${c}]${v === null ? ' · unset' : v === Infinity ? ' · ∞' : ''}`, active: frame.cells.includes(`${r}:${c}`) || frame.dependencies.includes(`${r}:${c}`), tone: !frame.cells.includes(`${r}:${c}`) && frame.dependencies.includes(`${r}:${c}`) ? "dependency" as const : undefined, floating: frame.selected.includes(`${r}:${c}`) }))) : frame.calls.map(c => ({ id: c.id, value: c.id, slot: 0, position: positions.get(c.id)!, label: c.label, active: c.id === frame.active, floating: c.status === 'returned' }));
    return { model: { kind: 'array', items: nodes.map(n => ({ id: n.id, value: n.value })), capacity: nodes.length, front: 0, nextId: nodes.length }, active: nodes.filter(n => n.active).map(n => n.id), line: frame.line, message: frame.message, reads: frame.visits, writes: frame.writes, links: 0, status: 'done', visual: { nodes, slots: [], edges: table ? [] : frame.calls.filter(c => c.parent !== undefined).map(c => ({ from: c.parent!, to: c.id, reverse: false, wrap: false, active: frame.stack.includes(c.id) || c.id === frame.active })) } };
}
