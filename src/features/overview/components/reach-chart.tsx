'use client';

import type { MetricId } from '@adapters/mock-data';
import type { PlatformId } from '@platform/platforms';

import type { ChartQuery } from '../model';

import { getMetric } from '@adapters/mock-data';
import { formatDate, formatMetric } from '@platform/format';
import { ChartPanel, LineChart, MetricPicker, useFormatOptions } from '@platform/kit';
import { PLATFORM_LABELS } from '@platform/platforms';
import { useMemo } from 'react';

import { buildChart, CHART_METRICS } from '../model';

interface ReachChartProps extends Omit<ChartQuery, 'metric'> {
  metric: MetricId
  onMetricChange: (metric: MetricId) => void
}

export function ReachChart({ metric, onMetricChange, range, platforms }: ReachChartProps) {
  const format = useFormatOptions();
  const definition = getMetric(metric);
  const { days, series } = useMemo(() => buildChart({ metric, range, platforms }), [metric, range, platforms]);
  const labels = days.map(day => formatDate(day, { locale: format.locale }));
  const fmt = (value: number) => formatMetric(value, definition.unit, format);
  const lines = series.map(entry => ({ key: entry.key, label: PLATFORM_LABELS[entry.key as PlatformId], color: entry.key as PlatformId, values: entry.values }));
  const summary = lines.length === 0
    ? `${definition.label} per day: no platform selected.`
    : `${definition.label} per day from ${labels[0]} to ${labels.at(-1)}. ${lines.map(line => `${line.label}: total ${fmt(line.values.reduce((sum, value) => sum + value, 0))}, peak ${fmt(Math.max(...line.values))}`).join('; ')}.`;
  return (
    <ChartPanel
      title={`${definition.label} over time`}
      description="Daily values, one line per platform"
      state={lines.length === 0 ? 'empty' : 'ready'}
      legend={lines.map(line => ({ key: line.key, label: line.label, color: line.color }))}
      summary={summary}
      actions={<MetricPicker options={CHART_METRICS.map(id => ({ id, label: getMetric(id).label }))} value={metric} onChange={onMetricChange} />}
      dataTable={(
        <table className="w-full text-body-sm tabular-nums">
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
      <div data-testid="overview-time-chart">
        <LineChart
          labels={labels}
          series={lines.map(line => ({ ...line, key: `chart-series-${line.key}` }))}
          formatValue={fmt}
          ariaLabel={`${definition.label} per day by platform`}
        />
        <ul className="sr-only">
          {lines.map(line => <li key={line.key} data-testid={`chart-series-${line.key}`}>{line.label}</li>)}
        </ul>
      </div>
    </ChartPanel>
  );
}
