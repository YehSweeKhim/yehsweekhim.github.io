# Ticket 08: Corner Vinyl Audio, Pixel Carrot Cursor & Interactive Bunnies

**Type**: `wayfinder:prototype`
**Status**: closed
**Assignee**: Antigravity
**Blocked by**: [Ticket 02: Project Scaffolding, Warm Paper Design System & Full-Screen Layout](./02-project-scaffolding.md), [Ticket 03: 3D Lanyard & Animated Watercolor Badge](./03-3d-lanyard-physics.md)
**Blocks**: none

## Question

How should the top-left Corner Vinyl player (*"Dream"* by LISA), the context-aware Pixel Carrot / Watercolor cursor, the playable Hero bunny runner, and the mini roaming Hero & Dock bunnies work together seamlessly?

## Resolution

1. **Corner Peek-In Vinyl & Audio Singleton ([`CornerVinylPlayer.tsx`](../../../src/components/music/CornerVinylPlayer.tsx), [`dreamAudio.ts`](../../../src/lib/dreamAudio.ts))**:
   - Plays `public/dream.m4a` (*"Dream"* by LISA, 128 kbps AAC ≈ 4.9 MB, `volume = 0.55`, looped) via `<audio id="ysk-dream-audio" autoPlay loop preload="auto" playsInline />` managed by `dreamAudio`.
   - Tries to play on load; when the browser blocks unmuted autoplay, `dreamAudio` arms capture-phase `pointerdown`/`mousedown`/`click`/`keydown`/`touchstart` listeners (ignoring `[data-vinyl-player]`) so the first gesture starts the music. Single-click toggles play/pause; double-click stops.
   - Platter: `220/296/332px` grooved disc, `82 deg/s` inertia spin with coast-to-stop, `#faefc8` center label, S-curved tonearm (`+22°` / `0°`), floating SVG notes; `0.46` scale when `scrollY > 150`. The spin runs through the visible loop and **sleeps** once the record has halted with the music paused, waking on play.
   - Exposes `data-bunny-perch="vinyl"` on the outer button and a non-rotating `data-bunny-perch="vinyl-inner"` ring for stable geometry.

2. **Context-Aware Pixel Carrot & Watercolor Cursor ([`PlayfulCursor.tsx`](../../../src/components/effects/PlayfulCursor.tsx))**:
   - Fine-pointer desktop overlay canvas (`z-50`): swaying pixel carrot with click sparks across the Hero, soft watercolor washes below it. Its loop stops itself when the cursor settles.

3. **Bottom-Horizon Bunny Runner ([`BunnyRunner.tsx`](../../../src/components/hero/BunnyRunner.tsx))**:
   - Playable strip along the bottom of Section 1 (Space/tap to jump): the red-scarf bunny collects carrots and hops over obstacles, including a red toadstool mushroom with a 14-px-wide cap on a 16-px sprite grid. Runs only while on-screen (visible loop).

4. **Shared Pixel Sprites ([`bunnySprite.ts`](../../../src/lib/bunnySprite.ts))**:
   - `MINI_BUNNY_HOP_1`, `MINI_BUNNY_HOP_2`, `MINI_BUNNY_SIT` and `MINI_BUNNY_PALETTE`, shared by all three bunnies.
   - `drawSprite(ctx, sprite, x, y, { px, palette, flipX, snap })` is the single pixel painter (the runner uses `snap: true` with its own obstacle palette); `renderMiniBunnyFrame()` builds on it (bottom-aligned paws, DPI-scaled, mirrored when facing left).

5. **Hero Roaming Mini Bunny ([`HeroRoamingBunny.tsx`](../../../src/components/hero/HeroRoamingBunny.tsx))**:
   - Active while `scrollY < 140` (`z-40`) on a single persistent canvas (`PX = 1.15`) with a sparkle puff on pop-in/out; frozen for reduced-motion users.
   - Random perch order among `["vinyl-inner", "headline", "lanyard"]`, strolling at `28 px/s` with `1–3` passes and multi-second sitting rests.
   - **Perches**: `vinyl-inner` — full `360°` orbit of the inner label on `vw >= 768`; `headline` — offscreen glyph-contour scan of the greeting so paws touch individual letters; `lanyard` — the projected top edge of the 3D badge.
   - **Speech bubbles**: timing from `createBubbleCadence({ firstDelay: 4.2, duration: 2.8, gap: [12, 19] })`. Placement keeps the tip on the bunny: above the head (tail slides along the edge if the bubble is nudged on-screen), beside it when pressed against the page top or walking sideways on the vinyl (falls back to above when the side would go off-screen), and below the head (tail up) when upside-down on the vinyl's lower half.

6. **Dock Bunny ([`DockBunny.tsx`](../../../src/components/dock/DockBunny.tsx))**:
   - Strolls along the `CommandDock` rim; speaks via `createBubbleCadence({ firstDelay: 2.6, duration: 2.6, gap: [11, 17] })`, staying seated until each bubble closes. The bubble is centred with framer-motion's own `x: "-50%"` so its tip sits exactly over the bunny.
