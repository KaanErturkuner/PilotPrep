/**
 * Timestamp-based timer. The remaining time is computed from Date.now(), never from
 * counting ticks, so a hidden tab or locked phone still shows the right value (03 §7).
 */
export interface Clock {
  now(): number;
}

export const systemClock: Clock = { now: () => Date.now() };

export interface Timer {
  start(): void;
  pause(): void;
  isRunning(): boolean;
  elapsedMs(): number;
  remainingMs(durationMs: number): number;
}

export function createTimer(clock: Clock = systemClock): Timer {
  let accumulated = 0;
  let startedAt: number | null = null;

  const elapsed = () => accumulated + (startedAt === null ? 0 : clock.now() - startedAt);

  return {
    start() {
      if (startedAt === null) startedAt = clock.now();
    },
    pause() {
      if (startedAt !== null) {
        accumulated += clock.now() - startedAt;
        startedAt = null;
      }
    },
    isRunning: () => startedAt !== null,
    elapsedMs: elapsed,
    remainingMs: (durationMs: number) => Math.max(0, durationMs - elapsed()),
  };
}
