'use client';

import type { AudienceModel } from '../model';

import { formatPercent } from '@platform/format';
import { BarChart } from '@platform/kit/bar-chart';
import { BarList } from '@platform/kit/bar-list';
import { ChartPanel } from '@platform/kit/chart-panel';
import { useFormatOptions } from '@platform/kit/use-format';

function describe(items: readonly { name: string, share: number }[], fmt: (value: number) => string) {
  return items.map(item => `${item.name} ${fmt(item.share)}`).join(', ');
}

export function Splits({ model }: { model: AudienceModel }) {
  const format = useFormatOptions();
  const fmt = (value: number) => formatPercent(value, format);
  const gender = model.gender.map(item => ({ key: item.name, label: item.name, value: item.share }));
  const devices = model.devices.map(item => ({ key: item.name, label: item.name, value: item.share }));
  return (
    <>
      <ChartPanel
        title="Age and gender"
        description="Share of followers"
        summary={`Age: ${describe(model.ageBuckets, fmt)}. Gender: ${describe(model.gender, fmt)}.`}
        className="lg:col-span-6"
      >
        <div className="flex flex-col gap-4">
          <div data-testid="age-chart">
            <h4 className="mb-2 text-label text-foreground">Age</h4>
            <BarChart labels={model.ageBuckets.map(item => item.name)} values={model.ageBuckets.map(item => item.share)} formatValue={fmt} ariaLabel={`Age split: ${describe(model.ageBuckets, fmt)}`} height={140} />
          </div>
          <div data-testid="gender-chart">
            <h4 className="mb-2 text-label text-foreground">Gender</h4>
            <BarList items={gender} formatValue={fmt} ariaLabel={`Gender split: ${describe(model.gender, fmt)}`} />
          </div>
        </div>
      </ChartPanel>
      <ChartPanel title="Devices" description="Share of followers by device" summary={`Devices: ${describe(model.devices, fmt)}.`} className="lg:col-span-6">
        <div data-testid="devices-chart">
          <BarList items={devices} formatValue={fmt} ariaLabel={`Device split: ${describe(model.devices, fmt)}`} />
        </div>
      </ChartPanel>
    </>
  );
}
