export const PLATFORM_IDS = ['youtube', 'instagram', 'facebook', 'tiktok', 'linkedin'] as const;

export type PlatformId = typeof PLATFORM_IDS[number];

export const PLATFORM_LABELS: Record<PlatformId, string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
};

export function isPlatformId(value: unknown): value is PlatformId {
  return typeof value === 'string' && (PLATFORM_IDS as readonly string[]).includes(value);
}

export function sortPlatforms(ids: Iterable<PlatformId>): PlatformId[] {
  const set = new Set(ids);
  return PLATFORM_IDS.filter(id => set.has(id));
}
