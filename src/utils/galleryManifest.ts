import type { LanguageCode } from '../data/weddingData';

export interface RawGalleryManifestEntry {
  src?: unknown;
  thumb?: unknown;
  date?: unknown;
  alt?: unknown;
}

export interface GalleryManifestItem {
  id: string;
  src: string;
  thumb: string;
  date: string | null;
  alt: string;
}

export interface TimelineYearAnchor {
  year: number;
  firstIndex: number;
}

export interface MomentumStepResult {
  deltaPx: number;
  nextVelocity: number;
  isSettled: boolean;
}

function isSafeRootRelativePath(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.startsWith('/') && !trimmed.startsWith('//');
}

/**
 * Parses and validates raw JSON from /gallery/manifest.json while strictly
 * preserving the exact array order from the manifest file.
 */
export function parseGalleryManifest(raw: unknown): GalleryManifestItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const items: GalleryManifestItem[] = [];

  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i] as RawGalleryManifestEntry | null | undefined;
    if (!entry || typeof entry !== 'object') continue;
    if (!isSafeRootRelativePath(entry.src)) continue;

    const trimmedSrc = entry.src.trim();
    const trimmedThumb = isSafeRootRelativePath(entry.thumb)
      ? entry.thumb.trim()
      : trimmedSrc;

    const alt =
      typeof entry.alt === 'string' && entry.alt.trim().length > 0
        ? entry.alt.trim()
        : `Gallery photo ${items.length + 1}`;

    const rawDate =
      typeof entry.date === 'string' && entry.date.trim().length > 0
        ? entry.date.trim()
        : null;

    items.push({
      id: `${trimmedSrc}#${i}`,
      src: trimmedSrc,
      thumb: trimmedThumb,
      date: rawDate,
      alt,
    });
  }

  return items;
}

const ENGLISH_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const ENGLISH_SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

interface ParsedExifDateParts {
  year: number;
  month: number;
  day: number;
}

function parseExifDateParts(
  exifDate: string | null | undefined
): ParsedExifDateParts | null {
  if (!exifDate) return null;

  const match = /^(\d{4}):(\d{2}):(\d{2})/.exec(exifDate.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (
    year < 1900 ||
    year > 2100 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  return { year, month, day };
}

/**
 * Formats EXIF-style timestamp strings ("YYYY:MM:DD HH:mm:ss") into a month/year
 * label for the fullscreen lightbox. Returns null for missing or sentinel values.
 */
export function formatGalleryDate(
  exifDate: string | null | undefined,
  language: LanguageCode
): string | null {
  const parts = parseExifDateParts(exifDate);
  if (!parts) return null;

  if (language === 'yue') {
    return `${parts.year}年${parts.month}月${parts.day}日`;
  }

  return `${parts.day} ${ENGLISH_MONTHS[parts.month - 1]} ${parts.year}`;
}

/**
 * Formats EXIF-style timestamps into compact timeline node labels ("1 Jul 2022"
 * / "2022年7月1日").
 */
export function formatGalleryTimelineDate(
  exifDate: string | null | undefined,
  language: LanguageCode
): string | null {
  const parts = parseExifDateParts(exifDate);
  if (!parts) return null;

  if (language === 'yue') {
    return `${parts.year}年${parts.month}月${parts.day}日`;
  }

  return `${parts.day} ${ENGLISH_SHORT_MONTHS[parts.month - 1]} ${parts.year}`;
}

export function extractGalleryYear(
  exifDate: string | null | undefined
): number | null {
  return parseExifDateParts(exifDate)?.year ?? null;
}

/**
 * Computes ordered unique year anchors pointing to the first photo index for
 * each year in the gallery timeline.
 */
export function buildTimelineYearAnchors(
  items: readonly GalleryManifestItem[]
): TimelineYearAnchor[] {
  const seen = new Set<number>();
  const anchors: TimelineYearAnchor[] = [];

  for (let i = 0; i < items.length; i += 1) {
    const year = extractGalleryYear(items[i].date);
    if (year !== null && !seen.has(year)) {
      seen.add(year);
      anchors.push({ year, firstIndex: i });
    }
  }

  return anchors;
}

const MOMENTUM_FRICTION_PER_FRAME = 0.948;
const MOMENTUM_STOP_THRESHOLD = 0.008; // px/ms

/**
 * Advances a single animation frame of exponential-friction momentum flicking,
 * smoothly decelerating toward `targetVelocity` (default 0, or auto-scroll speed).
 */
export function stepMomentumFrame(
  velocityPxPerMs: number,
  dtMs: number,
  targetVelocity = 0
): MomentumStepResult {
  const clampedDt = Math.max(0, Math.min(dtMs, 50));
  const excess = velocityPxPerMs - targetVelocity;

  if (Math.abs(excess) < MOMENTUM_STOP_THRESHOLD || clampedDt === 0) {
    return {
      deltaPx: targetVelocity * clampedDt,
      nextVelocity: targetVelocity,
      isSettled: true,
    };
  }

  const deltaPx = velocityPxPerMs * clampedDt;
  const decay = Math.pow(MOMENTUM_FRICTION_PER_FRAME, clampedDt / 16.667);
  const nextExcess = excess * decay;
  const isSettled = Math.abs(nextExcess) < MOMENTUM_STOP_THRESHOLD;

  return {
    deltaPx,
    nextVelocity: isSettled ? targetVelocity : targetVelocity + nextExcess,
    isSettled,
  };
}
