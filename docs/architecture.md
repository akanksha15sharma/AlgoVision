# Architecture, roadmap, and interview walkthrough

## Responsibility boundaries

The engine is independent of React and can run in a worker later. Every Frame contains a value snapshot, active and settled indices, counters, a message, and a code line. React selects a frame and renders it. Cleanup in the playback effect prevents stale intervals. Progress is the only persisted state. UI primitives have typed variants; visual styles and responsive rules remain centralized.

App.tsx owns the navigation shell. Routed learning pages are composed in app/pages.tsx; the interactive workspace and playback hook live with the algorithm feature. ArrayChart is a reusable presentation component. As the catalog grows, split each learning page into its own feature module. HashRouter keeps deployment entirely static. There are no API keys, backend calls, or server state.

## Development roadmap

1. Foundation — complete: strict TypeScript, Vite, Tailwind, owned UI primitives, routing, Zustand, Vitest, Testing Library.
2. Core learning loop — complete: five algorithms, immutable traces, playback, input validation, comparisons and swaps, code highlights, complexity notes.
3. Learning experience — complete: searchable catalog, per-algorithm deep links, browser-local progress, contextual explanations, interview preparation.
4. Next release: add merge/quick sort and stack/queue visualizations, add focused edge-case exercises.
5. Expansion: graph traversal with an SVG canvas, keyboard playback shortcuts, trace checkpoints and worker computation for larger datasets, browser end-to-end and accessibility testing, CI checks.

## Placement interview explanation

“I built a frontend-only algorithm learning platform. The main engineering decision was to separate algorithm execution from animation. Pure TypeScript functions produce immutable execution snapshots. React renders one snapshot at a time, making pause, reverse, reset, and replay deterministic. Local component state manages playback, while Zustand persists learning progress. React Router separates learning tasks, and reusable UI primitives keep the interface consistent.”

Walk through the engine first, then the playback effects, then the tests. Demonstrate an unsorted array with duplicates, step forward and back, change speed, and run a missing search target. Explain the sorting invariant and distinguish algorithm auxiliary space from visualization trace memory. Discuss why precomputation is appropriate for small educational inputs and how generators, checkpoints, and Web Workers could scale it.

## Testing strategy

Engine tests verify sorting with duplicates, input immutability, target lookup, missing targets, and empty input. UI tests verify invalid-input feedback, deterministic stepping, routing, and catalog filtering. Playback hook tests verify speed, completion, trace changes, and timer cleanup. TypeScript checks and the Vite production build validate the complete source bundle. Browser testing remains a separate verification layer; see browser-checklist.md for the remaining real-browser checks and the sandbox limitation.
