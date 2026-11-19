'use client';

import type { TileModel } from '../model';

import { getMetric } from '@adapters/mock-data';
import { formatDelta, formatMetric } from '@platform/format';
import { KpiTile, useFormatOptions } from '@platform/kit';

export function KpiRow({ tiles }: { tiles: readonly TileModel[] }) {
  const format = useFormatOptions();
  return (
    <section aria-label="Key metrics" data-testid="overview-kpis" className="grid grid-cols-2 gap-4 md:grid-cols-3 min-[2000px]:grid-cols-6">
      {tiles.map((tile) => {
        const metric = getMetric(tile.metric);
        return (
          <div key={tile.metric} data-testid={`kpi-tile-${tile.metric}`} className="min-w-0">
            <KpiTile
              label={metric.label}
              value={formatMetric(tile.value, metric.unit, format)}
              delta={tile.delta}
              deltaText={formatDelta(tile.delta, format)}
              comparison={tile.comparison}
              sparkline={tile.sparkline}
              className="h-full"
            />
          </div>
        );
      })}
    </section>
  );
}
