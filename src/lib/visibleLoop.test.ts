import { describe, it, expect, beforeEach, vi } from "vitest";
import { createVisibleLoop, type VisibleLoopEnv } from "./visibleLoop";

/** Deterministic stand-in for the browser: manual frames, visibility and motion preference. */
function makeFakeEnv() {
  let nextId = 1;
  const frames = new Map<number, (t: number) => void>();
  let clock = 0;
  let viewCb: ((visible: boolean) => void) | null = null;
  let pageCb: (() => void) | null = null;
  const state = { hidden: false, reduced: false, observed: 0, unobserved: 0, pageListeners: 0 };

  const env: VisibleLoopEnv = {
    raf: (cb) => {
      const id = nextId++;
      frames.set(id, cb);
      return id;
    },
    caf: (id) => {
      frames.delete(id);
    },
    now: () => clock,
    observe: (_el, cb) => {
      viewCb = cb;
      state.observed++;
      return () => {
        viewCb = null;
        state.unobserved++;
      };
    },
    isPageHidden: () => state.hidden,
    onPageVisibility: (cb) => {
      pageCb = cb;
      state.pageListeners++;
      return () => {
        pageCb = null;
        state.pageListeners--;
      };
    },
    prefersReducedMotion: () => state.reduced,
  };

  return {
    env,
    state,
    /** Advance the clock by `ms` and run every frame callback that was pending. */
    tick(ms = 16) {
      clock += ms;
      const pending = [...frames.entries()];
      frames.clear();
      for (const [, cb] of pending) cb(clock);
    },
    advanceClock(ms: number) {
      clock += ms;
    },
    setInView(v: boolean) {
      viewCb?.(v);
    },
    setPageHidden(h: boolean) {
      state.hidden = h;
      pageCb?.();
    },
    pendingFrames: () => frames.size,
  };
}

const el = {} as Element;

describe("createVisibleLoop", () => {
  let fake: ReturnType<typeof makeFakeEnv>;
  beforeEach(() => {
    fake = makeFakeEnv();
  });

  it("does not run until the element is reported in view", () => {
    const step = vi.fn();
    createVisibleLoop(el, step, { env: fake.env });
    fake.tick();
    expect(step).not.toHaveBeenCalled();
    expect(fake.pendingFrames()).toBe(0);
  });

  it("runs every frame while in view, passing dt in seconds", () => {
    const step = vi.fn();
    createVisibleLoop(el, step, { env: fake.env });
    fake.setInView(true);
    fake.tick(16);
    fake.tick(16);
    expect(step).toHaveBeenCalledTimes(2);
    expect(step.mock.calls[1][0]).toBeCloseTo(0.016, 5);
  });

  it("pauses when the element scrolls off-screen and resumes when it returns", () => {
    const step = vi.fn();
    const loop = createVisibleLoop(el, step, { env: fake.env });
    fake.setInView(true);
    fake.tick();
    fake.setInView(false);
    expect(loop.running).toBe(false);
    fake.tick();
    fake.tick();
    expect(step).toHaveBeenCalledTimes(1);

    fake.setInView(true);
    fake.tick();
    expect(step).toHaveBeenCalledTimes(2);
  });

  it("pauses while the page is hidden and resumes without a large dt jump", () => {
    const step = vi.fn();
    createVisibleLoop(el, step, { env: fake.env, maxDt: 0.05 });
    fake.setInView(true);
    fake.tick(16);

    fake.setPageHidden(true);
    fake.tick();
    expect(step).toHaveBeenCalledTimes(1);

    fake.advanceClock(10_000); // tab hidden for 10s
    fake.setPageHidden(false);
    fake.tick(16);
    expect(step).toHaveBeenCalledTimes(2);
    expect(step.mock.calls[1][0]).toBeCloseTo(0.016, 5);
  });

  it("clamps dt to maxDt for slow frames", () => {
    const step = vi.fn();
    createVisibleLoop(el, step, { env: fake.env, maxDt: 0.05 });
    fake.setInView(true);
    fake.tick(500);
    expect(step.mock.calls[0][0]).toBe(0.05);
  });

  it('with reducedMotion "freeze", paints a single frame then stops when the user prefers reduced motion', () => {
    fake.state.reduced = true;
    const step = vi.fn();
    const loop = createVisibleLoop(el, step, { env: fake.env, reducedMotion: "freeze" });
    fake.setInView(true);
    fake.tick();
    fake.tick();
    fake.tick();
    expect(step).toHaveBeenCalledTimes(1);
    expect(loop.running).toBe(false);
  });

  it('with reducedMotion "run" (default), keeps animating even when reduced motion is preferred', () => {
    fake.state.reduced = true;
    const step = vi.fn();
    createVisibleLoop(el, step, { env: fake.env });
    fake.setInView(true);
    fake.tick();
    fake.tick();
    expect(step).toHaveBeenCalledTimes(2);
  });

  it('sleeps when the step returns "sleep" and resumes on wake()', () => {
    let settle = true;
    const step = vi.fn(() => (settle ? ("sleep" as const) : undefined));
    const loop = createVisibleLoop(el, step, { env: fake.env });
    fake.setInView(true);
    fake.tick();
    fake.tick();
    expect(step).toHaveBeenCalledTimes(1);
    expect(loop.running).toBe(false);

    settle = false;
    loop.wake();
    fake.tick();
    fake.tick();
    expect(step).toHaveBeenCalledTimes(3);
  });

  it("destroy() cancels the pending frame and removes every listener", () => {
    const step = vi.fn();
    const loop = createVisibleLoop(el, step, { env: fake.env });
    fake.setInView(true);
    loop.destroy();
    expect(fake.pendingFrames()).toBe(0);
    expect(fake.state.unobserved).toBe(1);
    expect(fake.state.pageListeners).toBe(0);
    fake.tick();
    expect(step).not.toHaveBeenCalled();
    loop.wake();
    fake.tick();
    expect(step).not.toHaveBeenCalled();
  });
});
