import {
  GALLERY_CATEGORIES,
  isGalleryCategoryId,
  type GalleryCategoryDefinition,
  type GalleryCategoryId,
} from '../data/galleryCategories';
import type { LanguageCode } from '../data/weddingData';

export type GalleryPhotoPriority = 'high' | 'medium' | 'normal';

export interface RawGalleryManifestEntry {
  src?: unknown;
  thumb?: unknown;
  date?: unknown;
  alt?: unknown;
  category?: unknown;
  caption?: unknown;
  captionYue?: unknown;
  priority?: unknown;
  featured?: unknown;
  width?: unknown;
  height?: unknown;
  focus?: unknown;
}

export interface GalleryManifestItem {
  id: string;
  src: string;
  thumb: string;
  date: string | null;
  alt: string;
  category: GalleryCategoryId;
  caption: string | null;
  captionYue: string | null;
  priority: GalleryPhotoPriority;
  width: number | null;
  height: number | null;
  focus: string | null;
}

export interface GalleryCategoryGroup {
  category: GalleryCategoryDefinition;
  photos: GalleryManifestItem[];
}

export interface BentoTileLayout {
  desktopVariant: 'hero' | 'wide' | 'tall' | 'standard';
  mobileFullWidth: boolean;
}

export interface PlannedBentoTile {
  photo: GalleryManifestItem;
  layout: BentoTileLayout;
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

function parseOptionalCaption(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function parseLocalizedCaptions(
  rawCaption: unknown,
  rawCaptionYue: unknown
): { caption: string | null; captionYue: string | null } {
  if (rawCaption && typeof rawCaption === 'object' && !Array.isArray(rawCaption)) {
    const record = rawCaption as { en?: unknown; yue?: unknown };
    return {
      caption: parseOptionalCaption(record.en),
      captionYue:
        parseOptionalCaption(record.yue) ?? parseOptionalCaption(rawCaptionYue),
    };
  }

  return {
    caption: parseOptionalCaption(rawCaption),
    captionYue: parseOptionalCaption(rawCaptionYue),
  };
}

/**
 * Resolves the display caption for a gallery photo in the active language,
 * falling back cleanly if only one language is present.
 */
export function getGalleryPhotoCaption(
  photo: Pick<GalleryManifestItem, 'caption' | 'captionYue'>,
  language: LanguageCode
): string | null {
  if (language === 'yue') {
    return photo.captionYue ?? photo.caption;
  }
  return photo.caption ?? photo.captionYue;
}

function parsePositiveDimension(raw: unknown): number | null {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) {
    return null;
  }
  return Math.round(raw);
}

const SAFE_FOCUS_PATTERN =
  /^(?:left|right|center|top|bottom|\d{1,3}(?:\.\d+)?%)(?:\s+(?:left|right|center|top|bottom|\d{1,3}(?:\.\d+)?%))?$/i;

function parseOptionalFocus(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || !SAFE_FOCUS_PATTERN.test(trimmed)) return null;
  return trimmed;
}

/**
 * Returns true when a photo's known dimensions indicate a vertical/portrait frame.
 */
export function isPortraitPhoto(
  photo: Pick<GalleryManifestItem, 'width' | 'height'>
): boolean {
  if (!photo.width || !photo.height) return false;
  return photo.width / photo.height < 0.92;
}

/**
 * Resolves a safe CSS object-position focal point for a gallery photo.
 */
export function getGalleryPhotoObjectPosition(
  photo: Pick<GalleryManifestItem, 'width' | 'height' | 'focus'>
): string {
  if (photo.focus) return photo.focus;
  return isPortraitPhoto(photo) ? '50% 38%' : '50% 48%';
}

/**
 * Normalizes optional manifest sizing priority hints so authors can mark
 * photos to be prioritised larger in the gallery view using:
 * - `"priority": "high"` (largest 2x2 hero on desktop, full-width on mobile)
 * - `"priority": "medium"` (larger 2x1 wide on desktop, full-width on mobile)
 * - `"priority": "normal"` or omitted (standard tile)
 * Also accepts friendly aliases (`true`, `1`, `"large"`, `"hero"`, `"featured"` -> `'high'`;
 * `2`, `"wide"` -> `'medium'`, or `"featured": true`).
 */
export function parseGalleryPriority(
  rawPriority: unknown,
  rawFeatured?: unknown
): GalleryPhotoPriority {
  if (typeof rawPriority === 'string') {
    const normalized = rawPriority.trim().toLowerCase();
    if (
      normalized === 'high' ||
      normalized === 'hero' ||
      normalized === 'large' ||
      normalized === 'featured'
    ) {
      return 'high';
    }
    if (normalized === 'medium' || normalized === 'wide') {
      return 'medium';
    }
    if (normalized === 'normal' || normalized === 'standard' || normalized === 'low') {
      return 'normal';
    }
  } else if (typeof rawPriority === 'boolean') {
    return rawPriority ? 'high' : 'normal';
  } else if (typeof rawPriority === 'number' && Number.isFinite(rawPriority)) {
    if (rawPriority === 1) return 'high';
    if (rawPriority === 2) return 'medium';
    if (rawPriority > 2) return 'medium';
    return 'normal';
  }

  if (rawFeatured === true) {
    return 'high';
  }

  return 'normal';
}

/**
 * Parses and validates raw JSON from /gallery/manifest.json while strictly
 * preserving the exact array order from the manifest file.
 * Supports optional `category` (with deterministic round-robin fallback across
 * the 6 chapters), optional `caption` (null when omitted or blank), and
 * optional `priority` (`"high" | "medium" | "normal"`).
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

    const category: GalleryCategoryId = isGalleryCategoryId(entry.category)
      ? entry.category
      : GALLERY_CATEGORIES[items.length % GALLERY_CATEGORIES.length].id;

    const { caption, captionYue } = parseLocalizedCaptions(
      entry.caption,
      entry.captionYue
    );
    const priority = parseGalleryPriority(entry.priority, entry.featured);
    const width = parsePositiveDimension(entry.width);
    const height = parsePositiveDimension(entry.height);
    const focus = parseOptionalFocus(entry.focus);

    items.push({
      id: `${trimmedSrc}#${i}`,
      src: trimmedSrc,
      thumb: trimmedThumb,
      date: rawDate,
      alt,
      category,
      caption,
      captionYue,
      priority,
      width,
      height,
      focus,
    });
  }

  return items;
}

/**
 * Groups parsed gallery items into the 6 ordered album chapters while
 * preserving the manifest order of photos within each chapter.
 */
export function groupPhotosByCategory(
  items: readonly GalleryManifestItem[]
): GalleryCategoryGroup[] {
  const buckets = new Map<GalleryCategoryId, GalleryManifestItem[]>();
  for (const category of GALLERY_CATEGORIES) {
    buckets.set(category.id, []);
  }

  for (const item of items) {
    const bucket = buckets.get(item.category);
    if (bucket) {
      bucket.push(item);
    }
  }

  return GALLERY_CATEGORIES.map((category) => ({
    category,
    photos: buckets.get(category.id) ?? [],
  }));
}

/**
 * Computes default responsive Bento magazine-spread tile spans for a photo
 * inside a chapter that has no explicit manifest priorities set.
 */
export function getBentoTileLayout(
  indexInGroup: number,
  totalInGroup: number,
  groupIndex: number
): BentoTileLayout {
  const isEvenGroup = groupIndex % 2 === 1;

  // Desktop 4-col editorial bento geometry:
  // - Odd chapters (0, 2, 4): photo 0 is a 2x2 hero on the left; if 8/12 photos,
  //   photo 3 spans 2x1 wide to complete the upper 8-cell block cleanly.
  // - Even chapters (1, 3, 5): photo 0 is a 2x1 wide lead on the left and photo 1
  //   is a 2x2 hero on the right (when >= 4 photos), giving visual spread variety.
  let desktopVariant: BentoTileLayout['desktopVariant'] = 'standard';

  if (totalInGroup >= 4) {
    if (totalInGroup % 4 === 0) {
      if (isEvenGroup) {
        if (indexInGroup === 0) {
          desktopVariant = 'wide';
        } else if (indexInGroup === 1) {
          desktopVariant = 'hero';
        }
      } else {
        if (indexInGroup === 0) {
          desktopVariant = 'hero';
        } else if (indexInGroup === 3) {
          desktopVariant = 'wide';
        }
      }
    } else if (totalInGroup % 4 === 1) {
      if (isEvenGroup) {
        if (indexInGroup === 2) {
          desktopVariant = 'hero';
        }
      } else if (indexInGroup === 0) {
        desktopVariant = 'hero';
      }
    } else if (totalInGroup % 4 === 2) {
      if (isEvenGroup) {
        if (indexInGroup === 0 || indexInGroup === totalInGroup - 1) {
          desktopVariant = 'wide';
        }
      } else if (indexInGroup === 0 || indexInGroup === 1) {
        desktopVariant = 'wide';
      }
    } else {
      // totalInGroup % 4 === 3 (e.g., 7 or 11 photos): 1 hero (4) + 2 wide (4) + remaining standard -> exact multiple of 4
      if (isEvenGroup) {
        if (indexInGroup === 0 || indexInGroup === 4) {
          desktopVariant = 'wide';
        } else if (indexInGroup === 1) {
          desktopVariant = 'hero';
        }
      } else {
        if (indexInGroup === 0) {
          desktopVariant = 'hero';
        } else if (indexInGroup === 1 || indexInGroup === totalInGroup - 1) {
          desktopVariant = 'wide';
        }
      }
    }
  } else if (totalInGroup === 3 && indexInGroup === 0) {
    desktopVariant = 'wide';
  }

  // Mobile 2-col compact mosaic:
  // - Lead photo always spans full width for a magazine opener.
  // - If total is even (>= 4), the final photo also spans full width so the
  //   middle photos pair up cleanly in 2-col rows with zero orphan gap.
  const mobileFullWidth =
    indexInGroup === 0 ||
    (totalInGroup >= 4 &&
      totalInGroup % 2 === 0 &&
      indexInGroup === totalInGroup - 1);

  return { desktopVariant, mobileFullWidth };
}

function getDesktopVariantCells(
  variant: BentoTileLayout['desktopVariant']
): number {
  if (variant === 'hero') return 4;
  if (variant === 'wide' || variant === 'tall') return 2;
  return 1;
}

/**
 * Simulates CSS Grid `grid-cols-4 grid-flow-dense` auto-placement and reports
 * whether any row contains an unfilled gap.
 */
export function hasDesktopGridHoles(
  variants: readonly BentoTileLayout['desktopVariant'][]
): boolean {
  if (variants.length === 0) return false;
  const grid: boolean[][] = [];

  const ensureRows = (count: number) => {
    while (grid.length < count) {
      grid.push([false, false, false, false]);
    }
  };

  for (const variant of variants) {
    const w = variant === 'hero' || variant === 'wide' ? 2 : 1;
    const h = variant === 'hero' || variant === 'tall' ? 2 : 1;

    let placed = false;
    for (let r = 0; !placed; r += 1) {
      ensureRows(r + h);
      for (let c = 0; c <= 4 - w; c += 1) {
        let fits = true;
        for (let dr = 0; dr < h && fits; dr += 1) {
          for (let dc = 0; dc < w && fits; dc += 1) {
            if (grid[r + dr][c + dc]) fits = false;
          }
        }
        if (fits) {
          for (let dr = 0; dr < h; dr += 1) {
            for (let dc = 0; dc < w; dc += 1) {
              grid[r + dr][c + dc] = true;
            }
          }
          placed = true;
          break;
        }
      }
    }
  }

  return grid.some((row) => row.some((cell) => !cell));
}

const VARIANT_SORT_RANK: Record<BentoTileLayout['desktopVariant'], number> = {
  hero: 0,
  tall: 1,
  wide: 2,
  standard: 3,
};

interface WorkingBentoEntry {
  photo: GalleryManifestItem;
  desktopVariant: BentoTileLayout['desktopVariant'];
  originalIndex: number;
}

function resolveHoleFreeDesktopOrder(
  entries: readonly WorkingBentoEntry[]
): WorkingBentoEntry[] {
  let ordered = [...entries];

  if (!hasDesktopGridHoles(ordered.map((e) => e.desktopVariant))) {
    return ordered;
  }

  // Minimally shift late 2-row tiles (hero or tall) earlier so rows fill cleanly
  const twoRowIds = ordered
    .filter((e) => e.desktopVariant === 'hero' || e.desktopVariant === 'tall')
    .map((e) => e.originalIndex)
    .reverse();

  for (const origIdx of twoRowIds) {
    if (!hasDesktopGridHoles(ordered.map((e) => e.desktopVariant))) break;

    const currentIdx = ordered.findIndex((e) => e.originalIndex === origIdx);
    if (currentIdx <= 0) continue;

    const item = ordered[currentIdx];
    const withoutItem = [
      ...ordered.slice(0, currentIdx),
      ...ordered.slice(currentIdx + 1),
    ];

    let resolved = false;
    for (let insertPos = currentIdx - 1; insertPos >= 0; insertPos -= 1) {
      const candidate = [
        ...withoutItem.slice(0, insertPos),
        item,
        ...withoutItem.slice(insertPos),
      ];
      if (!hasDesktopGridHoles(candidate.map((e) => e.desktopVariant))) {
        ordered = candidate;
        resolved = true;
        break;
      }
    }

    if (!resolved) {
      const earlierIdx = Math.max(0, currentIdx - 2);
      ordered = [
        ...withoutItem.slice(0, earlierIdx),
        item,
        ...withoutItem.slice(earlierIdx),
      ];
    }
  }

  if (hasDesktopGridHoles(ordered.map((e) => e.desktopVariant))) {
    ordered = [...entries].sort(
      (a, b) =>
        VARIANT_SORT_RANK[a.desktopVariant] -
          VARIANT_SORT_RANK[b.desktopVariant] ||
        a.originalIndex - b.originalIndex
    );
  }

  return ordered;
}

/**
 * Plans the ordered tiles and responsive spans for a single gallery chapter.
 * - Matches vertical/portrait photos to `tall` (1x2) slots instead of ultra-wide
 *   `wide` (2x1) strips so faces and vertical subjects are never badly cropped.
 * - If no photo in the chapter sets an explicit `priority`, starts from the
 *   default editorial bento pattern (`getBentoTileLayout`) and adapts any wide
 *   slot holding a portrait photo into a tall slot cleanly.
 * - If any photo sets `priority: "high"` or `"medium"`, prioritises those exact
 *   photos for the larger tiles, balances the grid to avoid trailing holes on
 *   both desktop and mobile, and preserves manifest order with minimal shifts.
 */
export function planGalleryBentoGrid(
  photos: readonly GalleryManifestItem[],
  groupIndex: number
): PlannedBentoTile[] {
  const count = photos.length;
  if (count === 0) return [];

  const hasExplicitPriority = photos.some((p) => p.priority !== 'normal');
  if (!hasExplicitPriority) {
    const defaultEntries: WorkingBentoEntry[] = photos.map((photo, index) => {
      const base = getBentoTileLayout(index, count, groupIndex);
      const desktopVariant =
        base.desktopVariant === 'wide' && isPortraitPhoto(photo)
          ? 'tall'
          : base.desktopVariant;
      return {
        photo,
        desktopVariant,
        originalIndex: index,
      };
    });

    const orderedDefault = resolveHoleFreeDesktopOrder(defaultEntries);

    // If adapting wide -> tall created an unavoidable parity hole, revert only those
    const finalDefault = hasDesktopGridHoles(
      orderedDefault.map((e) => e.desktopVariant)
    )
      ? photos.map((photo, index) => ({
          photo,
          desktopVariant: getBentoTileLayout(index, count, groupIndex)
            .desktopVariant,
          originalIndex: index,
        }))
      : orderedDefault;

    return finalDefault.map((entry, idx) => ({
      photo: entry.photo,
      layout: {
        desktopVariant: entry.desktopVariant,
        mobileFullWidth: getBentoTileLayout(idx, count, groupIndex)
          .mobileFullWidth,
      },
    }));
  }

  if (count === 1) {
    return [
      {
        photo: photos[0],
        layout: {
          desktopVariant:
            photos[0].priority === 'high'
              ? 'hero'
              : isPortraitPhoto(photos[0])
              ? 'tall'
              : 'wide',
          mobileFullWidth: true,
        },
      },
    ];
  }

  if (count === 2) {
    return photos.map((photo) => ({
      photo,
      layout: {
        desktopVariant: 'wide',
        mobileFullWidth: true,
      },
    }));
  }

  // Initial desktop variant assignment directly from manifest priority & orientation
  const entries: WorkingBentoEntry[] = photos.map((photo, originalIndex) => ({
    photo,
    desktopVariant:
      photo.priority === 'high'
        ? 'hero'
        : photo.priority === 'medium'
        ? isPortraitPhoto(photo)
          ? 'tall'
          : 'wide'
        : 'standard',
    originalIndex,
  }));

  // Balance total desktop cells to an exact multiple of 4 while keeping
  // prioritised photos strictly largest and avoiding portrait-in-wide crops.
  const currentCells = () =>
    entries.reduce(
      (sum, entry) => sum + getDesktopVariantCells(entry.desktopVariant),
      0
    );

  let remainder = (4 - (currentCells() % 4)) % 4;
  let guard = 0;

  while (remainder > 0 && guard < 16) {
    guard += 1;

    // 1. If we need >= 2 cells and have a medium-priority 2-cell tile, upgrade it to hero
    if (remainder >= 2) {
      const mediumTwoCell = entries.find(
        (entry) =>
          entry.photo.priority === 'medium' &&
          (entry.desktopVariant === 'wide' || entry.desktopVariant === 'tall')
      );
      if (mediumTwoCell) {
        mediumTwoCell.desktopVariant = 'hero';
        remainder = (4 - (currentCells() % 4)) % 4;
        continue;
      }
    }

    // 2. Promote a normal portrait standard tile to `tall` (1x2, +1 cell) first
    //    so vertical photos showcase naturally without letterbox cropping.
    let portraitStandard: WorkingBentoEntry | undefined;
    for (let i = entries.length - 1; i >= 0; i -= 1) {
      if (
        entries[i].photo.priority === 'normal' &&
        entries[i].desktopVariant === 'standard' &&
        isPortraitPhoto(entries[i].photo)
      ) {
        portraitStandard = entries[i];
        break;
      }
    }
    if (portraitStandard) {
      portraitStandard.desktopVariant = 'tall';
      remainder = (4 - (currentCells() % 4)) % 4;
      continue;
    }

    // 3. Otherwise promote a normal landscape/unknown standard tile to `wide` (2x1, +1 cell)
    let normalStandard: WorkingBentoEntry | undefined;
    for (let i = entries.length - 1; i >= 0; i -= 1) {
      if (
        entries[i].photo.priority === 'normal' &&
        entries[i].desktopVariant === 'standard'
      ) {
        normalStandard = entries[i];
        break;
      }
    }
    if (normalStandard) {
      normalStandard.desktopVariant = 'wide';
      remainder = (4 - (currentCells() % 4)) % 4;
      continue;
    }

    // 4. Fallback when no standard tiles remain (all tiles are 2-cell/hero so remainder is 2)
    if (remainder >= 2) {
      const anyTwoCell = entries.find(
        (entry) =>
          entry.desktopVariant === 'wide' || entry.desktopVariant === 'tall'
      );
      if (anyTwoCell) {
        anyTwoCell.desktopVariant = 'hero';
        remainder = (4 - (currentCells() % 4)) % 4;
        continue;
      }
    }

    break;
  }

  let ordered = resolveHoleFreeDesktopOrder(entries);

  // If an odd number of 1x2 tall tiles causes a 1-row parity hole (e.g. 5-row grid),
  // swap one auto-promoted portrait tall tile with a normal landscape wide tile so
  // the grid packs 100% hole-free while still avoiding portrait-in-wide crops.
  if (hasDesktopGridHoles(ordered.map((e) => e.desktopVariant))) {
    const adjusted = entries.map((e) => ({ ...e }));
    let swapped = false;

    for (let i = adjusted.length - 1; i >= 0; i -= 1) {
      const candidateTall = adjusted[i];
      if (
        candidateTall.photo.priority === 'normal' &&
        candidateTall.desktopVariant === 'tall'
      ) {
        // Prefer transferring the 2-cell promotion to a normal landscape standard tile
        let landscapeTarget: WorkingBentoEntry | undefined;
        for (let j = adjusted.length - 1; j >= 0; j -= 1) {
          if (
            adjusted[j].photo.priority === 'normal' &&
            adjusted[j].desktopVariant === 'standard' &&
            !isPortraitPhoto(adjusted[j].photo)
          ) {
            landscapeTarget = adjusted[j];
            break;
          }
        }

        if (landscapeTarget) {
          candidateTall.desktopVariant = 'standard';
          landscapeTarget.desktopVariant = 'wide';
        } else {
          candidateTall.desktopVariant = 'wide';
        }

        const candidateOrdered = resolveHoleFreeDesktopOrder(adjusted);
        if (!hasDesktopGridHoles(candidateOrdered.map((e) => e.desktopVariant))) {
          ordered = candidateOrdered;
          swapped = true;
          break;
        }
      }
    }

    if (!swapped && hasDesktopGridHoles(ordered.map((e) => e.desktopVariant))) {
      // Last-resort fallback: convert remaining tall tiles to wide so dense 4-col packs hole-free
      const flat = entries.map((e) => ({
        ...e,
        desktopVariant:
          e.desktopVariant === 'tall' ? ('wide' as const) : e.desktopVariant,
      }));
      ordered = resolveHoleFreeDesktopOrder(flat);
    }
  }

  // Mobile 2-col dense grid:
  // Every explicitly prioritised photo (high or medium) renders full-width (col-span-2).
  // Ensure the remaining 1-col count is even so mobile never leaves an orphan half-row.
  const mobileFullWidthFlags = ordered.map(
    (entry) => entry.photo.priority !== 'normal'
  );
  const singleColIndices = mobileFullWidthFlags
    .map((isFull, idx) => (isFull ? -1 : idx))
    .filter((idx) => idx >= 0);

  if (singleColIndices.length % 2 === 1) {
    const pickIdx =
      singleColIndices[0] === 0
        ? 0
        : singleColIndices[singleColIndices.length - 1];
    mobileFullWidthFlags[pickIdx] = true;
  }

  return ordered.map((entry, idx) => ({
    photo: entry.photo,
    layout: {
      desktopVariant: entry.desktopVariant,
      mobileFullWidth: mobileFullWidthFlags[idx],
    },
  }));
}

/**
 * Interleaves photos evenly across all 6 chapters for the kinetic preview
 * ribbon so a quick glance samples moments from every chapter right away.
 */
export function pickMarqueePreviewPhotos(
  groups: readonly GalleryCategoryGroup[],
  maxCount = 18
): GalleryManifestItem[] {
  const result: GalleryManifestItem[] = [];
  if (groups.length === 0 || maxCount <= 0) return result;

  const maxDepth = Math.max(...groups.map((g) => g.photos.length), 0);

  for (let depth = 0; depth < maxDepth && result.length < maxCount; depth += 1) {
    for (const group of groups) {
      const photo = group.photos[depth];
      if (photo) {
        result.push(photo);
        if (result.length >= maxCount) break;
      }
    }
  }

  return result;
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
 * Formats EXIF-style timestamp strings ("YYYY:MM:DD HH:mm:ss") into a readable
 * full date for the lightbox. Returns null for missing or sentinel values.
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
 * Formats EXIF-style timestamps into compact date labels ("1 Jul 2022" / "2022年7月1日").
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
 * each year in the gallery.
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
 * smoothly decelerating toward `targetVelocity`.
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
