"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createVisibleLoop } from "@/lib/visibleLoop";
import { createBubbleCadence } from "@/lib/bubbleCadence";
import {
  MINI_BUNNY_HOP_1,
  MINI_BUNNY_HOP_2,
  MINI_BUNNY_SIT,
  renderMiniBunnyFrame,
} from "@/lib/bunnySprite";

const BUBBLES = [
  "iced % Arabica?",
  "got carrots? 🥕",
  "one more episode!",
  "mmm chicken rice...",
  "keep exploring ✦",
];

const PX = 1.05;
const SPRITE_W = Math.ceil(23 * PX);
const SPRITE_H = Math.ceil(23 * PX);

export default function DockBunny({ active }: { active: boolean }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const bunnyWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [bubbleText, setBubbleText] = useState<string | null>(null);

  useEffect(() => {
    if (!active) {
      // Hide the bubble as soon as the dock goes away
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBubbleText(null);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SPRITE_W * dpr;
    canvas.height = SPRITE_H * dpr;
    canvas.style.width = `${SPRITE_W}px`;
    canvas.style.height = `${SPRITE_H}px`;

    let x = 22;
    let dir = 1;
    let pauseTimer = 0.8;
    let animTime = 0;

    // Speech bubble state: strictly shown ONLY when paused stationary!
    let bubbleIdx = Math.floor(Math.random() * BUBBLES.length);
    const cadence = createBubbleCadence({ firstDelay: 2.6, duration: 2.6, gap: [11, 17] });
    let bubbleVisible = false;

    // dt is supplied (clamped to 0.05s, reset after pauses) by the visible loop
    const step = (dt: number) => {
      animTime += dt;

      const trackW = trackRef.current?.clientWidth || 320;
      const minX = 18;
      const maxX = Math.max(minX + 20, trackW - SPRITE_W - 18);

      let sprite = MINI_BUNNY_HOP_1;
      let hopArcY = 0;

      const moving = pauseTimer <= 0;
      const bubble = cadence.tick(dt, moving);
      if (bubble.started) {
        const text = BUBBLES[bubbleIdx % BUBBLES.length];
        bubbleIdx += 1;
        bubbleVisible = true;
        setBubbleText(text);
        // Stay paused until the speech bubble finishes fading out so it never moves
        pauseTimer = Math.max(pauseTimer, cadence.duration + 0.3);
      } else if (bubbleVisible && !bubble.visible) {
        bubbleVisible = false;
        setBubbleText(null);
      }

      if (!moving) {
        pauseTimer -= dt;
        sprite = MINI_BUNNY_SIT;
      } else {

        x += dir * 24 * dt;
        if (x >= maxX) {
          x = maxX;
          dir = -1;
          pauseTimer = 1.6 + Math.random() * 1.2;
        } else if (x <= minX) {
          x = minX;
          dir = 1;
          pauseTimer = 1.6 + Math.random() * 1.2;
        } else if (Math.random() < dt * 0.14) {
          pauseTimer = 1.5 + Math.random() * 1.4;
        }

        const stride = (animTime * 5.2) % 1;
        sprite = stride < 0.5 ? MINI_BUNNY_HOP_1 : MINI_BUNNY_HOP_2;
        hopArcY = -Math.abs(Math.sin(stride * Math.PI)) * 2.2;
      }

      if (bunnyWrapRef.current) {
        bunnyWrapRef.current.style.transform = `translate3d(${x.toFixed(
          1
        )}px, ${hopArcY.toFixed(1)}px, 0)`;
      }

      renderMiniBunnyFrame(ctx, sprite, SPRITE_W, SPRITE_H, PX, dpr, dir === -1);

    };

    const track = trackRef.current;
    if (!track) return;
    const loop = createVisibleLoop(track, step, { reducedMotion: "freeze" });
    return () => loop.destroy();
  }, [active]);

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-[23px] h-[24px] overflow-visible"
    >
      <div ref={bunnyWrapRef} className="absolute top-0 left-0 will-change-transform">
        <AnimatePresence>
          {bubbleText && (
            // framer-motion owns `transform`, so centre via its own x: "-50%" (a Tailwind
            // -translate-x-1/2 would be overwritten and leave the tip off to the right).
            <motion.div
              initial={{ opacity: 0, x: "-50%", y: 4, scale: 0.9 }}
              animate={{ opacity: 1, x: "-50%", y: 0, scale: 1 }}
              exit={{ opacity: 0, x: "-50%", y: 3, scale: 0.92 }}
              transition={{ duration: 0.2 }}
              style={{ transformOrigin: "50% 100%" }}
              className="absolute bottom-[25px] left-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-[#fffdf9]/95 border border-[#e3d7c4] shadow-2xs text-[10px] font-medium text-[#5c5248]"
            >
              <span>{bubbleText}</span>
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-[#fffdf9] border-r border-b border-[#e3d7c4]" />
            </motion.div>
          )}
        </AnimatePresence>

        <canvas ref={canvasRef} className="block" />
      </div>
    </div>
  );
}
