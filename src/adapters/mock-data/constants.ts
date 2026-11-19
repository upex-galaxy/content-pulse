import { addDays } from '@platform/dates';

export const SEED = 20261119;

export const REFERENCE_DATE = '2026-10-31';

export const DATASET_DAYS = 365;

export const PLANNING_DAYS = 30;

export const CURVE_DAYS = 30;

export const DATASET_WINDOW = {
  start: addDays(REFERENCE_DATE, -(DATASET_DAYS - 1)),
  end: REFERENCE_DATE,
} as const;

export const PLANNING_WINDOW = {
  start: addDays(REFERENCE_DATE, 1),
  end: addDays(REFERENCE_DATE, PLANNING_DAYS),
} as const;
