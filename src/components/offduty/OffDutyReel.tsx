"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import { Coffee, ChevronLeft, ChevronRight } from "lucide-react";
import ScrollTextReveal from "@/components/scroll/ScrollTextReveal";
import PolaroidStack from "./PolaroidStack";
import RetroDramaTv from "./RetroDramaTv";
import WatercolorFoodGallery from "./WatercolorFoodGallery";

const SLIDES = [
  { id: "snapshots", num: "01", label: "Snapshots" },
  { id: "dramas", num: "02", label: "Dramas" },
  { id: "food", num: "03", label: "Favourite Food" },
];

export default function OffDutyReel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  const centerSlide = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, idx));
    const track = trackRef.current;
    const el = slideRefs.current[clamped];
    if (!track || !el) return;

    const targetLeft = el.offsetLeft + el.offsetWidth / 2 - track.clientWidth / 2;
    track.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    setActiveIdx(clamped);
  }, []);

  const handleScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const viewportCenter = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let bestDist = Infinity;

    slideRefs.current.forEach((el, idx) => {
      if (!el) return;
      const slideCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(slideCenter - viewportCenter);
      if (dist < bestDist) {
        bestDist = dist;
        closest = idx;
      }
    });

    setActiveIdx((prev) => (prev !== closest ? closest : prev));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.addEventListener("scroll", handleScroll, { passive: true });

    // Horizontal trackpad swipes carry small vertical deltas. Without this, Lenis (listening
    // on window) turns that drift into page scroll, nudging the page down mid-swipe.
    // Once a gesture reads as horizontal, keep it "latched" until the wheel goes idle so
    // momentum events with stray deltaY never reach Lenis.
    let horizontalUntil = 0;
    const handleWheel = (e: WheelEvent) => {
      const now = performance.now();
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (isHorizontal || now < horizontalUntil) {
        horizontalUntil = now + 180;
        e.stopPropagation(); // native horizontal scroll still happens; Lenis never sees it
      }
    };
    track.addEventListener("wheel", handleWheel, { passive: true });

    return () => {
      track.removeEventListener("scroll", handleScroll);
      track.removeEventListener("wheel", handleWheel);
    };
  }, [handleScroll]);

  return (
    <div className="w-full min-h-screen flex flex-col justify-start pt-16 sm:pt-[40px] pb-24 overflow-hidden">
      {/* 1. Compact Section Header Tightly Above the Horizontal Reel */}
      <div className="max-w-6xl w-full mx-auto px-6 mb-3.5 sm:mb-4 text-left">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-[#fbf4dc] border border-[#eadba8] text-xs font-semibold text-[#5c481d]">
            <Coffee className="w-3.5 h-3.5 text-[#c87d65]" />
            <span>Off-Duty &amp; Personal Favourites</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1d1d1f] font-display-sans">
            Life Outside{" "}
            <span className="font-editorial-serif italic font-medium text-[#c87d65]">
              of work
            </span>
          </h2>

          <ScrollTextReveal
            compact
            // className="max-w-3xl"
            text="When I'm not building software, you'll probably find me exploring somewhere new, watching a good drama, getting active or looking for my next favourite food spot."
          />
        </div>
      </div>

      {/* 2. Native Horizontal Scroll Reel:
           Starts at the exact center (Item 01), shows a clear faded peek of the next item on the right,
           and ends at the exact center (Item 03) when scrolling right! */}
      <div className="relative [--slide-w:88vw] md:[--slide-w:780px] lg:[--slide-w:860px]">
        <div
          ref={trackRef}
          style={{
            paddingLeft: "max(1.25rem, calc(50% - var(--slide-w) / 2))",
            paddingRight: "max(1.25rem, calc(50% - var(--slide-w) / 2))",
          }}
          className="w-full overflow-x-auto overscroll-contain snap-x snap-mandatory no-scrollbar flex items-center gap-6 sm:gap-8 lg:gap-10 py-1.5 scroll-smooth"
        >
          {SLIDES.map((s, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={s.id}
                ref={(el) => {
                  slideRefs.current[idx] = el;
                }}
                data-cursor-zone={s.id === "food" ? "food" : undefined}
                onClickCapture={(e) => {
                  if (!isActive) {
                    e.stopPropagation();
                    centerSlide(idx);
                  }
                }}
                className={`w-[var(--slide-w)] shrink-0 snap-center transition-all duration-500 ${isActive
                  ? "opacity-100 scale-100"
                  : "opacity-45 hover:opacity-80 scale-[0.93] cursor-pointer"
                  }`}
              >
                {s.id === "snapshots" && <PolaroidStack />}
                {s.id === "dramas" && <RetroDramaTv />}
                {s.id === "food" && <WatercolorFoodGallery />}
              </div>
            );
          })}
        </div>

        {/* Subtle Floating Edge Chevrons Signaling Horizontal Scrollability (Zero Chips) */}
        {activeIdx > 0 && (
          <button
            type="button"
            onClick={() => centerSlide(activeIdx - 1)}
            aria-label="Scroll left to previous item"
            className="hidden sm:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-[#faefc8] border border-[#dfd5c5] hover:border-[#c87d65] shadow-md items-center justify-center text-[#332d29] transition-all cursor-pointer hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5 text-[#c87d65]" />
          </button>
        )}

        {activeIdx < SLIDES.length - 1 && (
          <button
            type="button"
            onClick={() => centerSlide(activeIdx + 1)}
            aria-label="Scroll right to next item"
            className="hidden sm:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-[#faefc8] border border-[#dfd5c5] hover:border-[#c87d65] shadow-md items-center justify-center text-[#332d29] transition-all cursor-pointer hover:scale-105"
          >
            <ChevronRight className="w-5 h-5 text-[#c87d65]" />
          </button>
        )}
      </div>

      {/* 3. Subtle Centered 3-Line Progress Indicator Underneath */}
      <div className="mt-2 flex items-center justify-center gap-3">
        {SLIDES.map((s, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => centerSlide(idx)}
              aria-label={`Center ${s.label}`}
              className="py-2 cursor-pointer group"
            >
              <span
                className={`block h-[3px] rounded-full transition-all duration-300 ${active
                  ? "w-10 bg-[#c87d65]"
                  : "w-4 bg-[#dfd6c7] group-hover:bg-[#c8b9a4]"
                  }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
