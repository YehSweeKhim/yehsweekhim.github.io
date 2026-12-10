/** Which key presses the bunny game takes. Everything else is left to the page. */

export interface BunnyKeyContext {
  /** A link, button or form field has focus, so the key belongs to it. */
  onControl: boolean;
  playing: boolean;
  nearTop: boolean;
  onScreen: boolean;
}

export function bunnyKeyAction(
  code: string,
  { onControl, playing, nearTop, onScreen }: BunnyKeyContext,
): "hop" | "duck" | null {
  if (onControl) return null;
  if (code === "Space" || code === "ArrowUp") {
    return (playing ? onScreen : nearTop) ? "hop" : null;
  }
  if (code === "ArrowDown" && playing && onScreen) return "duck";
  return null;
}
