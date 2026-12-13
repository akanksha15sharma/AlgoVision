# Browser verification

## Current verification status

The project passed automated engine, DOM interaction, playback, TypeScript, and production build checks. Real-browser verification was attempted in the agent environment, but the sandbox blocked Vite from opening `127.0.0.1:5173` (`listen EPERM`) and blocked Chrome startup socket operations. No real-browser verification or screenshot is claimed.

## Check locally

Run `npm run dev` and open the printed URL in Chrome or Firefox. Also repeat the main playback flow with `npm run build` followed by `npm run preview`.

1. Open each of the five algorithms from the dropdown and library cards. Confirm that direct links retain the selected algorithm and browser back/forward navigation works.
2. Apply `3, 2, 1`. Step forward and backward, play, pause, change speed, reset, and replay. All three sorting algorithms should end with `1, 2, 3`.
3. For either search, use `42, 3, 9` and search for `42`, then `99`. Check found and missing messages. Binary Search should visibly sort the array before searching.
4. Clear the target; try `0`, `101`, and a decimal. An error should appear and playback should be disabled until a valid target is entered.
5. Try malformed arrays, out-of-range integers, 2 elements, and more than 24 elements. Confirm inline feedback and that invalid input does not replace the current trace. Apply 24 values and verify the chart scrolls without overlapping labels or page overflow.
6. Randomize, switch contextual tabs, search the library, visit the interview guide, and open an unknown route to check recovery navigation.
7. Finish a visualization, visit Learning path, and reload. The algorithm should remain completed without duplicate counts.
8. At desktop width and at 375px mobile width, check readable controls, chart scrolling, code scrolling, keyboard focus, and navigation. Tab through the controls and operate them with the keyboard.
9. Inspect the browser console for errors. Runtime network traffic should be limited to locally served frontend files (and Vite's development connection in dev mode).
