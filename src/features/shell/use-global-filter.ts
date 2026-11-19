'use client';

import type { DateRange, GlobalFilter, ParsedFilter } from '@platform/filter';

import { DATASET_WINDOW } from '@adapters/mock-data/constants';
import { parseFilter, resolveDateRange } from '@platform/filter';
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
    return { ...parsed, range: resolveDateRange(parsed.filter, DATASET_WINDOW.end) };
  }, [params, defaultRange, enabledPlatforms]);
}

export type { GlobalFilter };
