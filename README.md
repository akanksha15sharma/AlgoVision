# AlgoVision

**An interactive DSA learning studio built for understanding, practice, and interview preparation.**

AlgoVision turns algorithm execution into reversible 2D and 3D walkthroughs. Explore data structures, compare algorithms on identical inputs, trace recursion and DP, and practice with explanations and device-local progress. It is a standalone frontend: no backend, account, API key, runtime CDN, or Sites dependency.

![AlgoVision social artwork: interactive algorithms, comparison, and practice](public/social-preview.png)

*Original brand/social artwork, not a screenshot of the application.*

## Features

| Studio | What you can do |
| --- | --- |
| Algorithm playground | Bubble, Selection, Insertion, Merge, Quick, and Heap Sort; Linear and Binary Search. Customize inputs, seek forward/backward, inspect code, explanations, ranges, and operation counts. |
| Data Structures Lab | Arrays, singly/doubly/circular linked lists, stacks, queues, circular queues, and deques. Explore insertion, removal, lookup, traversal, boundary cases, and pointer updates. |
| Trees & Graphs Lab | Binary trees, BST insertion/deletion, inorder/preorder/postorder/level-order, BFS, DFS, and Dijkstra. Supply nodes and directed/undirected weighted edges. |
| Recursion & DP Lab | Factorial, Fibonacci, subsets, permutations, N-Queens, climbing stairs, 0/1 knapsack, coin change, and LCS. Follow call stacks, choices, solution boards, dependencies, and reconstructed results. |
| Comparison Studio | Run 2–4 sorts side by side, or compare both searches. One timeline drives every panel, live charts, counters, and complexity summaries; completed algorithms hold their final state. |
| Practice Zone | 36 questions across nine topics: MCQs, JavaScript output prediction, complexity, and short-answer challenges. Use hints, explanations, bookmarks, guided retries, and scored quizzes. |
| Roadmap & dashboard | Nine reversible milestones, topic mastery, first-attempt accuracy, quiz history, bookmarks, and personalized next-step recommendations. |
| Interview studio | Explain invariants, complexity, edge cases, architecture, and implementation tradeoffs with a concrete dry run. |

Both themes, responsive layouts, keyboard controls, OS reduced-motion support, and a decorative-effects toggle are shared across the app. The enhanced renderer uses Three.js/R3F with camera rotation, zoom, generated labels, studio lighting, and bounded soft shadows. An SVG/CSS dimensional fallback preserves the learning tools when WebGL is unavailable.

## Tech stack

- **Application:** React 19, TypeScript, Vite 8, React Router.
- **UI:** Tailwind CSS 4, owned Radix-based shadcn-style primitives, Lucide icons, semantic CSS tokens.
- **Graphics and motion:** Three.js, React Three Fiber, Motion; optional package detection and local fallbacks.
- **State:** Zustand; localStorage persistence with validation and storage-failure recovery.
- **Testing:** Vitest, React Testing Library, jsdom, real Three.js/R3F scene tests, and Node deployment checks.
- **Deployment:** Vercel static output, clean routes, generated route metadata, sitemap, robots rules, and cached hashed assets.

## Installation

Use the latest **Node.js 22 LTS** (22.12 or newer within 22.x), with npm. `.nvmrc` and `package.json` select Node 22.

```sh
git clone https://github.com/akanksha15sharma/AlgoVision.git
cd AlgoVision
nvm use                       # optional, if using nvm
npm ci --include=optional
npm run dev
```

Open the URL printed by Vite. No environment files are needed for local use. Keep `package-lock.json` for reproducible installs. Graphics packages are optional for the core application; `npm run build:3d` explicitly requires the enhanced renderer and fails if its packages or checks are unavailable.

```sh
npm test -- --maxWorkers=2
npm run test:deployment
npm run typecheck
npm run build
npm run verify:production
npm run preview
```

`npm run preview` serves the built application; it is not the production hosting service. For a deployment-equivalent graphics check, use `npm run build:vercel`.

## Usage guide

1. **Explore:** open the playground, choose an algorithm, and apply a custom array. Play or step, adjust speed, seek backward, switch 2D/3D without losing the frame, and rotate/zoom the camera.
2. **Compare:** select 2–4 sorting algorithms and a preset or custom array, then build the comparison. Both searches receive the same ascending array and target. Preparation is excluded from search counters.
3. **Build structures:** choose a structure, prepare an operation, and step through the result. Finish the current trace before preparing the next operation, or reset with custom values.
4. **Trace networks:** use BST insertion-order values or binary-tree level-order values with `null` gaps. Graph edges use `from to weight`, separated by lines or semicolons. Dijkstra requires nonnegative weights.
5. **Recurse and reuse:** choose one of nine algorithms, build a walkthrough, inspect stack/choice/table state, and reconstruct a result. Input limits keep complete traces responsive.
6. **Practice:** filter by topic/format, submit an answer, and read the explanation. A topic quiz has four questions; a mixed quiz has five. Hints are recorded separately from scores.
7. **Track:** bookmark questions, complete roadmap milestones, and visit Progress. Solved status means ever correct; first-attempt accuracy does not improve through retries. Quiz history retains the latest 50 completed quizzes.

Sorting/search arrays accept 3–24 integers from 1 to 100. Each other lab displays its own limits and conventions. Challenges use numeric/sequence answers; arbitrary submitted code is not executed. Operation counts and visualization steps are educational measures, not CPU benchmarks.

## Routes

| Path | Page |
| --- | --- |
| `/` | Overview and interactive demo |
| `/visualizer?algorithm=Merge%20Sort` | Algorithm playground |
| `/structures` | Data Structures Lab |
| `/networks` | Trees & Graphs Lab |
| `/recursion` | Recursion, Backtracking & DP Lab |
| `/compare` | Algorithm Comparison Studio |
| `/practice?topic=dp` | Practice Zone |
| `/dashboard` | Device-local progress dashboard |
| `/roadmap` | Structured DSA roadmap |
| `/library` | Searchable algorithm library |
| `/guide` | Interview preparation |

Production uses clean browser-history routes. Old bookmarks such as `/#/visualizer?algorithm=Binary%20Search` migrate to their clean equivalent. Root `?algorithm=` links still redirect to the playground. Direct-route refreshes are handled by `vercel.json`.

## Architecture

```text
src/
  app/                  Navigation, cached route imports, boundaries, metadata
  features/
    algorithms/         Pure sorting/search traces, catalog, shared playback
    structures/         Structure models, operation traces, visual layout
    networks/           Tree/BST/graph engines and visual adapter
    recursion/          Recursion/backtracking/DP traces and tables
    comparison/         Shared timeline, metrics, charts and summaries
    practice/           Typed question bank, grading, quizzes, persisted progress
    visuals/            Renderer contracts, capability checks, enhanced/fallback views
    home/               Landing page and demonstration
  components/           Reusable charts, illustrations, buttons and reveals
  lib/                  Appearance preferences and resilient storage
  stores/               Existing algorithm exploration progress
scripts/                Graphics detection, metadata generation, deployment checks
public/                 Versioned favicon, touch icon and social image
```

```mermaid
flowchart LR
  A[Validated input] --> B[Pure execution engine]
  B --> C[Immutable trace snapshots]
  C --> D[Shared playback index]
  D --> E[2D or 3D view]
  D --> F[Code, counters and explanations]
  G[Practice answers] --> H[Validated local progress]
  H --> I[Dashboard and roadmap]
```

Renderers never decide algorithm correctness. Stable IDs preserve duplicate-value identity during swaps. Pages load on demand; WebGL loads only for a supported, visible scene. Demand rendering, a 1.5 DPR cap, reusable connection buffers, and hidden-tab pausing limit rendering work. Error boundaries provide recovery for page or graphics failures.

Progress stays in this browser/origin. Different domains, incognito windows, or clearing browser data do not share it. There is no account sync. Appearance, algorithm exploration, and practice history use separate storage keys.

## Deploy to Vercel

1. Push the complete local revision to your GitHub repository.
2. Import the repository into Vercel and choose its root directory. Use **Vite**, **Node.js 22.x**, and the checked-in settings: install `npm ci --include=optional`, build `npm run build:vercel`, output `dist`.
3. Enable access to Vercel system environment variables. The build uses `VERCEL_PROJECT_PRODUCTION_URL` to generate absolute canonical, sitemap, and social-image URLs. Alternatively set the public build setting `SITE_URL` to your production HTTPS origin, without a path. Do not commit environment files.
4. Deploy, then open and refresh each route, test a custom array, finish a quiz, reload saved progress, and verify 3D/fallback behavior on desktop and mobile.
5. Put the **actual verified production URL** and GitHub repository on your resume. This README deliberately does not invent a live URL.

Vercel previews and builds without a production origin are `noindex`. `/dashboard` is always marked noindex and excluded from the sitemap. The build emits route-specific HTML **metadata shells**, not server-rendered interactive content; JavaScript is still required. Unknown routes use the app’s not-found shell (an SPA rewrite, not an HTTP 404 response).

See [deployment and release checks](docs/deployment.md). Configuration follows [Vercel’s Vite SPA guidance](https://vercel.com/docs/frameworks/frontend/vite) and [production-domain environment variable documentation](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_project_production_url).

## Screenshots and verification status

Real application screenshots are **pending**. This environment denies local listening sockets and Chrome startup, so no desktop/mobile screenshot or live GPU check is claimed. The header image is original social artwork. [Screenshot capture instructions](docs/screenshots/README.md) list the exact pages and states to capture in an unrestricted browser; add those real captures before sharing a visual portfolio.

**Verified in this checkout:** 292 application tests, six deployment-metadata tests, TypeScript checks, the enhanced Vercel production build, and artifact checks for all 11 routes.

Automated checks cover algorithm correctness and invariants, all routes, interaction flows, input errors, shared playback, quizzes, persistence, theme/reduced motion, camera math, graphics recovery, and static production artifacts. Renderer tests use real Three.js/R3F objects while substituting GPU drawing. The large optional Three.js chunk still produces a size advisory; real device frame rates remain unmeasured.

## Placement and interview talking points

- Built a typed frontend learning platform with pure immutable execution traces and synchronized 2D/3D playback across sorting, searching, structures, trees, graphs, recursion, and DP.
- Implemented side-by-side algorithm comparison with live operation charts, custom datasets, and explanations of fair comparison and complexity tradeoffs.
- Added a 36-question practice bank, scored quizzes, bookmarks, a structured roadmap, and validated local progress with first-attempt accuracy.
- Separated algorithm state from rendering, split routes on demand, optimized reusable 3D connection buffers, and tested recovery when graphics or storage fail.

Explain why bounded precomputed traces simplify reverse seeking, why operation counts differ from wall-clock timing, and how checkpoints/generators/workers could scale beyond the educational input limits. Do not claim measured traffic, GPU benchmarks, or a live deployment until verified.

## Project notes

- [Architecture and interview walkthrough](docs/architecture.md)
- [Algorithm variants and operation counters](docs/algorithms.md)
- [Comparison Studio](docs/comparison-studio.md)
- [Recursion and DP](docs/recursion-lab.md)
- [Practice and progress semantics](docs/practice-zone.md)
- [Visual system](docs/design-system.md)
- [Quality audit](docs/quality-audit.md)
- [Browser checklist](docs/browser-checklist.md)
