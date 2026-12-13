import { describe, it, expect } from "vitest";
import {
  generateFrames,
  algorithms,
  sortAlgorithms,
  searchAlgorithms,
  type Algorithm,
} from "./engine";
import { definitions } from "./catalog";
const edgeCases = [
  [],
  [7],
  [2, 1],
  [1, 2, 3, 4],
  [4, 3, 2, 1],
  [5, 5, 5, 5],
  [7, 1, 7, 1, 3],
  [100, 1, 50, 100, 1],
  Array.from({ length: 24 }, (_, i) => 24 - i),
];
let seed = 73;
const randomCases = Array.from({ length: 30 }, () =>
  Array.from({ length: 3 + (seed % 22) }, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return 1 + (seed % 100);
  }),
);
describe("sorting correctness and trace integrity", () => {
  // Each property case checks every frame of all edge cases and 30 seeded arrays.
  // Keep this assertion-heavy correctness check independent of CI CPU contention.
  for (const algorithm of sortAlgorithms)
    it(`${algorithm} sorts edge cases and seeded arrays without changing identity or input`, () => {
      for (const input of [...edgeCases, ...randomCases]) {
        const before = [...input],
          expected = [...input].sort((a, b) => a - b),
          frames = generateFrames(input, algorithm);
        expect(input).toEqual(before);
        expect(frames.at(-1)?.values).toEqual(expected);
        expect(frames.at(-1)?.sorted).toHaveLength(input.length);
        let comparisons = 0,
          swaps = 0,
          writes = 0;
        for (const frame of frames) {
          expect(frame.ids).toHaveLength(input.length);
          expect(new Set(frame.ids).size).toBe(input.length);
          expect(frame.values).toEqual(frame.ids.map((id) => input[id]));
          expect(frame.comparisons).toBeGreaterThanOrEqual(comparisons);
          expect(frame.swaps).toBeGreaterThanOrEqual(swaps);
          expect(frame.writes).toBeGreaterThanOrEqual(writes);
          expect(frame.line).toBeGreaterThanOrEqual(0);
          expect(frame.line).toBeLessThan(definitions[algorithm].code.length);
          expect(
            [...frame.active, ...frame.sorted, ...frame.excluded].every(
              (i) => Number.isInteger(i) && i >= 0 && i < input.length,
            ),
          ).toBe(true);
          frame.sorted.forEach((i) =>
            expect(frame.values[i]).toBe(expected[i]),
          );
          if (frame.range) {
            expect(frame.range[0]).toBeGreaterThanOrEqual(0);
            expect(frame.range[1]).toBeLessThan(input.length);
            expect(frame.range[0]).toBeLessThanOrEqual(frame.range[1]);
          }
          if (frame.buffer) {
            expect(new Set(frame.buffer.items.map((x) => x.id)).size).toBe(
              frame.buffer.items.length,
            );
            expect(
              frame.buffer.items.every((x) => x.value === input[x.id]),
            ).toBe(true);
          }
          comparisons = frame.comparisons;
          swaps = frame.swaps;
          writes = frame.writes;
        }
        expect(frames[0].values).toEqual(before);
        expect(frames[0].ids).toEqual(before.map((_, i) => i));
      }
    }, 15000);
  for (const algorithm of [
    "Bubble Sort",
    "Insertion Sort",
    "Merge Sort",
  ] as const)
    it(`${algorithm} preserves the original order of equal values`, () => {
      const end = generateFrames([3, 1, 3, 1, 3, 1], algorithm).at(-1)!;
      expect(
        end.ids.filter((id) => end.values[end.ids.indexOf(id)] === 1),
      ).toEqual([1, 3, 5]);
      expect(end.ids.slice(3)).toEqual([0, 2, 4]);
    });
  it.each([
    ["Bubble Sort", [3, 2, 1], 3, 3, 6],
    ["Selection Sort", [3, 1, 2], 3, 2, 4],
    ["Insertion Sort", [3, 2, 1], 3, 3, 6],
    ["Merge Sort", [2, 1], 1, 0, 4],
    ["Quick Sort", [3, 2, 1], 3, 1, 2],
    ["Heap Sort", [3, 2, 1], 3, 3, 6],
  ] as [Algorithm, number[], number, number, number][])(
    "%s reports exact comparison, swap, and value-write totals",
    (a, input, comparisons, swaps, writes) => {
      expect(generateFrames(input, a).at(-1)).toMatchObject({
        comparisons,
        swaps,
        writes,
      });
    },
  );
  it("keeps a merge buffer separate and snapshots independent until it commits", () => {
    const frames = generateFrames([4, 1, 3, 2], "Merge Sort"),
      buffer = frames.find((f) => f.buffer?.items.length === 1)!;
    expect(buffer.buffer!.items).toHaveLength(1);
    expect(buffer.values).toEqual([4, 1, 3, 2]);
    expect(frames.some((f) => f.operation === "commit")).toBe(true);
    expect(frames.at(-1)?.values).toEqual([1, 2, 3, 4]);
    const snapshot = JSON.stringify(buffer);
    frames.at(-1)!.values[0] = 99;
    expect(JSON.stringify(buffer)).toBe(snapshot);
  });
});
describe("search correctness", () => {
  for (const algorithm of searchAlgorithms)
    for (const input of [
      [],
      [1],
      [8, 2, 4, 2, 9],
      [5, 5, 5],
      Array.from({ length: 24 }, (_, i) => 24 - i),
    ])
      it(`${algorithm} handles ${JSON.stringify(input)} and absent targets`, () => {
        for (const target of [0, 1, 2, 5, 8, 24, 99]) {
          const original = [...input],
            frames = generateFrames(input, algorithm, target),
            last = frames.at(-1)!;
          expect(input).toEqual(original);
          expect(last.operation).toBe(
            input.includes(target) ? "found" : "not-found",
          );
          if (input.includes(target)) {
            expect(last.values[last.sorted[0]]).toBe(target);
            if (algorithm === "Linear Search")
              expect(last.sorted[0]).toBe(input.indexOf(target));
          } else expect(last.sorted).toEqual([]);
          if (algorithm === "Binary Search") {
            expect(last.values).toEqual([...input].sort((a, b) => a - b));
            expect(last.comparisons).toBeLessThanOrEqual(
              input.length ? Math.floor(Math.log2(input.length)) + 1 : 0,
            );
          }
          expect(last.swaps).toBe(0);
          expect(last.writes).toBe(0);
        }
      });
});
describe("displayed code and synchronized operations", () => {
  for (const algorithm of algorithms)
    it(`${algorithm} has runnable code that agrees with the visual trace`, () => {
      const implementation = Function(
        `return (${definitions[algorithm].code.join("\n")})`,
      )() as (a: number[], target?: number) => number[] | number;
      const input =
          algorithm === "Binary Search" ? [1, 2, 3, 3, 9] : [9, 3, 1, 3, 2],
        result = implementation([...input], 3),
        last = generateFrames(input, algorithm, 3).at(-1)!;
      expect(result).toEqual(
        algorithm.endsWith("Sort") ? last.values : last.sorted[0],
      );
      for (const f of generateFrames([3, 2, 1], algorithm, 2))
        if (f.operation === "compare")
          expect(definitions[algorithm].code[f.line]).toMatch(/if \(/);
    });
  it("rejects non-finite input", () =>
    expect(() => generateFrames([1, NaN, 3], "Merge Sort")).toThrow(
      RangeError,
    ));
});
