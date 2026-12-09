import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  getGalleryCategoryById,
  type GalleryCategoryId,
} from '../data/galleryCategories';
import { getCopy } from '../data/translations';
import { WEDDING_CONFIG, type LanguageCode } from '../data/weddingData';
import {
  groupPhotosByCategory,
  parseGalleryManifest,
  planGalleryBentoGrid,
  type GalleryManifestItem,
} from '../utils/galleryManifest';
import { BotanicalDivider } from './BotanicalParallax';
import { GalleryChapterGrid } from './GalleryChapterGrid';
import { GalleryLightbox } from './GalleryLightbox';

interface StoryAndGalleryProps {
  language: LanguageCode;
  compactViewport?: boolean;
}

let cachedGalleryPhotos: GalleryManifestItem[] | null = null;

export function StoryAndGallery({
  language,
  compactViewport = false,
}: StoryAndGalleryProps) {
  const [photos, setPhotos] = useState<GalleryManifestItem[]>(
    () => cachedGalleryPhotos ?? []
  );
  const [isLoadingManifest, setIsLoadingManifest] = useState(
    () => cachedGalleryPhotos === null
  );
  const [activeGalleryId, setActiveGalleryId] = useState<GalleryCategoryId>(
    GALLERY_CATEGORIES[0].id
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const navRef = useRef<HTMLElement | null>(null);
  const jumpLockUntilRef = useRef(0);
  const prefersReducedMotion = useReducedMotion();
  const copy = getCopy(language);

  useEffect(() => {
    if (cachedGalleryPhotos !== null) {
      return;
    }

    const controller = new AbortController();

    async function loadManifest() {
      try {
        const response = await fetch(WEDDING_CONFIG.galleryManifestUrl, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Failed to load gallery manifest (${response.status})`);
        }
        const data: unknown = await response.json();
        if (!controller.signal.aborted) {
          const parsed = parseGalleryManifest(data);
          cachedGalleryPhotos = parsed;
          setPhotos(parsed);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error('Gallery manifest load error:', err);
          setPhotos([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingManifest(false);
        }
      }
    }

    loadManifest();
    return () => controller.abort();
  }, []);

  const galleryGroups = useMemo(() => groupPhotosByCategory(photos), [photos]);

  const plannedGalleryGroups = useMemo(
    () =>
      galleryGroups.map((group, groupIndex) => ({
        group,
        tiles: planGalleryBentoGrid(group.photos, groupIndex),
      })),
    [galleryGroups]
  );

  const orderedAllPhotos = useMemo(
    () =>
      plannedGalleryGroups.flatMap((entry) =>
        entry.tiles.map((tile) => tile.photo)
      ),
    [plannedGalleryGroups]
  );

  const activeCategory = useMemo(
    () => getGalleryCategoryById(activeGalleryId),
    [activeGalleryId]
  );

  // Close mobile gallery jump dropdown on Escape or outside tap
  useEffect(() => {
    if (!mobileNavOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileNavOpen(false);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (navRef.current && target && !navRef.current.contains(target)) {
        setMobileNavOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [mobileNavOpen]);

  // Scroll-spy: highlight whichever gallery section is currently leading the viewport
  useEffect(() => {
    if (photos.length === 0) return;

    let rafId = 0;

    const updateActiveFromScroll = () => {
      rafId = 0;
      if (performance.now() < jumpLockUntilRef.current) return;

      const offsetThreshold = window.innerWidth >= 1024 ? 220 : 190;
      let currentId: GalleryCategoryId = GALLERY_CATEGORIES[0].id;

      for (const category of GALLERY_CATEGORIES) {
        const el = document.getElementById(`gallery-${category.id}`);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offsetThreshold) {
          currentId = category.id;
        }
      }

      setActiveGalleryId((prev) => (prev === currentId ? prev : currentId));
    };

    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateActiveFromScroll);
    };

    updateActiveFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [photos.length]);

  const markFailed = useCallback((id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  const handleOpenPhoto = useCallback(
    (photo: GalleryManifestItem) => {
      const idx = orderedAllPhotos.findIndex((item) => item.id === photo.id);
      setLightboxIndex(idx >= 0 ? idx : 0);
    },
    [orderedAllPhotos]
  );

  const handleJumpToGallery = (categoryId: GalleryCategoryId) => {
    setMobileNavOpen(false);
    setActiveGalleryId(categoryId);
    jumpLockUntilRef.current = performance.now() + 850;
    const el = document.getElementById(`gallery-${categoryId}`);
    if (!el) return;
    const headerOffset = window.innerWidth >= 1024 ? 148 : 132;
    const targetTop = Math.max(
      0,
      el.getBoundingClientRect().top + window.scrollY - headerOffset
    );
    window.scrollTo({
      top: targetTop,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      <section
        id="gallery"
        className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-8 sm:pb-12"
      >
        <BotanicalDivider label={copy.gallery.divider} />

        {/* Editorial Page Header */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.85rem] leading-[1.12] text-[#2B211B]">
            {copy.gallery.heading}
          </h2>

          <p className="font-serif italic text-[15px] sm:text-[15.5px] text-[#7A571A]">
            {copy.gallery.tapHint}
          </p>
        </div>

        {/* Sticky Gallery Jump Navigation on BOTH Mobile & Desktop:
            - Mobile / Tablet (< lg): Compact 48px sticky bar directly beneath the top site header
              showing the current gallery + "Jump to gallery" toggle that opens a wrapped 2-col grid
              of all 6 galleries with zero horizontal scrolling.
            - Desktop (lg+): Single-row sticky jump bar docked cleanly beneath the top site header
              with live scroll-spy highlighting as guests scroll through all 6 galleries. */}
        <nav
          ref={navRef}
          aria-label={copy.gallery.galleryNavAria}
          data-testid="gallery-nav"
          className="mt-6 sm:mt-8 sticky top-16 lg:top-[72px] z-30 -mx-5 sm:-mx-8 lg:-mx-4"
        >
          {/* Mobile / Tablet Sticky Bar & Dropdown Grid (< lg, or simulated mobile frame) */}
          <div className={compactViewport ? 'relative' : 'lg:hidden relative'}>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-gallery-jump-menu"
              aria-label={
                mobileNavOpen
                  ? copy.gallery.closeGalleryNavAria
                  : `${copy.gallery.jumpToGalleryLabel} (${activeCategory.title[language]})`
              }
              data-testid="mobile-gallery-sticky-toggle"
              className="w-full min-h-[48px] flex items-center justify-between gap-3 px-5 sm:px-8 py-2.5 bg-[#FAF6F0]/95 backdrop-blur-md border-y border-[#D6C29C]/85 text-left cursor-pointer"
            >
              <span className="font-serif text-[18px] leading-tight font-medium text-[#7E2326] truncate">
                {activeCategory.title[language]}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#5A4A3D] whitespace-nowrap shrink-0">
                <span>{copy.gallery.jumpToGalleryLabel}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#A27727] transition-transform duration-200 ${
                    mobileNavOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </span>
            </button>

            <AnimatePresence>
              {mobileNavOpen && (
                <motion.div
                  id="mobile-gallery-jump-menu"
                  data-testid="mobile-gallery-jump-menu"
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: -6 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-0 right-0 top-full bg-[#FAF6F0]/98 backdrop-blur-md border-b border-[#CFA95B]/80 shadow-lg px-5 sm:px-8 py-3.5"
                >
                  <div
                    className={`grid grid-cols-2 ${
                      compactViewport ? '' : 'sm:grid-cols-3'
                    } gap-2`}
                  >
                    {galleryGroups.map((group) => {
                      const isCurrent = activeGalleryId === group.category.id;
                      return (
                        <button
                          key={group.category.id}
                          type="button"
                          onClick={() => handleJumpToGallery(group.category.id)}
                          aria-current={isCurrent ? 'location' : undefined}
                          data-testid={`mobile-gallery-jump-${group.category.id}`}
                          className={`min-h-[44px] px-3 py-2 text-[13.5px] sm:text-[14px] rounded-lg border transition-colors text-center whitespace-nowrap truncate cursor-pointer ${
                            isCurrent
                              ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326] font-semibold ring-1 ring-[#CFA95B]/60'
                              : 'bg-[#FCF8EE] text-[#3E3128] border-[#D6C29C] hover:border-[#B58E43] hover:text-[#7E2326] font-medium'
                          }`}
                        >
                          {group.category.title[language]}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Desktop Sticky Jump Bar (lg+) */}
          <div
            className={
              compactViewport
                ? 'hidden'
                : 'hidden lg:flex items-center justify-between gap-2 bg-[#FAF6F0]/94 backdrop-blur-md border-y border-[#D6C29C]/80 py-1.5 px-4'
            }
          >
            {galleryGroups.map((group) => {
              const isCurrent = activeGalleryId === group.category.id;
              return (
                <button
                  key={group.category.id}
                  type="button"
                  onClick={() => handleJumpToGallery(group.category.id)}
                  aria-current={isCurrent ? 'location' : undefined}
                  data-testid={`gallery-jump-${group.category.id}`}
                  className={`relative min-h-[44px] px-3 xl:px-4 py-2 text-[14.5px] whitespace-nowrap shrink-0 rounded-md transition-colors cursor-pointer ${
                    isCurrent
                      ? 'text-[#7E2326] font-semibold'
                      : 'text-[#4A3B30] font-medium hover:text-[#7E2326]'
                  }`}
                >
                  <span>{group.category.title[language]}</span>
                  {isCurrent && (
                    <motion.span
                      layoutId="gallery-nav-indicator"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 34,
                      }}
                      aria-hidden="true"
                      className="absolute inset-x-2.5 bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#7E2326] via-[#C49A3E] to-[#7E2326]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* All 6 Galleries Always Visible */}
        <div className="mt-7 sm:mt-10">
          {isLoadingManifest ? (
            <div className="space-y-12" aria-hidden="true">
              {[0, 1].map((skeletonIdx) => (
                <div key={skeletonIdx}>
                  <div className="h-8 w-56 rounded bg-[#EFE6D4]/85 animate-pulse" />
                  <div className="mt-3 h-4 w-full max-w-2xl rounded bg-[#EFE6D4]/70 animate-pulse" />
                  <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3.5 lg:auto-rows-[190px]">
                    <div className="col-span-2 aspect-[16/10] lg:row-span-2 lg:aspect-auto rounded-xl bg-[#EFE6D4]/80 animate-pulse" />
                    <div className="aspect-[4/3] lg:aspect-auto rounded-xl bg-[#EFE6D4]/80 animate-pulse" />
                    <div className="aspect-[4/3] lg:aspect-auto rounded-xl bg-[#EFE6D4]/80 animate-pulse" />
                    <div className="col-span-2 aspect-[16/10] lg:aspect-auto rounded-xl bg-[#EFE6D4]/80 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-14 sm:space-y-20">
              {plannedGalleryGroups.map(({ group, tiles }, groupIndex) => (
                <GalleryChapterGrid
                  key={group.category.id}
                  group={group}
                  plannedTiles={tiles}
                  groupIndex={groupIndex}
                  language={language}
                  failedImages={failedImages}
                  onMarkFailed={markFailed}
                  onSelectPhoto={handleOpenPhoto}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <GalleryLightbox
        photos={orderedAllPhotos}
        activeIndex={lightboxIndex}
        language={language}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </>
  );
}
