import type { NavIcon as NavIconName, NavItem } from '../routes';

import { PlatformDot } from '@platform/kit/platform-chip';
import { ArrowLeftRight, Bell, CalendarDays, LayoutDashboard, Settings, Table2, Users } from 'lucide-react';

const ICONS = {
  overview: LayoutDashboard,
  posts: Table2,
  calendar: CalendarDays,
  audience: Users,
  alerts: Bell,
  compare: ArrowLeftRight,
  settings: Settings,
} as const satisfies Record<Exclude<NavIconName, 'platform'>, unknown>;

export function NavIcon({ item }: { item: NavItem }) {
  if (item.icon === 'platform' && item.platform) {
    return <span className="flex size-4 shrink-0 items-center justify-center"><PlatformDot platform={item.platform} className="size-2.5" /></span>;
  }
  const Icon = ICONS[item.icon as Exclude<NavIconName, 'platform'>];
  return <Icon aria-hidden className="size-4 shrink-0" />;
}
