'use client';

import type { MetricId } from '@adapters/mock-data';
import type { PlatformId } from '@platform/platforms';

import type { CompareMode } from '../model';
import type { CompareLine } from './compare-chart';
import type { CompareRow } from './compare-table';

import { getMetric } from '@adapters/mock-data';
import { useGlobalFilter } from '@features/shell';
import { toQueryString } from '@platform/filter';
import { formatDate } from '@platform/format';
import { PageHeader } from '@platform/kit/page-header';
import { EmptyState } from '@platform/kit/states';
import { useFormatOptions } from '@platform/kit/use-format';
import { PLATFORM_LABELS } from '@platform/platforms';
import { useSettings } from '@platform/settings';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

import { buildPeriodComparison, buildPlatformComparison, MIN_SERIES, parseCompareParams, resolveSeries, toggleSeries, writeCompareParams } from '../model';
import { CompareChart } from './compare-chart';
import { CompareTable } from './compare-table';
import { CompareToolbar } from './compare-toolbar';

function plural(count: number) {
  return count === 1 ? 'day' : 'days';
}

export function CompareView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const format = useFormatOptions();
  const { enabledPlatforms } = useSettings();
  const { filter, range } = useGlobalFilter();
  const parsed = useMemo(() => parseCompareParams(params), [params]);
  const { mode, metric } = parsed;
  const series = useMemo(() => resolveSeries({ series: parsed.series, fallback: filter.platforms, enabled: enabledPlatforms }), [parsed.series, filter.platforms, enabledPlatforms]);
  const definition = getMetric(metric);

  const update = (next: { mode?: CompareMode, series?: PlatformId[], metric?: MetricId }) => {
    const state = writeCompareParams(params, { mode, series, metric, ...next });
    router.replace(`${pathname}${toQueryString(state)}`, { scroll: false });
  };

  const platformComparison = useMemo(
    () => (mode === 'platforms' && series.length >= MIN_SERIES ? buildPlatformComparison({ metric, range, platforms: series }) : null),
    [mode, metric, range, series],
  );
  const periodComparison = useMemo(
    () => (mode === 'periods' ? buildPeriodComparison({ metric, range, platforms: filter.platforms }) : null),
    [mode, metric, range, filter.platforms],
  );

  const body = (() => {
    if (mode === 'platforms') {
      if (!platformComparison) {
        return (
          <div data-testid="compare-min-series-message">
            <EmptyState title="Add another series to compare" description={`Pick at least ${MIN_SERIES} platforms to see them side by side.`} />
          </div>
        );
      }
      const lines: CompareLine[] = platformComparison.rows.map(row => ({
        key: `chart-series-${row.key}`,
        testId: `chart-series-${row.key}`,
        label: PLATFORM_LABELS[row.key],
        color: row.key,
        values: row.values,
      }));
      const rows: CompareRow[] = platformComparison.rows.map((row, index) => ({
        key: row.key,
        label: PLATFORM_LABELS[row.key],
        color: row.key,
        total: row.total,
        average: row.average,
        delta: row.delta,
        baseline: index === 0,
      }));
      return (
        <>
          <CompareChart definition={definition} days={platformComparison.days} lines={lines} description="Daily values, one line per platform" />
          <CompareTable definition={definition} rows={rows} deltaLabel="Change vs first series" />
        </>
      );
    }
    if (!periodComparison) {
      return (
        <div data-testid="compare-no-previous-message">
          <EmptyState
            title="No previous period of the same length"
            description={`The data does not reach back far enough to repeat a ${range.days} ${plural(range.days)} range. Try a shorter range such as the last 30 or 90 days.`}
          />
        </div>
      );
    }
    const { previousRange } = periodComparison;
    const currentLabel = `Current period (${formatDate(range.from, { locale: format.locale })} to ${formatDate(range.to, { locale: format.locale })})`;
    const previousLabel = `Previous period (${formatDate(previousRange.from, { locale: format.locale })} to ${formatDate(previousRange.to, { locale: format.locale })})`;
    const lines: CompareLine[] = [
      { key: 'chart-series-current-period', testId: 'chart-series-current-period', label: 'Current period', color: 'current', values: periodComparison.current.values },
      { key: 'chart-series-previous-period', testId: 'chart-series-previous-period', label: 'Previous period', color: 'previous', values: periodComparison.previous.values, dashed: true },
    ];
    const rows: CompareRow[] = [
      { key: 'current', label: currentLabel, color: 'current', total: periodComparison.current.total, average: periodComparison.current.average, delta: periodComparison.current.delta, baseline: false },
      { key: 'previous', label: previousLabel, color: 'previous', total: periodComparison.previous.total, average: periodComparison.previous.average, delta: null, baseline: true },
    ];
    return (
      <>
        <CompareChart definition={definition} days={periodComparison.days} lines={lines} description={`The last ${range.days} ${plural(range.days)} against the ${range.days} before, for the selected platforms`} />
        <CompareTable definition={definition} rows={rows} deltaLabel="Change vs previous period" />
      </>
    );
  })();

  return (
    <div className="flex flex-col gap-6" data-testid="compare-page">
      <PageHeader title="Compare" description="Two to four series side by side: platform against platform, or a period against the one before." />
      <CompareToolbar
        mode={mode}
        onModeChange={next => update({ mode: next })}
        series={series}
        enabled={enabledPlatforms}
        onToggleSeries={platform => update({ series: toggleSeries(series, platform) })}
        metric={metric}
        onMetricChange={next => update({ metric: next })}
      />
      {body}
    </div>
  );
}
