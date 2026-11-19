import type { Metadata } from 'next';

import { CalendarView } from '@features/calendar';
import { PageSkeleton } from '@features/shell';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Calendar' };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CalendarView />
    </Suspense>
  );
}
