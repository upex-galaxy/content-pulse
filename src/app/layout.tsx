import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { AppShell } from '@features/shell';
import { THEME_SCRIPT } from '@platform/theme';

import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Content Pulse', template: '%s | Content Pulse' },
  description: 'Monitor published and scheduled content on five platforms, on local data.',
};

export const viewport: Viewport = {
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line react/dom-no-dangerously-set-innerhtml -- the theme must apply before first paint (ADR-0027 exception) */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
