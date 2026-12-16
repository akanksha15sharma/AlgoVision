import { describe, it, expect } from 'vitest';
import { generateFrames, sortAlgorithms } from '../algorithms/engine';
import { atTick, createSession, measure, metrics, leaders, parseInput, presets } from './engine';
describe('comparison engine', () => {
    it.each(Object.keys(presets) as (keyof typeof presets)[])('uses identical isolated %s inputs for every sort', preset => { const input = [...presets[preset]], copy = [...input]; for (let i = 0; i < sortAlgorithms.length; i++) {
        const pair = [sortAlgorithms[i], sortAlgorithms[(i + 1) % sortAlgorithms.length]], session = createSession('sorting', input, pair);
        expect(session.input).toEqual(copy);
        expect(input).toEqual(copy);
        for (const run of session.runs) {
            expect(run.frames[0].values).toEqual(copy);
            expect(run.frames).toEqual(generateFrames(copy, run.algorithm));
            expect(run.frames.at(-1)!.values).toEqual([...copy].sort((a, b) => a - b));
        }
    } });
    it('shares one ascending search dataset and target, without mutating the submitted array', () => { const input = [7, 2, 7, 1], s = createSession('searching', input, ['Linear Search', 'Binary Search'], 7); expect(input).toEqual([7, 2, 7, 1]); expect(s.input).toEqual([1, 2, 7, 7]); for (const r of s.runs) {
        expect(r.frames.every(f => JSON.stringify(f.values) === '[1,2,7,7]')).toBe(true);
        expect(r.frames.at(-1)!.operation).toBe('found');
        expect(r.frames[0].comparisons).toBe(0);
    } });
    it('holds completed runs while longer runs continue, and supports reverse seeking', () => { const s = createSession('sorting', [1, 2, 3, 4, 5], ['Bubble Sort', 'Selection Sort']); expect(s.ticks.length).toBe(Math.max(...s.runs.map(r => r.frames.length))); const short = s.runs[0]; expect(short.frames.length).toBeLessThan(s.runs[1].frames.length); expect(atTick(short, s.ticks.length - 1).frame).toBe(short.frames.at(-1)); expect(atTick(short, 0).index).toBe(0); expect(atTick(short, -4).index).toBe(0); expect(atTick(short, NaN).index).toBe(0); expect(atTick(short, Infinity).frame).toBe(short.frames.at(-1)); });
    it('live counters match each engine snapshot on every tick', () => { const s = createSession('sorting', [9, 4, 7, 1], ['Bubble Sort', 'Merge Sort', 'Quick Sort', 'Heap Sort']); for (const tick of s.ticks)
        for (const r of s.runs)
            for (const metric of metrics) {
                const { frame, index } = atTick(r, tick);
                expect(measure(r, tick, metric)).toBe(metric === 'steps' ? index : frame[metric]);
            } for (const metric of metrics) {
        expect(leaders(s, metric).every(l => l.value === Math.min(...s.runs.map(r => measure(r, r.frames.length - 1, metric))))).toBe(true);
    } });
    it('retains ties rather than inventing a unique winner', () => { const s = createSession('searching', [2, 3, 4], ['Linear Search', 'Binary Search'], 1); expect(leaders(s, 'swaps').map(l => l.algorithm)).toEqual(['Linear Search', 'Binary Search']); expect(leaders(s, 'writes')).toHaveLength(2); expect(s.runs.every(r => r.frames.at(-1)!.operation === 'not-found')).toBe(true); });
    it('rejects invalid selections and datasets', () => { for (const selection of [[], ['Bubble Sort'], ['Bubble Sort', 'Bubble Sort'], ['Bubble Sort', 'Linear Search'], sortAlgorithms.slice(0, 5)] as Parameters<typeof createSession>[2][])
        expect(() => createSession('sorting', [1, 2, 3], selection)).toThrow(); for (const input of ['', '1,2', '1,2,0', '1,2,-3', '1,2,1e2', '1,2,3.5', '1,2,101', Array(25).fill(1).join(',')])
        expect(() => parseInput(input)).toThrow(); expect(() => createSession('searching', [1, 2, 3], ['Linear Search', 'Binary Search'], NaN)).toThrow(); expect(() => createSession('searching', [1, 2, 3], ['Linear Search', 'Binary Search'], 101)).toThrow(); expect(parseInput('1, 2, 100')).toEqual([1, 2, 100]); });
});
