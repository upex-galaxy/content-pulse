import type { Dataset, MetricId, PostFormat, Sums } from '@adapters/mock-data';
import type { DateRange } from '@platform/filter';
import type { NumberLocale } from '@platform/format';
import type { PlatformId } from '@platform/platforms';

import { DATASET_WINDOW, getDataset, selectMetricValue, selectPostSums, storyExits } from '@adapters/mock-data';
import { previousDateRange } from '@platform/filter';
import { formatPercent } from '@platform/format';

export type TileUnit = 'count' | 'percent' | 'duration' | 'hours';

export type TileKind = 'metric' | 'format' | 'split' | 'audience';

export interface PlatformTile {
  id: string
  label: string
  unit: TileUnit
  kind: TileKind
  current: number
  previous: number | null
  delta: number | null
}

interface TileDefinition {
  id: string
  label: string
  unit: TileUnit
  kind: TileKind
  metric?: MetricId
  formats?: readonly PostFormat[]
  fromSums?: (sums: Sums) => number
}

const SHORT_FORMATS: readonly PostFormat[] = ['short'];
const LONG_FORM_FORMATS: readonly PostFormat[] = ['video', 'live'];

const TILES: Record<PlatformId, readonly TileDefinition[]> = {
  youtube: [
    { id: 'watch-hours', label: 'Watch hours', unit: 'hours', kind: 'metric', metric: 'watchTime' },
    { id: 'average-view-duration', label: 'Average view duration', unit: 'duration', kind: 'metric', metric: 'avgViewDuration' },
    { id: 'subscribers', label: 'Subscribers', unit: 'count', kind: 'metric', metric: 'followers' },
    { id: 'shorts-against-long-form', label: 'Shorts against long-form', unit: 'percent', kind: 'split' },
  ],
  instagram: [
    { id: 'reach', label: 'Reach', unit: 'count', kind: 'metric', metric: 'reach' },
    { id: 'saves', label: 'Saves', unit: 'count', kind: 'metric', metric: 'saves' },
    { id: 'reels-plays', label: 'Reels plays', unit: 'count', kind: 'format', formats: ['reel'], fromSums: sums => sums.views },
    { id: 'story-exits', label: 'Story exits', unit: 'count', kind: 'format', formats: ['story'], fromSums: storyExits },
  ],
  facebook: [
    { id: 'reactions', label: 'Reactions', unit: 'count', kind: 'metric', metric: 'likes' },
    { id: 'shares', label: 'Shares', unit: 'count', kind: 'metric', metric: 'shares' },
    { id: 'link-clicks', label: 'Link clicks', unit: 'count', kind: 'metric', metric: 'clicks' },
    { id: 'page-likes', label: 'Page likes', unit: 'count', kind: 'metric', metric: 'followers' },
  ],
  tiktok: [
    { id: 'completion-rate', label: 'Completion rate', unit: 'percent', kind: 'metric', metric: 'completionRate' },
    { id: 'average-watch-time', label: 'Average watch time', unit: 'duration', kind: 'metric', metric: 'avgViewDuration' },
    { id: 'shares', label: 'Shares', unit: 'count', kind: 'metric', metric: 'shares' },
  ],
  linkedin: [
    { id: 'impressions', label: 'Impressions', unit: 'count', kind: 'metric', metric: 'impressions' },
    { id: 'ctr', label: 'CTR', unit: 'percent', kind: 'metric', metric: 'ctr' },
    { id: 'clicks', label: 'Clicks', unit: 'count', kind: 'metric', metric: 'clicks' },
    { id: 'follower-industry-and-seniority', label: 'Follower industry and seniority', unit: 'count', kind: 'audience' },
  ],
};

export const TILE_LABELS: Record<PlatformId, readonly string[]> = {
  youtube: TILES.youtube.map(tile => tile.label),
  instagram: TILES.instagram.map(tile => tile.label),
  facebook: TILES.facebook.map(tile => tile.label),
  tiktok: TILES.tiktok.map(tile => tile.label),
  linkedin: TILES.linkedin.map(tile => tile.label),
};

export const CHART_METRICS: Record<PlatformId, readonly MetricId[]> = {
  youtube: ['watchTime', 'avgViewDuration', 'followers', 'views', 'engagementRate'],
  instagram: ['reach', 'saves', 'views', 'followers', 'engagementRate'],
  facebook: ['likes', 'shares', 'clicks', 'followers', 'engagementRate'],
  tiktok: ['completionRate', 'avgViewDuration', 'shares', 'views', 'engagementRate'],
  linkedin: ['impressions', 'ctr', 'clicks', 'followers', 'engagementRate'],
};

export interface FormatSplit {
  shorts: number
  longForm: number
}

export function selectFormatSplit(range: DateRange, dataset: Dataset = getDataset()): FormatSplit {
  return {
    shorts: selectPostSums({ range, platforms: ['youtube'], formats: SHORT_FORMATS }, dataset).views,
    longForm: selectPostSums({ range, platforms: ['youtube'], formats: LONG_FORM_FORMATS }, dataset).views,
  };
}

export function shortsShare(split: FormatSplit): number {
  const total = split.shorts + split.longForm;
  return total > 0 ? split.shorts / total : 0;
}

export function formatSplit(split: FormatSplit, locale: NumberLocale): string {
  const shorts = shortsShare(split);
  const total = split.shorts + split.longForm;
  return `${formatPercent(shorts, { locale })} / ${formatPercent(total > 0 ? 1 - shorts : 0, { locale })}`;
}

interface TileQuery {
  platform: PlatformId
  range: DateRange
}

function valueOf(query: TileQuery & { definition: TileDefinition }, dataset: Dataset): number {
  const { definition, platform, range } = query;
  switch (definition.kind) {
    case 'metric':
      return selectMetricValue({ metric: definition.metric as MetricId, range, platforms: [platform] }, dataset);
    case 'format':
      return (definition.fromSums as (sums: Sums) => number)(selectPostSums({ range, platforms: [platform], formats: definition.formats }, dataset));
    case 'split':
      return shortsShare(selectFormatSplit(range, dataset));
    default:
      return 0;
  }
}

export function selectPlatformTiles(query: TileQuery, dataset: Dataset = getDataset()): PlatformTile[] {
  const { platform, range } = query;
  const previousRange = previousDateRange(range, DATASET_WINDOW.start);
  return TILES[platform].map((definition) => {
    const current = valueOf({ definition, platform, range }, dataset);
    const previous = previousRange && definition.kind !== 'audience' ? valueOf({ definition, platform, range: previousRange }, dataset) : null;
    const delta = previous === null || previous === 0 ? null : (current - previous) / previous;
    return { id: definition.id, label: definition.label, unit: definition.unit, kind: definition.kind, current, previous, delta };
  });
}

export function formatShare(share: number): string {
  return `${(share * 100).toFixed(1)}%`;
}
