import type { PostStatus } from '@adapters/mock-data';

import { CheckCircle2, Clock, FileText } from 'lucide-react';

import { STATUS_TEXT } from './status-text';

const STATUS_ICON = { published: CheckCircle2, scheduled: Clock, draft: FileText } as const;

export function StatusLabel({ status, className }: { status: PostStatus, className?: string }) {
  const Icon = STATUS_ICON[status];
  return (
    <span className={className ?? 'inline-flex items-center gap-1'} data-status={status}>
      <Icon aria-hidden className="size-3 shrink-0" />
      <span>{STATUS_TEXT[status]}</span>
    </span>
  );
}
