import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { getCopy } from '../data/translations';
import { WEDDING_CONFIG, type LanguageCode } from '../data/weddingData';
import {
  formatGalleryTimelineDate,
  getGalleryPhotoCaption,
  getGalleryPhotoObjectPosition,
  isPortraitPhoto,
  planGalleryBentoGrid,
  type GalleryCategoryGroup,
  type GalleryManifestItem,
  type PlannedBentoTile,
} from '../utils/galleryManifest';
import { GalleryPhotoFrame } from './GalleryPhotoFrame';

interface GalleryChapterGridProps {
  group: GalleryCategoryGroup;
  plannedTiles?: readonly PlannedBentoTile[];
  groupIndex: number;
  language: LanguageCode;
  failedImages: Record<string, boolean>;
  onMarkFailed: (id: string) => void;
  onSelectPhoto: (photo: GalleryManifestItem) => void;
}

const TILE_EASE = [0.16, 1, 0.3, 1] as const;

export function GalleryChapterGrid({
  group,
  plannedTiles,
  groupIndex,
  language,
  failedImages,
  onMarkFailed,
  onSelectPhoto,
}: GalleryChapterGridProps) {
  const chapterRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const copy = getCopy(language);

  // Subtle GPU-only vertical parallax drift for hero tiles as guests scroll past each chapter
  const { scrollYProgress } = useScroll({
    target: chapterRef,
    offset: ['start end', 'end start'],
  });
  const heroParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-10, 10]
  );

  const tiles =
    plannedTiles ?? planGalleryBentoGrid(group.photos, groupIndex);
  const count = tiles.length;

  return (
    <section
      ref={chapterRef}
      id={`gallery-${group.category.id}`}
      data-testid={`gallery-group-${group.category.id}`}
      aria-labelledby={`gallery-heading-${group.category.id}`}
      className="scroll-mt-32 lg:scroll-mt-36"
    >
      {/* Editorial Gallery Header */}
      <div className="mb-5 sm:mb-6">
        <h3
          id={`gallery-heading-${group.category.id}`}
          className="font-serif text-[1.7rem] sm:text-[2.05rem] lg:text-[2.25rem] leading-[1.15] text-[#2B211B]"
        >
          {group.category.title[language]}
        </h3>

        <p className="mt-2.5 max-w-3xl text-[15px] sm:text-[15.5px] leading-[1.68] text-[#4A3B30]">
          {group.category.intro[language]}
        </p>

        <div
          aria-hidden="true"
          className="mt-4 h-px w-full bg-gradient-to-r from-[#CFA95B]/75 via-[#CFA95B]/35 to-transparent"
        />
      </div>

      {/* Responsive Editorial Bento Mosaic */}
      {count === 0 ? (
        <p
          className={`py-8 text-center font-serif ${
            language === 'yue' ? 'not-italic' : 'italic'
          } text-[16px] text-[#6B5847]`}
        >
          {copy.gallery.emptyGallery}
        </p>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 grid-flow-dense gap-3 sm:gap-4 lg:gap-4.5 lg:auto-rows-[216px] xl:auto-rows-[236px]">
          {tiles.map(({ photo, layout }, indexInGroup) => {
            const dateLabel = formatGalleryTimelineDate(photo.date, language);
            const displayCaption = getGalleryPhotoCaption(photo, language);
            const portrait = isPortraitPhoto(photo);
            const objectPosition = getGalleryPhotoObjectPosition(photo);
            const isHero = layout.desktopVariant === 'hero';
            const isWide = layout.desktopVariant === 'wide';
            const isTall = layout.desktopVariant === 'tall';

            const spanClasses = [
              layout.mobileFullWidth
                ? portrait
                  ? 'col-span-2 aspect-[4/4.2]'
                  : 'col-span-2 aspect-[16/10]'
                : 'col-span-1 aspect-square',
              isHero
                ? 'lg:col-span-2 lg:row-span-2 lg:aspect-auto'
                : isWide
                ? 'lg:col-span-2 lg:row-span-1 lg:aspect-auto'
                : isTall
                ? 'lg:col-span-1 lg:row-span-2 lg:aspect-auto'
                : 'lg:col-span-1 lg:row-span-1 lg:aspect-auto',
            ].join(' ');

            const accessibleLabel = [
              `${copy.gallery.viewPhotoAria} ${indexInGroup + 1}`,
              group.category.title[language],
              dateLabel,
              displayCaption,
            ]
              .filter(Boolean)
              .join(' — ');

            return (
              <motion.div
                key={photo.id}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.99 }
                }
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.01 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.28,
                  delay: prefersReducedMotion
                    ? 0
                    : Math.min(indexInGroup * 0.024, 0.14),
                  ease: TILE_EASE,
                }}
                className={spanClasses}
              >
                <GalleryPhotoFrame
                  variant={layout.desktopVariant}
                  hasCaption={Boolean(displayCaption)}
                  priority={photo.priority}
                  accessibleLabel={accessibleLabel}
                  onClick={() => onSelectPhoto(photo)}
                >
                  {failedImages[photo.id] ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#EFE6D4] to-[#E2D4BA] text-center">
                      <span className="font-serif italic text-xl text-[#8C6723]">
                        {WEDDING_CONFIG.couple.monogram}
                      </span>
                      <span className="mt-1 text-xs text-[#6B5847]">
                        {group.category.title[language]}
                      </span>
                    </div>
                  ) : isHero ? (
                    <motion.img
                      src={photo.thumb}
                      alt={displayCaption ?? photo.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      onError={() => onMarkFailed(photo.id)}
                      style={{ y: heroParallaxY, objectPosition }}
                      className="w-full h-full object-cover scale-[1.06] group-hover:scale-[1.1] transition-transform duration-500 ease-out will-change-transform"
                    />
                  ) : (
                    <img
                      src={photo.thumb}
                      alt={displayCaption ?? photo.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      onError={() => onMarkFailed(photo.id)}
                      style={{ objectPosition }}
                      className="w-full h-full object-cover group-hover:scale-[1.045] transition-transform duration-500 ease-out will-change-transform"
                    />
                  )}

                  {/* Measured dark editorial scrim rendered strictly on captioned photos */}
                  {displayCaption && (
                    <div
                      data-testid="gallery-tile-caption"
                      className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1B120D]/86 via-[#1B120D]/46 to-transparent pt-8 pb-3 px-4 sm:pt-10 sm:pb-3.5 sm:px-5 transition-opacity duration-200"
                    >
                      <p
                        className={`font-serif ${
                          language === 'yue' ? 'not-italic' : 'italic'
                        } text-[13.5px] sm:text-[15px] leading-snug text-[#FAF6EC] line-clamp-2 drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]`}
                      >
                        {displayCaption}
                      </p>
                    </div>
                  )}
                </GalleryPhotoFrame>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
