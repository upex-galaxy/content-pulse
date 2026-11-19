import type { PlatformId } from '@platform/platforms';
import type { Metadata } from 'next';

import { PlatformView } from '@features/platforms';
import { PageSkeleton } from '@features/shell';
import { PLATFORM_IDS, PLATFORM_LABELS } from '@platform/platforms';
import { Suspense } from 'react';

interface PageProps {
  params: Promise<{ platform: string }>
}

export const dynamicParams = false;

export function generateStaticParams() {
  return PLATFORM_IDS.map(platform => ({ platform }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { platform } = await params;
  return { title: PLATFORM_LABELS[platform as PlatformId] };
}

export default async function Page({ params }: PageProps) {
  const { platform } = await params;
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PlatformView platform={platform as PlatformId} />
    </Suspense>
  );
}
