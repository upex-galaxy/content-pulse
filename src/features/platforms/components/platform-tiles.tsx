'use client';

import type { DateRange } from '@platform/filter';
import type { PlatformId } from '@platform/platforms';

import type { PlatformTile } from '../platform-metrics';
import { selectAudience } from '@adapters/mock-data';
import { formatDelta, formatMetric } from '@platform/format';
import { KpiTile, useFormatOptions } from '@platform/kit';

import { useMemo } from 'react';

import { formatSplit, selectFormatSplit, selectPlatformTiles } from '../platform-metrics';

function topName(items: readonly { name: string, share: number }[] | undefined): string {
  return [...(items ?? [])].sort((a, b) => b.share - a.share)[0]?.name ?? 'No data';
}

function useTiles(platform: PlatformId, range: DateRange): PlatformTile[] {
  return useMemo(() => selectPlatformTiles({ platform, range }), [platform, range]);
}

export function PlatformTiles({ platform, range }: { platform: PlatformId, range: DateRange }) {
  const format = useFormatOptions();
  const tiles = useTiles(platform, range);
  const comparison = `vs previous ${range.days} days`;
  const audience = platform === 'linkedin' ? selectAudience('linkedin') : null;
  const split = platform === 'youtube' ? selectFormatSplit(range) : null;
  return (
    <section aria-label="Platform metrics" data-testid="platform-tiles" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((tile) => {
        const isAudience = tile.kind === 'audience';
        const value = isAudience
          ? topName(audience?.industries)
          : tile.kind === 'split' && split ? formatSplit(split, format.locale) : formatMetric(tile.current, tile.unit, format);
        const deltaText = isAudience ? `Top seniority: ${topName(audience?.seniority)}` : formatDelta(tile.delta, format);
        return (
          <div key={tile.id} data-testid={`platform-kpi-${tile.id}`} className="min-w-0">
            <KpiTile label={tile.label} value={value} delta={isAudience ? null : tile.delta} deltaText={deltaText} comparison={comparison} className="h-full" />
          </div>
        );
      })}
    </section>
  );
}
