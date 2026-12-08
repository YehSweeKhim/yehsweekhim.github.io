"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { MotionConfig } from "framer-motion";

export type ThemeId = "warm-beige" | "matcha-linen" | "editorial-slate" | "nocturne";

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  swatches: string[];
  bg: string;
  surface: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentSecondary: string;
  watercolorColors: string[];
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  "warm-beige": {
    id: "warm-beige",
    name: "Warm Ecru & Terracotta",
    swatches: ["#F7F4EF", "#C87D65", "#9FA89A", "#332D29"],
    bg: "#F7F4EF",
    surface: "#FFFFFF",
    border: "#E7DFD5",
    textPrimary: "#332D29",
    textSecondary: "#7A7067",
    accent: "#C87D65", // Terracotta
    accentSecondary: "#8E9B89", // Sage Green
    watercolorColors: [
      "rgba(200, 125, 101, 0.17)",
      "rgba(244, 224, 158, 0.24)",
      "rgba(159, 168, 154, 0.15)",
      "rgba(229, 220, 208, 0.24)",
    ],
  },
  "matcha-linen": {
    id: "matcha-linen",
    name: "Kyoto Linen & Matcha",
    swatches: ["#F4F0E8", "#4A6B56", "#C29B38", "#232B25"],
    bg: "#F4F0E8",
    surface: "#FFFFFF",
    border: "#E2DCD1",
    textPrimary: "#232B25",
    textSecondary: "#657368",
    accent: "#4A6B56", // Matcha
    accentSecondary: "#C29B38", // Ochre
    watercolorColors: ["rgba(74, 107, 86, 0.18)", "rgba(194, 155, 56, 0.15)", "rgba(234, 229, 219, 0.3)"],
  },
  "editorial-slate": {
    id: "editorial-slate",
    name: "Coastal Sand & Cobalt",
    swatches: ["#FAF8F5", "#0071E3", "#6B7A8F", "#1D1D1F"],
    bg: "#FAF8F5",
    surface: "#FFFFFF",
    border: "#E5E1D8",
    textPrimary: "#1D1D1F",
    textSecondary: "#6E6E73",
    accent: "#0071E3", // Apple Cobalt
    accentSecondary: "#6B7A8F", // Slate Blue
    watercolorColors: ["rgba(0, 113, 227, 0.15)", "rgba(107, 122, 143, 0.15)", "rgba(226, 221, 213, 0.3)"],
  },
  "nocturne": {
    id: "nocturne",
    name: "Editorial Obsidian",
    swatches: ["#141416", "#2997FF", "#D4AF37", "#F5F5F7"],
    bg: "#141416",
    surface: "#1E1E22",
    border: "#2E2E34",
    textPrimary: "#F5F5F7",
    textSecondary: "#9E9EA7",
    accent: "#2997FF",
    accentSecondary: "#D4AF37",
    watercolorColors: ["rgba(41, 151, 255, 0.18)", "rgba(212, 175, 55, 0.14)", "rgba(46, 46, 52, 0.3)"],
  },
};

interface ThemeContextType {
  theme: ThemeConfig;
  setThemeId: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: THEMES["warm-beige"],
  setThemeId: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeId] = useState<ThemeId>("warm-beige");

  useEffect(() => {
    const saved = localStorage.getItem("portfolio_theme_id") as ThemeId;
    if (saved && THEMES[saved]) {
      setThemeId(saved);
    }
  }, []);

  const handleSetTheme = (id: ThemeId) => {
    setThemeId(id);
    localStorage.setItem("portfolio_theme_id", id);
  };

  const currentTheme = THEMES[themeId] || THEMES["warm-beige"];

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--bg-canvas", currentTheme.bg);
    root.style.setProperty("--bg-surface", currentTheme.surface);
    root.style.setProperty("--border-color", currentTheme.border);
    root.style.setProperty("--text-primary", currentTheme.textPrimary);
    root.style.setProperty("--text-secondary", currentTheme.textSecondary);
    root.style.setProperty("--accent-primary", currentTheme.accent);
    root.style.setProperty("--accent-secondary", currentTheme.accentSecondary);
  }, [currentTheme]);

  return (
    <ThemeContext.Provider value={{ theme: currentTheme, setThemeId: handleSetTheme }}>
      <MotionConfig reducedMotion="user">
        <div
          style={{
            backgroundColor: currentTheme.bg,
            color: currentTheme.textPrimary,
            transition: "background-color 0.4s ease, color 0.4s ease",
          }}
          className="min-h-screen"
        >
          {children}
        </div>
      </MotionConfig>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
