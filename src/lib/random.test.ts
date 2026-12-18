import { describe, expect, it } from 'vitest';
import { createRng, pick, shuffle } from './random';

describe('seeded rng', () => {
  it('is deterministic for a seed and stays in [0, 1)', () => {
    const a = createRng(42);
    const b = createRng(42);
    const seqA = Array.from({ length: 5 }, () => a());
    const seqB = Array.from({ length: 5 }, () => b());
    expect(seqA).toEqual(seqB);
    expect(seqA.every((x) => x >= 0 && x < 1)).toBe(true);
  });

  it('shuffle keeps all items', () => {
    const out = shuffle(createRng(7), [1, 2, 3, 4, 5]);
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('pick returns undefined for an empty list', () => {
    const none: number[] = [];
    expect(pick(createRng(1), none)).toBeUndefined();
  });
});
