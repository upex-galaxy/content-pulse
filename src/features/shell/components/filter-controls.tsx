'use client';

import type { GlobalFilter, RangeKey } from '@platform/filter';
import type { PlatformId } from '@platform/platforms';

import { DATASET_WINDOW } from '@adapters/mock-data/constants';
import { applyFilterToParams, RANGE_LABELS, togglePlatform, toQueryString } from '@platform/filter';
import { formatDate } from '@platform/format';
import { useIsClient } from '@platform/hooks/use-is-client';
import { PlatformDot } from '@platform/kit/platform-chip';
import { PLATFORM_LABELS } from '@platform/platforms';
import { RANGE_PRESETS, useSettings } from '@platform/settings';
import { Button } from '@platform/ui/button';
import { Input } from '@platform/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@platform/ui/popover';
import { Select } from '@platform/ui/select';
import { ChevronDown, TriangleAlert } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useId, useState } from 'react';

import { useGlobalFilter } from '../use-global-filter';

interface FilterControlsProps {
  range: boolean
  platforms: boolean
}

function platformSummary(selected: readonly PlatformId[], enabled: readonly PlatformId[]): string {
  if (selected.length === enabled.length) {
    return 'All platforms';
  }
  if (selected.length === 1) {
    return PLATFORM_LABELS[selected[0]];
  }
  return `${selected.length} platforms`;
}

function RangeControl({ filter, from, to, onChange }: { filter: GlobalFilter, from: string, to: string, onChange: (next: GlobalFilter) => void }) {
  const id = useId();
  const options: RangeKey[] = [...RANGE_PRESETS, 'custom'];
  const setRange = (range: RangeKey) => onChange(range === 'custom' ? { ...filter, range, from, to } : { platforms: filter.platforms, range });
  const setDate = (key: 'from' | 'to', value: string) => {
    if (value) {
      onChange({ ...filter, range: 'custom', from: key === 'from' ? value : from, to: key === 'to' ? value : to });
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor={`${id}-range`} className="sr-only">Date range</label>
      <Select id={`${id}-range`} value={filter.range} onChange={event => setRange(event.target.value as RangeKey)} className="w-40">
        {options.map(option => <option key={option} value={option}>{RANGE_LABELS[option]}</option>)}
      </Select>
      {filter.range === 'custom' && (
        <span className="flex items-center gap-1">
          <label htmlFor={`${id}-from`} className="sr-only">From</label>
          <Input id={`${id}-from`} type="date" value={from} min={DATASET_WINDOW.start} max={to} onChange={event => setDate('from', event.target.value)} className="w-36" />
          <span aria-hidden className="text-muted-foreground">to</span>
          <label htmlFor={`${id}-to`} className="sr-only">To</label>
          <Input id={`${id}-to`} type="date" value={to} min={from} max={DATASET_WINDOW.end} onChange={event => setDate('to', event.target.value)} className="w-36" />
        </span>
      )}
    </div>
  );
}

function PlatformControl({ filter, onChange }: { filter: GlobalFilter, onChange: (next: GlobalFilter) => void }) {
  const { enabledPlatforms } = useSettings();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary" className="min-w-40 justify-between">
          <span className="flex items-center gap-1.5">
            <span className="flex -space-x-0.5">
              {filter.platforms.map(platform => <PlatformDot key={platform} platform={platform} />)}
            </span>
            {platformSummary(filter.platforms, enabledPlatforms)}
          </span>
          <ChevronDown aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-60">
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 text-label text-foreground">Platforms</legend>
          {enabledPlatforms.map((platform) => {
            const checked = filter.platforms.includes(platform);
            const locked = checked && filter.platforms.length === 1;
            return (
              <label key={platform} className="flex cursor-pointer items-center gap-2 rounded-sm px-1 py-1 text-body-sm hover:bg-neutral">
                <input type="checkbox" className="size-4 accent-primary" checked={checked} aria-disabled={locked} onChange={() => onChange(togglePlatform(filter, platform))} />
                <PlatformDot platform={platform} />
                {PLATFORM_LABELS[platform]}
              </label>
            );
          })}
          <p className="pt-1 text-caption text-muted-foreground">At least one platform stays selected.</p>
        </fieldset>
      </PopoverContent>
    </Popover>
  );
}

export function FilterControls({ range, platforms }: FilterControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const isClient = useIsClient();
  const { filter, changed, clamped, range: dates } = useGlobalFilter();
  const [adjusted, setAdjusted] = useState(clamped);

  useEffect(() => {
    if (isClient && changed) {
      router.replace(`${pathname}${toQueryString(applyFilterToParams(params, filter))}`, { scroll: false });
    }
  }, [isClient, changed, filter, params, pathname, router]);

  const onChange = (next: GlobalFilter) => {
    setAdjusted(false);
    router.replace(`${pathname}${toQueryString(applyFilterToParams(params, next))}`, { scroll: false });
  };

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      {range && <RangeControl filter={filter} from={dates.from} to={dates.to} onChange={onChange} />}
      {platforms && <PlatformControl filter={filter} onChange={onChange} />}
      {adjusted && (
        <p role="status" className="flex items-center gap-1 text-body-sm text-warning">
          <TriangleAlert aria-hidden className="size-4" />
          Range adjusted to the data available,
          {' '}
          {formatDate(DATASET_WINDOW.start, { locale: 'en-US' })}
          {' '}
          to
          {' '}
          {formatDate(DATASET_WINDOW.end, { locale: 'en-US' })}
          .
        </p>
      )}
    </div>
  );
}

export function FilterControlsFallback({ range, platforms }: FilterControlsProps) {
  return (
    <div aria-hidden className="flex items-center gap-2">
      {range && <span className="h-9 w-40 rounded-md border border-input bg-surface" />}
      {platforms && <span className="h-9 w-40 rounded-md border border-input bg-surface" />}
    </div>
  );
}
