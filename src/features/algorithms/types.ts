export const algorithms = [
  "Bubble Sort",
  "Selection Sort",
  "Insertion Sort",
  "Merge Sort",
  "Quick Sort",
  "Heap Sort",
  "Linear Search",
  "Binary Search",
] as const;
export type Algorithm = (typeof algorithms)[number];
export const sortAlgorithms = algorithms.filter((a) => a.endsWith("Sort"));
export const searchAlgorithms = algorithms.filter((a) => a.endsWith("Search"));
export type Item = { id: number; value: number };
export type Operation =
  | "ready"
  | "compare"
  | "swap"
  | "buffer"
  | "commit"
  | "range"
  | "settle"
  | "done"
  | "found"
  | "not-found";
export type Frame = {
  values: number[];
  ids: number[];
  active: number[];
  sorted: number[];
  excluded: number[];
  message: string;
  comparisons: number;
  swaps: number;
  writes: number;
  line: number;
  operation: Operation;
  range?: [number, number];
  pivot?: number;
  buffer?: { start: number; items: Item[] };
};
