'use client';

import type { PlatformId } from '@platform/platforms';

import { useGlobalFilter } from '@features/shell';
import { PageHeader } from '@platform/kit';
import { PLATFORM_LABELS } from '@platform/platforms';
import { useSettings } from '@platform/settings';

import { AudiencePanel } from './audience-panel';
import { DisabledNotice } from './disabled-notice';
import { FormatSplitPanel } from './format-split-panel';
import { PlatformChart } from './platform-chart';
import { PlatformTiles } from './platform-tiles';
import { TopPosts } from './top-posts';

export function PlatformView({ platform }: { platform: PlatformId }) {
  const { range } = useGlobalFilter();
  const { enabledPlatforms } = useSettings();
  const label = PLATFORM_LABELS[platform];
  const enabled = enabledPlatforms.includes(platform);
  return (
    <div data-testid="platform-view" data-platform={platform} className="flex flex-col gap-6">
      <PageHeader title={label} description={`${label} metrics for the selected range.`} />
      {enabled
        ? (
            <>
              <PlatformTiles platform={platform} range={range} />
              <PlatformChart platform={platform} range={range} />
              {platform === 'youtube' && <FormatSplitPanel range={range} />}
              {platform === 'linkedin' && <AudiencePanel />}
              <TopPosts platform={platform} range={range} />
            </>
          )
        : <DisabledNotice label={label} />}
    </div>
  );
}
