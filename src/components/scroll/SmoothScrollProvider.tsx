"use client";

import React, { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
      // Route in-page anchor links (#journey, #offduty, …) through Lenis so a click
      // overrides any in-flight smooth-scroll momentum instead of being snapped back by it.
      anchors: true,
    });

    // Keep GSAP ScrollTrigger perfectly synchronized with Lenis smooth scrolling
    lenis.on("scroll", ScrollTrigger.update);

    const handleScrollTo = (e: Event) => {
      const detail = (e as CustomEvent<{ target?: number | string }>).detail;
      const target = detail?.target ?? 0;
      lenis.scrollTo(target, { duration: 1.1 });
    };
    window.addEventListener("lenis-scroll-to", handleScrollTo);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener("lenis-scroll-to", handleScrollTo);
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
