import type { SeriesColor } from './series-colors';

import { cn } from '../cn';
import { SERIES_BG } from './series-colors';

export interface BarItem {
  key: string
  label: string
  value: number
  color?: SeriesColor
}

export interface BarListProps {
  items: readonly BarItem[]
  formatValue: (value: number) => string
  ariaLabel: string
  className?: string
}

export function BarList({ items, formatValue, ariaLabel, className }: BarListProps) {
  const max = Math.max(0, ...items.map(item => item.value));
  return (
    <ul aria-label={ariaLabel} className={cn('flex flex-col gap-2', className)}>
      {items.map(item => (
        <li key={item.key} className="grid grid-cols-[minmax(6rem,10rem)_1fr_auto] items-center gap-3 text-body-sm">
          <span className="truncate text-foreground">{item.label}</span>
          <span aria-hidden className="h-2 overflow-hidden rounded-full bg-neutral">
            <span className={cn('block h-full rounded-full', SERIES_BG[item.color ?? 'current'])} style={{ width: `${max > 0 ? (item.value / max) * 100 : 0}%` }} />
          </span>
          <span className="text-right tabular-nums text-muted-foreground">{formatValue(item.value)}</span>
        </li>
      ))}
    </ul>
  );
}
