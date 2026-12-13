import { describe, it, expect } from "vitest";
import { generateFrames, algorithms } from "./engine";
describe("algorithm traces", () => {
  for (const algorithm of algorithms.filter((a) => a.includes("Sort")))
    it(`${algorithm} sorts duplicates without mutating its input`, () => {
      const input = [9, 1, 5, 1, 3];
      const frames = generateFrames(input, algorithm);
      expect(frames.at(-1)?.values).toEqual([1, 1, 3, 5, 9]);
      expect(input).toEqual([9, 1, 5, 1, 3]);
      expect(frames[0].values).toEqual(input);
      expect(frames.at(-1)?.sorted).toHaveLength(input.length);
    });
  for (const algorithm of algorithms.filter((a) => a.includes("Search"))) {
    it(`${algorithm} finds a target`, () => {
      const end = generateFrames([4, 2, 8], algorithm, 2).at(-1)!;
      expect(end.values[end.sorted[0]]).toBe(2);
    });
    it(`${algorithm} reports missing target`, () =>
      expect(generateFrames([4, 2, 8], algorithm, 7).at(-1)?.message).toContain(
        "not found",
      ));
  }
  it("handles empty input", () =>
    expect(generateFrames([], "Bubble Sort").at(-1)?.values).toEqual([]));
});
