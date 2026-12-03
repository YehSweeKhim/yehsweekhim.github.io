# About Me — Yeh Swee Khim's Interactive Portfolio

A warm, tactile, interactive personal portfolio built with Next.js 15 (React 19), React Three Fiber, GSAP ScrollTrigger, Framer Motion, and Lenis. Styled in a **Warm Ecru (`#F7F4EF`), Whipped Butter (`#FAEFC8`), and Terracotta (`#C87D65`)** editorial paper palette with watercolor illustrations, real-photo polaroids, a corner turntable vinyl player, a 3D swinging lanyard badge, playful pixel-art bunny companions, and an interactive off-duty reel.

> **Context & Architecture Index**: Start with **[docs/wayfinder/MAP.md](./docs/wayfinder/MAP.md)** and its linked **[Wayfinder Tickets (`01`–`09`)](./docs/wayfinder/tickets/)** plus **[GLOSSARY.md](./GLOSSARY.md)** — together they document every active component, module seam, design token, copy rule, custom DOM event/attribute, and asset.

## Highlights
- **Corner Peek-In Vinyl (`CornerVinylPlayer` + `dreamAudio`)**: Grooved spinning vinyl in the top-left corner playing *"Dream"* by LISA (`/dream.m4a`) with inertia spin/coast physics, S-curved tonearm, and floating hand-drawn music notes. Tries to play on load and falls back to the visitor's first click/tap/key (browser autoplay policy).
- **Interactive 3D Lanyard (`LanyardCard`)**: Swinging 3D badge with a photo portrait on the front, 4 live-animated watercolor spot-illustrations beside justified *"A little about me"* notes on the flip side, and a sparkle backdrop on flip. Renders only while on-screen.
- **Playful Pixel Bunnies & Carrot Cursor (`PlayfulCursor`, `BunnyRunner`, `HeroRoamingBunny`, `DockBunny`)**:
  - Swaying pixel carrot cursor across the Hero and a playable bottom-horizon bunny & mushroom runner (`BunnyRunner`).
  - Mini red-scarf bunny (`HeroRoamingBunny`) that orbits the inner vinyl label, steps across the letters of `"Hi, I'm Swee Khim"`, and hops along the lanyard's top rim, with speech bubbles (tip always pointing at the bunny) only while sitting.
  - Companion `DockBunny` strolling along the floating bottom `CommandDock`.
- **Scrubbed Career Timeline (`CareerTimeline`)**: Lenis-synced GSAP `ScrollTrigger` progress beam and zero-jump chapter highlights — two engineering roles, the Singapore Airlines AppChallenge win (1st of 120), and SUTD B.Eng Computer Science & Design — with postmark stamps and skill chips.
- **Life Outside of Work Reel (`OffDutyReel`)**: Single-viewport horizontal snap reel with portrait photo `PolaroidStack` (handwritten Kalam captions), 3-channel `RetroDramaTv`, and the `@sweekhim.eats` favourite-food post (`WatercolorFoodGallery`) with Google Maps go-to spots.

## Tech Stack
- **Framework**: Next.js 15 App Router, React 19, TypeScript (statically prerendered)
- **Styling & Typography**: Tailwind CSS 3 + Google Fonts (`Bricolage Grotesque`, `Fraunces`, `Kalam`, `Shrikhand`, `Fredoka`)
- **3D Graphics**: React Three Fiber 9, `@react-three/drei` 10, Three.js
- **Scroll & Motion**: Lenis, GSAP (`gsap`, `@gsap/react`, `ScrollTrigger`), Framer Motion
- **Icons**: Lucide React
- **Tests**: Vitest
- **Deployment**: planned on Vercel, with the custom domain's DNS on Cloudflare (DNS-only records). Also published as a static export (`output: "export"` → `out/`) to GitHub Pages at https://yehsweekhim.github.io by `.github/workflows/deploy.yml` on every push to `main`

## Project Layout
- `src/content/` — everything the site says about Swee Khim (profile & links, journey, off-duty items, badge text). Edit copy here.
- `src/lib/` — shared seams: `visibleLoop` / `useOnScreen` (pause off-screen animation), `bubbleCadence` (bunny speech timing), `bunnySprite` (pixel art + `drawSprite`), `dreamAudio` (music singleton).
- `src/components/` — UI by section (`hero`, `lanyard`, `timeline`, `offduty`, `dock`, `nav`, `music`, `effects`, `scroll`, `ui`).
- `public/` — optimised, web-safe assets only. Full-resolution originals live in the git-ignored `assets-originals/`.

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run local development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the site.

3. **Type-check & test (safe while `next dev` is running)**:
   ```bash
   npx tsc --noEmit
   npm test
   ```

4. **Production build** — stop `next dev` first (both use `.next/`), or build in a separate copy of the project:
   ```bash
   npm run build
   ```

## Documentation Map
- **[docs/wayfinder/MAP.md](./docs/wayfinder/MAP.md)** — Master architecture map, section layout, module seams, DOM event/attribute contracts, asset inventory, and links to all tickets:
  - [01 — Content Sanitization, Tone & Editorial Copy](./docs/wayfinder/tickets/01-content-sanitization.md)
  - [02 — Project Scaffolding, Warm Paper Design System & Full-Screen Layout](./docs/wayfinder/tickets/02-project-scaffolding.md)
  - [03 — 3D Lanyard & Animated Watercolor Badge](./docs/wayfinder/tickets/03-3d-lanyard-physics.md)
  - [04 — Smooth Scroll & Scrubbed Career Chapter Timeline](./docs/wayfinder/tickets/04-apple-scroll-engine.md)
  - [05 — Interactive Bento Grid (Superseded & Removed)](./docs/wayfinder/tickets/05-interactive-bento-grid.md)
  - [06 — Off-Duty Reel (Polaroids, Retro TV & Favourite Food Post)](./docs/wayfinder/tickets/06-off-duty-personality.md)
  - [07 — Navigation Bar, Floating Command Dock & Contact Modal](./docs/wayfinder/tickets/07-recruiter-fast-track.md)
  - [08 — Corner Vinyl Audio, Pixel Carrot Cursor & Interactive Bunnies](./docs/wayfinder/tickets/08-vinyl-cursor-and-bunnies.md)
  - [09 — Codebase Audit: Security, Performance & Module Depth](./docs/wayfinder/tickets/09-codebase-audit.md)
- **[GLOSSARY.md](./GLOSSARY.md)** — Core domain, UX and module terminology.
