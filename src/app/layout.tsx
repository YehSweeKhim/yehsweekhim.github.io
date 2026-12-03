import type { Metadata, Viewport } from "next";
import "./globals.css";
import { profile } from "@/content/profile";
import { badge } from "@/content/badge";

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
  maximumScale: 1,
  themeColor: "#fbf9f5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Lanyard badge photo is above the fold: fetch it first so the badge never paints without it */}
        <link rel="preload" as="image" href={badge.photoSrc} fetchPriority="high" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Kalam:wght@400;700&family=Fredoka:wght@500;600;700&family=Fraunces:ital,opsz,SOFT,wght@0,9..144,100,600..700;1,9..144,100,500..600&family=Shrikhand&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#fbf9f5] text-[#1d1d1f] min-h-screen antialiased selection:bg-[#c87d65] selection:text-white">
        {children}
      </body>
    </html>
  );
}
