import { describe, it, expect } from "vitest";
import { drawSprite, MINI_BUNNY_HOP_1, MINI_BUNNY_HOP_2, MINI_BUNNY_SIT, MINI_BUNNY_PALETTE } from "./bunnySprite";

type Rect = [x: number, y: number, w: number, h: number, color: string];

function fakeCtx() {
  const rects: Rect[] = [];
  const ctx = {
    fillStyle: "",
    fillRect(x: number, y: number, w: number, h: number) {
      rects.push([x, y, w, h, ctx.fillStyle as string]);
    },
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, rects };
}

const sprite = ["1.", "a1"];
const palette = { "1": "#000", a: "#f00" };

describe("drawSprite", () => {
  it("paints one rect per non-transparent pixel at x + col*px, y + row*px", () => {
    const { ctx, rects } = fakeCtx();
    drawSprite(ctx, sprite, 10, 20, { px: 2, palette });
    expect(rects).toEqual([
      [10, 20, 2, 2, "#000"],
      [10, 22, 2, 2, "#f00"],
      [12, 22, 2, 2, "#000"],
    ]);
  });

  it("skips characters missing from the palette", () => {
    const { ctx, rects } = fakeCtx();
    drawSprite(ctx, ["z1"], 0, 0, { px: 1, palette });
    expect(rects).toEqual([[1, 0, 1, 1, "#000"]]);
  });

  it("mirrors columns within the sprite's own width when flipX is set", () => {
    const { ctx, rects } = fakeCtx();
    drawSprite(ctx, sprite, 10, 20, { px: 2, palette, flipX: true });
    expect(rects).toEqual([
      [12, 20, 2, 2, "#000"],
      [12, 22, 2, 2, "#f00"],
      [10, 22, 2, 2, "#000"],
    ]);
  });

  it("snaps positions to whole pixels and rounds sizes up when snap is set", () => {
    const { ctx, rects } = fakeCtx();
    drawSprite(ctx, ["1"], 0.4, 0.6, { px: 1.5, palette, snap: true });
    expect(rects).toEqual([[0, 1, 2, 2, "#000"]]);
  });
});

describe("shared bunny sprites", () => {
  it("are rectangular and only use colours from the mini palette", () => {
    for (const s of [MINI_BUNNY_HOP_1, MINI_BUNNY_HOP_2, MINI_BUNNY_SIT]) {
      expect(new Set(s.map((r) => r.length)).size).toBe(1);
      for (const ch of s.join("")) if (ch !== ".") expect(MINI_BUNNY_PALETTE[ch]).toBeDefined();
    }
  });
});
