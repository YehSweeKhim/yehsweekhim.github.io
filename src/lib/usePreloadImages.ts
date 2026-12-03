"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useOnScreen } from "./useOnScreen";

/**
 * Downloads every image in `srcs` into the browser cache once `ref`'s element comes near the
 * viewport, so carousels can switch slides instantly instead of fetching on click.
 * Waiting until the section is close keeps these requests from competing with above-the-fold content.
 */
export function usePreloadImages(ref: RefObject<Element | null>, srcs: string[], rootMargin = "800px") {
  const nearScreen = useOnScreen(ref, rootMargin);
  const doneRef = useRef(false);
  // Keep the Image objects alive until they finish so the requests are not dropped.
  const imagesRef = useRef<HTMLImageElement[]>([]);

  useEffect(() => {
    if (!nearScreen || doneRef.current) return;
    doneRef.current = true;
    imagesRef.current = srcs.map((src) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
      return img;
    });
  }, [nearScreen, srcs]);
}
