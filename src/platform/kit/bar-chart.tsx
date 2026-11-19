import type { SeriesColor } from './series-colors';

import { cn } from '../cn';
import { linearScale, toPercent } from './chart-scale';
import { SERIES_BG } from './series-colors';

export interface BarChartProps {
  labels: readonly string[]
  values: readonly number[]
  color?: SeriesColor
  formatValue: (value: number) => string
  ariaLabel: string
  height?: number
  className?: string
}

export function BarChart({ labels, values, color = 'current', formatValue, ariaLabel, height = 200, className }: BarChartProps) {
  const scale = linearScale(values);
  return (
    <div role="img" aria-label={ariaLabel} className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-end gap-1 border-b border-border" style={{ height }}>
        {values.map((value, i) => (
          <div key={labels[i]} className="flex h-full min-w-0 flex-1 flex-col justify-end" title={`${labels[i]}: ${formatValue(value)}`}>
            <div className={cn('w-full rounded-t-sm', SERIES_BG[color])} style={{ height: `${toPercent(value, scale)}%` }} />
          </div>
        ))}
      </div>
      <div aria-hidden className="flex gap-1 text-caption text-muted-foreground">
        {labels.map(label => <span key={label} className="min-w-0 flex-1 truncate text-center">{label}</span>)}
      </div>
    </div>
  );
}
