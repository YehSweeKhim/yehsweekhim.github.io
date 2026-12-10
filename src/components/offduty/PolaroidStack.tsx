"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { polaroids, snapshotsCopy } from "@/content/offDuty";

export default function PolaroidStack() {
  const [order, setOrder] = useState(() => polaroids.map((_, i) => i));
  const [hovered, setHovered] = useState(false);

  const sendFrontToBack = () => {
    setOrder((prev) => [...prev.slice(1), prev[0]]);
  };

  const activeItem = polaroids[order[0]];

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center w-full">
      {/* Left 7 Cols: Fanned Watercolor Polaroids Sized to Fit One Screen Cleanly */}
      <motion.div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
        className="md:col-span-7 relative h-[315px] sm:h-[355px] lg:h-[372px] flex items-center justify-center select-none"
      >
        <div
          aria-hidden="true"
          className="absolute w-64 h-64 rounded-full bg-[#dce9ef]/60 blur-3xl pointer-events-none"
        />

        {order
          .slice()
          .reverse()
          .map((itemIdx) => {
            const stackPos = order.indexOf(itemIdx);
            const item = polaroids[itemIdx];
            const isTop = stackPos === 0;
            const spreadMult = hovered ? 1.42 : 1;

            const fanX =
              stackPos === 0
                ? 0
                : stackPos === 1
                  ? 44
                  : stackPos === 2
                    ? -44
                    : stackPos === 3
                      ? 78
                      : -76;
            const fanRot =
              stackPos === 0
                ? hovered
                  ? 0
                  : item.tilt * 0.65
                : stackPos === 1
                  ? 11
                  : stackPos === 2
                    ? -11
                    : stackPos === 3
                      ? 18
                      : -18;

            return (
              <motion.div
                key={item.id}
                layout
                drag={isTop ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.65}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 45 || Math.abs(info.velocity.x) > 240) {
                    sendFrontToBack();
                  }
                }}
                onClick={() => {
                  if (isTop) sendFrontToBack();
                }}
                animate={{
                  scale: isTop && hovered ? 1.04 : 1 - stackPos * 0.036,
                  y: isTop && hovered ? -7 : stackPos * 6,
                  x: fanX * spreadMult,
                  rotate: isTop ? fanRot : fanRot * (hovered ? 1.24 : 1),
                  opacity: stackPos > 4 ? 0 : 1 - stackPos * 0.08,
                  zIndex: polaroids.length - stackPos,
                }}
                whileTap={isTop ? { scale: 0.96, cursor: "grabbing" } : undefined}
                transition={{ type: "spring", stiffness: 250, damping: 21 }}
                className={`absolute w-[212px] sm:w-[236px] lg:w-[252px] rounded-2xl bg-[#fffefb] p-3 pb-4 border border-[#dfd4c3] shadow-[0_18px_38px_-12px_rgba(51,45,41,0.23)] ${isTop ? "cursor-pointer active:cursor-grabbing" : "pointer-events-none"
                  }`}
              >
                {isTop && (
                  <div
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-[60px] h-4 rounded-[2px] bg-[#f4df96]/85 border border-[#e3ca74]/70 -rotate-2 shadow-2xs"
                  />
                )}

                {/* Watercolor Instant-Film Photo Window */}
                <div className="w-full aspect-[4/5] rounded-xl overflow-hidden border border-[#ebe3d6] bg-[#f7f4ef]">
                  <img
                    src={item.imageSrc}
                    loading="lazy"
                    decoding="async"
                    alt={item.caption}
                    draggable={false}
                    style={item.focus ? { objectPosition: item.focus } : undefined}
                    className={`w-full h-full object-cover ${item.cropMargin ? "scale-[1.12]" : ""
                      }`}
                  />
                </div>

                {/* Handwritten-Style Instant-Film Margin Caption */}
                <div className="pt-3 px-0.5 flex items-baseline justify-between gap-2">
                  <div className="font-handwritten text-base sm:text-[17px] font-normal text-[#2f2a26] leading-none -rotate-1">
                    {item.caption}
                  </div>
                  <span className="text-[10.5px] font-mono font-bold text-[#c87d65] shrink-0">
                    0{itemIdx + 1}/0{polaroids.length}
                  </span>
                </div>
              </motion.div>
            );
          })}
      </motion.div>

      {/* Right 5 Cols: Clean Open-Paper Story */}
      <div className="md:col-span-5 space-y-3.5 text-left">
        <div className="space-y-1.5">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#c87d65] block">
            {snapshotsCopy.kicker}
          </span>
          <h3 className="font-display-sans text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1d1d1f]">
            {snapshotsCopy.heading}{" "}
            <span className="font-editorial-serif italic font-medium text-[#c87d65]">
              {snapshotsCopy.headingAccent}
            </span>
          </h3>
        </div>

        <p className="text-sm sm:text-base text-[#5c5248] leading-relaxed max-w-md">
          {activeItem.subnote}
        </p>
      </div>
    </div>
  );
}
