'use client';

import type { DateRange } from '@platform/filter';
import type { PlatformId } from '@platform/platforms';

import { formatCount, formatDate } from '@platform/format';
import { ChartPanel } from '@platform/kit/chart-panel';
import { LineChart } from '@platform/kit/line-chart';
import { useFormatOptions } from '@platform/kit/use-format';
import { PLATFORM_LABELS } from '@platform/platforms';
import { useMemo } from 'react';

import { buildGrowth } from '../model';

export function FollowerGrowth({ range, platforms }: { range: DateRange, platforms: readonly PlatformId[] }) {
  const format = useFormatOptions();
  const { days, series } = useMemo(() => buildGrowth({ range, platforms }), [range, platforms]);
  const labels = days.map(day => formatDate(day, { locale: format.locale }));
  const fmt = (value: number) => formatCount(value, format);
  const lines = series.map(entry => ({ key: entry.key, label: PLATFORM_LABELS[entry.key as PlatformId], color: entry.key as PlatformId, values: entry.values }));
  const summary = lines.length === 0
    ? 'Followers per day: no platform selected.'
    : `Followers per day from ${labels[0]} to ${labels.at(-1)}. ${lines.map(line => `${line.label}: ${fmt(line.values[0])} to ${fmt(line.values.at(-1) ?? 0)}`).join('; ')}.`;
  return (
    <ChartPanel
      title="Follower growth"
      description="Followers at the end of each day, one line per platform"
      state={lines.length === 0 ? 'empty' : 'ready'}
      legend={lines.map(line => ({ key: line.key, label: line.label, color: line.color }))}
      summary={summary}
      dataTable={(
        <table className="w-full text-body-sm tabular-nums" data-testid="follower-growth-table">
          <thead>
            <tr>
              <th scope="col" className="py-1 pr-3 text-left">Day</th>
              {lines.map(line => <th key={line.key} scope="col" className="py-1 pr-3 text-right">{line.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {days.map((day, index) => (
              <tr key={day}>
                <th scope="row" className="py-0.5 pr-3 text-left font-normal">{labels[index]}</th>
                {lines.map(line => <td key={line.key} className="py-0.5 pr-3 text-right">{fmt(line.values[index])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      className="w-full"
    >
      <div data-testid="follower-growth-chart">
        <LineChart labels={labels} series={lines.map(line => ({ ...line, key: `chart-series-${line.key}` }))} formatValue={fmt} ariaLabel="Followers per day by platform" />
        <ul className="sr-only">
          {lines.map(line => <li key={line.key} data-testid={`chart-series-${line.key}`}>{line.label}</li>)}
        </ul>
      </div>
    </ChartPanel>
  );
}
