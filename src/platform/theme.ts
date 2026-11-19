import type { ThemeSetting } from './settings';

import { SETTINGS_STORE_NAME } from './settings';
import { STORAGE_NAMESPACE } from './storage';

export type ResolvedTheme = 'light' | 'dark';

export const DARK_QUERY = '(prefers-color-scheme: dark)';

export function resolveTheme(setting: ThemeSetting, prefersDark: boolean): ResolvedTheme {
  if (setting === 'system') {
    return prefersDark ? 'dark' : 'light';
  }
  return setting;
}

export function applyTheme(theme: ResolvedTheme): void {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
}

const KEY = JSON.stringify(`${STORAGE_NAMESPACE}${SETTINGS_STORE_NAME}`);

export const THEME_SCRIPT = `(function(){var t='system';try{var r=localStorage.getItem(${KEY});if(r){var o=JSON.parse(r);var d=o&&typeof o.version==='number'?o.data:o;if(d&&(d.theme==='light'||d.theme==='dark'||d.theme==='system'))t=d.theme;}}catch(e){}var k=t==='dark'||(t==='system'&&window.matchMedia(${JSON.stringify(DARK_QUERY)}).matches);var e=document.documentElement;if(k)e.classList.add('dark');else e.classList.remove('dark');e.style.colorScheme=k?'dark':'light';})();`;
