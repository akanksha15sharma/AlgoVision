import { useEffect, useState } from 'react';
import { sortAlgorithms, searchAlgorithms, type Algorithm } from '../algorithms/engine';
import { definitions } from '../algorithms/catalog';
import { usePlayback } from '../algorithms/usePlayback';
import { ArrayChart, MergeBuffer } from '../../components/ArrayChart';
import { AlgorithmView3D } from '../visuals/AlgorithmView3D';
import { InteractiveBackdrop } from '../../components/visual/InteractiveBackdrop';
import { atTick, createSession, leaders, measure, metrics, parseInput, presets, type Category, type Metric } from './engine';
import { colors, LiveChart, MetricBars } from './Charts';
export default function ComparisonStudio() {
    const [category, setCategory] = useState<Category>('sorting'), [selected, setSelected] = useState<Algorithm[]>(['Bubble Sort', 'Merge Sort']), [input, setInput] = useState(presets.mixed.join(', ')), [preset, setPreset] = useState('mixed'), [target, setTarget] = useState('42'), [session, setSession] = useState(() => createSession('sorting', [...presets.mixed], ['Bubble Sort', 'Merge Sort'])), [speed, setSpeed] = useState(1), [view, setView] = useState<'2d' | '3d'>('2d'), [metric, setMetric] = useState<Metric>('comparisons'), [error, setError] = useState('');
    const { step, playing, setStep, setPlaying } = usePlayback(session.ticks, speed), last = step === session.ticks.length - 1, available = category === 'sorting' ? sortAlgorithms : searchAlgorithms;
    useEffect(() => { const pause = () => { if (document.hidden)
        setPlaying(false); }; document.addEventListener('visibilitychange', pause); return () => document.removeEventListener('visibilitychange', pause); }, [setPlaying]);
    return <div className="comparison-studio network-lab">
    <InteractiveBackdrop />
    <div className="page-heading">
    <div>
    <span className="eyebrow">ONE DATASET. DIFFERENT DECISIONS.</span>
    <h1>Algorithm Comparison Studio</h1>
    <p>Watch the tradeoffs unfold, one shared step at a time.</p>
    </div>
    </div>
 <section className="panel comparison-setup">
    <form onSubmit={e => { e.preventDefault(); try {
        setSession(createSession(category, parseInput(input), selected, category === 'searching' && target.trim() ? Number(target) : category === 'searching' ? NaN : 42));
        setError('');
    }
    catch (e) {
        setError((e as Error).message);
    } }}>
    <div className="lab-toolbar">
    <label>Compare<select aria-label="Comparison category" value={category} onChange={e => { const next = e.target.value as Category; setCategory(next); setSelected(next === 'sorting' ? ['Bubble Sort', 'Merge Sort'] : ['Linear Search', 'Binary Search']); }}>
    <option value="sorting">Sorting algorithms</option>
    <option value="searching">Search algorithms</option>
    </select>
    </label>
    <label>Dataset preset<select aria-label="Dataset preset" value={preset} onChange={e => { const name = e.target.value as keyof typeof presets; setPreset(name); if (name in presets)
        setInput(presets[name].join(', ')); }}>
    <option value="custom">Custom</option>{Object.keys(presets).map(p => <option value={p} key={p}>{p}</option>)}</select>
    </label>
    <label className="comparison-input">Identical input<input aria-label="Comparison input" value={input} onChange={e => { setInput(e.target.value); setPreset("custom"); }}/>
    </label>{category === 'searching' && <label>Target<input aria-label="Comparison target" type="number" value={target} onChange={e => setTarget(e.target.value)}/>
        </label>}<button className="button primary">Build comparison</button>
    </div>
    <fieldset className="comparison-choices">
    <legend>Choose 2–4 algorithms</legend>{available.map(a => <label key={a}>
        <input type="checkbox" checked={selected.includes(a)} onChange={() => setSelected(s => s.includes(a) ? s.filter(x => x !== a) : [...s, a])}/>{a}</label>)}</fieldset>
    <p className="comparison-note">3–24 whole numbers, 1–100. Search comparisons use the same ascending array for both algorithms; sorting preparation is excluded. Apply edits with Build comparison.</p>{error && <p role="alert">{error}</p>}</form>
    </section>
 <section className="panel comparison-transport" role="region" aria-label="Shared comparison playback">
    <div className="lab-toolbar">
    <button className="button" disabled={step === 0 && !playing} onClick={() => { setPlaying(false); setStep(0); }}>Restart</button>
    <button className="button" disabled={step === 0} onClick={() => { setPlaying(false); setStep(s => s - 1); }}>Previous</button>
    <button className="button primary" onClick={() => { if (last)
        setStep(0); setPlaying(p => !p); }}>{playing ? 'Pause' : last ? 'Replay' : 'Play'}</button>
    <button className="button" disabled={last} onClick={() => { setPlaying(false); setStep(s => s + 1); }}>Next</button>
    <label>Speed {speed}×<input aria-label="Comparison speed" type="range" min=".5" max="3" step=".5" value={speed} onChange={e => setSpeed(Number(e.target.value))}/>
    </label>
    <label className="comparison-seek">Shared step {step}/{session.ticks.length - 1}<input aria-label="Comparison execution step" type="range" min="0" max={session.ticks.length - 1} value={step} onChange={e => { setPlaying(false); setStep(Number(e.target.value)); }}/>
    </label>
    <button className="button" onClick={() => setView(v => v === '2d' ? '3d' : '2d')}>{view === '2d' ? 'Show all in 3D' : 'Show all in 2D'}</button>
    </div>
    <p role="status">{last ? 'Comparison complete.' : 'One trace step per tick; finished algorithms hold their final state.'} Active dataset: {session.input.join(', ')}{session.category === 'searching' ? ` · target ${session.target}` : ''}</p>
    </section>
 <div className="comparison-panels">{session.runs.map((run, i) => {
            const { frame, index, finished } = atTick(run, step), d = definitions[run.algorithm];
            return <article className="panel comparison-algorithm" key={run.algorithm} aria-label={`${run.algorithm} comparison`} style={{ borderTopColor: colors[i] }}>
            <header>
            <h2>{run.algorithm}</h2>
            <span className={`comparison-status ${finished ? 'is-finished' : ''}`}>{finished ? 'Finished' : 'Running'}</span>
            </header>
            <p>Step {index}/{run.frames.length - 1}</p>{view === '2d' ? <ArrayChart frame={frame}/> : <AlgorithmView3D frame={frame} speed={speed}/>}<MergeBuffer frame={frame}/>
            <p className="comparison-explanation">{frame.message}</p>
            <dl className="comparison-counters">{metrics.map(m => <div key={m}>
                <dt>{m}</dt>
                <dd data-testid={`${run.algorithm}-${m}`}>{measure(run, step, m)}</dd>
                </div>)}</dl>
            <details>
            <summary>Code & complexity</summary>
            <ol className="comparison-code">{d.code.map((line, j) => <li aria-current={frame.line === j ? 'step' : undefined} className={frame.line === j ? 'lab-code-active' : ''} key={j}>
                <code>{line || ' '}</code>
                </li>)}</ol>
            <p>Best {d.best} · Average {d.average} · Worst {d.worst} · Auxiliary space {d.space}</p>
            <p>{d.note}</p>
            </details>
            </article>;
        })}</div>
 <section className="panel comparison-analytics">
    <div className="section-heading">
    <div>
    <span className="eyebrow">MEASURE THE WORK</span>
    <h2>Live operation counts</h2>
    </div>
    <label>Chart metric<select aria-label="Chart metric" value={metric} onChange={e => setMetric(e.target.value as Metric)}>{metrics.map(m => <option key={m} value={m}>{m}</option>)}</select>
    </label>
    </div>
    <LiveChart session={session} tick={step} metric={metric}/>
    <MetricBars session={session} tick={step}/>
    </section>
 <section className="panel comparison-summary">
    <h2>{last ? 'Performance summary' : 'Performance so far'}</h2>
    <p>Deterministic operation counts describe this dataset. Playback duration and trace steps are not CPU benchmarks. A trace step can be a comparison, a write, a range change, or an explanation. Swaps contribute two writes; merge-buffer writes are also counted.</p>
    <div className="network-table">
    <table>
    <caption>Live counts and algorithm complexity</caption>
    <thead>
    <tr>
    <th>Algorithm</th>{metrics.map(m => <th key={m}>{m}</th>)}<th>Best time</th>
    <th>Average time</th>
    <th>Worst time</th>
    <th>Auxiliary space</th>
    </tr>
    </thead>
    <tbody>{session.runs.map(run => <tr key={run.algorithm}>
        <th>{run.algorithm}</th>{metrics.map(m => <td key={m}>{measure(run, step, m)}</td>)}<td>{definitions[run.algorithm].best}</td>
        <td>{definitions[run.algorithm].average}</td>
        <td>{definitions[run.algorithm].worst}</td>
        <td>{definitions[run.algorithm].space}</td>
        </tr>)}</tbody>
    </table>
    </div>{last && <div className="comparison-awards">{metrics.map(m => <p key={m}>Fewest {m}: <strong>{leaders(session, m).map(l => l.algorithm).join(' & ')}</strong> ({leaders(session, m)[0].value})</p>)}</div>}<p className="comparison-note">Ties are retained. No single metric determines the best algorithm. Search hits with duplicate values may return different valid indices. Complexity excludes visualization snapshots{session.category === 'searching' ? ' and shared sorting preparation' : ''}.</p>
    </section>
 </div>;
}
