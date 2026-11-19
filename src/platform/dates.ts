export type IsoDate = string;

export type WeekStart = 'monday' | 'sunday';

const DAY_MS = 86_400_000;
const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseIsoDate(value: string): number | null {
  const match = ISO_PATTERN.exec(value);
  if (!match) {
    return null;
  }
  const [, y, m, d] = match.map(Number);
  const ms = Date.UTC(y, m - 1, d);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return ms;
}

export function isIsoDate(value: unknown): value is IsoDate {
  return typeof value === 'string' && parseIsoDate(value) !== null;
}

export function toIsoDate(ms: number): IsoDate {
  return new Date(ms).toISOString().slice(0, 10);
}

function msOf(date: IsoDate): number {
  const ms = parseIsoDate(date);
  if (ms === null) {
    throw new Error(`Invalid ISO date: ${date}`);
  }
  return ms;
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return toIsoDate(msOf(date) + days * DAY_MS);
}

export function diffDays(from: IsoDate, to: IsoDate): number {
  return Math.round((msOf(to) - msOf(from)) / DAY_MS);
}

export function dayOfWeek(date: IsoDate): number {
  return new Date(msOf(date)).getUTCDay();
}

export function startOfWeek(date: IsoDate, weekStart: WeekStart): IsoDate {
  const offset = weekStart === 'monday' ? (dayOfWeek(date) + 6) % 7 : dayOfWeek(date);
  return addDays(date, -offset);
}

export function startOfMonth(date: IsoDate): IsoDate {
  return `${date.slice(0, 7)}-01`;
}

export function eachDay(from: IsoDate, to: IsoDate): IsoDate[] {
  const days: IsoDate[] = [];
  const count = diffDays(from, to);
  for (let i = 0; i <= count; i++) {
    days.push(addDays(from, i));
  }
  return days;
}

export function minDate(a: IsoDate, b: IsoDate): IsoDate {
  return a <= b ? a : b;
}

export function maxDate(a: IsoDate, b: IsoDate): IsoDate {
  return a >= b ? a : b;
}
