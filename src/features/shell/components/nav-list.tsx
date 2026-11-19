'use client';

import type { NavItem } from '../routes';

import { cn } from '@platform/cn';
import { pickFilterParams } from '@platform/filter';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

import { isActive, PLATFORM_NAV, PRIMARY_NAV, SECONDARY_NAV } from '../routes';
import { NavIcon } from './nav-icon';

interface NavListProps {
  query: string
  compact?: boolean
  onNavigate?: () => void
}

function NavLink({ item, query, compact, onNavigate }: NavListProps & { item: NavItem }) {
  const pathname = usePathname();
  const active = isActive(item, pathname);
  return (
    <li>
      <Link
        href={`${item.href}${query}`}
        aria-current={active ? 'page' : undefined}
        title={compact ? item.label : undefined}
        onClick={onNavigate}
        className={cn(
          'flex items-center gap-3 rounded-md px-2 py-2 text-label transition-colors',
          active ? 'bg-neutral text-primary' : 'text-muted-foreground hover:bg-neutral hover:text-foreground',
          compact && 'justify-center lg:justify-start',
        )}
      >
        <NavIcon item={item} />
        <span className={cn(compact && 'sr-only lg:not-sr-only')}>{item.label}</span>
      </Link>
    </li>
  );
}

export function NavList({ query, compact = false, onNavigate }: NavListProps) {
  const props = { query, compact, onNavigate };
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-0.5">
        {PRIMARY_NAV.map(item => <NavLink key={item.href} item={item} {...props} />)}
      </ul>
      <div className="flex flex-col gap-1">
        <p className={cn('px-2 text-caption text-muted-foreground', compact && 'sr-only lg:not-sr-only')} id="nav-platforms">Platforms</p>
        <ul className="flex flex-col gap-0.5" aria-labelledby="nav-platforms">
          {PLATFORM_NAV.map(item => <NavLink key={item.href} item={item} {...props} />)}
        </ul>
      </div>
      <ul className="flex flex-col gap-0.5">
        {SECONDARY_NAV.map(item => <NavLink key={item.href} item={item} {...props} />)}
      </ul>
    </div>
  );
}

export function NavListWithFilter(props: Omit<NavListProps, 'query'>) {
  const params = useSearchParams();
  return <NavList query={pickFilterParams(params)} {...props} />;
}
