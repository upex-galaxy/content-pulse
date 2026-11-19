'use client';

import type { DataTableColumn } from '@platform/kit';

import type { PostRow } from '../post-rows';

import { useGlobalFilter } from '@features/shell';
import { csvFileName } from '@platform/csv';
import { pickFilterParams } from '@platform/filter';
import { formatCount, formatDate, formatHours, formatPercent } from '@platform/format';
import { DataTable, PageHeader, PlatformChip, useFormatOptions } from '@platform/kit';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

import { buildPostRows, POST_COLUMNS } from '../post-rows';

const EMPTY_CELL = '—';

export function PostsView() {
  const { filter, range } = useGlobalFilter();
  const format = useFormatOptions();
  const params = useSearchParams();
  const query = pickFilterParams(new URLSearchParams(params.toString()));
  const rows = useMemo(() => buildPostRows({ range, platforms: filter.platforms }), [range, filter.platforms]);

  const columns = useMemo<DataTableColumn<PostRow>[]>(() => {
    const renderers: Record<string, (row: PostRow) => React.ReactNode> = {
      title: row => (
        <Link href={`/posts/${row.id}${query}`} className="inline-block max-w-80 truncate align-bottom text-primary hover:underline" title={row.title}>{row.title}</Link>
      ),
      platform: row => <PlatformChip platform={row.platform} />,
      date: row => <span className="whitespace-nowrap">{formatDate(row.date, format)}</span>,
      engagementRate: row => formatPercent(row.engagementRate, format),
      watchTime: row => formatHours(row.watchTimeSec / 3600, format),
      completionRate: row => (row.completionRate > 0 ? formatPercent(row.completionRate, format) : EMPTY_CELL),
      tags: row => (row.tags.length > 0 ? row.tags.join(', ') : EMPTY_CELL),
      campaign: row => row.campaign || EMPTY_CELL,
    };
    return POST_COLUMNS.map((column) => {
      const custom = renderers[column.id];
      if (custom) {
        return { ...column, render: custom };
      }
      if (column.align === 'right') {
        return { ...column, render: (row: PostRow) => formatCount(column.value(row) as number, format) };
      }
      return column;
    });
  }, [format, query]);

  return (
    <section className="flex flex-col gap-4" data-testid="posts-page">
      <PageHeader title="Posts" description="Every published post in the range. Sort, filter and search, then export what you see." />
      <div data-testid="posts-table" data-range-total={rows.length}>
        <DataTable
          columns={columns}
          rows={rows}
          getRowId={row => row.id}
          caption="Published posts in the selected range"
          csvFileName={csvFileName({ view: 'posts', from: range.from, to: range.to })}
          initialState={{ sort: { columnId: 'date', direction: 'desc' } }}
          emptyTitle="No posts match"
          emptyDescription="Clear the search or the format, platform and campaign filters, or widen the date range."
        />
      </div>
    </section>
  );
}
