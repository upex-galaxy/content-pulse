export interface Scale {
  min: number
  max: number
  ticks: number[]
}

function niceStep(span: number, count: number): number {
  const raw = span / Math.max(1, count);
  const magnitude = 10 ** Math.floor(Math.log10(raw || 1));
  const normalized = raw / magnitude;
  const nice = [1, 2, 2.5, 5].find(candidate => normalized <= candidate) ?? 10;
  return nice * magnitude;
}

export function linearScale(values: readonly number[], tickCount = 4): Scale {
  const finite = values.filter(Number.isFinite);
  const low = Math.min(0, ...finite);
  const high = Math.max(...finite, 0);
  if (high === low) {
    return { min: 0, max: 1, ticks: [0, 1] };
  }
  const step = niceStep(high - low, tickCount);
  const min = Math.floor(low / step) * step;
  const max = Math.ceil(high / step) * step;
  const ticks: number[] = [];
  for (let tick = min; tick <= max + step / 2; tick += step) {
    ticks.push(Math.round(tick * 1e9) / 1e9);
  }
  return { min, max, ticks };
}

export function toPercent(value: number, scale: Pick<Scale, 'min' | 'max'>): number {
  return ((value - scale.min) / (scale.max - scale.min || 1)) * 100;
}

export function linePath(values: readonly number[], scale: Pick<Scale, 'min' | 'max'>): string {
  if (values.length === 0) {
    return '';
  }
  const step = values.length > 1 ? 100 / (values.length - 1) : 0;
  return values.map((value, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(3)},${(100 - toPercent(value, scale)).toFixed(3)}`).join(' ');
}

export function areaPath(values: readonly number[], scale: Pick<Scale, 'min' | 'max'>): string {
  const line = linePath(values, scale);
  if (!line) {
    return '';
  }
  const base = (100 - toPercent(Math.max(scale.min, 0), scale)).toFixed(3);
  return `${line} L100,${base} L0,${base} Z`;
}

export function sampleIndexes(length: number, maxLabels: number): number[] {
  if (length <= maxLabels) {
    return Array.from({ length }, (_, i) => i);
  }
  const step = (length - 1) / (maxLabels - 1);
  return Array.from({ length: maxLabels }, (_, i) => Math.round(i * step));
}

export function heatLevel(input: { value: number, max: number, levels: number }): number {
  if (input.max <= 0 || input.value <= 0) {
    return 0;
  }
  return Math.min(input.levels - 1, Math.max(1, Math.ceil((input.value / input.max) * (input.levels - 1))));
}
