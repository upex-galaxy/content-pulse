'use client';

import type { FeedFilter, FeedItem } from '../feed-model';

import { formatDate } from '@platform/format';
import { PlatformChip } from '@platform/kit/platform-chip';
import { SeverityBadge } from '@platform/kit/severity-badge';
import { EmptyState } from '@platform/kit/states';
import { useFormatOptions } from '@platform/kit/use-format';
import { Button } from '@platform/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@platform/ui/card';
import { Label } from '@platform/ui/label';
import { Select } from '@platform/ui/select';
import { CheckCheck, Circle, CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { useId } from 'react';

import { isReadFilter, isSeverityFilter, READ_FILTERS, SEVERITY_FILTERS } from '../feed-model';

export interface FeedPanelProps {
  items: readonly FeedItem[]
  total: number
  unread: number
  filter: FeedFilter
  hasRules: boolean
  onFilter: (filter: FeedFilter) => void
  onToggleRead: (id: string, read: boolean) => void
  onMarkAllRead: () => void
}

function FeedRow({ item, onToggleRead }: { item: FeedItem, onToggleRead: FeedPanelProps['onToggleRead'] }) {
  const format = useFormatOptions();
  return (
    <li
      data-testid="alert-row"
      data-alert-id={item.id}
      data-read={item.read}
      data-severity={item.severity}
      className="flex flex-wrap items-start justify-between gap-3 border-t border-border px-4 py-3 first:border-t-0"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={item.severity} />
          {!item.read && <span data-testid="alert-unread-label" className="text-caption font-semibold text-foreground">Unread</span>}
          <time dateTime={item.triggeredAt} className="text-caption text-muted-foreground">{formatDate(item.triggeredAt, format)}</time>
        </div>
        <p className={item.read ? 'text-body-sm text-muted-foreground' : 'text-body-sm font-semibold text-foreground'}>{item.message}</p>
        <div className="flex flex-wrap items-center gap-3">
          {item.platform === 'all' ? <span className="text-caption text-muted-foreground">All platforms</span> : <PlatformChip platform={item.platform} />}
          {item.postId && (
            <Link href={`/posts/${item.postId}`} data-testid="alert-post-link" className="text-caption text-primary hover:underline">View the post</Link>
          )}
        </div>
      </div>
      <Button
        variant="quiet"
        size="sm"
        data-testid="alert-read-toggle"
        aria-pressed={item.read}
        onClick={() => onToggleRead(item.id, !item.read)}
      >
        {item.read ? <CircleCheck aria-hidden /> : <Circle aria-hidden />}
        {item.read ? 'Mark as unread' : 'Mark as read'}
      </Button>
    </li>
  );
}

export function FeedPanel({ items, total, unread, filter, hasRules, onFilter, onToggleRead, onMarkAllRead }: FeedPanelProps) {
  const baseId = useId();
  const empty = total === 0
    ? { title: hasRules ? 'No alerts yet' : 'No rules yet', description: hasRules ? 'None of your enabled rules has crossed its threshold.' : 'Add a rule and its alerts will show up here.' }
    : { title: 'No alerts match', description: 'Change the read state or severity filter to see more.' };
  return (
    <Card data-testid="alerts-feed" aria-labelledby={`${baseId}-title`} className="min-w-0">
      <CardHeader>
        <div className="flex flex-col gap-1">
          <h2 id={`${baseId}-title`} className="text-h2 text-foreground">Feed</h2>
          <CardDescription>
            <span data-testid="alerts-unread-count">{unread}</span>
            {' '}
            unread of
            {' '}
            <span data-testid="alerts-total-count">{total}</span>
            , newest first
          </CardDescription>
        </div>
        <Button variant="secondary" size="sm" disabled={unread === 0} onClick={onMarkAllRead} data-testid="alerts-mark-all-read">
          <CheckCheck aria-hidden />
          Mark all read
        </Button>
      </CardHeader>
      <CardContent className="flex flex-wrap items-end gap-3 pb-3">
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${baseId}-read`} className="text-caption text-muted-foreground">Read state</Label>
          <Select
            id={`${baseId}-read`}
            data-testid="alerts-filter-read"
            value={filter.read}
            onChange={event => isReadFilter(event.target.value) && onFilter({ ...filter, read: event.target.value })}
          >
            {READ_FILTERS.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${baseId}-severity`} className="text-caption text-muted-foreground">Severity</Label>
          <Select
            id={`${baseId}-severity`}
            data-testid="alerts-filter-severity"
            value={filter.severity}
            onChange={event => isSeverityFilter(event.target.value) && onFilter({ ...filter, severity: event.target.value })}
          >
            {SEVERITY_FILTERS.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
          </Select>
        </div>
      </CardContent>
      {items.length === 0
        ? <div className="px-4 pb-4"><EmptyState title={empty.title} description={empty.description} className="bg-neutral" /></div>
        : <ul data-testid="alerts-list" className="border-t border-border">{items.map(item => <FeedRow key={item.id} item={item} onToggleRead={onToggleRead} />)}</ul>}
    </Card>
  );
}
