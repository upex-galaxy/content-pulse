import type { Account, Dataset, Post, PostTotals } from '@adapters/mock-data';
import type { IsoDate } from '@platform/dates';
import type { MetricUnit } from '@platform/format';

import { CURVE_DAYS, curveDays, engagementsOf, findAccount, findPost, getDataset, postCurve, REFERENCE_DATE, selectAccountMedian } from '@adapters/mock-data';
import { diffDays } from '@platform/dates';

export type DetailMetricId = 'impressions' | 'reach' | 'views' | 'engagements' | 'engagementRate' | 'clicks' | 'saves' | 'shares' | 'comments' | 'likes' | 'watchTime' | 'completionRate' | 'followersGained';

export interface DetailMetric {
  id: DetailMetricId
  label: string
  unit: MetricUnit
  value: number | null
  median: number
  difference: number | null
}

export type CurveField = 'views' | 'impressions' | 'reach' | 'likes' | 'comments' | 'shares' | 'saves' | 'clicks' | 'watchTimeSec' | 'followersGained';

export const CURVE_FIELDS: readonly { id: CurveField, label: string, unit: MetricUnit }[] = [
  { id: 'views', label: 'Views', unit: 'count' },
  { id: 'impressions', label: 'Impressions', unit: 'count' },
  { id: 'reach', label: 'Reach', unit: 'count' },
  { id: 'likes', label: 'Likes', unit: 'count' },
  { id: 'comments', label: 'Comments', unit: 'count' },
  { id: 'shares', label: 'Shares', unit: 'count' },
  { id: 'saves', label: 'Saves', unit: 'count' },
  { id: 'clicks', label: 'Clicks', unit: 'count' },
  { id: 'watchTimeSec', label: 'Watch time', unit: 'duration' },
  { id: 'followersGained', label: 'Followers gained', unit: 'count' },
];

export interface PostDetail {
  post: Post
  account: Account | null
  date: IsoDate
  hasMetrics: boolean
  metrics: DetailMetric[]
  peerCount: number
  curve: { available: number, days: IsoDate[], series: Record<CurveField, number[]> }
}

interface MetricSpec {
  id: DetailMetricId
  label: string
  unit: MetricUnit
  of: (totals: PostTotals) => number
  include?: (totals: PostTotals) => boolean
}

function rate(totals: PostTotals): number {
  return totals.impressions > 0 ? engagementsOf(totals) / totals.impressions : 0;
}

const METRIC_SPECS: readonly MetricSpec[] = [
  { id: 'impressions', label: 'Impressions', unit: 'count', of: totals => totals.impressions },
  { id: 'reach', label: 'Reach', unit: 'count', of: totals => totals.reach },
  { id: 'views', label: 'Views', unit: 'count', of: totals => totals.views },
  { id: 'engagements', label: 'Engagements', unit: 'count', of: engagementsOf },
  { id: 'engagementRate', label: 'Engagement rate', unit: 'percent', of: rate },
  { id: 'clicks', label: 'Clicks', unit: 'count', of: totals => totals.clicks },
  { id: 'saves', label: 'Saves', unit: 'count', of: totals => totals.saves },
  { id: 'shares', label: 'Shares', unit: 'count', of: totals => totals.shares },
  { id: 'comments', label: 'Comments', unit: 'count', of: totals => totals.comments },
  { id: 'likes', label: 'Likes', unit: 'count', of: totals => totals.likes },
  { id: 'watchTime', label: 'Watch time', unit: 'hours', of: totals => totals.watchTimeSec / 3600 },
  { id: 'completionRate', label: 'Completion rate', unit: 'percent', of: totals => totals.completionRate, include: totals => totals.completionRate > 0 },
  { id: 'followersGained', label: 'Followers gained', unit: 'count', of: totals => totals.followersGained },
];

export function percentDifference(value: number, median: number): number | null {
  return median === 0 ? null : (value - median) / median;
}

export function curveAvailability(publishedAt: IsoDate, referenceDate: IsoDate = REFERENCE_DATE): number {
  return Math.max(0, Math.min(CURVE_DAYS, diffDays(publishedAt, referenceDate)));
}

function emptySeries(): Record<CurveField, number[]> {
  return Object.fromEntries(CURVE_FIELDS.map(field => [field.id, []])) as unknown as Record<CurveField, number[]>;
}

export function buildPostDetail(id: string, dataset: Dataset = getDataset()): PostDetail | null {
  const post = findPost(id, dataset);
  if (!post) {
    return null;
  }
  const account = findAccount(post.accountId, dataset);
  const peerCount = dataset.posts.filter(candidate => candidate.accountId === post.accountId && candidate.status === 'published').length;
  const totals = dataset.totals[post.id];
  const date = post.publishedAt ?? post.scheduledAt ?? '';
  if (post.status !== 'published' || !post.publishedAt || !totals) {
    return { post, account, date, hasMetrics: false, metrics: [], peerCount, curve: { available: 0, days: [], series: emptySeries() } };
  }
  const metrics: DetailMetric[] = METRIC_SPECS.map((spec) => {
    const raw = spec.of(totals);
    const median = selectAccountMedian({ accountId: post.accountId, value: spec.of, include: spec.include }, dataset);
    const missing = spec.id === 'completionRate' && raw === 0;
    return { id: spec.id, label: spec.label, unit: spec.unit, value: missing ? null : raw, median, difference: missing ? null : percentDifference(raw, median) };
  });
  const available = curveAvailability(post.publishedAt);
  const series = emptySeries();
  for (const field of CURVE_FIELDS) {
    series[field.id] = postCurve({ post, totals, field: field.id }).slice(0, available);
  }
  return { post, account, date, hasMetrics: true, metrics, peerCount, curve: { available, days: curveDays(post.publishedAt).slice(0, available), series } };
}
