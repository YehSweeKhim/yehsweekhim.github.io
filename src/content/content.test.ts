import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { profile } from "./profile";
import { milestones } from "./journey";
import { polaroids, channels, dishes } from "./offDuty";
import { badge } from "./badge";

const PUBLIC_DIR = join(__dirname, "..", "..", "public");
const WEB_IMAGE = /\.(jpe?g|png|webp|avif)$/i;

const imageSources = [
  ...polaroids.map((p) => p.imageSrc),
  ...channels.map((c) => c.imageSrc),
  ...dishes.map((d) => d.imageSrc),
  badge.photoSrc,
];

const uniqueIds = (ids: string[]) => new Set(ids).size === ids.length;

describe("site content", () => {
  it.each(imageSources)("%s exists in public/ and is a browser-safe image format", (src) => {
    expect(src.startsWith("/")).toBe(true);
    expect(src).toMatch(WEB_IMAGE);
    expect(existsSync(join(PUBLIC_DIR, src))).toBe(true);
  });

  it.each(Object.entries(profile.socials))("%s link is https and points at a profile, not a homepage", (_, url) => {
    const parsed = new URL(url);
    expect(parsed.protocol).toBe("https:");
    expect(parsed.pathname.replace(/\/$/, "").length).toBeGreaterThan(1);
  });

  it("has a valid contact email", () => {
    expect(profile.email).toMatch(/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i);
  });

  it("uses unique ids within every list", () => {
    expect(uniqueIds(milestones.map((m) => m.chapter))).toBe(true);
    expect(uniqueIds(polaroids.map((p) => p.id))).toBe(true);
    expect(uniqueIds(channels.map((c) => c.id))).toBe(true);
    expect(uniqueIds(dishes.map((d) => d.id))).toBe(true);
  });

  it("gives every milestone a summary, highlights and tags", () => {
    for (const m of milestones) {
      expect(m.summary.length).toBeGreaterThan(0);
      expect(m.highlights.length).toBeGreaterThan(0);
      expect(m.tags.length).toBeGreaterThan(0);
    }
  });

  it("gives every dish a go-to spot", () => {
    for (const d of dishes) expect(d.favoriteSpot.trim().length).toBeGreaterThan(0);
  });
});
