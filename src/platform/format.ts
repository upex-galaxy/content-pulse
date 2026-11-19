import type { IsoDate } from './dates';

import { parseIsoDate } from './dates';

export type NumberLocale = 'en-US' | 'de-DE' | 'fr-FR';

export type MetricUnit = 'count' | 'percent' | 'duration' | 'hours';

export interface FormatOptions {
  locale: NumberLocale
  compact: boolean
}

const formatterCache = new Map<string, Intl.NumberFormat>();

function numberFormat(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options);
    formatterCache.set(key, formatter);
  }
  return formatter;
}

export function formatCount(value: number, options: FormatOptions): string {
  if (options.compact && Math.abs(value) >= 1000) {
    return numberFormat(options.locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  }
  return numberFormat(options.locale, { maximumFractionDigits: 0 }).format(value);
}

export function formatPercent(ratio: number, options: Pick<FormatOptions, 'locale'>): string {
  return numberFormat(options.locale, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(ratio);
}

export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

export function formatHours(hours: number, options: FormatOptions): string {
  if (options.compact && Math.abs(hours) >= 1000) {
    return `${formatCount(hours, options)} h`;
  }
  return `${numberFormat(options.locale, { maximumFractionDigits: 1 }).format(hours)} h`;
}

export function formatMetric(value: number, unit: MetricUnit, options: FormatOptions): string {
  switch (unit) {
    case 'percent':
      return formatPercent(value, options);
    case 'duration':
      return formatDuration(value);
    case 'hours':
      return formatHours(value, options);
    default:
      return formatCount(value, options);
  }
}

export function formatDelta(delta: number | null, options: Pick<FormatOptions, 'locale'>): string {
  if (delta === null) {
    return 'no comparison';
  }
  const text = numberFormat(options.locale, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: 'exceptZero' }).format(delta);
  return text;
}

export function formatDate(date: IsoDate, options: Pick<FormatOptions, 'locale'> & { style?: 'short' | 'long' }): string {
  const ms = parseIsoDate(date);
  if (ms === null) {
    return date;
  }
  const style: Intl.DateTimeFormatOptions = options.style === 'long'
    ? { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }
    : { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' };
  return new Intl.DateTimeFormat(options.locale, style).format(new Date(ms));
}
