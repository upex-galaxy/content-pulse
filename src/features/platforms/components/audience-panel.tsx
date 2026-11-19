'use client';

import { selectAudience } from '@adapters/mock-data';
import { BarList, ChartPanel } from '@platform/kit';

import { formatShare } from '../platform-metrics';

function SharePanel({ testId, title, items }: { testId: string, title: string, items: readonly { name: string, share: number }[] }) {
  const sorted = [...items].sort((a, b) => b.share - a.share);
  return (
    <div data-testid={testId} className="min-w-0">
      <ChartPanel title={title} description="Share of LinkedIn followers" summary={`${title}: ${sorted.map(item => `${item.name} ${formatShare(item.share)}`).join(', ')}.`} state={sorted.length > 0 ? 'ready' : 'empty'}>
        <BarList ariaLabel={title} formatValue={formatShare} items={sorted.map(item => ({ key: item.name, label: item.name, value: item.share, color: 'linkedin' }))} />
      </ChartPanel>
    </div>
  );
}

export function AudiencePanel() {
  const audience = selectAudience('linkedin');
  return (
    <section aria-label="LinkedIn followers" data-testid="linkedin-audience" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SharePanel testId="linkedin-industry" title="Follower industry" items={audience?.industries ?? []} />
      <SharePanel testId="linkedin-seniority" title="Follower seniority" items={audience?.seniority ?? []} />
    </section>
  );
}
