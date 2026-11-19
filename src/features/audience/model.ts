import type { AudienceSnapshot, Share } from '@adapters/mock-data';
import type { WeekStart } from '@platform/dates';
import type { DateRange } from '@platform/filter';
import type { PlatformId } from '@platform/platforms';

import { combineAudience, DATASET_WINDOW, selectAudience, selectMetricSeries, selectMetricValue } from '@adapters/mock-data';

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export const HOUR_LABELS: readonly string[] = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));

export interface HeatmapRow {
  label: string
  values: number[]
}

export type AudienceData = Omit<AudienceSnapshot, 'platform'>;

export interface AudienceModel extends AudienceData {
  heatmap: (weekStart: WeekStart) => HeatmapRow[]
}

const REFERENCE_DAY: DateRange = { from: DATASET_WINDOW.end, to: DATASET_WINDOW.end, days: 1 };

export function platformFollowers(platform: PlatformId): number {
  return selectMetricValue({ metric: 'followers', range: REFERENCE_DAY, platforms: [platform] });
}

export function weekdayOrder(weekStart: WeekStart): number[] {
  const first = weekStart === 'monday' ? 1 : 0;
  return Array.from({ length: 7 }, (_, i) => (first + i) % 7);
}

export function remainderOf(items: readonly Share[]): number {
  return Math.max(0, 1 - items.reduce((total, item) => total + item.share, 0));
}

export function buildAudience(platforms: readonly PlatformId[]): AudienceModel | null {
  const entries = platforms.flatMap((platform) => {
    const snapshot = selectAudience(platform);
    return snapshot ? [{ snapshot, followers: platformFollowers(platform) }] : [];
  });
  if (entries.length === 0) {
    return null;
  }
  const data: AudienceData = entries.length === 1 ? entries[0].snapshot : combineAudience(entries)!;
  return {
    ...data,
    heatmap: weekStart => weekdayOrder(weekStart).map(day => ({ label: WEEKDAY_LABELS[day], values: data.activeHours[day] })),
  };
}

export function buildGrowth({ range, platforms }: { range: DateRange, platforms: readonly PlatformId[] }) {
  return selectMetricSeries({ metric: 'followers', range, platforms, split: true });
}
