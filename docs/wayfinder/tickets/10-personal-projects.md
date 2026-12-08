# Ticket 10: Personal Projects Section (Compact 3-Up Direct-Link Shelf)

**Type**: `wayfinder:task`
**Status**: closed
**Assignee**: Antigravity
**Blocked by**: [Ticket 01: Content Sanitization, Tone & Editorial Copy Framework](./01-content-sanitization.md), [Ticket 02: Project Scaffolding, Warm Paper Design System & Full-Screen Layout](./02-project-scaffolding.md), [Ticket 07: Navigation Bar, Floating Command Dock & Contact Modal](./07-recruiter-fast-track.md)
**Blocks**: none

## Question

How should a new **Personal Projects** section (`#projects`) be inserted between **Hero** and **My Journey** (`#journey`) to showcase 1 released repo (`Agent Skills`) and 2 upcoming projects (`Mahjong Calculator & Guide`, `Roster Scheduler`) so visitors can scan what each project does at a glance, click released cards straight through to their repo/site, and experience crisp paper-tone contrast across all 4 sections?

## Resolution

Implemented a compact **3-column horizontal project shelf** with direct-link cards, backed by the Content Module and bespoke hover-reactive stationery artifacts:

1. **Placement & High-Contrast Warm Paper Alternation ([`src/app/page.tsx`](../../../src/app/page.tsx))**:
   - Inserted Section 2 (`#projects`, `bg-[#fffdf9]`, compact vertical padding `py-16 sm:py-20` with no wasted viewport void) directly before **My Journey** (`#journey`):
     - Section 1 — Hero: `#f7f4ef` (Warm Ecru)
     - Section 2 — Personal Projects (`#projects`): `#fffdf9` (Crisp Paper White)
     - Section 3 — My Journey (`#journey`): `#f4eee4` (Warm Linen Paper — lifts the white-to-butter timeline cards)
     - Section 4 — Life Outside of work (`#offduty`): `#fffdf9` (Crisp Paper White)
   - Updated the Hero CTA row so the whipped-butter primary pill points to `#projects` (`Projects ↓`) alongside a secondary `My Journey` pill (`#journey`).

2. **Content Module & Tests ([`src/content/projects.ts`](../../../src/content/projects.ts), [`src/content/content.test.ts`](../../../src/content/content.test.ts))**:
   - Added typed `projects` and `projectsSectionCopy` with concise, clear single-sentence summaries for:
     - `01` **Agent Skills** (`status: "live"`, `Open Source`, `https://github.com/YehSweeKhim/skills`)
     - `02` **Mahjong Calculator & Guide** (`status: "building"`, `In the Works`)
     - `03` **Roster Scheduler** (`status: "planned"`, `Up Next`)
   - Added `resolveProjectLink(project)` (`liveUrl ?? repoUrl`, hostname-based `"github"` vs `"visit"` classification) and extended `content.test.ts` to guard unique project `id`/`num`, non-empty `title`/`summary`, no trailing periods on titles, required links on `status: "live"` projects, non-root `https://` `repoUrl`s, root-or-path `https://` `liveUrl`s, and web-safe `public/` images when `imageSrc` is set.

3. **Compact 3-Up Direct-Link Cards ([`ProjectsSection.tsx`](../../../src/components/projects/ProjectsSection.tsx), [`ProjectCardFrame.tsx`](../../../src/components/projects/ProjectCardFrame.tsx), [`ProjectVisuals.tsx`](../../../src/components/projects/ProjectVisuals.tsx))**:
   - **Server/Client Split**: `ProjectsSection` and `ProjectVisuals` (using a shared `VisualTray` + typed `Record<ProjectVisual, React.FC>` lookup) stay Server Components so static SVG artifacts stay out of the client bundle; Framer Motion lives only in the thin `"use client"` `ProjectCardFrame` leaf.
   - **Direct Link Behavior**: Cards with a resolved `liveUrl` or `repoUrl` render as whole-card external links (`<motion.a target="_blank" rel="noreferrer">` with concise new-tab `aria-label`) with a top-right `GitHub ↗` (or `Visit ↗`) pill and Framer Motion `whileHover` lift (governed by app-wide `<MotionConfig reducedMotion="user">` in `ThemeContext.tsx`). Unreleased projects render as non-clickable dashed drafting-paper `<motion.article>` cards and automatically upgrade to clickable shipped link cards once a URL and `status: "live"` are added in `src/content/projects.ts`.
   - **Bespoke Tactile Micro-Visuals** (`h-[156px]`, pure CSS/SVG hover transitions gated by `motion-safe:`, zero background RAF loops, plus `imageSrc` screenshot override support):
     - `skills-deck`: 3 layered `SKILL.md` index cards with folder tabs fanning on hover over a whipped-butter dot-grid tray.
     - `mahjong-tiles`: 4 beveled Singapore-style ivory & jade Mahjong tiles (`中`, `發`, `一筒`, `三索`) with a stitched `5 Tai · Ping Hu` butter chip.
     - `roster-grid`: Muji-style `WEEK 14 · ROSTER` shift board (`AM` butter, `PM` terracotta, `OFF` stone) with a sage `Balanced ✓` pill.

4. **Floating Command Dock ([`CommandDock.tsx`](../../../src/components/dock/CommandDock.tsx))**:
   - Added `Projects` (`href="#projects"`, `Layers` icon) right before `Journey` with compact mobile spacing (`px-1.5 sm:px-3 text-[11px] sm:text-xs` on nav links and tighter mobile padding on `Say Hello`) plus `inert={!scrolled}` so all 5 items fit single-row on narrow screens with `DockBunny` intact and clean Tab focus order.

**Verification**: `npx tsc --noEmit` and `npm test` pass cleanly.
