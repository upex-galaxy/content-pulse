import type { DateRange } from '@platform/filter';

import { DATASET_WINDOW, selectMetricValue } from '@adapters/mock-data';
import { addDays } from '@platform/dates';
import { PLATFORM_IDS } from '@platform/platforms';
import { describe, expect, it } from 'bun:test';

import {
  buildPeriodComparison,
  buildPlatformComparison,
  COMPARE_METRICS,
  MAX_SERIES,
  MIN_SERIES,
  parseCompareParams,
  resolveSeries,
  toggleSeries,
  writeCompareParams,
} from './model';

function rangeOfDays(days: number): DateRange {
  return { from: addDays(DATASET_WINDOW.end, -(days - 1)), to: DATASET_WINDOW.end, days };
}

const all = [...PLATFORM_IDS];

describe('parseCompareParams', () => {
  it('falls back to platforms mode and reach', () => {
    const parsed = parseCompareParams(new URLSearchParams());
    expect(parsed).toEqual({ mode: 'platforms', series: null, metric: 'reach' });
  });

  it('reads mode, series and metric', () => {
    const parsed = parseCompareParams(new URLSearchParams('mode=periods&series=tiktok,youtube&metric=impressions'));
    expect(parsed.mode).toBe('periods');
    expect(parsed.series).toEqual(['youtube', 'tiktok']);
    expect(parsed.metric).toBe('impressions');
  });

  it('ignores an unknown mode, metric outside the catalog and unknown platforms', () => {
    const parsed = parseCompareParams(new URLSearchParams('mode=weeks&metric=followers&series=myspace,youtube,youtube'));
    expect(parsed.mode).toBe('platforms');
    expect(parsed.metric).toBe('reach');
    expect(parsed.series).toEqual(['youtube']);
  });

  it('keeps an empty series list as null so the default applies', () => {
    expect(parseCompareParams(new URLSearchParams('series=myspace')).series).toBeNull();
  });
});

describe('resolveSeries', () => {
  it('defaults to the global platforms', () => {
    expect(resolveSeries({ series: null, fallback: ['youtube', 'tiktok'], enabled: all })).toEqual(['youtube', 'tiktok']);
  });

  it('caps the default and the explicit list at four', () => {
    expect(resolveSeries({ series: null, fallback: all, enabled: all })).toHaveLength(MAX_SERIES);
    expect(resolveSeries({ series: [...all], fallback: all, enabled: all })).toHaveLength(MAX_SERIES);
  });

  it('drops platforms that are not enabled', () => {
    expect(resolveSeries({ series: ['youtube', 'tiktok'], fallback: all, enabled: ['youtube', 'instagram'] })).toEqual(['youtube']);
  });
});

describe('toggleSeries', () => {
  it('adds in platform order', () => {
    expect(toggleSeries(['tiktok', 'youtube'], 'instagram')).toEqual(['youtube', 'instagram', 'tiktok']);
  });

  it('refuses a fifth series', () => {
    const four = all.slice(0, 4);
    expect(toggleSeries(four, all[4])).toEqual(four);
  });

  it('removes a selected one but keeps at least one', () => {
    expect(toggleSeries(['youtube', 'tiktok'], 'tiktok')).toEqual(['youtube']);
    expect(toggleSeries(['youtube'], 'youtube')).toEqual(['youtube']);
  });
});

describe('writeCompareParams', () => {
  it('writes mode, series and metric and keeps other params', () => {
    const next = writeCompareParams(new URLSearchParams('range=30d&platforms=youtube,tiktok'), { mode: 'platforms', series: ['youtube', 'tiktok'], metric: 'reach' });
    expect(next.get('range')).toBe('30d');
    expect(next.get('mode')).toBe('platforms');
    expect(next.get('series')).toBe('youtube,tiktok');
    expect(next.get('metric')).toBe('reach');
  });

  it('round trips through parse', () => {
    const state = { mode: 'periods' as const, series: ['instagram', 'tiktok'] as const, metric: 'engagements' as const };
    const parsed = parseCompareParams(writeCompareParams(new URLSearchParams(), { ...state, series: [...state.series] }));
    expect(parsed).toEqual({ ...state, series: [...state.series] });
  });
});

describe('buildPlatformComparison', () => {
  const range = rangeOfDays(30);
  const platforms = ['youtube', 'instagram', 'tiktok'] as const;
  const result = buildPlatformComparison({ metric: 'reach', range, platforms });

  it('has one row per platform with one value per day', () => {
    expect(result.rows.map(row => row.key)).toEqual([...platforms]);
    expect(result.days).toHaveLength(30);
    for (const row of result.rows) {
      expect(row.values).toHaveLength(30);
    }
  });

  it('totals match the engine and the average divides by the days', () => {
    for (const row of result.rows) {
      const total = selectMetricValue({ metric: 'reach', range, platforms: [row.key] });
      expect(row.total).toBe(total);
      expect(row.average).toBeCloseTo(total / 30, 6);
    }
  });

  it('measures the delta against the first series', () => {
    expect(result.rows[0].delta).toBeNull();
    const first = result.rows[0].total;
    expect(result.rows[1].delta).toBeCloseTo((result.rows[1].total - first) / first, 9);
  });
});

describe('buildPeriodComparison', () => {
  it('returns the range against the previous window of the same length', () => {
    const range = rangeOfDays(30);
    const result = buildPeriodComparison({ metric: 'impressions', range, platforms: all });
    expect(result).not.toBeNull();
    expect(result!.previousRange.days).toBe(30);
    expect(result!.previousRange.to).toBe(addDays(range.from, -1));
    expect(result!.current.values).toHaveLength(30);
    expect(result!.previous.values).toHaveLength(30);
    expect(result!.current.total).toBe(selectMetricValue({ metric: 'impressions', range, platforms: all }));
    expect(result!.previous.total).toBe(selectMetricValue({ metric: 'impressions', range: result!.previousRange, platforms: all }));
    expect(result!.current.delta).toBeCloseTo((result!.current.total - result!.previous.total) / result!.previous.total, 9);
    expect(result!.previous.delta).toBeNull();
  });

  it('has no previous window for the full year', () => {
    expect(buildPeriodComparison({ metric: 'impressions', range: rangeOfDays(365), platforms: all })).toBeNull();
  });
});

describe('catalog', () => {
  it('offers the overview chart metrics', () => {
    expect(COMPARE_METRICS).toEqual(['reach', 'impressions', 'views', 'engagements', 'followersGained', 'profileVisits']);
    expect(MIN_SERIES).toBe(2);
  });
});
