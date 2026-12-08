# Wayfinder Map: Warm Editorial & Playful Interactive Portfolio

## Destination

A warm, tactile, genuinely personal interactive portfolio for **Yeh Swee Khim** built on Next.js 15 (App Router, React 19), styled in **Warm Ecru (`#F7F4EF`), Whipped Butter (`#FAEFC8`), and Terracotta (`#C87D65`)**, combining grounded full-stack engineering storytelling with watercolor art and real photos, 3D lanyard physics, corner turntable music playback, and playful pixel-art companions — statically exported (`output: "export"`) and deployed to GitHub Pages.

## Architecture Overview (`src/app/page.tsx`)

All 4 top-level sections sit inside `<ThemeProvider>` (which wraps the tree in `<MotionConfig reducedMotion="user">`) → `<SmoothScrollProvider>` alongside global ambient layers (`WatercolorCanvas`, `PlayfulCursor`, `Navbar`, `CommandDock`) with alternating **Warm (`#f7f4ef`) → Bright (`#fffdf9`) → Warm (`#f4eee4`) → Bright (`#fffdf9`)** paper backgrounds. Hero, My Journey, and Life Outside of work enforce `min-h-screen`, while Personal Projects stays compact so all 3 cards read at a glance. Copy and links come from the **content module** (`src/content/`); ambient animation runs through the **visible loop** (`src/lib/visibleLoop.ts`).

1. **Section 1 — Hero (`min-h-screen`, `#f7f4ef`, `data-cursor-zone="bunny"`)**:
   - **Top-Left Corner Vinyl (`CornerVinylPlayer.tsx` + `dreamAudio.ts`)**: Grooved `220/296/332px` spinning platter playing `/dream.m4a` (*"Dream"* by LISA) with inertia spin/coast physics, `#faefc8` center label (`Dream` in `Shrikhand`, `LISA` in `Fredoka`), S-curved tonearm, and floating SVG notes; shrinks to `0.46` scale when `scrollY > 150`. Its spin loop sleeps once the record coasts to a halt.
   - **Top-Right `Navbar.tsx`**: Single terracotta `Say Hello` `PillButton` (`open-contact-modal`); hides when `scrollY > 150`.
   - **Left Bio Column (`lg:col-span-7`, `z-30`)**: `profile.hero.greeting` (`"Hi, I'm Swee Khim"`, `Bricolage Grotesque` with `6px #f7f4ef` text-stroke halo) + `profile.hero.tagline` (`"Probably building software & chasing good food"`, italic `Fraunces` in `#c87d65`), `profile.hero.intro`, whipped-butter `Projects ↓` CTA (`#projects`) + secondary `My Journey` pill (`#journey`), and brand-tinted LinkedIn (`#0A66C2`) & GitHub (`#24292F`) pills linking to `profile.socials`.
   - **Right 3D Lanyard Column (`lg:col-span-5 lg:-ml-12 xl:-ml-16`, `z-20`)**: `LanyardCard.tsx` (`ssr: false`, static hit-plane, `/me.jpg` photo front texture, animated watercolor back texture, `FlipTrickleBackdrop`); R3F `frameloop` is `"always"` only while on-screen (`useOnScreen`).
   - **Hero Bunnies & Carrot Cursor**: Pixel carrot cursor (`PlayfulCursor.tsx`), playable bunny & mushroom runner (`BunnyRunner.tsx`), and `HeroRoamingBunny.tsx` (`z-40`, `scrollY < 140`) roaming the inner vinyl label, the glyph contours of the greeting, and the lanyard's top rim.

2. **Section 2 — Personal Projects (`#projects`, `#fffdf9`, `py-16 sm:py-20`)**:
   - **`ProjectsSection.tsx` & `ProjectVisuals.tsx`** rendering `projects` from `src/content/projects.ts` in a compact **3-column horizontal shelf** (`01` **Agent Skills** → `https://github.com/YehSweeKhim/skills`, fanned `SKILL.md` index deck; `02` **Mahjong Calculator & Guide** with beveled ivory/jade tiles & tai chip; `03` **Roster Scheduler** with Muji-style shift grid & `Balanced ✓` pill). Linked cards open their repo/app directly (`GitHub ↗` / `Visit ↗`); unreleased cards use dashed drafting-paper styling and upgrade automatically once URLs and `status: "live"` are added.

3. **Section 3 — My Journey (`#journey`, `min-h-screen`, `#f4eee4`, `pt-16 sm:pt-[50px] pb-24`)**:
   - **`CareerTimeline.tsx`** rendering `milestones` from `src/content/journey.ts`: `04` Senior Software Engineer `2024 — 2026`, `03` Software Engineer `2021 — 2024` (both *Enterprise Digital Systems*), `02` Hackathon Champion — 1st of 120 Teams `2020` (*Singapore Airlines AppChallenge*), `01` B.Eng Computer Science & Design `2018 — 2021` (*SUTD*). Postmark stamps (`PROMOTED`, `FIRST ROLE`, `CHAMPION`, `GRADUATED` / `SG · year`), ordered skill chips, and a Lenis-synced GSAP `ScrollTrigger` beam & card glow.

4. **Section 4 — Life Outside of work (`#offduty`, `min-h-screen`, `#fffdf9`)**:
   - **`OffDutySection.tsx` & `OffDutyReel.tsx`**: Top-aligned (`pt-16 sm:pt-[40px] pb-24`, `96px` dock clearance). Native horizontal snap reel (`[--slide-w:88vw] md:[--slide-w:780px] lg:[--slide-w:860px]`, `overscroll-contain`, horizontal trackpad swipes kept away from Lenis), `45%`-opacity side peek, `‹`/`›` chevrons, 3-bar progress indicator:
     - `01` **`PolaroidStack.tsx`**: 5 fanned portrait (`4:5`) photo polaroids (`212/236/252px`) with per-photo focus points and handwritten `Kalam` captions.
     - `02` **`RetroDramaTv.tsx`**: `438px` cream & walnut CRT TV (`/tv-crime.jpg`, `/tv-romance.jpg`, `/tv-comedy.jpg`), rotary dial, `01`/`02`/`03` buttons.
     - `03` **`WatercolorFoodGallery.tsx`**: `356px` `@sweekhim.eats` post with 5 favourite dishes (`03 · Favourite Food`), Google Maps go-to-spot link with pulsing red pin, single tap → next dish, double tap → like.

5. **Floating Bottom Dock (`CommandDock.tsx` + `DockBunny.tsx`)**:
   - Appears at `scrollY > 150` (`↑ Top` via `lenis-scroll-to`, `Projects`, `Journey`, `Life & Food`, `Say Hello` Contact Modal) with `DockBunny` strolling along its top rim.

## Module Seams (`src/lib/`, `src/content/`)

| Seam | Interface | Used by |
| :--- | :--- | :--- |
| **Content Module** (`src/content/`) | `profile`, `projects` / `resolveProjectLink`, `milestones`, `polaroids` / `channels` / `dishes`, `badge` | `layout.tsx` (page metadata & badge photo preload), `page.tsx`, `CommandDock`, `ProjectsSection`, `CareerTimeline`, off-duty components, `LanyardCard` |
| **Visible Loop** (`visibleLoop.ts`, `useOnScreen.ts`) | `createVisibleLoop(el, step, { reducedMotion, maxDt })` → `wake()` / `destroy()`; `useOnScreen(ref)` | `BunnyRunner`, `HeroRoamingBunny`, `DockBunny`, `CornerVinylPlayer`, `WatercolorCanvas`, `LanyardCard`, `usePreloadImages` |
| **Image Preload** (`usePreloadImages.ts`) | `usePreloadImages(ref, srcs, rootMargin)` | `RetroDramaTv`, `WatercolorFoodGallery` |
| **Bubble Cadence** (`bubbleCadence.ts`) | `createBubbleCadence({ firstDelay, duration, gap })` → `tick(dt, moving)` / `hide()` | `HeroRoamingBunny`, `DockBunny` |
| **Pixel Sprites** (`bunnySprite.ts`) | `MINI_BUNNY_*` sprites, `drawSprite(ctx, sprite, x, y, { px, palette, flipX, snap })`, `renderMiniBunnyFrame` | `BunnyRunner`, `HeroRoamingBunny`, `DockBunny` |
| **Dream Audio** (`dreamAudio.ts`) | singleton: attach, subscribe, toggle, first-gesture unlock | `CornerVinylPlayer` |

## Strict Constraints & Operational Guardrails

- **Confidentiality & Copy**: Never name the employer's agency, government/defence agencies, or internal projects (see [Ticket 01](./tickets/01-content-sanitization.md)); never use `"kopi"` (use `"coffee"` / `"iced % Arabica"`, dish names included), `"curious"`/`"curiosity"`, trailing periods on headings, `"Click to..."` prompts, or PDF resume download links.
- **Content**: Edit copy, links and images in `src/content/`; `content.test.ts` must stay green (images exist in `public/` in a browser-safe format, profile/repo links are non-root `https://` URLs, live project links are `https://`, and `status: "live"` projects have a resolved link).
- **Assets**: Only optimised, web-safe images (`jpg`/`png`/`webp`) and the AAC `m4a` in `public/`; originals go in the git-ignored `assets-originals/`. Never put private documents in `public/` — everything there is publicly downloadable.
- **Section Layout**: Maintain `min-h-screen` on Hero, My Journey, and Life Outside of work (keeping Section 4 single-viewport-fitted above `CommandDock` with `pb-24`), and keep `#projects` compact with fixed card heights so `CareerTimeline`'s GSAP `ScrollTrigger` stays calibrated.
- **Dev Server Safety**: Don't run `npm run build` in the same folder as a running `next dev` (shared `.next/`); verify with `npx tsc --noEmit` and `npm test`.

## DOM Attributes, Custom Events & Public Assets

| Contract / Asset | Producer / Path | Consumer / Role |
| :--- | :--- | :--- |
| `data-cursor-zone="bunny"` / `"food"` | Hero `<section>`, Off-Duty Slide `03` | `PlayfulCursor.tsx` zone switching |
| `data-vinyl-player="true"` | `CornerVinylPlayer.tsx` | `dreamAudio.ts` capture-unlock exclusion |
| `data-bunny-perch="vinyl"` / `"vinyl-inner"` | Outer button & non-rotating inner ring (`CornerVinylPlayer.tsx`) | `HeroRoamingBunny.tsx` clearance & `360°` label orbit |
| `data-bunny-perch="headline"` | Greeting `<span>` (`page.tsx`) | `HeroRoamingBunny.tsx` glyph-contour letter-walking |
| `data-bunny-perch="lanyard"` | `LanyardCard.tsx` & `lanyard/index.tsx` | `HeroRoamingBunny.tsx` projected badge top edge |
| `open-contact-modal` (`CustomEvent`) | `Navbar.tsx` (`Say Hello`) | `CommandDock.tsx` opens Contact Modal |
| `lenis-scroll-to` (`CustomEvent`) | `CommandDock.tsx` (`Top`) | `SmoothScrollProvider.tsx` smooth scroll to target |
| In-page `#anchor` links | Hero CTA, dock links | Lenis `anchors: true` (overrides in-flight scroll momentum) |
| `/dream.m4a` | `public/dream.m4a` (128 kbps AAC) | *"Dream"* by LISA audio track |
| `/me.jpg` | `public/me.jpg` | Lanyard front photo (`badge.photoSrc`) |
| `/avatar-watercolor.jpg` | `public/avatar-watercolor.jpg` | Contact Modal portrait, food-post avatar |
| `/polaroid-*.jpg` | `public/` (5 real photos, ≤1000px) | `PolaroidStack` |
| `/tv-*.jpg`, `/food-*.jpg` | `public/` (3 + 5 illustrations/photos, ≤900px) | `RetroDramaTv`, `WatercolorFoodGallery` |

## Decisions & Component Specifications (Tickets)

- [Ticket 01: Content Sanitization, Tone & Editorial Copy Framework](./tickets/01-content-sanitization.md): Public-safe career framing, grounded first-person voice, banned words/patterns.
- [Ticket 02: Project Scaffolding, Warm Paper Design System & Full-Screen Layout](./tickets/02-project-scaffolding.md): Next.js 15 / React 19 stack, palette tokens, typography (incl. `Kalam`), `PillButton`, `WatercolorCanvas`, content module, tests, layout rules.
- [Ticket 03: 3D Lanyard & Animated Watercolor Badge](./tickets/03-3d-lanyard-physics.md): R3F swinging badge, static hit-plane, photo front, justified back notes with watercolor icons, on-screen-only rendering.
- [Ticket 04: Smooth Scroll & Scrubbed Career Chapter Timeline](./tickets/04-apple-scroll-engine.md): Lenis + GSAP ticker sync, anchors, `ScrollTextReveal`, scrubbed `CareerTimeline`.
- [Ticket 05: Interactive Bento Grid (Superseded & Removed)](./tickets/05-interactive-bento-grid.md): Why the bento section was dropped; legacy files deleted.
- [Ticket 06: Off-Duty Reel (Polaroids, Retro Drama TV & Favourite Food Post)](./tickets/06-off-duty-personality.md): Single-viewport `OffDutyReel`, `PolaroidStack`, `RetroDramaTv`, `WatercolorFoodGallery`.
- [Ticket 07: Navigation Bar, Floating Command Dock & Contact Modal](./tickets/07-recruiter-fast-track.md): `Navbar`, Hero CTAs, `CommandDock`, Contact Modal.
- [Ticket 08: Corner Vinyl Audio, Pixel Carrot Cursor & Interactive Bunnies](./tickets/08-vinyl-cursor-and-bunnies.md): `CornerVinylPlayer` + `dreamAudio`, `PlayfulCursor`, `BunnyRunner`, sprites, bubble cadence, `HeroRoamingBunny`, `DockBunny`.
- [Ticket 09: Codebase Audit — Security, Performance & Module Depth](./tickets/09-codebase-audit.md): Next 15 upgrade, Tailwind shadow sizes, media optimisation, visible loop, content module, dead-code removal.
- [Ticket 10: Personal Projects Section (Compact 3-Up Direct-Link Shelf)](./tickets/10-personal-projects.md): Compact `#projects` 3-up shelf before My Journey with direct repo/site links, bespoke tactile micro-visuals, and refined alternating warm/bright paper backgrounds.

## Open Tickets & Frontier

_All decision tickets resolved and synced with the live codebase._

## Out of Scope

- Backend CMS, database storage, or user authentication (purely static).
- Resume PDF download links, a bento/architecture-simulator section, or any employer- or agency-confidential details.
