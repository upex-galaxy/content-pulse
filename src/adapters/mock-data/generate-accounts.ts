import type { Account, AccountDaily } from './types';

import { addDays } from '@platform/dates';
import { PLATFORM_IDS, PLATFORM_LABELS } from '@platform/platforms';

import { avatarSvg } from './avatar';
import { DATASET_DAYS, DATASET_WINDOW } from './constants';
import { createRng } from './prng';
import { PLATFORM_PROFILES } from './vocabulary';

const WEEKLY = [0.86, 1.02, 1.06, 1.08, 1.04, 0.98, 0.9];

export function generateAccounts(): Account[] {
  return PLATFORM_IDS.map(platform => ({
    id: `acct-${platform}`,
    platform,
    handle: PLATFORM_PROFILES[platform].handle,
    displayName: `Content Pulse on ${PLATFORM_LABELS[platform]}`,
    avatarSvg: avatarSvg('CP'),
  }));
}

function slumpFactors(seed: number, stream: string): number[] {
  const rng = createRng(seed, stream);
  const factors = Array.from<number>({ length: DATASET_DAYS }).fill(1);
  const slumps = rng.int(3, 5);
  for (let s = 0; s < slumps; s++) {
    const start = rng.int(20, DATASET_DAYS - 15);
    const length = rng.int(5, 12);
    const depth = rng.between(0.5, 0.72);
    for (let d = start; d < Math.min(DATASET_DAYS, start + length); d++) {
      factors[d] = Math.min(factors[d], depth);
    }
  }
  const spikes = rng.int(2, 4);
  for (let s = 0; s < spikes; s++) {
    const day = rng.int(10, DATASET_DAYS - 3);
    const lift = rng.between(1.6, 2.6);
    for (let d = day; d < Math.min(DATASET_DAYS, day + 3); d++) {
      factors[d] = Math.max(factors[d], lift - (d - day) * 0.3);
    }
  }
  return factors;
}

export function generateAccountDaily(seed: number): AccountDaily[] {
  const rows: AccountDaily[] = [];
  for (const platform of PLATFORM_IDS) {
    const profile = PLATFORM_PROFILES[platform];
    const rng = createRng(seed, `daily:${platform}`);
    const events = slumpFactors(seed, `events:${platform}`);
    let followers = profile.baseFollowers;
    for (let d = 0; d < DATASET_DAYS; d++) {
      const day = addDays(DATASET_WINDOW.start, d);
      const weekday = WEEKLY[new Date(`${day}T00:00:00Z`).getUTCDay()];
      const activity = weekday * events[d] * rng.between(0.88, 1.12);
      const followersGained = Math.max(0, Math.round(followers * profile.dailyGrowth * activity * rng.between(0.6, 1.4)));
      followers += followersGained - Math.round(followersGained * rng.between(0.05, 0.25));
      const reach = Math.round(followers * profile.reachPerFollower * activity);
      const impressions = Math.round(reach * rng.between(1.4, 2.2));
      const profileVisits = Math.round(reach * rng.between(0.01, 0.03));
      rows.push({ platform, day, followers, followersGained, profileVisits, reach, impressions });
    }
  }
  return rows;
}
