import { createRng, hashString, mulberry32 } from '@adapters/mock-data/prng';

import { describe, expect, it } from 'bun:test';

describe('prng', () => {
  it('hashString is deterministic and separates different inputs', () => {
    expect(hashString('reach')).toBe(hashString('reach'));
    expect(hashString('reach')).not.toBe(hashString('views'));
    expect(hashString('')).toBe(2166136261);
  });

  it('mulberry32 repeats the same sequence for the same seed and stays in [0, 1)', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 100; i++) {
      const value = a();
      expect(value).toBe(b());
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('createRng.int stays inside the inclusive bounds', () => {
    const rng = createRng(7, 'ints');
    for (let i = 0; i < 200; i++) {
      const value = rng.int(3, 5);
      expect(value).toBeGreaterThanOrEqual(3);
      expect(value).toBeLessThanOrEqual(5);
    }
  });
});
