import type { Post } from '@adapters/mock-data';

import { findPost, postTotals } from '@adapters/mock-data';
import { formatCount, formatDate } from '@platform/format';
import { Drawer, PlatformChip, useFormatOptions } from '@platform/kit';
import { PLATFORM_LABELS } from '@platform/platforms';
import { buttonVariants } from '@platform/ui/button-variants';
import Link from 'next/link';

import { postDate } from '../calendar-model';
import { StatusLabel } from './status-label';

export interface PostDrawerProps {
  postId: string | null
  onClose: () => void
}

const FORMAT_TEXT = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

function Totals({ post }: { post: Post }) {
  const options = useFormatOptions();
  const totals = postTotals(post.id);
  if (post.status !== 'published' || totals === null) {
    return null;
  }
  const rows: [string, number][] = [['Views', totals.views], ['Impressions', totals.impressions], ['Likes', totals.likes], ['Comments', totals.comments], ['Shares', totals.shares]];
  return (
    <dl className="grid grid-cols-2 gap-3" data-testid="calendar-drawer-totals">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt className="text-caption text-muted-foreground">{label}</dt>
          <dd className="text-h3 tabular-nums">{formatCount(value, options)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function PostDrawer({ postId, onClose }: PostDrawerProps) {
  const options = useFormatOptions();
  const post = postId === null ? null : findPost(postId);
  const date = post ? postDate(post) : null;
  return (
    <Drawer open={post !== null} onOpenChange={open => !open && onClose()} title={post?.title ?? 'Post'}>
      {post && (
        <div className="flex flex-col gap-4" data-testid="calendar-drawer">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body-sm">
            <dt className="text-muted-foreground">Platform</dt>
            <dd><PlatformChip platform={post.platform} label={PLATFORM_LABELS[post.platform]} /></dd>
            <dt className="text-muted-foreground">Format</dt>
            <dd>{FORMAT_TEXT(post.format)}</dd>
            <dt className="text-muted-foreground">Status</dt>
            <dd><StatusLabel status={post.status} /></dd>
            <dt className="text-muted-foreground">Date</dt>
            <dd>{date ? formatDate(date, { locale: options.locale, style: 'long' }) : 'No date'}</dd>
          </dl>
          <Totals post={post} />
          <Link href={`/posts/${post.id}`} data-testid="calendar-open-post" className={buttonVariants({ variant: 'primary' })}>
            Open post
          </Link>
        </div>
      )}
    </Drawer>
  );
}
