# Ticket 06: Off-Duty Reel (Polaroids, Retro Drama TV & Favourite Food Post)

**Type**: `wayfinder:prototype`
**Status**: closed
**Assignee**: Antigravity
**Blocked by**: [Ticket 01: Content Sanitization, Tone & Editorial Copy Framework](./01-content-sanitization.md), [Ticket 04: Smooth Scroll & Scrubbed Career Chapter Timeline](./04-apple-scroll-engine.md)
**Blocks**: [Ticket 07: Navigation Bar, Floating Command Dock & Contact Modal](./07-recruiter-fast-track.md)

## Question

How should Section 3 (*"Life Outside of work"*) present personal snapshots, favourite drama genres, and favourite food in an interactive layout that fits cleanly on a single screen above the floating bottom dock?

## Resolution

All slide data (`polaroids`, `channels`, `dishes`) lives in [`src/content/offDuty.ts`](../../../src/content/offDuty.ts).

1. **Single-Viewport Horizontal Reel ([`OffDutySection.tsx`](../../../src/components/offduty/OffDutySection.tsx), [`OffDutyReel.tsx`](../../../src/components/offduty/OffDutyReel.tsx))**:
   - `min-h-screen flex flex-col justify-start` with `pt-16 sm:pt-[40px] pb-24` (top-aligned, `96px` dock clearance) so the gap above the heading matches My Journey on every screen height.
   - Native snap track (`overflow-x-auto overscroll-contain snap-x snap-mandatory`, slide width `[--slide-w:88vw] md:[--slide-w:780px] lg:[--slide-w:860px]`, centering padding `max(1.25rem, calc(50% - var(--slide-w) / 2))`), `45%`-opacity side peek (`scale-[0.93]`, click-to-center), `‹`/`›` chevrons and a 3-bar progress indicator.
   - Horizontal-dominant wheel gestures are latched and kept from Lenis so trackpad swipes never nudge the page vertically.
   - Each slide uses a `7 / 5` column split (interactive visual + story text).

2. **Slide `01` — Fanned Photo Polaroids ([`PolaroidStack.tsx`](../../../src/components/offduty/PolaroidStack.tsx))**:
   - 5 portrait instant-film frames (`w-[212px] sm:w-[236px] lg:w-[252px]`, `aspect-[4/5]` photo window) inside `h-[315px] sm:h-[355px] lg:h-[372px]`, fanned at `0`, `±44px`, `±78px` (`1.42×` wider on hover), with a `60px` washi tape strip on the top frame; click or drag/swipe the top polaroid to send it to the back.
   - Real photos (≤1000px JPGs) with per-photo `focus` (CSS `object-position`) and handwritten **Kalam** captions:
     - `01/05`: `/polaroid-me.jpg` — *"Me, off the clock"*
     - `02/05`: `/polaroid-cities.jpg` — *"Wandering new cities"*
     - `03/05`: `/polaroid-coffee.jpg` — *"Slow café mornings"*
     - `04/05`: `/polaroid-pingpong.jpg` — *"Weekend table tennis"*
     - `05/05`: `/polaroid-runs.jpg` — *"Easy evening runs"*

3. **Slide `02` — Free-Standing Retro Drama TV ([`RetroDramaTv.tsx`](../../../src/components/offduty/RetroDramaTv.tsx))**:
   - Cream & walnut CRT TV (`max-w-[360px] sm:max-w-[415px] lg:max-w-[438px]`) with rabbit-ear antenna, curved `4:3` screen, pulsing rotary dial, tactile `01`/`02`/`03` buttons and a brief CRT static flash on channel change:
     - `CH 01`: `/tv-crime.jpg` — *Crime & Mystery* (`“Wait… it was them the whole time?!”`)
     - `CH 02`: `/tv-romance.jpg` — *Rom-Coms* (`“Just one more episode before sleep…”`)
     - `CH 03`: `/tv-comedy.jpg` — *Anything Funny* (`“Just what I need after a long day 😂”`)

4. **Slide `03` — `@sweekhim.eats` Favourite Food Post ([`WatercolorFoodGallery.tsx`](../../../src/components/offduty/WatercolorFoodGallery.tsx))**:
   - `data-cursor-zone="food"`. IG-style card (`max-w-[310px] sm:max-w-[340px] lg:max-w-[356px]`, `aspect-[6/5]` stage) with location header, `n/5` badge, arrows, dots, likes and bookmark. A single tap advances after a short delay; a double tap likes (floating heart) without advancing. Missing images fall back to a soft placeholder.
   - Story column labelled `03 · Favourite Food • <native name>`, with a **go-to spot** link (pulsing red map pin → Google Maps search for the spot in Singapore):
     - `1/5`: *Hainanese Chicken Rice* (`海南鸡饭`) — Tong Fong Fatt, Ghim Moh Market
     - `2/5`: *Conveyor Belt Sushi* (`回転寿司`) — Sushiro
     - `3/5`: *Traditional Fried Hokkien Mee* (`福建炒虾面`) — Redhill Food Centre
     - `4/5`: *Katong Laksa* (`加东叻沙`) — Janggut Laksa, Queensway Shopping Centre
     - `5/5`: *Kaya Toast & Coffee* (`咖椰烤面包`) — Ya Kun Kaya Toast
