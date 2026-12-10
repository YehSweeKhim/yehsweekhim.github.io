"use client";

import React, { useEffect, useRef } from "react";
import { createVisibleLoop } from "@/lib/visibleLoop";

// Under a 28px CSS blur, a 1/4-resolution canvas is visually identical but ~16x cheaper to paint,
// and the slow ambient drift reads just as smoothly at 30fps.
const RES_SCALE = 0.25;
const FRAME_INTERVAL = 1 / 30;

interface Drop {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
  speed: number;
  wobble: number;
}

/** Terracotta, butter, sage and linen washes */
const WASH_COLORS = [
  "rgba(200, 125, 101, 0.17)",
  "rgba(244, 224, 158, 0.24)",
  "rgba(159, 168, 154, 0.15)",
  "rgba(229, 220, 208, 0.24)",
];

export default function WatercolorCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;

    const handleResize = () => {
      if (!canvas) return;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * RES_SCALE));
      canvas.height = Math.max(1, Math.round(height * RES_SCALE));
      // Keep drawing in CSS-pixel coordinates; the transform maps them onto the small backing store
      ctx.setTransform(RES_SCALE, 0, 0, RES_SCALE, 0, 0);
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    // Dynamic Watercolor Droplets & Ambient Bleeds
    const drops: Drop[] = [];
    const colors = WASH_COLORS;

    // Ambient floating watercolor blooms
    const ambientBlooms = [
      { x: width * 0.2, y: height * 0.3, radius: 240, color: colors[0], vx: 0.2, vy: 0.15 },
      { x: width * 0.8, y: height * 0.25, radius: 280, color: colors[1], vx: -0.15, vy: 0.2 },
      { x: width * 0.5, y: height * 0.75, radius: 320, color: colors[2], vx: 0.1, vy: -0.15 },
    ];

    // Spawn a watercolor splash at (x, y)
    const spawnWatercolor = (x: number, y: number) => {
      const selectedColor = colors[Math.floor(Math.random() * colors.length)];
      drops.push({
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 30,
        radius: 10 + Math.random() * 20,
        maxRadius: 80 + Math.random() * 90,
        color: selectedColor,
        alpha: 0.35 + Math.random() * 0.25,
        speed: 1.2 + Math.random() * 1.5,
        wobble: Math.random() * Math.PI * 2,
      });

      // Keep array bounded for performance
      if (drops.length > 35) {
        drops.shift();
      }
    };

    // Spawn initial aesthetic splashes
    for (let i = 0; i < 6; i++) {
      spawnWatercolor(Math.random() * width, Math.random() * height);
    }

    let lastMoveTime = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveTime > 90) {
        // throttle
        spawnWatercolor(e.clientX, e.clientY);
        lastMoveTime = now;
      }
    };
    window.addEventListener("pointermove", handlePointerMove);

    let time = 0;
    let acc = FRAME_INTERVAL;

    const render = (dt: number) => {
      acc += dt;
      if (acc < FRAME_INTERVAL) return;
      // Motion constants were tuned per 60fps frame — scale by elapsed frames to keep the same speed
      const k = Math.min(acc, 0.1) * 60;
      acc = 0;

      ctx.clearRect(0, 0, width, height);

      time += 0.008 * k;

      // 1. Draw Ambient Floating Watercolor Blooms (soft gradients)
      ambientBlooms.forEach((bloom, i) => {
        bloom.x += bloom.vx * k;
        bloom.y += bloom.vy * k;

        if (bloom.x < -100 || bloom.x > width + 100) bloom.vx *= -1;
        if (bloom.y < -100 || bloom.y > height + 100) bloom.vy *= -1;

        const pulseRadius = bloom.radius + Math.sin(time + i) * 30;

        const gradient = ctx.createRadialGradient(
          bloom.x,
          bloom.y,
          0,
          bloom.x,
          bloom.y,
          pulseRadius
        );
        gradient.addColorStop(0, bloom.color);
        gradient.addColorStop(0.6, bloom.color);
        gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(bloom.x, bloom.y, pulseRadius, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Draw Interactive Dispersing Watercolor Droplets
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.radius += d.speed * k;
        d.alpha *= Math.pow(0.985, k); // gradual diffusion into paper
        d.wobble += 0.05 * k;

        if (d.alpha < 0.01 || d.radius >= d.maxRadius) {
          drops.splice(i, 1);
          continue;
        }

        const grad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.radius);
        grad.addColorStop(0, d.color);
        grad.addColorStop(0.7, d.color);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.save();
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = grad;

        // Organic watercolor jagged petal shape
        ctx.beginPath();
        const segments = 12;
        for (let s = 0; s < segments; s++) {
          const angle = (s / segments) * Math.PI * 2;
          const offset = Math.sin(angle * 3 + d.wobble) * 6;
          const px = d.x + Math.cos(angle) * (d.radius + offset);
          const py = d.y + Math.sin(angle) * (d.radius + offset);
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    };

    // Fixed full-screen canvas: always "in view", so this mainly pauses on hidden tabs and
    // freezes into a still wash for users who prefer reduced motion.
    const loop = createVisibleLoop(canvas, render, { reducedMotion: "freeze", maxDt: 0.1 });

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      loop.destroy();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-screen h-screen pointer-events-none z-0 opacity-70 transition-opacity duration-700"
      style={{ filter: "blur(28px) saturate(140%)" }}
    />
  );
}
