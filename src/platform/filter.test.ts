import type { FilterContext } from './filter';

import { describe, expect, it } from 'bun:test';

import { applyFilterToParams, parseFilter, pickFilterParams, previousDateRange, resolveDateRange, togglePlatform } from './filter';
import { PLATFORM_IDS } from './platforms';

const context: FilterContext = {
  defaultRange: '30d',
  enabledPlatforms: [...PLATFORM_IDS],
  windowStart: '2025-11-01',
  windowEnd: '2026-10-31',
};

const parse = (query: string, ctx = context) => parseFilter(new URLSearchParams(query), ctx);

describe('parseFilter', () => {
  it('takes the settings defaults when no params are given, without a rewrite', () => {
    expect(parse('')).toEqual({ filter: { range: '30d', platforms: [...PLATFORM_IDS] }, changed: false, clamped: false });
  });

  it('reads a valid preset and platform list', () => {
    expect(parse('range=7d&platforms=tiktok').filter).toEqual({ range: '7d', platforms: ['tiktok'] });
    expect(parse('range=7d&platforms=tiktok').changed).toBe(false);
  });

  it('normalizes invalid values to the defaults and asks for a rewrite', () => {
    const parsed = parse('range=12d&platforms=myspace');
    expect(parsed.filter).toEqual({ range: '30d', platforms: [...PLATFORM_IDS] });
    expect(parsed.changed).toBe(true);
  });

  it('drops unknown or disabled platforms and keeps the valid ones', () => {
    const parsed = parse('platforms=tiktok,myspace,youtube', { ...context, enabledPlatforms: ['youtube', 'instagram', 'tiktok'] });
    expect(parsed.filter.platforms).toEqual(['youtube', 'tiktok']);
    expect(parsed.changed).toBe(true);
  });

  it('clamps a custom range to the dataset window and reports it', () => {
    const parsed = parse('range=custom&from=2025-10-01&to=2025-11-10');
    expect(parsed.filter).toMatchObject({ range: 'custom', from: '2025-11-01', to: '2025-11-10' });
    expect(parsed.clamped).toBe(true);
    expect(parsed.changed).toBe(true);
  });

  it('uses the whole window for a custom range entirely outside it', () => {
    const parsed = parse('range=custom&from=2000-01-01&to=2000-02-01');
    expect(parsed.filter).toMatchObject({ from: '2025-11-01', to: '2026-10-31' });
    expect(parsed.clamped).toBe(true);
  });

  it('rejects a custom range with bad or inverted dates', () => {
    expect(parse('range=custom&from=2026-05-10&to=2026-05-01').filter.range).toBe('30d');
    expect(parse('range=custom&from=2026-02-30&to=2026-03-01').filter.range).toBe('30d');
  });

  it('drops from and to on a preset', () => {
    const parsed = parse('range=7d&from=2026-01-01&to=2026-01-02');
    expect(parsed.filter).toEqual({ range: '7d', platforms: [...PLATFORM_IDS] });
    expect(parsed.changed).toBe(true);
  });
});

describe('URL helpers', () => {
  it('writes the filter and keeps page-local params', () => {
    const params = applyFilterToParams(new URLSearchParams('view=week&range=7d'), { range: '90d', platforms: ['linkedin', 'youtube'] });
    expect(params.get('view')).toBe('week');
    expect(params.get('range')).toBe('90d');
    expect(params.get('platforms')).toBe('youtube,linkedin');
  });

  it('picks only the global params for navigation links', () => {
    expect(pickFilterParams(new URLSearchParams('range=7d&platforms=tiktok,youtube&view=week'))).toBe('?range=7d&platforms=tiktok,youtube');
    expect(pickFilterParams(new URLSearchParams('view=week'))).toBe('');
  });
});

describe('togglePlatform', () => {
  it('keeps the last selected platform', () => {
    const filter = { range: '30d' as const, platforms: ['youtube' as const] };
    expect(togglePlatform(filter, 'youtube')).toBe(filter);
  });

  it('adds in canonical order and removes', () => {
    const filter = { range: '30d' as const, platforms: ['tiktok' as const] };
    expect(togglePlatform(filter, 'youtube').platforms).toEqual(['youtube', 'tiktok']);
    expect(togglePlatform({ ...filter, platforms: ['youtube', 'tiktok'] }, 'tiktok').platforms).toEqual(['youtube']);
  });
});

describe('date ranges', () => {
  it('ends a preset on the window end', () => {
    expect(resolveDateRange({ range: '30d', platforms: [] }, '2026-10-31')).toEqual({ from: '2026-10-02', to: '2026-10-31', days: 30 });
  });

  it('gives the previous window of the same length', () => {
    expect(previousDateRange({ from: '2026-10-02', to: '2026-10-31', days: 30 }, '2025-11-01')).toEqual({ from: '2026-09-02', to: '2026-10-01', days: 30 });
  });

  it('has no previous window for the full year', () => {
    expect(previousDateRange(resolveDateRange({ range: '365d', platforms: [] }, '2026-10-31'), '2025-11-01')).toBeNull();
  });
});
