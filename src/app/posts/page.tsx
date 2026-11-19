import type { Metadata } from 'next';

import { PostsView } from '@features/posts';
import { PageSkeleton } from '@features/shell';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Posts' };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PostsView />
    </Suspense>
  );
}
