'use client';

import Link from 'next/link';
import { Suspense } from 'react';

import { Brand } from './brand';
import { NavList, NavListWithFilter } from './nav-list';

export function Sidebar() {
  return (
    <aside className="sticky top-0 z-sidebar hidden h-dvh w-rail shrink-0 flex-col gap-6 overflow-y-auto border-r border-border bg-surface px-2 py-4 md:flex lg:w-sidebar lg:px-3">
      <Link href="/" className="flex justify-center rounded-md px-1 lg:justify-start">
        <Brand compact />
      </Link>
      <nav aria-label="Main">
        <Suspense fallback={<NavList query="" compact />}>
          <NavListWithFilter compact />
        </Suspense>
      </nav>
    </aside>
  );
}
