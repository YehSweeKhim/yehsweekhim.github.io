"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Mail,
  Coffee,
  X,
  Copy,
  Check,
  Linkedin,
  Github,
  Sparkles,
  Layers,
  Briefcase,
  Send,
} from "lucide-react";
import PillButton from "@/components/ui/PillButton";
import DockBunny from "./DockBunny";
import DockCoffee from "./DockCoffee";
import { profile } from "@/content/profile";

export default function CommandDock() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 150);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Allow Navbar's Say Hello button to open this Contact Modal too
  useEffect(() => {
    const openModal = () => setIsModalOpen(true);
    window.addEventListener("open-contact-modal", openModal);
    return () => window.removeEventListener("open-contact-modal", openModal);
  }, []);

  // showModal() moves focus into the dialog, keeps Tab inside it and closes it on Escape
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isModalOpen && !dialog.open) dialog.showModal();
    else if (!isModalOpen && dialog.open) dialog.close();
  }, [isModalOpen]);

  const copyEmail = () => {
    navigator.clipboard
      .writeText(profile.email)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  const scrollToTop = () => {
    window.dispatchEvent(new CustomEvent("lenis-scroll-to", { detail: { target: 0 } }));
  };

  return (
    <>
      {/* Floating Bottom Navigation Dock with Clear Text Labels */}
      <div
        inert={!scrolled}
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-40 transition-all duration-300 max-w-[95vw] ${scrolled ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8 pointer-events-none"
          }`}
      >
        <div className="relative flex items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-full bg-white border border-[#eae5db] shadow-xl">
          {/* Tiny Mochi Bunny Trotting Slowly Along the Top Rim of the Dock */}
          <DockBunny active={scrolled && !isModalOpen} />

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-2.5 px-1 sm:pl-1.5 sm:pr-3 py-1.5 rounded-full hover:bg-[#fbf4dc] text-xs font-semibold text-[#5c5248] hover:text-[#332d29] transition-all cursor-pointer whitespace-nowrap"
          >
            <DockCoffee />
            <span className="hidden sm:inline">Top</span>
          </button>

          <div className="w-[1px] h-4 bg-[#eae5db] mx-px sm:mx-2 shrink-0" />

          <a
            href="#projects"
            className="inline-flex items-center gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-full hover:bg-[#fbf4dc] text-[11px] sm:text-xs font-semibold text-[#5c5248] hover:text-[#332d29] transition-all whitespace-nowrap"
          >
            <Layers className="hidden sm:block w-3.5 h-3.5 text-[#c87d65]" />
            <span>Projects</span>
          </a>

          <a
            href="#journey"
            className="inline-flex items-center gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-full hover:bg-[#fbf4dc] text-[11px] sm:text-xs font-semibold text-[#5c5248] hover:text-[#332d29] transition-all whitespace-nowrap"
          >
            <Briefcase className="hidden sm:block w-3.5 h-3.5 text-[#c87d65]" />
            <span>Journey</span>
          </a>

          <a
            href="#offduty"
            className="inline-flex items-center gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-full hover:bg-[#fbf4dc] text-[11px] sm:text-xs font-semibold text-[#5c5248] hover:text-[#332d29] transition-all whitespace-nowrap"
          >
            <Coffee className="hidden sm:block w-3.5 h-3.5 text-[#c87d65]" />
            <span>Life &amp; Food</span>
          </a>

          {/* Extra space on the right: the filled button reads closer than the text links do */}
          <div className="w-[1px] h-4 bg-[#eae5db] ml-px mr-1 sm:ml-2 sm:mr-4 shrink-0" />

          <PillButton
            onClick={() => setIsModalOpen(true)}
            variant="accent"
            size="sm"
            title="Say Hello"
            aria-label="Open contact dialog"
            className="whitespace-nowrap !px-2 sm:!px-3.5 !gap-1.5 sm:!gap-2 !text-xs sm:!text-[13px]"
          >
            <Mail className="w-3.5 h-3.5 text-[#fdf6ef]" />
            {/* Icon only below 360px, where the label doesn't fit in the dock */}
            <span className="hidden min-[360px]:inline">Say Hello</span>
          </PillButton>
        </div>
      </div>

      {/* Contact Dialog Modal */}
      <dialog
        ref={dialogRef}
        onClose={() => setIsModalOpen(false)}
        aria-labelledby="contact-dialog-title"
        className="fixed inset-0 m-0 w-full h-full max-w-none max-h-none items-center justify-center p-4 bg-black/35 backdrop-blur-md backdrop:bg-transparent open:flex"
      >
        <div className="relative w-full max-w-md rounded-3xl bg-[#fbf9f5] p-6 md:p-8 border border-[#eae5db] shadow-2xl space-y-6">
          {/* Close Button */}
          <button
            onClick={() => setIsModalOpen(false)}
            aria-label="Close dialog"
            className="absolute top-5 right-5 p-2 rounded-full hover:bg-neutral-200/60 text-[#7a7067] hover:text-[#1d1d1f] transition-all"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-4 sm:gap-5 pr-6">
            <img
              src={profile.avatarSrc}
              loading="lazy"
              decoding="async"
              alt={`Watercolor portrait of ${profile.name}`}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-[3px] border-white ring-1 ring-[#e2d9cd] shadow-sm shrink-0"
            />
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#fbf4dc] border border-[#eadba8] text-xs font-semibold text-[#6e5623] mb-1.5">
                <Sparkles className="w-3 h-3 text-[#c87d65]" />
                <span>Let&apos;s connect</span>
              </div>
              <h3 id="contact-dialog-title" className="font-display-sans text-xl font-bold tracking-tight text-[#1d1d1f]">
                Say Hello
              </h3>
              <p className="text-xs text-[#7a7067] mt-1 leading-relaxed">
                {profile.contact.blurb}
              </p>
            </div>
          </div>

          {/* Email Copy + Send Card */}
          <div className="p-3.5 rounded-2xl bg-white border border-[#eae5db] flex items-center justify-between gap-2 shadow-xs">
            <div className="min-w-0">
              <span className="text-[10px] text-[#86868b] font-mono block">EMAIL</span>
              <span className="text-xs sm:text-sm font-semibold text-[#1d1d1f] truncate block">
                {profile.email}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={copyEmail}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fbf4dc] hover:bg-[#f6ebc4] border border-[#eadba8] text-xs font-semibold text-[#5c481d] transition-all cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <a
                href={`mailto:${profile.email}`}
                aria-label="Open mail client"
                title="Open mail app"
                className="inline-flex items-center justify-center p-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-[#332d29] transition-all"
              >
                <Send className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Action Links */}
          <div className="grid grid-cols-2 gap-3">
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-[#0A66C2]/[0.09] hover:bg-[#0A66C2] border border-[#0A66C2]/30 hover:border-[#0A66C2] text-xs font-semibold text-[#0A66C2] hover:text-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97]"
            >
              <Linkedin className="w-4 h-4" />
              <span>LinkedIn</span>
            </a>

            <a
              href={profile.socials.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-[#24292F]/[0.08] hover:bg-[#24292F] border border-[#24292F]/25 hover:border-[#24292F] text-xs font-semibold text-[#24292F] hover:text-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97]"
            >
              <Github className="w-4 h-4" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
