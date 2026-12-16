import { useEffect, useMemo, useState } from 'react';
import { algorithms, catalog, type Algorithm } from './catalog';
import { buildTrace, defaults, type Inputs, type Frame } from './engine';
import { callPositions, sceneFrame } from './adapter';
import { StructureView } from '../structures/StructureView';
import { usePlayback } from '../algorithms/usePlayback';
import { InteractiveBackdrop } from '../../components/visual/InteractiveBackdrop';
const titles: Record<keyof Inputs, string> = { n: 'n', values: 'Values', weights: 'Weights', capacity: 'Capacity', amount: 'Amount', a: 'First string', b: 'Second string' };
export default function RecursionLab() {
    const [algorithm, setAlgorithm] = useState<Algorithm>('factorial');
    return <div className="recursion-lab network-lab">
    <InteractiveBackdrop />
    <div className="page-heading">
    <div>
    <span className="eyebrow">SMALLER PROBLEMS. BIGGER UNDERSTANDING.</span>
    <h1>Recursion & DP Lab</h1>
    <p>Follow the call. Explore the choice. Watch a solution take shape.</p>
    </div>
    </div>
    <label className="recursion-picker">Explore an algorithm<select aria-label="Recursion algorithm" value={algorithm} onChange={e => setAlgorithm(e.target.value as Algorithm)}>{algorithms.map(a => <option key={a} value={a}>{catalog[a].group} · {catalog[a].name}</option>)}</select>
    </label>
    <Workbench key={algorithm} algorithm={algorithm}/>
    </div>;
}
function Workbench({ algorithm }: {
    algorithm: Algorithm;
}) {
    const [inputs, setInputs] = useState<Inputs>({ ...defaults }), [trace, setTrace] = useState(() => buildTrace(algorithm, defaults)), [speed, setSpeed] = useState(1), [view, setView] = useState<'2d' | '3d'>('2d'), [error, setError] = useState(''), [solution, setSolution] = useState<number | null>(null);
    const { step, playing, setStep, setPlaying } = usePlayback(trace.frames, speed), frame = trace.frames[step], info = catalog[algorithm], positions = useMemo(() => callPositions(trace), [trace]), visual = useMemo(() => sceneFrame(frame, positions), [frame, positions]), last = step === trace.frames.length - 1;
    useEffect(() => { const pause = () => { if (document.hidden)
        setPlaying(false); }; document.addEventListener('visibilitychange', pause); return () => document.removeEventListener('visibilitychange', pause); }, [setPlaying]);
    const fields: (keyof Inputs)[] = algorithm === 'lcs' ? ['a', 'b'] : algorithm === 'knapsack' ? ['weights', 'values', 'capacity'] : algorithm === 'coins' ? ['values', 'amount'] : ['subsets', 'permutations'].includes(algorithm) ? ['values'] : ['n'];
    const limits = algorithm === 'factorial' ? 'n: 0–10' : algorithm === 'fibonacci' ? 'n: 0–8' : algorithm === 'queens' ? 'Board size: 1–5' : algorithm === 'stairs' ? 'n: 0–16' : algorithm === 'subsets' ? 'Up to 5 distinct integers' : algorithm === 'permutations' ? 'Up to 4 distinct integers' : algorithm === 'knapsack' ? 'Up to 6 items; capacity 0–16' : algorithm === 'coins' ? 'Up to 6 positive denominations; amount 0–20' : 'Up to 8 characters per string';
    return <div className="lab-workbench">
    <section className="recursion-intro">
    <span className="eyebrow">{info.group}</span>
    <h2>{info.name}</h2>
    <p>{info.description}</p>
    </section>
    <section className="panel">
    <form onSubmit={e => { e.preventDefault(); try {
        setTrace(buildTrace(algorithm, inputs));
        setError('');
        setSolution(null);
    }
    catch (e) {
        setError((e as Error).message);
    } }}>
    <div className="lab-toolbar">{fields.map(key => <label key={key}>{algorithm === 'coins' && key === 'values' ? 'Coin denominations' : titles[key]}<input aria-label={titles[key]} value={inputs[key]} onChange={e => setInputs(s => ({ ...s, [key]: e.target.value }))}/>
        </label>)}<button type="submit" className="button primary">Build walkthrough</button>
    <button type="button" className="button" onClick={() => setView(v => v === '2d' ? '3d' : '2d')}>{view === '2d' ? 'Show 3D' : 'Show 2D'}</button>
    </div>
    <p className="recursion-limit">{limits}. Empty value lists and empty strings are supported. Visualization limits keep complete traces responsive.</p>{error && <p role="alert">{error}</p>}</form>
 <div className="lab-toolbar recursion-transport" role="region" aria-label="Recursion playback">
    <button className="button" disabled={step === 0 && !playing} onClick={() => { setPlaying(false); setStep(0); }}>Restart</button>
    <button className="button" disabled={step === 0} onClick={() => { setPlaying(false); setStep(s => s - 1); }}>Previous</button>
    <button className="button primary" onClick={() => { if (last)
        setStep(0); setPlaying(p => !p); }}>{playing ? 'Pause' : last ? 'Replay' : 'Play'}</button>
    <button className="button" disabled={last} onClick={() => { setPlaying(false); setStep(s => s + 1); }}>Next</button>
    <label>Speed {speed}×<input aria-label="Recursion speed" type="range" min=".5" max="3" step=".5" value={speed} onChange={e => setSpeed(Number(e.target.value))}/>
    </label>
    <label>Step {step}/{trace.frames.length - 1}<input aria-label="Recursion execution step" type="range" min="0" max={trace.frames.length - 1} value={step} onChange={e => { setPlaying(false); setStep(Number(e.target.value)); }}/>
    </label>
    </div>
 {frame.table.length > 0 && view === '2d' ? <DPTable frame={frame}/> : <StructureView frame={visual} view={view} speed={speed}/>}
 <p className="recursion-message" role="status">{frame.message}</p>
    <div className="recursion-stats">
    <span>Calls <b>{frame.visits}</b>
    </span>
    <span>Table writes <b>{frame.writes}</b>
    </span>
    <span>Stack depth <b>{frame.stack.length}</b>
    </span>
    <span>Solutions <b>{frame.solutions.length}</b>
    </span>
    </div>
 {frame.table.length > 0 && view === '3d' && <details>
        <summary>Readable DP table · unset cells display 0, infinity displays −1 in 3D</summary>
        <DPTable frame={frame}/>
        </details>}
 {frame.calls.length > 0 && <p className="recursion-limit">Tree numbers are call IDs. Amber marks the active call; mint marks returned calls. Connections show parent → child. The stack and call ledger show full arguments and results.</p>}
 </section>
    <div className="lab-details">
    <section className="panel">
    <h2>Follow the logic</h2>
    <ol>{info.code.map((line, i) => <li key={i} className={frame.line === i ? 'lab-code-active' : ''} aria-current={frame.line === i ? 'step' : undefined}>
        <code>{line}</code>
        </li>)}</ol>
    <h3>Complexity</h3>
    <p>Time {info.time}</p>
    <p>Space {info.space}</p>
    <p>Bounds exclude the immutable visualization snapshots and rendered tree. Fibonacci intentionally uses repeated recursion; the DP examples reuse solved subproblems.</p>
    </section>
    <section className="panel">
    <h2>{frame.table.length ? 'DP state' : 'Call stack'}</h2>{frame.table.length ? <>
        <p>Amber: current cell. Violet: dependency. Mint: reconstructed path.</p>
        <p>{frame.answer ?? 'Fill the table before reconstructing the result.'}</p>{frame.sequence !== undefined && <p>Subsequence: “{frame.sequence}”</p>}{frame.chosen.length > 0 && <p>Chosen {algorithm === 'knapsack' ? 'item indices' : 'coins'}: {frame.chosen.join(', ')}</p>}</> : <>
        <ol className="recursion-stack" aria-label="Call stack">{frame.stack.map(id => <li key={id}>
            <b>#{id}</b> {frame.calls[id].label}</li>)}</ol>{!frame.stack.length && <p>Stack is empty.</p>}<p>
        <b>Current path:</b> [{frame.path.join(', ')}]</p>
        <p>{frame.answer ?? 'Calls are pushed on entry and popped on return.'}</p>
        </>}</section>
    </div>
 {algorithm === 'queens' && <section className="panel">
        <h2>Queen placements</h2>
        <QueenBoard n={Number(trace.input.n)} board={solution === null ? frame.board : frame.solutions[solution] ?? frame.board} trial={solution === null ? frame.trial : undefined}/>
        <button className="button" onClick={() => setSolution(null)}>Follow live board</button>{frame.solutions.map((s, i) => <button className="button" aria-pressed={solution === i} key={i} onClick={() => setSolution(i)}>Solution {i + 1}: {s.join(', ')}</button>)}</section>}
 {['subsets', 'permutations'].includes(algorithm) && <section className="panel">
        <h2>Saved solutions ({frame.solutions.length})</h2>
        <div className="recursion-solutions">{frame.solutions.map((s, i) => <span key={i}>[{s.join(', ')}]</span>)}</div>
        </section>}
 {frame.calls.length > 0 && <details className="panel">
        <summary>Call ledger ({frame.calls.length})</summary>
        <ol>{frame.calls.map(c => <li key={c.id}>#{c.id} · {c.label} · {c.status}{c.result !== undefined ? ` → ${c.result}` : ''}</li>)}</ol>
        </details>}
 </div>;
}
function DPTable({ frame }: {
    frame: Frame;
}) {
    return <div className="recursion-table">
    <table aria-label="Dynamic programming table">
    <caption>DP table · rows and columns represent prefixes, items, steps, or amounts</caption>
    <thead>
    <tr>
    <th scope="col">state</th>{frame.columns.map((label, c) => <th scope="col" key={c}>{label}<small>{c}</small>
        </th>)}</tr>
    </thead>
    <tbody>{frame.table.map((row, r) => <tr key={r}>
        <th scope="row">{frame.rows[r]}<small>{r}</small>
        </th>{row.map((v, c) => { const key = `${r}:${c}`; return <td key={c} aria-label={`Cell ${r}, ${c}: ${v === null ? 'unset' : v === Infinity ? 'infinity' : v}`} className={frame.cells.includes(key) ? 'cell-current' : frame.dependencies.includes(key) ? 'cell-dependency' : frame.selected.includes(key) ? 'cell-selected' : ''}>{v === null ? '·' : v === Infinity ? '∞' : v}</td>; })}</tr>)}</tbody>
    </table>
    </div>;
}
function QueenBoard({ n, board, trial }: {
    n: number;
    board: number[];
    trial?: [
        number,
        number
    ];
}) { return <div className="queen-board" role="img" aria-label={`Queen columns by row: ${board.join(', ') || 'empty'}`} style={{ gridTemplateColumns: `repeat(${n},1fr)` }}>{Array.from({ length: n * n }, (_, i) => { const r = Math.floor(i / n), c = i % n; return <span key={i} className={`${(r + c) % 2 ? 'square-dark' : ''} ${trial?.[0] === r && trial[1] === c ? 'square-trial' : ''}`}>{board[r] === c ? '♛' : trial?.[0] === r && trial[1] === c ? '×' : ''}</span>; })}</div>; }
