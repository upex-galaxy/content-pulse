import type { Metadata } from 'next';

import { AudienceView } from '@features/audience';
import { PageSkeleton } from '@features/shell';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Audience' };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AudienceView />
    </Suspense>
  );
}
