"use client";

import React, { useState, useEffect } from "react";
import { Mail } from "lucide-react";
import PillButton from "@/components/ui/PillButton";
import CornerVinylPlayer from "@/components/music/CornerVinylPlayer";

export default function Navbar() {
  const [dockVisible, setDockVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setDockVisible(window.scrollY > 150);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* V2 Corner Peek-In Vinyl at Top-Left (Tucks label quietly on scroll until hovered) */}
      <CornerVinylPlayer compact={dockVisible} />

      <header className="fixed top-0 left-0 right-0 z-40 py-4 pointer-events-none">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-end">
          {/* inert: once faded out, the button can't be clicked or tabbed to */}
          <div
            inert={dockVisible}
            className={`transition-all duration-300 ${
              dockVisible
                ? "opacity-0 scale-95 pointer-events-none"
                : "pointer-events-auto opacity-100 scale-100"
            }`}
          >
            <PillButton
              onClick={() => window.dispatchEvent(new CustomEvent("open-contact-modal"))}
              variant="accent"
              size="sm"
              aria-label="Say Hello"
            >
              <Mail className="w-3.5 h-3.5 text-[#fdf6ef]" />
              <span>Say Hello</span>
            </PillButton>
          </div>
        </div>
      </header>
    </>
  );
}
