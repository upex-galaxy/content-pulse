'use client';

import type { Post } from '@adapters/mock-data';
import type { CalendarParams, StatusFilter } from '../calendar-model';

import { REFERENCE_DATE, selectPlannedPosts } from '@adapters/mock-data';
import { useGlobalFilter } from '@features/shell';
import { EmptyState, PageHeader, useFormatOptions } from '@platform/kit';
import { useSettings } from '@platform/settings';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';

import { agendaGroups, ALL_STATUSES, bucketByDay, parseCalendarParams, periodOf, shiftDate } from '../calendar-model';
import { AgendaList } from './agenda-list';
import { CalendarToolbar } from './calendar-toolbar';
import { periodLabel } from './day-format';
import { MonthGrid } from './month-grid';
import { PostDrawer } from './post-drawer';
import { WeekGrid } from './week-grid';

export function CalendarView() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const { filter } = useGlobalFilter();
  const { weekStart } = useSettings();
  const { locale } = useFormatOptions();
  const [openId, setOpenId] = useState<string | null>(null);

  const params = useMemo(() => parseCalendarParams(search, REFERENCE_DATE), [search]);
  const period = useMemo(() => periodOf({ view: params.view, date: params.date, weekStart }), [params.view, params.date, weekStart]);
  const posts = useMemo(
    () => selectPlannedPosts({
      from: period.from,
      to: period.to,
      platforms: filter.platforms,
      statuses: params.status === 'all' ? ALL_STATUSES : [params.status],
    }),
    [period, filter.platforms, params.status],
  );
  const buckets = useMemo(() => bucketByDay(posts), [posts]);

  function navigate(next: Partial<CalendarParams>) {
    const merged = { ...params, ...next };
    const query = new URLSearchParams(search.toString());
    query.set('view', merged.view);
    query.set('date', merged.date);
    if (merged.status === 'all') {
      query.delete('status');
    }
    else {
      query.set('status', merged.status);
    }
    router.push(`${pathname}?${query.toString()}`, { scroll: false });
  }

  function open(post: Post) {
    setOpenId(post.id);
  }

  const common = { locale, buckets, onOpen: open };
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Calendar" description="Published, scheduled and draft posts by month, week or agenda." />
      <CalendarToolbar
        view={params.view}
        status={params.status}
        label={periodLabel({ view: params.view, date: params.date, from: period.from, to: period.to, locale })}
        onView={view => navigate({ view })}
        onShift={direction => navigate({ date: shiftDate({ view: params.view, date: params.date, direction }) })}
        onReference={() => navigate({ date: REFERENCE_DATE })}
        onStatus={(status: StatusFilter) => navigate({ status })}
      />
      {posts.length === 0
        ? <EmptyState title="No posts in this period" description="Loosen the status filter or add platforms to the platform filter, or move to another period." />
        : null}
      {params.view === 'month' && <MonthGrid {...common} date={params.date} weekStart={weekStart} referenceDate={REFERENCE_DATE} onMore={day => navigate({ view: 'agenda', date: day })} />}
      {params.view === 'week' && <WeekGrid {...common} date={params.date} weekStart={weekStart} referenceDate={REFERENCE_DATE} />}
      {params.view === 'agenda' && <AgendaList groups={agendaGroups(posts)} focusDate={params.date} locale={locale} onOpen={open} />}
      <PostDrawer postId={openId} onClose={() => setOpenId(null)} />
    </div>
  );
}
