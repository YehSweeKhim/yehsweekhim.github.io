# Portfolio Glossary

Core domain and UX terms used across Yeh Swee Khim's interactive portfolio (see [`docs/wayfinder/MAP.md`](./docs/wayfinder/MAP.md)).

## Language

**Warm Paper Palette**:
The cohesive Warm Paper (`#F7F4EF`, `#FFFDF9`, `#F4EEE4`, `#FBF9F5`), Whipped Butter (`#FAEFC8` / `#FBF4DC`), and Terracotta (`#C87D65`) visual system that gives the site the feel of illustrated warm stationery rather than sterile dark-mode SaaS templates.

**Grounded Copy**:
Casual, first-person, plainspoken writing without theatrical buzzwords, banned filler (`"kopi"`, `"curious"`, `"curiosity"`), trailing periods on headings, or `"Click to..."` instructional prompts.

**Sanitized Experience**:
Public-safe framing of enterprise and public-sector engineering work that highlights system scale, reliability, and technical ownership while omitting the employer's agency name, government/defence agency names, internal codenames, and sensitive operational details.

**Corner Vinyl Player**:
The top-left peek-in grooved turntable platter (`CornerVinylPlayer.tsx` + `dreamAudio.ts`) playing *"Dream"* by LISA with spin/coast inertia, S-curved tonearm, floating SVG notes, and a `#faefc8` inner beige center label that doubles as an orbital track for the Hero mini bunny.

**Interactive 3D Lanyard**:
The React Three Fiber swinging ID badge (`LanyardCard.tsx`) in the Hero section featuring a photo portrait (`/me.jpg`) on the front, justified *"A little about me"* notes beside 4 live-animated watercolor spot-illustrations on the flip side, and a background sparkle trickle (`FlipTrickleBackdrop`) on flip. All badge text comes from `src/content/badge.ts`; the scene renders only while on-screen.

**Hero & Dock Mini Bunnies**:
Shared pixel-art Mochi red-scarf bunny companions (`bunnySprite.ts`): `HeroRoamingBunny` roams randomly across the full `360°` inner beige vinyl label, the rendered glyph contours of `"Hi, I'm Swee Khim"`, and the 3D lanyard top rim, while `DockBunny` strolls along the floating bottom `CommandDock`. Both take calm stationary rests and speak only while paused (see **Bubble Cadence**), with the bubble's tip always pointing at the bunny.

**Scrubbed Chapter Timeline**:
The `CareerTimeline.tsx` vertical journey synced with Lenis via GSAP `ScrollTrigger` (`scrub: 0.6`), illuminating chapter nodes and card borders smoothly with constant card heights and zero layout shift.

**Off-Duty Horizontal Reel**:
The full-screen (`min-h-screen`) centered snap-scroll showcase (`OffDutyReel.tsx`) presenting personal life outside of work across three tactile artifacts—fanned portrait photo Polaroids with handwritten captions (`PolaroidStack`), a 3-channel retro CRT TV (`RetroDramaTv`), and the `@sweekhim.eats` favourite-food post with Google Maps go-to spots (`WatercolorFoodGallery`)—sized to fit within one viewport above the bottom dock.

**Visible Loop**:
The single seam for ambient animation (`src/lib/visibleLoop.ts`): `createVisibleLoop(el, step)` runs a per-frame `step(dt)` only while its element is on-screen and the tab is visible, clamps `dt` across pauses, can idle (`step` returns `"sleep"` → `wake()`), and with `reducedMotion: "freeze"` paints one still frame for reduced-motion users. `useOnScreen(ref)` applies the same rules to renderers that own their loop (the 3D lanyard's `frameloop`).

**Content Module**:
The single source of truth for everything the site says about Swee Khim (`src/content/`): `profile.ts` (identity, email, social links, hero and contact copy, page metadata), `projects.ts` (personal projects, section copy, status, visual keys, and `resolveProjectLink`), `journey.ts` (timeline milestones, icons as `"work" | "award" | "education"` keys), `offDuty.ts` (polaroids, drama channels, favourite dishes) and `badge.ts` (text painted on the 3D lanyard). Components import from here; `content.test.ts` guards image paths/formats, profile links, project links (including root-domain `liveUrl` and required links on `live` projects), email and unique ids.

**Bubble Cadence**:
When a mini bunny speaks (`src/lib/bubbleCadence.ts`): never while moving, a first delay, each bubble up for a fixed `duration`, then a random gap before the next. Callers react to `started` (pick a line, keep sitting until it closes) and own the wording and placement. Pixel art for every bunny lives in `bunnySprite.ts` with one `drawSprite` painter shared by the runner game and the mini bunnies.
