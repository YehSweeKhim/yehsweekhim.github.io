"use client";

import React, { useEffect, useRef, useState } from "react";
import { createVisibleLoop } from "@/lib/visibleLoop";
import { createBubbleCadence, type BubbleTick } from "@/lib/bubbleCadence";
import {
  MINI_BUNNY_HOP_1,
  MINI_BUNNY_HOP_2,
  MINI_BUNNY_SIT,
  renderMiniBunnyFrame,
} from "@/lib/bunnySprite";

type PerchId = "vinyl-inner" | "headline" | "lanyard";
const ALL_PERCHES: PerchId[] = ["vinyl-inner", "headline", "lanyard"];

const PERCH_BUBBLES: Record<PerchId, string[]> = {
  "vinyl-inner": ["♪ Dream on repeat", "good tunes ♪", "spin spin ✦", "cozy vibes ♪"],
  headline: ["hi there! 👋", "iced % Arabica?", "got carrots? 🥕", "taking a breather ✦"],
  lanyard: ["flip the badge! ✦", "nice lanyard 👀", "chilling here ✦", "keep exploring ✦"],
};

const PX = 1.15;
const SPRITE_W = Math.ceil(23 * PX);
const SPRITE_H = Math.ceil(23 * PX);

interface SpotPose {
  footX: number;
  footY: number;
  nx: number;
  ny: number;
  rot: number;
  trackLen: number;
  visible: boolean;
}

interface HeadlineContour {
  width: number;
  height: number;
  topY: Float32Array;
}

/**
 * Measures the exact rendered glyph ink tops of `"Hi, I'm Swee Khim"` on an offscreen canvas
 * so the mini bunny's paws step directly onto uppercase ('S', 'K') and lowercase ('w', 'e', 'm')
 * letters instead of floating on an invisible line-box ceiling.
 */
function buildHeadlineContour(el: HTMLElement): HeadlineContour | null {
  const text = el.textContent || "";
  const r = el.getBoundingClientRect();
  const W = Math.max(1, Math.round(r.width));
  const H = Math.max(1, Math.round(r.height));
  if (!text.trim() || W < 20 || H < 12) return null;

  const offscreen = document.createElement("canvas");
  offscreen.width = W;
  offscreen.height = H;
  const octx = offscreen.getContext("2d");
  if (!octx) return null;

  const cs = window.getComputedStyle(el);
  const fontSizePx = parseFloat(cs.fontSize) || 48;
  // If headline wraps onto multiple lines on narrow mobile screens, fall back to line-1 cap height
  if (H > fontSizePx * 1.65) return null;

  octx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  if (cs.letterSpacing && cs.letterSpacing !== "normal" && "letterSpacing" in octx) {
    (octx as unknown as { letterSpacing: string }).letterSpacing = cs.letterSpacing;
  }

  const m = octx.measureText(text);
  let baselineY = H * 0.78;
  if (
    typeof m.fontBoundingBoxAscent === "number" &&
    typeof m.fontBoundingBoxDescent === "number"
  ) {
    const fontBoxH = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    baselineY = (H - fontBoxH) / 2 + m.fontBoundingBoxAscent;
  }

  const scaleX = m.width > 0 ? W / m.width : 1;
  octx.fillStyle = "#000000";
  octx.save();
  octx.scale(scaleX, 1);
  octx.fillText(text, 0, baselineY);
  octx.restore();

  const img = octx.getImageData(0, 0, W, H).data;
  const rawTop = new Float32Array(W);
  rawTop.fill(-1);

  for (let x = 0; x < W; x++) {
    for (let y = 0; y < H; y++) {
      if (img[(y * W + x) * 4 + 3] > 64) {
        rawTop[x] = y;
        break;
      }
    }
  }

  // Paw-stance min-filter (±7px) so paws rest across letter stems without falling into inner counter gaps
  const stanceTop = new Float32Array(W);
  stanceTop.fill(-1);
  const pawRadius = 7;
  for (let x = 0; x < W; x++) {
    let best = Infinity;
    const lo = Math.max(0, x - pawRadius);
    const hi = Math.min(W - 1, x + pawRadius);
    for (let k = lo; k <= hi; k++) {
      if (rawTop[k] >= 0 && rawTop[k] < best) {
        best = rawTop[k];
      }
    }
    if (best < Infinity) stanceTop[x] = best;
  }

  // Linearly bridge any remaining word-space gaps with a tiny natural dip
  let firstValid = -1;
  let lastValid = -1;
  for (let x = 0; x < W; x++) {
    if (stanceTop[x] >= 0) {
      if (firstValid === -1) firstValid = x;
      lastValid = x;
    }
  }
  if (firstValid === -1) return null;

  for (let x = 0; x < firstValid; x++) stanceTop[x] = stanceTop[firstValid];
  for (let x = lastValid + 1; x < W; x++) stanceTop[x] = stanceTop[lastValid];

  let x = firstValid;
  while (x <= lastValid) {
    if (stanceTop[x] < 0) {
      const gapStart = x - 1;
      let gapEnd = x;
      while (gapEnd <= lastValid && stanceTop[gapEnd] < 0) gapEnd++;
      const y0 = stanceTop[gapStart];
      const y1 = stanceTop[gapEnd];
      const span = gapEnd - gapStart;
      for (let k = gapStart + 1; k < gapEnd; k++) {
        const u = (k - gapStart) / span;
        stanceTop[k] = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 2;
      }
      x = gapEnd;
    } else {
      x++;
    }
  }

  // 7-tap box smooth so stepping between uppercase & lowercase letters feels organic
  const smoothed = new Float32Array(W);
  for (let i = 0; i < W; i++) {
    let sum = 0;
    let count = 0;
    for (let d = -3; d <= 3; d++) {
      const idx = Math.max(0, Math.min(W - 1, i + d));
      sum += stanceTop[idx];
      count++;
    }
    // +2px paw contact sink so dark paw outlines physically kiss the dark letter ink
    smoothed[i] = sum / count + 2;
  }

  return { width: W, height: H, topY: smoothed };
}

export default function HeroRoamingBunny() {
  const containerRef = useRef<HTMLDivElement>(null);
  const bunnyRef = useRef<HTMLDivElement>(null);
  const puffRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const bubbleTextRef = useRef<HTMLSpanElement>(null);
  const tailDownRef = useRef<HTMLSpanElement>(null);
  const tailUpRef = useRef<HTMLSpanElement>(null);
  const tailLeftRef = useRef<HTMLSpanElement>(null);
  const tailRightRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      setAtTop(window.scrollY < 140);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!atTop) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SPRITE_W * dpr;
    canvas.height = SPRITE_H * dpr;
    canvas.style.width = `${SPRITE_W}px`;
    canvas.style.height = `${SPRITE_H}px`;

    let headlineContour: HeadlineContour | null = null;
    let unmeasurableWidth = -1;
    const refreshContour = () => {
      const el = document.querySelector('[data-bunny-perch="headline"]') as HTMLElement | null;
      if (el) headlineContour = buildHeadlineContour(el);
    };
    refreshContour();
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(refreshContour).catch(() => {});
    }
    window.addEventListener("resize", refreshContour);

    // Calm, random roaming + full-360° vinyl orbit + multi-second stationary rests
    type Phase = "pop-in" | "roam" | "pop-out" | "gap";
    let perch: PerchId = "vinyl-inner";
    let phase: Phase = "pop-in";
    let phaseTime = 0;
    let gapDuration = 1.0;
    let animTime = 0;

    let progress = 0;
    let dir: 1 | -1 = 1;
    let targetProgress = 1;
    let legsLeft = 2;
    let sitTimer = 1.2;

    // Unhurried, occasional speech bubble state
    const cadence = createBubbleCadence({ firstDelay: 4.2, duration: 2.8, gap: [12, 19] });
    let bubble: BubbleTick = { started: false, visible: false, elapsed: 0, remaining: 0 };

    const isFullCircleVinyl = () =>
      typeof window !== "undefined" && window.innerWidth >= 768;

    const pickVinylLegDelta = () => 0.55 + Math.random() * 0.85; // 200° to 300°+ or full 360°+ laps!

    const initVisit = (nextPerch: PerchId) => {
      perch = nextPerch;
      phase = "pop-in";
      phaseTime = 0;

      if (nextPerch === "vinyl-inner" && isFullCircleVinyl()) {
        // Start anywhere around the 360° beige circle and orbit freely clockwise or counter-clockwise
        progress = Math.random();
        dir = Math.random() < 0.6 ? 1 : -1;
        targetProgress = progress + dir * pickVinylLegDelta();
      } else {
        const startRight = Math.random() < 0.45;
        dir = startRight ? -1 : 1;
        progress = startRight
          ? 0.75 + Math.random() * 0.18
          : 0.07 + Math.random() * 0.18;
        targetProgress =
          dir === 1 ? 0.72 + Math.random() * 0.22 : 0.06 + Math.random() * 0.22;
      }

      const r = Math.random();
      legsLeft = r < 0.28 ? 1 : r < 0.76 ? 2 : 3;
      // Calm arrival pause (sometimes sits quietly right away for a few seconds)
      sitTimer = Math.random() < 0.4 ? 2.2 + Math.random() * 2.2 : 0.5 + Math.random() * 0.6;
    };

    initVisit("vinyl-inner");

    const pickRandomNextPerch = (curr: PerchId): PerchId => {
      const others = ALL_PERCHES.filter((p) => p !== curr);
      return others[Math.floor(Math.random() * others.length)];
    };

    const getSpotPosition = (activePerch: PerchId, p: number): SpotPose => {
      const heroRect = container.getBoundingClientRect();
      const target = document.querySelector(
        `[data-bunny-perch="${activePerch}"]`
      ) as HTMLElement | null;
      if (!target) {
        return {
          footX: 110,
          footY: 86,
          nx: 0,
          ny: -1,
          rot: 0,
          trackLen: 160,
          visible: false,
        };
      }

      const r = target.getBoundingClientRect();
      const relLeft = r.left - heroRect.left;
      const relTop = r.top - heroRect.top;

      if (activePerch === "vinyl-inner") {
        const cx = relLeft + r.width / 2;
        const cy = relTop + r.height / 2;
        const labelRadius = r.width / 2 - 1;

        let angle: number;
        let trackLen: number;

        if (isFullCircleVinyl()) {
          // Full 360° orbit all the way around the inner beige circle (top, right, bottom & left!)
          angle = -Math.PI / 2 + p * Math.PI * 2;
          trackLen = Math.max(180, 2 * Math.PI * labelRadius);
        } else {
          // Small phone fallback where top-left of corner vinyl sits off-screen
          const startRad = (-18 * Math.PI) / 180;
          const endRad = (48 * Math.PI) / 180;
          const clampedP = Math.max(0, Math.min(1, p));
          angle = startRad + clampedP * (endRad - startRad);
          trackLen = Math.max(60, Math.abs(endRad - startRad) * labelRadius);
        }

        const nx = Math.cos(angle);
        const ny = Math.sin(angle);
        const footX = cx + nx * labelRadius;
        const footY = cy + ny * labelRadius;
        const rot = (angle * 180) / Math.PI + 90;

        return { footX, footY, nx, ny, rot, trackLen, visible: true };
      }

      if (activePerch === "headline") {
        const clampedP = Math.max(0, Math.min(1, p));
        // A wrapped headline has no contour, so only retry once its width changes
        const stale = !headlineContour || Math.abs(headlineContour.width - r.width) > 4;
        if (stale && Math.abs(unmeasurableWidth - r.width) > 4) {
          headlineContour = buildHeadlineContour(target);
          unmeasurableWidth = headlineContour ? -1 : r.width;
        }

        let vinylClearX = relLeft + 10;
        const vinylEl = document.querySelector('[data-bunny-perch="vinyl"]');
        if (vinylEl) {
          const vr = vinylEl.getBoundingClientRect();
          const vcx = vr.left - heroRect.left + vr.width / 2;
          const vcy = vr.top - heroRect.top + vr.height / 2;
          const vRad = vr.width / 2 + 12;
          const dy = relTop + 18 - vcy;
          if (Math.abs(dy) < vRad) {
            vinylClearX = vcx + Math.sqrt(vRad * vRad - dy * dy);
          }
        }

        const startFootX = Math.max(relLeft + r.width * 0.22, vinylClearX);
        const endFootX = Math.max(startFootX + 70, relLeft + r.width - 14);
        const footX = startFootX + clampedP * (endFootX - startFootX);
        const trackLen = Math.max(70, endFootX - startFootX);

        let localTopY = r.height * 0.28;
        let slopeDeg = 0;
        if (headlineContour) {
          const lx = Math.max(
            0,
            Math.min(headlineContour.width - 1, Math.round(footX - relLeft))
          );
          localTopY = headlineContour.topY[lx];
          const lxPrev = Math.max(0, lx - 4);
          const lxNext = Math.min(headlineContour.width - 1, lx + 4);
          const dy = headlineContour.topY[lxNext] - headlineContour.topY[lxPrev];
          slopeDeg = Math.max(
            -10,
            Math.min(
              10,
              ((Math.atan2(dy, lxNext - lxPrev || 1) * 180) / Math.PI) * 0.35
            )
          );
        }

        const footY = relTop + localTopY;
        return {
          footX,
          footY,
          nx: 0,
          ny: -1,
          rot: slopeDeg,
          trackLen,
          visible: true,
        };
      }

      // "lanyard": top edge of 3D lanyard card
      const clampedP = Math.max(0, Math.min(1, p));
      const centerX = relLeft + r.width / 2;
      const badgeWidth = r.height * 0.459;
      const startFootX = centerX - badgeWidth * 0.36;
      const endFootX = centerX + badgeWidth * 0.36;
      const footX = startFootX + clampedP * (endFootX - startFootX);
      const footY = relTop + r.height * 0.205;
      const trackLen = Math.max(80, endFootX - startFootX);

      return {
        footX,
        footY,
        nx: 0,
        ny: -1,
        rot: 0,
        trackLen,
        visible: true,
      };
    };


    // dt is supplied (clamped to 0.05s, reset after pauses) by the visible loop
    const step = (dt: number) => {
      animTime += dt;
      phaseTime += dt;

      const posePreview = getSpotPosition(perch, progress);

      let popScale = 1;
      let isMoving = false;
      let isHidden = false;
      let puffProgress = -1;

      if (phase === "pop-in") {
        const dur = 0.32;
        const u = Math.min(1, phaseTime / dur);
        popScale =
          u < 0.7 ? (u / 0.7) * 1.16 : 1.16 - ((u - 0.7) / 0.3) * 0.16;
        puffProgress = u;
        if (phaseTime >= dur) {
          phase = "roam";
          phaseTime = 0;
        }
      } else if (phase === "roam") {
        if (sitTimer > 0) {
          sitTimer -= dt;
          if (sitTimer <= 0 && legsLeft <= 0) {
            phase = "pop-out";
            phaseTime = 0;
            cadence.hide();
            bubble = { ...bubble, visible: false, elapsed: 0, remaining: 0 };
          }
        } else {
          isMoving = true;
          // Gentle, unhurried stroll speed (28 px/s)
          const speedNorm = 28 / posePreview.trackLen;
          progress += dir * speedNorm * dt;

          const reachedTarget =
            (dir === 1 && progress >= targetProgress) ||
            (dir === -1 && progress <= targetProgress);

          if (reachedTarget) {
            progress = targetProgress;
            legsLeft -= 1;
            if (legsLeft > 0) {
              if (perch === "vinyl-inner" && isFullCircleVinyl()) {
                // On the 360° beige circle, either continue orbiting after a rest OR reverse direction!
                if (Math.random() < 0.55) {
                  dir = (dir === 1 ? -1 : 1) as 1 | -1;
                }
                targetProgress = progress + dir * pickVinylLegDelta();
              } else {
                dir = (dir === 1 ? -1 : 1) as 1 | -1;
                targetProgress =
                  dir === 1
                    ? 0.7 + Math.random() * 0.24
                    : 0.06 + Math.random() * 0.24;
              }
              // Cozy stationary chill pause (2.4s–5.0s half the time, or 0.9s–1.8s breather)
              sitTimer =
                Math.random() < 0.55
                  ? 2.4 + Math.random() * 2.6
                  : 0.9 + Math.random() * 0.9;
            } else {
              // Final stationary rest before popping away (1.8s–4.2s so it sits peacefully first)
              sitTimer = 1.8 + Math.random() * 2.4;
            }
          } else if (Math.random() < dt * 0.14) {
            // Spontaneous stationary chill mid-stroll (1.6s–3.6s)
            sitTimer = 1.6 + Math.random() * 2.0;
          }
        }

        // Speech bubbles strictly ONLY while paused stationary (never floating around while running!)
        bubble = cadence.tick(dt, isMoving);
        if (bubble.started) {
          const options = PERCH_BUBBLES[perch];
          const text = options[Math.floor(Math.random() * options.length)];
          if (bubbleTextRef.current) {
            bubbleTextRef.current.textContent = text;
          }
          // Keep the bunny sitting still until the bubble has completely faded out
          sitTimer = Math.max(sitTimer, cadence.duration + 0.25);
        }
      } else if (phase === "pop-out") {
        const dur = 0.28;
        const u = Math.min(1, phaseTime / dur);
        popScale =
          u < 0.28
            ? 1 + (u / 0.28) * 0.14
            : Math.max(0, 1.14 * (1 - (u - 0.28) / 0.72));
        puffProgress = u;
        if (phaseTime >= dur) {
          phase = "gap";
          phaseTime = 0;
          gapDuration = 0.9 + Math.random() * 0.85;
        }
      } else {
        isHidden = true;
        popScale = 0;
        if (phaseTime >= gapDuration) {
          initVisit(pickRandomNextPerch(perch));
        }
      }

      const pose = getSpotPosition(perch, progress);

      const stride = (animTime * 5.0) % 1;
      const sprite = !isMoving
        ? MINI_BUNNY_SIT
        : stride < 0.5
        ? MINI_BUNNY_HOP_1
        : MINI_BUNNY_HOP_2;
      const hopLift = isMoving ? Math.abs(Math.sin(stride * Math.PI)) * 2.8 : 0;

      const tx = pose.footX + pose.nx * hopLift - SPRITE_W / 2;
      const ty = pose.footY + pose.ny * hopLift - SPRITE_H;

      if (bunnyRef.current) {
        bunnyRef.current.style.opacity = pose.visible && !isHidden ? "1" : "0";
        bunnyRef.current.style.transform = `translate3d(${tx.toFixed(
          1
        )}px, ${ty.toFixed(1)}px, 0) rotate(${pose.rot.toFixed(
          1
        )}deg) scale(${popScale.toFixed(3)})`;
      }

      if (puffRef.current) {
        if (pose.visible && puffProgress >= 0 && puffProgress <= 1) {
          const puffX = pose.footX + pose.nx * 10;
          const puffY = pose.footY + pose.ny * 10;
          const puffScale = 0.45 + puffProgress * 0.95;
          const puffOpacity = Math.sin(puffProgress * Math.PI) * 0.85;
          puffRef.current.style.opacity = puffOpacity.toFixed(2);
          puffRef.current.style.transform = `translate3d(${puffX.toFixed(
            1
          )}px, ${puffY.toFixed(1)}px, 0) scale(${puffScale.toFixed(2)})`;
        } else {
          puffRef.current.style.opacity = "0";
        }
      }

      if (bubbleRef.current) {
        if (pose.visible && phase === "roam" && !isMoving && bubble.visible) {
          let bAlpha = 1;
          if (bubble.elapsed < 0.2) bAlpha = bubble.elapsed / 0.2;
          else if (bubble.remaining < 0.25) bAlpha = bubble.remaining / 0.25;

          const headX = pose.footX + pose.nx * (SPRITE_H + hopLift + 4);
          const headY = pose.footY + pose.ny * (SPRITE_H + hopLift + 4);

          const halfW = bubbleRef.current.offsetWidth / 2;
          const halfH = bubbleRef.current.offsetHeight / 2;

          // Three placements, each with its tail pointing back at the bunny's head:
          //  • "below": upside-down on the bottom half of the vinyl → bubble hangs under the head, tail up
          //  • "side":  head pressed against the page top → bubble sits to the right, tail on its left
          //  • "above": default → bubble above the head, tail down (slides along the edge if nudged)
          //  (sideways on the vinyl, head pointing left/right → bubble on that side, tail toward the head)
          const sideways = Math.abs(pose.nx) > 0.6;
          const sideDir = pose.nx < -0.6 ? -1 : 1;
          const sideGap = sideways ? 2 : SPRITE_W * 0.2 + 2;
          // A left-hand side bubble that would run off the page falls back to sitting above the head
          const sideFits = sideDir === 1 || headX - sideGap - halfW * 2 > 6;
          let mode: "below" | "side" | "above" =
            pose.ny > 0.2 ? "below" : (sideways || headY < 34) && sideFits ? "side" : "above";
          if (mode === "side" && sideDir === -1 && !sideFits) mode = "above";

          let bx: number;
          let by: number;
          let anchor: string;
          let origin: string;
          let tailOffset = 0;

          if (mode === "side") {
            bx = headX + sideDir * sideGap;
            by = Math.max(halfH + 4, headY + (headY < 34 ? 10 : 0));
            anchor = sideDir === 1 ? "translate(0%, -50%)" : "translate(-100%, -50%)";
            origin = sideDir === 1 ? "0% 50%" : "100% 50%";
          } else {
            bx = Math.max(76, headX);
            // Sideways fallback: lift the bubble clear of the bunny's horizontal body
            by = mode === "below" ? headY + 6 : Math.max(28, headY - (sideways ? SPRITE_H * 0.45 : 0));
            anchor = mode === "below" ? "translate(-50%, 0%)" : "translate(-50%, -100%)";
            tailOffset = Math.max(-(halfW - 10), Math.min(halfW - 10, headX - bx));
            origin = `calc(50% + ${tailOffset.toFixed(1)}px) ${mode === "below" ? "0%" : "100%"}`;
          }

          const activeKey =
            mode === "side" ? (sideDir === 1 ? "sideL" : "sideR") : mode === "below" ? "up" : "down";
          const tails = {
            down: tailDownRef.current,
            up: tailUpRef.current,
            sideL: tailLeftRef.current,
            sideR: tailRightRef.current,
          };
          (Object.keys(tails) as (keyof typeof tails)[]).forEach((k) => {
            const el = tails[k];
            if (!el) return;
            el.style.display = k === activeKey ? "block" : "none";
            if (k === activeKey && (k === "down" || k === "up")) {
              el.style.left = `calc(50% + ${tailOffset.toFixed(1)}px)`;
            }
          });

          bubbleRef.current.style.opacity = bAlpha.toFixed(2);
          bubbleRef.current.style.transformOrigin = origin;
          bubbleRef.current.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(
            1
          )}px, 0) ${anchor} scale(${(0.94 + 0.06 * bAlpha).toFixed(2)})`;
        } else {
          bubbleRef.current.style.opacity = "0";
        }
      }

      renderMiniBunnyFrame(
        ctx,
        sprite,
        SPRITE_W,
        SPRITE_H,
        PX,
        dpr,
        dir === -1
      );

    };

    // Ambient decoration: pause off-screen / on hidden tabs, hold still for reduced-motion users
    const loop = createVisibleLoop(container, step, { reducedMotion: "freeze" });
    return () => {
      loop.destroy();
      window.removeEventListener("resize", refreshContour);
    };
  }, [atTop]);

  if (!atTop) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
    >
      {/* Subtle 4-dot pixel sparkle burst when popping in & out between perches */}
      <div
        ref={puffRef}
        style={{ opacity: 0 }}
        className="absolute top-0 left-0 w-0 h-0 will-change-transform"
      >
        <span className="absolute -top-3 -left-3 w-1.5 h-1.5 rounded-full bg-[#c87d65]" />
        <span className="absolute -top-3.5 left-2 w-1 h-1 rounded-full bg-[#e0a84c]" />
        <span className="absolute top-1.5 -left-3.5 w-1 h-1 rounded-full bg-[#faefc8] ring-1 ring-[#c87d65]/60" />
        <span className="absolute top-2 left-2.5 w-1.5 h-1.5 rounded-full bg-[#c87d65]/85" />
      </div>

      {/* Occasional upright speech bubble matching DockBunny's warm paper pill */}
      <div
        ref={bubbleRef}
        style={{ opacity: 0 }}
        className="absolute top-0 left-0 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-[#fffdf9]/95 border border-[#e3d7c4] shadow-2xs text-[10px] font-medium text-[#5c5248] will-change-transform"
      >
        <span ref={bubbleTextRef}>hi there! 👋</span>
        <span
          ref={tailDownRef}
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-[#fffdf9] border-r border-b border-[#e3d7c4]"
        />
        <span
          ref={tailUpRef}
          style={{ display: "none" }}
          className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-[#fffdf9] border-l border-t border-[#e3d7c4]"
        />
        <span
          ref={tailLeftRef}
          style={{ display: "none" }}
          className="absolute -left-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rotate-45 bg-[#fffdf9] border-l border-b border-[#e3d7c4]"
        />
        <span
          ref={tailRightRef}
          style={{ display: "none" }}
          className="absolute -right-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rotate-45 bg-[#fffdf9] border-r border-t border-[#e3d7c4]"
        />
      </div>

      <div
        ref={bunnyRef}
        style={{ transformOrigin: "50% 100%" }}
        className="absolute top-0 left-0 will-change-transform"
      >
        <canvas ref={canvasRef} className="block" />
      </div>
    </div>
  );
}
