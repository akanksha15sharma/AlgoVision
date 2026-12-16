# AlgoVision quality audit

## Scope and constraints

Audited the overview, algorithm playground, comparison studio, structures, trees/graphs, recursion/DP, practice, dashboard, roadmap, library, interview guide, and not-found route. The project remains a standalone frontend. The pre-existing README edit was preserved.

Real-browser verification was attempted again: `npm run dev -- --host 127.0.0.1` failed with `listen EPERM` on port 5173; headless Chrome failed on a socket operation with `Operation not permitted`. No installed browser automation tool was available. The plugin directory did not provide a suitable connected local-project testing tool. No screenshot, mobile layout, shader/pixel output, or GPU timing verification is claimed.

## Fixes

- Split all pages behind cached Suspense imports. The shell stays interactive while a page loads, and a scoped error boundary offers reload/navigation recovery if a chunk or page fails.
- Added the missing Structures document title, focus on navigation, Escape-to-close with focus restoration, outside-click dismissal, same-route menu closure, and a scrollable menu for short viewports.
- Added the text tokens used by newer labs, increased muted-label contrast, and gave form boundaries stronger contrast in both themes. Source-color spot checks give 4.68:1 for muted text on the light purple surface, 4.67:1 for faint text on the light page, and form-boundary contrast of 3.37:1 light / 3.55:1 dark. These are token calculations, not a complete rendered-page WCAG assessment.
- Unified studio spacing, heading scales, control target sizes, mobile form widths, readable camera controls, table/array overflow, and reduced-motion transitions. Kept the changes in `src/audit.css` rather than adding more overrides to the existing presentation file.
- Centralized hidden-tab playback pausing in the shared hook and removed duplicate listeners. Existing speed, seeking, replay, and trace-reset behavior remain covered by regression tests.
- Made legacy appearance and algorithm-progress persistence resilient to denied/full storage and malformed records. Valid existing completion data survives hydration; stale IDs and invalid preference types are ignored. Practice retains its existing independent persistence and error notice.
- Fixed array slot layout so capacity slots stay fixed through insertion/deletion rather than moving as the element count changes.
- Reworked 3D pointer connections to reuse fixed curve control points and GPU buffers, cache endpoint objects, and skip work for unchanged endpoints. Stable edges do not rewrite their geometry. Materials and buffers are explicitly disposed. Existing demand rendering, visibility checks, DPR cap, soft-shadow bounds, reduced-motion fallback, and graphics context-loss handling remain in place.

## Performance evidence

The previous production entry chunk was approximately 590.57 kB (188.41 kB gzip). After page splitting it is approximately 383.09 kB (123.55 kB gzip), a 35% reduction in the entry chunk. Route and shared chunks load separately, so this is not a claim that all site JavaScript shrank by 35%. The optional Three.js shared chunk remains approximately 836 kB / 222 kB gzip and still produces Vite's size advisory; it is fetched only when an eligible visible enhanced scene is requested. GPU frame rates are unmeasured.

## Verification

The regression suite includes all existing algorithm, practice, persistence, playback, and renderer tests. New checks open every route, verify landmarks/headings/title, exercise menu keyboard behavior and focus, test loading/error recovery and import caching, validate blocked/corrupt legacy storage, check hidden-tab pausing, verify fixed array slots, and inspect reusable Three.js edge buffers. Route tests preload the same cached imports to make synchronous interaction tests deterministic; separate tests exercise the actual pending/failure states.

Required commands: `npm test -- --maxWorkers=2`, `npm run typecheck`, `npm run build`, and `git diff --check`. The renderer tests use real Three.js/R3F scene objects with GPU drawing substituted. Browser verification remains the explicit limitation above.
