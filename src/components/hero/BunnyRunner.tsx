"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { createVisibleLoop } from "@/lib/visibleLoop";
import { bunnyKeyAction } from "@/lib/bunnyKeys";
import {
  drawSprite,
  MINI_BUNNY_HOP_1 as BUNNY_HOP_1,
  MINI_BUNNY_HOP_2 as BUNNY_HOP_2,
  MINI_BUNNY_SIT as BUNNY_SIT,
} from "@/lib/bunnySprite";

// Cozy Storybook Palette (harmonious with Warm Ecru & Terracotta)
const PALETTE: Record<string, string> = {
  "1": "#332d29", // warm espresso outline & eyes
  w: "#ffffff", // soft cream-white bunny fur / wings
  s: "#ebe3d7", // subtle warm fur shadow
  p: "#e8a28e", // rosy inner ear / blush cheek / blossom
  n: "#d4745c", // cute pink-terracotta button nose
  c: "#d6493e", // thick cozy red scarf
  t: "#b5352b", // deeper red scarf fold & tail shade
  r: "#d6493e", // cute storybook red mushroom cap
  q: "#b5352b", // warm shaded red mushroom rim
  m: "#a35966", // dusty plum-berry mushroom cap
  v: "#80404c", // deeper plum mushroom rim
  a: "#e2a948", // honey-gold mushroom cap
  f: "#c2862d", // deeper honey mushroom rim
  e: "#e89a78", // soft peach-apricot puffball cap
  j: "#c77858", // deeper peach mushroom rim
  l: "#6e9a87", // soft sage-teal fairy mushroom cap
  z: "#517a69", // deeper sage-teal rim
  o: "#db6f3d", // crunchy carrot orange
  h: "#f2a072", // carrot highlight
  g: "#658f52", // sage carrot leaves / garden bush
  d: "#4c703d", // darker sage bush shadow
  b: "#9e7758", // cozy wooden fence
  y: "#e8b94d", // honey bee gold
  k: "#e2d9cd", // soft cloud sand
};

// --- MOCHI SCARF BUNNY SPRITES (Plush longer ears + round head + neat cozy scarf) ---
const BUNNY_BLINK = BUNNY_SIT.map((row, i) => {
  if (i === 11) return ".....1wwwwwwwwwwww1...";
  if (i === 12) return ".....1wwwwww11wwww1...";
  return row;
});

const BUNNY_LOAF = [
  "...111111111............",
  "..1wwwpppwww11111.......",
  "...1wwwwwwww1wwww11.....",
  "....1111111wwwwwwww1....",
  ".........1wwwwww1w1w1...",
  "....11111ct1wwww111w1...",
  "...1ccttcct1wwwppwwn1...",
  "....111wcctwwwwwwwww1...",
  "....1111swwwwwwwwwww1...",
  ".......1111111111111....",
];

const BUNNY_BONK = BUNNY_SIT.map((row, i) => {
  if (i === 11) return ".....1wwwwww1w1www1...";
  if (i === 12) return ".....1wwwwwww1wwww1...";
  if (i === 13) return ".....1wwwwpppwwwwn1...";
  return row;
});

// --- COLLECTIBLE CARROT ---
const CARROT_SPRITE = [
  "...g..g...",
  "..gg.ggg..",
  "...gggg...",
  "..111111..",
  ".1ooohho1.",
  ".1oooooo1.",
  "..1ooho1..",
  "..1oooo1..",
  "...1oo1...",
  "...1oo1...",
  "....11....",
];

// --- GARDEN OBSTACLES (Classic Red Polka-Dot Toadstool + Fence, Bush, Bee) ---
const MUSHROOM_SPRITE = [
  ".....111111.....",
  "...11rrrrrr11...",
  "..1rrwwrrrrrr1..",
  ".1rrrwwrrrwwrr1.",
  ".1rrrrrrrrwwrr1.",
  ".1rwwrrrrrrrrr1.",
  ".1qwwrrrrrrrrq1.",
  "..1qqqqqqqqqq1..",
  "...1111111111...",
  "....1ssssss1....",
  "....1wwwwww1....",
  ".....1wwww1.....",
  "......1111......",
];

const FENCE_SPRITE = [
  "..11....11....11.",
  ".1bb1..1bb1..1bb1",
  ".1bb1111bb1111bb1",
  ".1bbbbbbbbbbbbbb1",
  ".1bb1111bb1111bb1",
  ".1bb1..1bb1..1bb1",
  ".1bb1..1bb1..1bb1",
  ".1bb1111bb1111bb1",
  ".1bbbbbbbbbbbbbb1",
  ".1bb1111bb1111bb1",
  ".1bb1..1bb1..1bb1",
  ".1111..1111..1111",
];

const BUSH_SPRITE = [
  ".....111111.......",
  "...11gggggg11.....",
  "..1ggggwwgggg11...",
  ".1gggggppgggggg1..",
  "1ggggggggggggggg1.",
  "1gggppggggggwwgg1.",
  "1ggggggggggggggg1.",
  "1ggddddggggddddg1.",
  ".111111111111111..",
];

const BEE_1 = [
  "....11..11....",
  "...1ww11ww1...",
  "....111111....",
  "..11yy11yy11..",
  ".11yyy11yy1y1.",
  "..11yy11yy11..",
  "....111111....",
];

const BEE_2 = [
  "..............",
  "....11..11....",
  "...1ww11ww1...",
  "..11yy11yy11..",
  ".11yyy11yy1y1.",
  "..11yy11yy11..",
  "....111111....",
];

const CLOUD_SPRITE = [
  "......kkkkk.........",
  "....kkkkkkkkk.......",
  "..kkkkkkkkkkkkkk....",
  ".kkkkkkkkkkkkkkkkk..",
  "kkkkkkkkkkkkkkkkkkkk",
];

type GameStatus = "idle" | "playing" | "gameover";

interface Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  type: "mushroom" | "fence" | "bush" | "bee";
}

interface CarrotItem {
  x: number;
  y: number;
  width: number;
  height: number;
  bobOffset: number;
  collected: boolean;
}

interface PopParticle {
  x: number;
  y: number;
  vy: number;
  life: number;
  text?: string;
  color: string;
}

interface Cloud {
  x: number;
  y: number;
  speed: number;
  scale: number;
}

interface GrassTuft {
  x: number;
  height: number;
  hasFlower: boolean;
}

const PIXEL = 2.4;
/** Game sprites: crisp, snapped 2.4px pixels using the runner's full palette (bunny + obstacles) */
const RUNNER_PX = { px: PIXEL, palette: PALETTE, snap: true };
const CANVAS_HEIGHT = 160;
const GROUND_Y = 140;
const GRAVITY = 2400;
const JUMP_VELOCITY = -595;
const FAST_FALL_GRAVITY = 4600;

export default function BunnyRunner() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [status, setStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [carrots, setCarrots] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const gameRef = useRef({
    status: "idle" as GameStatus,
    width: 1000,
    bunnyX: 80,
    bunnyY: 0, // offset above ground (<= 0)
    bunnyVy: 0,
    isDucking: false,
    isHovered: false,
    hoverPopTimer: 0,
    speed: 355,
    distance: 0,
    bonusPoints: 0,
    score: 0,
    carrots: 0,
    highScore: 0,
    animTimer: 0,
    blinkTimer: 0,
    nextObstacleIn: 380,
    nextCarrotIn: 210,
    gameOverAt: 0,
    obstacles: [] as Obstacle[],
    carrotItems: [] as CarrotItem[],
    particles: [] as PopParticle[],
    clouds: [] as Cloud[],
    tufts: [] as GrassTuft[],
  });

  // Gentle retro Web Audio chime
  const playTone = useCallback(
    (freq: number, duration: number, type: OscillatorType = "triangle", volume = 0.045) => {
      try {
        if (typeof window === "undefined") return;
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          ctx.resume();
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(volume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        // Ignore audio failures
      }
    },
    []
  );

  const resetAndStart = useCallback(() => {
    const g = gameRef.current;
    g.status = "playing";
    g.bunnyY = 0;
    g.bunnyVy = JUMP_VELOCITY;
    g.isDucking = false;
    g.speed = 355;
    g.distance = 0;
    g.bonusPoints = 0;
    g.score = 0;
    g.carrots = 0;
    g.obstacles = [];
    g.carrotItems = [];
    g.particles = [];
    g.nextObstacleIn = Math.max(420, g.width * 0.5);
    g.nextCarrotIn = 220;
    setStatus("playing");
    setScore(0);
    setCarrots(0);
    playTone(540, 0.09, "triangle", 0.045);
  }, [playTone]);

  const triggerHop = useCallback(() => {
    const g = gameRef.current;
    if (g.status === "idle") {
      resetAndStart();
      return;
    }
    if (g.status === "gameover") {
      if (performance.now() - g.gameOverAt > 260) {
        resetAndStart();
      }
      return;
    }
    if (g.bunnyY >= -1) {
      g.bunnyVy = JUMP_VELOCITY;
      g.bunnyY = -1;
      playTone(540, 0.09, "triangle", 0.045);
    }
  }, [resetAndStart, playTone]);

  // Hover wake-up reaction: bunny perks up with an eager little bounce + sparkle over the carrot
  const handleMouseEnter = useCallback(() => {
    const g = gameRef.current;
    g.isHovered = true;
    if (g.status === "idle" && g.hoverPopTimer <= 0) {
      g.hoverPopTimer = 0.45;
      const previewCarrotX = Math.min(g.width - 100, g.bunnyX + 180);
      const cH = CARROT_SPRITE.length * PIXEL;
      for (let k = 0; k < 3; k++) {
        g.particles.push({
          x: previewCarrotX + 8 + (k - 1) * 9,
          y: GROUND_Y - cH - 14,
          vy: -24 - Math.random() * 18,
          life: 0.45,
          color: k === 1 ? "#c87d65" : "#db6f3d",
        });
      }
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    gameRef.current.isHovered = false;
  }, []);

  // Load persisted high score
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ysk_bunny_hi");
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!Number.isNaN(parsed) && parsed > 0) {
          gameRef.current.highScore = parsed;
          // localStorage only exists in the browser, so the saved score is read after mount
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setHighScore(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Keyboard controls (never blocks focused controls, or scrolling once the game is out of view)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const g = gameRef.current;
      const rect = containerRef.current?.getBoundingClientRect();
      const action = bunnyKeyAction(e.code, {
        onControl: Boolean(target?.closest?.("a, button, input, textarea, select")),
        playing: g.status === "playing",
        nearTop: window.scrollY < 80,
        onScreen: Boolean(rect && rect.bottom > 0 && rect.top < window.innerHeight),
      });
      if (!action) return;

      e.preventDefault();
      if (action === "hop") triggerHop();
      else g.isDucking = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowDown") {
        gameRef.current.isDucking = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [triggerHop]);

  // Main Canvas Resize + Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const initScenery = (w: number) => {
      const g = gameRef.current;
      g.width = w;
      const contentMargin = Math.max(24, (w - 1280) / 2 + 24);
      // Offset bunny right so the ▶ SPACE pill sits cleanly to its left, flush with the hero text edge
      g.bunnyX = contentMargin + 94;

      if (g.clouds.length === 0) {
        g.clouds = [
          { x: w * 0.24, y: 20, speed: 16, scale: 1.8 },
          { x: w * 0.56, y: 30, speed: 12, scale: 1.5 },
          { x: w * 0.84, y: 16, speed: 20, scale: 1.9 },
        ];
      }
      if (g.tufts.length === 0) {
        const count = Math.ceil(w / 56);
        g.tufts = Array.from({ length: count }, (_, i) => ({
          x: i * 56 + Math.random() * 34,
          height: 3 + Math.floor(Math.random() * 4),
          hasFlower: Math.random() > 0.72,
        }));
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.floor(CANVAS_HEIGHT * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${CANVAS_HEIGHT}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initScenery(rect.width);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);


    const spawnObstacle = () => {
      const g = gameRef.current;
      const canSpawnBee = g.score >= 180;
      const roll = Math.random();

      let type: Obstacle["type"] = "mushroom";
      let sprite = MUSHROOM_SPRITE;
      let y = GROUND_Y - MUSHROOM_SPRITE.length * PIXEL;

      if (canSpawnBee && roll > 0.85) {
        type = "bee";
        sprite = BEE_1;
        const altitude = Math.random() > 0.5 ? 36 : 56;
        y = GROUND_Y - altitude;
      } else if (roll > 0.74) {
        type = "fence";
        sprite = FENCE_SPRITE;
        y = GROUND_Y - FENCE_SPRITE.length * PIXEL;
      } else if (roll > 0.64) {
        type = "bush";
        sprite = BUSH_SPRITE;
        y = GROUND_Y - BUSH_SPRITE.length * PIXEL;
      }

      const obsX = g.width + 30;
      const obsW = sprite[0].length * PIXEL;
      const obsH = sprite.length * PIXEL;

      g.obstacles.push({
        x: obsX,
        y,
        width: obsW,
        height: obsH,
        type,
      });

      // Place a tempting carrot floating nicely over the jump arc of a ground obstacle
      if (type !== "bee" && Math.random() > 0.45) {
        const cW = CARROT_SPRITE[0].length * PIXEL;
        const cH = CARROT_SPRITE.length * PIXEL;
        g.carrotItems.push({
          x: obsX + (obsW - cW) / 2,
          y: GROUND_Y - obsH - cH - 16,
          width: cW,
          height: cH,
          bobOffset: Math.random() * Math.PI * 2,
          collected: false,
        });
      }

      const minGap = Math.max(270, g.speed * 0.72);
      const maxGap = Math.max(480, g.speed * 1.25);
      g.nextObstacleIn = minGap + Math.random() * (maxGap - minGap);
    };

    const spawnFreeCarrot = () => {
      const g = gameRef.current;
      const cW = CARROT_SPRITE[0].length * PIXEL;
      const cH = CARROT_SPRITE.length * PIXEL;
      const spawnX = g.width + 30;

      const tooClose = g.obstacles.some((o) => Math.abs(o.x - spawnX) < 90);
      if (!tooClose) {
        const high = Math.random() > 0.5;
        g.carrotItems.push({
          x: spawnX,
          y: high ? GROUND_Y - cH - 40 : GROUND_Y - cH - 6,
          width: cW,
          height: cH,
          bobOffset: Math.random() * Math.PI * 2,
          collected: false,
        });
      }

      g.nextCarrotIn = 260 + Math.random() * 280;
    };

    // dt is supplied (and clamped to 0.05s) by the visible loop
    const tick = (dt: number) => {

      const g = gameRef.current;
      g.animTimer += dt;
      g.blinkTimer += dt;
      if (g.hoverPopTimer > 0) {
        g.hoverPopTimer = Math.max(0, g.hoverPopTimer - dt);
      }

      // Drift fluffy clouds gently
      const cloudMult = g.status === "playing" ? 2.1 : 0.65;
      for (const c of g.clouds) {
        c.x -= c.speed * cloudMult * dt;
        if (c.x < -80) {
          c.x = g.width + 40 + Math.random() * 120;
          c.y = 14 + Math.random() * 22;
        }
      }

      // Update floating pop particles (carrot munch sparkles & "+25")
      for (let i = g.particles.length - 1; i >= 0; i--) {
        const pt = g.particles[i];
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) {
          g.particles.splice(i, 1);
        }
      }

      if (g.status === "playing") {
        g.speed = Math.min(680, g.speed + dt * 9.5);
        const dx = g.speed * dt;
        g.distance += dx;

        const nextScore = Math.floor(g.distance / 32) + g.bonusPoints;
        if (nextScore !== g.score) {
          g.score = nextScore;
          setScore(nextScore);
        }

        // Scroll grass tufts
        for (const t of g.tufts) {
          t.x -= dx;
          if (t.x < -16) {
            t.x = g.width + Math.random() * 45;
            t.height = 3 + Math.floor(Math.random() * 4);
            t.hasFlower = Math.random() > 0.72;
          }
        }

        // Hop physics
        if (g.bunnyY < 0 || g.bunnyVy < 0) {
          const grav = g.isDucking ? FAST_FALL_GRAVITY : GRAVITY;
          g.bunnyVy += grav * dt;
          g.bunnyY += g.bunnyVy * dt;
          if (g.bunnyY >= 0) {
            g.bunnyY = 0;
            g.bunnyVy = 0;
          }
        }

        // Spawn obstacles & standalone carrots
        g.nextObstacleIn -= dx;
        if (g.nextObstacleIn <= 0) {
          spawnObstacle();
        }

        g.nextCarrotIn -= dx;
        if (g.nextCarrotIn <= 0) {
          spawnFreeCarrot();
        }

        for (let i = g.obstacles.length - 1; i >= 0; i--) {
          g.obstacles[i].x -= dx;
          if (g.obstacles[i].x + g.obstacles[i].width < -40) {
            g.obstacles.splice(i, 1);
          }
        }

        for (let i = g.carrotItems.length - 1; i >= 0; i--) {
          g.carrotItems[i].x -= dx;
          if (g.carrotItems[i].collected || g.carrotItems[i].x + g.carrotItems[i].width < -40) {
            g.carrotItems.splice(i, 1);
          }
        }

        // Bunny hitbox
        const isGroundedDuck = g.isDucking && g.bunnyY >= -2;
        const activeSprite = isGroundedDuck ? BUNNY_LOAF : BUNNY_HOP_1;
        const bunnyW = activeSprite[0].length * PIXEL;
        const bunnyH = activeSprite.length * PIXEL;
        const bunnyTop = GROUND_Y - bunnyH + g.bunnyY;

        // Generous carrot pickup hitbox
        for (const item of g.carrotItems) {
          if (item.collected) continue;
          const bobY = item.y + Math.sin(g.animTimer * 5 + item.bobOffset) * 3;
          if (
            g.bunnyX + bunnyW - 4 > item.x &&
            g.bunnyX + 4 < item.x + item.width &&
            bunnyTop + bunnyH > bobY &&
            bunnyTop < bobY + item.height
          ) {
            item.collected = true;
            g.carrots += 1;
            g.bonusPoints += 25;
            g.score = Math.floor(g.distance / 32) + g.bonusPoints;
            setCarrots(g.carrots);
            setScore(g.score);

            playTone(720, 0.06, "triangle", 0.045);
            setTimeout(() => playTone(980, 0.1, "triangle", 0.045), 55);

            g.particles.push({
              x: item.x + item.width / 2,
              y: bobY,
              vy: -42,
              life: 0.65,
              text: "+25",
              color: "#c87d65",
            });
            for (let k = 0; k < 4; k++) {
              g.particles.push({
                x: item.x + 6 + (k - 1.5) * 6,
                y: bobY + 8,
                vy: -30 - Math.random() * 35,
                life: 0.4,
                color: k % 2 === 0 ? "#db6f3d" : "#658f52",
              });
            }
          }
        }

        // Forgiving obstacle collision hitbox (excludes trailing scarf tail on left)
        const bLeft = g.bunnyX + 16;
        const bRight = g.bunnyX + bunnyW - 10;
        const bTop = bunnyTop + 10;
        const bBottom = bunnyTop + bunnyH - 4;

        for (const obs of g.obstacles) {
          const oLeft = obs.x + 6;
          const oRight = obs.x + obs.width - 6;
          const oTop = obs.y + 6;
          const oBottom = obs.y + obs.height - 4;

          if (bRight > oLeft && bLeft < oRight && bBottom > oTop && bTop < oBottom) {
            g.status = "gameover";
            g.gameOverAt = performance.now();
            setStatus("gameover");
            playTone(210, 0.15, "triangle", 0.05);

            if (g.score > g.highScore) {
              g.highScore = g.score;
              setHighScore(g.score);
              try {
                localStorage.setItem("ysk_bunny_hi", String(g.score));
              } catch {
                // Ignore storage errors
              }
            }
            break;
          }
        }
      }

      // --- RENDER ---
      ctx.clearRect(0, 0, g.width, CANVAS_HEIGHT);

      // 1. Fluffy clouds
      for (const c of g.clouds) {
        drawSprite(ctx, CLOUD_SPRITE, c.x, c.y, { px: c.scale, palette: PALETTE, snap: true });
      }

      // 2. Cozy meadow horizon line
      ctx.fillStyle = "#cfc5b6";
      ctx.fillRect(0, GROUND_Y, g.width, 1.5);

      // Little grass tufts & wildflowers along the ground
      for (const t of g.tufts) {
        const tx = Math.round(t.x);
        ctx.fillStyle = "#b9c4ab";
        ctx.fillRect(tx, GROUND_Y - t.height, 2, t.height);
        ctx.fillRect(tx + 4, GROUND_Y - Math.max(2, t.height - 1), 2, Math.max(2, t.height - 1));
        if (t.hasFlower) {
          ctx.fillStyle = "#d99b86";
          ctx.fillRect(tx + 2, GROUND_Y - t.height - 2, 2.5, 2.5);
        }
      }

      // 3. Playful Non-Verbal Idle Tease (dotted jump-arc + bobbing carrot + mushroom)
      let idleBounceY = 0;
      let idleIsHopping = false;
      if (g.status === "idle") {
        // Periodic excited mini-hop every ~2.6s (or immediately on hover!)
        if (g.hoverPopTimer > 0) {
          const p = 1 - g.hoverPopTimer / 0.45;
          idleBounceY = -Math.sin(p * Math.PI) * 16;
          idleIsHopping = true;
        } else {
          const teaseCycle = g.animTimer % 2.8;
          if (teaseCycle > 2.35) {
            const p = (teaseCycle - 2.35) / 0.45;
            idleBounceY = -Math.sin(p * Math.PI) * 11;
            idleIsHopping = true;
          }
        }

        const cH = CARROT_SPRITE.length * PIXEL;
        const previewCarrotX = Math.min(g.width - 100, g.bunnyX + 180);
        const bob = Math.sin(g.animTimer * 3.8) * 3.5;

        if (previewCarrotX > g.bunnyX + 80) {
          // Subtle dotted jump-arc curving gracefully from the bunny toward the carrot
          ctx.save();
          ctx.strokeStyle = g.isHovered ? "rgba(200, 125, 101, 0.55)" : "rgba(180, 165, 148, 0.42)";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 5]);
          ctx.beginPath();
          ctx.moveTo(g.bunnyX + 50, GROUND_Y - 26);
          ctx.quadraticCurveTo(
            (g.bunnyX + 50 + previewCarrotX) / 2,
            GROUND_Y - 72,
            previewCarrotX - 4,
            GROUND_Y - cH - 4
          );
          ctx.stroke();
          ctx.restore();

          drawSprite(ctx, CARROT_SPRITE, previewCarrotX, GROUND_Y - cH - 8 + bob, RUNNER_PX);
        }

        const previewMushroomX = Math.min(g.width - 80, g.bunnyX + 330);
        if (previewMushroomX > previewCarrotX + 85) {
          drawSprite(
            ctx,
            MUSHROOM_SPRITE,
            previewMushroomX,
            GROUND_Y - MUSHROOM_SPRITE.length * PIXEL,
            RUNNER_PX
          );
        }
      }

      // 4. Collectible Carrots
      for (const item of g.carrotItems) {
        if (item.collected) continue;
        const bobY = item.y + Math.sin(g.animTimer * 5 + item.bobOffset) * 3;
        drawSprite(ctx, CARROT_SPRITE, item.x, bobY, RUNNER_PX);
      }

      // 5. Garden Obstacles
      const beeFrame = Math.floor(g.animTimer * 9) % 2 === 0;
      for (const obs of g.obstacles) {
        let sprite: string[];
        if (obs.type === "fence") sprite = FENCE_SPRITE;
        else if (obs.type === "bush") sprite = BUSH_SPRITE;
        else if (obs.type === "bee") sprite = beeFrame ? BEE_1 : BEE_2;
        else sprite = MUSHROOM_SPRITE;
        drawSprite(ctx, sprite, obs.x, obs.y, RUNNER_PX);
      }

      // 6. Mochi Scarf Bunny Character
      let bunnySprite = BUNNY_SIT;
      let yOffset = g.bunnyY;

      if (g.status === "gameover") {
        bunnySprite = BUNNY_BONK;
      } else if (g.status === "idle") {
        yOffset = idleBounceY;
        if (idleIsHopping) {
          bunnySprite = BUNNY_HOP_1;
        } else {
          const blinkCycle = g.blinkTimer % 3.2;
          bunnySprite = blinkCycle > 3.02 ? BUNNY_BLINK : BUNNY_SIT;
        }
      } else if (g.bunnyY < -2) {
        bunnySprite = BUNNY_HOP_1;
      } else if (g.isDucking) {
        bunnySprite = BUNNY_LOAF;
      } else {
        bunnySprite = Math.floor(g.animTimer * 10) % 2 === 0 ? BUNNY_HOP_1 : BUNNY_HOP_2;
      }

      const bunnyHeight = bunnySprite.length * PIXEL;
      const bunnyTopY = GROUND_Y - bunnyHeight + yOffset;
      drawSprite(ctx, bunnySprite, g.bunnyX, bunnyTopY, RUNNER_PX);

      // Cute dizzy golden stars orbiting gently above the bunny's ears on Game Over
      if (g.status === "gameover") {
        const starCx = g.bunnyX + (bunnySprite[0].length * PIXEL) / 2;
        const starCy = bunnyTopY + 3;
        for (let k = 0; k < 3; k++) {
          const angle = g.animTimer * 3.4 + (k * Math.PI * 2) / 3;
          const sx = Math.round(starCx + Math.cos(angle) * 20);
          const sy = Math.round(starCy + Math.sin(angle) * 5);
          ctx.fillStyle = "#eab743";
          ctx.fillRect(sx, sy - 2, 2, 6);
          ctx.fillRect(sx - 2, sy, 6, 2);
          ctx.fillStyle = "#fff5d1";
          ctx.fillRect(sx, sy, 2, 2);
        }
      }

      // 7. Carrot Munch Sparkles & "+25" Floaters
      for (const pt of g.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.life * 1.8));
        ctx.fillStyle = pt.color;
        if (pt.text) {
          ctx.font = "700 11px monospace";
          ctx.textAlign = "center";
          ctx.fillText(pt.text, pt.x, pt.y);
        } else {
          ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 3);
        }
        ctx.restore();
      }

    };

    // Only simulate + paint while the runner strip is on-screen and the tab is visible
    const loop = createVisibleLoop(container, tick, { maxDt: 0.05 });

    return () => {
      loop.destroy();
      observer.disconnect();
    };
  }, [playTone]);

  const paddedScore = String(score).padStart(5, "0");
  const paddedHi = String(highScore).padStart(5, "0");

  return (
    <div
      ref={containerRef}
      data-cursor-zone="bunny"
      onClick={triggerHop}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
      aria-label="Bunny carrot runner mini-game"
      className="relative w-full h-[160px] -mt-5 select-none cursor-pointer z-20 outline-none group"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Always-visible Arcade HUD (Aligned to max-w-7xl right edge) */}
      <div className="pointer-events-none absolute top-4 inset-x-0">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-end gap-3.5 font-mono text-xs tracking-widest">
          <span className="inline-flex items-center gap-1 text-[#c87d65] font-bold">
            <span>🥕</span>
            <span>{carrots}</span>
          </span>

          {highScore > 0 && (
            <span className="text-[#a09588] font-semibold">
              HI {paddedHi}
            </span>
          )}

          <span className="text-[#332d29] font-bold">
            {paddedScore}
          </span>
        </div>
      </div>

      {/* Tactile Mini Spacebar Keycap positioned beside the bunny's head (disappears once game starts) */}
      {status === "idle" && (
        <div className="pointer-events-none absolute bottom-[48px] inset-x-0">
          <div className="max-w-7xl mx-auto px-6">
            <kbd className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#d6ccc0] border-b-2 border-b-[#bfb3a3] bg-[#fbf9f5]/90 font-mono text-[10px] font-semibold tracking-widest text-[#6e6459] group-hover:border-[#c87d65]/70 group-hover:border-b group-hover:translate-y-[1px] group-hover:text-[#332d29] transition-all">
              <svg viewBox="0 0 10 10" fill="currentColor" className="w-2 h-2 text-[#c87d65]">
                <path d="M2 1.5 L8.8 5 L2 8.5 Z" />
              </svg>
              <span>SPACE</span>
            </kbd>
          </div>
        </div>
      )}

      {/* Crisp Game Over Overlay */}
      {status === "gameover" && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-2">
          <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.26em] text-[#332d29]">
            O O P S !
          </span>
          <div className="mt-1.5 w-7 h-7 rounded-full bg-[#332d29] text-[#f7f4ef] flex items-center justify-center shadow-xs">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-3.5 h-3.5"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
