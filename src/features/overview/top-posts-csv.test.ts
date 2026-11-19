import type { Post } from '@adapters/mock-data';

import { toCsv } from '@platform/csv';
import { describe, expect, it } from 'bun:test';

import { TOP_POSTS_CSV_COLUMNS } from './top-posts-csv';

const post = { id: 'p1', title: '=Launch, "day"', platform: 'youtube', publishedAt: '2026-08-01' } as unknown as Post;

describe('TOP_POSTS_CSV_COLUMNS', () => {
  it('writes the title, platform label, publish date and engagements', () => {
    const csv = toCsv([{ post, engagements: 321 }], TOP_POSTS_CSV_COLUMNS);
    expect(csv).toBe('Post,Platform,Published,Engagements\r\n"\'=Launch, ""day""",YouTube,2026-08-01,321\r\n');
  });
});
