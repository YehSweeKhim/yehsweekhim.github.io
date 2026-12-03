"use client";

import React, { useEffect, useRef } from "react";

const CARROT_SPRITE = [
  "..g.g..",
  ".ggggg.",
  ".11111.",
  "1oohho1",
  "1ooooo1",
  ".1oho1.",
  ".1ooo1.",
  "..1o1..",
  "...1...",
];

const CARROT_PALETTE: Record<string, string> = {
  "1": "#332d29",
  g: "#658f52",
  o: "#db6f3d",
  h: "#f2a072",
};

// Warm watercolor pigment palette (Warm Ecru + Terracotta + Butter Yellow harmony)
const WATERCOLOR_RGB = [
  "200, 125, 101", // terracotta
  "242, 208, 114", // butter yellow
  "232, 162, 142", // soft blush
  "224, 169, 109", // warm ochre
  "214, 102, 82",  // warm coral
];

const SPARK_COLORS = ["#d6493e", "#c87d65", "#658f52", "#eab743"];

type CursorZone = "default" | "bunny" | "food";

interface WatercolorBloom {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rad: number;
  life: number;
  fadeRate: number;
  maxAlpha: number;
  rgb: string;
}

interface Ripple {
  x: number;
  y: number;
  rad: number;
  life: number;
  rgb: string;
}

interface PixelSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: string;
}

export default function PlayfulCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const blooms: WatercolorBloom[] = [];
    const ripples: Ripple[] = [];
    const sparks: PixelSpark[] = [];

    const state = {
      width: window.innerWidth,
      height: window.innerHeight,
      zone: "default" as CursorZone,
      insideWindow: false,
      targetX: -100,
      targetY: -100,
      x: -100,
      y: -100,
      vx: 0,
      carrotAlpha: 0,
      lastTrailX: -100,
      lastTrailY: -100,
      colorIdx: 0,
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.width = window.innerWidth;
      state.height = window.innerHeight;
      canvas.width = Math.floor(state.width * dpr);
      canvas.height = Math.floor(state.height * dpr);
      canvas.style.width = `${state.width}px`;
      canvas.style.height = `${state.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let isRunning = false;
    let lastTime = performance.now();

    const startLoop = () => {
      if (!isRunning) {
        isRunning = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const nx = e.clientX;
      const ny = e.clientY;

      if (!state.insideWindow) {
        state.x = nx + 18;
        state.y = ny + 16;
        state.lastTrailX = nx;
        state.lastTrailY = ny;
        state.insideWindow = true;
      }

      state.vx = Math.max(-20, Math.min(20, nx - (state.targetX - 18)));
      state.targetX = nx + 18;
      state.targetY = ny + 16;

      const el = document.elementFromPoint(nx, ny) as HTMLElement | null;
      const zoneEl = el?.closest("[data-cursor-zone]") as HTMLElement | null;
      let detected = (zoneEl?.getAttribute("data-cursor-zone") as CursorZone) || "default";
      // Keep the carrot active over fixed Hero overlays (like CornerVinylPlayer & Say Hello) while on the first screen
      if (!zoneEl && window.scrollY + ny < window.innerHeight * 0.92) {
        detected = "bunny";
      }
      state.zone = detected;

      // Balanced, delicate watercolor wash trail (tasteful mist elsewhere, slightly richer over the food gallery)
      if (detected !== "bunny") {
        const minSpacing = detected === "food" ? 13 : 20;
        const dist = Math.hypot(nx - state.lastTrailX, ny - state.lastTrailY);
        if (dist >= minSpacing) {
          state.lastTrailX = nx;
          state.lastTrailY = ny;

          const rgb = WATERCOLOR_RGB[state.colorIdx % WATERCOLOR_RGB.length];
          if (Math.random() > 0.78) state.colorIdx += 1;

          blooms.push({
            x: nx + (Math.random() - 0.5) * 4,
            y: ny + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            rad: detected === "food" ? 9 + Math.random() * 6 : 6.5 + Math.random() * 4.5,
            life: 1,
            fadeRate: detected === "food" ? 1.05 : 1.35,
            maxAlpha: detected === "food" ? 0.27 : 0.18,
            rgb,
          });

          if (blooms.length > 48) {
            blooms.splice(0, blooms.length - 48);
          }
        }
      }

      startLoop();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const x = e.clientX;
      const y = e.clientY;

      if (state.zone === "bunny") {
        // Crisp playful pixel sparkle pop over the bunny meadow
        for (let i = 0; i < 8; i++) {
          const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.3;
          const speed = 50 + Math.random() * 40;
          sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 18,
            life: 1,
            size: 3,
            color: SPARK_COLORS[i % SPARK_COLORS.length],
          });
        }
      } else {
        // Gentle watercolor click bloom (clean single ring + 4 soft droplets)
        const primaryRgb = WATERCOLOR_RGB[state.colorIdx % WATERCOLOR_RGB.length];
        state.colorIdx += 1;

        ripples.push({ x, y, rad: 5, life: 1, rgb: primaryRgb });

        for (let i = 0; i < 4; i++) {
          const angle = (Math.PI * 2 * i) / 4 + Math.random() * 0.5;
          const speed = 26 + Math.random() * 20;
          blooms.push({
            x: x + Math.cos(angle) * 5,
            y: y + Math.sin(angle) * 5,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            rad: 5.5 + Math.random() * 4.5,
            life: 1,
            fadeRate: 1.25,
            maxAlpha: 0.3,
            rgb: WATERCOLOR_RGB[(state.colorIdx + i) % WATERCOLOR_RGB.length],
          });
        }
      }

      startLoop();
    };

    const handlePointerLeave = () => {
      state.insideWindow = false;
      state.zone = "default";
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, state.width, state.height);

      // Spring-follow companion coordinates
      state.x += (state.targetX - state.x) * Math.min(1, dt * 15);
      state.y += (state.targetY - state.y) * Math.min(1, dt * 15);
      state.vx *= Math.pow(0.08, dt);

      const targetCarrotAlpha = state.insideWindow && state.zone === "bunny" ? 1 : 0;
      state.carrotAlpha += (targetCarrotAlpha - state.carrotAlpha) * Math.min(1, dt * 14);

      // 1. Soft feathered watercolor trail & splash blooms
      for (let i = blooms.length - 1; i >= 0; i--) {
        const b = blooms[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= Math.pow(0.14, dt);
        b.vy *= Math.pow(0.14, dt);
        b.life -= dt * b.fadeRate;
        if (b.life <= 0) {
          blooms.splice(i, 1);
          continue;
        }
        const currentRad = b.rad * (1.28 - b.life * 0.28);
        const alpha = b.life * b.maxAlpha;
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, currentRad);
        grad.addColorStop(0, `rgba(${b.rgb}, ${(alpha * 0.95).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(${b.rgb}, ${(alpha * 0.52).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${b.rgb}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, currentRad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Watercolor click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.rad += 68 * dt;
        rp.life -= dt * 1.5;
        if (rp.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = `rgba(${rp.rgb}, ${(rp.life * 0.36).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Crisp pixel sparkles (on bunny meadow clicks)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 120 * dt;
        sp.life -= dt * 2.1;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
        ctx.restore();
      }

      // 4. Swaying dangling pixel carrot over the Bunny Meadow
      if (state.carrotAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = state.carrotAlpha;
        ctx.translate(state.x, state.y);
        ctx.rotate(-state.vx * 0.028 + Math.sin(now / 260) * 0.09);
        const px = 2.2;
        for (let r = 0; r < CARROT_SPRITE.length; r++) {
          const line = CARROT_SPRITE[r];
          for (let c = 0; c < line.length; c++) {
            const ch = line[c];
            if (ch === ".") continue;
            const color = CARROT_PALETTE[ch];
            if (!color) continue;
            ctx.fillStyle = color;
            ctx.fillRect(
              Math.round((c - 3.5) * px),
              Math.round((r - 4.5) * px),
              Math.ceil(px),
              Math.ceil(px)
            );
          }
        }
        ctx.restore();
      }

      const settled =
        blooms.length === 0 &&
        ripples.length === 0 &&
        sparks.length === 0 &&
        state.carrotAlpha <= 0.02 &&
        Math.hypot(state.targetX - state.x, state.targetY - state.y) < 0.5;

      if (settled) {
        isRunning = false;
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-50"
    />
  );
}
