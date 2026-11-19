import type { Sums } from './sums';
import type { AudienceSnapshot, CityShare, Share } from './types';

import { metricFromSums } from './sums';

export function engagementRate(sums: Sums): number {
  return metricFromSums('engagementRate', sums);
}

export function clickThroughRate(sums: Sums): number {
  return metricFromSums('ctr', sums);
}

export function watchHours(sums: Sums): number {
  return metricFromSums('watchTime', sums);
}

export function averageViewDuration(sums: Sums): number {
  return metricFromSums('avgViewDuration', sums);
}

export function completionRate(sums: Sums): number {
  return metricFromSums('completionRate', sums);
}

export function storyExits(storySums: Sums): number {
  return Math.round(storySums.views - storySums.completionWeighted);
}

function mergeShares<T extends Share>(lists: { items: T[], weight: number }[], key: (item: T) => string): T[] {
  const total = lists.reduce((sum, list) => sum + list.weight, 0);
  const merged = new Map<string, T>();
  for (const { items, weight } of lists) {
    for (const item of items) {
      const id = key(item);
      const share = (item.share * weight) / (total || 1);
      const existing = merged.get(id);
      merged.set(id, existing ? { ...existing, share: existing.share + share } : { ...item, share });
    }
  }
  return [...merged.values()].map(item => ({ ...item, share: Math.round(item.share * 10000) / 10000 }));
}

export function combineAudience(snapshots: { snapshot: AudienceSnapshot, followers: number }[]): Omit<AudienceSnapshot, 'platform'> | null {
  if (snapshots.length === 0) {
    return null;
  }
  const lists = <T extends Share>(pick: (snapshot: AudienceSnapshot) => T[]) => snapshots.map(entry => ({ items: pick(entry.snapshot), weight: entry.followers }));
  const byName = (item: Share) => item.name;
  const top = <T extends Share>(items: T[]) => items.sort((a, b) => b.share - a.share).slice(0, 10);
  const total = snapshots.reduce((sum, entry) => sum + entry.followers, 0) || 1;
  const activeHours = snapshots[0].snapshot.activeHours.map((row, d) => row.map((_, h) => Math.round(snapshots.reduce((sum, entry) => sum + entry.snapshot.activeHours[d][h] * entry.followers, 0) / total * 1000) / 1000));
  return {
    takenAt: snapshots[0].snapshot.takenAt,
    ageBuckets: mergeShares(lists(s => s.ageBuckets), byName),
    gender: mergeShares(lists(s => s.gender), byName),
    topCountries: top(mergeShares(lists(s => s.topCountries), byName)),
    topCities: top(mergeShares<CityShare>(lists(s => s.topCities), city => `${city.name}|${city.country}`)),
    devices: mergeShares(lists(s => s.devices), byName),
    activeHours,
    industries: mergeShares(lists(s => s.industries), byName),
    seniority: mergeShares(lists(s => s.seniority), byName),
  };
}
