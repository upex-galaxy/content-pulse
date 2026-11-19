'use client';

import type { MetricId } from '@adapters/mock-data';
import type { PlatformId } from '@platform/platforms';

import { getMetric } from '@adapters/mock-data';
import { formatMetric, formatPercent } from '@platform/format';
import { ChartPanel, DonutChart, useFormatOptions } from '@platform/kit';
import { PLATFORM_LABELS } from '@platform/platforms';

export interface ShareSlice {
  key: PlatformId
  value: number
}

export function PlatformShare({ metric, slices }: { metric: MetricId, slices: readonly ShareSlice[] }) {
  const format = useFormatOptions();
  const definition = getMetric(metric);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const fmt = (value: number) => formatMetric(value, definition.unit, format);
  const share = (ratio: number) => formatPercent(ratio, format);
  const summary = total === 0
    ? `${definition.label} by platform: no data.`
    : `${definition.label} by platform: ${slices.map(slice => `${PLATFORM_LABELS[slice.key]} ${fmt(slice.value)} (${share(slice.value / total)})`).join(', ')}.`;
  return (
    <div data-testid="overview-platform-share" className="min-w-0 lg:col-span-4">
      <ChartPanel title="Platform share" description={definition.label} state={total === 0 ? 'empty' : 'ready'} summary={summary} className="h-full">
        <DonutChart
          slices={slices.map(slice => ({ key: slice.key, label: PLATFORM_LABELS[slice.key], value: slice.value, color: slice.key }))}
          formatValue={fmt}
          formatShare={share}
          ariaLabel={summary}
        />
      </ChartPanel>
    </div>
  );
}
