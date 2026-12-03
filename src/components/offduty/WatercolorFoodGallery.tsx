"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Heart,
  Bookmark,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import { dishes } from "@/content/offDuty";
import { profile } from "@/content/profile";
import { usePreloadImages } from "@/lib/usePreloadImages";

const DISH_IMAGES = dishes.map((d) => d.imageSrc);

export default function WatercolorFoodGallery() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  // One-shot heart pop: set only by a like action, cleared when it finishes or the dish changes,
  // so landing on an already-liked dish never replays it.
  const [heartBurst, setHeartBurst] = useState<{ key: number; dishId: string } | null>(null);
  const [missingImages, setMissingImages] = useState<Record<string, boolean>>({});

  const stageRef = useRef<HTMLDivElement>(null);
  usePreloadImages(stageRef, DISH_IMAGES);

  const currentDish = dishes[activeIdx];
  const isLiked = !!likedIds[currentDish.id];
  const isSaved = !!savedIds[currentDish.id];

  // Single tap → next dish, double tap → like. Delay the single-tap action briefly so the
  // first click of a double-click never advances the carousel.
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
  }, []);

  const handleStageClick = (e: React.MouseEvent) => {
    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
    if (e.detail >= 2) {
      toggleLike(true);
      return;
    }
    tapTimerRef.current = setTimeout(() => {
      tapTimerRef.current = null;
      stepDish(1);
    }, 260);
  };

  const stepDish = (delta: number) => {
    setHeartBurst(null);
    setActiveIdx((prev) => (prev + delta + dishes.length) % dishes.length);
  };

  const toggleLike = (forceLike = false) => {
    setLikedIds((prev) => {
      const nextVal = forceLike ? true : !prev[currentDish.id];
      return { ...prev, [currentDish.id]: nextVal };
    });
    if (forceLike || !isLiked) {
      setHeartBurst((prev) => ({ key: (prev?.key ?? 0) + 1, dishId: currentDish.id }));
    }
  };

  const toggleSave = () => {
    setSavedIds((prev) => ({ ...prev, [currentDish.id]: !prev[currentDish.id] }));
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center w-full">
        {/* Left 7 Cols: Tactile IG Food Snapshot Post Sized to Fit One Screen Cleanly */}
        <div className="md:col-span-7 flex items-center justify-center select-none">
          <div className="w-full max-w-[310px] sm:max-w-[340px] lg:max-w-[356px] rounded-2xl bg-[#fffefb] border border-[#dfd3c1] shadow-[0_18px_38px_-14px_rgba(51,45,41,0.2)] overflow-hidden">
            {/* IG Post Header */}
            <div className="px-3.5 py-2 flex items-center justify-between border-b border-[#f0e9dd]">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src="/avatar-watercolor.jpg"
                  loading="lazy"
                  decoding="async"
                  alt={profile.firstName}
                  className="w-7 h-7 rounded-full object-cover ring-2 ring-[#c87d65]/60 shrink-0"
                />
                <div className="min-w-0 leading-tight">
                  <div className="text-[11px] font-bold text-[#1d1d1f] truncate">
                    {profile.foodHandle}
                  </div>
                  <div className="text-[10px] text-[#8a7f74] flex items-center gap-0.5 truncate">
                    <MapPin className="w-2.5 h-2.5 text-[#c87d65] shrink-0" />
                    <span className="truncate">{currentDish.favoriteSpot}</span>
                  </div>
                </div>
              </div>

              <span className="text-[10px] font-mono font-bold text-[#c87d65] bg-[#faefc8] border border-[#e5d194] px-2 py-0.5 rounded-full shrink-0">
                {activeIdx + 1}/{dishes.length}
              </span>
            </div>

            {/* IG Photo Carousel Stage (Double-Tap to Like, Arrows to Flip Dishes) */}
            <div
              ref={stageRef}
              onClick={handleStageClick}
              className="relative aspect-[6/5] bg-[#f6f1e5] overflow-hidden group cursor-pointer"
            >
              <AnimatePresence initial={false}>
                {missingImages[currentDish.id] ? (
                  // Soft watercolour placeholder until the dish's painted image is added to /public
                  <motion.div
                    key={`${currentDish.id}-placeholder`}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_40%_40%,#fbe3d6_0%,#f6ead2_45%,#f6f1e5_80%)]"
                  >
                    <span className="text-6xl drop-shadow-sm" aria-hidden="true">🍣</span>
                  </motion.div>
                ) : (
                <motion.img
                  key={currentDish.id}
                  src={currentDish.imageSrc}
                  loading="lazy"
                  decoding="async"
                  alt={`Hand-painted watercolor illustration of ${currentDish.name}`}
                  draggable={false}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  onError={() =>
                    setMissingImages((prev) => ({ ...prev, [currentDish.id]: true }))
                  }
                  className="absolute inset-0 w-full h-full object-cover"
                />
                )}
              </AnimatePresence>

              {/* Floating Heart Pop on Double-Tap / Like */}
              <AnimatePresence>
                {heartBurst && heartBurst.dishId === currentDish.id && (
                  <motion.div
                    key={heartBurst.key}
                    onAnimationComplete={() => setHeartBurst(null)}
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: [0.4, 1.25, 1], opacity: [0, 1, 0] }}
                    transition={{ duration: 0.7 }}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <Heart className="w-16 h-16 text-white fill-[#d6493e] drop-shadow-lg" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Left / Right IG Carousel Buttons */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepDish(-1);
                }}
                aria-label="Previous dish"
                className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 hover:bg-[#faefc8] border border-[#dfd3c1] shadow-sm flex items-center justify-center text-[#332d29] transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepDish(1);
                }}
                aria-label="Next dish"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 hover:bg-[#faefc8] border border-[#dfd3c1] shadow-sm flex items-center justify-center text-[#332d29] transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* IG Action Bar + Pagination Dots + Mini Caption */}
            <div className="px-3.5 py-2 space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.8 }}
                    onClick={() => toggleLike(false)}
                    aria-label={isLiked ? "Unlike dish" : "Like dish"}
                    className="cursor-pointer flex items-center gap-1 text-[#332d29]"
                  >
                    <Heart
                      className={`w-4 h-4 transition-colors ${
                        isLiked
                          ? "text-[#d6493e] fill-[#d6493e]"
                          : "text-[#5c5248] hover:text-[#d6493e]"
                      }`}
                    />
                  </motion.button>
                  <MessageCircle className="w-4 h-4 text-[#5c5248]" />
                </div>

                {/* Carousel Dots */}
                <div className="flex items-center gap-1.5">
                  {dishes.map((d, i) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setActiveIdx(i)}
                      aria-label={`View ${d.name}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        i === activeIdx
                          ? "w-3.5 bg-[#c87d65]"
                          : "w-1.5 bg-[#dcd3c4] hover:bg-[#bfa98c]"
                      }`}
                    />
                  ))}
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.8 }}
                  onClick={toggleSave}
                  aria-label={isSaved ? "Remove bookmark" : "Save dish"}
                  className="cursor-pointer"
                >
                  <Bookmark
                    className={`w-4 h-4 transition-colors ${
                      isSaved
                        ? "text-[#c87d65] fill-[#c87d65]"
                        : "text-[#5c5248] hover:text-[#c87d65]"
                    }`}
                  />
                </motion.button>
              </div>

              <div className="text-[11px] font-bold text-[#1d1d1f]">
                {currentDish.baseLikes + (isLiked ? 1 : 0)} likes
              </div>

              <p className="text-[11px] text-[#4a4037] leading-snug truncate">
                <span className="font-bold text-[#1d1d1f] mr-1">{profile.foodHandle}</span>
                {currentDish.igCaption}
              </p>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Clean Open-Paper Story */}
        <div className="md:col-span-5 flex flex-col justify-center space-y-3.5 text-left">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentDish.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-3.5"
            >
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#c87d65] block">
                  03 · Favourite Food • {currentDish.nativeName}
                </span>
                <h3 className="font-display-sans text-2xl sm:text-4xl font-extrabold text-[#1d1d1f] tracking-tight mt-1">
                  {currentDish.name}
                </h3>
                {/* Go-to Spot Location Card (opens Google Maps) */}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${currentDish.favoriteSpot} Singapore`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  title={`Open ${currentDish.favoriteSpot} in Google Maps`}
                  className="group mt-3 inline-flex max-w-full items-center gap-3 transition-transform duration-200 active:scale-[0.98]"
                >
                  <span className="relative flex items-center justify-center w-9 h-9 shrink-0">
                    {/* Soft radar pulse */}
                    <span className="absolute inset-0 rounded-full bg-[#d6493e]/30 animate-ping motion-reduce:animate-none" />
                    <span className="relative flex items-center justify-center w-9 h-9 rounded-full bg-[#d6493e] shadow-sm">
                      <motion.span
                        animate={{ y: [0, -2.5, 0] }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                        className="flex"
                      >
                        <MapPin className="w-4 h-4 text-white" />
                      </motion.span>
                    </span>
                  </span>

                  <span className="min-w-0 leading-tight">
                    <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[#a0785f]">
                      Go-to spot
                    </span>
                    <span className="block text-sm sm:text-base font-bold text-[#1d1d1f] leading-snug underline decoration-[#c87d65]/0 decoration-2 underline-offset-4 transition-colors group-hover:decoration-[#c87d65]">
                      {currentDish.favoriteSpot}
                      <ArrowUpRight className="inline-block w-3.5 h-3.5 ml-1 -mt-0.5 text-[#c87d65] opacity-60 transition-all group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </span>
                </a>
              </div>

              <p className="text-sm sm:text-base text-[#5c5248] leading-relaxed max-w-md">
                {currentDish.description}
              </p>

              <p className="text-sm sm:text-base text-[#4a4037] italic font-editorial-serif leading-relaxed max-w-md">
                &ldquo;{currentDish.tastingNote}&rdquo;
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
