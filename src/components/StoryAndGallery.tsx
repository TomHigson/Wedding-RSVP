import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { getCopy } from '../data/translations';
import { WEDDING_CONFIG, type LanguageCode } from '../data/weddingData';
import {
  buildTimelineYearAnchors,
  extractGalleryYear,
  formatGalleryDate,
  formatGalleryTimelineDate,
  parseGalleryManifest,
  stepMomentumFrame,
  type GalleryManifestItem,
} from '../utils/galleryManifest';
import { BotanicalDivider } from './BotanicalParallax';

interface StoryAndGalleryProps {
  language: LanguageCode;
}

interface PointerSample {
  x: number;
  t: number;
}

const AUTO_SCROLL_PX_PER_MS = 0.032; // ~32 px/sec gentle unhurried drift
const MAX_FLICK_VELOCITY = 6.5; // px/ms cap for rapid flicking across 49 photos
const MIN_FLICK_VELOCITY = 0.08; // px/ms threshold to engage momentum coast
const END_LOOP_HOLD_MS = 2200; // brief hold at the end before looping back to start

let cachedGalleryPhotos: GalleryManifestItem[] | null = null;

export function StoryAndGallery({ language }: StoryAndGalleryProps) {
  const [photos, setPhotos] = useState<GalleryManifestItem[]>(
    () => cachedGalleryPhotos ?? []
  );
  const [isLoadingManifest, setIsLoadingManifest] = useState(
    () => cachedGalleryPhotos === null
  );
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isAutoScrollPaused, setIsAutoScrollPaused] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [scrollProgress, setScrollProgress] = useState(0); // 0..1000
  const [activeYear, setActiveYear] = useState<number | null>(() =>
    extractGalleryYear(cachedGalleryPhotos?.[0]?.date)
  );

  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const isInViewRef = useRef(true);
  const isPausedRef = useRef(isAutoScrollPaused);
  const isLightboxOpenRef = useRef(false);
  const velocityRef = useRef<number | null>(null);
  const smoothJumpUntilRef = useRef(0);
  const endHoldUntilRef = useRef<number | null>(null);
  const virtualScrollRef = useRef(0);
  const suppressClickRef = useRef(false);
  const lastUiSyncRef = useRef(0);

  const dragStateRef = useRef({
    isDown: false,
    hasDragged: false,
    captured: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
    samples: [] as PointerSample[],
  });

  const copy = getCopy(language);
  const yearAnchors = useMemo(() => buildTimelineYearAnchors(photos), [photos]);
  const firstIndexByYear = useMemo(() => {
    const map = new Map<number, number>();
    yearAnchors.forEach((anchor) => map.set(anchor.firstIndex, anchor.year));
    return map;
  }, [yearAnchors]);

  const activePhoto: GalleryManifestItem | null =
    activeIndex !== null ? photos[activeIndex] ?? null : null;
  const activePhotoDate = activePhoto
    ? formatGalleryDate(activePhoto.date, language)
    : null;

  useEffect(() => {
    isPausedRef.current = isAutoScrollPaused;
  }, [isAutoScrollPaused]);

  useEffect(() => {
    isLightboxOpenRef.current = activeIndex !== null;
  }, [activeIndex]);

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
          const firstYear = extractGalleryYear(parsed[0]?.date);
          if (firstYear !== null) {
            setActiveYear(firstYear);
          }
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

  const syncTimelineUi = useCallback(
    (force = false) => {
      const el = trackRef.current;
      if (!el) return;

      const now = performance.now();
      if (!force && now - lastUiSyncRef.current < 80) return;
      lastUiSyncRef.current = now;

      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const current = el.scrollLeft;

      setCanScrollPrev(current > 4);
      setCanScrollNext(current < maxScroll - 4);
      setScrollProgress(
        maxScroll > 0 ? Math.round((current / maxScroll) * 1000) : 0
      );

      // Determine which year is leading near the left third of the viewport
      if (photos.length > 0) {
        const probeX = current + Math.min(180, el.clientWidth * 0.25);
        let leadingIdx = 0;
        for (let i = 0; i < photos.length; i += 1) {
          const node = itemRefs.current[i];
          if (!node) continue;
          if (node.offsetLeft <= probeX) {
            leadingIdx = i;
          } else {
            break;
          }
        }
        const leadingYear = extractGalleryYear(photos[leadingIdx]?.date);
        if (leadingYear !== null) {
          setActiveYear((prev) => (prev === leadingYear ? prev : leadingYear));
        }
      }
    },
    [photos]
  );

  useEffect(() => {
    syncTimelineUi(true);
    const handleResize = () => syncTimelineUi(true);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [syncTimelineUi, photos.length]);

  // Observe whether the gallery section is visible in the viewport so auto-scroll only runs on-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInViewRef.current = Boolean(entry?.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Unified 60fps requestAnimationFrame loop: momentum flicks decelerate smoothly into default cruise speed
  useEffect(() => {
    if (photos.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(50, Math.max(0, now - lastTime));
      lastTime = now;

      const el = trackRef.current;
      if (el) {
        const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
        const canAutoCruise =
          maxScroll > 0 &&
          isInViewRef.current &&
          !isPausedRef.current &&
          !isLightboxOpenRef.current;
        const targetSpeed = canAutoCruise ? AUTO_SCROLL_PX_PER_MS : 0;

        if (dragStateRef.current.isDown || now < smoothJumpUntilRef.current) {
          virtualScrollRef.current = el.scrollLeft;
        } else if (velocityRef.current !== null) {
          // Smoothly decelerate momentum toward default cruise speed (or 0 if paused)
          const step = stepMomentumFrame(velocityRef.current, dt, targetSpeed);
          const nextScroll = Math.max(
            0,
            Math.min(maxScroll, virtualScrollRef.current + step.deltaPx)
          );
          virtualScrollRef.current = nextScroll;
          el.scrollLeft = nextScroll;

          const hitStart = nextScroll <= 0 && step.deltaPx < 0;
          const hitEnd = nextScroll >= maxScroll && step.deltaPx > 0;

          if (step.isSettled || hitStart || hitEnd) {
            velocityRef.current = null;
          } else {
            velocityRef.current = step.nextVelocity;
          }
          syncTimelineUi();
        } else if (canAutoCruise) {
          // Sync virtual scroll if the user scrolled via native touch/wheel
          if (Math.abs(el.scrollLeft - virtualScrollRef.current) > 2) {
            virtualScrollRef.current = el.scrollLeft;
          }

          if (virtualScrollRef.current >= maxScroll - 1) {
            if (endHoldUntilRef.current === null) {
              endHoldUntilRef.current = now + END_LOOP_HOLD_MS;
            } else if (now >= endHoldUntilRef.current) {
              endHoldUntilRef.current = null;
              virtualScrollRef.current = 0;
              el.scrollLeft = 0;
              syncTimelineUi(true);
            }
          } else {
            endHoldUntilRef.current = null;
            virtualScrollRef.current = Math.min(
              maxScroll,
              virtualScrollRef.current + AUTO_SCROLL_PX_PER_MS * dt
            );
            el.scrollLeft = virtualScrollRef.current;
            syncTimelineUi();
          }
        } else {
          virtualScrollRef.current = el.scrollLeft;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [photos.length, syncTimelineUi]);

  const scrollByStep = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const impulse = direction === 'next' ? 1.85 : -1.85;
    virtualScrollRef.current = el.scrollLeft;
    velocityRef.current = impulse;
  };

  const jumpToYear = (firstIndex: number, year: number) => {
    const el = trackRef.current;
    const targetNode = itemRefs.current[firstIndex];
    if (!el || !targetNode) return;

    velocityRef.current = null;
    smoothJumpUntilRef.current = performance.now() + 700;
    const targetLeft = Math.max(0, targetNode.offsetLeft - 8);
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
    virtualScrollRef.current = targetLeft;
    setActiveYear(year);
  };

  const handleScrubberChange = (event: ChangeEvent<HTMLInputElement>) => {
    const el = trackRef.current;
    if (!el) return;
    const nextVal = Number(event.target.value);
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const targetLeft = (nextVal / 1000) * maxScroll;

    velocityRef.current = null;
    virtualScrollRef.current = targetLeft;
    el.scrollLeft = targetLeft;
    setScrollProgress(nextVal);
    syncTimelineUi(true);
  };

  const handleTrackPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    // Touch devices use native inertial flicking; mouse & pen use custom velocity momentum
    if (event.pointerType === 'touch') {
      velocityRef.current = null;
      return;
    }
    if (event.button !== 0) return;

    const el = trackRef.current;
    if (!el) return;

    velocityRef.current = null;
    endHoldUntilRef.current = null;
    virtualScrollRef.current = el.scrollLeft;

    dragStateRef.current = {
      isDown: true,
      hasDragged: false,
      captured: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: el.scrollLeft,
      samples: [{ x: event.clientX, t: performance.now() }],
    };
    suppressClickRef.current = false;
  };

  const handleTrackPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.isDown || event.pointerId !== state.pointerId) return;
    const el = trackRef.current;
    if (!el) return;

    const now = performance.now();
    const dx = event.clientX - state.startX;

    if (!state.hasDragged && Math.abs(dx) > 5) {
      state.hasDragged = true;
      setIsDragging(true);
      if (!state.captured) {
        try {
          el.setPointerCapture(event.pointerId);
          state.captured = true;
        } catch {
          // Ignore if pointer capture is unavailable in synthetic environments
        }
      }
    }

    if (state.hasDragged) {
      const nextScroll = state.startScrollLeft - dx;
      el.scrollLeft = nextScroll;
      virtualScrollRef.current = el.scrollLeft;

      // Keep recent samples within 100ms for responsive flick velocity estimation
      state.samples.push({ x: event.clientX, t: now });
      while (state.samples.length > 2 && now - state.samples[0].t > 100) {
        state.samples.shift();
      }
      syncTimelineUi();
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

      // Calculate flick velocity from recent pointer samples
      const now = performance.now();
      const recent = state.samples.filter((s) => now - s.t <= 110);
      if (recent.length >= 2) {
        const oldest = recent[0];
        const newest = recent[recent.length - 1];
        const dt = Math.max(8, newest.t - oldest.t);
        // Dragging pointer left (negative dx) scrolls timeline forward (positive scrollLeft)
        const rawVelocity = -(newest.x - oldest.x) / dt;
        const clamped = Math.max(
          -MAX_FLICK_VELOCITY,
          Math.min(MAX_FLICK_VELOCITY, rawVelocity * 1.15)
        );
        if (Math.abs(clamped) >= MIN_FLICK_VELOCITY) {
          velocityRef.current = clamped;
        }
      }
    }

    state.isDown = false;
    state.hasDragged = false;
    state.captured = false;
    state.samples = [];
    setIsDragging(false);
    syncTimelineUi(true);
  };

  const handleTrackWheel = () => {
    velocityRef.current = null;
  };

  useEffect(() => {
    if (activeIndex === null || photos.length === 0) return;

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

  // Pre-warm only the immediate previous & next full-res photos when the lightbox is open
  useEffect(() => {
    if (activeIndex === null || photos.length < 2) return;
    const prevIdx = (activeIndex - 1 + photos.length) % photos.length;
    const nextIdx = (activeIndex + 1) % photos.length;
    [photos[prevIdx], photos[nextIdx]].forEach((adjacent) => {
      if (!adjacent) return;
      const preloader = new Image();
      preloader.src = adjacent.src;
    });
  }, [activeIndex, photos]);

  const markFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <>
      {/* Chronological Wedding Timeline Gallery */}
      <section
        id="gallery"
        ref={sectionRef}
        className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-8 sm:pb-10"
      >
        <BotanicalDivider />

        {/* Timeline Header & Adapted Controls */}
        <div className="mt-10 flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#D6C29C]">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.16] text-[#2B211B]">
            {copy.gallery.heading}
          </h2>

          <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 sm:gap-6">
            {/* Year Quick-Jump Navigation */}
            {yearAnchors.length > 1 && (
              <nav
                aria-label={copy.gallery.jumpToYearAria}
                data-testid="timeline-year-nav"
                className="flex items-center gap-3.5 sm:gap-4"
              >
                {yearAnchors.map((anchor) => {
                  const isCurrentYear = activeYear === anchor.year;
                  return (
                    <button
                      key={anchor.year}
                      type="button"
                      onClick={() => jumpToYear(anchor.firstIndex, anchor.year)}
                      aria-label={`${copy.gallery.jumpToYearAria} ${anchor.year}`}
                      aria-current={isCurrentYear ? 'true' : undefined}
                      className={`font-serif text-[17px] sm:text-[19px] tabular-nums py-1 px-0.5 border-b-2 transition-colors cursor-pointer ${
                        isCurrentYear
                          ? 'border-[#7E2326] text-[#7E2326] font-semibold'
                          : 'border-transparent text-[#5A4A3D] hover:text-[#2B211B] hover:border-[#CEB689]'
                      }`}
                    >
                      {anchor.year}
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Playback & Step Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsAutoScrollPaused((prev) => !prev)}
                aria-pressed={isAutoScrollPaused}
                aria-label={
                  isAutoScrollPaused
                    ? copy.gallery.playAutoScrollAria
                    : copy.gallery.pauseAutoScrollAria
                }
                data-testid="timeline-autoplay-toggle"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#CEB689] bg-[#FBF7EE] text-[#7E2326] hover:border-[#B58E43] hover:bg-[#F4EBDA] transition-colors cursor-pointer"
              >
                {isAutoScrollPaused ? (
                  <Play className="w-4 h-4 translate-x-[0.5px]" aria-hidden="true" />
                ) : (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => scrollByStep('prev')}
                disabled={!canScrollPrev}
                aria-label={copy.gallery.scrollPrevAria}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#CEB689] bg-[#FBF7EE] text-[#2B211B] hover:border-[#B58E43] hover:text-[#7E2326] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollByStep('next')}
                disabled={!canScrollNext}
                aria-label={copy.gallery.scrollNextAria}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#CEB689] bg-[#FBF7EE] text-[#2B211B] hover:border-[#B58E43] hover:text-[#7E2326] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Timeline Track (auto-scrolling + velocity-tracked momentum flicking) */}
        <div className="relative mt-6">
          <div
            ref={trackRef}
            onScroll={() => syncTimelineUi()}
            onWheel={handleTrackWheel}
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={endTrackDrag}
            onPointerCancel={endTrackDrag}
            data-testid="gallery-carousel"
            className={`overflow-x-auto pb-2 pt-1 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            } ${
              canScrollPrev && canScrollNext
                ? 'sm:[mask-image:linear-gradient(to_right,transparent,black_28px,black_calc(100%-28px),transparent)]'
                : canScrollNext
                  ? 'sm:[mask-image:linear-gradient(to_right,black,black_calc(100%-28px),transparent)]'
                  : canScrollPrev
                    ? 'sm:[mask-image:linear-gradient(to_right,transparent,black_28px,black)]'
                    : ''
            }`}
          >
            <div className="inline-flex items-end min-w-max gap-6 sm:gap-7 px-1 sm:px-3">
              {isLoadingManifest
                ? [0, 1, 2].map((skeletonIdx) => (
                    <div
                      key={`skeleton-${skeletonIdx}`}
                      aria-hidden="true"
                      className="w-[76vw] sm:w-[320px] lg:w-[352px] shrink-0"
                    >
                      <div className="h-6 mb-2" />
                      <div className="aspect-[4/3] rounded-xl bg-[#EFE6D4]/80 border border-[#DFD0B5] animate-pulse" />
                      <div className="mt-4 h-4 w-24 mx-auto rounded bg-[#EFE6D4]/70 animate-pulse" />
                    </div>
                  ))
                : photos.map((photo, index) => {
                    const timelineDateLabel = formatGalleryTimelineDate(
                      photo.date,
                      language
                    );
                    const yearMarker = firstIndexByYear.get(index) ?? null;
                    const isFirst = index === 0;
                    const isLast = index === photos.length - 1;

                    return (
                      <div
                        key={photo.id}
                        ref={(node) => {
                          itemRefs.current[index] = node;
                        }}
                        data-testid="timeline-item"
                        className="w-[76vw] sm:w-[320px] lg:w-[352px] shrink-0 flex flex-col"
                      >
                        {/* Year chapter marker aligned cleanly above the first photo of each year */}
                        <div className="h-7 mb-1.5 flex items-center gap-2.5">
                          {yearMarker !== null && (
                            <>
                              <span className="font-serif text-xl sm:text-2xl font-medium text-[#7E2326] tabular-nums leading-none">
                                {yearMarker}
                              </span>
                              <span
                                aria-hidden="true"
                                className="flex-1 h-px bg-gradient-to-r from-[#C6A052]/80 to-transparent"
                              />
                            </>
                          )}
                        </div>

                        {/* Photo Thumbnail */}
                        <button
                          type="button"
                          onClick={() => {
                            if (suppressClickRef.current) return;
                            setActiveIndex(index);
                          }}
                          aria-label={`${copy.gallery.viewPhotoAria} ${index + 1}${
                            timelineDateLabel ? ` — ${timelineDateLabel}` : ''
                          }`}
                          className={`group relative block w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#E7DCC7] border border-[#CEB689] hover:border-[#B58E43] shadow-xs focus-visible:ring-2 focus-visible:ring-[#B58E43] transition-colors ${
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
                              src={photo.thumb}
                              alt={photo.alt}
                              loading="lazy"
                              decoding="async"
                              draggable={false}
                              onError={() => markFailed(photo.id)}
                              className="w-full h-full object-cover object-center pointer-events-none transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                            />
                          )}
                        </button>

                        {/* Vertical connector stem + horizontal gold rail + node + date label */}
                        <div className="flex flex-col items-center">
                          <span
                            aria-hidden="true"
                            className="w-px h-3.5 bg-[#C9B080]"
                          />

                          {/* Node row with seamless left/right rail extensions bridging the flex gap */}
                          <div className="relative w-full h-3.5 flex items-center justify-center">
                            {!isFirst && (
                              <span
                                aria-hidden="true"
                                className="absolute top-1/2 -translate-y-1/2 right-1/2 -left-3 sm:-left-3.5 h-px bg-[#C9B080]"
                              />
                            )}
                            {!isLast && (
                              <span
                                aria-hidden="true"
                                className="absolute top-1/2 -translate-y-1/2 left-1/2 -right-3 sm:-right-3.5 h-px bg-[#C9B080]"
                              />
                            )}
                            <span
                              aria-hidden="true"
                              className={`relative z-[1] rounded-full transition-colors ${
                                yearMarker !== null
                                  ? 'w-3 h-3 bg-[#7E2326] border-2 border-[#FAF6EE] ring-1 ring-[#B58E43]'
                                  : 'w-2.5 h-2.5 bg-[#FAF6EE] border-2 border-[#B58E43]'
                              }`}
                            />
                          </div>

                          {/* Date label for this image */}
                          <time
                            dateTime={
                              photo.date
                                ? photo.date.slice(0, 10).replace(/:/g, '-')
                                : undefined
                            }
                            data-testid="timeline-date-label"
                            className="mt-1.5 text-[13.5px] sm:text-sm font-medium tracking-wide text-[#4A3B30] tabular-nums whitespace-nowrap"
                          >
                            {timelineDateLabel ?? ''}
                          </time>
                        </div>
                      </div>
                    );
                  })}
            </div>
          </div>
        </div>

        {/* Bottom Scrubber Track & Browsing Hint */}
        {photos.length > 0 && (
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1 sm:max-w-md flex items-center h-8">
              <input
                type="range"
                min={0}
                max={1000}
                value={scrollProgress}
                onChange={handleScrubberChange}
                aria-label={copy.gallery.scrubberAria}
                data-testid="timeline-scrubber"
                className="timeline-scrubber w-full cursor-pointer"
              />
            </div>

            <p className="text-[14.5px] font-serif italic text-[#7A571A]">
              {copy.gallery.dragHint}
            </p>
          </div>
        )}
      </section>

      {/* Accessible Fullscreen Lightbox */}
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
            <div className="w-full flex items-center justify-between text-[#FAF6EC]/90 text-sm mb-3">
              <div className="flex items-center gap-2.5">
                <span className="tabular-nums font-medium text-[#E5C98E]">
                  {activeIndex + 1} / {photos.length}
                </span>
                {activePhotoDate && (
                  <>
                    <span aria-hidden="true" className="text-[#E5C98E]/55">
                      ·
                    </span>
                    <span className="text-[#FAF6EC]/95">{activePhotoDate}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label={copy.gallery.closeLightboxAria}
                className="inline-flex items-center justify-center w-11 h-11 rounded-md text-[#FAF6EC] hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-6 h-6" />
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
                className="absolute left-2 sm:-left-14 z-10 inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#1C1410]/80 border border-[#C6A052]/45 text-[#FAF6EC] hover:bg-[#1C1410] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                decoding="async"
                className="max-h-[80vh] w-auto max-w-full rounded-lg object-contain shadow-2xl border border-[#C6A052]/25"
              />

              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex + 1) % photos.length)
                }
                aria-label={copy.gallery.nextPhotoAria}
                className="absolute right-2 sm:-right-14 z-10 inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#1C1410]/80 border border-[#C6A052]/45 text-[#FAF6EC] hover:bg-[#1C1410] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
