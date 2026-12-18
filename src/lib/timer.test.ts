import { describe, expect, it } from 'vitest';
import { createTimer, type Clock } from './timer';

function fakeClock(start = 0): Clock & { advance(ms: number): void } {
  let t = start;
  return {
    now: () => t,
    advance: (ms) => {
      t += ms;
    },
  };
}

describe('timer', () => {
  it('keeps counting correctly when the clock jumps (hidden tab)', () => {
    const clock = fakeClock();
    const timer = createTimer(clock);
    timer.start();
    clock.advance(30_000); // tab hidden for 30 s
    expect(timer.remainingMs(60_000)).toBe(30_000);
    clock.advance(40_000);
    expect(timer.remainingMs(60_000)).toBe(0);
  });

  it('does not count paused time', () => {
    const clock = fakeClock();
    const timer = createTimer(clock);
    timer.start();
    clock.advance(10_000);
    timer.pause();
    clock.advance(50_000);
    timer.start();
    clock.advance(5_000);
    expect(timer.elapsedMs()).toBe(15_000);
  });
});
