import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'bun:test';

import { resolveTheme, THEME_SCRIPT } from './theme';

function runScript(stored: string | null, prefersDark: boolean) {
  const classes = new Set<string>();
  const root = { classList: { add: (c: string) => classes.add(c), remove: (c: string) => classes.delete(c) }, style: { colorScheme: '' } };
  runInNewContext(THEME_SCRIPT, {
    localStorage: { getItem: () => stored },
    window: { matchMedia: () => ({ matches: prefersDark }) },
    document: { documentElement: root },
  });
  return { dark: classes.has('dark'), scheme: root.style.colorScheme };
}

describe('resolveTheme', () => {
  it('follows the OS only for system', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});

describe('THEME_SCRIPT', () => {
  it('applies a stored dark theme over a light OS', () => {
    expect(runScript(JSON.stringify({ version: 1, data: { theme: 'dark' } }), false)).toEqual({ dark: true, scheme: 'dark' });
  });

  it('applies a stored light theme over a dark OS', () => {
    expect(runScript(JSON.stringify({ version: 1, data: { theme: 'light' } }), true)).toEqual({ dark: false, scheme: 'light' });
  });

  it('falls back to system on corrupt storage', () => {
    expect(runScript('{bad', true)).toEqual({ dark: true, scheme: 'dark' });
  });
});
