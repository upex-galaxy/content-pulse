import type { Metadata } from 'next';

import { hasPost, PostDetailView } from '@features/posts';
import { PageSkeleton } from '@features/shell';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: hasPost(id) ? `Post ${id}` : 'Post not found' };
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  if (!hasPost(id)) {
    notFound();
  }
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PostDetailView id={id} />
    </Suspense>
  );
}
