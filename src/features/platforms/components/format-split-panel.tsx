'use client';

import type { DateRange } from '@platform/filter';

import { formatCount } from '@platform/format';
import { BarList, ChartPanel, useFormatOptions } from '@platform/kit';
import { useMemo } from 'react';

import { selectFormatSplit, shortsShare } from '../platform-metrics';

export function FormatSplitPanel({ range }: { range: DateRange }) {
  const format = useFormatOptions();
  const split = useMemo(() => selectFormatSplit(range), [range]);
  const share = shortsShare(split);
  const total = split.shorts + split.longForm;
  return (
    <div data-testid="youtube-format-split">
      <ChartPanel
        title="Shorts against long-form"
        description="Views by format over the selected range"
        summary={`Shorts ${Math.round(share * 100)} percent of views, long-form ${total > 0 ? 100 - Math.round(share * 100) : 0} percent.`}
        state={total > 0 ? 'ready' : 'empty'}
      >
        <BarList
          ariaLabel="YouTube views by format"
          formatValue={value => `${formatCount(value, format)} views`}
          items={[
            { key: 'shorts', label: 'Shorts', value: split.shorts, color: 'youtube' },
            { key: 'long-form', label: 'Long-form', value: split.longForm, color: 'previous' },
          ]}
        />
      </ChartPanel>
    </div>
  );
}
