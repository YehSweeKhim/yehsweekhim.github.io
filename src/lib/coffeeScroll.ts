/** Scroll → coffee maths for the Dock Coffee glass. */

/** The glass is full this far before the bottom, so the burst is always reachable. */
const FULL_BEFORE_END_PX = 60;

/** How far the glass must drain before the burst re-arms, so scroll jitter can't replay it. */
const REARM_BELOW = 0.95;

/** Fill level from 0 (ice only) to 1 (full) for how far down the page the visitor is. */
export function coffeeFill(scrollY: number, viewportHeight: number, pageHeight: number): number {
  const distance = pageHeight - viewportHeight - FULL_BEFORE_END_PX;
  if (distance <= 0) return 0;
  return Math.min(1, Math.max(0, scrollY / distance));
}

/** Whether the beans and ice should be out, given whether they already are. */
export function nextBurst(burst: boolean, fill: number): boolean {
  return burst ? fill >= REARM_BELOW : fill >= 1;
}
