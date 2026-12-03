/**
 * Bubble Cadence — when a mini bunny says something.
 *
 * Rules shared by every talking bunny: never speak while moving (an open bubble closes the
 * moment it moves), wait `firstDelay` before the first line, show each bubble for `duration`
 * seconds, then wait a random gap in [min, max] before the next one. What to say and where
 * to draw the bubble stay with the caller.
 */

export interface BubbleCadenceOptions {
  /** Seconds of countdown before the first bubble */
  firstDelay: number;
  /** Seconds each bubble stays up */
  duration: number;
  /** Random pause between bubbles, in seconds */
  gap: [min: number, max: number];
  random?: () => number;
}

export interface BubbleTick {
  /** A new bubble opened on this tick — pick its text and keep the bunny sitting until it closes */
  started: boolean;
  visible: boolean;
  /** Seconds since the current bubble opened (0 when hidden) */
  elapsed: number;
  /** Seconds until the current bubble closes (0 when hidden) */
  remaining: number;
}

export interface BubbleCadence {
  tick(dt: number, moving: boolean): BubbleTick;
  /** Close any open bubble now (e.g. the bunny leaves its perch) */
  hide(): void;
  readonly duration: number;
}

export function createBubbleCadence({
  firstDelay,
  duration,
  gap: [minGap, maxGap],
  random = Math.random,
}: BubbleCadenceOptions): BubbleCadence {
  let nextIn = firstDelay;
  let timeLeft = 0;

  return {
    duration,
    tick(dt, moving) {
      let started = false;
      if (moving) {
        timeLeft = 0;
        nextIn -= dt;
      } else if (timeLeft > 0) {
        timeLeft = Math.max(0, timeLeft - dt);
      } else {
        nextIn -= dt;
        if (nextIn <= 0) {
          timeLeft = duration;
          nextIn = minGap + random() * (maxGap - minGap);
          started = true;
        }
      }
      const visible = timeLeft > 0;
      return { started, visible, elapsed: visible ? duration - timeLeft : 0, remaining: timeLeft };
    },
    hide() {
      timeLeft = 0;
    },
  };
}
