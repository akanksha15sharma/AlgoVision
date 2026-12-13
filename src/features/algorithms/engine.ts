export type Algorithm =
  | "Bubble Sort"
  | "Selection Sort"
  | "Insertion Sort"
  | "Linear Search"
  | "Binary Search";
export type Frame = {
  values: number[];
  active: number[];
  sorted: number[];
  message: string;
  comparisons: number;
  swaps: number;
  line: number;
};
export const algorithms: Algorithm[] = [
  "Bubble Sort",
  "Selection Sort",
  "Insertion Sort",
  "Linear Search",
  "Binary Search",
];
export function generateFrames(
  input: number[],
  algorithm: Algorithm,
  target = 42,
): Frame[] {
  const a = [...input],
    frames: Frame[] = [];
  let comparisons = 0,
    swaps = 0;
  const push = (
    active: number[],
    sorted: number[],
    message: string,
    line = 0,
  ) =>
    frames.push({
      values: [...a],
      active,
      sorted,
      message,
      comparisons,
      swaps,
      line,
    });
  push([], [], "Ready when you are. Press play to explore.");
  if (algorithm.includes("Search")) {
    if (algorithm === "Binary Search") {
      a.sort((x, y) => x - y);
      push([], [], "Binary search starts with a sorted array.");
      let l = 0,
        r = a.length - 1;
      while (l <= r) {
        const m = Math.floor((l + r) / 2);
        comparisons++;
        push([m], [], `Compare ${a[m]} with target ${target}.`, 4);
        if (a[m] === target) {
          push([], [m], `Found ${target} at index ${m}.`, 4);
          return frames;
        }
        if (a[m] < target) l = m + 1;
        else r = m - 1;
      }
    } else
      for (let i = 0; i < a.length; i++) {
        comparisons++;
        push([i], [], `Compare ${a[i]} with target ${target}.`, 2);
        if (a[i] === target) {
          push([], [i], `Found ${target} at index ${i}.`, 2);
          return frames;
        }
      }
    push([], [], `${target} was not found.`, code[algorithm].length - 2);
    return frames;
  }
  if (algorithm === "Bubble Sort")
    for (let i = 0; i < a.length - 1; i++) {
      let changed = false;
      for (let j = 0; j < a.length - i - 1; j++) {
        comparisons++;
        push(
          [j, j + 1],
          Array.from({ length: i }, (_, k) => a.length - 1 - k),
          `Compare ${a[j]} and ${a[j + 1]}.`,
          2,
        );
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          swaps++;
          changed = true;
          push(
            [j, j + 1],
            Array.from({ length: i }, (_, k) => a.length - 1 - k),
            `Swap to put the smaller value first.`,
            3,
          );
        }
      }
      if (!changed) break;
    }
  if (algorithm === "Selection Sort")
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) {
        comparisons++;
        push(
          [min, j],
          Array.from({ length: i }, (_, k) => k),
          `Find the smallest remaining value.`,
          2,
        );
        if (a[j] < a[min]) min = j;
      }
      if (min !== i) {
        [a[i], a[min]] = [a[min], a[i]];
        swaps++;
        push(
          [i, min],
          Array.from({ length: i }, (_, k) => k),
          `Move the minimum to index ${i}.`,
          3,
        );
      }
    }
  if (algorithm === "Insertion Sort")
    for (let i = 1; i < a.length; i++) {
      let j = i;
      while (j > 0) {
        comparisons++;
        push(
          [j - 1, j],
          [],
          `Compare adjacent values in the sorted prefix.`,
          2,
        );
        if (a[j - 1] <= a[j]) break;
        [a[j - 1], a[j]] = [a[j], a[j - 1]];
        swaps++;
        push([j - 1, j], [], `Insert this value into its correct position.`, 3);
        j--;
      }
    }
  push(
    [],
    a.map((_, i) => i),
    "All done! Every value is in its place.",
    code[algorithm].length - 2,
  );
  return frames;
}
export const code: Record<Algorithm, string[]> = {
  "Bubble Sort": [
    "function bubbleSort(arr) {",
    "  for (let i = 0; i < arr.length - 1; i++) {",
    "    for (let j = 0; j < arr.length - i - 1; j++) {",
    "      if (arr[j] > arr[j + 1]) swap(arr, j, j + 1);",
    "    }",
    "  }",
    "  return arr;",
    "}",
  ],
  "Selection Sort": [
    "function selectionSort(arr) {",
    "  for (let i = 0; i < arr.length; i++) {",
    "    const min = findMinimum(arr, i);",
    "    swap(arr, i, min);",
    "  }",
    "  return arr;",
    "}",
  ],
  "Insertion Sort": [
    "function insertionSort(arr) {",
    "  for (let i = 1; i < arr.length; i++) {",
    "    for (let j = i; j > 0 && arr[j-1] > arr[j]; j--) {",
    "      swap(arr, j, j-1);",
    "    }",
    "  }",
    "  return arr;",
    "}",
  ],
  "Linear Search": [
    "function linearSearch(arr, target) {",
    "  for (let i = 0; i < arr.length; i++) {",
    "    if (arr[i] === target) return i;",
    "  }",
    "  return -1;",
    "}",
  ],
  "Binary Search": [
    "function binarySearch(sorted, target) {",
    "  let left = 0, right = sorted.length - 1;",
    "  while (left <= right) {",
    "    const mid = Math.floor((left + right) / 2);",
    "    if (sorted[mid] === target) return mid;",
    "    if (sorted[mid] < target) left = mid + 1;",
    "    else right = mid - 1;",
    "  }",
    "  return -1;",
    "}",
  ],
};
