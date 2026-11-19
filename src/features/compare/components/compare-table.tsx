'use client';

import type { MetricDefinition } from '@adapters/mock-data';

import type { SeriesColor } from '@platform/kit/series-colors';
import { useGlobalFilter } from '@features/shell';
import { cn } from '@platform/cn';
import { csvFileName } from '@platform/csv';
import { formatDelta, formatMetric } from '@platform/format';
import { ExportCsvButton } from '@platform/kit/export-csv-button';
import { PlatformDot } from '@platform/kit/platform-chip';
import { SERIES_BG } from '@platform/kit/series-colors';
import { useFormatOptions } from '@platform/kit/use-format';
import { isPlatformId } from '@platform/platforms';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@platform/ui/card';

import { compareCsvColumns } from '../compare-csv';

export interface CompareRow {
  key: string
  label: string
  color: SeriesColor
  total: number
  average: number
  delta: number | null
  baseline: boolean
}

interface CompareTableProps {
  definition: MetricDefinition
  rows: readonly CompareRow[]
  deltaLabel: string
}

export function CompareTable({ definition, rows, deltaLabel }: CompareTableProps) {
  const format = useFormatOptions();
  const { range } = useGlobalFilter();
  const fmt = (value: number) => formatMetric(value, definition.unit, format);
  return (
    <Card data-testid="compare-summary-table">
      <CardHeader>
        <div className="flex flex-col gap-1">
          <CardTitle>Summary</CardTitle>
          <CardDescription>{`${definition.label} over the range`}</CardDescription>
        </div>
        <ExportCsvButton rows={rows} columns={compareCsvColumns(definition.label, deltaLabel)} fileName={csvFileName({ view: 'compare', from: range.from, to: range.to })} />
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-body-sm tabular-nums">
          <caption className="sr-only">{`${definition.label} total, daily average and change per series`}</caption>
          <thead>
            <tr className="text-left text-label text-muted-foreground">
              <th scope="col" className="py-2 pr-4 font-medium">Series</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">Total</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">Daily average</th>
              <th scope="col" className="py-2 text-right font-medium">{deltaLabel}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.key} className="border-t border-border" data-testid={`compare-row-${row.key}`}>
                <th scope="row" className="py-2 pr-4 text-left font-normal">
                  <span className="flex items-center gap-2">
                    {isPlatformId(row.key) ? <PlatformDot platform={row.key} /> : <span aria-hidden className={cn('inline-block size-2 shrink-0 rounded-full', SERIES_BG[row.color])} />}
                    {row.label}
                  </span>
                </th>
                <td className="py-2 pr-4 text-right" data-testid={`compare-total-${row.key}`}>{fmt(row.total)}</td>
                <td className="py-2 pr-4 text-right" data-testid={`compare-average-${row.key}`}>{fmt(Math.round(row.average))}</td>
                <td className="py-2 text-right text-muted-foreground" data-testid={`compare-delta-${row.key}`}>
                  {row.baseline ? 'Baseline' : formatDelta(row.delta, format)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
