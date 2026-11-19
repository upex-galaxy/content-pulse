export interface Rng {
  next: () => number
  between: (min: number, max: number) => number
  int: (min: number, max: number) => number
  pick: <T>(items: readonly T[]) => T
  chance: (probability: number) => boolean
  logNormal: (median: number, sigma: number) => number
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function createRng(seed: number, stream: string): Rng {
  const next = mulberry32(seed ^ hashString(stream));
  const between = (min: number, max: number) => min + (max - min) * next();
  const gaussian = () => {
    const u = Math.max(next(), 1e-12);
    const v = next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  return {
    next,
    between,
    int: (min, max) => Math.floor(between(min, max + 1)),
    pick: items => items[Math.floor(next() * items.length)],
    chance: probability => next() < probability,
    logNormal: (median, sigma) => median * Math.exp(sigma * gaussian()),
  };
}
