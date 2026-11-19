'use client';

import type { DateRange } from '@platform/filter';
import type { PlatformId } from '@platform/platforms';

import { getMetric, selectMetricSeries } from '@adapters/mock-data';
import { formatDate, formatMetric } from '@platform/format';
import { ChartPanel, LineChart, MetricPicker, useFormatOptions } from '@platform/kit';
import { PLATFORM_LABELS } from '@platform/platforms';
import { useMemo, useState } from 'react';

import { CHART_METRICS } from '../platform-metrics';

export function PlatformChart({ platform, range }: { platform: PlatformId, range: DateRange }) {
  const format = useFormatOptions();
  const options = useMemo(() => CHART_METRICS[platform].map(id => ({ id, label: getMetric(id).label })), [platform]);
  const [metric, setMetric] = useState(options[0].id);
  const definition = getMetric(metric);
  const { days, series } = useMemo(() => selectMetricSeries({ metric, range, platforms: [platform] }), [metric, range, platform]);
  const values = series[0].values;
  const labels = days.map(day => formatDate(day, { locale: format.locale }));
  const label = PLATFORM_LABELS[platform];
  const total = values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  return (
    <div data-testid={`chart-series-${platform}`}>
      <ChartPanel
        title={`${definition.label} over time`}
        description={definition.description}
        legend={[{ key: platform, label, color: platform }]}
        summary={`${label} ${definition.label} by day from ${labels[0]} to ${labels.at(-1)}, averaging ${formatMetric(total, definition.unit, format)}.`}
        actions={<MetricPicker options={options} value={metric} onChange={setMetric} />}
      >
        <LineChart
          labels={labels}
          series={[{ key: platform, label, color: platform, values }]}
          formatValue={value => formatMetric(value, definition.unit, format)}
          ariaLabel={`${label} ${definition.label} by day`}
          area
        />
      </ChartPanel>
    </div>
  );
}
