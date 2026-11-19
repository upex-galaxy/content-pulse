import type { IsoDate } from '@platform/dates';
import type { DateRange, GlobalFilter } from '@platform/filter';
import type { PlatformId } from '@platform/platforms';

import type { Sums } from './sums';
import type { Account, AudienceSnapshot, Dataset, MetricId, Post, PostFormat, PostStatus, PostTotals } from './types';

import { addDays, eachDay } from '@platform/dates';
import { previousDateRange, resolveDateRange } from '@platform/filter';

import { CURVE_DAYS, DATASET_WINDOW } from './constants';
import { getDataset } from './dataset';
import { addPostTotals, combineSums, dailySums, emptySums, metricFromSums, postsInRange, sliceDays } from './sums';

export interface MetricQuery {
  metric: MetricId
  range: DateRange
  platforms: readonly PlatformId[]
}

export interface MetricDelta {
  current: number
  previous: number | null
  delta: number | null
  previousRange: DateRange | null
}

export interface MetricSeries {
  key: PlatformId | 'all'
  values: number[]
}

export interface PlatformShare {
  platform: PlatformId
  value: number
  share: number
}

export function rangeOf(filter: GlobalFilter): DateRange {
  return resolveDateRange(filter, DATASET_WINDOW.end);
}

export function selectMetricValue(query: MetricQuery, dataset: Dataset = getDataset()): number {
  return metricFromSums(query.metric, combineSums(sliceDays(dailySums(dataset, query.platforms), query.range)));
}

export function selectMetricDelta(query: MetricQuery, dataset: Dataset = getDataset()): MetricDelta {
  const current = selectMetricValue(query, dataset);
  const previousRange = previousDateRange(query.range, DATASET_WINDOW.start);
  if (!previousRange) {
    return { current, previous: null, delta: null, previousRange: null };
  }
  const previous = selectMetricValue({ ...query, range: previousRange }, dataset);
  return { current, previous, delta: previous === 0 ? null : (current - previous) / previous, previousRange };
}

function dailyValues(days: readonly Sums[], metric: MetricId): number[] {
  return days.map(day => metricFromSums(metric, combineSums([day])));
}

export function selectMetricSeries(query: MetricQuery & { split?: boolean }, dataset: Dataset = getDataset()): { days: IsoDate[], series: MetricSeries[] } {
  const days = eachDay(query.range.from, query.range.to);
  if (!query.split) {
    return { days, series: [{ key: 'all', values: dailyValues(sliceDays(dailySums(dataset, query.platforms), query.range), query.metric) }] };
  }
  return {
    days,
    series: query.platforms.map(platform => ({ key: platform, values: dailyValues(sliceDays(dailySums(dataset, [platform]), query.range), query.metric) })),
  };
}

export function selectPlatformShare(query: MetricQuery, dataset: Dataset = getDataset()): PlatformShare[] {
  const values = query.platforms.map(platform => ({ platform, value: selectMetricValue({ ...query, platforms: [platform] }, dataset) }));
  const total = values.reduce((sum, entry) => sum + entry.value, 0);
  return values.map(entry => ({ ...entry, share: total > 0 ? entry.value / total : 0 }));
}

export function engagementsOf(totals: PostTotals): number {
  return totals.likes + totals.comments + totals.shares + totals.saves;
}

export function selectPosts(query: { range: DateRange, platforms: readonly PlatformId[] }, dataset: Dataset = getDataset()): Post[] {
  return postsInRange(dataset, query);
}

export function selectPlannedPosts(query: { from: IsoDate, to: IsoDate, platforms: readonly PlatformId[], statuses: readonly PostStatus[] }, dataset: Dataset = getDataset()): Post[] {
  const platforms = new Set(query.platforms);
  const statuses = new Set(query.statuses);
  return dataset.posts.filter((post) => {
    const date = post.publishedAt ?? post.scheduledAt;
    return date !== null && date >= query.from && date <= query.to && platforms.has(post.platform) && statuses.has(post.status);
  });
}

export function selectTopPosts(query: { range: DateRange, platforms: readonly PlatformId[], limit: number }, dataset: Dataset = getDataset()): Post[] {
  return postsInRange(dataset, query)
    .map(post => ({ post, score: engagementsOf(dataset.totals[post.id]) }))
    .sort((a, b) => b.score - a.score || (b.post.publishedAt ?? '').localeCompare(a.post.publishedAt ?? ''))
    .slice(0, query.limit)
    .map(entry => entry.post);
}

export function selectPostSums(query: { range: DateRange, platforms: readonly PlatformId[], formats?: readonly PostFormat[] }, dataset: Dataset = getDataset()): Sums {
  const formats = query.formats ? new Set(query.formats) : null;
  const sums = emptySums();
  for (const post of postsInRange(dataset, query)) {
    if (!formats || formats.has(post.format)) {
      addPostTotals(sums, dataset.totals[post.id]);
    }
  }
  return sums;
}

export function selectPostsSum(posts: readonly Post[], dataset: Dataset = getDataset()): Sums {
  const sums = emptySums();
  for (const post of posts) {
    if (post.status === 'published') {
      addPostTotals(sums, dataset.totals[post.id]);
    }
  }
  return sums;
}

export function findPost(id: string, dataset: Dataset = getDataset()): Post | null {
  return dataset.posts.find(post => post.id === id) ?? null;
}

export function postTotals(id: string, dataset: Dataset = getDataset()): PostTotals | null {
  return dataset.totals[id] ?? null;
}

export function findAccount(id: string, dataset: Dataset = getDataset()): Account | null {
  return dataset.accounts.find(account => account.id === id) ?? null;
}

export function selectAccountMedian(query: { accountId: string, value: (totals: PostTotals) => number, include?: (totals: PostTotals) => boolean }, dataset: Dataset = getDataset()): number {
  const values = dataset.posts
    .filter(post => post.accountId === query.accountId && post.status === 'published' && (!query.include || query.include(dataset.totals[post.id])))
    .map(post => query.value(dataset.totals[post.id]))
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const middle = Math.floor(values.length / 2);
  return values.length % 2 === 1 ? values[middle] : (values[middle - 1] + values[middle]) / 2;
}

export function selectAudience(platform: PlatformId, dataset: Dataset = getDataset()): AudienceSnapshot | null {
  return dataset.audience.find(snapshot => snapshot.platform === platform) ?? null;
}

export function curveDays(publishedAt: IsoDate): IsoDate[] {
  return Array.from({ length: CURVE_DAYS }, (_, i) => addDays(publishedAt, i));
}
