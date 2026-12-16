# Algorithm Comparison Studio

Visit `/compare`. Choose two to four of the six sorts, or compare Linear and Binary Search. Input is restricted to 3–24 integers from 1 to 100, matching the existing bar renderers. Mixed, sorted, reversed, duplicate-heavy, and nearly sorted presets are deterministic. Custom edits remain draft settings until Build comparison succeeds. Invalid submissions preserve the active session.

## Synchronization and fairness

`engine.ts` prepares isolated traces through the existing tested algorithm engine. One shared timeline has as many frames as the longest trace. Each tick advances one trace step in every panel; finished algorithms hold their final state. Reverse seeking restores counters, bars, highlighted code, merge buffers, charts, and status from the same immutable frame. View changes leave the timeline intact. Camera controls are independent per 3D panel.

Sorting algorithms receive identical input copies. Both searches receive the same ascending copy and target, so Binary Search's input requirement is met without comparing it against a differently ordered Linear Search input. Sorting preparation is excluded from search counters, as the UI explains. Duplicate targets can produce different valid match indices.

Execution steps count trace transitions (the initial frame is step zero). Steps include explanatory and control-flow frames; they are not uniform units of CPU work. Comparisons, swaps, and writes use the engine's logical counters. Swaps write two values, merge-buffer writes are counted, and self-swaps do not count. The studio does not claim wall-clock benchmarks, measured memory, or an overall fastest algorithm.

## Charts and summaries

SVG line charts show cumulative counts up to the current shared step. Scales use the session's final values, so seeking does not rescale the chart. Grouped metric bars show all four counts, with readable labels and a live comparison table. Final summaries preserve all ties. Best, average, worst, and auxiliary-space bounds come from the shared algorithm catalog and exclude visualization snapshots.

## Rendering and testing

Panels reuse ArrayChart, MergeBuffer, AlgorithmView3D, shared theme/reduced-motion preferences, and graceful graphics fallback. At most four lazy, demand-rendered WebGL scenes run together. The studio pauses playback when the page becomes hidden. Panels and charts stack on narrow screens; tables and array charts can scroll independently.

Tests cover all sorting algorithms and presets, identical isolated inputs, sorted search preparation, target hits/misses, every live metric at every tick, completion clamping, reverse seeking, ties, input/selection errors, draft settings, four panels, shared controls, rebuilding, replay, view switching, and chart selection. Real-browser layout and GPU performance remain unverified in this environment.
