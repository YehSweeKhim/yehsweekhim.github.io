import { describe, it, expect } from "vitest";
import { coffeeFill, nextBurst } from "./coffeeScroll";

// 900px viewport on a 3900px page → 3000px of scrollable distance
const at = (scrollY: number) => coffeeFill(scrollY, 900, 3900);

describe("coffeeFill", () => {
  it("is empty at the top of the page", () => {
    expect(at(0)).toBe(0);
  });

  it("rises as the visitor scrolls down", () => {
    expect(at(1000)).toBeGreaterThan(0);
    expect(at(2000)).toBeGreaterThan(at(1000));
  });

  it("is full slightly before the very bottom, so it is always reachable", () => {
    expect(at(2940)).toBe(1);
    expect(at(3000)).toBe(1);
  });

  it("stays within 0..1 when overscrolled", () => {
    expect(at(-200)).toBe(0);
    expect(at(5000)).toBe(1);
  });

  it("stays empty on a page too short to scroll", () => {
    expect(coffeeFill(0, 900, 900)).toBe(0);
  });
});

describe("nextBurst", () => {
  it("bursts once the glass is full", () => {
    expect(nextBurst(false, 0.99)).toBe(false);
    expect(nextBurst(false, 1)).toBe(true);
  });

  it("does not reset on tiny scroll jitters near the bottom", () => {
    expect(nextBurst(true, 0.97)).toBe(true);
  });

  it("resets after scrolling well back up", () => {
    expect(nextBurst(true, 0.9)).toBe(false);
  });
});
