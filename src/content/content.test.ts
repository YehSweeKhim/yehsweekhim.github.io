import { describe, it, expect } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { profile } from "./profile";
import { milestones } from "./journey";
import { polaroids, channels, dishes } from "./offDuty";
import { badge } from "./badge";
import { coffee } from "./coffee";
import { song } from "./music";
import { projects, resolveProjectLink } from "./projects";

const PUBLIC_DIR = join(__dirname, "..", "..", "public");
const WEB_IMAGE = /\.(jpe?g|png|webp|avif)$/i;

const imageSources = [
  ...polaroids.map((p) => p.imageSrc),
  ...channels.map((c) => c.imageSrc),
  ...dishes.map((d) => d.imageSrc),
  ...projects.flatMap((p) => (p.imageSrc ? [p.imageSrc] : [])),
  badge.photoSrc,
  profile.avatarSrc,
  coffee.emptySrc,
  coffee.fullSrc,
];

const publicJpegs = readdirSync(PUBLIC_DIR, { recursive: true, encoding: "utf8" }).filter((f) =>
  /\.jpe?g$/i.test(f),
);

/** True when the JPEG's EXIF block points to a GPS section (tag 0x8825). */
function hasGpsExif(file: Buffer) {
  const exif = file.indexOf("Exif\0\0", 0, "latin1");
  if (exif === -1) return false;
  const tiff = file.subarray(exif + 6);
  const little = tiff.toString("latin1", 0, 2) === "II";
  const u16 = (at: number) => (little ? tiff.readUInt16LE(at) : tiff.readUInt16BE(at));
  const u32 = (at: number) => (little ? tiff.readUInt32LE(at) : tiff.readUInt32BE(at));
  const ifd = u32(4);
  return Array.from({ length: u16(ifd) }, (_, i) => u16(ifd + 2 + i * 12)).includes(0x8825);
}

const uniqueIds = (ids: string[]) => new Set(ids).size === ids.length;

describe("site content", () => {
  it.each([coffee.pourSrc, coffee.burstSrc, song.src])("%s exists in public/", (src) => {
    expect(existsSync(join(PUBLIC_DIR, src))).toBe(true);
  });

  it.each(imageSources)("%s exists in public/ and is a browser-safe image format", (src) => {
    expect(src.startsWith("/")).toBe(true);
    expect(src).toMatch(WEB_IMAGE);
    expect(existsSync(join(PUBLIC_DIR, src))).toBe(true);
  });

  it.each(publicJpegs)("public/%s does not reveal where it was taken", (file) => {
    expect(hasGpsExif(readFileSync(join(PUBLIC_DIR, file)))).toBe(false);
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
    expect(uniqueIds(projects.map((p) => p.id))).toBe(true);
    expect(uniqueIds(projects.map((p) => p.num))).toBe(true);
  });

  it("gives every project valid copy and https links when present", () => {
    for (const p of projects) {
      expect(p.title.trim().length).toBeGreaterThan(0);
      expect(p.title.endsWith(".")).toBe(false);
      expect(p.summary.trim().length).toBeGreaterThan(0);
      if (p.status === "live") {
        expect(resolveProjectLink(p)).not.toBeNull();
      }
      if (p.repoUrl) {
        const parsed = new URL(p.repoUrl);
        expect(parsed.protocol).toBe("https:");
        expect(parsed.pathname.replace(/\/$/, "").length).toBeGreaterThan(1);
      }
      if (p.liveUrl) {
        const parsed = new URL(p.liveUrl);
        expect(parsed.protocol).toBe("https:");
      }
    }
  });

  it("resolves project links with liveUrl precedence and null when unset", () => {
    expect(resolveProjectLink({})).toBeNull();
    expect(
      resolveProjectLink({
        liveUrl: "https://mahjong.sweekhim.com",
        repoUrl: "https://github.com/YehSweeKhim/mahjong",
      }),
    ).toEqual({
      href: "https://mahjong.sweekhim.com",
      kind: "visit",
    });
  });

  it("classifies GitHub vs non-GitHub project links by hostname", () => {
    expect(
      resolveProjectLink({ repoUrl: "https://github.com/YehSweeKhim/skills" }),
    ).toEqual({
      href: "https://github.com/YehSweeKhim/skills",
      kind: "github",
    });
    expect(
      resolveProjectLink({ repoUrl: "https://www.github.com/YehSweeKhim/skills" }),
    ).toEqual({
      href: "https://www.github.com/YehSweeKhim/skills",
      kind: "github",
    });
    expect(
      resolveProjectLink({ repoUrl: "https://gitlab.com/YehSweeKhim/skills" }),
    ).toEqual({
      href: "https://gitlab.com/YehSweeKhim/skills",
      kind: "visit",
    });
    expect(
      resolveProjectLink({ liveUrl: "https://github.com.evil.example/phish" }),
    ).toEqual({
      href: "https://github.com.evil.example/phish",
      kind: "visit",
    });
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
