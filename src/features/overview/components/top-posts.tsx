'use client';

import type { TopPost } from '../model';

import { useGlobalFilter } from '@features/shell';
import { csvFileName } from '@platform/csv';
import { formatCount, formatDate } from '@platform/format';
import { EmptyState, PlatformChip, useFormatOptions } from '@platform/kit';
import { ExportCsvButton } from '@platform/kit/export-csv-button';
import { Card, CardContent, CardHeader, CardTitle } from '@platform/ui/card';
import Link from 'next/link';

import { TOP_POSTS_CSV_COLUMNS } from '../top-posts-csv';

export function TopPosts({ posts }: { posts: readonly TopPost[] }) {
  const format = useFormatOptions();
  const { range } = useGlobalFilter();
  return (
    <Card data-testid="overview-top-posts" className="min-w-0 lg:col-span-8">
      <CardHeader>
        <CardTitle>Top posts</CardTitle>
        <ExportCsvButton rows={posts} columns={TOP_POSTS_CSV_COLUMNS} fileName={csvFileName({ view: 'overview-top-posts', from: range.from, to: range.to })} />
      </CardHeader>
      <CardContent>
        {posts.length === 0
          ? <EmptyState title="No posts published in this range" description="Widen the date range or select more platforms." />
          : (
              <div className="overflow-x-auto">
                <table className="w-full text-body-sm">
                  <thead>
                    <tr className="text-left text-caption text-muted-foreground">
                      <th scope="col" className="py-2 pr-3 font-medium">Post</th>
                      <th scope="col" className="py-2 pr-3 font-medium">Platform</th>
                      <th scope="col" className="py-2 pr-3 font-medium">Published</th>
                      <th scope="col" className="py-2 text-right font-medium">Engagements</th>
                    </tr>
                  </thead>
                  <tbody>
                    {posts.map(({ post, engagements }) => (
                      <tr key={post.id} data-testid={`top-post-${post.id}`} className="border-t border-border">
                        <td className="max-w-64 py-2 pr-3">
                          <Link href={`/posts/${post.id}`} className="block truncate font-medium text-primary hover:underline">{post.title}</Link>
                        </td>
                        <td className="py-2 pr-3"><PlatformChip platform={post.platform} /></td>
                        <td className="whitespace-nowrap py-2 pr-3 text-muted-foreground">{post.publishedAt ? formatDate(post.publishedAt, { locale: format.locale }) : ''}</td>
                        <td className="py-2 text-right tabular-nums">{formatCount(engagements, format)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
      </CardContent>
    </Card>
  );
}
