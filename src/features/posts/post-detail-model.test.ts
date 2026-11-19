import { generateDataset, REFERENCE_DATE } from '@adapters/mock-data';

import { addDays } from '@platform/dates';
import { describe, expect, it } from 'bun:test';

import { buildPostDetail, curveAvailability, percentDifference } from './post-detail-model';

const dataset = generateDataset();

describe('curveAvailability', () => {
  it('shows the full 30 days for an old post', () => {
    expect(curveAvailability(addDays(REFERENCE_DATE, -90), REFERENCE_DATE)).toBe(30);
    expect(curveAvailability(addDays(REFERENCE_DATE, -30), REFERENCE_DATE)).toBe(30);
  });

  it('truncates a post published 10 days before the reference date to 10 days', () => {
    expect(curveAvailability(addDays(REFERENCE_DATE, -10), REFERENCE_DATE)).toBe(10);
  });

  it('has no complete day for a post published on the reference date', () => {
    expect(curveAvailability(REFERENCE_DATE, REFERENCE_DATE)).toBe(0);
  });
});

describe('percentDifference', () => {
  it('is the change against the median', () => {
    expect(percentDifference(150, 100)).toBeCloseTo(0.5, 10);
    expect(percentDifference(50, 100)).toBeCloseTo(-0.5, 10);
  });

  it('is null when the median is zero', () => {
    expect(percentDifference(10, 0)).toBeNull();
  });
});

describe('buildPostDetail', () => {
  const published = dataset.posts.find(post => post.status === 'published' && post.publishedAt! < addDays(REFERENCE_DATE, -60))!;

  it('returns null for an unknown id', () => {
    expect(buildPostDetail('unknown-id', dataset)).toBeNull();
  });

  it('lists the thirteen lifetime metrics of a published post', () => {
    const detail = buildPostDetail(published.id, dataset)!;
    expect(detail.hasMetrics).toBe(true);
    expect(detail.metrics.map(metric => metric.id)).toEqual(['impressions', 'reach', 'views', 'engagements', 'engagementRate', 'clicks', 'saves', 'shares', 'comments', 'likes', 'watchTime', 'completionRate', 'followersGained']);
  });

  it('computes the median over the published posts of the same account', () => {
    const detail = buildPostDetail(published.id, dataset)!;
    const peers = dataset.posts.filter(post => post.accountId === published.accountId && post.status === 'published');
    const sorted = peers.map(post => dataset.totals[post.id].impressions).sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    const expected = sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
    const impressions = detail.metrics.find(metric => metric.id === 'impressions')!;
    expect(impressions.median).toBe(expected);
    expect(detail.peerCount).toBe(peers.length);
  });

  it('computes the difference in percent against the median', () => {
    const detail = buildPostDetail(published.id, dataset)!;
    const views = detail.metrics.find(metric => metric.id === 'views')!;
    expect(views.difference).toBe(views.median === 0 ? null : (views.value! - views.median) / views.median);
  });

  it('gives a 30 value curve that sums to the lifetime views', () => {
    const detail = buildPostDetail(published.id, dataset)!;
    expect(detail.curve.available).toBe(30);
    expect(detail.curve.series.views.length).toBe(30);
    expect(detail.curve.series.views.reduce((sum, value) => sum + value, 0)).toBe(dataset.totals[published.id].views);
  });

  it('truncates the curve of a recent post', () => {
    const recent = dataset.posts.find(post => post.status === 'published' && post.publishedAt === addDays(REFERENCE_DATE, -10))!;
    expect(recent).toBeDefined();
    const detail = buildPostDetail(recent.id, dataset)!;
    expect(detail.curve.available).toBe(10);
    expect(detail.curve.series.views.length).toBe(10);
  });

  it('reports no metrics for a scheduled or draft post', () => {
    const planned = dataset.posts.find(post => post.status !== 'published')!;
    const detail = buildPostDetail(planned.id, dataset)!;
    expect(detail.hasMetrics).toBe(false);
    expect(detail.metrics).toEqual([]);
    expect(detail.curve.available).toBe(0);
    expect(detail.date).toBe(planned.scheduledAt ?? planned.publishedAt!);
    expect(detail.post.status).toBe(planned.status);
  });

  it('shows no completion rate for a post without video data', () => {
    const noVideo = dataset.posts.find(post => post.status === 'published' && dataset.totals[post.id].completionRate === 0)!;
    const detail = buildPostDetail(noVideo.id, dataset)!;
    const completion = detail.metrics.find(metric => metric.id === 'completionRate')!;
    expect(completion.value).toBeNull();
    expect(completion.difference).toBeNull();
  });
});

describe('completion rate median', () => {
  it('ignores posts without video data', () => {
    const video = dataset.posts.find(post => post.platform === 'facebook' && post.status === 'published' && dataset.totals[post.id].completionRate > 0)!;
    const detail = buildPostDetail(video.id, dataset)!;
    const rates = dataset.posts
      .filter(post => post.accountId === video.accountId && post.status === 'published' && dataset.totals[post.id].completionRate > 0)
      .map(post => dataset.totals[post.id].completionRate)
      .sort((a, b) => a - b);
    const middle = Math.floor(rates.length / 2);
    const expected = rates.length % 2 === 1 ? rates[middle] : (rates[middle - 1] + rates[middle]) / 2;
    const completion = detail.metrics.find(metric => metric.id === 'completionRate')!;
    expect(completion.median).toBeGreaterThan(0);
    expect(completion.median).toBe(expected);
    expect(completion.difference).not.toBeNull();
  });
});
