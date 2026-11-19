'use client';

import type { ThemeSetting } from '@platform/settings';

import { cn } from '@platform/cn';
import { useIsClient } from '@platform/hooks/use-is-client';
import { THEME_SETTINGS, updateSettings, useSettings } from '@platform/settings';
import { Monitor, Moon, Sun } from 'lucide-react';

const OPTIONS: Record<ThemeSetting, { label: string, Icon: typeof Sun }> = {
  light: { label: 'Light theme', Icon: Sun },
  dark: { label: 'Dark theme', Icon: Moon },
  system: { label: 'System theme', Icon: Monitor },
};

export function ThemeToggle() {
  const { theme } = useSettings();
  const isClient = useIsClient();
  return (
    <div role="group" aria-label="Theme" className="flex items-center rounded-md border border-border bg-surface p-0.5">
      {THEME_SETTINGS.map((option) => {
        const { label, Icon } = OPTIONS[option];
        const pressed = isClient && theme === option;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={pressed}
            title={label}
            onClick={() => updateSettings({ theme: option })}
            className={cn('inline-flex size-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground', pressed && 'bg-neutral text-primary')}
          >
            <Icon aria-hidden className="size-4" />
            <span className="sr-only">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
