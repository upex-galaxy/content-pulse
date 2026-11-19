import type { MetricUnit } from '@platform/format';

import type { MetricId } from './types';

export type MetricSource = 'account' | 'post';

export interface MetricDefinition {
  id: MetricId
  label: string
  unit: MetricUnit
  source: MetricSource
  description: string
}

export const METRICS: readonly MetricDefinition[] = [
  { id: 'followers', label: 'Followers', unit: 'count', source: 'account', description: 'Followers on the last day of the range' },
  { id: 'followersGained', label: 'Followers gained', unit: 'count', source: 'account', description: 'New followers over the range' },
  { id: 'profileVisits', label: 'Profile visits', unit: 'count', source: 'account', description: 'Visits to the profile page' },
  { id: 'reach', label: 'Reach', unit: 'count', source: 'account', description: 'Accounts reached, summed by day' },
  { id: 'impressions', label: 'Impressions', unit: 'count', source: 'account', description: 'Times content was shown, summed by day' },
  { id: 'views', label: 'Views', unit: 'count', source: 'post', description: 'Lifetime views of posts published in range' },
  { id: 'engagements', label: 'Engagements', unit: 'count', source: 'post', description: 'Likes, comments, shares and saves' },
  { id: 'engagementRate', label: 'Engagement rate', unit: 'percent', source: 'post', description: 'Engagements divided by post impressions' },
  { id: 'postsPublished', label: 'Posts published', unit: 'count', source: 'post', description: 'Posts published in range' },
  { id: 'likes', label: 'Likes', unit: 'count', source: 'post', description: 'Likes on posts published in range' },
  { id: 'comments', label: 'Comments', unit: 'count', source: 'post', description: 'Comments on posts published in range' },
  { id: 'shares', label: 'Shares', unit: 'count', source: 'post', description: 'Shares of posts published in range' },
  { id: 'saves', label: 'Saves', unit: 'count', source: 'post', description: 'Saves of posts published in range' },
  { id: 'clicks', label: 'Clicks', unit: 'count', source: 'post', description: 'Link clicks on posts published in range' },
  { id: 'ctr', label: 'Click-through rate', unit: 'percent', source: 'post', description: 'Clicks divided by post impressions' },
  { id: 'watchTime', label: 'Watch hours', unit: 'hours', source: 'post', description: 'Watch time in hours' },
  { id: 'avgViewDuration', label: 'Average view duration', unit: 'duration', source: 'post', description: 'Watch time divided by views' },
  { id: 'completionRate', label: 'Completion rate', unit: 'percent', source: 'post', description: 'View-weighted completion of video posts' },
];

const BY_ID = new Map(METRICS.map(metric => [metric.id, metric]));

export function getMetric(id: MetricId): MetricDefinition {
  const metric = BY_ID.get(id);
  if (!metric) {
    throw new Error(`Unknown metric: ${id}`);
  }
  return metric;
}

export function isMetricId(value: unknown): value is MetricId {
  return typeof value === 'string' && BY_ID.has(value as MetricId);
}

export const OVERVIEW_METRICS: readonly MetricId[] = ['followers', 'reach', 'impressions', 'engagementRate', 'views', 'postsPublished'];
