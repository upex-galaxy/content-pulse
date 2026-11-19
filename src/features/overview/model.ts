import type { Alert, AlertRule, MetricId, Post } from '@adapters/mock-data';
import type { DateRange } from '@platform/filter';
import type { PlatformId } from '@platform/platforms';

import { engagementsOf, getDataset, OVERVIEW_METRICS, selectMetricDelta, selectMetricSeries, selectPlatformShare, selectTopPosts } from '@adapters/mock-data';

export const CHART_METRICS: readonly MetricId[] = ['reach', 'impressions', 'views', 'engagements', 'followersGained', 'profileVisits'];

export interface OverviewQuery {
  range: DateRange
  platforms: readonly PlatformId[]
}

export interface ChartQuery extends OverviewQuery {
  metric: MetricId
}

export interface TileModel {
  metric: MetricId
  value: number
  delta: number | null
  comparison: string
  sparkline: number[]
}

export interface TopPost {
  post: Post
  engagements: number
}

export function comparisonText(days: number): string {
  return days === 1 ? 'vs previous day' : `vs previous ${days} days`;
}

export function buildTiles({ range, platforms }: OverviewQuery): TileModel[] {
  return OVERVIEW_METRICS.map((metric) => {
    const query = { metric, range, platforms };
    const { current, delta, previousRange } = selectMetricDelta(query);
    return {
      metric,
      value: current,
      delta,
      comparison: previousRange ? comparisonText(previousRange.days) : '',
      sparkline: selectMetricSeries(query).series[0].values,
    };
  });
}

export function buildChart({ metric, range, platforms }: ChartQuery) {
  return selectMetricSeries({ metric, range, platforms, split: true });
}

export function buildShare({ metric, range, platforms }: ChartQuery) {
  return selectPlatformShare({ metric, range, platforms }).map(entry => ({ key: entry.platform, platform: entry.platform, value: entry.value }));
}

export function topPosts({ range, platforms }: OverviewQuery): TopPost[] {
  const totals = getDataset().totals;
  return selectTopPosts({ range, platforms, limit: 5 }).map(post => ({ post, engagements: engagementsOf(totals[post.id]) }));
}

export function latestAlerts(query: OverviewQuery & { alerts: readonly Alert[], rules: readonly AlertRule[], limit?: number }): Alert[] {
  const selected = new Set<string>(query.platforms);
  const scope = new Map(query.rules.map(rule => [rule.id, rule.platform]));
  return query.alerts
    .filter((alert) => {
      const platform = scope.get(alert.ruleId);
      const visible = platform === 'all' ? selected.size > 0 : platform !== undefined && selected.has(platform);
      return visible && alert.triggeredAt >= query.range.from && alert.triggeredAt <= query.range.to;
    })
    .sort((a, b) => b.triggeredAt.localeCompare(a.triggeredAt) || a.id.localeCompare(b.id))
    .slice(0, query.limit ?? 5);
}
