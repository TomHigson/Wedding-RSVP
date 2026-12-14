import ctaSweepImg from '../assets/flourishes/cta-sweep.webp';
import secondsHaloImg from '../assets/flourishes/seconds-halo.webp';
import ceremonyRibbonImg from '../assets/flourishes/ceremony-ribbon.webp';
import portraitBloomImg from '../assets/flourishes/portrait-bloom.webp';
import marginSprayImg from '../assets/flourishes/margin-spray.webp';
import ringsSplatImg from '../assets/flourishes/rings-splat.webp';
import gallerySplodgeImg from '../assets/flourishes/gallery-splodge.webp';
import titleWashWideImg from '../assets/flourishes/title-wash-wide.webp';
import titleWashMobileImg from '../assets/flourishes/title-wash-mobile.webp';
import {
  getWatercolourFlourishMeta,
  type WatercolourFlourishVariant,
} from '../utils/watercolourFlourishes';

const FLOURISH_SOURCES: Record<WatercolourFlourishVariant, string> = {
  'cta-sweep': ctaSweepImg,
  'seconds-halo': secondsHaloImg,
  'ceremony-ribbon': ceremonyRibbonImg,
  'portrait-bloom': portraitBloomImg,
  'margin-spray': marginSprayImg,
  'rings-splat': ringsSplatImg,
  'gallery-splodge': gallerySplodgeImg,
  'title-wash-wide': titleWashWideImg,
  'title-wash-mobile': titleWashMobileImg,
};

interface WatercolourFlourishProps {
  variant: WatercolourFlourishVariant;
  className?: string;
  loading?: 'eager' | 'lazy';
  testId?: string;
}

/**
 * Purely decorative translucent watercolour wash flourish anchored behind
 * key focal moments (primary CTA buttons, countdown seconds, marriage ceremony
 * row, twin portraits, and quiet editorial whitespace).
 */
export function WatercolourFlourish({
  variant,
  className = '',
  loading = 'lazy',
  testId,
}: WatercolourFlourishProps) {
  const meta = getWatercolourFlourishMeta(variant);

  return (
    <img
      src={FLOURISH_SOURCES[variant]}
      alt=""
      aria-hidden="true"
      width={meta.width}
      height={meta.height}
      loading={loading}
      decoding="async"
      draggable={false}
      data-testid={testId ?? `watercolour-flourish-${variant}`}
      className={`pointer-events-none select-none watercolour-flourish-blend ${className}`}
    />
  );
}
