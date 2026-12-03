"use client";

import dynamic from "next/dynamic";
import React from "react";

// The 3D badge (three.js) is the largest download on the page. Start fetching it as soon as this
// module runs in the browser, rather than waiting for React to render the placeholder.
const loadLanyard = () => import("./LanyardCard");
if (typeof window !== "undefined") void loadLanyard();

const LanyardCard = dynamic(loadLanyard, {
  ssr: false,
  // Invisible spacer that reserves the badge's space (no layout shift); the badge fades in over it.
  loading: () => (
    <div
      data-bunny-perch="lanyard"
      aria-hidden="true"
      className="w-full h-[460px] sm:h-[520px] lg:h-[min(calc(100vh-136px),625px)]"
    />
  ),
});

export default function HeroLanyard() {
  return <LanyardCard />;
}
