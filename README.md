# AlgoVision

A standalone DSA learning studio built with React, TypeScript, Vite, Tailwind CSS, owned shadcn-style primitives, React Router, and Zustand. The redesigned experience includes an editorial landing page, dimensional algorithm illustrations, an interactive sorting demo, themed learning tools, and device-local progress. Every algorithm has a synchronized 2D/3D playground.

## Run locally

Requires Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

```sh
npm test
npm run typecheck
npm run build
npm run preview
```

No account, backend, platform SDK, external models, remote textures, or runtime CDN is required. The core learning tools work without WebGL.

## Algorithms and controls

The library includes **Bubble, Selection, Insertion, Merge, Quick, and Heap Sort**, plus **Linear and Binary Search**. Each has:

- A 2D/3D toggle that preserves the current execution frame and playback.
- Animated identity-preserving 3D bars, smooth swap paths, glowing comparison/pivot/settled states, and readable value/index labels.
- Pointer and keyboard camera rotation, zoom, and camera reset.
- Play/pause, forward/reverse stepping, speed control, seek timeline, replay, and reset.
- Custom arrays and randomization: 3–24 integers from 1 to 100. Searches include a validated target field.
- Synchronized executable JavaScript excerpts, explanations, comparison/swap/value-write counts, working ranges, and complexity analysis.
- Merge Sort's auxiliary buffer and copy-back stages; Quick Sort pivot partitions; Heap Sort's heap-build and extraction stages.

See [algorithm variants, counters, and complexity](docs/algorithms.md).

## Enhanced 3D and motion

Three.js, React Three Fiber, Motion, and Three.js types are declared as optional dependencies. Their actual implementations live in `src/features/visuals/enhanced/`.

**Verification status:** the optional packages are installed locally. The actual Three.js/R3F/Motion integrations pass their full TypeScript checks and the production build, and the automated suite passes. Real-browser layout and WebGL runtime verification remain blocked by sandbox restrictions. The local CSS 3D and Web Animations fallbacks are also covered by the automated UI tests.

With registry access, run:

```sh
npm run setup:3d
npm run typecheck
npm test
npm run build
```

`setup:3d` explicitly installs the pinned optional packages and checks their TypeScript integration. Restart Vite after installation. Vite selects the enhanced modules automatically when the packages are available; no CDN or network loading occurs at runtime. The lockfile should be retained after online installation so the enhanced dependency graph is reproducible.

The normal build prints which renderer is available. Enhanced code is additionally typechecked when all optional packages are present; the offline application does not pretend that the WebGL integration has been verified.

## Architecture

- `src/app`: shared navigation, footer, routing, library, learning path, and interview studio.
- `src/features/home`: detailed landing page and interaction tests.
- `src/features/algorithms`: typed algorithm catalog/code, pure execution engine, identity-preserving immutable frames, workspace, playback hook, and tests.
- `src/features/visuals`: renderer contract, interactive demonstration, WebGL error boundary, and enhanced/offline renderer implementations.
- `src/components`: reusable array chart, isometric SVG illustrations, scroll reveals, and UI primitives.
- `src/lib/appearance.tsx`: light/dark/system preference, effects toggle, OS motion preference, and appearance persistence.
- `src/stores`: browser-local learning progress, stored separately from appearance preferences.
- `scripts/visual-features.mjs`: build-time capability detection and renderer aliases.

The learning loop is **validated input → pure algorithm → immutable frames → playback state → React view**. The homepage demonstration reuses the same engine and playback hook. Visual effects never determine algorithm correctness.

## Routes

- `/#/`: landing page.
- `/#/visualizer`: complete interactive playground; supports `?algorithm=Binary%20Search`.
- `/#/library`: searchable catalog with sorting/searching categories.
- `/#/roadmap`: saved learning progress.
- `/#/guide`: interview workflow and project explanation.

Legacy root algorithm links such as `/#/?algorithm=Bubble%20Sort` redirect to the playground. Hash routing works on static hosting without rewrites.

## Accessibility and performance

The OS reduced-motion setting and the visible effects toggle disable decorative motion. Algorithm playback is user-initiated. Both themes use shared semantic color tokens and persist locally; a small prepaint script applies the saved theme before React mounts.

The WebGL scene is lazy-loaded only when visible, supported, and motion is enabled. Its camera fits both portrait and desktop viewports. Context loss switches to the local dimensional fallback, and WebGL capability is probed once per mounted preview. It uses demand rendering, a pixel-ratio cap of 1.5, simple geometry, one bounded 1024-pixel soft-shadow map, and no postprocessing or external textures or models. Shared physical bar materials, warm key lighting, cool fill lighting, and emissive accents provide depth. It unmounts offscreen or in a hidden tab. The demo timer pauses when hidden; CSS ambient effects pause offscreen. Hover and background effects use transform and opacity. A WebGL error boundary and local dimensional illustration preserve the learning experience when graphics fail.

Navigation includes a mobile menu, skip link, visible focus states, accessible theme/effects controls, and keyboard scene rotation. Large arrays and code panes scroll within their own regions.

## Verification

Automated engine, playback, DOM interaction, theme, reduced-motion, and navigation tests are provided. When the optional packages are installed, integration tests reconcile the real R3F/Three.js scene and run the real Motion React renderer. Only GPU drawing is substituted; tests check material colors, identity-preserving swap interpolation, buffer rendering, camera orbit/zoom, portrait/desktop frustums for 3–24 values, context loss, and listener cleanup. `npm run typecheck` checks application and test TypeScript; `npm run build` produces `dist/`.

Real-browser verification is unavailable in this sandbox: local server listening sockets and Chrome startup operations were denied. jsdom tests do not verify actual layout or WebGL. See [the browser checklist](docs/browser-checklist.md) for desktop, mobile, theme, motion, and WebGL checks.

See [the architecture, roadmap, and interview walkthrough](docs/architecture.md) and [the visual system notes](docs/design-system.md).

See [the renderer verification report](docs/verification.md) for evidence and remaining browser/push limitations.
