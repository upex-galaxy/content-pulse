import type { ReactNode } from 'react';

import { Toaster } from '@platform/kit/toast';

import { Sidebar } from './sidebar';
import { StorageNotice } from './storage-notice';
import { ThemeSync } from './theme-sync';
import { TopBar } from './top-bar';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only z-toast rounded-md bg-primary px-3 py-2 text-label text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <div className="flex min-h-dvh bg-background">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <main id="main" tabIndex={-1} className="mx-auto flex w-full max-w-content flex-1 flex-col gap-6 px-4 py-6 outline-none lg:px-6">
            {children}
          </main>
        </div>
      </div>
      <Toaster />
      <ThemeSync />
      <StorageNotice />
    </>
  );
}
