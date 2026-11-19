'use client';

import type { MetricDefinition } from '@adapters/mock-data';

import type { ChartSeries } from '@platform/kit/line-chart';

import { formatDate, formatMetric } from '@platform/format';
import { ChartPanel } from '@platform/kit/chart-panel';
import { LineChart } from '@platform/kit/line-chart';
import { useFormatOptions } from '@platform/kit/use-format';

export interface CompareLine extends ChartSeries {
  testId: string
}

interface CompareChartProps {
  definition: MetricDefinition
  days: readonly string[]
  lines: readonly CompareLine[]
  description: string
}

export function CompareChart({ definition, days, lines, description }: CompareChartProps) {
  const format = useFormatOptions();
  const labels = days.map(day => formatDate(day, { locale: format.locale }));
  const fmt = (value: number) => formatMetric(value, definition.unit, format);
  const summary = `${definition.label} per day from ${labels[0]} to ${labels.at(-1)}. ${lines.map(line => `${line.label}: total ${fmt(line.values.reduce((sum, value) => sum + value, 0))}`).join('; ')}.`;
  return (
    <ChartPanel
      title={`${definition.label} compared`}
      description={description}
      legend={lines.map(line => ({ key: line.key, label: line.label, color: line.color, dashed: line.dashed }))}
      summary={summary}
      className="w-full"
    >
      <div data-testid="compare-chart">
        <LineChart labels={labels} series={lines} formatValue={fmt} ariaLabel={`${definition.label} per day, ${lines.map(line => line.label).join(' against ')}`} />
        <ul className="sr-only">
          {lines.map(line => <li key={line.key} data-testid={line.testId} data-dashed={line.dashed ? 'true' : 'false'}>{line.label}</li>)}
        </ul>
      </div>
    </ChartPanel>
  );
}
