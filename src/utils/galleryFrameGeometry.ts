import type { BentoTileLayout } from './galleryManifest';

export interface GoldFrameGeometry {
  outerPath: string;
  innerPath: string;
  outerClipPath: string;
  innerClipPath: string;
}

function fmt(n: number): string {
  return Number(n.toFixed(2)).toString();
}

/**
 * Generates exact pixel-space SVG stroke and clip paths for the concave-notched
 * double-line brushed-gold heirloom frame. Uses a mathematically exact Euclidean
 * parallel inner curve (`r_inner = r_outer + gap`) so corners and hairline spacing
 * stay crisp across desktop, mobile, hero, wide, and standard bento proportions.
 */
export function buildGoldFramePaths(
  width: number,
  height: number,
  variant: BentoTileLayout['desktopVariant']
): GoldFrameGeometry {
  const safeW = Math.max(40, width);
  const safeH = Math.max(40, height);
  const isCompact = Math.min(safeW, safeH) < 190;
  const o = 1;
  const gap = isCompact ? 3.5 : 4.5;
  const targetNotch =
    variant === 'hero' && !isCompact ? 16 : isCompact ? 10.5 : 13;
  const maxNotch = Math.max(4, Math.min(safeW, safeH) * 0.22 - gap);
  const rOut = Math.max(5, Math.min(targetNotch, maxNotch));

  const x0 = o;
  const y0 = o;
  const x1 = safeW - o;
  const y1 = safeH - o;

  const outerPath = [
    `M ${fmt(x0 + rOut)} ${fmt(y0)}`,
    `L ${fmt(x1 - rOut)} ${fmt(y0)}`,
    `A ${fmt(rOut)} ${fmt(rOut)} 0 0 0 ${fmt(x1)} ${fmt(y0 + rOut)}`,
    `L ${fmt(x1)} ${fmt(y1 - rOut)}`,
    `A ${fmt(rOut)} ${fmt(rOut)} 0 0 0 ${fmt(x1 - rOut)} ${fmt(y1)}`,
    `L ${fmt(x0 + rOut)} ${fmt(y1)}`,
    `A ${fmt(rOut)} ${fmt(rOut)} 0 0 0 ${fmt(x0)} ${fmt(y1 - rOut)}`,
    `L ${fmt(x0)} ${fmt(y0 + rOut)}`,
    `A ${fmt(rOut)} ${fmt(rOut)} 0 0 0 ${fmt(x0 + rOut)} ${fmt(y0)}`,
    'Z',
  ].join(' ');

  const rIn = rOut + gap;
  const dx = Math.sqrt(Math.max(1, rIn * rIn - gap * gap));
  const ix0 = o + gap;
  const iy0 = o + gap;
  const ix1 = safeW - o - gap;
  const iy1 = safeH - o - gap;

  const innerPath = [
    `M ${fmt(o + dx)} ${fmt(iy0)}`,
    `L ${fmt(safeW - o - dx)} ${fmt(iy0)}`,
    `A ${fmt(rIn)} ${fmt(rIn)} 0 0 0 ${fmt(ix1)} ${fmt(o + dx)}`,
    `L ${fmt(ix1)} ${fmt(safeH - o - dx)}`,
    `A ${fmt(rIn)} ${fmt(rIn)} 0 0 0 ${fmt(safeW - o - dx)} ${fmt(iy1)}`,
    `L ${fmt(o + dx)} ${fmt(iy1)}`,
    `A ${fmt(rIn)} ${fmt(rIn)} 0 0 0 ${fmt(ix0)} ${fmt(safeH - o - dx)}`,
    `L ${fmt(ix0)} ${fmt(o + dx)}`,
    `A ${fmt(rIn)} ${fmt(rIn)} 0 0 0 ${fmt(o + dx)} ${fmt(iy0)}`,
    'Z',
  ].join(' ');

  return {
    outerPath,
    innerPath,
    outerClipPath: `path('${outerPath}')`,
    innerClipPath: `path('${innerPath}')`,
  };
}
