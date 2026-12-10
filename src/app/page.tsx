import React from "react";
import HeroLanyard from "@/components/lanyard";
import SmoothScrollProvider from "@/components/scroll/SmoothScrollProvider";
import ProjectsSection from "@/components/projects/ProjectsSection";
import CareerTimeline from "@/components/timeline/CareerTimeline";
import OffDutySection from "@/components/offduty/OffDutySection";
import CommandDock from "@/components/dock/CommandDock";
import WatercolorCanvas from "@/components/effects/WatercolorCanvas";
import PlayfulCursor from "@/components/effects/PlayfulCursor";
import Navbar from "@/components/nav/Navbar";
import BunnyRunner from "@/components/hero/BunnyRunner";
import HeroRoamingBunny from "@/components/hero/HeroRoamingBunny";
import PillButton from "@/components/ui/PillButton";
import MotionProvider from "@/components/ui/MotionProvider";
import { ArrowDown, Github, Linkedin } from "lucide-react";
import { profile } from "@/content/profile";

export default function Home() {
  return (
    <MotionProvider>
      <div className="min-h-screen bg-[#f7f4ef] text-[#332d29]">
        <SmoothScrollProvider>
          {/* Dynamic Interactive Watercolor Pigment Canvas */}
          <WatercolorCanvas />

          {/* Playful Context-Aware Cursor (Pixel Carrot over Bunny Meadow + Watercolor Click Blooms) */}
          <PlayfulCursor />

          <main className="relative z-10 min-h-screen flex flex-col items-center selection:bg-[#c87d65] selection:text-white">
            {/* Blended Top Navbar (Transparent over hero, soft glass on scroll) */}
            <Navbar />

            {/* Section 1: 100% Full Viewport Warm Beige Canvas (Carrot Cursor Active Across Entire Hero) */}
            <section
              data-cursor-zone="bunny"
              className="relative w-full min-h-screen bg-[#f7f4ef] flex flex-col justify-between overflow-hidden"
            >
              <div className="max-w-7xl mx-auto w-full flex-1 px-6 sm:px-10 lg:px-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Simple, Punchy, Eye-Catching Bio (z-30 with subtle paper halo so vinyl rim can gently kiss top of text) */}
                <div className="lg:col-span-7 flex flex-col justify-center lg:self-center pt-36 sm:pt-28 lg:pt-24 pb-4 space-y-4 sm:space-y-5 text-left z-30 pointer-events-none">
                  <h1
                    style={{
                      paintOrder: "stroke fill",
                      WebkitTextStroke: "6px #f7f4ef",
                    }}
                    className="text-4xl sm:text-6xl md:text-[4.25rem] leading-[1.08] text-[#1d1d1f]"
                  >
                    <span
                      data-bunny-perch="headline"
                      className="font-display-sans font-extrabold tracking-tight inline-block"
                    >
                      {profile.hero.greeting}
                    </span>
                    <span className="font-editorial-serif italic font-medium tracking-[-0.02em] text-[#c87d65] block mt-1">
                      {profile.hero.tagline}
                    </span>
                  </h1>

                  <p className="max-w-[460px] text-base sm:text-lg text-[#6e6e73] font-normal leading-relaxed text-justify pointer-events-auto">
                    {profile.hero.intro}
                  </p>

                  {/* Primary CTA + Social Links (Say Hello sits cleanly once in top-right Navbar) */}
                  <div className="flex flex-wrap items-center gap-3 pt-2 pointer-events-auto">
                    <PillButton
                      href="#projects"
                      variant="butter"
                      size="md"
                    >
                      <span>Projects</span>
                      <ArrowDown className="w-3.5 h-3.5 text-[#c87d65]" />
                    </PillButton>

                    <PillButton
                      href="#journey"
                      variant="secondary"
                      size="md"
                    >
                      <span>My Journey</span>
                    </PillButton>

                    <span
                      aria-hidden="true"
                      className="hidden sm:inline-block h-5 w-px bg-[#dfd5c6] mx-0.5"
                    />

                    <div className="flex items-center gap-2.5">
                      <a
                        href={profile.socials.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="LinkedIn"
                        title="LinkedIn"
                        className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-[#0A66C2]/[0.09] hover:bg-[#0A66C2] border border-[#0A66C2]/30 hover:border-[#0A66C2] text-[#0A66C2] hover:text-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97]"
                      >
                        <Linkedin className="w-4 h-4" />
                      </a>
                      <a
                        href={profile.socials.github}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="GitHub"
                        title="GitHub"
                        className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-[#24292F]/[0.08] hover:bg-[#24292F] border border-[#24292F]/25 hover:border-[#24292F] text-[#24292F] hover:text-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97]"
                      >
                        <Github className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right Column: 3D Lanyard hanging directly from the very top edge, nudged closer to the hero text */}
                <div className="lg:col-span-5 relative w-full flex items-start justify-center lg:-ml-12 xl:-ml-16 z-20">
                  <HeroLanyard />
                </div>
              </div>

              {/* Playful Mini Bunny Roaming Across Vinyl, Headline & Lanyard at the Top of the Page */}
              <HeroRoamingBunny />

              {/* Playable Bunny & Carrot runner along the bottom horizon of the first page */}
              <BunnyRunner />
            </section>

            {/* Section 2: Personal Projects (Compact 3-Up Direct-Link Shelf) */}
            <div className="w-full bg-[#fffdf9] border-t border-[#e8dfd2] flex flex-col justify-center">
              <ProjectsSection />
            </div>

            {/* Section 3: My Journey (Minimum Full Viewport Height) */}
            <div className="w-full min-h-screen bg-[#f4eee4] border-t border-[#e5dacb] flex flex-col justify-center">
              <CareerTimeline />
            </div>

            {/* Section 4: Life Outside of Work (Minimum Full Viewport Height + Fits 100vh Above Dock) */}
            <div className="w-full min-h-screen bg-[#fffdf9] border-t border-[#e5dacb] flex flex-col">
              <OffDutySection />
            </div>

            {/* Floating Command Dock */}
            <CommandDock />
          </main>
        </SmoothScrollProvider>
      </div>
    </MotionProvider>
  );
}
