import { useId } from 'react';
import { metrics, measure, type Session, type Metric } from './engine';
export const colors = ['#9c8cf2', '#55bda7', '#dca257', '#68a9db'];
export function LiveChart({ session, tick, metric }: {
    session: Session;
    tick: number;
    metric: Metric;
}) {
    const id = useId(), maxTick = session.ticks.length - 1, max = Math.max(1, ...session.runs.map(r => measure(r, maxTick, metric))), x = (n: number) => 48 + n / Math.max(1, maxTick) * 640, y = (n: number) => 210 - n / max * 175;
    return <figure className="comparison-chart">
    <figcaption id={id}>Cumulative {metric} · shared timeline</figcaption>
    <svg viewBox="0 0 720 255" role="img" aria-labelledby={id}>
 {[0, .5, 1].map(f => <g key={f}>
        <line x1="48" x2="688" y1={y(f * max)} y2={y(f * max)} className="comparison-gridline"/>
        <text x="40" y={y(f * max) + 4} textAnchor="end">{Math.round(f * max)}</text>
        </g>)}
 <line x1={x(tick)} x2={x(tick)} y1="30" y2="210" className="comparison-cursor"/>
 {session.runs.map((run, i) => {
            const limit = Math.min(tick, maxTick), points = Array.from({ length: limit + 1 }, (_, t) => `${x(t)},${y(measure(run, t, metric))}`).join(' ');
            return <g key={run.algorithm}>
            <polyline points={points} fill="none" stroke={colors[i]} strokeWidth="3" strokeLinejoin="round"/>
            <circle cx={x(limit)} cy={y(measure(run, limit, metric))} r="4" fill={colors[i]}/>
            </g>;
        })}
 <text x="48" y="238">0</text>
    <text x="688" y="238" textAnchor="end">{maxTick} shared steps</text>
    </svg>
    <ul className="comparison-legend">{session.runs.map((r, i) => <li key={r.algorithm}>
        <i style={{ background: colors[i] }}/>{r.algorithm}: <b>{measure(r, tick, metric)}</b>
        </li>)}</ul>
    </figure>;
}
export function MetricBars({ session, tick }: {
    session: Session;
    tick: number;
}) {
    return <div className="comparison-bars">{metrics.map(metric => {
            const max = Math.max(1, ...session.runs.map(r => measure(r, session.ticks.length - 1, metric)));
            return <section key={metric}>
            <h3>{metric}</h3>{session.runs.map((r, i) => {
                    const v = measure(r, tick, metric);
                    return <div className="comparison-bar-row" key={r.algorithm}>
                    <span>{r.algorithm}</span>
                    <div>
                    <i style={{ width: `${v / max * 100}%`, background: colors[i] }}/>
                    </div>
                    <b>{v}</b>
                    </div>;
                })}</section>;
        })}</div>;
}
