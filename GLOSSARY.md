# Glossary

Terms used in this codebase.

**Content module** (`src/content/`): the single source of truth for site copy, links, images and project status. Components import from it.

**Corner Vinyl Player** (`CornerVinylPlayer.tsx`, `dreamAudio.ts`): the top-left turntable that plays `/audio/dream.m4a`. Its centre label doubles as a path for the Hero mini bunny.

**Interactive 3D Lanyard** (`LanyardCard.tsx`): the swinging ID badge in the Hero. Photo on the front, notes and watercolor illustrations on the flip side. Text and photo come from `badge.ts`.

**Mini bunnies** (`HeroRoamingBunny`, `DockBunny`): pixel-art companions drawn by the shared `drawSprite` in `bunnySprite.ts`. The Hero bunny roams the vinyl label, the greeting text and the lanyard rim. The Dock bunny walks along the `CommandDock`. Both speak only while resting.

**Bubble Cadence** (`bubbleCadence.ts`): timing for bunny speech bubbles. A first delay, a fixed display duration, then a random gap. Callers choose the wording and placement.

**Bunny Runner** (`BunnyRunner.tsx`): the playable bunny-and-mushroom game in the Hero.

**Scrubbed Chapter Timeline** (`CareerTimeline.tsx`): the My Journey timeline. GSAP `ScrollTrigger` scrubs it in sync with Lenis.

**Off-Duty Reel** (`OffDutyReel.tsx`): the horizontal snap-scroll holding three artifacts: `PolaroidStack` (photos), `RetroDramaTv` (a 3-channel CRT TV) and `WatercolorFoodGallery` (favourite food).

**Dock Coffee** (`DockCoffee.tsx`, `coffeeScroll.ts`): the iced americano on the dock's Top button. Page scroll scrubs the pour clip; once the glass is full, the burst clip plays around it, inside the dock.

**Visible Loop** (`visibleLoop.ts`): the shared way to run per-frame animation. It runs only while the element is on-screen and the tab is visible, can sleep and wake, and shows one still frame for reduced-motion users. `useOnScreen` applies the same rules to renderers that own their loop, such as the 3D lanyard.
