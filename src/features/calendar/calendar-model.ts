import type { Post, PostStatus } from '@adapters/mock-data';
import type { IsoDate, WeekStart } from '@platform/dates';

import { addDays, eachDay, isIsoDate, startOfMonth, startOfWeek } from '@platform/dates';

export const CALENDAR_VIEWS = ['month', 'week', 'agenda'] as const;
export type CalendarView = (typeof CALENDAR_VIEWS)[number];

export const STATUS_FILTERS = ['all', 'published', 'scheduled', 'draft'] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

export const ALL_STATUSES: readonly PostStatus[] = ['published', 'scheduled', 'draft'];

export const MONTH_CHIP_LIMIT = 3;

export interface CalendarParams {
  view: CalendarView
  date: IsoDate
  status: StatusFilter
}

export interface Period {
  from: IsoDate
  to: IsoDate
}

export interface AgendaGroup {
  date: IsoDate
  posts: Post[]
}

interface ParamReader {
  get: (name: string) => string | null
}

export function parseCalendarParams(params: ParamReader, referenceDate: IsoDate): CalendarParams {
  const view = params.get('view');
  const date = params.get('date');
  const status = params.get('status');
  return {
    view: CALENDAR_VIEWS.find(candidate => candidate === view) ?? 'month',
    date: date !== null && isIsoDate(date) ? date : referenceDate,
    status: STATUS_FILTERS.find(candidate => candidate === status) ?? 'all',
  };
}

export function postDate(post: Post): IsoDate | null {
  return post.publishedAt ?? post.scheduledAt;
}

export function buildMonthGrid(date: IsoDate, weekStart: WeekStart): IsoDate[] {
  const first = startOfWeek(startOfMonth(date), weekStart);
  return eachDay(first, addDays(first, 41));
}

export function buildWeekDays(date: IsoDate, weekStart: WeekStart): IsoDate[] {
  const first = startOfWeek(date, weekStart);
  return eachDay(first, addDays(first, 6));
}

function endOfMonth(date: IsoDate): IsoDate {
  const first = startOfMonth(date);
  const next = startOfMonth(addDays(first, 32));
  return addDays(next, -1);
}

export function periodOf({ view, date, weekStart }: { view: CalendarView, date: IsoDate, weekStart: WeekStart }): Period {
  if (view === 'month') {
    const grid = buildMonthGrid(date, weekStart);
    return { from: grid[0], to: grid[grid.length - 1] };
  }
  if (view === 'week') {
    const days = buildWeekDays(date, weekStart);
    return { from: days[0], to: days[6] };
  }
  return { from: startOfMonth(date), to: endOfMonth(date) };
}

export function shiftDate({ view, date, direction }: { view: CalendarView, date: IsoDate, direction: 1 | -1 }): IsoDate {
  if (view === 'week') {
    return addDays(date, 7 * direction);
  }
  const [year, month, day] = date.split('-').map(Number);
  const index = year * 12 + (month - 1) + direction;
  const targetYear = Math.floor(index / 12);
  const targetMonth = index % 12 + 1;
  const first = `${String(targetYear).padStart(4, '0')}-${String(targetMonth).padStart(2, '0')}-01`;
  const last = Number(endOfMonth(first).slice(8));
  return `${first.slice(0, 8)}${String(Math.min(day, last)).padStart(2, '0')}`;
}

export function bucketByDay(posts: readonly Post[]): Map<IsoDate, Post[]> {
  const buckets = new Map<IsoDate, Post[]>();
  const sorted = [...posts].sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
  for (const post of sorted) {
    const date = postDate(post);
    if (date === null) {
      continue;
    }
    const bucket = buckets.get(date);
    if (bucket) {
      bucket.push(post);
    }
    else {
      buckets.set(date, [post]);
    }
  }
  return buckets;
}

export function chipLimit<T>(items: readonly T[], limit: number): { shown: T[], more: number } {
  return { shown: items.slice(0, limit), more: Math.max(0, items.length - limit) };
}

export function agendaGroups(posts: readonly Post[]): AgendaGroup[] {
  return [...bucketByDay(posts)]
    .map(([date, grouped]) => ({ date, posts: grouped }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
