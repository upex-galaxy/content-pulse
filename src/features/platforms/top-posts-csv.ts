import type { Post } from '@adapters/mock-data';
import type { CsvColumn } from '@platform/csv';

export interface PlatformTopPostRow {
  post: Post
  engagements: number
}

export const PLATFORM_TOP_POSTS_CSV_COLUMNS: readonly CsvColumn<PlatformTopPostRow>[] = [
  { header: 'Post', value: ({ post }) => post.title },
  { header: 'Format', value: ({ post }) => post.format },
  { header: 'Published', value: ({ post }) => post.publishedAt ?? '' },
  { header: 'Engagements', value: ({ engagements }) => engagements },
];
