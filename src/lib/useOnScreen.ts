"use client";

import { useEffect, useState, type RefObject } from "react";
import { browserLoopEnv, type VisibleLoopEnv } from "./visibleLoop";

type VisibilityEnv = Pick<VisibleLoopEnv, "observe" | "isPageHidden" | "onPageVisibility">;

/** Calls `onChange` as the element's on-screen state changes; returns an unsubscribe function. */
export function watchOnScreen(
  env: VisibilityEnv,
  el: Element,
  rootMargin: string,
  onChange: (onScreen: boolean) => void,
): () => void {
  let inView = false;
  const update = () => onChange(inView && !env.isPageHidden());
  const unobserve = env.observe(
    el,
    (visible) => {
      inView = visible;
      update();
    },
    rootMargin,
  );
  const offPage = env.onPageVisibility(update);
  return () => {
    unobserve();
    offPage();
  };
}

/**
 * True while `ref`'s element is near the viewport AND the page is visible.
 * Shares the same visibility rules as `createVisibleLoop`, for renderers that manage
 * their own frame loop (e.g. react-three-fiber's `frameloop`).
 */
export function useOnScreen(ref: RefObject<Element | null>, rootMargin = "120px"): boolean {
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return watchOnScreen(browserLoopEnv(), el, rootMargin, setOnScreen);
  }, [ref, rootMargin]);

  return onScreen;
}
