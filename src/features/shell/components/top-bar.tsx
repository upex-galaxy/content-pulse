'use client';

import { usePathname } from 'next/navigation';
import { Suspense } from 'react';

import { filterControlsFor } from '../routes';
import { FilterControls, FilterControlsFallback } from './filter-controls';
import { MobileNav } from './mobile-nav';
import { ThemeToggle } from './theme-toggle';

export function TopBar() {
  const pathname = usePathname();
  const controls = filterControlsFor(pathname);
  const showFilter = controls.range || controls.platforms;
  return (
    <header className="sticky top-0 z-sticky flex min-h-filterbar items-center gap-3 border-b border-border bg-surface px-4 py-2 lg:px-6">
      <MobileNav />
      {showFilter && (
        <div role="search" aria-label="Filter" className="min-w-0 flex-1">
          <Suspense fallback={<FilterControlsFallback {...controls} />}>
            <FilterControls {...controls} />
          </Suspense>
        </div>
      )}
      <div className="ml-auto shrink-0">
        <ThemeToggle />
      </div>
    </header>
  );
}
