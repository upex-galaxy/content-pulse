import { describe, expect, it } from 'bun:test';

import { formatCount, formatDate, formatDelta, formatDuration, formatMetric, formatPercent } from './format';

describe('formatCount', () => {
  it('uses the locale compact form when compact numbers are on', () => {
    expect(formatCount(1234567, { locale: 'de-DE', compact: true })).toBe('1,2 Mio.');
    expect(formatCount(1234567, { locale: 'en-US', compact: true })).toBe('1.2M');
  });

  it('groups digits by locale when compact numbers are off', () => {
    expect(formatCount(1234567, { locale: 'de-DE', compact: false })).toBe('1.234.567');
    expect(formatCount(1234567, { locale: 'en-US', compact: false })).toBe('1,234,567');
  });

  it('keeps small numbers whole in compact mode', () => {
    expect(formatCount(999, { locale: 'en-US', compact: true })).toBe('999');
  });
});

describe('formatDuration', () => {
  it('writes minutes and seconds under an hour', () => {
    expect(formatDuration(75)).toBe('1:15');
  });

  it('writes hours, minutes and seconds from an hour up', () => {
    expect(formatDuration(3725)).toBe('1:02:05');
  });
});

describe('formatPercent and formatDelta', () => {
  it('formats a ratio as a percent with one decimal', () => {
    expect(formatPercent(0.0345, { locale: 'en-US' })).toBe('3.5%');
  });

  it('signs a delta and names a missing comparison', () => {
    expect(formatDelta(0.123, { locale: 'en-US' })).toBe('+12.3%');
    expect(formatDelta(-0.05, { locale: 'en-US' })).toBe('-5.0%');
    expect(formatDelta(null, { locale: 'en-US' })).toBe('no comparison');
  });
});

describe('formatMetric', () => {
  it('routes by unit', () => {
    const options = { locale: 'en-US' as const, compact: false };
    expect(formatMetric(90, 'duration', options)).toBe('1:30');
    expect(formatMetric(12.34, 'hours', options)).toBe('12.3 h');
    expect(formatMetric(0.5, 'percent', options)).toBe('50.0%');
    expect(formatMetric(1500, 'count', options)).toBe('1,500');
  });
});

describe('formatDate', () => {
  it('formats an ISO date in UTC for the locale', () => {
    expect(formatDate('2026-08-01', { locale: 'en-US' })).toBe('Aug 1, 2026');
  });
});
