# Recursion, Backtracking and Dynamic Programming Lab

Visit `/recursion`. All nine algorithms run locally and use the shared playback hook, theme preferences, optional R3F renderer, studio lighting, SVG fallback, and camera controls. Algorithm selection resets the lab. Editing inputs does not change the current walkthrough until Build walkthrough succeeds; invalid input preserves the current trace.

## Execution and rendering

`src/features/recursion/engine.ts` generates immutable snapshots of calls, the live stack, choice paths, saved solutions, boards, DP cells, dependencies, reconstruction paths, and results. The engine has no UI or graphics dependency. Code-line indices refer to teaching pseudocode in `catalog.ts`.

`adapter.ts` computes the complete call-tree layout once per trace, then reveals the nodes as calls execute. Tree numbers are stable call IDs; the call ledger contains full arguments and returned values. In 3D, DP cells use the existing numeric node materials. Unset cells display zero and unreachable infinity displays minus one; coordinate labels and the readable table preserve their actual meaning. The 2D table distinguishes current cells, dependencies, and reconstructed paths. Both views use the same snapshot and playback index.

Bounds keep the complete trace practical: factorial n ≤ 10, recursive Fibonacci n ≤ 8, subsets ≤ 5 distinct values, permutations ≤ 4 distinct values, N-Queens sizes 1–5, stairs n ≤ 16, knapsack ≤ 6 items and capacity ≤ 16, coin change ≤ 6 denominations and amount ≤ 20, and LCS strings ≤ 8 Unicode code points. These are visualization limits, not algorithm limitations.

## Conventions

- Factorial uses 0! = 1. Fibonacci uses F(0) = 0 and F(1) = 1 and deliberately repeats recursive subproblems.
- The empty set has one subset and one permutation (the empty sequence).
- N-Queens enumerates every valid board and checks each earlier row for column/diagonal conflicts.
- Climbing zero stairs has one solution. Allowed steps are 1 and 2.
- Knapsack uses positive weights and nonnegative values; each item is available once. Reconstruction reports zero-based item indices.
- Coin change minimizes count with unlimited reuse. Denominations must be positive and distinct. Unreachable amounts return -1; amount zero needs no coins.
- LCS reconstructs one optimal subsequence, preferring the upper cell on ties. It operates on Unicode code points, not grapheme clusters.

Complexities exclude visualization snapshots and output geometry. Exhaustive backtracking output storage is listed separately. Reducing motion or disabling effects uses the static dimensional fallback and removes decorative transitions, while explicit playback remains available.

## Verification

Tests cover every algorithm, empty and boundary inputs, recursive stack relationships, trace isolation, rendering coordinates, code-line bounds, validation, custom inputs, seeking, replay, 2D/3D switching, and N-Queens solution inspection. Knapsack and LCS are compared with exhaustive references; coin change is compared with a breadth-first amount search. Browser/WebGL pixel and performance verification remain separate from jsdom and scene structure checks.
