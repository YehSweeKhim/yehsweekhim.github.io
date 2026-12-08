"use client";

import React from "react";
import { motion } from "framer-motion";

interface ProjectCardFrameProps {
  href?: string;
  ariaLabel?: string;
  index: number;
  children: React.ReactNode;
}

const BASE_CLASSES =
  "group rounded-3xl p-4 sm:p-5 flex flex-col gap-3.5 transition-[border-color,box-shadow] duration-300";

const LINKED_CARD_CLASSES =
  "border border-[#dfc88b]/80 bg-gradient-to-br from-white via-[#fffdf8] to-[#fbf4dc]/45 shadow-2xs hover:border-[#cfa95d] hover:shadow-[0_16px_32px_-14px_rgba(200,125,101,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c87d65]/60 cursor-pointer";

const DRAFT_CARD_CLASSES = "border border-dashed border-[#d8cec0] bg-[#fbf9f5]";

export default function ProjectCardFrame({
  href,
  ariaLabel,
  index,
  children,
}: ProjectCardFrameProps) {
  const sharedMotion = {
    initial: { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: {
      duration: 0.4,
      delay: index * 0.07,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  };

  if (href) {
    return (
      <motion.a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={ariaLabel}
        {...sharedMotion}
        whileHover={{
          y: -2,
          transition: {
            duration: 0.2,
            delay: 0,
            ease: [0.22, 1, 0.36, 1],
          },
        }}
        className={`${BASE_CLASSES} ${LINKED_CARD_CLASSES}`}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.article
      {...sharedMotion}
      className={`${BASE_CLASSES} ${DRAFT_CARD_CLASSES}`}
    >
      {children}
    </motion.article>
  );
}
