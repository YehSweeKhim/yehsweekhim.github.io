# Ticket 02: Project Scaffolding, Warm Paper Design System & Full-Screen Layout

**Type**: `wayfinder:task`
**Status**: closed
**Assignee**: Antigravity
**Blocked by**: none
**Blocks**: [Ticket 03: 3D Lanyard & Animated Watercolor Badge](./03-3d-lanyard-physics.md), [Ticket 04: Smooth Scroll & Career Chapter Timeline](./04-apple-scroll-engine.md), [Ticket 08: Corner Vinyl Audio, Pixel Carrot Cursor & Bunnies](./08-vinyl-cursor-and-bunnies.md)

## Question

How should the Next.js App Router stack, Warm Ecru / Whipped Butter / Terracotta design system, expressive typography, shared UI primitives and modules, and full-viewport section rules be structured and maintained?

## Resolution

1. **Core Tech Stack**:
   - **Framework**: Next.js 15 App Router + React 19 + TypeScript ([`src/app/layout.tsx`](../../../src/app/layout.tsx), [`src/app/page.tsx`](../../../src/app/page.tsx)); the single page is statically prerendered.
   - **3D & Canvas**: React Three Fiber 9, `@react-three/drei` 10, Three.js, plus DPI-aware 2D canvases (`WatercolorCanvas`, `PlayfulCursor`, `BunnyRunner`, `HeroRoamingBunny`, `DockBunny`).
   - **Scroll & Animation**: Lenis, GSAP (`gsap`, `@gsap/react`, `ScrollTrigger`), Framer Motion, Lucide React icons.
   - **Content & Seams**: copy/links/images in [`src/content/`](../../../src/content/); shared behaviour in [`src/lib/`](../../../src/lib/) (`visibleLoop`, `useOnScreen`, `bubbleCadence`, `bunnySprite`, `dreamAudio`).
   - **Tests**: Vitest (`npm test`) — `visibleLoop`, `bubbleCadence`, `bunnySprite`, and `content` suites.

2. **Warm Paper, Whipped Butter & Terracotta Palette ([`src/app/globals.css`](../../../src/app/globals.css), [`src/app/page.tsx`](../../../src/app/page.tsx))**:
   - **Canvas Surfaces**: Global `#fbf9f5`, Hero `#f7f4ef` (Warm Ecru), My Journey `#fdfcf9` (Warm Ivory), Life Outside of work `#fbf8f2` (Soft Cream Paper), section dividers `border-[#eae5db]`.
   - **Whipped Butter (`#faefc8` / `#fbf4dc`, border `#e3cd84` / `#eadba8`)**: `My Journey` CTA, vinyl center label, eyebrow pills, TV dial & channel buttons, active timeline nodes.
   - **Terracotta (`#c87d65`, hover `#b56b53`)**: Editorial italic display phrases, `Say Hello` pills, vinyl border & notes, progress indicators, postmark stamps.
   - **Ink & Brand Tints**: `#1d1d1f` headings, `#332d29` pixel outlines, `#5c5248` / `#6e6e73` body; LinkedIn `#0A66C2`, GitHub `#24292F` (Hero pills and Contact Modal buttons); go-to-spot map pin `#d6493e`.
   - **Ambient Pigment Layer**: [`WatercolorCanvas.tsx`](../../../src/components/effects/WatercolorCanvas.tsx) paints drifting watercolor washes at ¼ resolution / 30fps under a `28px` blur (visually identical, far cheaper); [`PillButton.tsx`](../../../src/components/ui/PillButton.tsx) provides `primary`, `secondary`, `warm`, `butter`, `accent`, `ghost` pills (`sm`, `md`).
   - **Tailwind**: v3.4 with `theme.extend` adding the v4-style sizes `shadow-2xs`, `shadow-xs`, `drop-shadow-xs`, `backdrop-blur-xs` ([`tailwind.config.ts`](../../../tailwind.config.ts)) — only use classes that exist in v3 or are defined there.

3. **Typography ([`src/app/layout.tsx`](../../../src/app/layout.tsx), [`src/app/globals.css`](../../../src/app/globals.css))**:
   - `.font-display-sans`: **Bricolage Grotesque** (`700`, `800`) for the Hero headline and section/card headings.
   - `.font-editorial-serif`: **Fraunces** (`SOFT 100, WONK 1`, italic `500–600`) for terracotta italic accents and quotes.
   - `.font-handwritten`: **Kalam** (`400`) for polaroid margin captions.
   - `.font-vinyl`: **Shrikhand** for the vinyl title (`Dream`); `.font-playful`: **Fredoka** (`500–700`) for the artist (`LISA`).

4. **Full-Viewport (`min-h-screen`) Section & Dev-Server Rules**:
   - All 3 top-level sections (`Hero`, `My Journey`, `Life Outside of work`) **must** keep `min-h-screen`. My Journey and Life Outside of work are top-aligned with matching top padding.
   - Don't run `npm run build` in the same folder as a running `next dev` (shared `.next/`); validate with `npx tsc --noEmit` and `npm test`, or build in a separate copy.
