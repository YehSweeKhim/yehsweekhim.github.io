// Shared mini Mochi Red-Scarf Bunny pixel sprites & canvas renderer

export const MINI_BUNNY_PALETTE: Record<string, string> = {
  "1": "#332d29",
  w: "#ffffff",
  s: "#ebe3d7",
  p: "#e8a28e",
  n: "#d4745c",
  c: "#d6493e",
  t: "#b5352b",
};

export const MINI_BUNNY_HOP_1 = [
  ".....111...111.........",
  "....1wwp1.1pww1........",
  ".....1wwp1.1pww1.......",
  "......1wwp1.1pww1......",
  "......1wwp11pww1.......",
  ".......1wwp11pww1......",
  "........1ww11ww1.......",
  ".......11wwwwww11......",
  "......1wwwwwwwwww1.....",
  ".....1wwwwwwwwwwww1....",
  ".....1wwwwww1w1www1....",
  ".....1wwwwww111www1....",
  ".....1wwwwwppwwwwn1....",
  "..111.1wwwwwwwwww1.....",
  "..1cc11cccccccccc11....",
  "...1tccttttttttttc1....",
  "....111wwwwwwwwwww1....",
  "...1ww11wwwwwwwwwww1...",
  "....111swwwwwwwwwww1...",
  ".....1w1111111111ww1...",
  "....111..........111...",
];

export const MINI_BUNNY_HOP_2 = [
  "......111...111........",
  ".....1wwp1.1pww1.......",
  "......1wwp1.1pww1......",
  "......1wwp1.1pww1......",
  ".......1wwp11pww1......",
  ".......1wwp11pww1......",
  "........1ww11ww1.......",
  ".......11wwwwww11......",
  "......1wwwwwwwwww1.....",
  ".....1wwwwwwwwwwww1....",
  ".....1wwwwww1w1www1....",
  ".....1wwwwww111www1....",
  ".....1wwwwwppwwwwn1....",
  "......1wwwwwwwwww1.....",
  "...1111cccccccccc11....",
  "..1ccctttttttttttc1....",
  "..1t111wwwwwwwwwww1....",
  "...1ww1wwwwwwwwwww1....",
  "....111swwwwwwwwws1....",
  ".....1111111111111.....",
  ".......11.....11.......",
];

export const MINI_BUNNY_SIT = [
  "......111...111.......",
  ".....1wwp1.1pww1......",
  ".....1wwp1.1pww1......",
  "......1wwp1.1pww1.....",
  "......1wwp1.1pww1.....",
  ".......1wwp11pww1.....",
  ".......1wwp11pww1.....",
  "........1ww11ww1......",
  ".......11wwwwww11.....",
  "......1wwwwwwwwww1....",
  ".....1wwwwwwwwwwww1...",
  ".....1wwwwww1w1www1...",
  ".....1wwwwww111www1...",
  ".....1wwwwwppwwwwn1...",
  "......1wwwwwwwwww1....",
  ".....11cccccccccc11...",
  "....1ccctttttttttc1...",
  "...1ct11wwwwwwwww1....",
  "...111.1wwwwwwwwww1...",
  "....1ww1wwwwwwwwww1...",
  "....1ww1swwwwwwwws1...",
  ".....111111..11111....",
  ".......11......11.....",
];

export interface DrawSpriteOptions {
  /** Size of one sprite pixel in canvas units */
  px: number;
  palette: Record<string, string>;
  /** Mirror horizontally within the sprite's own width */
  flipX?: boolean;
  /** Round positions to whole canvas pixels (crisp pixel art at integer-ish scales) */
  snap?: boolean;
}

/**
 * Paint a character-grid pixel sprite. Each row is a string; "." is transparent and every
 * other character is looked up in `palette` (unknown characters are skipped).
 */
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  sprite: readonly string[],
  x: number,
  y: number,
  { px, palette, flipX = false, snap = false }: DrawSpriteOptions
) {
  const size = Math.ceil(px);
  for (let r = 0; r < sprite.length; r++) {
    const line = sprite[r];
    for (let c = 0; c < line.length; c++) {
      const ch = line[c];
      if (ch === ".") continue;
      const color = palette[ch];
      if (!color) continue;
      const col = flipX ? line.length - 1 - c : c;
      const rx = x + col * px;
      const ry = y + r * px;
      ctx.fillStyle = color;
      ctx.fillRect(snap ? Math.round(rx) : rx, snap ? Math.round(ry) : ry, size, size);
    }
  }
}

/** Clear a mini-bunny canvas and draw one frame, feet on the bottom edge. */
export function renderMiniBunnyFrame(
  ctx: CanvasRenderingContext2D,
  sprite: readonly string[],
  width: number,
  height: number,
  px: number,
  dpr: number,
  facingLeft: boolean
) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  if (facingLeft) {
    // Mirror across the whole canvas (not just the sprite) so the bunny stays put when turning
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  drawSprite(ctx, sprite, 0, height - sprite.length * px, { px, palette: MINI_BUNNY_PALETTE });
  ctx.restore();
}
