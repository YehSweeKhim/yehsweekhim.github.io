"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";

interface WordProps {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}

function Word({ children, progress, range }: WordProps) {
  const opacity = useTransform(progress, range, [0.28, 1]);
  const color = useTransform(progress, range, ["#b8b0a2", "#332d29"]);

  return (
    <motion.span
      style={{ opacity, color }}
      className="inline transition-colors duration-150"
    >
      {children}
    </motion.span>
  );
}

interface ScrollTextRevealProps {
  text: string;
}

export default function ScrollTextReveal({ text }: ScrollTextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.92", "end 0.72"],
  });

  const words = text.split(" ");

  return (
    <div ref={containerRef} className="relative">
      <p
        style={{ textWrap: "balance" }}
        className="text-base sm:text-[1.15rem] font-medium tracking-tight leading-snug text-[#b8b0a2]"
      >
        {words.map((word, i) => {
          const start = i / words.length;
          const end = start + 1 / words.length;
          return (
            <React.Fragment key={i}>
              <Word progress={scrollYProgress} range={[start, end]}>
                {word}
              </Word>
              {i < words.length - 1 ? " " : ""}
            </React.Fragment>
          );
        })}
      </p>
    </div>
  );
}
