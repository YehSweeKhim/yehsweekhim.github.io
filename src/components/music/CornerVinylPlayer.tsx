"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { dreamAudio, DreamAudioState } from "@/lib/dreamAudio";
import { song } from "@/content/music";
import { createVisibleLoop, type VisibleLoop } from "@/lib/visibleLoop";

/** Clean hand-drawn musical note in warm watercolor-ink tones (no background circle) */
function FloatingMusicNote({
  type,
  color,
  size = 26,
}: {
  type: "beamed" | "eighth" | "quarter";
  color: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      className="overflow-visible"
    >
      {type === "beamed" && (
        <g
          fill="none"
          stroke={color}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <ellipse
            cx="10"
            cy="26"
            rx="4.2"
            ry="3.1"
            fill={color}
            transform="rotate(-18 10 26)"
          />
          <ellipse
            cx="24"
            cy="23"
            rx="4.2"
            ry="3.1"
            fill={color}
            transform="rotate(-18 24 23)"
          />
          <path d="M13.5,25 L13.5,9 L27.5,6 L27.5,22" />
          <path d="M13.5,13.5 L27.5,10.5" />
        </g>
      )}

      {type === "eighth" && (
        <g
          fill="none"
          stroke={color}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <ellipse
            cx="14"
            cy="26"
            rx="4.4"
            ry="3.2"
            fill={color}
            transform="rotate(-18 14 26)"
          />
          <path d="M17.8,25 L17.8,7 C23,9.5 26,13.5 24,18.5" />
        </g>
      )}

      {type === "quarter" && (
        <g
          fill="none"
          stroke={color}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <ellipse
            cx="16"
            cy="26"
            rx="4.4"
            ry="3.2"
            fill={color}
            transform="rotate(-18 16 26)"
          />
          <path d="M19.8,25 L19.8,7" />
        </g>
      )}
    </svg>
  );
}

const NOTE_STREAMS: {
  type: "beamed" | "eighth" | "quarter";
  color: string;
  size: number;
  x: [number, number, number];
  y: [number, number, number];
  rotate: [number, number, number];
  duration: number;
  delay: number;
}[] = [
  {
    type: "beamed",
    color: "#c87d65",
    size: 26,
    x: [262, 326, 368],
    y: [52, 36, 18],
    rotate: [-8, 6, 14],
    duration: 3.1,
    delay: 0,
  },
  {
    type: "eighth",
    color: "#c99b3b",
    size: 24,
    x: [258, 322, 366],
    y: [104, 108, 92],
    rotate: [6, -10, -16],
    duration: 3.4,
    delay: 0.45,
  },
  {
    type: "beamed",
    color: "#b86752",
    size: 27,
    x: [242, 304, 348],
    y: [152, 174, 162],
    rotate: [-10, 10, 18],
    duration: 3.2,
    delay: 0.95,
  },
  {
    type: "eighth",
    color: "#7a5e4d",
    size: 22,
    x: [212, 268, 306],
    y: [194, 228, 224],
    rotate: [8, -8, -14],
    duration: 3.5,
    delay: 1.45,
  },
  {
    type: "quarter",
    color: "#d4846e",
    size: 23,
    x: [164, 206, 232],
    y: [228, 268, 276],
    rotate: [-6, 12, 8],
    duration: 3.3,
    delay: 1.9,
  },
  {
    type: "beamed",
    color: "#c99b3b",
    size: 25,
    x: [254, 316, 356],
    y: [78, 72, 54],
    rotate: [-6, 8, 15],
    duration: 3.6,
    delay: 2.35,
  },
  {
    type: "eighth",
    color: "#c87d65",
    size: 25,
    x: [228, 286, 326],
    y: [174, 202, 196],
    rotate: [10, -6, -12],
    duration: 3.2,
    delay: 2.8,
  },
];

export default function CornerVinylPlayer({ compact = false }: { compact?: boolean }) {
  const [audioState, setAudioState] = useState<DreamAudioState>({
    isPlaying: true,
    isStopped: false,
    currentTime: 0,
    duration: 308.78,
  });
  const [hovered, setHovered] = useState(false);

  const audioElRef = useRef<HTMLAudioElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0);
  const speedRef = useRef(82);
  const targetPlayingRef = useRef(true);
  const spinLoopRef = useRef<VisibleLoop | null>(null);

  useEffect(() => {
    const unsubscribe = dreamAudio.subscribe((next) => {
      setAudioState(next);
      targetPlayingRef.current = next.isPlaying;
      // Music (re)started → spin the platter back up
      spinLoopRef.current?.wake();
    });

    // Start the music only once the page (lanyard photo, images) has finished loading and the
    // browser is idle. Clicking the vinyl before then still starts it straight away via toggle().
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const attach = () => {
      if (audioElRef.current) dreamAudio.attachElement(audioElRef.current);
    };
    const scheduleAttach = () => {
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(attach, { timeout: 2000 });
      } else {
        timeoutId = setTimeout(attach, 300);
      }
    };
    if (document.readyState === "complete") {
      scheduleAttach();
    } else {
      window.addEventListener("load", scheduleAttach, { once: true });
    }

    return () => {
      unsubscribe();
      window.removeEventListener("load", scheduleAttach);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, []);

  // Smooth turntable inertia physics: spins continuously by default, coasts realistically to a stop when paused
  useEffect(() => {
    const disc = discRef.current;
    if (!disc) return;

    const step = (dt: number) => {
      const targetSpeed = targetPlayingRef.current ? 82 : 0;
      const rate = targetPlayingRef.current ? 4.0 : 3.2;
      speedRef.current += (targetSpeed - speedRef.current) * Math.min(1, rate * dt);

      if (Math.abs(speedRef.current) > 0.08) {
        angleRef.current = (angleRef.current + speedRef.current * dt) % 360;
        if (discRef.current) {
          discRef.current.style.transform = `rotate(${angleRef.current.toFixed(2)}deg)`;
        }
      }

      // Record has coasted to a halt with the music paused → stop ticking until wake()
      if (!targetPlayingRef.current && Math.abs(speedRef.current) <= 0.08) return "sleep";
    };

    const loop = createVisibleLoop(disc, step, { reducedMotion: "freeze" });
    spinLoopRef.current = loop;
    return () => {
      loop.destroy();
      spinLoopRef.current = null;
    };
  }, []);

  const { isPlaying, isStopped } = audioState;

  // Realistic S-Tonearm: +22deg rides tangentially along the outer groove; 0deg parks straight vertical beside the platter
  const armAngle = isPlaying ? 22 : 0;

  return (
    <>
      {/* preload="none" + no autoPlay: nothing is downloaded until the effect above starts playback after page load */}
      <audio
        id="ysk-dream-audio"
        ref={audioElRef}
        src={song.src}
        loop
        preload="none"
        playsInline
        className="hidden"
      />

      <div
        data-vinyl-player="true"
        className={`pointer-events-none fixed top-0 left-0 select-none transition-all duration-500 ease-out origin-top-left ${
          compact
            ? "z-40 scale-[0.46] -translate-x-2 -translate-y-2"
            : "z-20 scale-100"
        }`}
      >
        <div
          className={`relative transition-transform duration-500 ease-out ${
            isStopped
              ? "-translate-x-3 -translate-y-3"
              : hovered
              ? "translate-x-2 translate-y-2"
              : "translate-x-0 translate-y-0"
          }`}
        >
          {/* Corner Peek-In Grooved Vinyl Disc */}
          <button
            type="button"
            data-bunny-perch="vinyl"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={() => dreamAudio.toggle()}
            onDoubleClick={() => dreamAudio.stop()}
            aria-label={isPlaying ? "Pause Dream by LISA" : "Play Dream by LISA"}
            className="pointer-events-auto relative -mt-20 -ml-16 sm:-mt-20 sm:-ml-14 w-[220px] h-[220px] sm:w-[296px] sm:h-[296px] lg:w-[332px] lg:h-[332px] rounded-full border-2 border-[#3b342f] shadow-[0_14px_32px_-8px_rgba(35,31,29,0.28)] cursor-pointer focus:outline-none hover:scale-[1.025] active:scale-[0.98] transition-transform z-10"
            style={{
              background:
                "repeating-radial-gradient(circle at center, #1f1c1a 0px, #1f1c1a 4px, #2d2724 5px, #1f1c1a 6.5px)",
            }}
          >
            {/* Non-rotating reference ring matching the exact inner beige circle for HeroRoamingBunny */}
            <span
              data-bunny-perch="vinyl-inner"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[88px] h-[88px] sm:w-[110px] sm:h-[110px] rounded-full"
            />

            {/* Rotating Disc Inner */}
            <div
              ref={discRef}
              className="w-full h-full rounded-full flex items-center justify-center relative will-change-transform"
            >
              {/* Subtle Diagonal Vinyl Light Sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-white/[0.12] via-transparent to-white/[0.08]"
              />

              {/* Vintage 45-RPM Whipped-Butter & Terracotta Center Label with Creative Musical Typography */}
              <div className="w-[88px] h-[88px] sm:w-[110px] sm:h-[110px] rounded-full bg-[#faefc8] border-2 border-[#c87d65] flex flex-col items-center justify-center p-2 shadow-inner relative">
                {/* Delicate Vintage Inner Hairline Ring */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-[#c87d65]/45"
                />

                <span className="font-vinyl text-[13px] sm:text-[16px] text-[#332d29] leading-none tracking-normal -rotate-3">
                  Dream
                </span>

                <div className="flex items-center gap-1.5 my-1">
                  <span className="text-[7px] text-[#c87d65]">♪</span>
                  <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-[#231f1d] ring-1 ring-[#c87d65]/50" />
                  <span className="text-[7px] text-[#c87d65]">♪</span>
                </div>

                <span className="font-playful text-[9.5px] sm:text-[11px] font-semibold tracking-[0.14em] text-[#b96850] leading-none">
                  LISA
                </span>
              </div>
            </div>
          </button>

          {/* Realistic Curved S-Shaped Turntable Tonearm */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-[162px] sm:left-[248px] lg:left-[284px] transition-transform duration-500 ease-out z-20"
            style={{
              transformOrigin: "20px 18px",
              transform: `rotate(${armAngle}deg)`,
            }}
          >
            <svg
              viewBox="0 0 44 156"
              className="w-10 h-32 sm:w-11 sm:h-36 overflow-visible drop-shadow-xs"
            >
              <rect x="16" y="2" width="8" height="10" rx="2" fill="#7a6e62" />
              <circle cx="20" cy="18" r="11" fill="#e6d8c4" stroke="#b59e82" strokeWidth="2.2" />
              <circle cx="20" cy="18" r="4.5" fill="#c87d65" />
              <path
                d="M 20 26 C 20 58, 25 88, 17 124"
                fill="none"
                stroke="#9a8d7e"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <g transform="translate(15, 125) rotate(22)">
                <rect
                  x="-5"
                  y="0"
                  width="10"
                  height="17"
                  rx="2"
                  fill="#332d29"
                  stroke="#5c5248"
                  strokeWidth="1.2"
                />
                <line
                  x1="-2"
                  y1="17"
                  x2="-2"
                  y2="21"
                  stroke="#c87d65"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>

          {/* Continuous Stream of Clean Floating Musical Notes Drifting Off the Vinyl (No Background Blobs!) */}
          {isPlaying && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-visible z-30"
            >
              {NOTE_STREAMS.map((n, idx) => (
                <motion.div
                  key={idx}
                  animate={{
                    x: n.x,
                    y: n.y,
                    opacity: [0, 0.88, 0],
                    scale: [0.72, 1.04, 0.88],
                    rotate: n.rotate,
                  }}
                  transition={{
                    duration: n.duration,
                    delay: n.delay,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                  className="hidden sm:block absolute top-0 left-0"
                >
                  <FloatingMusicNote type={n.type} color={n.color} size={n.size} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
