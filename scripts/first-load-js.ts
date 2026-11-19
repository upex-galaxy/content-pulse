#!/usr/bin/env bun
// Next.js 16 dropped First Load JS from `next build`; this rebuilds it from a running `bun run start`, noModule polyfills excluded.
import { gzipSync } from 'node:zlib';

export const DEFAULT_ROUTES = [
  '/',
  '/platforms/youtube',
  '/platforms/instagram',
  '/platforms/facebook',
  '/platforms/tiktok',
  '/platforms/linkedin',
  '/calendar',
  '/posts',
  '/posts/yt-0001',
  '/audience',
  '/alerts',
  '/compare',
  '/settings',
  '/this-page-does-not-exist',
];

export interface RouteSize {
  route: string
  status: number
  scripts: string[]
  gzipBytes: number
}

export function scriptUrls(html: string): string[] {
  const found = new Set<string>();
  for (const match of html.matchAll(/<script([^>]*)>/g)) {
    const src = /\ssrc="([^"]+)"/.exec(match[1])?.[1];
    if (src && !/\snomodule/i.test(match[1])) {
      found.add(src);
    }
  }
  for (const match of html.matchAll(/<link[^>]+rel="(?:preload|modulepreload)"[^>]+as="script"[^>]+href="([^"]+)"|<link[^>]+as="script"[^>]+rel="(?:preload|modulepreload)"[^>]+href="([^"]+)"/g)) {
    found.add(match[1] ?? match[2]);
  }
  return [...found].filter(url => url.startsWith('/_next/')).map(url => url.replace(/&amp;/g, '&'));
}

const sizeCache = new Map<string, number>();

async function gzipSize(base: string, url: string): Promise<number> {
  const cached = sizeCache.get(url);
  if (cached !== undefined) {
    return cached;
  }
  const response = await fetch(new URL(url, base));
  const bytes = gzipSync(new Uint8Array(await response.arrayBuffer())).byteLength;
  sizeCache.set(url, bytes);
  return bytes;
}

export async function measure(base: string, routes: readonly string[]): Promise<{ routes: RouteSize[], shared: { scripts: string[], gzipBytes: number } }> {
  const results: RouteSize[] = [];
  for (const route of routes) {
    const response = await fetch(new URL(route, base));
    const scripts = scriptUrls(await response.text());
    let gzipBytes = 0;
    for (const script of scripts) {
      gzipBytes += await gzipSize(base, script);
    }
    results.push({ route, status: response.status, scripts, gzipBytes });
  }
  const sharedScripts = results[0]?.scripts.filter(script => results.every(result => result.scripts.includes(script))) ?? [];
  let sharedBytes = 0;
  for (const script of sharedScripts) {
    sharedBytes += await gzipSize(base, script);
  }
  return { routes: results, shared: { scripts: sharedScripts, gzipBytes: sharedBytes } };
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} kB`;

if (import.meta.main) {
  const args = process.argv.slice(2);
  const baseIndex = args.indexOf('--base');
  const base = baseIndex >= 0 ? args[baseIndex + 1] : 'http://localhost:3000';
  const report = await measure(base, DEFAULT_ROUTES);
  if (args.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  }
  else {
    console.log('| Route | Status | Scripts | First Load JS (gzip) |');
    console.log('|---|---|---|---|');
    for (const row of report.routes) {
      console.log(`| \`${row.route}\` | ${row.status} | ${row.scripts.length} | ${kb(row.gzipBytes)} |`);
    }
    console.log(`| shared by all | | ${report.shared.scripts.length} | ${kb(report.shared.gzipBytes)} |`);
  }
}
