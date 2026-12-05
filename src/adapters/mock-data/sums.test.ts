import { describe, expect, it } from 'bun:test';

import { combineSums, emptySums, metricFromSums } from './sums';

describe('sums', () => {
  it('combineSums adds flow fields and keeps the last day followers', () => {
    const first = { ...emptySums(), followers: 100, reach: 10, likes: 2 };
    const second = { ...emptySums(), followers: 120, reach: 5, likes: 3 };
    const total = combineSums([first, second]);
    expect(total.reach).toBe(15);
    expect(total.likes).toBe(5);
    expect(total.followers).toBe(120);
  });

  it('combineSums of no days is all zeros', () => {
    expect(combineSums([])).toEqual(emptySums());
  });

  it('metricFromSums returns zero rates when the denominator is zero', () => {
    const sums = { ...emptySums(), likes: 4, clicks: 2 };
    expect(metricFromSums('engagementRate', sums)).toBe(0);
    expect(metricFromSums('ctr', sums)).toBe(0);
    expect(metricFromSums('engagements', sums)).toBe(4);
  });
});
