import type { Post } from '@adapters/mock-data';
import type { IsoDate } from '@platform/dates';
import type { AgendaGroup } from '../calendar-model';

import type { Locale } from './day-format';

import { formatDate } from '@platform/format';
import { useEffect, useRef } from 'react';

import { PostChip } from './post-chip';

export interface AgendaListProps {
  groups: AgendaGroup[]
  focusDate: IsoDate
  locale: Locale
  onOpen: (post: Post, trigger: HTMLButtonElement) => void
}

export function AgendaList({ groups, focusDate, locale, onOpen }: AgendaListProps) {
  const focusRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    focusRef.current?.scrollIntoView({ block: 'start' });
  }, [focusDate]);
  return (
    <div className="flex flex-col gap-3" data-testid="calendar-agenda">
      {groups.map(group => (
        <section
          key={group.date}
          ref={group.date === focusDate ? focusRef : undefined}
          data-testid={`calendar-agenda-day-${group.date}`}
          aria-current={group.date === focusDate ? 'date' : undefined}
          className={`flex flex-col gap-2 rounded-lg border bg-card p-3 ${group.date === focusDate ? 'border-primary' : 'border-border'}`}
        >
          <h2 className="text-h3">{formatDate(group.date, { locale, style: 'long' })}</h2>
          <div className="grid gap-2 md:grid-cols-2">
            {group.posts.map(post => <PostChip key={post.id} post={post} onOpen={onOpen} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
