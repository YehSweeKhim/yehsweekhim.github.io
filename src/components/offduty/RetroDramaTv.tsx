"use client";

import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { channels } from "@/content/offDuty";
import { usePreloadImages } from "@/lib/usePreloadImages";

const CHANNEL_IMAGES = channels.map((c) => c.imageSrc);

export default function RetroDramaTv() {
  const [channelIdx, setChannelIdx] = useState(0);
  const [staticFlash, setStaticFlash] = useState(false);
  const screenRef = useRef<HTMLButtonElement>(null);
  usePreloadImages(screenRef, CHANNEL_IMAGES);

  const switchChannel = (nextIdx: number) => {
    const wrapped = (nextIdx + channels.length) % channels.length;
    if (wrapped === channelIdx) return;
    setStaticFlash(true);
    setChannelIdx(wrapped);
    setTimeout(() => setStaticFlash(false), 150);
  };

  const current = channels[channelIdx];

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center w-full">
      {/* Left 7 Cols: Large Free-Standing Retro Tabletop TV with Watercolor Art Inside */}
      <div className="md:col-span-7 relative flex flex-col items-center justify-center select-none">
        <div
          aria-hidden="true"
          className="absolute w-72 h-64 rounded-full bg-[#e8a28e]/30 blur-3xl pointer-events-none"
        />

        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="relative w-full max-w-[360px] sm:max-w-[415px] lg:max-w-[438px]"
        >
          {/* Rabbit-Ear V-Antenna */}
          <motion.svg
            key={`antenna-${channelIdx}`}
            initial={{ rotate: -3 }}
            animate={{ rotate: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 12 }}
            viewBox="0 0 140 36"
            className="w-32 h-8 mx-auto -mb-1 overflow-visible"
          >
            <line x1="70" y1="34" x2="28" y2="6" stroke="#8a7f74" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="70" y1="34" x2="112" y2="8" stroke="#8a7f74" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="28" cy="6" r="3.5" fill="#c87d65" />
            <circle cx="112" cy="8" r="3.5" fill="#c87d65" />
            <ellipse cx="70" cy="34" rx="14" ry="5" fill="#cbb79d" stroke="#b09a7e" strokeWidth="1.5" />
          </motion.svg>

          {/* Warm Cream & Walnut Retro TV Cabinet */}
          <div className="relative rounded-[1.85rem] bg-gradient-to-b from-[#ecdfd0] to-[#dccab4] p-4 border-2 border-[#c6b197] shadow-[0_20px_40px_-14px_rgba(51,45,41,0.25)]">
            <div className="grid grid-cols-12 gap-3.5 items-stretch">
              {/* Left 9 Cols: Curved CRT Glass Screen Displaying Detailed Watercolor Scenes */}
              <button
                ref={screenRef}
                type="button"
                onClick={() => switchChannel(channelIdx + 1)}
                aria-label="Next drama channel"
                className="col-span-9 relative aspect-[4/3] rounded-2xl bg-[#1f1c26] border-[3px] border-[#3d352e] overflow-hidden shadow-inner cursor-pointer text-left"
              >
                <AnimatePresence initial={false}>
                  <motion.img
                    key={current.id}
                    src={current.imageSrc}
                    loading="lazy"
                    decoding="async"
                    alt={current.genre}
                    draggable={false}
                    initial={{ opacity: 0, scale: current.cropMargin ? 1.15 : 1.04 }}
                    animate={{ opacity: 1, scale: current.cropMargin ? 1.12 : 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28 }}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </AnimatePresence>

                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-[10.5px] sm:text-[11px] font-mono font-semibold text-[#fbf4dc]">
                  {current.genre}
                </div>

                <div className="absolute bottom-0 inset-x-0 px-2.5 py-1.5 bg-gradient-to-t from-black/85 via-black/55 to-transparent text-center">
                  <span className="text-[11px] sm:text-xs font-medium italic text-[#fbf4dc]">
                    {current.subtitle}
                  </span>
                </div>

                {staticFlash && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#fbf4dc]/35 mix-blend-screen"
                  />
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-white/14 via-transparent to-transparent"
                />
              </button>

              {/* Right 3 Cols: Tactile 3D Rotary Dial + Pressable Channel Buttons with Generous Gap */}
              <div className="col-span-3 flex flex-col items-center justify-between gap-2.5 py-1">
                <div className="relative flex items-center justify-center shrink-0">
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.18, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#c87d65]/55"
                  />
                  <motion.button
                    type="button"
                    onClick={() => switchChannel(channelIdx + 1)}
                    aria-label="Turn TV channel dial"
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.93 }}
                    className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#faefc8] border-2 border-[#c87d65] shadow-[0_3px_9px_rgba(51,45,41,0.2)] flex items-center justify-center cursor-pointer"
                  >
                    <motion.div
                      animate={{ rotate: current.dialAngle }}
                      transition={{ type: "spring", stiffness: 260, damping: 18 }}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#332d29] flex items-center justify-center relative shadow-inner"
                    >
                      <span className="w-1 h-3 rounded-full bg-[#faefc8] -translate-y-1" />
                    </motion.div>
                  </motion.button>
                </div>

                <div className="flex flex-col gap-1.5 w-full px-0.5">
                  {channels.map((ch, idx) => {
                    const active = idx === channelIdx;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => switchChannel(idx)}
                        className={`w-full py-1 px-1.5 rounded-md text-[10px] sm:text-[11px] font-mono font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer ${active
                          ? "bg-[#c87d65] text-white border border-[#9e5842] border-b-2 shadow-xs translate-y-[1px]"
                          : "bg-[#fbf4dc] hover:bg-[#f6e5aa] text-[#332d29] border border-[#cbb794] border-b-2 shadow-2xs hover:-translate-y-0.5 active:translate-y-[1px] active:border-b"
                          }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${active ? "bg-[#faefc8] animate-pulse" : "bg-[#c87d65]/40"
                            }`}
                        />
                        <span>{ch.num}</span>
                      </button>
                    );
                  })}
                </div>

                <div aria-hidden="true" className="w-8 space-y-1 opacity-55 shrink-0">
                  <div className="h-[2px] rounded-full bg-[#7a6855]" />
                  <div className="h-[2px] rounded-full bg-[#7a6855]" />
                </div>
              </div>
            </div>
          </div>

          <div aria-hidden="true" className="flex justify-between px-12 -mt-0.5">
            <div className="w-4 h-3.5 bg-[#b39878] rounded-b-sm -skew-x-12" />
            <div className="w-4 h-3.5 bg-[#b39878] rounded-b-sm skew-x-12" />
          </div>
          <div
            aria-hidden="true"
            className="w-4/5 h-3.5 mx-auto rounded-full bg-[#332d29]/12 blur-md -mt-1"
          />
        </motion.div>
      </div>

      {/* Right 5 Cols: Clean Open-Paper Story */}
      <div className="md:col-span-5 space-y-3.5 text-left">
        <div className="space-y-1.5">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#c87d65] block">
            02 · Unwinding at Night • CH {current.num}
          </span>
          <h3 className="font-display-sans text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1d1d1f]">
            {current.genre.split(" ")[0]}{" "}
            <span className="font-editorial-serif italic font-medium text-[#c87d65]">
              {current.id === "crime"
                ? "& mystery"
                : current.id === "romance"
                  ? "dramas"
                  : "funny"}
            </span>
          </h3>
        </div>

        <p className="text-sm sm:text-base text-[#5c5248] leading-relaxed max-w-md">
          {current.note}
        </p>
      </div>
    </div>
  );
}
