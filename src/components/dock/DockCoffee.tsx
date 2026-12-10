"use client";

import React, { useEffect, useRef, useState } from "react";
import { coffee } from "@/content/coffee";
import { coffeeFill, nextBurst } from "@/lib/coffeeScroll";

/**
 * Sizes a clip to the dock's height, then lifts it so the glass has equal space above and below.
 * The glass sits low in the 420×510 frame, hence the upward offset.
 */
const FITTED = "absolute -top-[7%] left-1/2 -translate-x-1/2 h-full max-w-none aspect-[420/510]";

/** The dock appears past this scroll offset; the clips aren't downloaded before then. */
const DOCK_VISIBLE_AFTER_PX = 150;

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * The iced americano on the dock's "Top" button. Page scroll fills it; once full, beans and
 * ice burst out around it.
 */
export default function DockCoffee() {
  const reduced = useReducedMotion();
  const pourRef = useRef<HTMLVideoElement>(null);
  const burstRef = useRef<HTMLVideoElement>(null);
  const [burst, setBurst] = useState(false);
  const [dockSeen, setDockSeen] = useState(false);

  useEffect(() => {
    const pour = pourRef.current;
    let frame = 0;
    let fill = 0;

    const seek = () => {
      if (!pour || !pour.duration || pour.seeking) return;
      // Stop a hair short of the end so the last frame stays painted
      const time = fill * (pour.duration - 0.05);
      if (Math.abs(pour.currentTime - time) > 0.02) pour.currentTime = time;
    };

    const update = () => {
      frame = 0;
      fill = coffeeFill(window.scrollY, window.innerHeight, document.documentElement.scrollHeight);
      setBurst((was) => nextBurst(was, fill));
      if (window.scrollY > DOCK_VISIBLE_AFTER_PX) setDockSeen(true);
      seek();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    pour?.addEventListener("loadedmetadata", schedule);
    // A seek that finishes after scrolling has stopped still needs to catch up
    pour?.addEventListener("seeked", seek);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      pour?.removeEventListener("loadedmetadata", schedule);
      pour?.removeEventListener("seeked", seek);
    };
  }, [reduced]);

  // Changing `preload` alone doesn't make every browser start fetching
  useEffect(() => {
    if (!dockSeen) return;
    pourRef.current?.load();
    burstRef.current?.load();
  }, [dockSeen]);

  useEffect(() => {
    const video = burstRef.current;
    if (!video) return;
    if (!burst) {
      video.pause();
      return;
    }
    video.currentTime = 0;
    video.play().catch(() => {});
  }, [burst]);

  return (
    // Negative margin on phones: without it the dock is too wide for a 360px screen
    <span aria-hidden="true" className="relative block w-[38px] h-5 -mx-2 sm:mx-0">
      {/* As tall as the inside of the dock (44px, 48px from `sm`), so the stream pours in from its top rim.
          Multiply turns the clips' white backdrop invisible, including over the button's hover colour.
          Outside the dock there is nothing to blend into, so the clip-path trims this box to the dock's
          rounded end: its left edge is the dock's inner edge (0px away on phones, 12px from `sm`). */}
      <span className="absolute left-0 top-1/2 -mt-[22px] sm:-mt-6 w-full h-11 sm:h-12 overflow-hidden mix-blend-multiply [clip-path:inset(0_-100px_0_0_round_22px)] sm:[clip-path:inset(0_-100px_0_-12px_round_24px)]">
        {reduced ? (
          <img src={coffee.fullSrc} alt="" className={FITTED} />
        ) : (
          <>
            <video
              ref={pourRef}
              src={coffee.pourSrc}
              poster={coffee.emptySrc}
              muted
              playsInline
              preload={dockSeen ? "auto" : "none"}
              className={FITTED}
            />
            <video
              ref={burstRef}
              src={coffee.burstSrc}
              muted
              playsInline
              preload={dockSeen ? "auto" : "none"}
              className={`${FITTED} transition-opacity duration-200 ${burst ? "opacity-100" : "opacity-0"}`}
            />
          </>
        )}
      </span>
    </span>
  );
}
