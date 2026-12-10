import { describe, it, expect, beforeEach, vi } from "vitest";

/** Just enough of an <audio> element for the controller. */
function fakeAudio() {
  return {
    paused: true,
    muted: false,
    currentTime: 0,
    duration: 100,
    addEventListener() {},
    play() {
      this.paused = false;
      return Promise.resolve();
    },
    pause() {
      this.paused = true;
    },
  };
}

describe("dreamAudio", () => {
  let el: ReturnType<typeof fakeAudio>;
  let dreamAudio: (typeof import("./dreamAudio"))["dreamAudio"];

  beforeEach(async () => {
    vi.resetModules();
    el = fakeAudio();
    vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {} });
    vi.stubGlobal("document", { getElementById: () => el });
    ({ dreamAudio } = await import("./dreamAudio"));
  });

  const attach = () => dreamAudio.attachElement(el as unknown as HTMLAudioElement);

  it("starts playing as soon as the element is attached", () => {
    attach();
    expect(el.paused).toBe(false);
  });

  it("pauses and resumes on toggle", () => {
    attach();
    dreamAudio.toggle();
    expect(el.paused).toBe(true);
    expect(dreamAudio.getState().isPlaying).toBe(false);
    dreamAudio.toggle();
    expect(el.paused).toBe(false);
    expect(dreamAudio.getState().isPlaying).toBe(true);
  });

  it("starts the song when the browser blocked autoplay", () => {
    attach();
    el.paused = true;
    dreamAudio.toggle();
    expect(el.paused).toBe(false);
  });

  it("starts the song on a click that arrives before the element is attached", () => {
    dreamAudio.toggle();
    expect(el.paused).toBe(false);
    expect(dreamAudio.getState().isPlaying).toBe(true);
  });

  it("rewinds on stop", () => {
    attach();
    el.currentTime = 42;
    dreamAudio.stop();
    expect(el.paused).toBe(true);
    expect(el.currentTime).toBe(0);
    expect(dreamAudio.getState().isStopped).toBe(true);
  });
});
