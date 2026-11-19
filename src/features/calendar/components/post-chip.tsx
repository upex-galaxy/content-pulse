import type { Post } from '@adapters/mock-data';

import { PlatformDot } from '@platform/kit';
import { PLATFORM_LABELS } from '@platform/platforms';

import { StatusLabel } from './status-label';

export interface PostChipProps {
  post: Post
  onOpen: (post: Post, trigger: HTMLButtonElement) => void
}

export function PostChip({ post, onOpen }: PostChipProps) {
  return (
    <button
      type="button"
      data-testid={`calendar-chip-${post.id}`}
      data-platform={post.platform}
      data-status={post.status}
      onClick={event => onOpen(post, event.currentTarget)}
      className="flex w-full min-w-0 flex-col gap-0.5 rounded-md border border-border bg-surface px-2 py-1 text-left text-caption text-foreground hover:bg-neutral"
    >
      <span className="flex min-w-0 items-center gap-1.5">
        <PlatformDot platform={post.platform} />
        <span className="shrink-0 font-medium">{PLATFORM_LABELS[post.platform]}</span>
        <span className="truncate">{post.title}</span>
      </span>
      <StatusLabel status={post.status} className="inline-flex items-center gap-1 text-muted-foreground" />
    </button>
  );
}
