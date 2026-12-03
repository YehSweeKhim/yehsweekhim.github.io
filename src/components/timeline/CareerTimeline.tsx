"use client";

import React, { useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  Briefcase,
  GraduationCap,
  Award,
  Calendar,
  MapPin,
} from "lucide-react";
import ScrollTextReveal from "@/components/scroll/ScrollTextReveal";
import { milestones, type MilestoneIcon } from "@/content/journey";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const MILESTONE_ICONS: Record<MilestoneIcon, React.ElementType> = {
  work: Briefcase,
  award: Award,
  education: GraduationCap,
};

export default function CareerTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const progressBeamRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!listRef.current || !progressBeamRef.current) return;

      // 1. Silky-smooth scrubbed timeline spine beam synchronized with scroll
      gsap.fromTo(
        progressBeamRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: listRef.current,
            start: "top 68%",
            end: "bottom 52%",
            scrub: 0.5,
          },
        }
      );

      // 2. Continuous scrubbed card & node transitions (zero horizontal shift, zero React re-renders on scroll)
      const items = gsap.utils.toArray<HTMLElement>(".timeline-item");

      items.forEach((item) => {
        const card = item.querySelector<HTMLElement>(".timeline-card");
        const node = item.querySelector<HTMLElement>(".timeline-node");
        if (!card || !node) return;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: item,
            start: "top 88%",
            end: "bottom 16%",
            scrub: 0.6,
          },
        });

        tl.fromTo(
          card,
          {
            opacity: 0.45,
            y: 18,
            borderColor: "#eae5db",
            boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.03)",
          },
          {
            opacity: 1,
            y: 0,
            borderColor: "#dfc88b",
            boxShadow: "0 18px 38px -14px rgba(200, 125, 101, 0.18)",
            duration: 0.42,
            ease: "power2.out",
          }
        )
          .to(card, {
            opacity: 1,
            y: 0,
            borderColor: "#dfc88b",
            boxShadow: "0 18px 38px -14px rgba(200, 125, 101, 0.18)",
            duration: 0.24,
          })
          .to(card, {
            opacity: 0.65,
            y: 0,
            borderColor: "#eae5db",
            boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.03)",
            duration: 0.34,
            ease: "power2.inOut",
          });

        const nodeTl = gsap.timeline({
          scrollTrigger: {
            trigger: item,
            start: "top 86%",
            end: "bottom 18%",
            scrub: 0.5,
          },
        });

        nodeTl
          .fromTo(
            node,
            { scale: 0.9, backgroundColor: "#ffffff", borderColor: "#d8cebe" },
            {
              scale: 1.16,
              backgroundColor: "#faefc8",
              borderColor: "#c87d65",
              duration: 0.42,
              ease: "power2.out",
            }
          )
          .to(node, {
            scale: 1.16,
            backgroundColor: "#faefc8",
            borderColor: "#c87d65",
            duration: 0.24,
          })
          .to(node, {
            scale: 0.94,
            backgroundColor: "#ffffff",
            borderColor: "#d8cebe",
            duration: 0.34,
            ease: "power2.inOut",
          });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} id="journey" className="w-full min-h-screen max-w-6xl mx-auto pt-16 sm:pt-[50px] pb-24 px-6 flex flex-col justify-start">
      {/* Warm Editorial Section Header + Word-by-Word Scroll Reveal */}
      <div className="mb-4 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fbf4dc] border border-[#eadba8] text-xs font-semibold text-[#5c481d]">
          <Calendar className="w-3.5 h-3.5 text-[#c87d65]" />
          <span>2018 — Present</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1d1d1f] font-display-sans">
          My Journey{" "}
          <span className="font-editorial-serif italic font-medium text-[#c87d65]">
            chapter by chapter
          </span>
        </h2>

        <ScrollTextReveal
          compact
          text="A look at where I started, what I've built, and a few milestones along the way."
        />
      </div>

      {/* GSAP Scrubbed Timeline Track (Fixed Card Heights = Zero Layout Jump) */}
      <div ref={listRef} className="relative ml-3 md:ml-6 pl-6 md:pl-10 space-y-8">
        {/* Base Dashed Spine */}
        <div
          aria-hidden="true"
          className="absolute left-0 top-6 bottom-6 w-[2px] border-l-2 border-dashed border-[#e2d8c9]"
        />

        {/* GSAP Scrubbed Terracotta & Butter Beam */}
        <div
          ref={progressBeamRef}
          aria-hidden="true"
          className="absolute left-0 top-6 bottom-6 w-[3px] -ml-[0.5px] origin-top rounded-full bg-gradient-to-b from-[#c87d65] via-[#d9956c] to-[#e6c465]"
        />

        {milestones.map((m) => {
          const Icon = MILESTONE_ICONS[m.icon];

          return (
            <div key={m.chapter} className="timeline-item relative group">
              {/* Timeline Node */}
              <div className="timeline-node absolute -left-[37px] md:-left-[53px] top-6 w-7 h-7 rounded-full border-2 border-[#d8cebe] bg-white flex items-center justify-center z-10">
                <Icon className="w-3.5 h-3.5 text-[#332d29]" />
              </div>

              {/* Milestone Card (Zero horizontal x-shift, scrubbed glow & opacity) */}
              <div className="timeline-card p-6 md:p-7 rounded-3xl border border-[#eae5db] bg-gradient-to-br from-white via-[#fffdf8] to-[#fbf4dc]/40 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#f4eee5] text-[#c87d65]">
                      CH.{m.chapter}
                    </span>
                    <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#f4eee5] text-[#332d29]">
                      {m.period}
                    </span>
                    {m.badge && (
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#faefc8] text-[#5c481d] border border-[#e3cd84]">
                        {m.badge}
                      </span>
                    )}
                  </div>

                  <span className="text-xs text-[#86868b] flex items-center gap-1 font-mono">
                    <MapPin className="w-3 h-3 text-[#c87d65]" />
                    {m.location}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg md:text-xl font-bold text-[#1d1d1f]">
                    {m.role}
                  </h3>
                  <div className="text-sm font-medium text-[#7a7067]">
                    {m.organization}
                  </div>
                </div>

                <p className="text-sm text-[#4a423b] leading-relaxed mt-3">
                  {m.summary}
                </p>

                <ul className="space-y-2 pt-4 mt-4 border-t border-[#ece5d8] text-xs md:text-sm text-[#5c5248] leading-relaxed">
                  {m.highlights.map((h, hIdx) => (
                    <li key={hIdx} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#c87d65] mt-2 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                {/* Bottom Row: Warm Skill Pills + Postmark Seal */}
                <div className="flex items-end justify-between gap-4 pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {m.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-[#f7f3ec] border border-[#e8dfd2] text-[11px] font-medium text-[#5c5248]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Tactile Passport / Postmark Ink Stamp */}
                  <motion.div
                    initial={{ rotate: m.stampRotate }}
                    whileHover={{ scale: 1.1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 240, damping: 16 }}
                    className="hidden sm:flex flex-col items-center justify-center shrink-0 w-14 h-14 rounded-full border-2 border-dashed border-[#c87d65]/65 bg-[#fbf4dc]/55 text-[#b5674f] shadow-2xs"
                  >
                    <span className="text-[7.5px] font-mono font-extrabold tracking-wider leading-tight">
                      {m.stampTop}
                    </span>
                    <span className="w-7 h-[1px] bg-[#c87d65]/45 my-0.5" />
                    <span className="text-[8px] font-mono font-bold leading-tight text-[#7a5828]">
                      {m.stampBottom}
                    </span>
                  </motion.div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
