# Production deployment on Vercel

## Build contract

- Standalone static React/Vite app; no backend, API keys, platform SDK, or runtime third-party asset service.
- Node 22.x, latest patch (Vite requires Node ≥22.12 in that major).
- Install: `npm ci --include=optional`.
- Build: `npm run build:vercel`.
- Output: `dist/`.
- `.vercel/`, environment files, dependencies, test artifacts, and build output stay ignored.

`build:vercel` requires the actual Three.js/R3F/Motion packages, typechecks the enhanced implementation, builds the site, and validates every generated page and asset. The ordinary build remains available for the core fallback. `npm run test:deployment` checks metadata generation without requiring a running server.

## Domain and indexing

Enable Vercel’s system environment variables. The build chooses the explicit public `SITE_URL`, otherwise `VERCEL_PROJECT_PRODUCTION_URL` (or its framework-prefixed equivalent). The explicit URL must be an HTTPS origin, without a path, credentials, query, or fragment. No production URL is hard-coded or inferred from an unverified project name.

`SITE_URL` is public configuration, not a secret. Set it in the Vercel dashboard if needed; do not create or commit environment files. Previews use the production canonical domain but noindex metadata/robots. Builds without an origin also disable indexing. `/dashboard` always has noindex metadata and is omitted from the sitemap.

The metadata plugin generates route-specific HTML shells, Open Graph/Twitter tags, JSON-LD WebApplication information, `robots.txt`, and `sitemap.xml`. Only metadata is prebuilt; interactive page content is client-rendered. The app updates title/description/canonical metadata when navigating in the browser. Social crawlers can read the static head without running React.

## Routing and caching

BrowserRouter uses clean paths. Before it mounts, valid legacy root hash links are translated to same-origin clean URLs, preserving query parameters. Root algorithm-query links still redirect through the existing route.

`vercel.json` maps each known route to its metadata shell and all remaining application paths to `404.html`. Existing static assets are served by Vercel’s filesystem routing. Trailing slashes redirect to the clean form. Unknown SPA paths render the not-found page with noindex metadata but a rewrite status of 200; this is not server-side HTTP 404 handling.

Hashed `/assets/` files get immutable long-term cache headers. Unhashed social/icon files retain normal platform caching. Do not cache HTML immutably. `nosniff`, a conservative referrer policy, and frame denial apply globally. These headers do not replace browser and deployment checks.

References: [Vite SPA deployment](https://vercel.com/docs/frameworks/frontend/vite), [static configuration](https://vercel.com/docs/project-configuration/vercel-json), and [production-domain system variable](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_project_production_url).

## Release verification

Run from the repository root:

```sh
npm test -- --maxWorkers=2
npm run test:deployment
npm run typecheck
npm run build:vercel
```

The current local verification passed 292 application tests, six deployment-metadata tests, full TypeScript checks, `npm run build:vercel`, and built-artifact checks for all 11 routes. No production domain is set in the local build, so indexing is intentionally disabled until Vercel supplies the production domain or `SITE_URL` is configured.

Then use `npm run preview` in an unrestricted environment and complete [the browser checklist](browser-checklist.md). On the actual deployment, directly open and refresh `/`, `/visualizer`, `/structures`, `/networks`, `/recursion`, `/compare`, `/practice`, `/dashboard`, `/roadmap`, `/library`, and `/guide`. Check a legacy hash link, an unknown path, query parameters, back/forward, and static image/asset responses.

Inspect page source for route-specific titles, the production canonical origin, absolute social-image URLs, and no placeholder domains. Open `/social-preview.png`, `/robots.txt`, and `/sitemap.xml`. Verify previews are noindex and the production sitemap excludes `/dashboard`. Validate the actual share preview after publication.

Repeat theme, reduced-motion, keyboard, 320/390/768/1440px layouts, 200% zoom, all algorithm families, quiz completion, saved-progress reload, camera controls, offscreen/hidden-tab behavior, and WebGL context failure. Clear local progress only in a disposable browser profile. Different deployment origins have separate localStorage.

## Current limits

The sandbox denies both Vite’s listening socket and Chrome startup socket operations. Automated route/interaction and real Three.js scene-structure tests run, but real screenshots, rendered responsive layouts, GPU pixels/frame rates, and Vercel’s live routing are not verified here. Deployment preparation does not itself publish a site or create a live URL. Git staging/commit/push was blocked in the previous audit by a read-only `.git`; publication requires a writable local Git checkout and a successful push.
