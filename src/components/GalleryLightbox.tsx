import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getGalleryCategoryById } from '../data/galleryCategories';
import { getCopy } from '../data/translations';
import type { LanguageCode } from '../data/weddingData';
import {
  formatGalleryDate,
  getGalleryPhotoCaption,
  type GalleryManifestItem,
} from '../utils/galleryManifest';

interface GalleryLightboxProps {
  photos: readonly GalleryManifestItem[];
  activeIndex: number | null;
  language: LanguageCode;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

const SWIPE_THRESHOLD_PX = 44;

export function GalleryLightbox({
  photos,
  activeIndex,
  language,
  onClose,
  onChangeIndex,
}: GalleryLightboxProps) {
  const prefersReducedMotion = useReducedMotion();
  const copy = getCopy(language);
  const [direction, setDirection] = useState(0);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const isOpen = activeIndex !== null && photos.length > 0;
  const activePhoto: GalleryManifestItem | null =
    isOpen && activeIndex !== null ? photos[activeIndex] ?? null : null;

  const goPrev = () => {
    if (activeIndex === null || photos.length < 2) return;
    setDirection(-1);
    onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
  };

  const goNext = () => {
    if (activeIndex === null || photos.length < 2) return;
    setDirection(1);
    onChangeIndex((activeIndex + 1) % photos.length);
  };

  // Keyboard navigation + Escape to close
  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        setDirection(1);
        onChangeIndex((activeIndex + 1) % photos.length);
      } else if (event.key === 'ArrowLeft') {
        setDirection(-1);
        onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeIndex, photos.length, onClose, onChangeIndex]);

  // Pre-warm immediate adjacent full-resolution images for instant next/prev switching
  useEffect(() => {
    if (!isOpen || activeIndex === null || photos.length < 2) return;
    const prevIdx = (activeIndex - 1 + photos.length) % photos.length;
    const nextIdx = (activeIndex + 1) % photos.length;
    [photos[prevIdx], photos[nextIdx]].forEach((adjacent) => {
      if (!adjacent) return;
      const preloader = new Image();
      preloader.src = adjacent.src;
    });
  }, [isOpen, activeIndex, photos]);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0];
    if (
      !touch ||
      touchStartXRef.current === null ||
      touchStartYRef.current === null
    ) {
      return;
    }

    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    // Trigger swipe only for clear horizontal gestures
    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const activeCategory = activePhoto
    ? getGalleryCategoryById(activePhoto.category)
    : null;
  const activeDate = activePhoto
    ? formatGalleryDate(activePhoto.date, language)
    : null;
  const activeCaption = activePhoto
    ? getGalleryPhotoCaption(activePhoto, language)
    : null;

  return (
    <AnimatePresence>
      {activePhoto !== null && activeIndex !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${copy.gallery.viewPhotoAria} ${activeIndex + 1}`}
          data-testid="gallery-lightbox"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-[#18110D]/94 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={onClose}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="relative max-w-4xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Clean Unboxed Metadata Header */}
            <div className="w-full flex items-center justify-between gap-3 text-[#FAF6EC]/90 text-[13.5px] sm:text-sm mb-3">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 min-w-0">
                <span className="tabular-nums font-medium text-[#E5C98E] whitespace-nowrap">
                  {activeIndex + 1} / {photos.length}
                </span>
                {activeCategory && (
                  <>
                    <span aria-hidden="true" className="text-[#E5C98E]/55">
                      ·
                    </span>
                    <span className="font-serif text-[16px] sm:text-[17px] text-[#FAF6EC] truncate">
                      {activeCategory.title[language]}
                    </span>
                  </>
                )}
                {activeDate && (
                  <>
                    <span aria-hidden="true" className="text-[#E5C98E]/55">
                      ·
                    </span>
                    <span className="text-[#E6D9C4] whitespace-nowrap">
                      {activeDate}
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={copy.gallery.closeLightboxAria}
                data-testid="lightbox-close"
                className="inline-flex items-center justify-center w-11 h-11 rounded-md text-[#FAF6EC] hover:bg-white/15 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-6 h-6" aria-hidden="true" />
              </button>
            </div>

            {/* Stage + Prev/Next Controls */}
            <div className="relative w-full flex items-center justify-center">
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={copy.gallery.prevPhotoAria}
                  data-testid="lightbox-prev"
                  className="absolute left-2 sm:-left-14 z-10 inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#18110D]/80 border border-[#C6A052]/50 text-[#FAF6EC] hover:bg-[#18110D] hover:border-[#E5C98E] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" aria-hidden="true" />
                </button>
              )}

              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={activePhoto.id}
                  src={activePhoto.src}
                  alt={activeCaption ?? activePhoto.alt}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, x: direction * 24, scale: 0.985 }
                  }
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? undefined
                      : { opacity: 0, x: direction * -24, scale: 0.985 }
                  }
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="max-h-[72vh] sm:max-h-[76vh] w-auto max-w-full rounded-lg object-contain shadow-2xl border border-[#C6A052]/30"
                />
              </AnimatePresence>

              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={copy.gallery.nextPhotoAria}
                  data-testid="lightbox-next"
                  className="absolute right-2 sm:-right-14 z-10 inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#18110D]/80 border border-[#C6A052]/50 text-[#FAF6EC] hover:bg-[#18110D] hover:border-[#E5C98E] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Optional Full Caption (cleanly omitted on uncaptioned photographs) */}
            {activeCaption && (
              <p
                data-testid="lightbox-caption"
                className={`mt-4 max-w-2xl text-center font-serif ${
                  language === 'yue' ? 'not-italic' : 'italic'
                } text-[17px] sm:text-[19px] leading-relaxed text-[#FAF6EC]`}
              >
                {activeCaption}
              </p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
