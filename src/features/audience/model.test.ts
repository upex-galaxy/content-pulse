import { DATASET_WINDOW } from '@adapters/mock-data/constants';
import { selectAudience, selectMetricSeries } from '@adapters/mock-data/selectors';
import { addDays } from '@platform/dates';
import { PLATFORM_IDS } from '@platform/platforms';
import { describe, expect, it } from 'bun:test';

import { buildAudience, buildGrowth, HOUR_LABELS, platformFollowers, remainderOf, WEEKDAY_LABELS, weekdayOrder } from './model';

const sum = (items: { share: number }[]) => items.reduce((total, item) => total + item.share, 0);

describe('platformFollowers', () => {
  it('reads followers on the reference date', () => {
    expect(platformFollowers('youtube')).toBeGreaterThan(0);
    expect(platformFollowers('youtube')).not.toBe(platformFollowers('linkedin'));
  });
});

describe('buildAudience', () => {
  it('returns null with no platform selected', () => {
    expect(buildAudience([])).toBeNull();
  });

  it('is the platform snapshot itself for one platform', () => {
    const model = buildAudience(['instagram']);
    const snapshot = selectAudience('instagram');
    expect(model?.ageBuckets).toEqual(snapshot?.ageBuckets);
    expect(model?.gender).toEqual(snapshot?.gender);
    expect(model?.topCountries).toEqual(snapshot?.topCountries);
    expect(model?.topCities).toEqual(snapshot?.topCities);
    expect(model?.devices).toEqual(snapshot?.devices);
    expect(model?.activeHours).toEqual(snapshot?.activeHours);
  });

  it('weights two platforms by followers', () => {
    const model = buildAudience(['youtube', 'linkedin']);
    const a = selectAudience('youtube');
    const b = selectAudience('linkedin');
    const wa = platformFollowers('youtube');
    const wb = platformFollowers('linkedin');
    const expected = (a!.devices[0].share * wa + b!.devices[0].share * wb) / (wa + wb);
    expect(model?.devices.find(item => item.name === a!.devices[0].name)?.share).toBeCloseTo(expected, 3);
  });

  it('keeps age, gender and device shares at 100 percent for every platform mix', () => {
    const mixes = [['youtube', 'linkedin'], [...PLATFORM_IDS], ['tiktok'], ['facebook', 'instagram', 'tiktok']] as const;
    for (const mix of mixes) {
      const model = buildAudience([...mix])!;
      expect(sum(model.ageBuckets)).toBeCloseTo(1, 2);
      expect(sum(model.gender)).toBeCloseTo(1, 2);
      expect(sum(model.devices)).toBeCloseTo(1, 2);
    }
  });

  it('ranks at most ten countries and cities by share', () => {
    for (const mix of [['youtube'], [...PLATFORM_IDS]] as const) {
      const model = buildAudience([...mix])!;
      for (const list of [model.topCountries, model.topCities]) {
        expect(list.length).toBeLessThanOrEqual(10);
        expect(list.map(item => item.share)).toEqual([...list].map(item => item.share).sort((x, y) => y - x));
      }
    }
  });

  it('states the snapshot date as the reference date', () => {
    expect(buildAudience(['youtube'])?.takenAt).toBe(DATASET_WINDOW.end);
    expect(buildAudience(['youtube', 'tiktok'])?.takenAt).toBe(DATASET_WINDOW.end);
  });
});

describe('remainderOf', () => {
  it('completes a top list to 100 percent', () => {
    const model = buildAudience([...PLATFORM_IDS])!;
    expect(sum(model.topCountries) + remainderOf(model.topCountries)).toBeCloseTo(1, 6);
    expect(sum(model.topCities) + remainderOf(model.topCities)).toBeCloseTo(1, 6);
  });

  it('never goes below zero', () => {
    expect(remainderOf([{ name: 'a', share: 0.7 }, { name: 'b', share: 0.4 }])).toBe(0);
  });
});

describe('weekdayOrder', () => {
  it('starts on Monday', () => {
    expect(weekdayOrder('monday')).toEqual([1, 2, 3, 4, 5, 6, 0]);
    expect(weekdayOrder('monday').map(day => WEEKDAY_LABELS[day])[0]).toBe('Mon');
  });

  it('starts on Sunday', () => {
    expect(weekdayOrder('sunday')).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});

describe('heatmap shape', () => {
  it('has 24 hour labels', () => {
    expect(HOUR_LABELS).toHaveLength(24);
    expect(HOUR_LABELS[0]).toBe('00');
    expect(HOUR_LABELS[23]).toBe('23');
  });

  it('orders rows by the week start with 24 values each', () => {
    const model = buildAudience(['youtube'])!;
    const monday = model.heatmap('monday');
    expect(monday).toHaveLength(7);
    expect(monday.map(row => row.label)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    expect(monday.every(row => row.values.length === 24)).toBe(true);
    expect(monday[6].values).toEqual(model.activeHours[0]);
    expect(monday[0].values).toEqual(model.activeHours[1]);
    expect(model.heatmap('sunday')[0].label).toBe('Sun');
  });
});

describe('buildGrowth', () => {
  it('returns one daily follower series per selected platform over the range', () => {
    const range = { from: addDays(DATASET_WINDOW.end, -89), to: DATASET_WINDOW.end, days: 90 };
    const growth = buildGrowth({ range, platforms: ['youtube', 'tiktok'] });
    expect(growth.days).toHaveLength(90);
    expect(growth.series.map(entry => entry.key)).toEqual(['youtube', 'tiktok']);
    expect(growth.series.every(entry => entry.values.length === 90)).toBe(true);
    expect(growth.series[0].values).toEqual(selectMetricSeries({ metric: 'followers', range, platforms: ['youtube'], split: true }).series[0].values);
  });

  it('is empty with no platform', () => {
    const range = { from: addDays(DATASET_WINDOW.end, -6), to: DATASET_WINDOW.end, days: 7 };
    expect(buildGrowth({ range, platforms: [] }).series).toEqual([]);
  });
});
