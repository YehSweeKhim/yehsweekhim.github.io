"use client";

import React, { useRef, useState, useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useOnScreen } from "@/lib/useOnScreen";
import { badge } from "@/content/badge";

// High-resolution (1024x1600 Retina) procedural badge texture with LARGE, readable typography
// `onPhotoReady` fires once the portrait is painted onto the front (or failed to load),
// so the lanyard can fade in complete instead of popping the photo in later.
function createLightBadgeTexture(isBack = false, onPhotoReady?: () => void) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1600;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Background: Warm ivory linen gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 1600);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(1, "#f7f4ef");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 1600);

  // Outer border & Terracotta accent frame
  ctx.strokeStyle = "#e2d9cd";
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 976, 1552);

  ctx.strokeStyle = "rgba(200, 125, 101, 0.35)";
  ctx.lineWidth = 4;
  ctx.strokeRect(44, 44, 936, 1512);

  // Top lanyard punch hole slot
  ctx.fillStyle = "#dfd6c8";
  ctx.beginPath();
  ctx.roundRect(380, 60, 264, 48, 24);
  ctx.fill();
  ctx.strokeStyle = "#c5bbae";
  ctx.lineWidth = 4;
  ctx.stroke();

  if (!isBack) {
    // --- FRONT SIDE: Balanced Full-Card Proportions (Zero Awkward Top Text, Zero Bottom Dead Space) ---
    ctx.textAlign = "center";

    // Large Hero Portrait Circle (centered cleanly below the lanyard punch hole)
    const avatarCx = 512;
    const avatarCy = 420;
    const avatarR = 220;

    ctx.fillStyle = "#f2ede4";
    ctx.beginPath();
    ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#c87d65"; // Terracotta accent
    ctx.stroke();

    // Avatar initials fallback while image loads
    ctx.fillStyle = "#1d1d1f";
    ctx.font = "800 132px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(badge.front.initials, avatarCx, avatarCy + 46);

    // Name (Generous breathing room below portrait border)
    ctx.font = "800 86px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillStyle = "#1d1d1f";
    ctx.fillText(badge.front.name, 512, 780);

    // Clear, natural subtitle
    ctx.fillStyle = "#c87d65";
    ctx.font = "700 40px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(badge.front.role, 512, 848);

    // Warm, conversational personal note card (natural & human, no awkward label-value list)
    ctx.fillStyle = "#f4eee5";
    ctx.beginPath();
    ctx.roundRect(84, 910, 856, 420, 34);
    ctx.fill();
    ctx.strokeStyle = "#e2d9cd";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#1d1d1f";
    ctx.font = "700 43px -apple-system, BlinkMacSystemFont, sans-serif";
    badge.front.highlightLines.forEach((line, i) => ctx.fillText(line, 512, 1018 + i * 62));

    // Subtle inner divider
    ctx.strokeStyle = "#dfd6c7";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(220, 1148);
    ctx.lineTo(804, 1148);
    ctx.stroke();

    ctx.fillStyle = "#5c5248";
    ctx.font = "500 39px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(badge.front.tagline, 512, 1228);

    // Clean Footer Location Stamp
    ctx.textAlign = "center";
    ctx.fillStyle = "#8a7f74";
    ctx.font = "700 32px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(badge.front.footer, 512, 1498);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.needsUpdate = true;

  // Load original portrait photo (/me.jpg) cleanly cropped into the hero front badge circle
  if (!isBack) {
    const img = new window.Image();
    img.onerror = () => onPhotoReady?.();
    img.onload = () => {
      const cx = 512;
      const cy = 420;
      const radius = 220;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      // Focused portrait crop centered on face, sunglasses & shoulders
      const minDim = Math.min(img.naturalWidth, img.naturalHeight);
      const cropSize = minDim * 0.66;
      const sx = img.naturalWidth * 0.16;
      const sy = img.naturalHeight * 0.14;

      ctx.drawImage(
        img,
        sx,
        sy,
        cropSize,
        cropSize,
        cx - radius,
        cy - radius,
        radius * 2,
        radius * 2
      );
      ctx.restore();

      // Crisp inner cream highlight ring + outer terracotta border
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 3, 0, Math.PI * 2);
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2);
      ctx.lineWidth = 10;
      ctx.strokeStyle = "#c87d65";
      ctx.stroke();

      texture.needsUpdate = true;
      onPhotoReady?.();
    };
    // Set src after the handlers so a cached (preloaded) photo can't fire before they're attached
    img.src = badge.photoSrc;
  }

  return texture;
}

interface AnimatedBackBadge {
  texture: THREE.CanvasTexture;
  update: (time: number) => void;
}

// ---------------------------------------------------------------------------
// Watercolour painting helpers for the back-badge spot illustrations.
// All jitter is driven by a seeded RNG so every frame repaints the *same*
// organic wobble (no flicker) while shapes move via canvas transforms.
// ---------------------------------------------------------------------------

type Pt = [number, number];

const INK = "92, 74, 62"; // warm sepia ink used across the site's illustrations

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ellipsePts(cx: number, cy: number, rx: number, ry: number, n = 22): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return pts;
}

function roundRectPts(x: number, y: number, w: number, h: number, r: number): Pt[] {
  const pts: Pt[] = [];
  const corners: [number, number, number][] = [
    [x + w - r, y + r, -Math.PI / 2],
    [x + w - r, y + h - r, 0],
    [x + r, y + h - r, Math.PI / 2],
    [x + r, y + r, Math.PI],
  ];
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= 3; i++) {
      const a = start + (i / 3) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return pts;
}

/** Traces `pts` with each edge subdivided and nudged, giving a hand-painted wobble. */
function tracePath(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  rand: () => number,
  amp: number,
  closed: boolean
) {
  const j = () => (rand() - 0.5) * 2 * amp;
  const segs = closed ? pts.length : pts.length - 1;
  ctx.beginPath();
  let first = true;
  for (let i = 0; i < segs; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    for (let s = 0; s < 3; s++) {
      const t = s / 3;
      const x = x0 + (x1 - x0) * t + j();
      const y = y0 + (y1 - y0) * t + j();
      if (first) {
        ctx.moveTo(x, y);
        first = false;
      } else {
        ctx.lineTo(x, y);
      }
    }
  }
  if (closed) {
    ctx.closePath();
  } else {
    const [x, y] = pts[pts.length - 1];
    ctx.lineTo(x + j(), y + j());
  }
}

/** Layered translucent glazes + a darker pigment-pooled drying edge. */
function wcFill(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  rgb: string,
  seed: number,
  alpha = 0.32,
  amp = 1.8,
  layers = 3
) {
  ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
  for (let l = 0; l < layers; l++) {
    tracePath(ctx, pts, seeded(seed * 131 + l * 977), amp * (1 + l * 0.35), true);
    ctx.fill();
  }
  tracePath(ctx, pts, seeded(seed * 131 + 4242), amp, true);
  ctx.strokeStyle = `rgba(${rgb}, ${Math.min(1, alpha * 1.9)})`;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

/** Loose double-pass sepia ink line, like a fineliner over a wash. */
function inkLine(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  seed: number,
  closed = true,
  width = 2.4
) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  tracePath(ctx, pts, seeded(seed), 0.9, closed);
  ctx.strokeStyle = `rgba(${INK}, 0.8)`;
  ctx.lineWidth = width;
  ctx.stroke();
  tracePath(ctx, pts, seeded(seed + 71), 1.4, closed);
  ctx.strokeStyle = `rgba(${INK}, 0.28)`;
  ctx.lineWidth = width * 0.55;
  ctx.stroke();
}

/** Irregular two-tone pigment bloom with granulation speckles (painted once, static). */
function paintBloom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rgbA: string,
  rgbB: string,
  seed: number
) {
  let outer: Pt[] = [];
  for (let l = 0; l < 5; l++) {
    const rand = seeded(seed + l * 53);
    const ox = (rand() - 0.5) * 10;
    const oy = (rand() - 0.5) * 10;
    const rr = r * (0.78 + l * 0.06);
    const pts: Pt[] = [];
    const n = 26;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rad = rr * (0.86 + rand() * 0.22);
      pts.push([cx + ox + Math.cos(a) * rad, cy + oy + Math.sin(a) * rad]);
    }
    tracePath(ctx, pts, rand, 2.5, true);
    ctx.fillStyle = `rgba(${l % 2 ? rgbB : rgbA}, 0.13)`;
    ctx.fill();
    outer = pts;
  }

  // Darker tide-line where the outermost wash dried
  tracePath(ctx, outer, seeded(seed + 777), 2, true);
  ctx.strokeStyle = `rgba(${rgbA}, 0.18)`;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Pigment granulation
  const rand = seeded(seed + 999);
  for (let i = 0; i < 38; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r * 0.9;
    ctx.fillStyle = `rgba(${rand() < 0.5 ? rgbA : rgbB}, ${0.1 + rand() * 0.16})`;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.8 + rand() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Greedy word-wrap of `text` into lines (arrays of words) no wider than `maxWidth`, using the ctx's current font. */
function wrapWords(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[][] {
  const words = text.split(/\s+/).filter(Boolean);
  const spaceWidth = ctx.measureText(" ").width;

  const lines: string[][] = [];
  let current: string[] = [];
  let currentWidth = 0;
  for (const word of words) {
    const w = ctx.measureText(word).width;
    const next = current.length === 0 ? w : currentWidth + spaceWidth + w;
    if (current.length > 0 && next > maxWidth) {
      lines.push(current);
      current = [word];
      currentWidth = w;
    } else {
      current.push(word);
      currentWidth = next;
    }
  }
  if (current.length > 0) lines.push(current);
  return lines;
}

/**
 * Word-wraps `text` to `maxWidth` and draws it fully justified (every line except
 * the last stretches edge-to-edge; the last line stays left-aligned).
 * `colors[i]` styles line i; lines beyond the array reuse the last color.
 */
function drawJustifiedParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  colors: string[]
) {
  const lines = wrapWords(ctx, text, maxWidth);

  ctx.textAlign = "left";
  lines.forEach((lineWords, i) => {
    ctx.fillStyle = colors[Math.min(i, colors.length - 1)];
    const lineY = y + i * lineHeight;
    const isLast = i === lines.length - 1;

    if (isLast || lineWords.length === 1) {
      ctx.fillText(lineWords.join(" "), x, lineY);
      return;
    }

    const widths = lineWords.map((w) => ctx.measureText(w).width);
    const totalWordWidth = widths.reduce((a, b) => a + b, 0);
    const gap = (maxWidth - totalWordWidth) / (lineWords.length - 1);

    let cursor = x;
    lineWords.forEach((word, j) => {
      ctx.fillText(word, cursor, lineY);
      cursor += widths[j] + gap;
    });
  });

  return lines.length;
}

function createAnimatedBackBadge(): AnimatedBackBadge | null {
  if (typeof document === "undefined") return null;

  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = 1024;
  baseCanvas.height = 1600;
  const bCtx = baseCanvas.getContext("2d");

  const liveCanvas = document.createElement("canvas");
  liveCanvas.width = 1024;
  liveCanvas.height = 1600;
  const ctx = liveCanvas.getContext("2d");

  if (!bCtx || !ctx) return null;

  // Background: Warm ivory linen gradient
  const gradient = bCtx.createLinearGradient(0, 0, 0, 1600);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(1, "#f7f4ef");
  bCtx.fillStyle = gradient;
  bCtx.fillRect(0, 0, 1024, 1600);

  // Outer border & Terracotta accent frame
  bCtx.strokeStyle = "#e2d9cd";
  bCtx.lineWidth = 14;
  bCtx.strokeRect(24, 24, 976, 1552);

  bCtx.strokeStyle = "rgba(200, 125, 101, 0.35)";
  bCtx.lineWidth = 4;
  bCtx.strokeRect(44, 44, 936, 1512);

  // Top lanyard punch hole slot
  bCtx.fillStyle = "#dfd6c8";
  bCtx.beginPath();
  bCtx.roundRect(380, 60, 264, 48, 24);
  bCtx.fill();
  bCtx.strokeStyle = "#c5bbae";
  bCtx.lineWidth = 4;
  bCtx.stroke();

  // Clean Heading (H-C: "A little about me", no "FLIP SIDE")
  bCtx.textAlign = "center";
  bCtx.fillStyle = "#1d1d1f";
  bCtx.font = "800 76px -apple-system, BlinkMacSystemFont, sans-serif";
  bCtx.fillText(badge.back.heading, 512, 268);

  // 4 Casual, Subject-Dropped Everyday Lines
  const notes = badge.back.notes;

  // Justified text column: from the right of the icons to the divider's right edge
  const textLeft = 222;
  const textRight = 908;
  const lineHeight = 52;
  const fontSize = 36;
  const iconBlock = 116; // watercolor wash diameter around each icon

  bCtx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;

  // Stack the 4 rows compactly just below the heading
  const contentTop = 288; // heading baseline (268) + descender clearance
  const topGap = 100; // heading → first row
  const gap = 60; // between rows
  const lineCounts = notes.map((t) => wrapWords(bCtx, t, textRight - textLeft).length);
  const textHeights = lineCounts.map((n) => (n - 1) * lineHeight + fontSize);
  const rowHeights = textHeights.map((h) => Math.max(iconBlock, h));

  const rowCentersY: number[] = [];
  let cursorY = contentTop + topGap;
  rowHeights.forEach((h) => {
    rowCentersY.push(cursorY + h / 2);
    cursorY += h + gap;
  });

  notes.forEach((text, index) => {
    // First baseline so the text block is vertically centered on its icon (≈0.78em ascent)
    const baseY = rowCentersY[index] - textHeights[index] / 2 + fontSize * 0.78;
    drawJustifiedParagraph(bCtx, text, textLeft, baseY, textRight - textLeft, lineHeight, [
      "#1d1d1f",
      "#5c5248",
    ]);
  });

  // Bottom Divider line (smaller Y = higher on the card)
  const dividerY = 1150;
  bCtx.strokeStyle = "#e2d9cd";
  bCtx.lineWidth = 4;
  bCtx.beginPath();
  bCtx.moveTo(116, dividerY);
  bCtx.lineTo(908, dividerY);
  bCtx.stroke();

  // Closing Quote (Q-A: Mix of work & fun facts)
  bCtx.textAlign = "center";
  bCtx.fillStyle = "#c87d65";
  bCtx.font = "italic 700 38px Georgia, serif";
  badge.back.quoteLines.forEach((line, i) => bCtx.fillText(line, 512, 1250 + i * 56));

  bCtx.fillStyle = "#e2be5a";
  bCtx.font = "700 32px -apple-system, BlinkMacSystemFont, sans-serif";
  bCtx.fillText("✦   ✦   ✦", 512, 1478);

  // Copy full static base once
  ctx.drawImage(baseCanvas, 0, 0);

  const texture = new THREE.CanvasTexture(liveCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const iconCx = 140;
  const patchHalf = 74;

  // Static watercolour blooms behind each icon (baked into the base so patch restores keep them)
  const blooms: [string, string][] = [
    ["246, 214, 140", "214, 150, 120"], // butter + mocha
    ["176, 208, 232", "246, 226, 170"], // sky + sunlight
    ["232, 170, 158", "190, 166, 205"], // blush + lavender
    ["160, 196, 140", "240, 220, 150"], // sage + butter
  ];
  rowCentersY.forEach((cy, i) => {
    paintBloom(bCtx, iconCx, cy, 56, blooms[i][0], blooms[i][1], 101 + i * 17);
  });

  const update = (time: number) => {
    // Restore only the 4 small watercolor icon patches before painting the new frame
    rowCentersY.forEach((cy) => {
      ctx.drawImage(
        baseCanvas,
        iconCx - patchHalf,
        cy - patchHalf,
        patchHalf * 2,
        patchHalf * 2,
        iconCx - patchHalf,
        cy - patchHalf,
        patchHalf * 2,
        patchHalf * 2
      );
    });

    // 1. Iced % latte — swirling milk, bobbing ice, terracotta straw
    {
      const cy = rowCentersY[0];
      ctx.save();
      ctx.translate(iconCx, cy + 4);

      // Straw (behind the glass front)
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(200, 125, 101, 0.85)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(6, -18);
      ctx.lineTo(19, -50);
      ctx.stroke();
      ctx.strokeStyle = "rgba(160, 90, 70, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(8.5, -18);
      ctx.lineTo(21.5, -49);
      ctx.stroke();

      const glass: Pt[] = [[-23, -30], [23, -30], [18, 34], [-18, 34]];
      wcFill(ctx, glass, "250, 244, 232", 11, 0.55, 1.2, 2);

      // Latte body
      wcFill(ctx, [[-21, -10], [21, -10], [17.5, 31], [-17.5, 31]], "176, 118, 76", 12, 0.3, 1.6, 3);

      // Slowly drifting milk + espresso swirls
      const s = Math.sin(time * 1.6) * 2.2;
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(252, 242, 226, 0.8)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-12, -4);
      ctx.bezierCurveTo(8 + s, 4, -12 - s, 14, 8, 25);
      ctx.stroke();
      ctx.strokeStyle = "rgba(110, 66, 40, 0.42)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(10, -3);
      ctx.bezierCurveTo(-8, 7 + s, 12, 15, -6, 27);
      ctx.stroke();

      // Bobbing ice cubes
      const cubes: [number, number, number][] = [
        [-9, -14 + Math.sin(time * 2.4) * 3.2, 0.22],
        [8, -11 + Math.cos(time * 2.2 + 1) * 3, -0.28],
      ];
      cubes.forEach(([x, y, rot], k) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        const cube: Pt[] = [[-7, -7], [7, -7], [7, 7], [-7, 7]];
        wcFill(ctx, cube, "255, 255, 255", 21 + k, 0.6, 1, 2);
        tracePath(ctx, cube, seeded(31 + k), 0.8, true);
        ctx.strokeStyle = "rgba(150, 182, 206, 0.65)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      });

      // Paper-white highlight + condensation beads
      ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-17, -24);
      ctx.lineTo(-13.5, 24);
      ctx.stroke();
      ctx.fillStyle = "rgba(170, 200, 222, 0.6)";
      [[15, 2], [12.5, 13], [14, 22]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(dx, dy, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      inkLine(ctx, glass, 13, true, 2.4);
      inkLine(ctx, [[-26, -30], [26, -30]], 14, false, 2.8);

      // "%" Arabica emblem
      ctx.fillStyle = "rgba(51, 45, 41, 0.82)";
      ctx.font = "800 17px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("%", 0, 25);
      ctx.restore();
    }

    // 2. Travel — paper plane gliding past a sun and cloud, dashed flight trail
    {
      const cy = rowCentersY[1];
      ctx.save();
      ctx.translate(iconCx, cy);

      // Sun
      wcFill(ctx, ellipsePts(24, -24, 11, 11), "243, 196, 96", 31, 0.35, 1.4, 3);

      // Cloud: soft blue-grey underside, then white puffs
      wcFill(ctx, ellipsePts(0, 27, 30, 6), "160, 186, 212", 32, 0.22, 1.5, 2);
      wcFill(ctx, ellipsePts(-18, 20, 15, 11), "255, 255, 255", 33, 0.7, 1.2, 2);
      wcFill(ctx, ellipsePts(1, 15, 18, 14), "255, 255, 255", 34, 0.7, 1.2, 2);
      wcFill(ctx, ellipsePts(19, 21, 13, 10), "255, 255, 255", 35, 0.7, 1.2, 2);
      tracePath(ctx, [[-32, 24], [-20, 31], [0, 32], [22, 31], [31, 24]], seeded(36), 0.8, false);
      ctx.strokeStyle = "rgba(140, 166, 192, 0.5)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const floatY = Math.sin(time * 2.2) * 5;
      const tilt = Math.sin(time * 2.2) * 0.09;

      // Dashed flight trail looping in from the left
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = `rgba(${INK}, 0.4)`;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-50, 14);
      ctx.bezierCurveTo(-44, -26, -30, -8, -24, -6 + floatY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Paper plane
      ctx.translate(4, -10 + floatY);
      ctx.rotate(tilt);
      const body: Pt[] = [[30, -14], [-28, 2], [-6, 11]];
      const fold: Pt[] = [[30, -14], [-6, 11], [4, 23]];
      wcFill(ctx, body, "253, 250, 243", 41, 0.8, 1, 2);
      wcFill(ctx, fold, "226, 162, 142", 42, 0.45, 1, 3);
      inkLine(ctx, body, 43, true, 2.2);
      inkLine(ctx, fold, 44, true, 2.2);
      ctx.restore();
    }

    // 3. Retro drama TV — glowing screen, twitching antennas, drifting rom-com heart
    {
      const cy = rowCentersY[2];
      ctx.save();
      ctx.translate(iconCx, cy + 6);

      const w = Math.sin(time * 2.6) * 2.5;
      inkLine(ctx, [[-4, -22], [-18 - w, -38]], 51, false, 2.4);
      inkLine(ctx, [[4, -22], [18 + w, -37]], 52, false, 2.4);
      ctx.fillStyle = "rgba(200, 125, 101, 0.9)";
      ctx.beginPath();
      ctx.arc(-18 - w, -38, 3, 0, Math.PI * 2);
      ctx.arc(18 + w, -37, 3, 0, Math.PI * 2);
      ctx.fill();

      inkLine(ctx, [[-20, 26], [-25, 34]], 58, false, 2.2);
      inkLine(ctx, [[20, 26], [25, 34]], 59, false, 2.2);

      const cabinet = roundRectPts(-32, -22, 64, 48, 12);
      wcFill(ctx, cabinet, "200, 125, 101", 53, 0.42, 1.6, 3);

      const glow = 0.5 + Math.sin(time * 3.4) * 0.5; // 0..1
      const screen = roundRectPts(-24, -14, 38, 32, 7);
      wcFill(ctx, screen, "251, 240, 205", 55, 0.42 + glow * 0.2, 1.1, 3);
      const halo = ctx.createRadialGradient(-5, 2, 2, -5, 2, 22);
      halo.addColorStop(0, `rgba(255, 248, 220, ${0.35 + glow * 0.35})`);
      halo.addColorStop(1, "rgba(255, 248, 220, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(-5, 2, 22, 0, Math.PI * 2);
      ctx.fill();
      inkLine(ctx, screen, 56, true, 2);

      wcFill(ctx, [[-10, -6], [4, 2], [-10, 10]], "200, 125, 101", 57, 0.7, 0.8, 2);

      wcFill(ctx, ellipsePts(22, -5, 3.8, 3.8, 10), "251, 240, 205", 60, 0.8, 0.5, 2);
      wcFill(ctx, ellipsePts(22, 8, 3.8, 3.8, 10), "251, 240, 205", 61, 0.8, 0.5, 2);

      inkLine(ctx, cabinet, 54, true, 2.5);

      // Little heart floating up and fading
      const phase = (time * 0.45) % 1;
      const hAlpha = Math.sin(phase * Math.PI);
      ctx.save();
      ctx.translate(30, -28 - phase * 14);
      ctx.scale(1.4, 1.4);
      ctx.fillStyle = `rgba(224, 120, 120, ${hAlpha * 0.75})`;
      ctx.beginPath();
      ctx.moveTo(0, 3);
      ctx.bezierCurveTo(-6, -2, -3, -7, 0, -4);
      ctx.bezierCurveTo(3, -7, 6, -2, 0, 3);
      ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    // 4. Table tennis — tapping paddle and bouncing ball with a breathing shadow
    {
      const cy = rowCentersY[3];
      const bounce = Math.abs(Math.sin(time * 3.4)) * 16;

      // Ball shadow on the "table"
      ctx.save();
      ctx.translate(iconCx + 24, cy + 32);
      const shrink = 1 - bounce / 40;
      ctx.scale(1, 0.3);
      const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 11 * shrink);
      shadow.addColorStop(0, `rgba(${INK}, ${0.16 + shrink * 0.1})`);
      shadow.addColorStop(1, `rgba(${INK}, 0)`);
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.arc(0, 0, 11 * shrink, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(iconCx - 6, cy + 4);
      ctx.rotate(-0.38 + Math.sin(time * 3.4) * 0.08);

      const handle = roundRectPts(-5, 16, 10, 24, 3);
      wcFill(ctx, handle, "207, 162, 120", 61, 0.55, 0.9, 2);
      inkLine(ctx, [[0, 20], [0, 36]], 66, false, 1.1);
      inkLine(ctx, handle, 62, true, 2.2);

      const face = ellipsePts(0, -4, 22, 24);
      wcFill(ctx, face, "214, 88, 73", 63, 0.42, 1.8, 3);
      wcFill(ctx, ellipsePts(-4, -8, 12, 13, 16), "170, 52, 44", 64, 0.18, 1.6, 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, -4, 16, Math.PI * 1.1, Math.PI * 1.45);
      ctx.stroke();
      inkLine(ctx, face, 65, true, 2.4);
      ctx.restore();

      ctx.save();
      ctx.translate(iconCx + 24, cy - 12 - bounce);
      const ball = ellipsePts(0, 0, 8.5, 8.5, 14);
      wcFill(ctx, ball, "255, 255, 255", 67, 0.9, 0.7, 2);
      wcFill(ctx, ellipsePts(2.2, 2.2, 5.5, 5.5, 12), "176, 188, 200", 68, 0.25, 0.6, 2);
      inkLine(ctx, ball, 69, true, 1.8);
      ctx.restore();
    }

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update };
}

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
function FlipTrickleBackdrop({ flipTrigger }: { flipTrigger: number }) {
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

function CardMesh({ onFlip, onReady }: { onFlip: () => void; onReady: () => void }) {
  const meshRef = useRef<THREE.Group>(null);
  const reducedMotion = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Textures
  const [frontTexture, setFrontTexture] = useState<THREE.CanvasTexture | null>(null);
  const [backTexture, setBackTexture] = useState<THREE.CanvasTexture | null>(null);
  const backControllerRef = useRef<AnimatedBackBadge | null>(null);

  useEffect(() => {
    // Wait one frame after the photo is drawn so the texture upload has been rendered before fading in
    // The textures are drawn on a canvas, which only exists in the browser
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFrontTexture(createLightBadgeTexture(false, () => requestAnimationFrame(onReady)));
    const backBadge = createAnimatedBackBadge();
    if (backBadge) {
      backControllerRef.current = backBadge;
      setBackTexture(backBadge.texture);
    }
    // Textures are built once, on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ensure dragging always releases cleanly even if pointer is released outside the card
  // (or the browser cancels it, e.g. when a touch turns into a page scroll)
  useEffect(() => {
    const handleWindowPointerUp = () => setDragActive(false);
    window.addEventListener("pointerup", handleWindowPointerUp);
    window.addEventListener("pointercancel", handleWindowPointerUp);
    return () => {
      window.removeEventListener("pointerup", handleWindowPointerUp);
      window.removeEventListener("pointercancel", handleWindowPointerUp);
    };
  }, []);

  // Touch has no hover: a tap toggles the flip and it stays put. Swipes are left to the
  // browser so the page still scrolls when a finger starts on the badge.
  const tapStart = useRef<{ x: number; y: number; t: number } | null>(null);
  const isTouch = (e: any) => e.pointerType !== "mouse";

  // Smooth pendulum & drag sway
  const targetRotation = useRef({ x: 0, y: 0, z: 0 });
  const targetPosition = useRef({ x: 0, y: -0.22, z: 0 });

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Flip rotation target (PI on hover, 0 otherwise)
    const flipAngle = flipped ? Math.PI : 0;

    // Always smoothly animate the Y-flip (even if slightly dragged)
    meshRef.current.rotation.y = THREE.MathUtils.damp(
      meshRef.current.rotation.y,
      flipAngle,
      7,
      delta
    );

    // Subtly pull back on Z mid-flip so the rotating corners stay completely inside the frame
    meshRef.current.position.z =
      -0.4 * Math.abs(Math.sin(meshRef.current.rotation.y));

    // Gently animate the 4 watercolor spot-illustrations whenever the back side is visible
    if (backControllerRef.current && Math.abs(meshRef.current.rotation.y) > 0.3) {
      backControllerRef.current.update(state.clock.getElapsedTime());
    }

    if (!dragActive) {
      const time = state.clock.getElapsedTime();
      // gentle pendulum sway
      const swayX = reducedMotion ? 0 : Math.sin(time * 1.5) * 0.04;
      const swayZ = reducedMotion ? 0 : Math.cos(time * 1.2) * 0.03;

      meshRef.current.rotation.x = THREE.MathUtils.damp(
        meshRef.current.rotation.x,
        targetRotation.current.x + swayX,
        4,
        delta
      );
      meshRef.current.rotation.z = THREE.MathUtils.damp(
        meshRef.current.rotation.z,
        targetRotation.current.z + swayZ,
        4,
        delta
      );

      meshRef.current.position.x = THREE.MathUtils.damp(
        meshRef.current.position.x,
        targetPosition.current.x,
        4,
        delta
      );
      meshRef.current.position.y = THREE.MathUtils.damp(
        meshRef.current.position.y,
        targetPosition.current.y,
        4,
        delta
      );
    }
  });

  // Handle pointer drag on static hit plane
  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    if (isTouch(e)) {
      tapStart.current = { x: e.clientX, y: e.clientY, t: performance.now() };
      return;
    }
    setDragActive(true);
  };

  const handlePointerMove = (e: any) => {
    if (isTouch(e) || !dragActive || !meshRef.current) return;
    const { x, y } = e.point;
    meshRef.current.position.x = x * 0.8;
    meshRef.current.position.y = y * 0.8;
    meshRef.current.rotation.z = -x * 0.4;
    meshRef.current.rotation.x = y * 0.2;
  };

  const handlePointerUp = (e: any) => {
    setDragActive(false);
    if (!isTouch(e) || !tapStart.current) return;
    const { x, y, t } = tapStart.current;
    tapStart.current = null;
    const isTap =
      Math.hypot(e.clientX - x, e.clientY - y) < 12 && performance.now() - t < 500;
    if (isTap) {
      setFlipped((f) => !f);
      onFlip();
    }
  };

  return (
    <>
      {/* Static invisible hit plane: never rotates or shrinks edge-on, eliminating hover-flip flicker */}
      <mesh
        position={[0, -0.22, 0.25]}
        onPointerEnter={(e) => {
          if (isTouch(e)) return;
          setFlipped(true);
          onFlip();
        }}
        onPointerLeave={(e) => {
          setDragActive(false);
          if (isTouch(e)) return;
          setFlipped(false);
          onFlip();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <planeGeometry args={[2.06, 3.06]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <group ref={meshRef} position={[0, -0.22, 0]}>
        {/* Lanyard Cord / Ribbon: Extends cleanly to the very top edge (y=0) of the page */}
        <mesh position={[0, 4.15, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 5.0, 16]} />
          <meshStandardMaterial color="#c5bcae" roughness={0.6} />
        </mesh>

        {/* Silver Metallic Clip / Clasp at the top edge of the card */}
        <mesh position={[0, 1.67, 0]}>
          <torusGeometry args={[0.08, 0.02, 16, 32]} />
          <meshStandardMaterial metalness={0.95} roughness={0.12} color="#f2eee9" />
        </mesh>
        <mesh position={[0, 1.55, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.14, 16]} />
          <meshStandardMaterial metalness={0.95} roughness={0.12} color="#f2eee9" />
        </mesh>

        {/* Main Light Theme Badge Card */}
        <group position={[0, 0, 0]}>
          {/* Card Body in Warm Ivory */}
          <RoundedBox args={[1.92, 2.96, 0.04]} radius={0.1} smoothness={4}>
            <meshStandardMaterial
              color="#fdfbf7"
              roughness={0.25}
              metalness={0.1}
            />
          </RoundedBox>

          {/* Front Face Texture */}
          {frontTexture && (
            <mesh position={[0, 0, 0.022]}>
              <planeGeometry args={[1.84, 2.88]} />
              <meshBasicMaterial map={frontTexture} />
            </mesh>
          )}

          {/* Back Face Texture (rotated 180 degrees) */}
          {backTexture && (
            <mesh position={[0, 0, -0.022]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.84, 2.88]} />
              <meshBasicMaterial map={backTexture} />
            </mesh>
          )}
        </group>
      </group>
    </>
  );
}

export default function LanyardCard() {
  const [flipTrigger, setFlipTrigger] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  // Render the WebGL scene every frame only while the badge is on-screen and the tab is visible;
  // otherwise stop drawing entirely (it was rendering at 60fps even when scrolled far away).
  const onScreen = useOnScreen(wrapRef);
  // Hidden until the badge (with photo) has rendered, then faded in. The timeout is a safety net
  // so a slow or failed photo never leaves the hero empty.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 2500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      ref={wrapRef}
      data-bunny-perch="lanyard"
      className="relative w-full h-[460px] sm:h-[520px] lg:h-[min(calc(100vh-136px),625px)] flex items-start justify-center select-none cursor-grab active:cursor-grabbing"
    >
      {/* Trickles down from the top edge of the webpage around & strictly BEHIND the lanyard */}
      <FlipTrickleBackdrop flipTrigger={flipTrigger} />

      <div
        className={`relative z-10 w-full h-full transition-[opacity,transform] duration-700 ease-out ${
          ready ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3"
        }`}
      >
        <Canvas
          frameloop={onScreen ? "always" : "never"}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
          camera={{ position: [0, 0, 5.45], fov: 42 }}
          style={{ background: "transparent" }}
          className="w-full h-full"
        >
          <ambientLight intensity={2.2} />
          <directionalLight position={[5, 8, 5]} intensity={2.6} color="#fffcf7" />
          <directionalLight position={[-5, -4, -3]} intensity={1.2} color="#e5ded3" />
          <pointLight position={[0, 2, 3]} intensity={1.6} />
          <CardMesh onFlip={() => setFlipTrigger((c) => c + 1)} onReady={() => setReady(true)} />
        </Canvas>
      </div>
    </div>
  );
}
