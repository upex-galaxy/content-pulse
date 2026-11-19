import type { PlatformId } from '@platform/platforms';

import type { Rng } from './prng';
import type { AudienceSnapshot, CityShare, Share } from './types';

import { PLATFORM_IDS } from '@platform/platforms';

import { REFERENCE_DATE } from './constants';
import { createRng } from './prng';
import { AGE_BUCKETS, CITIES, COUNTRIES, INDUSTRIES, SENIORITY } from './vocabulary';

const AGE_PEAK: Record<PlatformId, number> = { youtube: 2, instagram: 2, facebook: 3.5, tiktok: 1.2, linkedin: 3 };

function normalize(weights: number[]): number[] {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map(weight => Math.round((weight / total) * 10000) / 10000);
}

function shares(names: readonly string[], weights: number[]): Share[] {
  return normalize(weights).map((share, i) => ({ name: names[i], share }));
}

function topTen<T extends Share>(items: T[], total: number): T[] {
  return items
    .sort((a, b) => b.share - a.share)
    .slice(0, 10)
    .map(item => ({ ...item, share: Math.round(item.share * total * 10000) / 10000 }));
}

function activeHours(rng: Rng, platform: PlatformId): number[][] {
  const workday = platform === 'linkedin';
  return Array.from({ length: 7 }, (_, weekday) => {
    const weekend = weekday === 0 || weekday === 6;
    return Array.from({ length: 24 }, (_, hour) => {
      const morning = Math.exp(-((hour - 8) ** 2) / 6);
      const evening = Math.exp(-((hour - 20) ** 2) / 8);
      const noon = Math.exp(-((hour - 12.5) ** 2) / 4);
      const base = workday ? (weekend ? 0.2 : 1) * (0.6 * morning + noon + 0.3 * evening) : 0.4 * morning + 0.5 * noon + (weekend ? 1.2 : 1) * evening;
      return Math.round(Math.min(1, base * rng.between(0.85, 1.15) + 0.03) * 1000) / 1000;
    });
  });
}

function snapshot(seed: number, platform: PlatformId): AudienceSnapshot {
  const rng = createRng(seed, `audience:${platform}`);
  const peak = AGE_PEAK[platform];
  const ages = AGE_BUCKETS.map((_, i) => Math.exp(-((i - peak) ** 2) / 2.2) * rng.between(0.85, 1.15) + 0.01);
  const female = platform === 'instagram' ? 0.58 : platform === 'linkedin' ? 0.44 : rng.between(0.46, 0.54);
  const countries = shares(COUNTRIES, COUNTRIES.map((_, i) => (1 / (i + 1.5)) * rng.between(0.6, 1.4)));
  const cities: CityShare[] = normalize(CITIES.map((_, i) => (1 / (i + 2)) * rng.between(0.6, 1.4)))
    .map((share, i) => ({ name: CITIES[i][0], country: CITIES[i][1], share }));
  const mobile = platform === 'linkedin' ? rng.between(0.5, 0.6) : rng.between(0.78, 0.9);
  const tablet = rng.between(0.03, 0.07);
  return {
    platform,
    takenAt: REFERENCE_DATE,
    ageBuckets: shares(AGE_BUCKETS, ages),
    gender: shares(['Female', 'Male', 'Other or undisclosed'], [female, 1 - female - 0.02, 0.02]),
    topCountries: topTen(countries, rng.between(0.82, 0.9)),
    topCities: topTen(cities, rng.between(0.3, 0.42)),
    devices: shares(['Mobile', 'Desktop', 'Tablet'], [mobile, 1 - mobile - tablet, tablet]),
    activeHours: activeHours(rng, platform),
    industries: platform === 'linkedin' ? shares(INDUSTRIES, INDUSTRIES.map((_, i) => (1 / (i + 1)) * rng.between(0.7, 1.3))) : [],
    seniority: platform === 'linkedin' ? shares(SENIORITY, SENIORITY.map((_, i) => Math.exp(-((i - 2) ** 2) / 4) * rng.between(0.7, 1.3))) : [],
  };
}

export function generateAudience(seed: number): AudienceSnapshot[] {
  return PLATFORM_IDS.map(platform => snapshot(seed, platform));
}
