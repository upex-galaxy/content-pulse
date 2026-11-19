import type { Dataset, Post, PostFormat, PostTotals } from '@adapters/mock-data';
import type { DateRange } from '@platform/filter';
import type { DataTableColumn } from '@platform/kit';
import type { PlatformId } from '@platform/platforms';

import { engagementsOf, getDataset, selectPosts } from '@adapters/mock-data';
import { PLATFORM_LABELS } from '@platform/platforms';

export interface PostRow {
  id: string
  title: string
  platform: PlatformId
  format: PostFormat
  date: string
  impressions: number
  reach: number
  views: number
  engagements: number
  engagementRate: number
  clicks: number
  likes: number
  comments: number
  shares: number
  saves: number
  watchTimeSec: number
  completionRate: number
  followersGained: number
  tags: string[]
  campaign: string
}

export function postRow(post: Post, totals: PostTotals): PostRow {
  const engagements = engagementsOf(totals);
  return {
    id: post.id,
    title: post.title,
    platform: post.platform,
    format: post.format,
    date: post.publishedAt ?? post.scheduledAt ?? '',
    impressions: totals.impressions,
    reach: totals.reach,
    views: totals.views,
    engagements,
    engagementRate: totals.impressions > 0 ? engagements / totals.impressions : 0,
    clicks: totals.clicks,
    likes: totals.likes,
    comments: totals.comments,
    shares: totals.shares,
    saves: totals.saves,
    watchTimeSec: totals.watchTimeSec,
    completionRate: totals.completionRate,
    followersGained: totals.followersGained,
    tags: post.tags,
    campaign: post.campaign,
  };
}

export function buildPostRows(query: { range: DateRange, platforms: readonly PlatformId[] }, dataset: Dataset = getDataset()): PostRow[] {
  return selectPosts(query, dataset).map(post => postRow(post, dataset.totals[post.id]));
}

export type PostColumn = Omit<DataTableColumn<PostRow>, 'render'>;

function numeric(id: keyof PostRow & string, header: string): PostColumn {
  return { id, header, align: 'right', sortable: true, value: row => row[id] as number };
}

function hidden(column: PostColumn): PostColumn {
  return { ...column, defaultHidden: true };
}

export const POST_COLUMNS: readonly PostColumn[] = [
  { id: 'title', header: 'Title', sortable: true, searchable: true, hideable: false, value: row => row.title },
  { id: 'platform', header: 'Platform', sortable: true, filterable: true, value: row => row.platform, csv: row => PLATFORM_LABELS[row.platform], formatFilterValue: value => PLATFORM_LABELS[value as PlatformId] ?? value },
  { id: 'format', header: 'Format', sortable: true, filterable: true, value: row => row.format },
  { id: 'date', header: 'Date', sortable: true, value: row => row.date },
  numeric('impressions', 'Impressions'),
  numeric('reach', 'Reach'),
  numeric('views', 'Views'),
  numeric('engagements', 'Engagements'),
  { ...numeric('engagementRate', 'Engagement rate'), csv: row => Math.round(row.engagementRate * 10000) / 10000 },
  hidden(numeric('clicks', 'Clicks')),
  hidden(numeric('likes', 'Likes')),
  hidden(numeric('comments', 'Comments')),
  hidden(numeric('shares', 'Shares')),
  hidden(numeric('saves', 'Saves')),
  { id: 'watchTime', header: 'Watch time', align: 'right', sortable: true, defaultHidden: true, value: row => row.watchTimeSec, csv: row => Math.round((row.watchTimeSec / 3600) * 100) / 100 },
  { id: 'completionRate', header: 'Completion rate', align: 'right', sortable: true, defaultHidden: true, value: row => (row.completionRate > 0 ? row.completionRate : null), csv: row => (row.completionRate > 0 ? Math.round(row.completionRate * 10000) / 10000 : null) },
  hidden(numeric('followersGained', 'Followers gained')),
  { id: 'tags', header: 'Tags', searchable: true, defaultHidden: true, value: row => row.tags.join(' '), csv: row => row.tags.join('; ') },
  { id: 'campaign', header: 'Campaign', sortable: true, filterable: true, searchable: true, defaultHidden: true, value: row => row.campaign },
];

export const DEFAULT_VISIBLE_COLUMNS: readonly string[] = POST_COLUMNS.filter(column => !column.defaultHidden).map(column => column.id);
