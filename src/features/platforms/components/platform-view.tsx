'use client';

import type { PlatformId } from '@platform/platforms';

import { PagePlaceholder } from '@features/shell';
import { PLATFORM_LABELS } from '@platform/platforms';

export function PlatformView({ platform }: { platform: PlatformId }) {
  return <PagePlaceholder title={PLATFORM_LABELS[platform]} description={`${PLATFORM_LABELS[platform]} metrics for the selected range.`} story="CP-5" />;
}
