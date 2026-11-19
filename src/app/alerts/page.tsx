import type { Metadata } from 'next';

import { AlertsView } from '@features/alerts';
import { PageSkeleton } from '@features/shell';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Alerts' };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AlertsView />
    </Suspense>
  );
}
