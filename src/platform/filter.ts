import type { IsoDate } from './dates';
import type { PlatformId } from './platforms';
import type { RangePreset } from './settings';

import { addDays, diffDays, isIsoDate, maxDate, minDate } from './dates';
import { isPlatformId, sortPlatforms } from './platforms';
import { RANGE_PRESETS } from './settings';

export type RangeKey = RangePreset | 'custom';

export interface GlobalFilter {
  range: RangeKey
  from?: IsoDate
  to?: IsoDate
  platforms: PlatformId[]
}

export interface FilterContext {
  defaultRange: RangePreset
  enabledPlatforms: PlatformId[]
  windowStart: IsoDate
  windowEnd: IsoDate
}

export interface ParsedFilter {
  filter: GlobalFilter
  changed: boolean
  clamped: boolean
}

export interface DateRange {
  from: IsoDate
  to: IsoDate
  days: number
}

export const FILTER_PARAM_KEYS = ['range', 'from', 'to', 'platforms'] as const;

export const RANGE_LABELS: Record<RangeKey, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
  '365d': 'Last 365 days',
  'custom': 'Custom range',
};

const PRESET_DAYS: Record<RangePreset, number> = { '7d': 7, '30d': 30, '90d': 90, '365d': 365 };

export interface ParamReader {
  get: (name: string) => string | null
  has: (name: string) => boolean
}

function isPreset(value: string): value is RangePreset {
  return (RANGE_PRESETS as readonly string[]).includes(value);
}

function parseRange(params: ParamReader, context: FilterContext) {
  const raw = params.get('range');
  const hasDates = params.has('from') || params.has('to');
  if (raw === null) {
    return { range: context.defaultRange, changed: hasDates, clamped: false } as const;
  }
  if (isPreset(raw)) {
    return { range: raw, changed: hasDates, clamped: false } as const;
  }
  const from = params.get('from');
  const to = params.get('to');
  if (raw !== 'custom' || !isIsoDate(from) || !isIsoDate(to) || from > to) {
    return { range: context.defaultRange, changed: true, clamped: false } as const;
  }
  const overlaps = to >= context.windowStart && from <= context.windowEnd;
  const clampedFrom = overlaps ? maxDate(from, context.windowStart) : context.windowStart;
  const clampedTo = overlaps ? minDate(to, context.windowEnd) : context.windowEnd;
  const clamped = clampedFrom !== from || clampedTo !== to;
  return { range: 'custom', from: clampedFrom, to: clampedTo, changed: clamped, clamped } as const;
}

function parsePlatforms(params: ParamReader, context: FilterContext) {
  const raw = params.get('platforms');
  if (raw === null) {
    return { platforms: [...context.enabledPlatforms], changed: false };
  }
  const parts = raw.split(',').filter(Boolean);
  const valid = sortPlatforms(parts.filter(isPlatformId).filter(id => context.enabledPlatforms.includes(id)));
  if (valid.length === 0) {
    return { platforms: [...context.enabledPlatforms], changed: true };
  }
  return { platforms: valid, changed: valid.join(',') !== raw };
}

export function parseFilter(params: ParamReader, context: FilterContext): ParsedFilter {
  const range = parseRange(params, context);
  const platforms = parsePlatforms(params, context);
  const filter: GlobalFilter = { range: range.range, platforms: platforms.platforms };
  if (range.range === 'custom') {
    filter.from = range.from;
    filter.to = range.to;
  }
  return { filter, changed: range.changed || platforms.changed, clamped: range.clamped };
}

export function applyFilterToParams(current: URLSearchParams, filter: GlobalFilter): URLSearchParams {
  const next = new URLSearchParams(current);
  for (const key of FILTER_PARAM_KEYS) {
    next.delete(key);
  }
  next.set('range', filter.range);
  if (filter.range === 'custom' && filter.from && filter.to) {
    next.set('from', filter.from);
    next.set('to', filter.to);
  }
  next.set('platforms', sortPlatforms(filter.platforms).join(','));
  return next;
}

export function pickFilterParams(current: URLSearchParams): string {
  const picked = new URLSearchParams();
  for (const key of FILTER_PARAM_KEYS) {
    const value = current.get(key);
    if (value !== null) {
      picked.set(key, value);
    }
  }
  const query = picked.toString().replace(/%2C/g, ',');
  return query ? `?${query}` : '';
}

export function toQueryString(params: URLSearchParams): string {
  const query = params.toString().replace(/%2C/g, ',');
  return query ? `?${query}` : '';
}

export function togglePlatform(filter: GlobalFilter, platform: PlatformId): GlobalFilter {
  const selected = filter.platforms.includes(platform);
  if (selected && filter.platforms.length === 1) {
    return filter;
  }
  const platforms = selected ? filter.platforms.filter(id => id !== platform) : sortPlatforms([...filter.platforms, platform]);
  return { ...filter, platforms };
}

export function resolveDateRange(filter: GlobalFilter, windowEnd: IsoDate): DateRange {
  if (filter.range === 'custom' && filter.from && filter.to) {
    return { from: filter.from, to: filter.to, days: diffDays(filter.from, filter.to) + 1 };
  }
  const days = PRESET_DAYS[filter.range === 'custom' ? '30d' : filter.range];
  return { from: addDays(windowEnd, -(days - 1)), to: windowEnd, days };
}

export function previousDateRange(range: DateRange, windowStart: IsoDate): DateRange | null {
  const to = addDays(range.from, -1);
  const from = addDays(range.from, -range.days);
  return from < windowStart ? null : { from, to, days: range.days };
}
