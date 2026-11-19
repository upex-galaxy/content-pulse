import type { IsoDate } from '@platform/dates';
import type { FormatOptions } from '@platform/format';

import { parseIsoDate } from '@platform/dates';

export type Locale = FormatOptions['locale'];

export function weekdayLabels(days: readonly IsoDate[], locale: Locale): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  return days.map(day => formatter.format(new Date(parseIsoDate(day) ?? 0)));
}

export function periodLabel({ view, date, from, to, locale }: { view: string, date: IsoDate, from: IsoDate, to: IsoDate, locale: Locale }): string {
  if (view === 'week') {
    const short = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone: 'UTC' });
    const first = new Date(parseIsoDate(from) ?? 0);
    const last = new Date(parseIsoDate(to) ?? 0);
    return `${short.format(first)} to ${short.format(last)}, ${last.getUTCFullYear()}`;
  }
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(parseIsoDate(date) ?? 0));
}
