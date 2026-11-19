import { cn } from '../cn';
import { heatLevel } from './chart-scale';

const LEVELS = ['bg-neutral', 'bg-primary/20', 'bg-primary/40', 'bg-primary/60', 'bg-primary/80', 'bg-primary'] as const;

export interface HeatmapProps {
  rows: readonly { label: string, values: readonly number[] }[]
  columnLabels: readonly string[]
  ariaLabel: string
  className?: string
}

export function Heatmap({ rows, columnLabels, ariaLabel, className }: HeatmapProps) {
  const max = Math.max(0, ...rows.flatMap(row => row.values));
  return (
    <div role="img" aria-label={ariaLabel} className={cn('overflow-x-auto', className)}>
      <div className="grid min-w-[40rem] gap-0.5" style={{ gridTemplateColumns: `3rem repeat(${columnLabels.length}, minmax(0, 1fr))` }}>
        <span aria-hidden />
        {columnLabels.map((label, i) => (
          <span key={label} aria-hidden className="text-center text-caption text-muted-foreground">{i % 3 === 0 ? label : ''}</span>
        ))}
        {rows.map(row => (
          <div key={row.label} className="contents">
            <span aria-hidden className="pr-1 text-caption text-muted-foreground">{row.label}</span>
            {row.values.map((value, i) => (
              <span key={columnLabels[i]} aria-hidden className={cn('h-5 rounded-sm', LEVELS[heatLevel({ value, max, levels: LEVELS.length })])} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
