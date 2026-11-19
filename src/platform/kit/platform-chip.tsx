import type { ComponentProps } from 'react';

import type { PlatformId } from '../platforms';

import { cn } from '../cn';
import { PLATFORM_LABELS } from '../platforms';
import { SERIES_BG } from './series-colors';

export interface PlatformChipProps extends ComponentProps<'span'> {
  platform: PlatformId
  label?: string
}

export function PlatformDot({ platform, className }: { platform: PlatformId, className?: string }) {
  return <span aria-hidden className={cn('inline-block size-2 shrink-0 rounded-full', SERIES_BG[platform], className)} />;
}

export function PlatformChip({ platform, label, className, ...props }: PlatformChipProps) {
  return (
    <span className={cn('inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-surface px-2 py-1 text-caption text-foreground', className)} {...props}>
      <PlatformDot platform={platform} />
      <span className="truncate">{label ?? PLATFORM_LABELS[platform]}</span>
    </span>
  );
}
