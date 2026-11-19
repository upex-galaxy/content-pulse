import type { IsoDate } from '@platform/dates';
import type { PlatformId } from '@platform/platforms';
import type { AlertCondition } from '@platform/settings';

export type PostFormat = 'video' | 'short' | 'reel' | 'carousel' | 'image' | 'text' | 'story' | 'live';

export type PostStatus = 'published' | 'scheduled' | 'draft';

export interface Account {
  id: string
  platform: PlatformId
  handle: string
  displayName: string
  avatarSvg: string
}

export interface Post {
  id: string
  platform: PlatformId
  accountId: string
  title: string
  format: PostFormat
  status: PostStatus
  publishedAt: IsoDate | null
  scheduledAt: IsoDate | null
  durationSec: number
  tags: string[]
  campaign: string
}

export interface PostTotals {
  impressions: number
  reach: number
  views: number
  likes: number
  comments: number
  shares: number
  saves: number
  clicks: number
  watchTimeSec: number
  completionRate: number
  followersGained: number
}

export interface AccountDaily {
  platform: PlatformId
  day: IsoDate
  followers: number
  followersGained: number
  profileVisits: number
  reach: number
  impressions: number
}

export interface Share {
  name: string
  share: number
}

export interface CityShare extends Share {
  country: string
}

export interface AudienceSnapshot {
  platform: PlatformId
  takenAt: IsoDate
  ageBuckets: Share[]
  gender: Share[]
  topCountries: Share[]
  topCities: CityShare[]
  devices: Share[]
  activeHours: number[][]
  industries: Share[]
  seniority: Share[]
}

export interface AlertRule {
  id: string
  metric: MetricId
  platform: PlatformId | 'all'
  condition: AlertCondition
  threshold: number
  windowDays: number
  enabled: boolean
}

export type AlertSeverity = 'low' | 'medium' | 'high';

export interface Alert {
  id: string
  ruleId: string
  triggeredAt: IsoDate
  severity: AlertSeverity
  message: string
  postId: string | null
  read: boolean
}

export interface Dataset {
  seed: number
  referenceDate: IsoDate
  accounts: Account[]
  posts: Post[]
  totals: Record<string, PostTotals>
  accountDaily: AccountDaily[]
  audience: AudienceSnapshot[]
}

export type MetricId
  = | 'followers'
    | 'followersGained'
    | 'profileVisits'
    | 'reach'
    | 'impressions'
    | 'views'
    | 'engagements'
    | 'engagementRate'
    | 'postsPublished'
    | 'likes'
    | 'comments'
    | 'shares'
    | 'saves'
    | 'clicks'
    | 'ctr'
    | 'watchTime'
    | 'avgViewDuration'
    | 'completionRate';
