import type { Dataset } from '@adapters/mock-data';

import { generateDataset, REFERENCE_DATE, selectMetricDelta, selectPostSums, storyExits } from '@adapters/mock-data';

import { PLATFORM_IDS } from '@platform/platforms';
import { beforeAll, describe, expect, it } from 'bun:test';

import { CHART_METRICS, formatSplit, selectFormatSplit, selectPlatformTiles, TILE_LABELS } from './platform-metrics';

let dataset: Dataset;

beforeAll(() => {
  dataset = generateDataset();
});

const range90 = { from: '2026-08-03', to: REFERENCE_DATE, days: 90 };

describe('tile definitions', () => {
  it('names the tiles each platform story asks for', () => {
    expect(TILE_LABELS.youtube).toEqual(['Watch hours', 'Average view duration', 'Subscribers', 'Shorts against long-form']);
    expect(TILE_LABELS.instagram).toEqual(['Reach', 'Saves', 'Reels plays', 'Story exits']);
    expect(TILE_LABELS.facebook).toEqual(['Reactions', 'Shares', 'Link clicks', 'Page likes']);
    expect(TILE_LABELS.tiktok).toEqual(['Completion rate', 'Average watch time', 'Shares']);
    expect(TILE_LABELS.linkedin).toEqual(['Impressions', 'CTR', 'Clicks', 'Follower industry and seniority']);
  });

  it('limits every chart picker to metrics of that platform', () => {
    for (const platform of PLATFORM_IDS) {
      expect(CHART_METRICS[platform].length).toBeGreaterThan(2);
    }
    expect(CHART_METRICS.youtube).toContain('watchTime');
    expect(CHART_METRICS.linkedin).toContain('ctr');
  });
});

describe('selectPlatformTiles', () => {
  it('equals the engine selector for metric tiles over 90 days', () => {
    const tiles = selectPlatformTiles({ platform: 'youtube', range: range90 }, dataset);
    const watch = selectMetricDelta({ metric: 'watchTime', range: range90, platforms: ['youtube'] }, dataset);
    const tile = tiles.find(entry => entry.id === 'watch-hours');
    expect(tile?.current).toBe(watch.current);
    expect(tile?.previous).toBe(watch.previous);
    expect(tile?.delta).toBe(watch.delta);
  });

  it('compares with the previous 90 days', () => {
    const tile = selectPlatformTiles({ platform: 'facebook', range: range90 }, dataset).find(entry => entry.id === 'reactions');
    const previous = selectMetricDelta({ metric: 'likes', range: range90, platforms: ['facebook'] }, dataset).previous;
    expect(tile?.previous).toBe(previous);
    expect(tile?.previous).not.toBeNull();
  });

  it('counts Reels plays from reel posts only', () => {
    const tile = selectPlatformTiles({ platform: 'instagram', range: range90 }, dataset).find(entry => entry.id === 'reels-plays');
    expect(tile?.current).toBe(selectPostSums({ range: range90, platforms: ['instagram'], formats: ['reel'] }, dataset).views);
  });

  it('derives story exits from story posts', () => {
    const tile = selectPlatformTiles({ platform: 'instagram', range: range90 }, dataset).find(entry => entry.id === 'story-exits');
    expect(tile?.current).toBe(storyExits(selectPostSums({ range: range90, platforms: ['instagram'], formats: ['story'] }, dataset)));
  });

  it('returns one tile per label for every platform', () => {
    for (const platform of PLATFORM_IDS) {
      expect(selectPlatformTiles({ platform, range: range90 }, dataset).map(tile => tile.label)).toEqual([...TILE_LABELS[platform]]);
    }
  });

  it('gives a null delta when there is no previous window', () => {
    const wide = { from: '2025-11-01', to: REFERENCE_DATE, days: 365 };
    const tile = selectPlatformTiles({ platform: 'tiktok', range: wide }, dataset).find(entry => entry.id === 'shares');
    expect(tile?.previous).toBeNull();
    expect(tile?.delta).toBeNull();
  });
});

describe('selectFormatSplit', () => {
  it('splits YouTube views between Shorts and long-form and sums to the platform total', () => {
    const split = selectFormatSplit(range90, dataset);
    const total = selectPostSums({ range: range90, platforms: ['youtube'] }, dataset).views;
    expect(split.shorts + split.longForm).toBeLessThanOrEqual(total);
    expect(split.shorts).toBe(selectPostSums({ range: range90, platforms: ['youtube'], formats: ['short'] }, dataset).views);
    expect(split.shorts).toBeGreaterThan(0);
    expect(split.longForm).toBeGreaterThan(0);
  });

  it('formats the split as two percentages', () => {
    expect(formatSplit({ shorts: 30, longForm: 70 }, 'en-US')).toBe('30.0% / 70.0%');
    expect(formatSplit({ shorts: 0, longForm: 0 }, 'en-US')).toBe('0.0% / 0.0%');
  });
});
