export type Node = {
    id: number;
    value: number;
    left?: number;
    right?: number;
};
export type Edge = {
    from: number;
    to: number;
    weight: number;
};
export type Network = {
    kind: 'binary' | 'bst' | 'graph';
    nodes: Node[];
    edges: Edge[];
    root?: number;
    directed: boolean;
    nextId: number;
};
export type Algorithm = 'inorder' | 'preorder' | 'postorder' | 'level' | 'insert' | 'delete' | 'bfs' | 'dfs' | 'dijkstra';
export type Frame = {
    model: Network;
    active: number[];
    visited: number[];
    edge?: string;
    order: number[];
    distances: Record<number, number>;
    parents: Record<number, number>;
    frontier: number[];
    line: number;
    message: string;
};
export const edgeKey = (a: number, b: number) => `${a}:${b}`;
export const code: Record<Algorithm, string[]> = { inorder: ['if node is null: return', 'walk(left)', 'visit(node)', 'walk(right)'], preorder: ['if node is null: return', 'visit(node)', 'walk(left)', 'walk(right)'], postorder: ['if node is null: return', 'walk(left)', 'walk(right)', 'visit(node)'], level: ['queue = [root]', 'take first node', 'visit(node)', 'enqueue left and right children'], bfs: ['queue = [start]; mark discovered', 'take first vertex', 'visit(vertex)', 'discover and enqueue unseen neighbors'], dfs: ['mark vertex discovered', 'visit(vertex)', 'for each unseen neighbor', 'recurse(neighbor)'], dijkstra: ['dist[start] = 0; all others = infinity', 'select unsettled vertex with smallest distance', 'settle vertex', 'if dist[u] + weight < dist[v]: relax edge', 'record predecessor and new distance'], insert: ['start at root', 'compare value; choose left or right', 'reject duplicate or follow child', 'attach new node at null child'], delete: ['find value by BST comparisons', 'if two children: find inorder successor', 'replace value with successor value', 'splice node with zero or one child'] };
export function sync(m: Network) { if (m.kind !== 'graph')
    m.edges = m.nodes.flatMap(n => [n.left, n.right].filter((x): x is number => x !== undefined).map(to => ({ from: n.id, to, weight: 1 }))); }
export function tree(kind: 'binary' | 'bst', text: string): Network {
    const m: Network = { kind, nodes: [], edges: [], directed: true, nextId: 0 };
    if (!text.trim())
        return m;
    const tokens = text.split(',').map(t => t.trim());
    if (tokens.length > 31)
        throw Error('Use at most 31 tree entries.');
    const values = tokens.map(t => { if (t === 'null' && kind === 'binary')
        return null; if (!/^-?\d+$/.test(t) || Math.abs(Number(t)) > 999)
        throw Error('Use integers -999 to 999, and null for binary tree gaps.'); return Number(t); });
    if (kind === 'bst') {
        for (const value of values) {
            if (value === null)
                continue;
            if (m.nodes.some(n => n.value === value))
                throw Error('BST values must be unique.');
            const node = { id: m.nextId++, value };
            if (m.root === undefined) {
                m.root = node.id;
                m.nodes.push(node);
                continue;
            }
            let at = m.nodes.find(n => n.id === m.root)!;
            while (true) {
                const side = value < at.value ? 'left' : 'right';
                if (at[side] === undefined) {
                    at[side] = node.id;
                    m.nodes.push(node);
                    break;
                }
                at = m.nodes.find(n => n.id === at[side])!;
            }
        }
    }
    else {
        if (values[0] === null) {
            if (values.some(v => v !== null))
                throw Error('A nonempty tree needs a root.');
            return m;
        }
        const root = { id: m.nextId++, value: values[0]! };
        m.nodes.push(root);
        m.root = root.id;
        const queue = [root];
        let i = 1;
        while (queue.length && i < values.length) {
            const parent: Node = queue.shift()!;
            for (const side of ['left', 'right'] as const) {
                if (i >= values.length)
                    break;
                const value = values[i++];
                if (value !== null) {
                    const node = { id: m.nextId++, value };
                    parent[side] = node.id;
                    m.nodes.push(node);
                    queue.push(node);
                }
            }
        }
        if (values.slice(i).some(v => v !== null))
            throw Error('Entries have no reachable parent.');
    }
    sync(m);
    return m;
}
export function graph(nodesText: string, edgesText: string, directed: boolean): Network {
    const tokens = nodesText.trim() ? nodesText.split(',').map(t => t.trim()) : [];
    if (tokens.length > 20 || tokens.some(t => !/^\d+$/.test(t) || Number(t) > 999) || new Set(tokens.map(Number)).size !== tokens.length)
        throw Error('Use up to 20 unique node IDs, integers 0–999.');
    const nodes = tokens.map(t => ({ id: Number(t), value: Number(t) })), edges: Edge[] = [], keys = new Set<string>();
    for (const row of edgesText.split(/[;\n]/).filter(t => t.trim())) {
        const parts = row.trim().split(/[ ,]+/);
        if (parts.length < 2 || parts.length > 3 || parts.some(t => !/^\d+(\.\d+)?$/.test(t)))
            throw Error('Each edge: from to weight; separate edges with semicolons. Weights must be nonnegative.');
        const [from, to, weight = 1] = parts.map(Number);
        if (!nodes.some(n => n.id === from) || !nodes.some(n => n.id === to) || !Number.isFinite(weight) || weight > 999)
            throw Error('Edges need existing endpoints and weights 0–999.');
        const key = directed ? edgeKey(from, to) : edgeKey(Math.min(from, to), Math.max(from, to));
        if (keys.has(key))
            throw Error('Duplicate edges are not supported.');
        keys.add(key);
        edges.push({ from, to, weight });
    }
    return { kind: 'graph', nodes, edges, directed, nextId: 1000 };
}
export function ready(model: Network): Frame[] { return [{ model: structuredClone(model), active: [], visited: [], order: [], distances: {}, parents: {}, frontier: [], line: -1, message: 'Choose an operation and run the walkthrough.' }]; }
export function run(source: Network, algorithm: Algorithm, start?: number, value?: number): Frame[] {
    const model = structuredClone(source), frames: Frame[] = [], visited: number[] = [], order: number[] = [], distances: Record<number, number> = {}, parents: Record<number, number> = {}, frontier: number[] = [];
    const emit = (message: string, line: number, active: number[] = [], edge?: string) => frames.push({ model: structuredClone(model), active: [...active], visited: [...visited], order: [...order], distances: { ...distances }, parents: { ...parents }, frontier: [...frontier], line, message, edge });
    const byId = new Map(model.nodes.map(n => [n.id, n]));
    const node = (id: number) => byId.get(id)!;
    if (algorithm === 'insert' || algorithm === 'delete') {
        if (model.kind !== 'bst')
            throw Error('Editing by value requires a BST.');
        if (!Number.isInteger(value) || Math.abs(value!) > 999)
            throw Error('Value must be an integer -999 to 999.');
        emit('Start at the root.', 0);
        let at = model.root, parent: Node | undefined, side: 'left' | 'right' = 'left';
        while (at !== undefined && node(at).value !== value) {
            const n = node(at);
            emit(`Compare ${value} with ${n.value}.`, algorithm === 'insert' ? 1 : 0, [at]);
            parent = n;
            side = value! < n.value ? 'left' : 'right';
            at = n[side];
        }
        if (algorithm === 'insert') {
            if (at !== undefined) {
                emit('Duplicate value: BST unchanged.', 2, [at]);
                return frames;
            }
            if (model.nodes.length >= 31)
                throw Error('The lab supports at most 31 nodes.');
            const n = { id: model.nextId++, value: value! };
            model.nodes.push(n);
            if (parent)
                parent[side] = n.id;
            else
                model.root = n.id;
            sync(model);
            emit(`Attach ${value} at the empty child position.`, 3, [n.id]);
            return frames;
        }
        if (at === undefined) {
            emit('Value not found. BST unchanged.', 0);
            return frames;
        }
        let target = node(at);
        emit(`Found ${value}.`, 0, [at]);
        if (target.left !== undefined && target.right !== undefined) {
            let successor = node(target.right), sp = target;
            emit('Two children: find the minimum in the right subtree.', 1, [successor.id]);
            while (successor.left !== undefined) {
                sp = successor;
                successor = node(successor.left);
                emit('Follow left to the inorder successor.', 1, [successor.id]);
            }
            target.value = successor.value;
            emit(`Copy successor value ${successor.value}.`, 2, [target.id, successor.id]);
            parent = sp;
            side = sp.left === successor.id ? 'left' : 'right';
            target = successor;
        }
        const child = target.left ?? target.right;
        if (parent)
            parent[side] = child;
        else
            model.root = child;
        model.nodes = model.nodes.filter(n => n.id !== target.id);
        sync(model);
        emit('Splice the node and reconnect its surviving child, if any.', 3, child === undefined ? [] : [child]);
        return frames;
    }
    if (model.kind === 'graph' && !['bfs', 'dfs', 'dijkstra'].includes(algorithm))
        throw Error('Choose a graph algorithm.');
    if (model.kind !== 'graph' && !['inorder', 'preorder', 'postorder', 'level'].includes(algorithm))
        throw Error('Choose a tree traversal.');
    const root = model.kind === 'graph' ? start : model.root;
    if (root === undefined) {
        emit('The structure is empty.', 0);
        return frames;
    }
    if (!model.nodes.some(n => n.id === root))
        throw Error('Choose an existing start node.');
    const adjacency = new Map<number, {
        to: number;
        weight: number;
    }[]>(model.nodes.map(n => [n.id, []]));
    for (const e of model.edges) {
        adjacency.get(e.from)!.push({ to: e.to, weight: e.weight });
        if (!model.directed && e.from !== e.to)
            adjacency.get(e.to)!.push({ to: e.from, weight: e.weight });
    }
    const neighbors = (id: number) => adjacency.get(id)!;
    const visit = (id: number, line: number) => { visited.push(id); order.push(node(id).value); emit(`Visit ${node(id).value}.`, line, [id]); };
    if (['inorder', 'preorder', 'postorder'].includes(algorithm)) {
        const walk = (id: number | undefined) => { if (id === undefined)
            return; const n = node(id); emit(`Enter ${n.value}.`, 0, [id]); if (algorithm === 'preorder')
            visit(id, 1); emit('Walk the left subtree.', algorithm === 'preorder' ? 2 : 1, [id]); walk(n.left); if (algorithm === 'inorder')
            visit(id, 2); emit('Walk the right subtree.', algorithm === 'postorder' ? 2 : 3, [id]); walk(n.right); if (algorithm === 'postorder')
            visit(id, 3); };
        walk(root);
    }
    else if (algorithm === 'dfs') {
        const seen = new Set<number>();
        const walk = (id: number) => { seen.add(id); emit(`Discover ${id}.`, 0, [id]); visit(id, 1); for (const e of neighbors(id)) {
            emit(`Inspect edge ${id} → ${e.to}.`, 2, [id, e.to], edgeKey(id, e.to));
            if (!seen.has(e.to)) {
                emit(`Recurse into ${e.to}.`, 3, [e.to]);
                walk(e.to);
            }
        } };
        walk(root);
    }
    else if (algorithm === 'dijkstra') {
        for (const n of model.nodes)
            distances[n.id] = Infinity;
        distances[root] = 0;
        emit('Initialize distances. Weights are nonnegative.', 0, [root]);
        const settled = new Set<number>();
        while (settled.size < model.nodes.length) {
            const candidates = model.nodes.filter(n => !settled.has(n.id)).sort((a, b) => distances[a.id] - distances[b.id] || a.id - b.id), u = candidates[0]?.id;
            if (u === undefined || !Number.isFinite(distances[u]))
                break;
            emit(`Select ${u}, distance ${distances[u]}.`, 1, [u]);
            settled.add(u);
            visit(u, 2);
            for (const e of neighbors(u)) {
                emit(`Inspect ${u} → ${e.to} (weight ${e.weight}).`, 3, [u, e.to], edgeKey(u, e.to));
                if (!settled.has(e.to) && distances[u] + e.weight < distances[e.to]) {
                    distances[e.to] = distances[u] + e.weight;
                    parents[e.to] = u;
                    emit(`Relax: distance to ${e.to} is ${distances[e.to]}.`, 4, [e.to], edgeKey(u, e.to));
                }
            }
        }
    }
    else {
        frontier.push(root);
        const seen = new Set([root]);
        emit('Initialize queue and mark the start discovered.', 0, [root]);
        while (frontier.length) {
            const u = frontier.shift()!;
            emit(`Dequeue ${node(u).value}.`, 1, [u]);
            visit(u, 2);
            for (const e of neighbors(u)) {
                if (!seen.has(e.to)) {
                    seen.add(e.to);
                    frontier.push(e.to);
                    emit(`Discover and enqueue ${node(e.to).value}.`, 3, [e.to], edgeKey(u, e.to));
                }
            }
        }
    }
    emit(model.kind === 'graph' ? 'Complete. Unreachable vertices remain unvisited.' : 'Traversal complete.', code[algorithm].length - 1);
    return frames;
}
