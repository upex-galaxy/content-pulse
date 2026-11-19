import type { IsoDate } from '@platform/dates';
import type { PlatformId } from '@platform/platforms';

import type { Rng } from './prng';
import type { Post, PostFormat, PostStatus, PostTotals } from './types';

import { addDays, diffDays } from '@platform/dates';
import { PLATFORM_IDS } from '@platform/platforms';

import { DATASET_DAYS, DATASET_WINDOW, PLANNING_DAYS, PLANNING_WINDOW } from './constants';
import { createRng } from './prng';
import { CAMPAIGNS, DURATION_RANGES, PLATFORM_PROFILES, TAGS, TITLE_TEMPLATES, TOPICS } from './vocabulary';

const VIDEO_FORMATS: ReadonlySet<PostFormat> = new Set(['video', 'short', 'reel', 'story', 'live']);
const QUICK_FORMATS: ReadonlySet<PostFormat> = new Set(['short', 'reel', 'story']);

const FORMAT_REACH: Record<PostFormat, number> = {
  video: 1,
  short: 1.4,
  reel: 1.5,
  carousel: 1.1,
  image: 0.8,
  text: 0.7,
  story: 0.5,
  live: 0.6,
};

const TIKTOK_DURATIONS: Partial<Record<PostFormat, readonly [number, number]>> = {
  video: [15, 180],
  live: [60, 300],
};

interface DraftPost {
  platform: PlatformId
  date: IsoDate
  status: PostStatus
}

function title(rng: Rng): string {
  return rng.pick(TITLE_TEMPLATES).replace('{topic}', rng.pick(TOPICS));
}

function tags(rng: Rng): string[] {
  const count = rng.int(1, 3);
  const picked = new Set<string>();
  while (picked.size < count) {
    picked.add(rng.pick(TAGS));
  }
  return [...picked];
}

function duration(rng: Rng, post: { format: PostFormat, platform: PlatformId }): number {
  const { format, platform } = post;
  const range = DURATION_RANGES[format];
  if (!range) {
    return 0;
  }
  const [min, max] = platform === 'tiktok' ? TIKTOK_DURATIONS[format] ?? range : range;
  return rng.int(min, max);
}

function completion(rng: Rng, post: { format: PostFormat, durationSec: number }): number {
  const { format, durationSec } = post;
  if (durationSec === 0) {
    return 0;
  }
  if (format === 'live') {
    return rng.between(0.1, 0.3);
  }
  if (QUICK_FORMATS.has(format) || durationSec <= 180) {
    return rng.between(0.35, 0.8);
  }
  return rng.between(0.15, 0.5);
}

const ZERO_TOTALS: PostTotals = { impressions: 0, reach: 0, views: 0, likes: 0, comments: 0, shares: 0, saves: 0, clicks: 0, watchTimeSec: 0, completionRate: 0, followersGained: 0 };

function totalsFor(rng: Rng, post: Post): PostTotals {
  if (post.status !== 'published' || !post.publishedAt) {
    return { ...ZERO_TOTALS };
  }
  const profile = PLATFORM_PROFILES[post.platform];
  const age = diffDays(DATASET_WINDOW.start, post.publishedAt) / DATASET_DAYS;
  const viral = rng.chance(0.03) ? rng.between(4, 12) : 1;
  const impressions = Math.round(rng.logNormal(profile.impressionsMedian * FORMAT_REACH[post.format] * (0.8 + 0.4 * age), 0.7) * viral);
  const reach = Math.round(impressions * rng.between(0.55, 0.85));
  const isVideo = VIDEO_FORMATS.has(post.format);
  const views = isVideo ? Math.round(impressions * rng.between(0.35, 0.75)) : Math.round(reach * rng.between(0.8, 1));
  const likes = Math.round(views * profile.likeRate * rng.between(0.6, 1.4));
  const comments = Math.round(likes * rng.between(0.02, 0.08));
  const shares = Math.round(likes * rng.between(0.05, 0.25));
  const saves = Math.round(likes * profile.saveRate * rng.between(0.5, 1.5));
  const clicks = Math.round(impressions * profile.clickRate * rng.between(0.6, 1.4));
  const completionRate = Math.round(completion(rng, post) * 1000) / 1000;
  const watchFraction = completionRate + (1 - completionRate) * 0.35;
  const watchTimeSec = isVideo ? Math.round(views * post.durationSec * watchFraction) : 0;
  const followersGained = Math.round(views * rng.between(0.0005, 0.003));
  return { impressions, reach, views, likes, comments, shares, saves, clicks, watchTimeSec, completionRate, followersGained };
}

function schedule(rng: Rng): DraftPost[] {
  const drafts: DraftPost[] = [];
  for (let day = 0; day < DATASET_DAYS; day++) {
    const date = addDays(DATASET_WINDOW.start, day);
    for (const platform of PLATFORM_IDS) {
      const rate = PLATFORM_PROFILES[platform].postsPerDay * (0.75 + 0.5 * rng.next());
      const count = Math.floor(rate) + (rng.chance(rate % 1) ? 1 : 0);
      for (let i = 0; i < count; i++) {
        drafts.push({ platform, date, status: 'published' });
      }
    }
  }
  for (let day = 0; day < PLANNING_DAYS; day++) {
    const date = addDays(PLANNING_WINDOW.start, day);
    for (const platform of PLATFORM_IDS) {
      if (rng.chance(0.3)) {
        drafts.push({ platform, date, status: 'scheduled' });
      }
      if (rng.chance(0.12)) {
        drafts.push({ platform, date, status: 'draft' });
      }
    }
  }
  return drafts;
}

export function generatePosts(seed: number): { posts: Post[], totals: Record<string, PostTotals> } {
  const rng = createRng(seed, 'posts');
  const counters = new Map<PlatformId, number>();
  const posts: Post[] = [];
  const totals: Record<string, PostTotals> = {};
  for (const draft of schedule(rng)) {
    const n = (counters.get(draft.platform) ?? 0) + 1;
    counters.set(draft.platform, n);
    const format = rng.pick(PLATFORM_PROFILES[draft.platform].formats);
    const post: Post = {
      id: `${PLATFORM_PROFILES[draft.platform].prefix}-${String(n).padStart(4, '0')}`,
      platform: draft.platform,
      accountId: `acct-${draft.platform}`,
      title: title(rng),
      format,
      status: draft.status,
      publishedAt: draft.status === 'published' ? draft.date : null,
      scheduledAt: draft.status === 'published' ? null : draft.date,
      durationSec: duration(rng, { format, platform: draft.platform }),
      tags: tags(rng),
      campaign: rng.chance(0.45) ? CAMPAIGNS[0] : rng.pick(CAMPAIGNS),
    };
    posts.push(post);
    totals[post.id] = totalsFor(rng, post);
  }
  return { posts, totals };
}
