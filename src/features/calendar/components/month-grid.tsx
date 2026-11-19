import type { Post } from '@adapters/mock-data';
import type { IsoDate, WeekStart } from '@platform/dates';

import type { Locale } from './day-format';

import { buildMonthGrid, chipLimit, MONTH_CHIP_LIMIT } from '../calendar-model';
import { weekdayLabels } from './day-format';
import { DayHeader } from './day-labels';
import { PostChip } from './post-chip';

export interface MonthGridProps {
  date: IsoDate
  weekStart: WeekStart
  locale: Locale
  referenceDate: IsoDate
  buckets: Map<IsoDate, Post[]>
  onOpen: (post: Post, trigger: HTMLButtonElement) => void
  onMore: (date: IsoDate) => void
}

export function MonthGrid({ date, weekStart, locale, referenceDate, buckets, onOpen, onMore }: MonthGridProps) {
  const days = buildMonthGrid(date, weekStart);
  const month = date.slice(0, 7);
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card" data-testid="calendar-month">
      <div className="grid min-w-[44rem] grid-cols-7 [&>*]:border-b [&>*]:border-r [&>*]:border-border">
        {weekdayLabels(days.slice(0, 7), locale).map(label => (
          <div key={label} className="bg-neutral px-2 py-1 text-caption font-medium text-muted-foreground">{label}</div>
        ))}
        {days.map((day) => {
          const { shown, more } = chipLimit(buckets.get(day) ?? [], MONTH_CHIP_LIMIT);
          const inMonth = day.startsWith(month);
          return (
            <div key={day} data-testid={`calendar-day-${day}`} data-in-month={inMonth} className={`flex min-h-28 flex-col gap-1 p-1.5 ${inMonth ? '' : 'bg-background text-muted-foreground'}`}>
              <DayHeader date={day} isReference={day === referenceDate} />
              {shown.map(post => <PostChip key={post.id} post={post} onOpen={onOpen} />)}
              {more > 0 && (
                <button
                  type="button"
                  data-testid={`calendar-more-${day}`}
                  onClick={() => onMore(day)}
                  className="rounded-md px-2 py-1 text-left text-caption font-medium text-primary hover:bg-neutral"
                >
                  {`+${more} more`}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
