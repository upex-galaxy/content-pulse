import type { AlertRule, Dataset } from './index';

import { beforeAll, describe, expect, it } from 'bun:test';

import { DATASET_WINDOW, DEFAULT_ALERT_RULES, evaluateAlerts, evaluateRule, generateDataset, PLANNING_WINDOW, postCurve, REFERENCE_DATE, selectAccountMedian, selectMetricDelta, selectMetricSeries, selectMetricValue, selectPosts, selectPostSums, selectTopPosts, storyExits } from './index';

let dataset: Dataset;

beforeAll(() => {
  dataset = generateDataset();
});

const range30 = { from: '2026-10-02', to: REFERENCE_DATE, days: 30 };

describe('dataset generation', () => {
  it('is deterministic for the fixed seed', () => {
    const again = generateDataset();
    expect(again.posts).toEqual(dataset.posts);
    expect(again.accountDaily).toEqual(dataset.accountDaily);
    expect(again.audience).toEqual(dataset.audience);
  });

  it('changes with another seed', () => {
    expect(generateDataset(7).posts[0]).not.toEqual(dataset.posts[0]);
  });

  it('has about 2,000 posts across the five platforms', () => {
    expect(dataset.posts.length).toBeGreaterThan(1800);
    expect(dataset.posts.length).toBeLessThan(2200);
    expect(new Set(dataset.posts.map(post => post.platform)).size).toBe(5);
  });

  it('has 1,825 account-daily rows, 365 per platform, ending on the reference date', () => {
    expect(dataset.accountDaily.length).toBe(1825);
    const youtube = dataset.accountDaily.filter(row => row.platform === 'youtube');
    expect(youtube.length).toBe(365);
    expect(youtube.at(-1)?.day).toBe(REFERENCE_DATE);
    expect(youtube[0].day).toBe(DATASET_WINDOW.start);
  });

  it('has one audience snapshot per platform with a 7 by 24 heatmap', () => {
    expect(dataset.audience.map(snapshot => snapshot.platform)).toEqual(['youtube', 'instagram', 'facebook', 'tiktok', 'linkedin']);
    expect(dataset.audience[0].activeHours.length).toBe(7);
    expect(dataset.audience[0].activeHours[0].length).toBe(24);
    expect(dataset.audience[0].topCountries.length).toBe(10);
  });

  it('places statuses in time and gives totals only to published posts', () => {
    for (const post of dataset.posts) {
      const totals = dataset.totals[post.id];
      if (post.status === 'published') {
        expect(post.publishedAt! >= DATASET_WINDOW.start && post.publishedAt! <= DATASET_WINDOW.end).toBe(true);
        expect(totals.impressions).toBeGreaterThan(0);
      }
      else {
        expect(post.scheduledAt! >= PLANNING_WINDOW.start && post.scheduledAt! <= PLANNING_WINDOW.end).toBe(true);
        expect(Object.values(totals).every(value => value === 0)).toBe(true);
      }
    }
    expect(dataset.posts.some(post => post.status === 'scheduled')).toBe(true);
    expect(dataset.posts.some(post => post.status === 'draft')).toBe(true);
  });

  it('generates local SVG avatars with no URL', () => {
    for (const account of dataset.accounts) {
      expect(account.avatarSvg.startsWith('<svg')).toBe(true);
      expect(account.avatarSvg).not.toMatch(/https?:|url\(|href/);
    }
  });

  it('stores no post curve', () => {
    expect(JSON.stringify(dataset)).not.toContain('curve');
  });

  it('keeps TikTok durations and average watch time short', () => {
    const tiktok = dataset.posts.filter(post => post.platform === 'tiktok');
    expect(Math.max(...tiktok.map(post => post.durationSec))).toBeLessThanOrEqual(300);
    const range90 = { from: '2026-08-03', to: REFERENCE_DATE, days: 90 };
    expect(selectMetricValue({ metric: 'avgViewDuration', range: range90, platforms: ['tiktok'] }, dataset)).toBeLessThan(120);
  });
});

describe('postCurve', () => {
  it('gives 30 daily values that sum to the lifetime total', () => {
    const post = dataset.posts.find(candidate => candidate.status === 'published')!;
    const totals = { ...dataset.totals[post.id], views: 10000 };
    const curve = postCurve({ post, totals });
    expect(curve.length).toBe(30);
    expect(curve.reduce((sum, value) => sum + value, 0)).toBe(10000);
    expect(curve[0]).toBeGreaterThan(curve[29]);
  });
});

describe('selectors', () => {
  it('filters posts by range and platforms', () => {
    const posts = selectPosts({ range: range30, platforms: ['youtube', 'tiktok'] }, dataset);
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      expect(['youtube', 'tiktok']).toContain(post.platform);
      expect(post.publishedAt! >= range30.from && post.publishedAt! <= range30.to).toBe(true);
    }
  });

  it('sums account metrics over the range', () => {
    const expected = dataset.accountDaily
      .filter(row => row.platform === 'tiktok' && row.day >= range30.from && row.day <= range30.to)
      .reduce((sum, row) => sum + row.reach, 0);
    expect(selectMetricValue({ metric: 'reach', range: range30, platforms: ['tiktok'] }, dataset)).toBe(expected);
  });

  it('takes followers at the last day of the range', () => {
    const last = dataset.accountDaily.filter(row => row.day === REFERENCE_DATE).reduce((sum, row) => sum + row.followers, 0);
    expect(selectMetricValue({ metric: 'followers', range: range30, platforms: ['youtube', 'instagram', 'facebook', 'tiktok', 'linkedin'] }, dataset)).toBe(last);
  });

  it('compares a 30-day range with the 30 days before it', () => {
    const delta = selectMetricDelta({ metric: 'reach', range: range30, platforms: ['instagram'] }, dataset);
    expect(delta.previousRange).toEqual({ from: '2026-09-02', to: '2026-10-01', days: 30 });
    const previous = selectMetricValue({ metric: 'reach', range: delta.previousRange!, platforms: ['instagram'] }, dataset);
    expect(delta.delta).toBeCloseTo((delta.current - previous) / previous, 10);
  });

  it('has no comparison for 365 days', () => {
    const delta = selectMetricDelta({ metric: 'reach', range: { from: DATASET_WINDOW.start, to: REFERENCE_DATE, days: 365 }, platforms: ['youtube'] }, dataset);
    expect(delta.delta).toBeNull();
    expect(delta.previous).toBeNull();
  });

  it('builds one daily series per platform when split', () => {
    const { days, series } = selectMetricSeries({ metric: 'reach', range: range30, platforms: ['youtube', 'linkedin'], split: true }, dataset);
    expect(days.length).toBe(30);
    expect(series.map(entry => entry.key)).toEqual(['youtube', 'linkedin']);
    expect(series[0].values.length).toBe(30);
  });

  it('ranks top posts by engagements', () => {
    const top = selectTopPosts({ range: range30, platforms: ['instagram'], limit: 5 }, dataset);
    const scores = top.map((post) => { const t = dataset.totals[post.id]; return t.likes + t.comments + t.shares + t.saves; });
    expect(top.length).toBe(5);
    expect([...scores].sort((a, b) => b - a)).toEqual(scores);
  });
});

describe('derived metrics (architecture-specs 2.2)', () => {
  const posts = () => selectPosts({ range: range30, platforms: ['youtube'] }, dataset).map(post => dataset.totals[post.id]);

  it('engagement rate is engagements over impressions', () => {
    const totals = posts();
    const engagements = totals.reduce((sum, t) => sum + t.likes + t.comments + t.shares + t.saves, 0);
    const impressions = totals.reduce((sum, t) => sum + t.impressions, 0);
    expect(selectMetricValue({ metric: 'engagementRate', range: range30, platforms: ['youtube'] }, dataset)).toBeCloseTo(engagements / impressions, 10);
  });

  it('CTR is clicks over impressions', () => {
    const totals = posts();
    const clicks = totals.reduce((sum, t) => sum + t.clicks, 0);
    const impressions = totals.reduce((sum, t) => sum + t.impressions, 0);
    expect(selectMetricValue({ metric: 'ctr', range: range30, platforms: ['youtube'] }, dataset)).toBeCloseTo(clicks / impressions, 10);
  });

  it('watch hours and average view duration come from watch time', () => {
    const totals = posts();
    const watch = totals.reduce((sum, t) => sum + t.watchTimeSec, 0);
    const views = totals.reduce((sum, t) => sum + t.views, 0);
    expect(selectMetricValue({ metric: 'watchTime', range: range30, platforms: ['youtube'] }, dataset)).toBeCloseTo(watch / 3600, 6);
    expect(selectMetricValue({ metric: 'avgViewDuration', range: range30, platforms: ['youtube'] }, dataset)).toBeCloseTo(watch / views, 6);
  });

  it('Reels plays are reel views and story exits are story views times one minus completion', () => {
    const instagram = selectPosts({ range: range30, platforms: ['instagram'] }, dataset);
    const reels = instagram.filter(post => post.format === 'reel').reduce((sum, post) => sum + dataset.totals[post.id].views, 0);
    expect(selectPostSums({ range: range30, platforms: ['instagram'], formats: ['reel'] }, dataset).views).toBe(reels);
    const exits = instagram.filter(post => post.format === 'story').reduce((sum, post) => sum + dataset.totals[post.id].views * (1 - dataset.totals[post.id].completionRate), 0);
    expect(storyExits(selectPostSums({ range: range30, platforms: ['instagram'], formats: ['story'] }, dataset))).toBe(Math.round(exits));
  });
});

describe('alerts', () => {
  const rule: AlertRule = { id: 'reach-drop', metric: 'reach', platform: 'all', condition: 'change', threshold: -20, windowDays: 7, enabled: true };

  it('fires on days the condition turns true with stable ids and a severity', () => {
    const alerts = evaluateRule(rule, dataset);
    expect(alerts.length).toBeGreaterThan(0);
    for (const alert of alerts) {
      expect(alert.id).toBe(`reach-drop:${alert.triggeredAt}`);
      expect(['low', 'medium', 'high']).toContain(alert.severity);
    }
    expect(new Set(alerts.map(alert => alert.triggeredAt)).size).toBe(alerts.length);
  });

  it('produces no alert for a disabled rule', () => {
    expect(evaluateAlerts([{ ...rule, enabled: false }], dataset)).toEqual([]);
  });

  it('uses the default rule set and produces at least one alert', () => {
    const alerts = evaluateAlerts(undefined, dataset);
    expect(alerts.length).toBeGreaterThan(0);
    expect(alerts.every(alert => DEFAULT_ALERT_RULES.some(defaultRule => defaultRule.id === alert.ruleId))).toBe(true);
  });

  it('is identical on re-evaluation', () => {
    expect(evaluateAlerts(undefined, dataset)).toEqual(evaluateAlerts(undefined, dataset));
  });
});

describe('selectAccountMedian', () => {
  it('can restrict the median to posts that pass a predicate', () => {
    const query = { accountId: 'acct-facebook', value: (totals: { completionRate: number }) => totals.completionRate };
    const all = selectAccountMedian(query, dataset);
    const videoOnly = selectAccountMedian({ ...query, include: totals => totals.completionRate > 0 }, dataset);
    expect(all).toBe(0);
    expect(videoOnly).toBeGreaterThan(0);
  });
});
