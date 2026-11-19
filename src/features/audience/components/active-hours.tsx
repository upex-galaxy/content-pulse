'use client';

import type { AudienceModel } from '../model';

import { ChartPanel } from '@platform/kit/chart-panel';
import { Heatmap } from '@platform/kit/heatmap';

import { HOUR_LABELS } from '../model';

const SWATCHES = ['bg-neutral', 'bg-primary/20', 'bg-primary/40', 'bg-primary/60', 'bg-primary/80', 'bg-primary'] as const;

export function ActiveHours({ model, weekStart }: { model: AudienceModel, weekStart: 'monday' | 'sunday' }) {
  const rows = model.heatmap(weekStart);
  const peak = rows.flatMap(row => row.values.map((value, hour) => ({ day: row.label, hour, value }))).reduce((best, cell) => (cell.value > best.value ? cell : best));
  const summary = `Activity by day and hour, from ${rows[0].label} to ${rows[6].label}. Busiest slot: ${peak.day} at ${HOUR_LABELS[peak.hour]}:00.`;
  return (
    <ChartPanel
      title="Active hours"
      description={`Relative activity by day and hour, weeks start on ${weekStart === 'monday' ? 'Monday' : 'Sunday'}`}
      summary={summary}
      dataTable={(
        <table className="w-full text-caption tabular-nums" data-testid="heatmap-table">
          <thead>
            <tr>
              <th scope="col" className="py-1 pr-2 text-left">Day</th>
              {HOUR_LABELS.map(hour => <th key={hour} scope="col" className="px-0.5 py-1 text-right font-normal">{hour}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.label}>
                <th scope="row" className="py-0.5 pr-2 text-left font-normal">{row.label}</th>
                {row.values.map((value, hour) => <td key={HOUR_LABELS[hour]} data-testid="heatmap-cell" className="px-0.5 py-0.5 text-right">{Math.round(value * 100)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      className="w-full"
    >
      <div className="flex flex-col gap-3" data-testid="active-hours-heatmap">
        <Heatmap rows={rows} columnLabels={HOUR_LABELS} ariaLabel={summary} />
        <div className="flex items-center gap-2 text-caption text-muted-foreground" data-testid="heatmap-legend">
          <span>Low</span>
          <span aria-hidden className="flex gap-0.5">
            {SWATCHES.map(swatch => <span key={swatch} className={`h-3 w-6 rounded-sm ${swatch}`} />)}
          </span>
          <span>High</span>
        </div>
      </div>
    </ChartPanel>
  );
}
