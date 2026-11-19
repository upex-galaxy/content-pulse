import { describe, expect, it } from 'bun:test';

import { areaPath, heatLevel, linearScale, linePath, sampleIndexes } from './chart-scale';

describe('chart scale', () => {
  it('builds nice ticks from zero', () => {
    expect(linearScale([0, 37, 81])).toEqual({ min: 0, max: 100, ticks: [0, 25, 50, 75, 100] });
  });

  it('handles a flat series', () => {
    expect(linearScale([0, 0])).toEqual({ min: 0, max: 1, ticks: [0, 1] });
  });

  it('draws a path across the full width', () => {
    expect(linePath([0, 50, 100], { min: 0, max: 100 })).toBe('M0.000,100.000 L50.000,50.000 L100.000,0.000');
    expect(areaPath([0, 100], { min: 0, max: 100 })).toBe('M0.000,100.000 L100.000,0.000 L100,100.000 L0,100.000 Z');
  });

  it('maps heatmap values to levels with zero kept empty', () => {
    expect(heatLevel({ value: 0, max: 1, levels: 6 })).toBe(0);
    expect(heatLevel({ value: 0.01, max: 1, levels: 6 })).toBe(1);
    expect(heatLevel({ value: 1, max: 1, levels: 6 })).toBe(5);
  });

  it('samples label positions including both ends', () => {
    expect(sampleIndexes(30, 4)).toEqual([0, 10, 19, 29]);
    expect(sampleIndexes(3, 6)).toEqual([0, 1, 2]);
  });
});
