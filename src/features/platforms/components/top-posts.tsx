'use client';

import type { DateRange } from '@platform/filter';
import type { PlatformId } from '@platform/platforms';

import { postTotals, selectTopPosts } from '@adapters/mock-data';
import { csvFileName } from '@platform/csv';
import { formatCount, formatDate } from '@platform/format';
import { EmptyState, useFormatOptions } from '@platform/kit';
import { ExportCsvButton } from '@platform/kit/export-csv-button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@platform/ui/card';
import Link from 'next/link';
import { useMemo } from 'react';

import { PLATFORM_TOP_POSTS_CSV_COLUMNS } from '../top-posts-csv';

export function TopPosts({ platform, range }: { platform: PlatformId, range: DateRange }) {
  const format = useFormatOptions();
  const posts = useMemo(() => selectTopPosts({ range, platforms: [platform], limit: 5 }), [platform, range]);
  const rows = useMemo(() => posts.map((post) => {
    const totals = postTotals(post.id);
    return { post, engagements: totals ? totals.likes + totals.comments + totals.shares + totals.saves : 0 };
  }), [posts]);
  return (
    <Card data-testid="top-posts">
      <CardHeader>
        <div className="flex flex-col gap-1">
          <CardTitle>Top posts</CardTitle>
          <CardDescription>Most engaging posts in the selected range</CardDescription>
        </div>
        <ExportCsvButton rows={rows} columns={PLATFORM_TOP_POSTS_CSV_COLUMNS} fileName={csvFileName({ view: `${platform}-top-posts`, from: range.from, to: range.to })} />
      </CardHeader>
      <CardContent>
        {posts.length === 0
          ? <EmptyState title="No posts in this range" description="Widen the date range to see posts." />
          : (
              <ol className="flex flex-col divide-y divide-border">
                {posts.map((post) => {
                  const totals = postTotals(post.id);
                  const engagements = totals ? totals.likes + totals.comments + totals.shares + totals.saves : 0;
                  return (
                    <li key={post.id} data-testid={`top-post-${post.id}`} className="flex flex-wrap items-center justify-between gap-2 py-2 text-body-sm">
                      <div className="flex min-w-0 flex-col">
                        <Link href={`/posts/${post.id}`} className="truncate font-medium text-primary underline-offset-2 hover:underline">{post.title}</Link>
                        <span className="text-caption text-muted-foreground">{`${post.format} · ${post.publishedAt ? formatDate(post.publishedAt, { locale: format.locale }) : 'unpublished'}`}</span>
                      </div>
                      <span className="tabular-nums text-muted-foreground">{`${formatCount(engagements, format)} engagements`}</span>
                    </li>
                  );
                })}
              </ol>
            )}
      </CardContent>
    </Card>
  );
}
