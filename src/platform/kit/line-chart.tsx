'use client';

import type { KeyboardEvent, PointerEvent } from 'react';

import type { SeriesColor } from './series-colors';

import { useId, useState } from 'react';

import { cn } from '../cn';
import { areaPath, linearScale, linePath, sampleIndexes, toPercent } from './chart-scale';
import { SERIES_BG, SERIES_FILL, SERIES_STROKE } from './series-colors';

export interface ChartSeries {
  key: string
  label: string
  color: SeriesColor
  values: readonly number[]
  dashed?: boolean
}

export interface LineChartProps {
  labels: readonly string[]
  series: readonly ChartSeries[]
  formatValue: (value: number) => string
  ariaLabel: string
  area?: boolean
  height?: number
  className?: string
}

export function LineChart({ labels, series, formatValue, ariaLabel, area = false, height = 240, className }: LineChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const tooltipId = useId();
  const scale = linearScale(series.flatMap(entry => entry.values));
  const count = labels.length;
  const xOf = (index: number) => (count > 1 ? (index / (count - 1)) * 100 : 50);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / (box.width || 1);
    setActive(Math.min(count - 1, Math.max(0, Math.round(ratio * (count - 1)))));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setActive(event.key === 'Home' ? 0 : count - 1);
    }
    else if (moves[event.key]) {
      event.preventDefault();
      setActive(current => Math.min(count - 1, Math.max(0, (current ?? (moves[event.key] > 0 ? -1 : count)) + moves[event.key])));
    }
    else if (event.key === 'Escape') {
      setActive(null);
    }
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex min-w-0 gap-2">
        <div aria-hidden className="relative w-12 shrink-0 text-right text-caption tabular-nums text-muted-foreground" style={{ height }}>
          {scale.ticks.map(tick => (
            <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - toPercent(tick, scale)}%` }}>{formatValue(tick)}</span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1" style={{ height }}>
          <div
            role="group"
            aria-roledescription="chart"
            aria-label={ariaLabel}
            aria-describedby={active === null ? undefined : tooltipId}
            tabIndex={0}
            className="absolute inset-0 rounded-sm"
            onPointerMove={onPointerMove}
            onPointerLeave={() => setActive(null)}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
          >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              {scale.ticks.map(tick => (
                <line key={tick} x1={0} x2={100} y1={100 - toPercent(tick, scale)} y2={100 - toPercent(tick, scale)} className="stroke-border" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              ))}
              {area && series.map(entry => (
                <path key={`${entry.key}-area`} d={areaPath(entry.values, scale)} className={SERIES_FILL[entry.color]} opacity={0.12} />
              ))}
              {series.map(entry => (
                <path
                  key={entry.key}
                  d={linePath(entry.values, scale)}
                  fill="none"
                  className={SERIES_STROKE[entry.color]}
                  strokeWidth={2}
                  strokeDasharray={entry.dashed ? '5 4' : undefined}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {active !== null && (
                <line x1={xOf(active)} x2={xOf(active)} y1={0} y2={100} className="stroke-input" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              )}
            </svg>
          </div>
          {active !== null && (
            <div
              id={tooltipId}
              role="status"
              className={cn('pointer-events-none absolute top-2 z-popover min-w-36 rounded-sm bg-tooltip px-2 py-1 text-caption text-tooltip-foreground shadow-md', xOf(active) > 60 ? '-translate-x-full' : 'translate-x-2')}
              style={{ left: `${xOf(active)}%` }}
            >
              <p className="font-medium">{labels[active]}</p>
              <ul>
                {series.map(entry => (
                  <li key={entry.key} className="flex items-center justify-between gap-3 tabular-nums">
                    <span className="flex items-center gap-1">
                      <span aria-hidden className={cn('size-2 rounded-full', SERIES_BG[entry.color])} />
                      {entry.label}
                    </span>
                    <span>{formatValue(entry.values[active] ?? 0)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      <div aria-hidden className="relative ml-14 h-4 text-caption text-muted-foreground">
        {sampleIndexes(count, 6).map(index => (
          <span key={index} className={cn('absolute whitespace-nowrap', index === 0 ? '' : index === count - 1 ? '-translate-x-full' : '-translate-x-1/2')} style={{ left: `${xOf(index)}%` }}>
            {labels[index]}
          </span>
        ))}
      </div>
    </div>
  );
}
