'use client';

import { useIsClient } from '@platform/hooks/use-is-client';
import { useSettings } from '@platform/settings';
import { applyTheme, DARK_QUERY, resolveTheme } from '@platform/theme';
import { useEffect } from 'react';

export function ThemeSync() {
  const { theme } = useSettings();
  const isClient = useIsClient();
  useEffect(() => {
    if (!isClient) {
      return;
    }
    const media = window.matchMedia(DARK_QUERY);
    const apply = () => applyTheme(resolveTheme(theme, media.matches));
    apply();
    if (theme !== 'system') {
      return;
    }
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme, isClient]);
  return null;
}
