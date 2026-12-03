# Ticket 04: Smooth Scroll & Scrubbed Career Chapter Timeline

**Type**: `wayfinder:prototype`
**Status**: closed
**Assignee**: Antigravity
**Blocked by**: [Ticket 01: Content Sanitization, Tone & Editorial Copy Framework](./01-content-sanitization.md), [Ticket 02: Project Scaffolding, Warm Paper Design System & Full-Screen Layout](./02-project-scaffolding.md)
**Blocks**: [Ticket 06: Off-Duty Reel](./06-off-duty-personality.md), [Ticket 07: Navigation Bar, Floating Command Dock & Contact Modal](./07-recruiter-fast-track.md)

## Question

How should Lenis smooth scrolling, word-by-word scroll reveals, and Section 2 (*"My Journey chapter by chapter"*) be synchronized with GSAP `ScrollTrigger` so chapter cards highlight smoothly with zero layout shift or scroll jumping?

## Resolution

1. **Lenis + GSAP Ticker Synchronization ([`src/components/scroll/SmoothScrollProvider.tsx`](../../../src/components/scroll/SmoothScrollProvider.tsx))**:
   - Registers `ScrollTrigger`, pipes `lenis.on("scroll", ScrollTrigger.update)`, and drives `lenis.raf(time * 1000)` from `gsap.ticker` (`lagSmoothing(0)`).
   - `anchors: true`: Lenis handles in-page `#journey` / `#offduty` links itself, so a click overrides any in-flight scroll momentum (dock links work in one click).
   - Listens for `lenis-scroll-to` (`detail: { target?: number | string }`) → `lenis.scrollTo(target, { duration: 1.1 })`.
   - Nested horizontal scrollers (the off-duty reel) stop horizontal wheel gestures from reaching Lenis, so sideways swipes never drift the page vertically.

2. **Word-by-Word Scroll Reveal ([`src/components/scroll/ScrollTextReveal.tsx`](../../../src/components/scroll/ScrollTextReveal.tsx))**:
   - Illuminates lead paragraphs from `#b8b0a2` (`0.28` opacity) to `#332d29`.
   - `compact` mode uses `offset: ["start 0.92", "end 0.72"]` so bottom-of-page sections complete their reveal without extra scroll overflow.

3. **Zero-Jump GSAP Scrubbed Career Timeline ([`src/components/timeline/CareerTimeline.tsx`](../../../src/components/timeline/CareerTimeline.tsx))**:
   - Section 2 (`#journey`, `min-h-screen`, `#fdfcf9`, top-aligned `pt-16 sm:pt-[50px] pb-24`).
   - Renders `milestones` from [`src/content/journey.ts`](../../../src/content/journey.ts) newest first: `04` Senior Software Engineer `2024 — 2026`, `03` Software Engineer `2021 — 2024`, `02` Hackathon Champion `2020`, `01` B.Eng Computer Science & Design (SUTD) `2018 — 2021`. Icons are keys (`"work" | "award" | "education"`) mapped to Lucide icons in the component.
   - Each card has highlights, skill chips ordered to follow the narrative (awards/certifications last), and an angled postmark stamp in a consistent `MILESTONE / SG · year` format (`PROMOTED`, `FIRST ROLE`, `CHAMPION`, `GRADUATED`).
   - `useGSAP` with `scrub: 0.6` animates the terracotta/butter progress beam, node highlight, and card glow while keeping card heights and `x: 0` strictly constant.
