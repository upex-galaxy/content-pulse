import type { Metadata } from 'next';

import { SettingsView } from '@features/settings';
import { PageSkeleton } from '@features/shell';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Settings' };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SettingsView />
    </Suspense>
  );
}
