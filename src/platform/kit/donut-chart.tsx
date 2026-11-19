import type { SeriesColor } from './series-colors';

import { cn } from '../cn';
import { SERIES_BG, SERIES_STROKE } from './series-colors';

export interface DonutSlice {
  key: string
  label: string
  value: number
  color: SeriesColor
}

export interface DonutChartProps {
  slices: readonly DonutSlice[]
  formatValue: (value: number) => string
  formatShare: (share: number) => string
  ariaLabel: string
  className?: string
}

const RADIUS = 15.9155;

export function DonutChart({ slices, formatValue, formatShare, ariaLabel, className }: DonutChartProps) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  let offset = 25;
  const arcs = slices.map((slice) => {
    const length = total > 0 ? (slice.value / total) * 100 : 0;
    const arc = { ...slice, length, offset };
    offset -= length;
    return arc;
  });
  return (
    <div className={cn('flex flex-col items-center gap-4 sm:flex-row', className)}>
      <svg role="img" aria-label={ariaLabel} viewBox="0 0 42 42" className="size-40 shrink-0">
        <circle cx={21} cy={21} r={RADIUS} fill="none" className="stroke-neutral" strokeWidth={6} />
        {arcs.map(arc => (
          <circle
            key={arc.key}
            cx={21}
            cy={21}
            r={RADIUS}
            fill="none"
            className={SERIES_STROKE[arc.color]}
            strokeWidth={6}
            strokeDasharray={`${arc.length} ${100 - arc.length}`}
            strokeDashoffset={arc.offset}
          />
        ))}
      </svg>
      <ul className="flex w-full flex-col gap-1.5 text-body-sm">
        {slices.map(slice => (
          <li key={slice.key} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span aria-hidden className={cn('size-2.5 rounded-full', SERIES_BG[slice.color])} />
              {slice.label}
            </span>
            <span className="tabular-nums text-muted-foreground">
              {formatValue(slice.value)}
              {' '}
              (
              {formatShare(total > 0 ? slice.value / total : 0)}
              )
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
