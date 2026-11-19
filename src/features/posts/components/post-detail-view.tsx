'use client';

import type { CurveField, DetailMetric, PostDetail } from '../post-detail-model';

import { useGlobalFilter } from '@features/shell';
import { csvFileName } from '@platform/csv';
import { pickFilterParams } from '@platform/filter';
import { formatDate, formatDelta, formatDuration, formatMetric } from '@platform/format';
import { ChartPanel, KpiTile, LineChart, MetricPicker, PlatformChip, useFormatOptions } from '@platform/kit';
import { ExportCsvButton } from '@platform/kit/export-csv-button';
import { Badge } from '@platform/ui/badge';
import { buttonVariants } from '@platform/ui/button-variants';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@platform/ui/card';
import { CalendarClock, CheckCircle2, FileText, MoveLeft } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';

import { POST_COMPARISON_CSV_COLUMNS } from '../post-comparison-csv';
import { buildPostDetail, CURVE_FIELDS } from '../post-detail-model';

const EMPTY_CELL = '—';

const STATUS: Record<string, { label: string, variant: 'success' | 'info' | 'neutral', Icon: typeof CheckCircle2 }> = {
  published: { label: 'Published', variant: 'success', Icon: CheckCircle2 },
  scheduled: { label: 'Scheduled', variant: 'info', Icon: CalendarClock },
  draft: { label: 'Draft', variant: 'neutral', Icon: FileText },
};

function MetricTiles({ metrics }: { metrics: DetailMetric[] }) {
  const format = useFormatOptions();
  return (
    <div data-testid="post-metrics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {metrics.map(metric => (
        <KpiTile
          key={metric.id}
          label={metric.label}
          value={metric.value === null ? EMPTY_CELL : formatMetric(metric.value, metric.unit, format)}
          delta={metric.difference}
          deltaText={formatDelta(metric.difference, format)}
          comparison="vs median"
          className="min-w-0"
        />
      ))}
    </div>
  );
}

function CurvePanel({ detail }: { detail: PostDetail }) {
  const format = useFormatOptions();
  const [field, setField] = useState<CurveField>('views');
  const definition = CURVE_FIELDS.find(entry => entry.id === field) ?? CURVE_FIELDS[0];
  const { available } = detail.curve;
  const values = detail.curve.series[field];
  const formatValue = (value: number) => formatMetric(value, definition.unit, format);
  const labels = values.map((_, index) => `Day ${index + 1}`);
  const total = values.reduce((sum, value) => sum + value, 0);
  const peak = values.indexOf(Math.max(...values));
  const summary = available === 0
    ? 'No full day of data exists for this post yet.'
    : `Daily ${definition.label.toLowerCase()} for days 1 to ${available} after publishing. Total ${formatValue(total)}, peak ${formatValue(values[peak])} on day ${peak + 1}.`;

  return (
    <div data-testid="post-curve" className="flex flex-col gap-2">
      <ChartPanel
        title="First 30 days"
        description={`Daily ${definition.label.toLowerCase()} after publishing`}
        legend={[{ key: field, label: definition.label, color: 'current' }]}
        summary={summary}
        state={available === 0 ? 'empty' : 'ready'}
        emptyDescription="This post went out on the reference date, so its first full day is not available yet."
        actions={<MetricPicker options={CURVE_FIELDS} value={field} onChange={setField} />}
        dataTable={(
          <table className="w-full text-caption tabular-nums">
            <caption className="sr-only">{`Daily ${definition.label.toLowerCase()} by day after publishing`}</caption>
            <thead>
              <tr className="text-left text-muted-foreground">
                <th scope="col" className="py-1 pr-4 font-medium">Day</th>
                <th scope="col" className="py-1 text-right font-medium">{definition.label}</th>
              </tr>
            </thead>
            <tbody>
              {values.map((value, index) => (
                <tr key={labels[index]} className="border-t border-border">
                  <td className="py-1 pr-4">{labels[index]}</td>
                  <td className="py-1 text-right">{formatValue(value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      >
        <LineChart labels={labels} series={[{ key: field, label: definition.label, color: 'current', values }]} formatValue={formatValue} ariaLabel={summary} area />
      </ChartPanel>
      {available < 30 && (
        <p data-testid="post-curve-truncated" className="text-body-sm text-muted-foreground">
          {available === 0
            ? 'The 30 day curve is not available yet.'
            : `Showing ${available} of 30 days. The remaining ${30 - available} days are not available yet.`}
        </p>
      )}
    </div>
  );
}

function ComparisonTable({ detail }: { detail: PostDetail }) {
  const format = useFormatOptions();
  const { range } = useGlobalFilter();
  const handle = detail.account?.handle ?? detail.post.accountId;
  return (
    <Card data-testid="post-comparison">
      <CardHeader>
        <div className="flex flex-col gap-1">
          <CardTitle>Against the account median</CardTitle>
          <CardDescription>{`Median of the ${detail.peerCount} published posts of ${handle}`}</CardDescription>
        </div>
        <ExportCsvButton rows={detail.metrics} columns={POST_COMPARISON_CSV_COLUMNS} fileName={csvFileName({ view: `post-${detail.post.id}`, from: range.from, to: range.to })} />
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full border-collapse text-body-sm">
          <caption className="sr-only">Each metric of this post, the median of the same account's published posts and the difference in percent</caption>
          <thead className="bg-neutral text-label text-muted-foreground">
            <tr>
              <th scope="col" className="px-2 py-2 text-left font-medium">Metric</th>
              <th scope="col" className="px-2 py-2 text-right font-medium">This post</th>
              <th scope="col" className="px-2 py-2 text-right font-medium">Account median</th>
              <th scope="col" className="px-2 py-2 text-right font-medium">Difference</th>
            </tr>
          </thead>
          <tbody>
            {detail.metrics.map(metric => (
              <tr key={metric.id} data-testid={`post-comparison-row-${metric.id.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`} className="border-t border-border">
                <th scope="row" className="px-2 py-2 text-left font-normal">{metric.label}</th>
                <td className="px-2 py-2 text-right tabular-nums">{metric.value === null ? EMPTY_CELL : formatMetric(metric.value, metric.unit, format)}</td>
                <td className="px-2 py-2 text-right tabular-nums">{metric.value === null ? EMPTY_CELL : formatMetric(metric.median, metric.unit, format)}</td>
                <td className="px-2 py-2 text-right tabular-nums">{metric.difference === null ? EMPTY_CELL : formatDelta(metric.difference, format)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

export function PostDetailView({ id }: { id: string }) {
  const format = useFormatOptions();
  const params = useSearchParams();
  const detail = useMemo(() => buildPostDetail(id), [id]);
  const backQuery = pickFilterParams(new URLSearchParams(params.toString()));

  if (!detail) {
    return null;
  }
  const { post } = detail;
  const status = STATUS[post.status];
  const planned = post.status !== 'published';

  return (
    <section data-testid="post-detail" className="flex flex-col gap-6">
      <Link href={`/posts${backQuery}`} data-testid="post-back-link" className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'self-start' })}>
        <MoveLeft aria-hidden />
        Back to posts
      </Link>

      <header data-testid="post-header" className="flex flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-h1 text-foreground">{post.title}</h1>
          <p className="font-mono text-mono text-muted-foreground">{post.id}</p>
        </div>
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-body-sm text-muted-foreground">
          <li><PlatformChip platform={post.platform} /></li>
          <li data-testid="post-format">{`Format: ${post.format}`}</li>
          <li data-testid="post-status">
            <Badge variant={status.variant}>
              <status.Icon aria-hidden />
              {status.label}
            </Badge>
          </li>
          <li data-testid="post-date">{`${planned ? 'Planned date' : 'Date'}: ${formatDate(detail.date, { ...format, style: 'long' })}`}</li>
          <li data-testid="post-duration">{post.durationSec > 0 ? `Duration: ${formatDuration(post.durationSec)}` : 'No duration'}</li>
        </ul>
      </header>

      {detail.hasMetrics
        ? (
            <>
              <MetricTiles metrics={detail.metrics} />
              <CurvePanel detail={detail} />
              <ComparisonTable detail={detail} />
            </>
          )
        : (
            <Card data-testid="post-no-metrics">
              <CardHeader>
                <CardTitle>No metrics yet</CardTitle>
              </CardHeader>
              <CardContent className="text-body-md text-muted-foreground">
                {post.status === 'scheduled'
                  ? `This post is scheduled for ${formatDate(detail.date, { ...format, style: 'long' })}. Metrics appear after it is published.`
                  : `This draft is planned for ${formatDate(detail.date, { ...format, style: 'long' })}. Metrics appear after it is published.`}
              </CardContent>
            </Card>
          )}

      <Card>
        <CardHeader>
          <CardTitle>Tags and campaign</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div data-testid="post-tags" className="flex flex-wrap items-center gap-2">
            <span className="text-label text-muted-foreground">Tags</span>
            {post.tags.length > 0 ? post.tags.map(tag => <Badge key={tag}>{tag}</Badge>) : <span className="text-body-sm text-muted-foreground">No tags</span>}
          </div>
          <div data-testid="post-campaign" className="flex flex-wrap items-center gap-2">
            <span className="text-label text-muted-foreground">Campaign</span>
            {post.campaign ? <Badge variant="info">{post.campaign}</Badge> : <span className="text-body-sm text-muted-foreground">No campaign</span>}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
