import type { ReactNode } from 'react';

import type { SeriesColor } from './series-colors';

import { cn } from '../cn';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import { SERIES_BG } from './series-colors';
import { EmptyState, ErrorState } from './states';

export interface LegendItem {
  key: string
  label: string
  color: SeriesColor
  dashed?: boolean
}

export interface ChartPanelProps {
  title: string
  description?: string
  legend?: readonly LegendItem[]
  summary: string
  actions?: ReactNode
  state?: 'ready' | 'loading' | 'empty' | 'error'
  emptyDescription?: string
  dataTable?: ReactNode
  className?: string
  children: ReactNode
}

export function Legend({ items }: { items: readonly LegendItem[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-caption text-muted-foreground" aria-label="Legend">
      {items.map(item => (
        <li key={item.key} className="flex items-center gap-1.5">
          <span aria-hidden className={cn('h-0.5 w-4 rounded-full', SERIES_BG[item.color], item.dashed && 'opacity-60')} />
          {item.label}
          {item.dashed ? ' (dashed)' : ''}
        </li>
      ))}
    </ul>
  );
}

export function ChartPanel({ title, description, legend, summary, actions, state = 'ready', emptyDescription, dataTable, className, children }: ChartPanelProps) {
  return (
    <Card className={cn('flex min-w-0 flex-col', className)}>
      <CardHeader>
        <div className="flex min-w-0 flex-col gap-1">
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {actions}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {state === 'loading' && <Skeleton className="h-48 w-full" />}
        {state === 'error' && <ErrorState title="This chart could not be drawn" description="Reload the page to try again." />}
        {state === 'empty' && <EmptyState title="No data for this filter" description={emptyDescription ?? 'Widen the date range or select more platforms.'} />}
        {state === 'ready' && (
          <>
            {legend && legend.length > 0 && <Legend items={legend} />}
            <figure className="m-0 min-w-0">
              {children}
              <figcaption className="sr-only">{summary}</figcaption>
            </figure>
            {dataTable != null && (
              <details className="text-body-sm">
                <summary className="cursor-pointer text-caption text-primary">Show as table</summary>
                <div className="mt-2 overflow-x-auto">{dataTable}</div>
              </details>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
