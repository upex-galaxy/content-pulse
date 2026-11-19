import type { IsoDate } from '@platform/dates';
import type { PlatformId } from '@platform/platforms';

import type { Sums } from './sums';
import type { Alert, AlertRule, AlertSeverity, Dataset, MetricId } from './types';

import { addDays } from '@platform/dates';
import { PLATFORM_IDS, PLATFORM_LABELS } from '@platform/platforms';

import { DATASET_DAYS, DATASET_WINDOW } from './constants';
import { getDataset } from './dataset';
import { getMetric } from './metrics';
import { engagementsOf } from './selectors';
import { combineSums, dailySums, metricFromSums } from './sums';

export const DEFAULT_ALERT_RULES: readonly AlertRule[] = [
  { id: 'default-reach-drop', metric: 'reach', platform: 'all', condition: 'change', threshold: -20, windowDays: 7, enabled: true },
  { id: 'default-instagram-engagement', metric: 'engagementRate', platform: 'instagram', condition: 'below', threshold: 0.04, windowDays: 7, enabled: true },
  { id: 'default-tiktok-views-surge', metric: 'views', platform: 'tiktok', condition: 'change', threshold: 80, windowDays: 7, enabled: true },
];

const POST_FIELDS: Partial<Record<MetricId, (totals: Dataset['totals'][string]) => number>> = {
  views: totals => totals.views,
  engagements: engagementsOf,
  engagementRate: engagementsOf,
  likes: totals => totals.likes,
  comments: totals => totals.comments,
  shares: totals => totals.shares,
  saves: totals => totals.saves,
  clicks: totals => totals.clicks,
  ctr: totals => totals.clicks,
  watchTime: totals => totals.watchTimeSec,
  avgViewDuration: totals => totals.watchTimeSec,
  completionRate: totals => totals.views,
};

export function severityOf(value: number, threshold: number): AlertSeverity {
  const excess = threshold === 0 ? 1 : Math.abs(value - threshold) / Math.abs(threshold);
  if (excess < 0.1) {
    return 'low';
  }
  return excess <= 0.3 ? 'medium' : 'high';
}

interface DayQuery {
  days: readonly Sums[]
  index: number
}

function windowValue(at: DayQuery, rule: AlertRule): number {
  return metricFromSums(rule.metric, combineSums(at.days.slice(at.index - rule.windowDays + 1, at.index + 1)));
}

function evaluateDay(at: DayQuery, rule: AlertRule): number | null {
  const firstDay = rule.condition === 'change' ? rule.windowDays * 2 - 1 : rule.windowDays - 1;
  if (at.index < firstDay) {
    return null;
  }
  const value = windowValue(at, rule);
  if (rule.condition !== 'change') {
    return value;
  }
  const previous = windowValue({ days: at.days, index: at.index - rule.windowDays }, rule);
  return previous === 0 ? null : ((value - previous) / previous) * 100;
}

function passes(value: number | null, rule: AlertRule): boolean {
  if (value === null) {
    return false;
  }
  if (rule.condition === 'above') {
    return value > rule.threshold;
  }
  if (rule.condition === 'below') {
    return value < rule.threshold;
  }
  return rule.threshold < 0 ? value <= rule.threshold : value >= rule.threshold;
}

function scopeLabel(platform: AlertRule['platform']): string {
  return platform === 'all' ? 'all platforms' : PLATFORM_LABELS[platform];
}

function describe(rule: AlertRule, value: number): string {
  const metric = getMetric(rule.metric);
  const scope = scopeLabel(rule.platform);
  const days = `${rule.windowDays} ${rule.windowDays === 1 ? 'day' : 'days'}`;
  if (rule.condition === 'change') {
    const direction = value < 0 ? 'fell' : 'rose';
    return `${metric.label} on ${scope} ${direction} ${Math.abs(value).toFixed(1)}% over ${days} (threshold ${rule.threshold}%)`;
  }
  const shown = metric.unit === 'percent' ? `${(value * 100).toFixed(2)}%` : Math.round(value).toLocaleString('en-US');
  const limit = metric.unit === 'percent' ? `${(rule.threshold * 100).toFixed(2)}%` : rule.threshold.toLocaleString('en-US');
  return `${metric.label} on ${scope} was ${shown} over ${days}, ${rule.condition} ${limit}`;
}

function topPostOn(dataset: Dataset, query: { day: IsoDate, rule: AlertRule, platforms: readonly PlatformId[] }): string | null {
  const field = POST_FIELDS[query.rule.metric];
  if (!field) {
    return null;
  }
  const platforms = new Set(query.platforms);
  let best: { id: string, value: number } | null = null;
  for (const post of dataset.posts) {
    if (post.publishedAt === query.day && platforms.has(post.platform)) {
      const value = field(dataset.totals[post.id]);
      if (!best || value > best.value) {
        best = { id: post.id, value };
      }
    }
  }
  return best?.id ?? null;
}

export function evaluateRule(rule: AlertRule, dataset: Dataset = getDataset()): Alert[] {
  if (!rule.enabled) {
    return [];
  }
  const platforms = rule.platform === 'all' ? PLATFORM_IDS : [rule.platform];
  const days = dailySums(dataset, platforms);
  const alerts: Alert[] = [];
  let previouslyTrue = false;
  for (let index = 0; index < DATASET_DAYS; index++) {
    const value = evaluateDay({ days, index }, rule);
    const isTrue = passes(value, rule);
    if (isTrue && !previouslyTrue && value !== null) {
      const day = addDays(DATASET_WINDOW.start, index);
      alerts.push({
        id: `${rule.id}:${day}`,
        ruleId: rule.id,
        triggeredAt: day,
        severity: severityOf(value, rule.threshold),
        message: describe(rule, value),
        postId: topPostOn(dataset, { day, rule, platforms }),
        read: false,
      });
    }
    previouslyTrue = isTrue;
  }
  return alerts;
}

export function evaluateAlerts(rules: readonly AlertRule[] = DEFAULT_ALERT_RULES, dataset: Dataset = getDataset()): Alert[] {
  return rules
    .flatMap(rule => evaluateRule(rule, dataset))
    .sort((a, b) => b.triggeredAt.localeCompare(a.triggeredAt) || a.id.localeCompare(b.id));
}
