# Architecture, roadmap, and interview walkthrough

## Responsibility boundaries

The engine is independent of React and can run in a worker later. Every Frame contains values and stable item IDs, active/settled/excluded indices, counters, an operation kind, a message, a code line, and optional range, pivot, or merge-buffer data. React selects a frame and renders it. Cleanup in the playback effect prevents stale intervals. Learning progress and appearance preferences are persisted independently. UI primitives have typed variants; visual styles and responsive rules remain centralized.

App.tsx owns the navigation shell. Each studio is a feature module behind a cached Suspense import in app/routes.ts; the shared playback hook lives with the algorithm feature. ArrayChart is a reusable presentation component. BrowserRouter uses clean URLs with Vercel static rewrites, and legacy hash bookmarks migrate before React mounts. Build-time route metadata shells support canonical and social tags without a backend. There are no API keys, backend calls, or server state.

## Development roadmap

1. Foundation — complete: strict TypeScript, Vite, Tailwind, owned UI primitives, routing, Zustand, Vitest, Testing Library.
2. Core learning loop — complete: all eight algorithms, immutable traces, playback, input validation, comparisons and swaps, code highlights, complexity notes.
3. Learning experience — complete: searchable catalog with categories, per-algorithm deep links, browser-local progress, contextual explanations, interview preparation.
4. Visual redesign — local implementation complete: detailed landing page, shared navigation, themed routes, dimensional demo, original isometric diagrams, viewport reveals, and reduced-motion controls. Three.js/R3F/Motion dependencies are installed, and their full TypeScript checks and production build pass. Real-browser and GPU verification remain pending browser access.
5. Algorithm expansion — complete: Merge, Quick, and Heap Sort; shared 3D playground for all eight algorithms; identity-preserving swaps; auxiliary buffers; camera orbit/zoom; synchronized seekable 2D/3D views.
6. Next release: stack/queue visualizations and focused edge-case exercises.
7. Expansion: graph traversal with an SVG canvas, keyboard playback shortcuts, trace checkpoints and worker computation for larger datasets, browser end-to-end and accessibility testing, CI checks.

## Placement interview explanation

“I built a frontend-only algorithm learning platform. The main engineering decision was to separate algorithm execution from animation. Pure TypeScript functions produce immutable execution snapshots. React renders one snapshot at a time, making pause, reverse, reset, and replay deterministic. Local component state manages playback, while Zustand persists learning progress. React Router separates learning tasks, and reusable UI primitives keep the interface consistent.”

Walk through the engine first, then the playback effects, then the tests. Demonstrate an unsorted array with duplicates, step forward and back, change speed, and run a missing search target. Explain the sorting invariant and distinguish algorithm auxiliary space from visualization trace memory. Discuss why precomputation is appropriate for small educational inputs and how generators, checkpoints, and Web Workers could scale it.

## Testing strategy

Engine tests verify sorting with duplicates, input immutability, target lookup, missing targets, and empty input. UI tests verify invalid-input feedback, deterministic stepping, routing, and catalog filtering. Playback hook tests verify speed, completion, trace changes, and timer cleanup. Landing-page tests cover navigation, the dimensional demo, hidden-tab pausing, theme persistence, reduced motion, FAQ interaction, mobile navigation, and the skip link. TypeScript checks and the Vite production build validate the complete source bundle. Browser testing remains a separate verification layer; see browser-checklist.md for the remaining real-browser checks and the sandbox limitation.

## Renderer architecture

Visual effects use a typed renderer boundary, with build-time aliases selecting installed enhanced packages or the local fallback. The educational engine is independent of graphics support. The Three.js/R3F renderer uses demand rendering and a capped device pixel ratio; the demo responds to viewport and page visibility. See design-system.md for design tokens, performance, accessibility, and the current verification limits.

Renderer integration tests mount actual R3F components with Three.js meshes, substituting the GPU draw surface. They check stable-ID position/color updates, physical materials, studio lighting, label generation, yaw, reduced-motion snapping, camera frustums across aspect ratios, and context-loss listener cleanup. A separate DOM suite checks capability caching, visibility remounts, hidden-page startup, and graceful fallback. Installed enhanced dependencies and their integration tests are both checked by TypeScript.

## Identity and synchronization

Each input value receives a unique numeric ID, including duplicates. The execution engine swaps/reorders the item objects and snapshots both IDs and values. React keys the 3D bars by identity, so a swap moves two existing bars instead of changing the heights at two stationary indices. Camera pose, view mode, and renderer availability never modify execution state.

Merge Sort reads sorted halves into a separately visualized buffer, then commits that merged range in one copy-back frame. Every main-array frame remains a permutation of the original items, and the buffer is a distinct rendering layer with its own keys. This avoids duplicated or disappearing bars during auxiliary writes.

Code snippets carry stripped authoring tags that map semantic operations to exact displayed code lines. Tests execute the displayed functions and compare their outputs with the visual traces. Metadata supplies both the workspace and library, including Quick Sort's worst-case stack space and Binary Search's preparation cost.
