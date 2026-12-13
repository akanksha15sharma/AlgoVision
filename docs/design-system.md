# Visual system and renderer design

## Art direction

AlgoVision is a learning studio: editorial composition, precise diagrams, generous space, and interaction that explains a concept. The palette pairs deep blue with mint, muted violet, and warm comparison highlights. Gradients are localized to dimensional illustrations and selected words; diagrams are built specifically for sorting, searching, and the learning path. There are no fabricated testimonials or learner statistics.

The landing page introduces the studio, provides a working sorting experiment, organizes the algorithm catalog, explains the learning loop, offers a clear path into interview preparation, and answers practical questions. Every CTA leads to a working route.

## Shared system

`src/index.css` begins with light/dark semantic tokens and common typography, then defines the landing experience, learning routes, workspace, responsive breakpoints, and reduced-motion rules. `src/visual-polish.css` adds the shared immersive presentation, wider workspace, responsive control dock, and pointer-reactive gradients. Body copy uses the system font stack; headings use tighter tracking and a consistent weight. Code uses a native monospace stack. No remote fonts are required.

Dark mode is an intentional palette, not a color inversion. A prepaint script prevents the default light theme from flashing before persisted settings are loaded. OS dark-mode changes are followed while the preference is `system`; explicit theme changes persist locally.

Motion uses short, bounded page entrances and one-time viewport reveals. Cards lift on hover, diagram satellites float gently, and the scene responds to dragging or an accessible range control. Reduced motion is honored in CSS, the fallback animation adapter, MotionConfig, and scene selection. The effects toggle is an additional user-controlled override; it never overrides an OS request to reduce motion.

## Enhanced renderer boundary

`SceneProps` is shared by the Three.js/R3F renderer and the local CSS 3D illustration. The interactive demo controls operate on real immutable Bubble Sort frames. No renderer mutates execution state.

`visualAliases()` selects actual Three.js/R3F and Motion source only if the corresponding installed modules resolve. Offline source remains fully typed. Enhanced modules have a separate strict TypeScript configuration, checked whenever their libraries and types are installed. No stub types claim that unavailable third-party packages were validated.

The WebGL renderer uses demand invalidation for interpolated height and rotation changes. Stable scenes stop rendering. Visibility and page-visibility checks stop demonstration timers and unmount the Canvas. Device pixel ratio is capped at 1.5. Shared studio lighting uses a warm shadow-casting key, cool fill, and mint rim light. A single bounded 1024-pixel shadow map, physical materials, locally generated soft glow textures, and no postprocessing keep the scene economical. The hero camera fits the actual rotated sculpture bounds; the playground fits the array footprint at default zoom, adjusting for portrait viewports. Context-loss listeners switch to the local fallback and are removed before disposal.

A failed or unsupported WebGL context shows the CSS 3D illustration, and the illustration always remains usable with keyboard controls. Optional-package absence is visible in build output and documented in the README.

## Known verification limits

The optional graphics packages are installed, and the enhanced integration passes full TypeScript checks and the production build. The automated UI suite uses the local renderer; additional integration tests exercise actual R3F reconciliation, Three.js objects, camera projection math, and Motion, while substituting GPU drawing. The sandbox still blocks local listening sockets and Chrome startup, so a real desktop/mobile browser pass, both renderers, live OS preference changes, and actual GPU performance remain part of the browser checklist.

## Algorithm playground

All eight algorithms use the same renderer contract. Amber indicates comparisons, violet a pivot, mint a settled position or match, and dimmed bars a value outside the working range. Value/index chips remain readable independently of 3D overlap, and the merge buffer is a separate labeled region. Controls use shared semantic colors in both themes.

Stable IDs preserve visual identity for duplicate values. Smooth swaps interpolate existing bars through shallow arcs; the camera orbits the fixed array and zooms independently. Animation duration scales with playback speed. A seek timeline and a 2D/3D toggle operate on the same immutable frame. The full geometry envelope is fitted at default zoom for 3–24 bars, while intentional zoom can magnify details. High-contrast billboard labels use locally generated 192×112 textures and are disposed with their bars. Quintic interpolation eases stable bars through swaps. Playback and seek controls sit above the scene in a sticky dock. Decorative gradients pause offscreen and in hidden tabs; fine-pointer parallax coalesces updates into animation frames and disables itself under reduced motion.
