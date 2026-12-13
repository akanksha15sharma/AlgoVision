# Algorithm variants, traces, and complexity

| Algorithm      | Best time                   | Average time | Worst time | Auxiliary space  | Stable |
| -------------- | --------------------------- | ------------ | ---------- | ---------------- | ------ |
| Bubble Sort    | O(n)                        | O(n²)        | O(n²)      | O(1)             | Yes    |
| Selection Sort | O(n²)                       | O(n²)        | O(n²)      | O(1)             | No     |
| Insertion Sort | O(n)                        | O(n²)        | O(n²)      | O(1)             | Yes    |
| Merge Sort     | O(n log n)                  | O(n log n)   | O(n log n) | O(n)             | Yes    |
| Quick Sort     | O(n log n)                  | O(n log n)   | O(n²)      | O(n) worst stack | No     |
| Heap Sort      | O(n) for equal-valued input | O(n log n)   | O(n log n) | O(1)             | No     |
| Linear Search  | O(1)                        | O(n)         | O(n)       | O(1)             | —      |
| Binary Search  | O(1)                        | O(log n)     | O(log n)   | O(1) for search  | —      |

## Exact variants

- Bubble Sort exits early after a pass with no swaps.
- Selection Sort finds a minimum and swaps only when its index differs from the next output position.
- Insertion Sort uses adjacent swaps and stops at the first smaller-or-equal neighbor.
- Merge Sort recursively sorts two halves, writes a stable merge buffer (left first on ties), and copies it back. The buffer is displayed independently so main-array identities stay unique in every frame.
- Quick Sort uses a last-element pivot and Lomuto partitioning. No-op swaps are not counted. Sorted or equal-valued inputs may produce quadratic time and O(n) recursion depth; average stack depth is O(log n).
- Heap Sort constructs a max heap bottom-up and uses iterative sift-down. Its early exit makes equal-valued input linear, while typical and worst-case time are O(n log n). Heap construction alone is O(n).
- Linear Search returns the first matching input index.
- Binary Search searches a sorted copy prepared by the workspace. Its displayed indices refer to that sorted array and need not be the first duplicate match. Search counters exclude preparation; sorting the copy costs O(n log n) time and at least O(n) copy space.

## Counter definitions

A comparison is a logical inspection of two values; Binary Search counts one midpoint probe per iteration. Loop and index-bound tests are not counted. A swap exchanges two distinct array positions, including equal values when the algorithm calls for that exchange, and writes two values. Self-swaps do not count.

Value writes count main-array assignments and Merge Sort buffer appends. A merge of length k writes k values into its buffer and k values back into the array, for 2k writes and zero swaps. The copy-back is one visual frame matching the displayed `splice` operation.

Algorithm space labels exclude the visualization's precomputed trace. Storing F frames of n values uses O(Fn) snapshot space, plus metadata and temporary buffer snapshots. UI inputs are intentionally bounded to 24 values for predictable educational playback.

## Synchronization

Each frame includes stable IDs, values, operation, counters, active and settled indices, excluded indices, explanation, and exact code-line index. Pivot/range and auxiliary-buffer data are optional. Both visual views read that same frame. Switching views or moving the camera cannot alter the algorithm state. Seeking backward restores the corresponding counters, highlights, code line, and buffer.

The displayed JavaScript functions are complete, runnable examples. Authoring tags are removed from displayed code but supply the operation-to-line mapping. Tests execute every snippet and compare its output with the engine's trace.
