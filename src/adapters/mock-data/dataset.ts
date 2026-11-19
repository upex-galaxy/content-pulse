import type { Dataset } from './types';

import { REFERENCE_DATE, SEED } from './constants';
import { generateAccountDaily, generateAccounts } from './generate-accounts';
import { generateAudience } from './generate-audience';
import { generatePosts } from './generate-posts';

let cached: Dataset | null = null;

export function generateDataset(seed: number = SEED): Dataset {
  const { posts, totals } = generatePosts(seed);
  return {
    seed,
    referenceDate: REFERENCE_DATE,
    accounts: generateAccounts(),
    posts,
    totals,
    accountDaily: generateAccountDaily(seed),
    audience: generateAudience(seed),
  };
}

export function getDataset(): Dataset {
  cached ??= generateDataset();
  return cached;
}
