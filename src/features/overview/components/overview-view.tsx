'use client';

import type { MetricId } from '@adapters/mock-data';

import { DEFAULT_ALERT_RULES, evaluateAlerts } from '@adapters/mock-data';
import { useGlobalFilter } from '@features/shell';
import { PageHeader } from '@platform/kit';
import { useMemo, useState } from 'react';

import { buildShare, buildTiles, latestAlerts, topPosts } from '../model';
import { KpiRow } from './kpi-row';
import { LatestAlerts } from './latest-alerts';
import { PlatformShare } from './platform-share';
import { ReachChart } from './reach-chart';
import { TopPosts } from './top-posts';

export function OverviewView() {
  const { filter, range } = useGlobalFilter();
  const [metric, setMetric] = useState<MetricId>('reach');
  const platforms = filter.platforms;
  const tiles = useMemo(() => buildTiles({ range, platforms }), [range, platforms]);
  const top = useMemo(() => topPosts({ range, platforms }), [range, platforms]);
  const share = useMemo(() => buildShare({ metric, range, platforms }), [metric, range, platforms]);
  const alerts = useMemo(() => latestAlerts({ alerts: evaluateAlerts(DEFAULT_ALERT_RULES), rules: DEFAULT_ALERT_RULES, range, platforms }), [range, platforms]);
  return (
    <div className="flex flex-col gap-6" data-testid="overview-page">
      <PageHeader title="Overview" description="How your platforms are doing for the selected range." />
      <KpiRow tiles={tiles} />
      <ReachChart metric={metric} onMetricChange={setMetric} range={range} platforms={platforms} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <TopPosts posts={top} />
        <PlatformShare metric={metric} slices={share} />
        <LatestAlerts alerts={alerts} />
      </div>
    </div>
  );
}
