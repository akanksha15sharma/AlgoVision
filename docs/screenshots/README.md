# Real application screenshots

No screenshots have been captured in this sandbox. Localhost server listening and Chrome startup are denied. Do not use social artwork or fabricated UI images as application screenshots.

In an unrestricted browser:

1. Run `npm ci --include=optional`, `npm run build:vercel`, then `npm run preview`.
2. Open the printed local URL. Wait for page loading, then use browser Developer Tools → Capture screenshot (or a normal OS screenshot).
3. Capture these real states, and use these file names:

| File | Viewport | State |
| --- | --- | --- |
| `overview-desktop.png` | 1440 × 1000 | Landing hero with the actual 3D scene visible |
| `comparison-desktop.png` | 1440 × 1000 | `/compare`, shared playback advanced, counters and charts readable |
| `recursion-desktop.png` | 1440 × 1000 | `/recursion`, N-Queens board or a populated LCS table |
| `practice-desktop.png` | 1440 × 1000 | `/practice`, submitted answer and its explanation |
| `dashboard-mobile.png` | 390 × 844 | `/dashboard`, saved local progress, dark theme |
| `playground-mobile.png` | 390 × 844 | `/visualizer`, visible controls and readable values |

4. Crop out personal browser UI and inspect for accidental sensitive content. Save actual PNGs here and add Markdown image links to the README.
5. Record browser/version, viewport, theme, and whether the enhanced WebGL renderer or fallback was active. Test reduced motion separately; do not suggest a static capture proves animation performance.

The checked-in `public/social-preview.png` is brand artwork, not a screenshot. Its Pillow source is `scripts/generate-brand-assets.py`; asset regeneration is optional and requires Pillow plus the DejaVu Sans fonts at the paths in that script. Core app installation requires only Node and npm.
