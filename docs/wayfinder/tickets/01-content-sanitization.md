# Ticket 01: Content Sanitization, Tone & Editorial Copy Framework

**Type**: `wayfinder:grilling`
**Status**: closed
**Assignee**: Antigravity
**Blocked by**: none
**Blocks**: [Ticket 03: 3D Lanyard & Animated Watercolor Badge](./03-3d-lanyard-physics.md), [Ticket 04: Smooth Scroll & Career Chapter Timeline](./04-apple-scroll-engine.md), [Ticket 06: Off-Duty Reel](./06-off-duty-personality.md)

## Question

How should public-sector/enterprise engineering work and personal voice be framed across the portfolio so the copy feels genuinely personal, grounded, and plainspoken while strictly protecting confidentiality?

## Resolution

All portfolio copy lives in the content module ([`src/content/`](../../../src/content/)) and adheres to strict confidentiality and editorial voice rules:

1. **Strict Public-Sector & Defence Sanitization**:
   - **Never** name the employer's agency, any government/defence agency, client agencies, national-scale figures tied to sensitive systems, or internal project codenames — anywhere in the UI, metadata, public assets, or repo docs.
   - **Never** place documents that contain those details (e.g. a résumé PDF) in `public/`; everything there is publicly downloadable once deployed.
   - Frame chapters under generalized public-safe titles ([`src/content/journey.ts`](../../../src/content/journey.ts)):
     - **Senior Software Engineer** — *Enterprise Digital Systems* (`2024 — 2026`)
     - **Software Engineer** — *Enterprise Digital Systems* (`2021 — 2024`)
     - **Hackathon Champion — 1st of 120 Teams** — *Singapore Airlines AppChallenge* (`2020`; real-time crowd-density monitoring app built in 60 hours with OpenCV, Flutter, and Firebase)
     - **B.Eng in Computer Science & Design** — *Singapore University of Technology and Design (SUTD)* (`2018 — 2021`)

2. **Grounded, Plainspoken First-Person Voice** ([`src/content/profile.ts`](../../../src/content/profile.ts)):
   - Casual, direct, first-person sentences without theatrical buzzwords or performative filler.
   - Hero headline: `"Hi, I'm Swee Khim"` + `"Probably building software & chasing good food"`.
   - Hero intro: `"Full-stack engineer based in Singapore. I enjoy building things across the stack, experimenting with side projects, and exploring the world beyond the screen."`
   - Page metadata ([`src/app/layout.tsx`](../../../src/app/layout.tsx)) reuses the same copy: title `"Yeh Swee Khim | Full-Stack Software Engineer"` (`profile.name | profile.role`) and description `profile.hero.intro` — no buzzword-heavy SEO taglines.

3. **Strict Banned Words & UI Copy Rules**:
   - **Never** use `"kopi"` — write `"coffee"` or `"iced % Arabica"` (including dish names, e.g. *Kaya Toast & Coffee*).
   - **Never** use `"curious"` or `"curiosity"`.
   - **Never** put trailing periods on headings (`h1`, `h2`, `h3`).
   - **Never** add instructional UI text (`"Click to flip"`, `"Swipe to view"`). Let tactile visual affordances communicate interactivity.
   - **Never** expose PDF resume download links or buttons anywhere in the UI.
