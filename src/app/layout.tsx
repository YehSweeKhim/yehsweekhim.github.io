import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Fraunces, Fredoka, Kalam, Shrikhand } from "next/font/google";
import "./globals.css";
import { profile } from "@/content/profile";
import { badge } from "@/content/badge";

// Downloaded at build time and served from this site; globals.css refers to them by CSS variable
const displayFont = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], variable: "--font-display" });
const serifFont = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz", "SOFT"], variable: "--font-serif" });
const handwrittenFont = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-handwritten" });
const playfulFont = Fredoka({ subsets: ["latin"], variable: "--font-playful" });
const vinylFont = Shrikhand({ subsets: ["latin"], weight: "400", variable: "--font-vinyl" });

const fontVariables = [displayFont, serifFont, handwrittenFont, playfulFont, vinylFont]
  .map((font) => font.variable)
  .join(" ");

// Tab title + search/social description come from the content module (same grounded copy as the hero)
export const metadata: Metadata = {
  title: `${profile.name} | ${profile.role}`,
  description: profile.hero.intro,
  keywords: [profile.name, profile.role, profile.location, "React", "Spring Boot", "AWS"],
  authors: [{ name: profile.name }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf9f5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontVariables}>
      <head>
        {/* Lanyard badge photo is above the fold: fetch it first so the badge never paints without it */}
        <link rel="preload" as="image" href={badge.photoSrc} fetchPriority="high" />
      </head>
      <body className="bg-[#fbf9f5] text-[#1d1d1f] min-h-screen antialiased selection:bg-[#c87d65] selection:text-white">
        {children}
      </body>
    </html>
  );
}
