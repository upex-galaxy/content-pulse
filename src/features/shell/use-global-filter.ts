'use client';

import type { DateRange, GlobalFilter, ParsedFilter } from '@platform/filter';

import { DATASET_WINDOW, rangeOf } from '@adapters/mock-data';
import { parseFilter } from '@platform/filter';
import { useSettings } from '@platform/settings';
import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

export interface GlobalFilterState extends ParsedFilter {
  range: DateRange
}

export function useGlobalFilter(): GlobalFilterState {
  const params = useSearchParams();
  const { defaultRange, enabledPlatforms } = useSettings();
  return useMemo(() => {
    const parsed = parseFilter(params, { defaultRange, enabledPlatforms, windowStart: DATASET_WINDOW.start, windowEnd: DATASET_WINDOW.end });
    return { ...parsed, range: rangeOf(parsed.filter) };
  }, [params, defaultRange, enabledPlatforms]);
}

export type { GlobalFilter };
