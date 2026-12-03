import { describe, it, expect } from "vitest";
import { createBubbleCadence } from "./bubbleCadence";

const opts = { firstDelay: 2, duration: 3, gap: [10, 20] as [number, number], random: () => 0.5 };

/** Advance the cadence in small steps; returns the tick results. */
function run(c: ReturnType<typeof createBubbleCadence>, seconds: number, moving = false, dt = 0.1) {
  const out = [];
  for (let t = 0; t < seconds - 1e-9; t += dt) out.push(c.tick(dt, moving));
  return out;
}

describe("createBubbleCadence", () => {
  it("shows the first bubble only after firstDelay of sitting", () => {
    const c = createBubbleCadence(opts);
    const before = run(c, 1.9);
    expect(before.some((t) => t.visible)).toBe(false);
    const ticks = run(c, 0.2);
    expect(ticks.filter((t) => t.started)).toHaveLength(1);
    expect(ticks[ticks.length - 1].visible).toBe(true);
  });

  it("never starts a bubble while moving, but keeps counting down", () => {
    const c = createBubbleCadence(opts);
    const moving = run(c, 5, true);
    expect(moving.some((t) => t.visible || t.started)).toBe(false);
    // Countdown already elapsed → starts on the first sitting frame
    expect(c.tick(0.1, false).started).toBe(true);
  });

  it("stays visible for `duration` seconds, reporting elapsed and remaining", () => {
    const c = createBubbleCadence(opts);
    // Step until the bubble opens (exact tick depends on float accumulation of 0.1s steps)
    let first = c.tick(0.1, false);
    for (let i = 0; i < 30 && !first.started; i++) first = c.tick(0.1, false);
    expect(first.started).toBe(true);
    expect(first.elapsed).toBeCloseTo(0, 5);
    expect(first.remaining).toBeCloseTo(3, 5);
    const during = run(c, 2.8);
    expect(during.every((t) => t.visible)).toBe(true);
    expect(during[during.length - 1].remaining).toBeCloseTo(0.2, 5);
    const after = run(c, 0.3);
    expect(after[after.length - 1].visible).toBe(false);
  });

  it("hides the bubble immediately if the bunny starts moving", () => {
    const c = createBubbleCadence(opts);
    run(c, 2.1);
    expect(c.tick(0.1, true).visible).toBe(false);
  });

  it("waits a random gap within [min, max] before the next bubble", () => {
    const c = createBubbleCadence(opts); // random 0.5 → 15s gap
    run(c, 2.1); // first bubble starts
    run(c, 3); // ...and finishes
    const gap = run(c, 14.8);
    expect(gap.some((t) => t.started)).toBe(false);
    expect(run(c, 0.4).filter((t) => t.started)).toHaveLength(1);
  });

  it("hide() clears a visible bubble", () => {
    const c = createBubbleCadence(opts);
    run(c, 2.1);
    c.hide();
    expect(c.tick(0.1, false).visible).toBe(false);
  });
});
