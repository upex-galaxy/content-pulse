import type { MetricId } from '@adapters/mock-data';
import type { DateRange } from '@platform/filter';
import type { PlatformId } from '@platform/platforms';

import { DATASET_WINDOW, selectMetricSeries, selectMetricValue } from '@adapters/mock-data';
import { previousDateRange } from '@platform/filter';
import { isPlatformId, sortPlatforms } from '@platform/platforms';

export type CompareMode = 'platforms' | 'periods';

export const MIN_SERIES = 2;
export const MAX_SERIES = 4;
export const DEFAULT_METRIC: MetricId = 'reach';
export const COMPARE_METRICS: readonly MetricId[] = ['reach', 'impressions', 'views', 'engagements', 'followersGained', 'profileVisits'];

export interface CompareParams {
  mode: CompareMode
  series: PlatformId[] | null
  metric: MetricId
}

export interface ResolvedCompare {
  mode: CompareMode
  series: PlatformId[]
  metric: MetricId
}

export interface SeriesRow<K extends string> {
  key: K
  values: number[]
  total: number
  average: number
  delta: number | null
}

export interface PlatformComparison {
  days: string[]
  rows: SeriesRow<PlatformId>[]
}

export interface PeriodComparison {
  days: string[]
  previousRange: DateRange
  current: SeriesRow<'current'>
  previous: SeriesRow<'previous'>
}

interface ComparisonQuery {
  metric: MetricId
  range: DateRange
  platforms: readonly PlatformId[]
}

interface ParamReader {
  get: (name: string) => string | null
}

function isCompareMetric(value: string | null): value is MetricId {
  return value !== null && (COMPARE_METRICS as readonly string[]).includes(value);
}

export function parseCompareParams(params: ParamReader): CompareParams {
  const mode: CompareMode = params.get('mode') === 'periods' ? 'periods' : 'platforms';
  const metric = params.get('metric');
  const listed = (params.get('series') ?? '').split(',').filter(isPlatformId);
  const unique = sortPlatforms([...new Set(listed)]);
  return { mode, series: unique.length > 0 ? unique : null, metric: isCompareMetric(metric) ? metric : DEFAULT_METRIC };
}

export function resolveSeries({ series, fallback, enabled }: { series: readonly PlatformId[] | null, fallback: readonly PlatformId[], enabled: readonly PlatformId[] }): PlatformId[] {
  const allowed = (series ?? fallback).filter(id => enabled.includes(id));
  return sortPlatforms(allowed).slice(0, MAX_SERIES);
}

export function toggleSeries(current: readonly PlatformId[], platform: PlatformId): PlatformId[] {
  if (current.includes(platform)) {
    return current.length === 1 ? [...current] : current.filter(id => id !== platform);
  }
  return current.length >= MAX_SERIES ? [...current] : sortPlatforms([...current, platform]);
}

export function writeCompareParams(current: URLSearchParams, state: ResolvedCompare): URLSearchParams {
  const next = new URLSearchParams(current);
  next.set('mode', state.mode);
  next.set('series', sortPlatforms(state.series).join(','));
  next.set('metric', state.metric);
  return next;
}

function summarize<K extends string>({ key, values, total, days }: { key: K, values: number[], total: number, days: number }): SeriesRow<K> {
  return { key, values, total, average: days > 0 ? total / days : 0, delta: null };
}

function deltaAgainst(total: number, base: number): number | null {
  return base === 0 ? null : (total - base) / base;
}

export function buildPlatformComparison({ metric, range, platforms }: ComparisonQuery): PlatformComparison {
  const { days, series } = selectMetricSeries({ metric, range, platforms, split: true });
  const rows = series.map(entry => summarize({
    key: entry.key as PlatformId,
    values: entry.values,
    total: selectMetricValue({ metric, range, platforms: [entry.key as PlatformId] }),
    days: range.days,
  }));
  const base = rows[0]?.total ?? 0;
  return { days, rows: rows.map((row, index) => (index === 0 ? row : { ...row, delta: deltaAgainst(row.total, base) })) };
}

export function buildPeriodComparison({ metric, range, platforms }: ComparisonQuery): PeriodComparison | null {
  const previousRange = previousDateRange(range, DATASET_WINDOW.start);
  if (!previousRange) {
    return null;
  }
  const current = selectMetricSeries({ metric, range, platforms });
  const previous = selectMetricSeries({ metric, range: previousRange, platforms });
  const currentTotal = selectMetricValue({ metric, range, platforms });
  const previousTotal = selectMetricValue({ metric, range: previousRange, platforms });
  return {
    days: current.days,
    previousRange,
    current: { ...summarize({ key: 'current', values: current.series[0].values, total: currentTotal, days: range.days }), delta: deltaAgainst(currentTotal, previousTotal) },
    previous: summarize({ key: 'previous', values: previous.series[0].values, total: previousTotal, days: previousRange.days }),
  };
}
