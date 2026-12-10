import { describe, it, expect } from "vitest";
import { bunnyKeyAction } from "./bunnyKeys";

const atTop = { onControl: false, playing: false, nearTop: true, onScreen: true };

describe("bunnyKeyAction", () => {
  it.each(["Space", "ArrowUp"])("%s starts a game at the top of the page", (code) => {
    expect(bunnyKeyAction(code, atTop)).toBe("hop");
  });

  it("leaves keys alone when a link, button or field is focused", () => {
    expect(bunnyKeyAction("Space", { ...atTop, onControl: true })).toBeNull();
    expect(bunnyKeyAction("Space", { ...atTop, onControl: true, playing: true })).toBeNull();
  });

  it("does not start a game once the visitor has scrolled down", () => {
    expect(bunnyKeyAction("Space", { ...atTop, nearTop: false })).toBeNull();
  });

  it("controls a running game for as long as it is on screen", () => {
    const playing = { ...atTop, playing: true, nearTop: false };
    expect(bunnyKeyAction("Space", playing)).toBe("hop");
    expect(bunnyKeyAction("ArrowDown", playing)).toBe("duck");
  });

  it.each(["Space", "ArrowUp", "ArrowDown"])(
    "%s scrolls the page once a running game is off screen",
    (code) => {
      expect(
        bunnyKeyAction(code, { ...atTop, playing: true, nearTop: false, onScreen: false }),
      ).toBeNull();
    },
  );

  it("only ducks during a game", () => {
    expect(bunnyKeyAction("ArrowDown", atTop)).toBeNull();
  });

  it("ignores other keys", () => {
    expect(bunnyKeyAction("Enter", { ...atTop, playing: true })).toBeNull();
  });
});
