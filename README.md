# AlgoVision

Frontend-only DSA learning workspace built with React, TypeScript, Vite, Tailwind CSS, shadcn/ui-style Radix primitives, React Router, and Zustand.

## Run locally

Requires Node.js 22.12 or newer and npm. This is a standalone frontend project: no backend, hosting account, credentials, or platform services are required.

```sh
npm ci
npm run dev
npm test
npm run typecheck
npm run build
npm run preview
```

## Architecture

- `src/app`: application shell, routes, and page composition.
- `src/features/algorithms`: pure execution engine, typed immutable frames, algorithm code, and correctness tests.
- `src/components/ArrayChart.tsx`: reusable accessible array visualization.
- `src/components/ui`: reusable shadcn-style primitives with Radix Slot, CVA variants, and class merging. Component ownership stays in the repository.
- `src/stores`: Zustand persisted learning preferences. No account or backend is required.
- `src/test`: shared Testing Library setup.

The data flow is **validated input → pure algorithm → immutable frames → selected frame → React view**. Local state owns ephemeral playback and input. Zustand persists completed algorithms in browser localStorage. Hash routing works on static hosting without rewrite rules.

The Vite alias `@/` maps to `src/` and matches the shadcn component configuration.

Supported visualizations: Bubble Sort, Selection Sort, Insertion Sort, Linear Search, Binary Search. Controls include play/pause, reverse and forward stepping, reset, speed adjustment, custom input, randomization, and search target. The library, learning path, interview guide, contextual notes, and progress tracking are functional.

Algorithm complexity labels describe algorithm operations. The visualization itself precomputes a trace, using additional memory proportional to the number and size of frames. Inputs are bounded to 24 elements. Binary Search explicitly sorts the input before searching; that preprocessing cost is separate from the displayed search complexity. Code excerpts are educational pseudocode, not executed code.

## Development workflow

Add or update the algorithm engine first, test correctness and trace immutability, register its metadata/code, then connect the presentation. Run `npm test` and `npm run build` before review. Keep derived frames out of persistent global state. Avoid timer side effects in the algorithm engine; playback timers are managed and cleaned up by React effects.

See [the development roadmap and interview walkthrough](docs/architecture.md).

## Verification

- `npm test`: engine correctness, playback timing and cleanup, input validation, routing, searching, reset, randomization, and large-array rendering.
- `npm run typecheck`: checks application and test TypeScript.
- `npm run build`: creates the static production app in `dist/`.
- `npm run preview`: serves that production build locally.

The automated tests, type checks, and production build pass. A real-browser check was attempted, but the execution sandbox denied Vite's local listening socket (`EPERM`) and Chrome's startup socket operations. DOM tests use jsdom; they do not verify actual browser layout. Browser verification remains incomplete. Follow the [browser checklist](docs/browser-checklist.md) in a normal desktop terminal.

## Static hosting

Serve the contents of `dist/` with any static web server. Hash-based routes work without server rewrites. Learning progress lives only in this browser's localStorage; clearing browser data resets it. No external runtime services are used.
