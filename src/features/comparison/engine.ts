import { generateFrames, sortAlgorithms, searchAlgorithms, type Algorithm, type Frame } from '../algorithms/engine';
export type Category = 'sorting' | 'searching';
export type Metric = 'steps' | 'comparisons' | 'swaps' | 'writes';
export const metrics: Metric[] = ['steps', 'comparisons', 'swaps', 'writes'];
export type Run = {
    algorithm: Algorithm;
    frames: Frame[];
};
export type Session = {
    category: Category;
    input: number[];
    target: number;
    runs: Run[];
    ticks: number[];
};
export const presets = { mixed: [64, 34, 25, 12, 82, 47, 58, 19], sorted: [12, 19, 25, 34, 47, 58, 64, 82], reversed: [82, 64, 58, 47, 34, 25, 19, 12], duplicates: [40, 20, 40, 10, 20, 10, 40, 20], nearly: [12, 19, 25, 47, 34, 58, 64, 82] } as const;
export function parseInput(text: string): number[] { const tokens = text.split(',').map(t => t.trim()); if (tokens.length < 3 || tokens.length > 24 || tokens.some(t => !/^\d+$/.test(t) || Number(t) < 1 || Number(t) > 100))
    throw Error('Use 3–24 comma-separated whole numbers from 1 to 100.'); return tokens.map(Number); }
/** Both searches receive the same pre-sorted array. Preparation is excluded from their counters. */
export function createSession(category: Category, input: number[], selected: Algorithm[], target = 42): Session {
    if (!['sorting', 'searching'].includes(category))
        throw Error('Unknown comparison category.');
    parseInput(input.join(','));
    const allowed = category === 'sorting' ? sortAlgorithms : searchAlgorithms;
    if (selected.length < 2 || selected.length > 4 || new Set(selected).size !== selected.length || selected.some(a => !allowed.includes(a)))
        throw Error('Select 2–4 different algorithms from the same category.');
    if (!Number.isInteger(target) || target < 1 || target > 100)
        throw Error('Search target must be a whole number from 1 to 100.');
    const values = category === 'searching' ? [...input].sort((a, b) => a - b) : [...input], runs = selected.map(algorithm => ({ algorithm, frames: generateFrames([...values], algorithm, target) }));
    return { category, input: values, target, runs, ticks: Array.from({ length: Math.max(...runs.map(r => r.frames.length)) }, (_, i) => i) };
}
export function atTick(run: Run, tick: number) { const index = Math.max(0, Math.min(run.frames.length - 1, Math.floor(Number.isNaN(tick) ? 0 : tick))); return { frame: run.frames[index], index, finished: index === run.frames.length - 1 }; }
export function measure(run: Run, tick: number, metric: Metric) { const { frame, index } = atTick(run, tick); return metric === 'steps' ? index : frame[metric]; }
export function leaders(session: Session, metric: Metric) { const scores = session.runs.map(run => ({ algorithm: run.algorithm, value: measure(run, run.frames.length - 1, metric) })), minimum = Math.min(...scores.map(s => s.value)); return scores.filter(s => s.value === minimum); }
