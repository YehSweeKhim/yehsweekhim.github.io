# Ticket 07: Navigation Bar, Floating Command Dock & Contact Modal

**Type**: `wayfinder:task`
**Status**: closed
**Assignee**: Antigravity
**Blocked by**: [Ticket 03: 3D Lanyard & Animated Watercolor Badge](./03-3d-lanyard-physics.md), [Ticket 04: Smooth Scroll & Scrubbed Career Chapter Timeline](./04-apple-scroll-engine.md), [Ticket 06: Off-Duty Reel](./06-off-duty-personality.md)
**Blocks**: none

## Question

How should top-of-page navigation, Hero CTAs, the scroll-activated floating bottom Command Dock, and the Contact Modal coordinate cleanly without duplicate buttons or Lenis scroll conflicts?

## Resolution

1. **Top-Right Transparent Navbar ([`src/components/nav/Navbar.tsx`](../../../src/components/nav/Navbar.tsx))**:
   - Hosts `<CornerVinylPlayer compact={dockVisible} />` (`dockVisible = scrollY > 150`) top-left and a single terracotta `Say Hello` `<PillButton variant="accent" size="sm">` top-right.
   - `Say Hello` dispatches `new CustomEvent("open-contact-modal")`; the navbar fades out once `scrollY > 150` as the dock takes over.

2. **Hero CTA & Social Bar ([`src/app/page.tsx`](../../../src/app/page.tsx))**:
   - Whipped-butter `<PillButton href="#journey" variant="butter">My Journey ↓</PillButton>` plus brand-tinted circular icon links to `profile.socials` ([`src/content/profile.ts`](../../../src/content/profile.ts)): LinkedIn (`#0A66C2`) `https://www.linkedin.com/in/yeh-swee-khim` and GitHub (`#24292F`) `https://github.com/YehSweeKhim`.

3. **Floating Bottom Command Dock ([`src/components/dock/CommandDock.tsx`](../../../src/components/dock/CommandDock.tsx))**:
   - `fixed bottom-6 left-1/2 -translate-x-1/2 z-40`, shown when `scrollY > 150`, carrying `<DockBunny active={scrolled && !isModalOpen} />` on its top rim.
   - `↑ Top` dispatches `lenis-scroll-to` (`target: 0`); `Journey` → `#journey`; `Life & Food` → `#offduty` (in-page anchors handled by Lenis, one click even mid-scroll); `Say Hello` opens the Contact Modal.

4. **Contact Dialog Modal ([`CommandDock.tsx`](../../../src/components/dock/CommandDock.tsx))**:
   - Opens from `Navbar` (`open-contact-modal`) or the dock; closes via backdrop/button or `Escape`.
   - Larger `w-20 sm:w-24` watercolor portrait, `profile.contact.blurb`, 1-click copy of `profile.email`, a `mailto:` composer, and brand-tinted LinkedIn / GitHub buttons (hover fills with the brand colour). Intentionally **no** resume PDF download.
