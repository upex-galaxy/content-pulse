import type { Metadata } from 'next';

import { OverviewView } from '@features/overview';
import { PageSkeleton } from '@features/shell';
import { Suspense } from 'react';

export const metadata: Metadata = { title: { absolute: 'Overview | Content Pulse' } };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OverviewView />
    </Suspense>
  );
}
