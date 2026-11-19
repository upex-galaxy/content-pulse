import type { DateRange } from '@platform/filter';

import { DATASET_WINDOW, DEFAULT_ALERT_RULES, evaluateAlerts, selectMetricDelta, selectMetricValue, selectPosts, selectTopPosts } from '@adapters/mock-data';

import { addDays } from '@platform/dates';
import { PLATFORM_IDS } from '@platform/platforms';
import { describe, expect, it } from 'bun:test';

import { buildChart, buildShare, buildTiles, comparisonText, latestAlerts, topPosts } from './model';

function rangeOfDays(days: number): DateRange {
  return { from: addDays(DATASET_WINDOW.end, -(days - 1)), to: DATASET_WINDOW.end, days };
}

const all = [...PLATFORM_IDS];

describe('buildTiles', () => {
  it('returns the six overview metrics with engine values', () => {
    const range = rangeOfDays(30);
    const tiles = buildTiles({ range, platforms: all });
    expect(tiles.map(tile => tile.metric)).toEqual(['followers', 'reach', 'impressions', 'engagementRate', 'views', 'postsPublished']);
    for (const tile of tiles) {
      expect(tile.value).toBe(selectMetricValue({ metric: tile.metric, range, platforms: all }));
      expect(tile.delta).toBe(selectMetricDelta({ metric: tile.metric, range, platforms: all }).delta);
    }
  });

  it('has no comparison for the full year', () => {
    for (const tile of buildTiles({ range: rangeOfDays(365), platforms: all })) {
      expect(tile.delta).toBeNull();
      expect(tile.comparison).toBe('');
    }
  });

  it('names the previous window for a 30 day range', () => {
    expect(buildTiles({ range: rangeOfDays(30), platforms: all })[0].comparison).toBe('vs previous 30 days');
  });

  it('gives a sparkline with one point per day', () => {
    for (const tile of buildTiles({ range: rangeOfDays(7), platforms: all })) {
      expect(tile.sparkline).toHaveLength(7);
    }
  });
});

describe('comparisonText', () => {
  it('pluralises', () => {
    expect(comparisonText(1)).toBe('vs previous day');
    expect(comparisonText(7)).toBe('vs previous 7 days');
  });
});

describe('buildChart', () => {
  it('splits by exactly the selected platforms', () => {
    const chart = buildChart({ metric: 'reach', range: rangeOfDays(30), platforms: ['youtube', 'instagram'] });
    expect(chart.series.map(series => series.key)).toEqual(['youtube', 'instagram']);
    expect(chart.days).toHaveLength(30);
    expect(chart.series[0].values).toHaveLength(30);
  });
});

describe('buildShare', () => {
  it('has one slice per selected platform', () => {
    const slices = buildShare({ metric: 'impressions', range: rangeOfDays(30), platforms: ['tiktok', 'linkedin'] });
    expect(slices.map(slice => slice.key)).toEqual(['tiktok', 'linkedin']);
  });
});

describe('topPosts', () => {
  it('returns at most five published posts in range, best first', () => {
    const range = rangeOfDays(90);
    const top = topPosts({ range, platforms: all });
    expect(top).toHaveLength(5);
    const inRange = new Set(selectPosts({ range, platforms: all }).map(post => post.id));
    expect(top.every(entry => inRange.has(entry.post.id))).toBe(true);
    const engagements = top.map(entry => entry.engagements);
    expect([...engagements].sort((a, b) => b - a)).toEqual(engagements);
    expect(top.map(entry => entry.post.id)).toEqual(selectTopPosts({ range, platforms: all, limit: 5 }).map(post => post.id));
  });

  it('is empty when no post is in range', () => {
    const range = { from: '2025-11-01', to: '2025-11-01', days: 1 };
    expect(topPosts({ range, platforms: [] })).toEqual([]);
  });
});

describe('latestAlerts', () => {
  const alerts = evaluateAlerts();

  it('returns the five newest in range, newest first', () => {
    const range = rangeOfDays(365);
    const latest = latestAlerts({ alerts, rules: DEFAULT_ALERT_RULES, range, platforms: all });
    expect(latest.length).toBeLessThanOrEqual(5);
    const dates = latest.map(alert => alert.triggeredAt);
    expect([...dates].sort().reverse()).toEqual(dates);
    expect(latest.every(alert => alert.triggeredAt >= range.from && alert.triggeredAt <= range.to)).toBe(true);
  });

  it('drops alerts of a deselected platform', () => {
    const latest = latestAlerts({ alerts, rules: DEFAULT_ALERT_RULES, range: rangeOfDays(365), platforms: ['youtube'] });
    expect(latest.every(alert => alert.ruleId === 'default-reach-drop')).toBe(true);
  });

  it('is empty when no platform is selected', () => {
    expect(latestAlerts({ alerts, rules: DEFAULT_ALERT_RULES, range: rangeOfDays(365), platforms: [] })).toEqual([]);
  });
});
