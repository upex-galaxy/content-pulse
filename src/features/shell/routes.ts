import type { PlatformId } from '@platform/platforms';

import { PLATFORM_IDS, PLATFORM_LABELS } from '@platform/platforms';

export type NavIcon = 'overview' | 'platform' | 'posts' | 'calendar' | 'audience' | 'alerts' | 'compare' | 'settings';

export interface NavItem {
  href: string
  label: string
  icon: NavIcon
  platform?: PlatformId
}

export interface FilterControls {
  range: boolean
  platforms: boolean
}

export const PRIMARY_NAV: readonly NavItem[] = [{ href: '/', label: 'Overview', icon: 'overview' }];

export const PLATFORM_NAV: readonly NavItem[] = PLATFORM_IDS.map(platform => ({
  href: `/platforms/${platform}`,
  label: PLATFORM_LABELS[platform],
  icon: 'platform',
  platform,
}));

export const SECONDARY_NAV: readonly NavItem[] = [
  { href: '/posts', label: 'Posts', icon: 'posts' },
  { href: '/calendar', label: 'Calendar', icon: 'calendar' },
  { href: '/audience', label: 'Audience', icon: 'audience' },
  { href: '/alerts', label: 'Alerts', icon: 'alerts' },
  { href: '/compare', label: 'Compare', icon: 'compare' },
  { href: '/settings', label: 'Settings', icon: 'settings' },
];

const BOTH: FilterControls = { range: true, platforms: true };
const NONE: FilterControls = { range: false, platforms: false };

const EXACT: Record<string, FilterControls> = {
  '/': BOTH,
  '/posts': BOTH,
  '/audience': BOTH,
  '/compare': BOTH,
  '/calendar': { range: false, platforms: true },
  '/alerts': NONE,
  '/settings': NONE,
};

const PLATFORM_PATH = /^\/platforms\/([^/]+)$/;
const POST_PATH = /^\/posts\/[^/]+$/;

export function filterControlsFor(pathname: string): FilterControls {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const exact = EXACT[path];
  if (exact) {
    return exact;
  }
  const platform = PLATFORM_PATH.exec(path)?.[1];
  if (platform && (PLATFORM_IDS as readonly string[]).includes(platform)) {
    return { range: true, platforms: false };
  }
  if (POST_PATH.test(path)) {
    return NONE;
  }
  return NONE;
}

export function isActive(item: NavItem, pathname: string): boolean {
  if (item.href === '/') {
    return pathname === '/';
  }
  return pathname === item.href || (item.href === '/posts' && pathname.startsWith('/posts/'));
}
