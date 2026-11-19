'use client';

import type { MetricId } from '@adapters/mock-data';
import type { PlatformId } from '@platform/platforms';

import type { CompareMode } from '../model';

import { getMetric } from '@adapters/mock-data';
import { cn } from '@platform/cn';
import { MetricPicker } from '@platform/kit/metric-picker';
import { PlatformDot } from '@platform/kit/platform-chip';
import { PLATFORM_LABELS } from '@platform/platforms';

import { COMPARE_METRICS, MAX_SERIES } from '../model';

const MODES: readonly { id: CompareMode, label: string }[] = [
  { id: 'platforms', label: 'Platforms' },
  { id: 'periods', label: 'Periods' },
];

interface CompareToolbarProps {
  mode: CompareMode
  onModeChange: (mode: CompareMode) => void
  series: readonly PlatformId[]
  enabled: readonly PlatformId[]
  onToggleSeries: (platform: PlatformId) => void
  metric: MetricId
  onMetricChange: (metric: MetricId) => void
}

export function CompareToolbar({ mode, onModeChange, series, enabled, onToggleSeries, metric, onMetricChange }: CompareToolbarProps) {
  const atLimit = series.length >= MAX_SERIES;
  return (
    <div className="flex flex-wrap items-start gap-x-6 gap-y-3" data-testid="compare-toolbar">
      <div role="group" aria-label="Compare mode" className="inline-flex rounded-md border border-input bg-surface p-0.5" data-testid="compare-mode-switch">
        {MODES.map(option => (
          <button
            key={option.id}
            type="button"
            aria-pressed={mode === option.id}
            data-testid={`compare-mode-${option.id}`}
            onClick={() => onModeChange(option.id)}
            className={cn(
              'h-8 rounded-sm px-3 text-label transition-colors',
              mode === option.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-neutral hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
      {mode === 'platforms' && (
        <fieldset className="flex min-w-0 flex-col gap-1" data-testid="compare-series-picker">
          <legend className="sr-only">Series to compare</legend>
          <div className="flex flex-wrap items-center gap-2">
            <span aria-hidden className="text-label text-muted-foreground">Series</span>
            {enabled.map((platform) => {
              const selected = series.includes(platform);
              const locked = !selected && atLimit;
              return (
                <label
                  key={platform}
                  className={cn(
                    'flex h-8 cursor-pointer items-center gap-2 rounded-md border border-input bg-surface px-2 text-body-sm',
                    selected && 'border-primary',
                    locked && 'cursor-not-allowed opacity-50',
                  )}
                >
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={selected}
                    disabled={locked}
                    data-testid={`compare-series-option-${platform}`}
                    onChange={() => onToggleSeries(platform)}
                  />
                  <PlatformDot platform={platform} />
                  {PLATFORM_LABELS[platform]}
                </label>
              );
            })}
          </div>
          <p className="text-caption text-muted-foreground" data-testid="compare-series-hint" role="status">
            {atLimit ? `You can compare at most ${MAX_SERIES} series. Remove one to add another.` : `Pick 2 to ${MAX_SERIES} platforms.`}
          </p>
        </fieldset>
      )}
      <div data-testid="compare-metric-picker">
        <MetricPicker options={COMPARE_METRICS.map(id => ({ id, label: getMetric(id).label }))} value={metric} onChange={onMetricChange} />
      </div>
    </div>
  );
}
