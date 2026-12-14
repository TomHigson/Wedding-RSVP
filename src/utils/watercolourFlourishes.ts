export type WatercolourFlourishVariant =
  | 'cta-sweep'
  | 'seconds-halo'
  | 'ceremony-ribbon'
  | 'portrait-bloom'
  | 'margin-spray'
  | 'rings-splat'
  | 'gallery-splodge'
  | 'title-wash-wide'
  | 'title-wash-mobile';

export interface WatercolourFlourishMeta {
  id: WatercolourFlourishVariant;
  filename: string;
  width: number;
  height: number;
}

export const WATERCOLOUR_FLOURISHES: Readonly<
  Record<WatercolourFlourishVariant, WatercolourFlourishMeta>
> = {
  'cta-sweep': {
    id: 'cta-sweep',
    filename: 'cta-sweep.webp',
    width: 920,
    height: 313,
  },
  'seconds-halo': {
    id: 'seconds-halo',
    filename: 'seconds-halo.webp',
    width: 645,
    height: 680,
  },
  'ceremony-ribbon': {
    id: 'ceremony-ribbon',
    filename: 'ceremony-ribbon.webp',
    width: 1120,
    height: 454,
  },
  'portrait-bloom': {
    id: 'portrait-bloom',
    filename: 'portrait-bloom.webp',
    width: 900,
    height: 645,
  },
  'margin-spray': {
    id: 'margin-spray',
    filename: 'margin-spray.webp',
    width: 327,
    height: 839,
  },
  'rings-splat': {
    id: 'rings-splat',
    filename: 'rings-splat.webp',
    width: 680,
    height: 652,
  },
  'gallery-splodge': {
    id: 'gallery-splodge',
    filename: 'gallery-splodge.webp',
    width: 880,
    height: 670,
  },
  'title-wash-wide': {
    id: 'title-wash-wide',
    filename: 'title-wash-wide.webp',
    width: 980,
    height: 430,
  },
  'title-wash-mobile': {
    id: 'title-wash-mobile',
    filename: 'title-wash-mobile.webp',
    width: 780,
    height: 613,
  },
};

export const WATERCOLOUR_FLOURISH_LIST: readonly WatercolourFlourishMeta[] =
  Object.values(WATERCOLOUR_FLOURISHES);

export function getWatercolourFlourishMeta(
  variant: WatercolourFlourishVariant
): WatercolourFlourishMeta {
  return WATERCOLOUR_FLOURISHES[variant];
}
