import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';

import { cn } from '../cn';
import { Sparkline } from './sparkline';

export interface KpiTileProps {
  label: string
  value: string
  delta: number | null
  deltaText: string
  comparison: string
  sparkline?: readonly number[]
  className?: string
}

export function KpiTile({ label, value, delta, deltaText, comparison, sparkline, className }: KpiTileProps) {
  const direction = delta === null || delta === 0 ? 'none' : delta > 0 ? 'up' : 'down';
  const Icon = direction === 'up' ? ArrowUpRight : direction === 'down' ? ArrowDownRight : Minus;
  return (
    <article className={cn('flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-card p-4', className)}>
      <h2 className="truncate text-caption text-muted-foreground">{label}</h2>
      <p className="text-kpi tabular-nums text-foreground">{value}</p>
      <p
        className={cn(
          'flex flex-wrap items-center gap-x-1 text-caption tabular-nums',
          direction === 'up' && 'text-success',
          direction === 'down' && 'text-error',
          direction === 'none' && 'text-muted-foreground',
        )}
      >
        <Icon aria-hidden className="size-3.5 shrink-0" />
        <span>
          {direction === 'none'
            ? deltaText
            : (
                <>
                  {direction === 'up' ? 'Up' : 'Down'}
                  {' '}
                  {deltaText.replace(/^[+-]/, '')}
                </>
              )}
        </span>
        {delta !== null && <span className="text-muted-foreground">{comparison}</span>}
      </p>
      {sparkline && <Sparkline values={sparkline} />}
    </article>
  );
}
