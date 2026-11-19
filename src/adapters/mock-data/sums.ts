import type { DateRange } from '@platform/filter';
import type { PlatformId } from '@platform/platforms';

import type { Dataset, MetricId, Post, PostTotals } from './types';

import { diffDays } from '@platform/dates';
import { sortPlatforms } from '@platform/platforms';

import { DATASET_DAYS, DATASET_WINDOW } from './constants';

export interface Sums {
  followers: number
  followersGained: number
  profileVisits: number
  reach: number
  impressions: number
  posts: number
  postImpressions: number
  views: number
  likes: number
  comments: number
  shares: number
  saves: number
  clicks: number
  watchTimeSec: number
  completionWeighted: number
  completionViews: number
}

const FIELDS = ['followers', 'followersGained', 'profileVisits', 'reach', 'impressions', 'posts', 'postImpressions', 'views', 'likes', 'comments', 'shares', 'saves', 'clicks', 'watchTimeSec', 'completionWeighted', 'completionViews'] as const;

export function emptySums(): Sums {
  return Object.fromEntries(FIELDS.map(field => [field, 0])) as unknown as Sums;
}

export function addPostTotals(sums: Sums, totals: PostTotals): void {
  sums.posts += 1;
  sums.postImpressions += totals.impressions;
  sums.views += totals.views;
  sums.likes += totals.likes;
  sums.comments += totals.comments;
  sums.shares += totals.shares;
  sums.saves += totals.saves;
  sums.clicks += totals.clicks;
  sums.watchTimeSec += totals.watchTimeSec;
  if (totals.completionRate > 0) {
    sums.completionWeighted += totals.completionRate * totals.views;
    sums.completionViews += totals.views;
  }
}

export function combineSums(days: readonly Sums[]): Sums {
  const total = emptySums();
  for (const day of days) {
    for (const field of FIELDS) {
      if (field !== 'followers') {
        total[field] += day[field];
      }
    }
  }
  total.followers = days.at(-1)?.followers ?? 0;
  return total;
}

function ratio(numerator: number, denominator: number): number {
  return denominator > 0 ? numerator / denominator : 0;
}

export function metricFromSums(metric: MetricId, sums: Sums): number {
  switch (metric) {
    case 'engagements':
      return sums.likes + sums.comments + sums.shares + sums.saves;
    case 'engagementRate':
      return ratio(sums.likes + sums.comments + sums.shares + sums.saves, sums.postImpressions);
    case 'postsPublished':
      return sums.posts;
    case 'ctr':
      return ratio(sums.clicks, sums.postImpressions);
    case 'watchTime':
      return sums.watchTimeSec / 3600;
    case 'avgViewDuration':
      return ratio(sums.watchTimeSec, sums.views);
    case 'completionRate':
      return ratio(sums.completionWeighted, sums.completionViews);
    default:
      return sums[metric];
  }
}

const cache = new WeakMap<Dataset, Map<string, Sums[]>>();

export function dayIndex(day: string): number {
  return diffDays(DATASET_WINDOW.start, day);
}

export function dailySums(dataset: Dataset, platforms: readonly PlatformId[]): Sums[] {
  const key = sortPlatforms(platforms).join(',');
  let perDataset = cache.get(dataset);
  if (!perDataset) {
    perDataset = new Map();
    cache.set(dataset, perDataset);
  }
  const hit = perDataset.get(key);
  if (hit) {
    return hit;
  }
  const selected = new Set(platforms);
  const days = Array.from({ length: DATASET_DAYS }, emptySums);
  for (const row of dataset.accountDaily) {
    if (!selected.has(row.platform)) {
      continue;
    }
    const day = days[dayIndex(row.day)];
    day.followers += row.followers;
    day.followersGained += row.followersGained;
    day.profileVisits += row.profileVisits;
    day.reach += row.reach;
    day.impressions += row.impressions;
  }
  for (const post of dataset.posts) {
    if (post.status === 'published' && post.publishedAt && selected.has(post.platform)) {
      addPostTotals(days[dayIndex(post.publishedAt)], dataset.totals[post.id]);
    }
  }
  perDataset.set(key, days);
  return days;
}

export function sliceDays(days: readonly Sums[], range: DateRange): Sums[] {
  const start = Math.max(0, dayIndex(range.from));
  const end = Math.min(days.length - 1, dayIndex(range.to));
  return days.slice(start, end + 1);
}

export function postsInRange(dataset: Dataset, query: { range: DateRange, platforms: readonly PlatformId[] }): Post[] {
  const selected = new Set(query.platforms);
  return dataset.posts.filter(post => post.status === 'published' && post.publishedAt !== null && selected.has(post.platform) && post.publishedAt >= query.range.from && post.publishedAt <= query.range.to);
}
