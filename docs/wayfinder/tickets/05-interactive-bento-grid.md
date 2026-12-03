# Ticket 05: Interactive Bento Grid (Superseded & Removed)

**Type**: `wayfinder:prototype`
**Status**: superseded
**Assignee**: Antigravity
**Blocked by**: [Ticket 01: Content Sanitization, Tone & Editorial Copy Framework](./01-content-sanitization.md), [Ticket 04: Smooth Scroll & Scrubbed Career Chapter Timeline](./04-apple-scroll-engine.md)
**Blocks**: none

## Question

Should the portfolio retain a separate *"How I Work under the hood"* interactive Bento Grid section alongside the scrubbed Career Timeline and Off-Duty showcase?

## Resolution (Superseded)

To keep the portfolio warm, focused, personal, and fast to scan across **three cohesive `min-h-screen` chapters** (`Hero` → `My Journey` → `Life Outside of work`), the *"How I Work under the hood"* Bento Grid was **removed** from [`src/app/page.tsx`](../../../src/app/page.tsx), with core engineering achievements folded into [`CareerTimeline.tsx`](../../../src/components/timeline/CareerTimeline.tsx).

### Legacy Files (Deleted)
The unmounted v1 prototypes were deleted during the codebase audit ([Ticket 09](./09-codebase-audit.md)) along with the dependencies only they used (`canvas-confetti`, `clsx`, `tailwind-merge`, `@types/canvas-confetti`). They remain recoverable from git history:
- `src/components/bento/` — `BentoGrid`, `AiAgentTerminal`, `ResilientArchSimulator`, `TechRadar`
- `src/components/scroll/MetricCards.tsx`, `src/components/theme/ThemePicker.tsx`, `src/lib/utils.ts`
- `src/components/music/MusicPlayer.tsx` (superseded by `CornerVinylPlayer` + `dreamAudio`)
- `src/components/offduty/FoodRadar.tsx`, `HackathonCard.tsx`, `EasterEgg.tsx` (superseded by `OffDutyReel` and timeline chapter `02`)
