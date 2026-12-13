import type { Algorithm } from "./types";
function snippet(source: string) {
  const lines: Record<string, number> = {};
  const code = source
    .trim()
    .split("\n")
    .map((line, index) => {
      const [text, tags] = line.split(" // @");
      if (tags) for (const tag of tags.split(",")) lines[tag] = index;
      return text;
    });
  return { code, lines };
}
export type Definition = {
  idea: string;
  keyIdea: string;
  tag: string;
  best: string;
  average: string;
  worst: string;
  space: string;
  stable: boolean;
  note: string;
  code: string[];
  lines: Record<string, number>;
};
export const definitions: Record<Algorithm, Definition> = {
  "Bubble Sort": {
    idea: "Compare neighboring values and swap them when they are out of order. Each pass settles the largest remaining value.",
    keyIdea: "Local swaps move the largest value to the end.",
    tag: "A great first step",
    best: "O(n)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    stable: true,
    note: "An early-exit flag makes already sorted input linear. Swaps write two array values.",
    ...snippet(`function bubbleSort(a) { // @start
  for (let end = a.length - 1; end > 0; end--) { // @pass
    let changed = false;
    for (let j = 0; j < end; j++) {
      if (a[j] > a[j + 1]) { // @compare
        [a[j], a[j + 1]] = [a[j + 1], a[j]]; // @swap
        changed = true;
      }
    }
    if (!changed) break; // @settle
  }
  return a; // @done
}`),
  },
  "Selection Sort": {
    idea: "Find the minimum in the unsorted region, then move it to the front. The settled prefix grows one element at a time.",
    keyIdea: "Choose the smallest remaining value for each position.",
    tag: "Find the pattern",
    best: "O(n²)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    stable: false,
    note: "Every remaining value is scanned, even on sorted input. At most n−1 swaps are needed.",
    ...snippet(`function selectionSort(a) { // @start
  for (let i = 0; i < a.length - 1; i++) { // @pass
    let min = i;
    for (let j = i + 1; j < a.length; j++) {
      if (a[j] < a[min]) min = j; // @compare
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]]; // @swap
    } // @settle
  }
  return a; // @done
}`),
  },
  "Insertion Sort": {
    idea: "Grow a sorted prefix. Move each new value left through adjacent swaps until it is in the right position.",
    keyIdea: "Insert the next value into an already sorted prefix.",
    tag: "Build your intuition",
    best: "O(n)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    stable: true,
    note: "This adjacent-swap variant keeps equal values in their original order and excels on nearly sorted inputs.",
    ...snippet(`function insertionSort(a) { // @start
  for (let i = 1; i < a.length; i++) { // @pass
    let j = i;
    while (j > 0) {
      if (a[j - 1] <= a[j]) break; // @compare
      [a[j - 1], a[j]] = [a[j], a[j - 1]]; // @swap
      j--;
    } // @settle
  }
  return a; // @done
}`),
  },
  "Merge Sort": {
    idea: "Split the array into smaller ranges, sort each half, and merge their values into an auxiliary buffer. Then copy the merged range back.",
    keyIdea: "Two sorted halves can be merged in linear time.",
    tag: "Divide, then bring together",
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n log n)",
    space: "O(n)",
    stable: true,
    note: "The buffer is shown separately until a merge commits. Value writes count buffer writes and copies back to the main array. The recursion stack is O(log n).",
    ...snippet(`function mergeSort(a) { // @start
  function merge(lo, hi) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2); // @split
    merge(lo, mid); merge(mid + 1, hi);
    const left = a.slice(lo, mid + 1);
    const right = a.slice(mid + 1, hi + 1);
    const out = []; let i = 0, j = 0;
    while (i < left.length && j < right.length) {
      if (left[i] <= right[j]) { // @compare
        out.push(left[i++]); // @bufferLeft
      } else {
        out.push(right[j++]); // @bufferRight
      }
    }
    while (i < left.length) out.push(left[i++]); // @tailLeft
    while (j < right.length) out.push(right[j++]); // @tailRight
    a.splice(lo, out.length, ...out); // @commit
  }
  merge(0, a.length - 1);
  return a; // @done
}`),
  },
  "Quick Sort": {
    idea: "Choose the last value as a pivot. Partition smaller or equal values to its left, settle the pivot, then sort both remaining ranges.",
    keyIdea: "A settled pivot divides the problem into two ranges.",
    tag: "Make a decisive partition",
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n²)",
    space: "O(n)",
    stable: false,
    note: "Lomuto partitioning uses the last element as pivot. Sorted or equal-valued inputs can cause quadratic time and a linear recursion stack. Average stack depth is O(log n).",
    ...snippet(`function quickSort(a) { // @start
  function sort(lo, hi) {
    if (lo >= hi) return;
    const pivot = a[hi]; let i = lo; // @pivot
    for (let j = lo; j < hi; j++) {
      if (a[j] <= pivot) { // @compare
        if (i !== j) [a[i], a[j]] = [a[j], a[i]]; // @swap
        i++;
      }
    }
    if (i !== hi) [a[i], a[hi]] = [a[hi], a[i]]; // @place
    sort(lo, i - 1); sort(i + 1, hi); // @partition
  }
  sort(0, a.length - 1);
  return a; // @done
}`),
  },
  "Heap Sort": {
    idea: "Build a max heap, where each parent is at least as large as its children. Move the maximum to the end, then repair the remaining heap.",
    keyIdea: "The heap root always holds the next largest value.",
    tag: "Build a stronger structure",
    best: "O(n)",
    average: "O(n log n)",
    worst: "O(n log n)",
    space: "O(1)",
    stable: false,
    note: "Sift-down is iterative, so auxiliary space is constant. All-equal values allow linear-time early exits; typical and worst-case time are O(n log n). Heap construction is O(n).",
    ...snippet(`function heapSort(a) { // @start
  function sift(root, size) {
    while (2 * root + 1 < size) {
      let largest = root, left = 2 * root + 1;
      const right = left + 1;
      if (a[left] > a[largest]) largest = left; // @left
      if (right < size && a[right] > a[largest]) largest = right; // @right
      if (largest === root) break; // @settle
      [a[root], a[largest]] = [a[largest], a[root]]; // @swap
      root = largest;
    }
  }
  for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) sift(i, a.length); // @build
  for (let end = a.length - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]]; // @extract
    sift(0, end);
  }
  return a; // @done
}`),
  },
  "Linear Search": {
    idea: "Check one candidate at a time. Stop at the first matching value or report that the target is absent.",
    keyIdea: "Check each candidate until there is a match.",
    tag: "Start with the basics",
    best: "O(1)",
    average: "O(n)",
    worst: "O(n)",
    space: "O(1)",
    stable: true,
    note: "The first matching index in the input array is returned. Dimmed bars have already been ruled out.",
    ...snippet(`function linearSearch(a, target) { // @start
  for (let i = 0; i < a.length; i++) {
    if (a[i] === target) return i; // @compare,found
  }
  return -1; // @missing
}`),
  },
  "Binary Search": {
    idea: "Search a sorted array by comparing its middle value. Discard half the remaining candidates after each comparison.",
    keyIdea: "Discard half the candidates with each comparison.",
    tag: "Think a little smarter",
    best: "O(1)",
    average: "O(log n)",
    worst: "O(log n)",
    space: "O(1)",
    stable: true,
    note: "Search complexity excludes preprocessing. This workspace first sorts a copy of the input; preparation costs O(n log n) time and at least O(n) copy space. Found indices refer to the sorted array.",
    ...snippet(`function binarySearch(sorted, target) { // @start,prepare
  let left = 0, right = sorted.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (sorted[mid] === target) return mid; // @compare,found
    if (sorted[mid] < target) left = mid + 1; // @right
    else right = mid - 1; // @left
  }
  return -1; // @missing
}`),
  },
};
