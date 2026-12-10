"use client";

import React, { useRef, useEffect } from "react";

const TRICKLE_COLORS = [
  "#ecc85c", // sunlit buttercup yellow
  "#c87d65", // warm terracotta
  "#e0917b", // soft coral blush
  "#f3d87d", // whipped butter gold
  "#88a874", // soft botanical sage
];

type TrickleKind = "sparkle" | "petal" | "diamond";

interface TrickleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  rotSpeed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  delay: number;
  age: number;
  maxLife: number;
  maxAlpha: number;
  color: string;
  kind: TrickleKind;
}

/**
 * 2D Canvas rendered at z-0 strictly BEHIND the transparent z-10 3D Lanyard wrapper.
 * Sized explicitly across the full height & halo width around the lanyard so items
 * trickle right from y = 0 (the top edge of the webpage) all the way down around
 * and behind the cord & badge, never crossing in front of it.
 */
export default function FlipTrickleBackdrop({ flipTrigger }: { flipTrigger: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<TrickleParticle[]>([]);
  const rafRef = useRef<number | null>(null);

  const startLoop = React.useCallback(() => {
    if (rafRef.current !== null) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (
        w > 0 &&
        h > 0 &&
        (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr))
      ) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (p.delay > 0) {
          p.delay -= dt;
          continue;
        }

        p.age += dt;
        if (p.age >= p.maxLife || p.y > h - 6) {
          list.splice(i, 1);
          continue;
        }

        p.x += (p.vx + Math.sin(p.age * p.swayFreq + p.phase) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;

        // Instant visibility right at y = 0 top edge, smooth fade near bottom of lanyard
        const fadeIn = Math.min(1, p.age / 0.06);
        const heightRatio = h > 0 ? p.y / h : 0;
        const lifeRatio = p.age / p.maxLife;
        const fadeProgress = Math.max(heightRatio, lifeRatio);
        const fadeOut =
          fadeProgress > 0.74 ? Math.max(0, 1 - (fadeProgress - 0.74) / 0.26) : 1;
        const alpha = p.maxAlpha * fadeIn * fadeOut;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        if (p.kind === "sparkle") {
          const r = p.size * 1.15;
          const inner = r * 0.3;
          ctx.beginPath();
          for (let k = 0; k < 4; k++) {
            const aOuter = (k * Math.PI) / 2;
            const aInner = aOuter + Math.PI / 4;
            if (k === 0) ctx.moveTo(Math.cos(aOuter) * r, Math.sin(aOuter) * r);
            else ctx.lineTo(Math.cos(aOuter) * r, Math.sin(aOuter) * r);
            ctx.lineTo(Math.cos(aInner) * inner, Math.sin(aInner) * inner);
          }
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === "petal") {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.05, p.size * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const s = p.size * 0.8;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.72, 0);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.72, 0);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      }

      if (list.length > 0) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, w, h);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    if (flipTrigger === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const w = rect.width || 700;
    const centerX = w / 2;
    const count = 36;
    const kinds: TrickleKind[] = ["petal", "sparkle", "petal", "diamond"];

    // The 3D badge card spans roughly centerX ± 142px.
    // Spawn ~70% in the outer halo (±148px..±265px) so items clearly trickle down
    // ALL AROUND both sides of the lanyard from y = 0, and ~30% inside (±135px)
    // so they trickle around the top cord and pass behind the spinning badge.
    const maxHalo = Math.max(185, Math.min(275, w * 0.42));

    for (let i = 0; i < count; i++) {
      let offsetX: number;
      if (i % 10 < 7) {
        const side = i % 2 === 0 ? -1 : 1;
        offsetX = side * (146 + Math.random() * (maxHalo - 146));
      } else {
        offsetX = (Math.random() - 0.5) * 260;
      }

      particlesRef.current.push({
        x: centerX + offsetX,
        y: -2 + Math.random() * 8,
        vx: (Math.random() - 0.5) * 16,
        vy: 195 + Math.random() * 95,
        size: 4.8 + Math.random() * 3.0,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 2.8,
        swayAmp: 18 + Math.random() * 18,
        swayFreq: 2.3 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        delay: i * 0.02 + Math.random() * 0.07,
        age: 0,
        maxLife: 2.65 + Math.random() * 0.75,
        maxAlpha: 0.78 + Math.random() * 0.2,
        color: TRICKLE_COLORS[i % TRICKLE_COLORS.length],
        kind: kinds[i % kinds.length],
      });
    }

    startLoop();
  }, [flipTrigger, startLoop]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute z-0"
      style={{
        top: 0,
        left: "-110px",
        width: "calc(100% + 220px)",
        height: "calc(100% + 48px)",
      }}
    />
  );
}
