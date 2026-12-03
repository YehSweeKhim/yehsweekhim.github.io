# Ticket 03: 3D Lanyard & Animated Watercolor Badge

**Type**: `wayfinder:prototype`
**Status**: closed
**Assignee**: Antigravity
**Blocked by**: [Ticket 01: Content Sanitization, Tone & Editorial Copy Framework](./01-content-sanitization.md), [Ticket 02: Project Scaffolding, Warm Paper Design System & Full-Screen Layout](./02-project-scaffolding.md)
**Blocks**: [Ticket 07: Navigation Bar, Floating Command Dock & Contact Modal](./07-recruiter-fast-track.md), [Ticket 08: Corner Vinyl Audio, Pixel Carrot Cursor & Bunnies](./08-vinyl-cursor-and-bunnies.md)

## Question

How should the Hero 3D swinging lanyard badge present Swee Khim's portrait on the front and a playful, animated *"About Me"* story on the back without hover-flip raycast flicker or wasted rendering?

## Resolution

1. **3D Scene & Positioning ([`src/components/lanyard/LanyardCard.tsx`](../../../src/components/lanyard/LanyardCard.tsx), [`src/components/lanyard/index.tsx`](../../../src/components/lanyard/index.tsx))**:
   - Dynamically imported (`ssr: false`) into the right Hero column (`lg:col-span-5 lg:-ml-12 xl:-ml-16 z-20`).
   - Container height: `h-[460px] sm:h-[520px] lg:h-[min(calc(100vh-136px),625px)]`, marked with `data-bunny-perch="lanyard"` on the live container and loading skeleton.
   - Camera `position: [0, 0, 5.45]`, `fov: 42`. Card `<group position={[0, -0.22, 0]}>` holds a `<RoundedBox args={[1.92, 2.96, 0.04]} radius={0.1}>`, metallic clasp, and a cord extending to the top viewport edge.
   - **On-screen-only rendering**: `useOnScreen(wrapRef)` switches the R3F `<Canvas frameloop>` between `"always"` (visible) and `"never"` (scrolled away or tab hidden).

2. **Flicker-Free Hover Flip & Drag Kinematics**:
   - A static invisible hit-plane (`2.06 × 3.06` at `z = 0.25`) never rotates edge-on, eliminating hover-flip oscillation.
   - Hover flips `180°` around Y (`THREE.MathUtils.damp`), pulling back on Z mid-flip, with pointer drag + damped pendulum sway at rest.

3. **Dual-Sided Procedural Canvas Textures (`1024×1600`)** — all text from [`src/content/badge.ts`](../../../src/content/badge.ts):
   - **Front (`createLightBadgeTexture`)**: `badge.photoSrc` (`/me.png`) cropped into a terracotta-ringed circle (initials `YSK` while loading), `YEH SWEE KHIM`, `Full-Stack Software Engineer`, a note card (`5+ years building web & cloud applications` / `Fueled by iced % Arabica & good food`), and the `SINGAPORE 🇸🇬 • GMT+8` footer.
   - **Back (`createAnimatedBackBadge`)**: `"A little about me"` heading and 4 notes word-wrapped and fully justified (last line left-aligned), stacked compactly under the heading. Each sits beside a live watercolor spot-illustration (layered glazes, darker drying edges, granulation, sepia ink lines; seeded so there's no flicker):
     1. Iced `%` latte with drifting milk swirls and bobbing ice — café/food spots
     2. Paper plane gliding past a sun and cloud on a dashed trail — travelling
     3. Retro TV with glowing screen, twitching antennas and a floating heart — dramas & comedy
     4. Table-tennis paddle tapping a bouncing ball with a breathing shadow — staying active
     - Closing italic quote: `“Building things, chasing experiences / and making memories along the way”`.

4. **Behind-Badge Flip Trickle (`FlipTrickleBackdrop`)**:
   - `z-0` canvas behind the `z-10` lanyard cascading watercolor sparkles, petals and diamonds from `y = 0` whenever the badge flips; its loop stops itself once all particles settle.
