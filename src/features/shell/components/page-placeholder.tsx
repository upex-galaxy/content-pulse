'use client';

import { formatDate } from '@platform/format';
import { PageHeader } from '@platform/kit/page-header';
import { PlatformChip } from '@platform/kit/platform-chip';
import { useFormatOptions } from '@platform/kit/use-format';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@platform/ui/card';
import { Construction } from 'lucide-react';

import { useGlobalFilter } from '../use-global-filter';

export interface PagePlaceholderProps {
  title: string
  description: string
  story: string
  showFilter?: boolean
}

export function PagePlaceholder({ title, description, story, showFilter = true }: PagePlaceholderProps) {
  const { filter, range } = useGlobalFilter();
  const format = useFormatOptions();
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-1">
            <CardTitle className="flex items-center gap-2">
              <Construction aria-hidden className="size-4 text-muted-foreground" />
              This page is on its way
            </CardTitle>
            <CardDescription>{`Story ${story} builds this view on the shared frame, data engine and kit.`}</CardDescription>
          </div>
        </CardHeader>
        {showFilter && (
          <CardContent className="flex flex-wrap items-center gap-2 text-body-sm text-muted-foreground">
            <span>{`Showing ${formatDate(range.from, format)} to ${formatDate(range.to, format)} for`}</span>
            {filter.platforms.map(platform => <PlatformChip key={platform} platform={platform} />)}
          </CardContent>
        )}
      </Card>
    </>
  );
}
