'use client';

import { useGlobalFilter } from '@features/shell';
import { formatDate } from '@platform/format';
import { PageHeader } from '@platform/kit/page-header';
import { EmptyState } from '@platform/kit/states';
import { useFormatOptions } from '@platform/kit/use-format';
import { useSettings } from '@platform/settings';
import { useMemo } from 'react';

import { buildAudience } from '../model';
import { ActiveHours } from './active-hours';
import { FollowerGrowth } from './follower-growth';
import { RankedLists } from './ranked-lists';
import { Splits } from './splits';

export function AudienceView() {
  const { filter, range } = useGlobalFilter();
  const { weekStart } = useSettings();
  const format = useFormatOptions();
  const platforms = filter.platforms;
  const model = useMemo(() => buildAudience(platforms), [platforms]);
  return (
    <div className="flex flex-col gap-6" data-testid="audience-page">
      <PageHeader title="Audience" description="Who follows you, where they are and when they are active." />
      <FollowerGrowth range={range} platforms={platforms} />
      {model === null
        ? <EmptyState title="No platform selected" description="Select at least one platform to see its audience." />
        : (
            <>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <Splits model={model} />
                <RankedLists model={model} />
              </div>
              <ActiveHours model={model} weekStart={weekStart} />
              <p className="text-caption text-muted-foreground" data-testid="audience-snapshot-caption">
                {`Audience splits and active hours are a snapshot taken at the reference date, ${formatDate(model.takenAt, { locale: format.locale, style: 'long' })}. Follower growth follows the selected range.`}
              </p>
            </>
          )}
    </div>
  );
}
