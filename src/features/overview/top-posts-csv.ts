import type { CsvColumn } from '@platform/csv';

import type { TopPost } from './model';

import { PLATFORM_LABELS } from '@platform/platforms';

export const TOP_POSTS_CSV_COLUMNS: readonly CsvColumn<TopPost>[] = [
  { header: 'Post', value: ({ post }) => post.title },
  { header: 'Platform', value: ({ post }) => PLATFORM_LABELS[post.platform] },
  { header: 'Published', value: ({ post }) => post.publishedAt ?? '' },
  { header: 'Engagements', value: ({ engagements }) => engagements },
];
