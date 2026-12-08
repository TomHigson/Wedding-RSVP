import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getCopy } from '../data/translations';
import {
  WEDDING_CONFIG,
  type GalleryPhoto,
  type LanguageCode,
} from '../data/weddingData';
import { BotanicalDivider } from './BotanicalParallax';

interface StoryAndGalleryProps {
  language: LanguageCode;
}

export function StoryAndGallery({ language }: StoryAndGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    isDown: false,
    hasDragged: false,
    captured: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
  });
  const suppressClickRef = useRef(false);

  const copy = getCopy(language);
  const photos = WEDDING_CONFIG.gallery;
  const activePhoto: GalleryPhoto | null =
    activeIndex !== null ? photos[activeIndex] ?? null : null;

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [updateScrollButtons]);

  const scrollCarousel = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const handleTrackPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    // Let touch devices use native inertial swipe scrolling
    if (event.pointerType === 'touch' || event.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;

    dragStateRef.current = {
      isDown: true,
      hasDragged: false,
      captured: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: el.scrollLeft,
    };
    suppressClickRef.current = false;
  };

  const handleTrackPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.isDown || event.pointerId !== state.pointerId) return;
    const el = trackRef.current;
    if (!el) return;

    const dx = event.clientX - state.startX;
    if (!state.hasDragged && Math.abs(dx) > 6) {
      state.hasDragged = true;
      setIsDragging(true);
      if (!state.captured) {
        try {
          el.setPointerCapture(event.pointerId);
          state.captured = true;
        } catch {
          // Ignore if capture is unsupported in synthetic environments
        }
      }
    }

    if (state.hasDragged) {
      el.scrollLeft = state.startScrollLeft - dx;
      updateScrollButtons();
    }
  };

  const endTrackDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.isDown || event.pointerId !== state.pointerId) return;
    const el = trackRef.current;

    if (state.captured && el) {
      try {
        el.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore if already released
      }
    }

    if (state.hasDragged) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }

    state.isDown = false;
    state.hasDragged = false;
    state.captured = false;
    setIsDragging(false);
    updateScrollButtons();
  };

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveIndex(null);
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, photos.length]);

  const markFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <>
      {/* Side-Scrolling Photo Carousel */}
      <section
        id="gallery"
        className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
      >
        <BotanicalDivider />

        <div className="mt-10 flex items-end justify-between gap-4 pb-6 border-b border-[#D6C29C]">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.16] text-[#2B211B]">
              {copy.gallery.heading}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollCarousel('prev')}
              disabled={!canScrollPrev}
              aria-label={copy.gallery.scrollPrevAria}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#CEB689] bg-[#FBF7EE] text-[#2B211B] hover:border-[#B58E43] hover:text-[#7E2326] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('next')}
              disabled={!canScrollNext}
              aria-label={copy.gallery.scrollNextAria}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#CEB689] bg-[#FBF7EE] text-[#2B211B] hover:border-[#B58E43] hover:text-[#7E2326] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Horizontal Carousel Track (supports drag-to-swipe and touch swipe) */}
        <div
          ref={trackRef}
          onScroll={updateScrollButtons}
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={endTrackDrag}
          onPointerCancel={endTrackDrag}
          data-testid="gallery-carousel"
          className={`mt-8 flex gap-4 sm:gap-6 overflow-x-auto pb-2 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isDragging
              ? 'cursor-grabbing snap-none scroll-auto'
              : 'cursor-grab snap-x snap-mandatory scroll-smooth'
          }`}
        >
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              className="w-[82vw] sm:w-[400px] lg:w-[440px] shrink-0 snap-start"
            >
              <button
                type="button"
                onClick={() => {
                  if (suppressClickRef.current) return;
                  setActiveIndex(index);
                }}
                aria-label={`${copy.gallery.viewPhotoAria} ${index + 1}`}
                className={`group relative block w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#E7DCC7] border border-[#CEB689] focus-visible:ring-2 focus-visible:ring-[#B58E43] ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                {failedImages[photo.id] ? (
                  <div className="w-full h-full flex items-center justify-center p-6 bg-gradient-to-br from-[#EFE6D4] to-[#E2D4BA]">
                    <span className="font-serif italic text-xl text-[#8C6723]">
                      {WEDDING_CONFIG.couple.monogram}
                    </span>
                  </div>
                ) : (
                  <img
                    src={photo.src}
                    alt={photo.alt[language]}
                    loading="lazy"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(photo.id)}
                    className="w-full h-full object-cover object-center pointer-events-none transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                )}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Accessible Fullscreen Lightbox (caption-free) */}
      {activePhoto !== null && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${copy.gallery.viewPhotoAria} ${activeIndex + 1}`}
          className="fixed inset-0 z-50 bg-[#1C1410]/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-[#FAF6EC]/85 text-xs mb-3">
              <span className="tabular-nums text-[#E5C98E]">
                {activeIndex + 1} / {photos.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label={copy.gallery.closeLightboxAria}
                className="inline-flex items-center justify-center w-10 h-10 rounded-md text-[#FAF6EC] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full flex items-center justify-center">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (activeIndex - 1 + photos.length) % photos.length
                  )
                }
                aria-label={copy.gallery.prevPhotoAria}
                className="absolute left-2 sm:-left-14 z-10 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#1C1410]/75 border border-[#C6A052]/35 text-[#FAF6EC] hover:bg-[#1C1410] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <img
                src={activePhoto.src}
                alt={activePhoto.alt[language]}
                referrerPolicy="no-referrer"
                className="max-h-[80vh] w-auto max-w-full rounded-lg object-contain shadow-2xl border border-[#C6A052]/25"
              />

              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex + 1) % photos.length)
                }
                aria-label={copy.gallery.nextPhotoAria}
                className="absolute right-2 sm:-right-14 z-10 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#1C1410]/75 border border-[#C6A052]/35 text-[#FAF6EC] hover:bg-[#1C1410] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
