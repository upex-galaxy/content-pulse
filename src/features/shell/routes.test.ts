import { describe, expect, it } from 'bun:test';

import { filterControlsFor, isActive, SECONDARY_NAV } from './routes';

const CASES = [
  { path: '/', range: true, platforms: true },
  { path: '/posts', range: true, platforms: true },
  { path: '/audience', range: true, platforms: true },
  { path: '/compare', range: true, platforms: true },
  { path: '/platforms/youtube', range: true, platforms: false },
  { path: '/calendar', range: false, platforms: true },
  { path: '/posts/yt-0001', range: false, platforms: false },
  { path: '/alerts', range: false, platforms: false },
  { path: '/settings', range: false, platforms: false },
  { path: '/platforms/myspace', range: false, platforms: false },
  { path: '/nope', range: false, platforms: false },
];

describe('filterControlsFor', () => {
  for (const { path, range, platforms } of CASES) {
    it(`${path} shows range ${range} and platforms ${platforms}`, () => {
      expect(filterControlsFor(path)).toEqual({ range, platforms });
    });
  }
});

describe('isActive', () => {
  it('marks Posts active on a post detail page', () => {
    const posts = SECONDARY_NAV.find(item => item.href === '/posts')!;
    expect(isActive(posts, '/posts/yt-0001')).toBe(true);
    expect(isActive(posts, '/platforms/youtube')).toBe(false);
  });
});
