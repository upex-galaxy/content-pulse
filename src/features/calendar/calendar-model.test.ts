import type { Post } from '@adapters/mock-data';

import { describe, expect, it } from 'bun:test';

import { agendaGroups, bucketByDay, buildMonthGrid, buildWeekDays, chipLimit, parseCalendarParams, periodOf, postDate, shiftDate } from './calendar-model';

function post(id: string, over: Partial<Post>): Post {
  return { id, platform: 'youtube', accountId: 'a', title: id, format: 'video', status: 'published', publishedAt: '2026-10-10', scheduledAt: null, durationSec: 0, tags: [], campaign: '', ...over };
}

const read = (query: string) => new URLSearchParams(query);

describe('parseCalendarParams', () => {
  it('defaults to the month view on the reference date with all statuses', () => {
    expect(parseCalendarParams(read(''), '2026-10-31')).toEqual({ view: 'month', date: '2026-10-31', status: 'all' });
  });

  it('keeps valid values and drops invalid ones', () => {
    expect(parseCalendarParams(read('view=week&date=2026-11-03&status=draft'), '2026-10-31')).toEqual({ view: 'week', date: '2026-11-03', status: 'draft' });
    expect(parseCalendarParams(read('view=year&date=2026-02-30&status=x'), '2026-10-31')).toEqual({ view: 'month', date: '2026-10-31', status: 'all' });
  });
});

describe('postDate', () => {
  it('uses the publish date for published posts and the planned date otherwise', () => {
    expect(postDate(post('a', {}))).toBe('2026-10-10');
    expect(postDate(post('b', { status: 'scheduled', publishedAt: null, scheduledAt: '2026-11-02' }))).toBe('2026-11-02');
    expect(postDate(post('c', { publishedAt: null }))).toBeNull();
  });
});

describe('buildMonthGrid', () => {
  it('is 6 by 7 and starts on the week start', () => {
    const monday = buildMonthGrid('2026-10-31', 'monday');
    expect(monday).toHaveLength(42);
    expect(monday[0]).toBe('2026-09-28');
    expect(monday[41]).toBe('2026-11-08');
    const sunday = buildMonthGrid('2026-10-31', 'sunday');
    expect(sunday[0]).toBe('2026-09-27');
    expect(sunday[41]).toBe('2026-11-07');
  });

  it('starts on the 1st when the month begins on the week start', () => {
    expect(buildMonthGrid('2026-06-15', 'monday')[0]).toBe('2026-06-01');
  });
});

describe('buildWeekDays and periodOf', () => {
  it('lists seven days from the week start', () => {
    expect(buildWeekDays('2026-11-19', 'monday')).toEqual(['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-21', '2026-11-22']);
    expect(buildWeekDays('2026-11-19', 'sunday')[0]).toBe('2026-11-15');
  });

  it('bounds each view', () => {
    expect(periodOf({ view: 'month', date: '2026-10-31', weekStart: 'monday' })).toEqual({ from: '2026-09-28', to: '2026-11-08' });
    expect(periodOf({ view: 'week', date: '2026-11-19', weekStart: 'monday' })).toEqual({ from: '2026-11-16', to: '2026-11-22' });
    expect(periodOf({ view: 'agenda', date: '2026-10-31', weekStart: 'monday' })).toEqual({ from: '2026-10-01', to: '2026-10-31' });
  });
});

describe('shiftDate', () => {
  it('moves by month, clamping the day', () => {
    expect(shiftDate({ view: 'month', date: '2026-10-31', direction: 1 })).toBe('2026-11-30');
    expect(shiftDate({ view: 'month', date: '2026-03-31', direction: -1 })).toBe('2026-02-28');
    expect(shiftDate({ view: 'month', date: '2026-12-15', direction: 1 })).toBe('2027-01-15');
  });

  it('moves by week and agenda follows the month', () => {
    expect(shiftDate({ view: 'week', date: '2026-11-19', direction: 1 })).toBe('2026-11-26');
    expect(shiftDate({ view: 'agenda', date: '2026-10-31', direction: -1 })).toBe('2026-09-30');
  });
});

describe('bucketByDay and chipLimit', () => {
  const posts = [
    post('b', { publishedAt: '2026-10-10', title: 'b' }),
    post('a', { publishedAt: '2026-10-10', title: 'a' }),
    post('c', { status: 'draft', publishedAt: null, scheduledAt: '2026-11-02' }),
  ];

  it('groups posts by day in a stable order', () => {
    const buckets = bucketByDay(posts);
    expect(buckets.get('2026-10-10')?.map(p => p.id)).toEqual(['a', 'b']);
    expect(buckets.get('2026-11-02')?.map(p => p.id)).toEqual(['c']);
  });

  it('splits visible chips from the overflow count', () => {
    expect(chipLimit(['1', '2', '3', '4', '5'], 3)).toEqual({ shown: ['1', '2', '3'], more: 2 });
    expect(chipLimit(['1', '2', '3'], 3)).toEqual({ shown: ['1', '2', '3'], more: 0 });
  });
});

describe('agendaGroups', () => {
  it('returns only days with posts, ascending', () => {
    const groups = agendaGroups([post('x', { publishedAt: '2026-10-12' }), post('y', { publishedAt: '2026-10-03' })]);
    expect(groups.map(g => g.date)).toEqual(['2026-10-03', '2026-10-12']);
  });
});
