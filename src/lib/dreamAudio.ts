// Shared singleton HTML5 Audio controller for the site's song ("Dream" — LISA)
import { song } from "@/content/music";

export interface DreamAudioState {
  isPlaying: boolean;
  isStopped: boolean;
  currentTime: number;
  duration: number;
}

type Listener = (state: DreamAudioState) => void;

class DreamAudioController {
  private audio: HTMLAudioElement | null = null;
  private listeners = new Set<Listener>();
  private desiredPlaying = true;
  private stopped = false;
  private gestureBound = false;

  attachElement(el: HTMLAudioElement | null) {
    if (!el || this.audio === el) return;
    this.audio = el;
    el.loop = true;
    el.volume = 0.55;

    const notify = () => this.emit();
    el.addEventListener("play", notify);
    el.addEventListener("pause", notify);
    el.addEventListener("timeupdate", notify);
    el.addEventListener("loadedmetadata", notify);
    el.addEventListener("durationchange", notify);

    if (this.desiredPlaying) {
      this.tryAutoplay();
    }
  }

  private init() {
    if (this.audio || typeof window === "undefined") return;
    const existing = document.getElementById("ysk-dream-audio") as HTMLAudioElement | null;
    if (existing) {
      this.attachElement(existing);
      return;
    }

    const el = new Audio(song.src);
    el.autoplay = true;
    this.attachElement(el);
  }

  private tryAutoplay() {
    if (!this.audio) return;
    this.audio.muted = false;
    const p = this.audio.play();
    if (p !== undefined) {
      p.then(() => {
        this.emit();
      }).catch(() => {
        // Browser blocked unmuted cold-tab autoplay; arm capture-phase instant unlock
        this.bindFirstGesture();
      });
    }
  }

  private bindFirstGesture() {
    if (this.gestureBound || typeof window === "undefined") return;
    this.gestureBound = true;

    const resume = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("[data-vinyl-player]")) {
        return;
      }

      if (!this.desiredPlaying || !this.audio) {
        cleanup();
        return;
      }

      this.audio.muted = false;
      this.audio
        .play()
        .then(() => {
          cleanup();
          this.emit();
        })
        .catch(() => {
          // Keep listener active until an activation-eligible gesture fires
        });
    };

    const cleanup = () => {
      window.removeEventListener("pointerdown", resume, true);
      window.removeEventListener("mousedown", resume, true);
      window.removeEventListener("click", resume, true);
      window.removeEventListener("keydown", resume, true);
      window.removeEventListener("touchstart", resume, true);
      this.gestureBound = false;
    };

    // Capture phase ensures Three.js / Canvas stopPropagation() never blocks unlocking audio
    window.addEventListener("pointerdown", resume, true);
    window.addEventListener("mousedown", resume, true);
    window.addEventListener("click", resume, true);
    window.addEventListener("keydown", resume, true);
    window.addEventListener("touchstart", resume, true);
  }

  private emit() {
    const snapshot = this.getState();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  getState(): DreamAudioState {
    if (!this.audio) {
      return {
        isPlaying: this.desiredPlaying,
        isStopped: this.stopped,
        currentTime: 0,
        duration: 308.78,
      };
    }
    return {
      isPlaying: this.desiredPlaying,
      isStopped: this.stopped && !this.desiredPlaying,
      currentTime: this.audio.currentTime || 0,
      duration:
        Number.isFinite(this.audio.duration) && this.audio.duration > 0
          ? this.audio.duration
          : 308.78,
    };
  }

  // Does not touch the audio element: the 4.7 MB track is attached later (see CornerVinylPlayer)
  // so it never competes with the lanyard and images for bandwidth on first load.
  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  toggle() {
    this.init();
    if (!this.audio) return;

    // If browser held back initial unmuted autoplay, first click on vinyl starts playing sound immediately
    if (this.audio.paused && this.desiredPlaying) {
      this.stopped = false;
      this.audio.muted = false;
      this.audio.play().catch(() => {});
      this.emit();
      return;
    }

    if (this.desiredPlaying) {
      this.desiredPlaying = false;
      this.stopped = false;
      this.audio.pause();
    } else {
      this.desiredPlaying = true;
      this.stopped = false;
      this.audio.muted = false;
      this.audio.play().catch(() => {
        this.bindFirstGesture();
      });
    }
    this.emit();
  }

  stop() {
    this.init();
    if (!this.audio) return;
    this.desiredPlaying = false;
    this.stopped = true;
    this.audio.pause();
    this.audio.currentTime = 0;
    this.emit();
  }

  seekToRatio(ratio: number) {
    this.init();
    if (!this.audio) return;
    const clamped = Math.max(0, Math.min(1, ratio));
    const dur =
      Number.isFinite(this.audio.duration) && this.audio.duration > 0
        ? this.audio.duration
        : 308.78;
    this.audio.currentTime = clamped * dur;
    this.emit();
  }
}

export const dreamAudio = new DreamAudioController();

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}
