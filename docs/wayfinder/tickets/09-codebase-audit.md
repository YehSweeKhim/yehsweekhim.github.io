# Ticket 09: Codebase Audit — Security, Performance & Module Depth

**Type**: `wayfinder:task`
**Status**: closed
**Assignee**: Claude Code
**Blocked by**: [Ticket 02: Project Scaffolding, Warm Paper Design System & Full-Screen Layout](./02-project-scaffolding.md)
**Blocks**: none

## Question

What security, performance, framework-standard and architecture issues does the codebase carry, and which fixes are worth making before deploying?

## Resolution

A `/audit-codebase` pass ranked six candidates; all six were implemented:

1. **Dependency CVEs → Next.js 15 / React 19**: `next@14.2.18` carried 36 advisories (incl. critical). Upgraded to `next@15.5.29` (smallest version clearing all), React 19, `@react-three/fiber` 9, `@react-three/drei` 10, `framer-motion` 11.18; removed unused `@react-three/rapier`; `overrides` pins Next's bundled `postcss` to a patched release. `npm audit`: 0 vulnerabilities.
2. **Tailwind v4-only classes on v3**: `shadow-2xs`, `shadow-xs`, `drop-shadow-xs`, `backdrop-blur-xs` silently did nothing; defined in `tailwind.config.ts` with v4 values.
3. **Media weight (~27.6 MB → ~7.8 MB)**: `dream.mp3` 320 kbps (12.3 MB) → `dream.m4a` 128 kbps AAC (4.9 MB), keeping autoplay-on-load with first-gesture fallback; images right-sized (≈2× rendered size, JPEG q80); HEIC photos (Safari-only) converted to JPG. Originals kept in git-ignored `assets-originals/`.
4. **Always-on animation loops**: 8 loops ran at 60fps even off-screen. The **Visible Loop** seam ([`src/lib/visibleLoop.ts`](../../../src/lib/visibleLoop.ts), [`useOnScreen.ts`](../../../src/lib/useOnScreen.ts)) runs loops only while on-screen and the tab is visible, supports sleep/wake and reduced-motion freeze. The lanyard toggles R3F `frameloop`; the watercolor background paints at ¼ resolution / 30fps. Idle main-thread time in Life & Food dropped ~36%.
5. **Scattered content & placeholder links**: the **Content Module** ([`src/content/`](../../../src/content/)) now holds profile, journey, off-duty and badge copy; LinkedIn/GitHub point at the real profiles. `content.test.ts` guards image paths/formats, links, email and ids.
6. **Shallow/duplicated modules & dead code**: removed 11 unreachable files and 4 unused deps ([Ticket 05](./05-interactive-bento-grid.md)); `bunnySprite.ts` gained a shared `drawSprite` (runner's duplicate sprites/painter removed); **Bubble Cadence** ([`src/lib/bubbleCadence.ts`](../../../src/lib/bubbleCadence.ts)) unifies the hero/dock bunny speech timing.

**Verification**: Vitest suites for `visibleLoop`, `content`, `bunnySprite` and `bubbleCadence`; `tsc --noEmit`; `next build`; section-by-section headless Chrome checks.

**Deployment**: statically prerendered; recommended host Vercel with the domain's DNS on Cloudflare (DNS-only records). No private documents are served from `public/`.
