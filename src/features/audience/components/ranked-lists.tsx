'use client';

import type { AudienceModel } from '../model';

import { formatPercent } from '@platform/format';
import { BarList } from '@platform/kit/bar-list';
import { ChartPanel } from '@platform/kit/chart-panel';
import { useFormatOptions } from '@platform/kit/use-format';

import { remainderOf } from '../model';

interface RankedPanelProps {
  title: string
  other: string
  testId: string
  items: readonly { key: string, label: string, value: number }[]
}

function RankedPanel({ title, other, testId, items }: RankedPanelProps) {
  const format = useFormatOptions();
  const fmt = (value: number) => formatPercent(value, format);
  const rest = remainderOf(items.map(item => ({ name: item.label, share: item.value })));
  const summary = `${title}: ${items.map(item => `${item.label} ${fmt(item.value)}`).join(', ')}. ${other}: ${fmt(rest)}.`;
  return (
    <ChartPanel title={title} description="Ranked by share of followers" summary={summary} className="lg:col-span-6">
      <div data-testid={testId}>
        <BarList items={items} formatValue={fmt} ariaLabel={summary} />
        <p className="mt-3 text-caption text-muted-foreground" data-testid={`${testId}-other`}>{`${other}: ${fmt(rest)}`}</p>
      </div>
    </ChartPanel>
  );
}

export function RankedLists({ model }: { model: AudienceModel }) {
  return (
    <>
      <RankedPanel title="Top countries" other="Other countries" testId="countries-list" items={model.topCountries.slice(0, 10).map(item => ({ key: item.name, label: item.name, value: item.share }))} />
      <RankedPanel title="Top cities" other="Other cities" testId="cities-list" items={model.topCities.slice(0, 10).map(item => ({ key: `${item.name}-${item.country}`, label: `${item.name}, ${item.country}`, value: item.share }))} />
    </>
  );
}
