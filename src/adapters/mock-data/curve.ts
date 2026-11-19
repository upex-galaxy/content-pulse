import type { Post, PostFormat, PostTotals } from './types';

import { CURVE_DAYS } from './constants';

type CurveField = Exclude<keyof PostTotals, 'completionRate'>;

const DECAY: Record<PostFormat, number> = {
  video: 0.16,
  short: 0.32,
  reel: 0.34,
  carousel: 0.4,
  image: 0.45,
  text: 0.5,
  story: 2.5,
  live: 0.6,
};

export function curveWeights(format: PostFormat): number[] {
  const k = DECAY[format];
  const raw = Array.from({ length: CURVE_DAYS }, (_, day) => Math.exp(-k * day));
  const total = raw.reduce((sum, weight) => sum + weight, 0);
  return raw.map(weight => weight / total);
}

export function distribute(total: number, weights: readonly number[]): number[] {
  const exact = weights.map(weight => weight * total);
  const values = exact.map(Math.floor);
  let remainder = Math.round(total) - values.reduce((sum, value) => sum + value, 0);
  const order = exact
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  for (const { index } of order) {
    if (remainder <= 0) {
      break;
    }
    values[index] += 1;
    remainder -= 1;
  }
  return values;
}

export function postCurve(input: { post: Post, totals: PostTotals, field?: CurveField }): number[] {
  const field = input.field ?? 'views';
  return distribute(input.totals[field], curveWeights(input.post.format));
}
