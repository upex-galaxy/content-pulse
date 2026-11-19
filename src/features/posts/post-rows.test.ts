import { generateDataset, REFERENCE_DATE, selectPosts } from '@adapters/mock-data';

import { toCsv } from '@platform/csv';
import { addDays } from '@platform/dates';
import { applyTableState, initialTableState } from '@platform/table-model';
import { describe, expect, it } from 'bun:test';

import { buildPostRows, DEFAULT_VISIBLE_COLUMNS, POST_COLUMNS, postRow } from './post-rows';

const dataset = generateDataset();
const range = { from: addDays(REFERENCE_DATE, -29), to: REFERENCE_DATE, days: 30 };
const range365 = { from: addDays(REFERENCE_DATE, -364), to: REFERENCE_DATE, days: 365 };

describe('buildPostRows', () => {
  it('lists the engine posts of the selected platforms in range', () => {
    const platforms = ['youtube', 'instagram'] as const;
    const rows = buildPostRows({ range, platforms }, dataset);
    expect(rows.length).toBe(selectPosts({ range, platforms }, dataset).length);
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(['youtube', 'instagram']).toContain(row.platform);
      expect(row.date >= range.from && row.date <= range.to).toBe(true);
    }
  });

  it('carries only published posts', () => {
    const rows = buildPostRows({ range: range365, platforms: ['youtube', 'instagram', 'facebook', 'tiktok', 'linkedin'] }, dataset);
    const ids = new Set(rows.map(row => row.id));
    for (const post of dataset.posts) {
      if (post.status !== 'published') {
        expect(ids.has(post.id)).toBe(false);
      }
    }
  });

  it('derives engagements and engagement rate from the totals', () => {
    const post = dataset.posts.find(candidate => candidate.status === 'published')!;
    const totals = dataset.totals[post.id];
    const row = postRow(post, totals);
    expect(row.engagements).toBe(totals.likes + totals.comments + totals.shares + totals.saves);
    expect(row.engagementRate).toBeCloseTo(row.engagements / totals.impressions, 10);
  });

  it('gives a zero engagement rate when there are no impressions', () => {
    const post = dataset.posts.find(candidate => candidate.status === 'published')!;
    expect(postRow(post, { ...dataset.totals[post.id], impressions: 0 }).engagementRate).toBe(0);
  });
});

function view(state: Parameters<typeof initialTableState>[0], platforms = ['youtube', 'instagram', 'facebook', 'tiktok', 'linkedin'] as const) {
  const rows = buildPostRows({ range: range365, platforms }, dataset);
  return applyTableState(rows, POST_COLUMNS, initialTableState(state));
}

describe('table behaviour over the post columns', () => {
  it('sorts newest first by default', () => {
    const { rows } = view({ sort: { columnId: 'date', direction: 'desc' } });
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i - 1].date >= rows[i].date).toBe(true);
    }
  });

  it('sorts by engagement rate, highest first', () => {
    const { rows } = view({ sort: { columnId: 'engagementRate', direction: 'desc' } });
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i - 1].engagementRate >= rows[i].engagementRate).toBe(true);
    }
  });

  it('filters by format and campaign together', () => {
    const all = buildPostRows({ range: range365, platforms: ['instagram'] }, dataset);
    const reel = all.find(row => row.format === 'reel' && row.campaign !== '')!;
    const { rows } = view({ filters: { format: ['reel'], campaign: [reel.campaign] } });
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(row.format).toBe('reel');
      expect(row.campaign).toBe(reel.campaign);
    }
  });

  it('searches title, tags and campaign case-insensitively', () => {
    const { rows } = view({ search: 'LAUNCH' });
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      const haystack = `${row.title} ${row.tags.join(' ')} ${row.campaign}`.toLowerCase();
      expect(haystack).toContain('launch');
    }
  });

  it('does not search other columns', () => {
    expect(view({ search: 'zzzz-no-such-text' }).total).toBe(0);
  });

  it('pages 50 rows at a time over a large range', () => {
    const result = view({});
    expect(result.total).toBeGreaterThan(1000);
    expect(result.pageRows.length).toBe(50);
  });

  it('sorts and filters the full year within the responsiveness budget', () => {
    const rows = buildPostRows({ range: range365, platforms: ['youtube', 'instagram', 'facebook', 'tiktok', 'linkedin'] }, dataset);
    const start = performance.now();
    applyTableState(rows, POST_COLUMNS, initialTableState({ sort: { columnId: 'engagementRate', direction: 'desc' }, search: 'a', filters: { format: ['reel', 'video'] } }));
    expect(performance.now() - start).toBeLessThan(200);
  });
});

describe('column model', () => {
  it('shows the nine default columns in the spec order', () => {
    expect(DEFAULT_VISIBLE_COLUMNS).toEqual(['title', 'platform', 'format', 'date', 'impressions', 'reach', 'views', 'engagements', 'engagementRate']);
    const hidden = POST_COLUMNS.filter(column => column.defaultHidden).map(column => column.id);
    expect(hidden).toEqual(['clicks', 'likes', 'comments', 'shares', 'saves', 'watchTime', 'completionRate', 'followersGained', 'tags', 'campaign']);
  });

  it('exports the visible columns in order as RFC 4180 with CRLF and quoted fields', () => {
    const post = dataset.posts.find(candidate => candidate.status === 'published')!;
    const row = { ...postRow(post, dataset.totals[post.id]), title: 'Launch, "day" one', tags: ['a', 'b'] };
    const visible = POST_COLUMNS.filter(column => ['title', 'date', 'tags'].includes(column.id));
    const csv = toCsv([row], visible.map(column => ({ header: column.header, value: (item: typeof row) => (column.csv ?? column.value)(item) })));
    expect(csv).toBe(`Title,Date,Tags\r\n"Launch, ""day"" one",${row.date},a; b\r\n`);
  });

  it('writes the platform name and a rounded rate to the CSV', () => {
    const post = dataset.posts.find(candidate => candidate.status === 'published')!;
    const row = { ...postRow(post, dataset.totals[post.id]), engagementRate: 0.123456789 };
    const rate = POST_COLUMNS.find(column => column.id === 'engagementRate')!;
    const platform = POST_COLUMNS.find(column => column.id === 'platform')!;
    expect((rate.csv ?? rate.value)(row)).toBe(0.1235);
    expect(['YouTube', 'Instagram', 'Facebook', 'TikTok', 'LinkedIn']).toContain((platform.csv ?? platform.value)(row) as string);
  });

  it('leaves the completion rate empty for posts without video data', () => {
    const post = dataset.posts.find(candidate => candidate.status === 'published')!;
    const row = postRow(post, { ...dataset.totals[post.id], completionRate: 0 });
    const column = POST_COLUMNS.find(candidate => candidate.id === 'completionRate')!;
    expect(column.value(row)).toBeNull();
  });
});
