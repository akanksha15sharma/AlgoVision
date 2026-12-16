# Browser verification

## Current status

Automated tests cover local/offline renderer interactions, actual R3F scene reconciliation and Three.js objects, camera projection at portrait/desktop sizes, context-loss handling, and the real Motion React renderer. GPU drawing is substituted in the scene tests. Full TypeScript checks and the production build also pass with the installed Three.js, React Three Fiber, and Motion packages. The sandbox denies local server sockets and Chrome startup. No screenshot, WebGL runtime verification, or real-browser layout verification is claimed.

## Run in a normal terminal

```sh
npm ci
npm run setup:3d
npm run dev
```

Check the printed URL in Chrome and Firefox. Repeat the main flows against `npm run build` followed by `npm run preview`. If offline, omit `setup:3d` and verify the local fallback.

## Landing page and visual system

- Verify the detailed landing page at `/`, including hero, sorting/searching cards, studio illustration, learning steps, FAQ, final CTA, and footer.
- Play, pause, step, replay, reset, and rotate the sorting sculpture by dragging and by keyboard-operated range input. Compare values and status messages with the demo frames.
- Confirm that categories open the correct library filter and each CTA leads to a working route.
- Test light, dark, and initial system appearance. Reload to verify persisted theme and absence of a light-theme flash.
- Set OS reduced motion. Confirm there is no floating, hover translation, scroll reveal, page movement, or automatic demo. The controls and content must remain accessible. Test the effects toggle independently.
- Scroll the illustration offscreen and hide the tab. The demonstration should pause and the WebGL renderer should unmount. Use Performance tools to verify demand rendering and a stable idle GPU load.
- Disable WebGL or trigger context failure; confirm that the local CSS 3D illustration and all learning tools still work.
- Check 320px, 375px, 768px, 1024px, and 1440px widths for overflow, readable controls, code scrolling, chart scrolling, and navigation. Check touch dragging without preventing vertical page scroll.
- Test mobile menu open/close, keyboard navigation, skip link, focus rings, FAQ disclosure, theme/effects button labels, and 200% zoom.

## Learning functionality

1. Open all eight algorithms from library cards, the dropdown, and direct links. Test browser back/forward and legacy `/#/?algorithm=Bubble%20Sort` links.
2. Apply `3, 2, 1`. Step forward/backward, play, pause, change speed, reset, and replay. All six sorting algorithms must finish with `1, 2, 3`.
3. Search `[42, 3, 9]` for `42`, then `99`. Verify found/missing messages. Binary Search sorts input before searching.
4. Clear the target; enter `0`, `101`, and a decimal. Verify feedback and disabled playback until a valid target is entered.
5. Test malformed arrays, range limits, 2 and 25 elements. Invalid input must preserve the trace. Apply 24 values and verify horizontal chart scrolling without page overflow.
6. Randomize; switch contextual tabs; filter/search the library; verify its empty state; visit the guide and an unknown route.
7. Finish an algorithm and reload Learning path. Algorithm exploration must remain visible in Progress without duplicate counts; roadmap milestones are tracked separately.
8. Inspect console/network activity. Runtime traffic should remain local, including after installing enhanced packages; no CDN resources are needed.

## Eight-algorithm playground

- Test Bubble, Selection, Insertion, Merge, Quick, and Heap Sort, Linear Search, and Binary Search in both 2D and 3D.
- Switch views while paused and playing; verify that the step, code, counters, values, and explanation are preserved. Seek forward/backward, replay, and change playback speed.
- Use duplicates to verify that individual bars move rather than merely changing height. During Merge Sort, inspect the auxiliary buffer and copy-back stage; ensure no main-array values disappear.
- Check Quick Sort's pivot coloring and settled partitions, Heap Sort's child/parent comparisons and extraction, and Binary Search's excluded regions and sorted-input preparation.
- Rotate through a full orbit, zoom in/out, and reset the camera without changing the execution step. Test 24-element arrays on narrow screens.
- Verify 3D numeric labels in both themes, pointer hover highlights, reduced-motion immediate updates, and that unsupported WebGL still provides the dimensional fallback and 2D view.

## Production and all studios

- Use the built app and check direct clean routes, refresh, query strings, back/forward, and old hash links. See deployment.md for the complete route matrix and metadata checks.
- Exercise arrays, all linked lists, stack/queue/circular queue/deque operations, overflow/underflow, custom resets, and 2D/3D camera controls.
- Exercise BST insertion and every deletion case; sparse binary trees; tree traversals; directed/undirected BFS/DFS; and Dijkstra with zero weights, cycles, and unreachable nodes.
- Run all nine recursion/backtracking/DP examples, inspect call stacks and saved solutions, and check DP dependencies and reconstructed results.
- Compare 2–4 sorts and both searches, seek through a shared timeline, confirm completed panels hold, and validate chart/summary counts.
- Complete, retry, bookmark, filter, and revisit practice questions; finish and abandon quizzes; check score/history persistence, first-attempt accuracy, milestone toggles, and recommendations after reload.
- Check page-loading and error recovery, blocked local storage, menu Escape/outside-click behavior, navigation focus, and tab-hidden playback pausing.
- Capture actual screenshots using screenshots/README.md. No screenshot is a substitute for testing animation or GPU performance.
