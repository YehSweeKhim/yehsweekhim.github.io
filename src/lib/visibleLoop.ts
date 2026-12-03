/**
 * Visible Loop — a requestAnimationFrame loop that only runs while it is worth running.
 *
 * Callers hand over an element and a per-frame `step`; this module owns *when* to run:
 *  - only while the element intersects the viewport (IntersectionObserver),
 *  - only while the page/tab is visible,
 *  - never with a huge `dt` after a pause (clamped, and the clock resets on resume),
 *  - optionally "freeze" (paint one frame, then stop) for users who prefer reduced motion,
 *  - and it can go idle when `step` returns "sleep", until `wake()` is called.
 */

export type LoopStep = (dt: number, now: number) => void | "sleep";

/** Browser capabilities the loop depends on — injectable so behaviour is testable without a DOM. */
export interface VisibleLoopEnv {
  raf(cb: (now: number) => void): number;
  caf(id: number): void;
  now(): number;
  /** Report the element's on-screen state; returns an unsubscribe function. */
  observe(el: Element, cb: (visible: boolean) => void, rootMargin?: string): () => void;
  isPageHidden(): boolean;
  onPageVisibility(cb: () => void): () => void;
  prefersReducedMotion(): boolean;
}

export interface VisibleLoopOptions {
  /** "run" (default) animates regardless; "freeze" paints one frame then stops if reduced motion is preferred. */
  reducedMotion?: "run" | "freeze";
  /** Upper bound for dt in seconds (default 0.05 → never simulate more than ~3 frames at once). */
  maxDt?: number;
  /** IntersectionObserver rootMargin, so loops warm up just before scrolling into view (default "120px"). */
  rootMargin?: string;
  env?: VisibleLoopEnv;
}

export interface VisibleLoop {
  /** Resume after the step returned "sleep" (e.g. new input arrived). */
  wake(): void;
  /** Stop for good and release every listener. */
  destroy(): void;
  readonly running: boolean;
}

export function browserLoopEnv(): VisibleLoopEnv {
  return {
    raf: (cb) => window.requestAnimationFrame(cb),
    caf: (id) => window.cancelAnimationFrame(id),
    now: () => performance.now(),
    observe: (el, cb, rootMargin) => {
      if (typeof IntersectionObserver === "undefined") {
        cb(true);
        return () => {};
      }
      const io = new IntersectionObserver((entries) => cb(entries[entries.length - 1].isIntersecting), {
        rootMargin,
      });
      io.observe(el);
      return () => io.disconnect();
    },
    isPageHidden: () => document.visibilityState === "hidden",
    onPageVisibility: (cb) => {
      document.addEventListener("visibilitychange", cb);
      return () => document.removeEventListener("visibilitychange", cb);
    },
    prefersReducedMotion: () =>
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
}

export function createVisibleLoop(el: Element, step: LoopStep, options: VisibleLoopOptions = {}): VisibleLoop {
  const env = options.env ?? browserLoopEnv();
  const maxDt = options.maxDt ?? 0.05;
  const freezeWhenReduced = options.reducedMotion === "freeze";

  let inView = false;
  let pageHidden = env.isPageHidden();
  let sleeping = false;
  let frozen = false;
  let destroyed = false;
  let rafId: number | null = null;
  let last = 0;

  const shouldRun = () => !destroyed && inView && !pageHidden && !sleeping && !frozen;

  const frame = (now: number) => {
    rafId = null;
    const dt = Math.min(Math.max(0, (now - last) / 1000), maxDt);
    last = now;
    const result = step(dt, now);
    if (result === "sleep") sleeping = true;
    if (freezeWhenReduced && env.prefersReducedMotion()) frozen = true;
    sync();
  };

  function sync() {
    if (shouldRun()) {
      if (rafId === null) {
        // Fresh clock on (re)start so a long pause never turns into one giant dt
        if (last === 0 || now() - last > maxDt * 1000) last = now();
        rafId = env.raf(frame);
      }
    } else if (rafId !== null) {
      env.caf(rafId);
      rafId = null;
    }
  }

  function now() {
    return env.now();
  }

  const unobserve = env.observe(
    el,
    (visible) => {
      inView = visible;
      sync();
    },
    options.rootMargin ?? "120px"
  );

  const offPage = env.onPageVisibility(() => {
    pageHidden = env.isPageHidden();
    sync();
  });

  return {
    wake() {
      if (destroyed) return;
      sleeping = false;
      sync();
    },
    destroy() {
      destroyed = true;
      sync();
      unobserve();
      offPage();
    },
    get running() {
      return rafId !== null;
    },
  };
}
