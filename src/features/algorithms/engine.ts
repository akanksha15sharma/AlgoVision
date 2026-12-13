import { definitions } from "./catalog";
import {
  algorithms,
  type Algorithm,
  type Frame,
  type Item,
  type Operation,
} from "./types";
export { algorithms, sortAlgorithms, searchAlgorithms } from "./types";
export type { Algorithm, Frame, Item, Operation } from "./types";
export const code = Object.fromEntries(
  algorithms.map((a) => [a, definitions[a].code]),
) as Record<Algorithm, string[]>;
type Details = Partial<
  Pick<Frame, "active" | "range" | "pivot" | "buffer" | "excluded">
>;
/** Immutable snapshots preserve item identity so duplicate values animate correctly. */
export function generateFrames(
  input: number[],
  algorithm: Algorithm,
  target = 42,
): Frame[] {
  if (input.some((v) => !Number.isFinite(v)))
    throw new RangeError("Array values must be finite numbers.");
  const a: Item[] = input.map((value, id) => ({ id, value })),
    frames: Frame[] = [],
    settled = new Set<number>();
  let comparisons = 0,
    swaps = 0,
    writes = 0;
  const emit = (
    tag: string,
    operation: Operation,
    message: string,
    details: Details = {},
  ) => {
    const line = definitions[algorithm].lines[tag];
    if (line === undefined)
      throw new Error(`Unknown code tag ${algorithm}/${tag}`);
    frames.push({
      values: a.map((x) => x.value),
      ids: a.map((x) => x.id),
      active: [],
      sorted: [...settled].sort((x, y) => x - y),
      excluded: [],
      message,
      comparisons,
      swaps,
      writes,
      line,
      operation,
      ...details,
      ...(details.buffer
        ? {
            buffer: {
              start: details.buffer.start,
              items: details.buffer.items.map((x) => ({ ...x })),
            },
          }
        : {}),
    });
  };
  const swap = (i: number, j: number) => {
    if (i !== j) {
      [a[i], a[j]] = [a[j], a[i]];
      swaps++;
      writes += 2;
    }
  };
  const range = (lo: number, hi: number): [number, number] | undefined =>
    lo <= hi ? [lo, hi] : undefined;
  const excluded = (lo: number, hi: number) =>
    a.map((_, i) => i).filter((i) => i < lo || i > hi);
  emit("start", "ready", "Ready when you are. Press play to explore.");
  if (algorithm === "Linear Search") {
    for (let i = 0; i < a.length; i++) {
      comparisons++;
      emit(
        "compare",
        "compare",
        `Compare ${a[i].value} with target ${target}.`,
        { active: [i], excluded: excluded(i, a.length - 1) },
      );
      if (a[i].value === target) {
        settled.add(i);
        emit("found", "found", `Found ${target} at index ${i}.`, {
          excluded: excluded(i, i),
        });
        return frames;
      }
    }
    emit("missing", "not-found", `${target} was not found.`, {
      excluded: a.map((_, i) => i),
    });
    return frames;
  }
  if (algorithm === "Binary Search") {
    a.sort((x, y) => x.value - y.value || x.id - y.id);
    emit("prepare", "range", "Binary search starts with a sorted array.", {
      range: range(0, a.length - 1),
    });
    let lo = 0,
      hi = a.length - 1;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      comparisons++;
      emit(
        "compare",
        "compare",
        `Compare ${a[mid].value} with target ${target}.`,
        { active: [mid], range: [lo, hi], excluded: excluded(lo, hi) },
      );
      if (a[mid].value === target) {
        settled.add(mid);
        emit("found", "found", `Found ${target} at index ${mid}.`, {
          excluded: excluded(mid, mid),
        });
        return frames;
      }
      const moveRight = a[mid].value < target;
      if (moveRight) lo = mid + 1;
      else hi = mid - 1;
      emit(
        moveRight ? "right" : "left",
        "range",
        `Discard the ${moveRight ? "left" : "right"} half; ${Math.max(0, hi - lo + 1)} candidates remain.`,
        { range: range(lo, hi), excluded: excluded(lo, hi) },
      );
    }
    emit("missing", "not-found", `${target} was not found.`, {
      excluded: a.map((_, i) => i),
    });
    return frames;
  }
  if (algorithm === "Bubble Sort")
    for (let end = a.length - 1; end > 0; end--) {
      let changed = false;
      for (let j = 0; j < end; j++) {
        comparisons++;
        emit(
          "compare",
          "compare",
          `Compare ${a[j].value} and ${a[j + 1].value}.`,
          { active: [j, j + 1], range: [0, end] },
        );
        if (a[j].value > a[j + 1].value) {
          swap(j, j + 1);
          changed = true;
          emit("swap", "swap", "Swap to put the smaller value first.", {
            active: [j, j + 1],
            range: [0, end],
          });
        }
      }
      settled.add(end);
      emit("settle", "settle", `${a[end].value} is settled at index ${end}.`);
      if (!changed) break;
    }
  if (algorithm === "Selection Sort")
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) {
        comparisons++;
        emit(
          "compare",
          "compare",
          `Compare ${a[j].value} with the current minimum ${a[min].value}.`,
          { active: [min, j], range: [i, a.length - 1] },
        );
        if (a[j].value < a[min].value) min = j;
      }
      if (min !== i) {
        swap(i, min);
        emit("swap", "swap", `Move the minimum ${a[i].value} to index ${i}.`, {
          active: [i, min],
        });
      }
      settled.add(i);
      emit("settle", "settle", `Index ${i} is now in its final position.`);
    }
  if (algorithm === "Insertion Sort")
    for (let i = 1; i < a.length; i++) {
      let j = i;
      while (j > 0) {
        comparisons++;
        emit(
          "compare",
          "compare",
          `Compare ${a[j - 1].value} and ${a[j].value} in the sorted prefix.`,
          { active: [j - 1, j], range: [0, i] },
        );
        if (a[j - 1].value <= a[j].value) break;
        swap(j - 1, j);
        emit("swap", "swap", "Move this value left into the sorted prefix.", {
          active: [j - 1, j],
          range: [0, i],
        });
        j--;
      }
      emit(
        "settle",
        "settle",
        `The first ${i + 1} values are sorted, but may still move later.`,
        { range: [0, i] },
      );
    }
  if (algorithm === "Merge Sort") {
    const merge = (lo: number, hi: number) => {
      if (lo >= hi) return;
      const mid = Math.floor((lo + hi) / 2);
      emit(
        "split",
        "range",
        `Split indices ${lo}–${hi} into ${lo}–${mid} and ${mid + 1}–${hi}.`,
        { range: [lo, hi] },
      );
      merge(lo, mid);
      merge(mid + 1, hi);
      const left = a.slice(lo, mid + 1),
        right = a.slice(mid + 1, hi + 1),
        out: Item[] = [];
      let i = 0,
        j = 0;
      const append = (item: Item, tag: string) => {
        out.push(item);
        writes++;
        emit(
          tag,
          "buffer",
          `Write ${item.value} into merge buffer slot ${out.length - 1}.`,
          { range: [lo, hi], buffer: { start: lo, items: out } },
        );
      };
      while (i < left.length && j < right.length) {
        comparisons++;
        emit(
          "compare",
          "compare",
          `Compare ${left[i].value} from the left half with ${right[j].value} from the right half.`,
          {
            active: [lo + i, mid + 1 + j],
            range: [lo, hi],
            buffer: { start: lo, items: out },
          },
        );
        if (left[i].value <= right[j].value) append(left[i++], "bufferLeft");
        else append(right[j++], "bufferRight");
      }
      while (i < left.length) append(left[i++], "tailLeft");
      while (j < right.length) append(right[j++], "tailRight");
      a.splice(lo, out.length, ...out);
      writes += out.length;
      emit(
        "commit",
        "commit",
        `Copy the merged range ${lo}–${hi} back into the array.`,
        {
          range: [lo, hi],
          active: Array.from({ length: hi - lo + 1 }, (_, k) => lo + k),
        },
      );
    };
    merge(0, a.length - 1);
  }
  if (algorithm === "Quick Sort") {
    const sort = (lo: number, hi: number) => {
      if (lo > hi) return;
      if (lo === hi) {
        settled.add(lo);
        return;
      }
      const pivot = a[hi].value;
      let i = lo;
      emit("pivot", "range", `Choose ${pivot} at index ${hi} as the pivot.`, {
        pivot: hi,
        range: [lo, hi],
      });
      for (let j = lo; j < hi; j++) {
        comparisons++;
        emit(
          "compare",
          "compare",
          `Compare ${a[j].value} with pivot ${pivot}.`,
          { active: [j, hi], pivot: hi, range: [lo, hi] },
        );
        if (a[j].value <= pivot) {
          if (i !== j) {
            swap(i, j);
            emit(
              "swap",
              "swap",
              `Move ${a[i].value} into the smaller-or-equal partition.`,
              { active: [i, j], pivot: hi, range: [lo, hi] },
            );
          }
          i++;
        }
      }
      const moved = i !== hi;
      swap(i, hi);
      settled.add(i);
      emit(
        "place",
        moved ? "swap" : "settle",
        `Pivot ${pivot} is settled at index ${i}.`,
        { pivot: i, active: moved ? [i, hi] : [], range: [lo, hi] },
      );
      emit(
        "partition",
        "range",
        `Sort the ranges on either side of settled pivot ${pivot}.`,
        { pivot: i, range: [lo, hi] },
      );
      sort(lo, i - 1);
      sort(i + 1, hi);
    };
    sort(0, a.length - 1);
  }
  if (algorithm === "Heap Sort") {
    const sift = (root: number, size: number) => {
      while (2 * root + 1 < size) {
        let largest = root;
        const left = 2 * root + 1,
          right = left + 1;
        comparisons++;
        emit(
          "left",
          "compare",
          `Compare left child ${a[left].value} at ${left} with parent candidate ${a[largest].value}.`,
          { active: [left, largest], range: [0, size - 1] },
        );
        if (a[left].value > a[largest].value) largest = left;
        if (right < size) {
          comparisons++;
          emit(
            "right",
            "compare",
            `Compare right child ${a[right].value} at ${right} with maximum candidate ${a[largest].value}.`,
            { active: [right, largest], range: [0, size - 1] },
          );
          if (a[right].value > a[largest].value) largest = right;
        }
        if (largest === root) {
          emit("settle", "range", `Heap order holds below index ${root}.`, {
            range: [0, size - 1],
          });
          break;
        }
        swap(root, largest);
        emit(
          "swap",
          "swap",
          `Move the larger child up; continue sifting from index ${largest}.`,
          { active: [root, largest], range: [0, size - 1] },
        );
        root = largest;
      }
    };
    for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) {
      emit("build", "range", `Build the max heap by sifting index ${i}.`, {
        range: range(0, a.length - 1),
      });
      sift(i, a.length);
    }
    for (let end = a.length - 1; end > 0; end--) {
      swap(0, end);
      settled.add(end);
      emit(
        "extract",
        "swap",
        `Move heap maximum ${a[end].value} to its final index ${end}.`,
        { active: [0, end], range: range(0, end - 1) },
      );
      sift(0, end);
    }
  }
  a.forEach((_, i) => settled.add(i));
  emit("done", "done", "All done! Every value is in its place.");
  return frames;
}
