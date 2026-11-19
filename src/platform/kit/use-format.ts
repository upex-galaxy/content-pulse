'use client';

import type { FormatOptions } from '../format';

import { useMemo } from 'react';

import { useSettings } from '../settings';

export function useFormatOptions(): FormatOptions {
  const { numberFormat, compactNumbers } = useSettings();
  return useMemo(() => ({ locale: numberFormat, compact: compactNumbers }), [numberFormat, compactNumbers]);
}
