import type { Frame } from './engine';
import { edgeKey } from './engine';
import type { LabFrame } from '../structures/engine';
import type { Point } from '../structures/layout';
export function visualFrame(frame: Frame): LabFrame {
    const m = frame.model, positions = new Map<number, Point>();
    let rank = 0;
    if (m.kind === 'graph')
        m.nodes.forEach((n, i) => { const angle = i / Math.max(1, m.nodes.length) * Math.PI * 2 - Math.PI / 2, r = Math.max(2.5, m.nodes.length * .25); positions.set(n.id, [Math.cos(angle) * r, 1, Math.sin(angle) * r]); });
    else {
        const walk = (id: number | undefined, depth: number) => { if (id === undefined)
            return; const n = m.nodes.find(n => n.id === id)!; walk(n.left, depth + 1); positions.set(id, [rank++ * 1.5, 1, -2 + depth * 1.8]); walk(n.right, depth + 1); };
        walk(m.root, 0);
        for (const p of positions.values())
            p[0] -= (rank - 1) * .75;
    }
    return { model: { kind: 'singly', items: m.nodes.map(n => ({ id: n.id, value: n.value })), capacity: 31, front: 0, nextId: m.nextId }, active: frame.active, line: frame.line, message: frame.message, reads: frame.visited.length, writes: 0, links: 0, status: 'done', visual: { slots: [], nodes: m.nodes.map(n => ({ id: n.id, value: n.value, slot: 0, position: positions.get(n.id)!, label: n.id === m.root ? 'root' : `#${n.id}`, active: frame.active.includes(n.id), floating: frame.visited.includes(n.id) })), edges: m.edges.map(e => ({ from: e.from, to: e.to, reverse: false, directed: m.directed, wrap: e.from === e.to, label: m.kind === 'graph' ? String(e.weight) : undefined, active: frame.edge === edgeKey(e.from, e.to) || (!m.directed && frame.edge === edgeKey(e.to, e.from)) })) } };
}
