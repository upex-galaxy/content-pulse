import { describe, expect, it } from 'bun:test';

import { addDays, diffDays, eachDay, isIsoDate, startOfWeek } from './dates';

describe('dates', () => {
  it('rejects impossible and malformed dates', () => {
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isIsoDate('2026-2-3')).toBe(false);
    expect(isIsoDate('2026-02-28')).toBe(true);
  });

  it('adds days across month and year ends', () => {
    expect(addDays('2025-12-31', 1)).toBe('2026-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('counts days between two dates', () => {
    expect(diffDays('2026-01-01', '2026-01-31')).toBe(30);
    expect(eachDay('2026-01-30', '2026-02-02')).toEqual(['2026-01-30', '2026-01-31', '2026-02-01', '2026-02-02']);
  });

  it('starts the week on the chosen day', () => {
    expect(startOfWeek('2026-11-19', 'monday')).toBe('2026-11-16');
    expect(startOfWeek('2026-11-19', 'sunday')).toBe('2026-11-15');
  });
});
