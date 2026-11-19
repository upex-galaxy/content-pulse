import type { Post } from '@adapters/mock-data';
import type { IsoDate, WeekStart } from '@platform/dates';

import type { Locale } from './day-format';

import { buildWeekDays } from '../calendar-model';
import { weekdayLabels } from './day-format';
import { DayHeader } from './day-labels';
import { PostChip } from './post-chip';

export interface WeekGridProps {
  date: IsoDate
  weekStart: WeekStart
  locale: Locale
  referenceDate: IsoDate
  buckets: Map<IsoDate, Post[]>
  onOpen: (post: Post, trigger: HTMLButtonElement) => void
}

export function WeekGrid({ date, weekStart, locale, referenceDate, buckets, onOpen }: WeekGridProps) {
  const days = buildWeekDays(date, weekStart);
  const labels = weekdayLabels(days, locale);
  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-lg border border-border bg-card md:grid-cols-7 [&>*]:border-b [&>*]:border-border md:[&>*]:border-r" data-testid="calendar-week">
      {days.map((day, index) => (
        <section key={day} aria-label={day} data-testid={`calendar-day-${day}`} className="flex min-h-40 flex-col gap-1 p-2">
          <h2 className="flex items-center gap-2 text-caption font-medium text-muted-foreground">
            {labels[index]}
            <DayHeader date={day} isReference={day === referenceDate} />
          </h2>
          {(buckets.get(day) ?? []).map(post => <PostChip key={post.id} post={post} onOpen={onOpen} />)}
        </section>
      ))}
    </div>
  );
}
