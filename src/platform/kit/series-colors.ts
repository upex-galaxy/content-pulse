import type { PlatformId } from '../platforms';

export type SeriesColor = PlatformId | 'current' | 'previous';

export const SERIES_STROKE: Record<SeriesColor, string> = {
  youtube: 'stroke-platform-youtube',
  instagram: 'stroke-platform-instagram',
  facebook: 'stroke-platform-facebook',
  tiktok: 'stroke-platform-tiktok',
  linkedin: 'stroke-platform-linkedin',
  current: 'stroke-primary',
  previous: 'stroke-tertiary',
};

export const SERIES_FILL: Record<SeriesColor, string> = {
  youtube: 'fill-platform-youtube',
  instagram: 'fill-platform-instagram',
  facebook: 'fill-platform-facebook',
  tiktok: 'fill-platform-tiktok',
  linkedin: 'fill-platform-linkedin',
  current: 'fill-primary',
  previous: 'fill-tertiary',
};

export const SERIES_BG: Record<SeriesColor, string> = {
  youtube: 'bg-platform-youtube',
  instagram: 'bg-platform-instagram',
  facebook: 'bg-platform-facebook',
  tiktok: 'bg-platform-tiktok',
  linkedin: 'bg-platform-linkedin',
  current: 'bg-primary',
  previous: 'bg-tertiary',
};

export const SERIES_TEXT: Record<SeriesColor, string> = {
  youtube: 'text-platform-youtube',
  instagram: 'text-platform-instagram',
  facebook: 'text-platform-facebook',
  tiktok: 'text-platform-tiktok',
  linkedin: 'text-platform-linkedin',
  current: 'text-primary',
  previous: 'text-tertiary',
};
