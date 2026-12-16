import { catalog, type Algorithm } from './catalog';
export type Inputs = {
    n: string;
    values: string;
    weights: string;
    capacity: string;
    amount: string;
    a: string;
    b: string;
};
export const defaults: Inputs = { n: '4', values: '1,2,3', weights: '1,2,3', capacity: '5', amount: '6', a: 'ABCBDAB', b: 'BDCABA' };
export type Call = {
    id: number;
    parent?: number;
    label: string;
    depth: number;
    status: 'active' | 'returned';
    result?: number;
};
export type Frame = {
    calls: Call[];
    stack: number[];
    active?: number;
    path: number[];
    solutions: number[][];
    board: number[];
    trial?: [
        number,
        number
    ];
    table: (number | null)[][];
    rows: string[];
    columns: string[];
    cells: string[];
    dependencies: string[];
    selected: string[];
    line: number;
    message: string;
    answer?: string;
    result?: number;
    sequence?: string;
    chosen: number[];
    visits: number;
    writes: number;
};
export type Trace = {
    algorithm: Algorithm;
    frames: Frame[];
    input: Inputs;
};
const cell = (r: number, c: number) => `${r}:${c}`;
function integer(text: string, name: string, max: number, min = 0) { if (!/^\d+$/.test(text.trim()))
    throw Error(`${name} must be a whole number ${min}–${max}.`); const n = Number(text); if (n < min || n > max)
    throw Error(`${name} must be ${min}–${max}.`); return n; }
export function list(text: string, max: number, positive = false) { if (!text.trim())
    return []; const tokens = text.split(',').map(t => t.trim()); if (tokens.length > max || tokens.some(t => !(/^-?\d+$/.test(t)) || Math.abs(Number(t)) > 99 || (positive && Number(t) <= 0)))
    throw Error(`Use at most ${max} comma-separated ${positive ? 'positive ' : ''}integers ${positive ? '1' : '-99'}–99.`); return tokens.map(Number); }
export function buildTrace(algorithm: Algorithm, input: Inputs): Trace {
    const f: Frame = { calls: [], stack: [], path: [], solutions: [], board: [], table: [], rows: [], columns: [], cells: [], dependencies: [], selected: [], chosen: [], line: -1, message: 'Ready. Step through the algorithm or press Play.', visits: 0, writes: 0 }, frames: Frame[] = [];
    const emit = (message: string, line: number) => { f.message = message; f.line = line; frames.push(structuredClone(f)); };
    const enter = (label: string) => { const id = f.calls.length, parent = f.stack.at(-1); f.calls.push({ id, parent, label, depth: f.stack.length, status: 'active' }); f.stack.push(id); f.active = id; f.visits++; emit(`Call #${id}: ${label}.`, 0); return id; };
    const leave = (id: number, result?: number) => { f.calls[id].status = 'returned'; f.calls[id].result = result; f.active = id; f.stack.pop(); };
    const done = (answer: string, result?: number) => { f.active = undefined; f.cells = []; f.dependencies = []; f.answer = answer; f.result = result; emit(answer, catalog[algorithm].code.length - 1); };
    if (algorithm === 'factorial' || algorithm === 'fibonacci') {
        const n = integer(input.n, 'n', algorithm === 'factorial' ? 10 : 8);
        emit(f.message, -1);
        const solve = (v: number): number => { const id = enter(`${algorithm === 'factorial' ? 'fact' : 'fib'}(${v})`); if (v <= 1) {
            const result = algorithm === 'factorial' ? 1 : v;
            leave(id, result);
            emit(`Base case: return ${result} from call #${id}.`, 1);
            return result;
        } emit(`Call ${v - 1} before completing call #${id}.`, 2); const left = solve(v - 1); f.active = id; let result: number; if (algorithm === 'factorial')
            result = v * left;
        else {
            emit(`Now compute fib(${v - 2}).`, 3);
            result = left + solve(v - 2);
        } leave(id, result); emit(`Call #${id} returns ${result}; unwind the stack.`, catalog[algorithm].code.length - 1); return result; };
        const result = solve(n);
        done(`${algorithm === 'factorial' ? `${n}!` : `F(${n})`} = ${result}.`, result);
    }
    else if (['subsets', 'permutations', 'queens'].includes(algorithm)) {
        const values = algorithm === 'queens' ? [] : list(input.values, algorithm === 'subsets' ? 5 : 4), n = algorithm === 'queens' ? integer(input.n, 'Board size', 5, 1) : values.length;
        if (new Set(values).size !== values.length)
            throw Error('Use distinct values so every subset or permutation is unique.');
        emit(f.message, -1);
        if (algorithm === 'subsets') {
            const search = (i: number) => { const id = enter(`subsets(${i})`); if (i === n) {
                f.solutions.push([...f.path]);
                emit(`Save subset [${f.path.join(', ')}].`, 1);
                leave(id);
                emit(`Return from call #${id}.`, 5);
                return;
            } f.path.push(values[i]); emit(`Include ${values[i]}.`, 2); emit('Explore the include branch.', 3); search(i + 1); f.active = id; f.path.pop(); emit(`Undo ${values[i]}; explore exclusion.`, 4); search(i + 1); leave(id); emit(`Both branches complete for call #${id}.`, 5); };
            search(0);
        }
        else if (algorithm === 'permutations') {
            const used = new Set<number>();
            const search = () => { const id = enter(`perm([${f.path.join(',')}])`); if (f.path.length === n) {
                f.solutions.push([...f.path]);
                emit(`Save permutation [${f.path.join(', ')}].`, 1);
            }
            else
                for (let i = 0; i < n; i++)
                    if (!used.has(i)) {
                        used.add(i);
                        f.path.push(values[i]);
                        f.active = id;
                        emit(`Choose unused value ${values[i]}.`, 2);
                        emit('Explore this partial permutation.', 3);
                        search();
                        used.delete(i);
                        f.path.pop();
                        f.active = id;
                        emit(`Undo ${values[i]}.`, 4);
                    } leave(id); emit(`Return from call #${id}.`, 5); };
            search();
        }
        else {
            const search = (row: number) => { const id = enter(`queens(row ${row})`); if (row === n) {
                f.solutions.push([...f.board]);
                emit('All queens are safe. Save this board.', 1);
            }
            else
                for (let col = 0; col < n; col++) {
                    f.active = id;
                    f.trial = [row, col];
                    const safe = f.board.every((c, r) => c !== col && Math.abs(c - col) !== row - r);
                    emit(`Try row ${row}, column ${col}: ${safe ? 'safe' : 'conflict'}.`, 2);
                    if (!safe)
                        continue;
                    f.board.push(col);
                    f.path = [...f.board];
                    emit(`Place queen at (${row}, ${col}).`, 3);
                    f.trial = undefined;
                    emit('Search the next row.', 4);
                    search(row + 1);
                    f.board.pop();
                    f.path = [...f.board];
                    f.active = id;
                    emit(`Remove queen from row ${row}; backtrack.`, 5);
                } f.trial = undefined; leave(id); emit(`Return from row ${row}.`, 5); };
            search(0);
        }
        done(`Found ${f.solutions.length} ${algorithm === 'queens' ? 'queen placements' : algorithm === 'subsets' ? 'subsets' : 'permutations'}.`, f.solutions.length);
    }
    else {
        const setup = (rows: number, cols: number) => { f.table = Array.from({ length: rows }, () => Array<number | null>(cols).fill(null)); f.rows = Array.from({ length: rows }, (_, i) => String(i)); f.columns = Array.from({ length: cols }, (_, i) => String(i)); };
        const write = (r: number, c: number, value: number, line: number, deps: string[], message: string) => { f.cells = [cell(r, c)]; f.dependencies = deps; f.table[r][c] = value; f.writes++; emit(message, line); };
        if (algorithm === 'stairs') {
            const n = integer(input.n, 'n', 16);
            setup(1, n + 1);
            f.rows = ['ways'];
            emit(f.message, -1);
            write(0, 0, 1, 0, [], 'One way to climb zero stairs.');
            for (let i = 1; i <= n; i++) {
                emit(`Compute ways to reach step ${i}.`, 1);
                write(0, i, f.table[0][i - 1]!, 2, [cell(0, i - 1)], `Start with ways(${i - 1}).`);
                if (i >= 2)
                    write(0, i, f.table[0][i]! + f.table[0][i - 2]!, 3, [cell(0, i - 1), cell(0, i - 2)], `Add ways(${i - 2}); total ${f.table[0][i]}.`);
            }
            f.selected = [cell(0, n)];
            done(`${f.table[0][n]} ways to climb ${n} stairs.`, f.table[0][n]!);
        }
        else if (algorithm === 'knapsack') {
            const weights = list(input.weights, 6, true), values = list(input.values, 6);
            if (weights.length !== values.length || values.some(v => v < 0))
                throw Error('Provide equally sized weights and nonnegative values lists (up to 6 items).');
            const cap = integer(input.capacity, 'Capacity', 16);
            setup(weights.length + 1, cap + 1);
            emit(f.message, -1);
            for (let w = 0; w <= cap; w++) {
                f.table[0][w] = 0;
                f.writes++;
            }
            for (let i = 1; i <= weights.length; i++) {
                f.table[i][0] = 0;
                f.writes++;
            }
            emit('Initialize the empty-item and zero-capacity base cases.', 0);
            for (let i = 1; i <= weights.length; i++)
                for (let w = 1; w <= cap; w++) {
                    f.cells = [cell(i, w)];
                    f.dependencies = [];
                    emit(`Item ${i - 1}, capacity ${w}.`, 1);
                    const skip = f.table[i - 1][w]!, deps = [cell(i - 1, w)];
                    f.dependencies = [...deps];
                    emit(`Skip item: value ${skip}.`, 2);
                    let take = -Infinity;
                    if (weights[i - 1] <= w) {
                        take = values[i - 1] + f.table[i - 1][w - weights[i - 1]]!;
                        deps.push(cell(i - 1, w - weights[i - 1]));
                    }
                    f.dependencies = [...deps];
                    emit(take === -Infinity ? 'Item does not fit.' : `Take item: value ${take}.`, 3);
                    write(i, w, Math.max(skip, take), 4, deps, `Best value: ${Math.max(skip, take)}.`);
                }
            let w = cap;
            for (let i = weights.length; i > 0; i--) {
                f.selected.push(cell(i, w));
                if (f.table[i][w] !== f.table[i - 1][w]) {
                    f.chosen.push(i - 1);
                    w -= weights[i - 1];
                }
                emit(`Reconstruct at item ${i - 1}, remaining capacity ${w}.`, 5);
            }
            f.chosen.reverse();
            done(`Maximum value ${f.table[weights.length][cap]}; chosen item indices [${f.chosen.join(', ')}].`, f.table[weights.length][cap]!);
        }
        else if (algorithm === 'coins') {
            const coins = list(input.values, 6, true);
            if (new Set(coins).size !== coins.length)
                throw Error('Coin denominations must be distinct.');
            const amount = integer(input.amount, 'Amount', 20), parent = Array<number>(amount + 1).fill(-1);
            setup(1, amount + 1);
            f.rows = ['min coins'];
            f.table[0].fill(Infinity);
            f.table[0][0] = 0;
            f.writes = amount + 1;
            emit(f.message, -1);
            emit('Initialize zero amount to 0; all other amounts to infinity.', 0);
            for (let a = 1; a <= amount; a++) {
                f.cells = [cell(0, a)];
                f.dependencies = [];
                emit(`Solve amount ${a}.`, 1);
                for (const coin of coins)
                    if (coin <= a) {
                        f.dependencies = [cell(0, a - coin)];
                        emit(`Try denomination ${coin}.`, 2);
                        const candidate = f.table[0][a - coin]! + 1;
                        emit(`Candidate count ${Number.isFinite(candidate) ? candidate : '∞'}.`, 3);
                        if (candidate < f.table[0][a]!) {
                            parent[a] = coin;
                            write(0, a, candidate, 4, [cell(0, a - coin)], `Use coin ${coin}: ${candidate} coins.`);
                        }
                        else
                            emit('Keep the existing minimum.', 4);
                    }
            }
            let a = amount;
            if (Number.isFinite(f.table[0][amount]))
                while (a > 0) {
                    const coin = parent[a];
                    f.selected.push(cell(0, a));
                    f.chosen.push(coin);
                    a -= coin;
                    emit(`Recover coin ${coin}.`, 5);
                }
            const result = Number.isFinite(f.table[0][amount]) ? f.table[0][amount]! : -1;
            done(result === -1 ? 'Amount is unreachable. Return -1.' : `Minimum ${result} coins: [${f.chosen.join(', ')}].`, result);
        }
        else {
            const a = [...input.a], b = [...input.b];
            if (a.length > 8 || b.length > 8)
                throw Error('Use strings of up to 8 characters each.');
            setup(a.length + 1, b.length + 1);
            f.rows = ['∅', ...a];
            f.columns = ['∅', ...b];
            emit(f.message, -1);
            for (let i = 0; i <= a.length; i++) {
                f.table[i][0] = 0;
                f.writes++;
            }
            for (let j = 1; j <= b.length; j++) {
                f.table[0][j] = 0;
                f.writes++;
            }
            emit('Empty prefixes have LCS length zero.', 0);
            for (let i = 1; i <= a.length; i++)
                for (let j = 1; j <= b.length; j++) {
                    f.cells = [cell(i, j)];
                    f.dependencies = [];
                    emit(`Compare ${a[i - 1]} and ${b[j - 1]}.`, 1);
                    if (a[i - 1] === b[j - 1])
                        write(i, j, 1 + f.table[i - 1][j - 1]!, 2, [cell(i - 1, j - 1)], 'Characters match: extend the diagonal subsequence.');
                    else
                        write(i, j, Math.max(f.table[i - 1][j]!, f.table[i][j - 1]!), 3, [cell(i - 1, j), cell(i, j - 1)], 'Characters differ: keep the longer prefix solution.');
                }
            let i = a.length, j = b.length, sequence = '';
            while (i > 0 && j > 0) {
                f.selected.push(cell(i, j));
                f.cells = [cell(i, j)];
                if (a[i - 1] === b[j - 1]) {
                    sequence = a[i - 1] + sequence;
                    i--;
                    j--;
                }
                else if (f.table[i - 1][j]! >= f.table[i][j - 1]!)
                    i--;
                else
                    j--;
                f.sequence = sequence;
                emit(`Reconstruct subsequence: ${sequence || 'empty so far'}.`, 4);
            }
            f.sequence = sequence;
            done(`LCS length ${f.table[a.length][b.length]}: “${sequence}”.`, f.table[a.length][b.length]!);
        }
    }
    return { algorithm, frames, input: { ...input } };
}
