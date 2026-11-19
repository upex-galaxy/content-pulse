import type { Post } from '@adapters/mock-data';

import { toCsv } from '@platform/csv';
import { describe, expect, it } from 'bun:test';

import { PLATFORM_TOP_POSTS_CSV_COLUMNS } from './top-posts-csv';

const post = { id: 'p1', title: 'Reel', format: 'reel', publishedAt: '2026-08-02' } as unknown as Post;
const unpublished = { id: 'p2', title: 'Draft', format: 'post', publishedAt: null } as unknown as Post;

describe('PLATFORM_TOP_POSTS_CSV_COLUMNS', () => {
  it('writes the title, format, publish date and engagements', () => {
    const csv = toCsv([{ post, engagements: 5 }, { post: unpublished, engagements: 0 }], PLATFORM_TOP_POSTS_CSV_COLUMNS);
    expect(csv).toBe('Post,Format,Published,Engagements\r\nReel,reel,2026-08-02,5\r\nDraft,post,,0\r\n');
  });
});
