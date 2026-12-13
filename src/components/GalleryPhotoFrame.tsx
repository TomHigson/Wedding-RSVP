import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { buildGoldFramePaths } from '../utils/galleryFrameGeometry';
import type { BentoTileLayout } from '../utils/galleryManifest';

interface GalleryPhotoFrameProps {
  variant: BentoTileLayout['desktopVariant'];
  hasCaption: boolean;
  priority: string;
  accessibleLabel: string;
  onClick: () => void;
  children: ReactNode;
}

/**
 * Interactive photo tile wrapped in a consistent concave-notched double-line
 * brushed-gold heirloom frame. Uses live pixel-space SVG paths via ResizeObserver
 * so corners and hairline spacing stay even across every mobile and desktop tile.
 */
export function GalleryPhotoFrame({
  variant,
  hasCaption,
  priority,
  accessibleLabel,
  onClick,
  children,
}: GalleryPhotoFrameProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null
  );
  const gradientId = useId().replace(/:/g, '');

  useLayoutEffect(() => {
    const el = buttonRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const nextW = Math.round(rect.width);
      const nextH = Math.round(rect.height);
      if (nextW > 0 && nextH > 0) {
        setSize((prev) =>
          prev && prev.width === nextW && prev.height === nextH
            ? prev
            : { width: nextW, height: nextH }
        );
      }
    };

    measure();

    if (typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const geometry = useMemo(() => {
    if (!size) return null;
    return buildGoldFramePaths(size.width, size.height, variant);
  }, [size, variant]);

  return (
    <button
      ref={buttonRef}
      type="button"
      data-testid="gallery-photo-tile"
      data-has-caption={hasCaption ? 'true' : 'false'}
      data-priority={priority}
      data-tile-variant={variant}
      onClick={onClick}
      aria-label={accessibleLabel}
      className="group relative z-10 block w-full h-full text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-[#7A571A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6F0] drop-shadow-[0_3px_10px_rgba(122,87,26,0.10)] hover:drop-shadow-[0_7px_18px_rgba(122,87,26,0.18)] hover:-translate-y-[2px] transition-[filter,transform] duration-300 ease-out"
    >
      {/* Subtle warm cotton-paper mat behind the double gold hairline */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-[#FAF6EE] ${geometry ? '' : 'rounded-[6px]'}`}
        style={geometry ? { clipPath: geometry.outerClipPath } : undefined}
      />

      {/* Photograph & optional caption scrim clipped cleanly inside the inner gold line */}
      <div
        className={`relative w-full h-full overflow-hidden bg-[#E7DCC7] ${
          geometry ? '' : 'rounded-[6px]'
        }`}
        style={geometry ? { clipPath: geometry.innerClipPath } : undefined}
      >
        {children}
      </div>

      {/* Pixel-accurate double brushed-gold hairline frame */}
      {geometry && size && (
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${size.width} ${size.height}`}
          width={size.width}
          height={size.height}
          fill="none"
          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
        >
          <defs>
            <linearGradient
              id={`gold-outer-${gradientId}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#B88E3D" />
              <stop offset="28%" stopColor="#E5C87E" />
              <stop offset="56%" stopColor="#C49A45" />
              <stop offset="82%" stopColor="#9E762A" />
              <stop offset="100%" stopColor="#DFBF74" />
            </linearGradient>
            <linearGradient
              id={`gold-inner-${gradientId}`}
              x1="100%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#CFA95B" />
              <stop offset="50%" stopColor="#E6CB84" />
              <stop offset="100%" stopColor="#B38938" />
            </linearGradient>
          </defs>

          <path
            d={geometry.outerPath}
            stroke={`url(#gold-outer-${gradientId})`}
            strokeWidth={1.35}
            vectorEffect="non-scaling-stroke"
            className="opacity-88 group-hover:opacity-100 transition-opacity duration-300"
          />
          <path
            d={geometry.innerPath}
            stroke={`url(#gold-inner-${gradientId})`}
            strokeWidth={0.95}
            vectorEffect="non-scaling-stroke"
            className="opacity-72 group-hover:opacity-95 transition-opacity duration-300"
          />
        </svg>
      )}
    </button>
  );
}
