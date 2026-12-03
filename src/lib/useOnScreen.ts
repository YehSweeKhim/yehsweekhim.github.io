"use client";

import { useEffect, useState, type RefObject } from "react";
import { browserLoopEnv } from "./visibleLoop";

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
    const env = browserLoopEnv();
    let inView = false;
    const update = () => setOnScreen(inView && !env.isPageHidden());
    const unobserve = env.observe(
      el,
      (visible) => {
        inView = visible;
        update();
      },
      rootMargin
    );
    const offPage = env.onPageVisibility(update);
    return () => {
      unobserve();
      offPage();
    };
  }, [ref, rootMargin]);

  return onScreen;
}
