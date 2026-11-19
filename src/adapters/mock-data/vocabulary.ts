import type { PlatformId } from '@platform/platforms';

import type { PostFormat } from './types';

export const TOPICS = [
  'AI captions',
  'batch filming',
  'the content calendar',
  'hook writing',
  'thumbnail tests',
  'our repurposing workflow',
  'creator analytics',
  'brand voice',
  'short-form editing',
  'community replies',
  'newsletter growth',
  'launch week',
  'script templates',
  'posting cadence',
  'collab outreach',
  'audience research',
] as const;

export const TITLE_TEMPLATES = [
  '5 lessons from {topic}',
  '{topic}: behind the scenes',
  'How we rebuilt {topic} in a week',
  'Live Q&A on {topic}',
  '{topic} explained in 60 seconds',
  'What changed when we automated {topic}',
  'Our checklist for {topic}',
  'Three mistakes with {topic}',
  'A day of {topic}',
  'Before and after: {topic}',
] as const;

export const CAMPAIGNS = [
  'Always on',
  'Spring launch',
  'Creator toolkit',
  'Summer series',
  'Webinar push',
  'Brand refresh',
  'Holiday sprint',
  'Year in review',
] as const;

export const TAGS = [
  'tutorial',
  'behind-the-scenes',
  'announcement',
  'tips',
  'case-study',
  'qna',
  'trend',
  'product',
  'community',
  'automation',
] as const;

export interface PlatformProfile {
  prefix: string
  handle: string
  postsPerDay: number
  formats: readonly PostFormat[]
  impressionsMedian: number
  likeRate: number
  clickRate: number
  saveRate: number
  baseFollowers: number
  dailyGrowth: number
  reachPerFollower: number
}

export const PLATFORM_PROFILES: Record<PlatformId, PlatformProfile> = {
  youtube: { prefix: 'yt', handle: '@contentpulse', postsPerDay: 0.68, formats: ['video', 'video', 'short', 'short', 'short', 'live'], impressionsMedian: 18000, likeRate: 0.04, clickRate: 0.006, saveRate: 0.03, baseFollowers: 48000, dailyGrowth: 0.0021, reachPerFollower: 0.42 },
  instagram: { prefix: 'ig', handle: '@contentpulse.studio', postsPerDay: 1.5, formats: ['reel', 'reel', 'carousel', 'image', 'story', 'story'], impressionsMedian: 9000, likeRate: 0.06, clickRate: 0.004, saveRate: 0.2, baseFollowers: 120000, dailyGrowth: 0.0014, reachPerFollower: 0.28 },
  facebook: { prefix: 'fb', handle: 'Content Pulse Studio', postsPerDay: 1.1, formats: ['video', 'image', 'image', 'text', 'live'], impressionsMedian: 5000, likeRate: 0.03, clickRate: 0.015, saveRate: 0.04, baseFollowers: 65000, dailyGrowth: 0.0006, reachPerFollower: 0.16 },
  tiktok: { prefix: 'tt', handle: '@contentpulse', postsPerDay: 1.37, formats: ['video', 'video', 'video', 'live'], impressionsMedian: 25000, likeRate: 0.08, clickRate: 0.003, saveRate: 0.15, baseFollowers: 210000, dailyGrowth: 0.0026, reachPerFollower: 0.35 },
  linkedin: { prefix: 'li', handle: 'content-pulse', postsPerDay: 0.82, formats: ['text', 'text', 'image', 'carousel', 'video'], impressionsMedian: 3000, likeRate: 0.025, clickRate: 0.02, saveRate: 0.03, baseFollowers: 18000, dailyGrowth: 0.0018, reachPerFollower: 0.22 },
};

export const DURATION_RANGES: Partial<Record<PostFormat, readonly [number, number]>> = {
  video: [60, 900],
  short: [15, 60],
  reel: [10, 90],
  story: [5, 15],
  live: [1800, 5400],
};

export const AGE_BUCKETS = ['13-17', '18-24', '25-34', '35-44', '45-54', '55-64', '65+'] as const;

export const COUNTRIES = ['United States', 'United Kingdom', 'Germany', 'Canada', 'Brazil', 'India', 'Mexico', 'Spain', 'France', 'Australia', 'Argentina', 'Netherlands', 'Italy', 'Philippines'] as const;

export const CITIES = [
  ['New York', 'United States'],
  ['Los Angeles', 'United States'],
  ['London', 'United Kingdom'],
  ['Berlin', 'Germany'],
  ['Toronto', 'Canada'],
  ['São Paulo', 'Brazil'],
  ['Mumbai', 'India'],
  ['Mexico City', 'Mexico'],
  ['Madrid', 'Spain'],
  ['Paris', 'France'],
  ['Sydney', 'Australia'],
  ['Buenos Aires', 'Argentina'],
  ['Amsterdam', 'Netherlands'],
  ['Chicago', 'United States'],
] as const;

export const INDUSTRIES = ['Marketing and advertising', 'Software', 'Media production', 'Education', 'Retail', 'Consulting', 'Financial services'] as const;

export const SENIORITY = ['Entry', 'Senior', 'Manager', 'Director', 'VP', 'CXO', 'Owner'] as const;
