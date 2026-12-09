import { useEffect, useRef, useState } from 'react';
import type { LanguageCode } from '../data/weddingData';
import {
  evaluateCharacterRevealState,
  getCharacterSceneAlt,
  getCharacterSceneById,
  getNextSquiggleFrame,
  type CharacterPhase,
  type CharacterSceneConfig,
  type SquiggleFrame,
} from '../utils/characterScenes';
import { autoScrollLock } from '../utils/autoScrollLock';

const SQUIGGLE_INTERVAL_MS = 185; // ~5.4 fps classic hand-drawn squigglevision line boil

interface CharacterSceneProps {
  sceneId: CharacterSceneConfig['id'];
  language: LanguageCode;
  className?: string;
}

/**
 * Storybook watercolour character vignette placed at natural section breaks.
 * - Rapidly alternates between frames 1 and 2 for a hand-drawn squigglevision effect
 *   while visible in or near the viewport (respecting `prefers-reduced-motion`).
 * - Displays the `before` scene while in the bottom half of the viewport, then smoothly
 *   cross-fades to the humorous `after` reveal once scrolled into the top half.
 */
export function CharacterScene({
  sceneId,
  language,
  className = '',
}: CharacterSceneProps) {
  const scene = getCharacterSceneById(sceneId);
  const containerRef = useRef<HTMLElement | null>(null);
  const phaseRef = useRef<CharacterPhase>('before');

  const [phase, setPhase] = useState<CharacterPhase>('before');
  const [isScrollLocked, setIsScrollLocked] = useState<boolean>(() =>
    autoScrollLock.isLocked()
  );
  const [frame, setFrame] = useState<SquiggleFrame>(1);
  const [isNearViewport, setIsNearViewport] = useState(sceneId === 1);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Track user's reduced-motion preference dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Only run squigglevision frame ticks when near/within the viewport
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsNearViewport(Boolean(entry?.isIntersecting));
      },
      { rootMargin: '240px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Rapid 2-frame squigglevision cycle
  useEffect(() => {
    if (!isNearViewport || prefersReducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setFrame((prev) => getNextSquiggleFrame(prev));
    }, SQUIGGLE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isNearViewport, prefersReducedMotion]);

  // Scroll-driven before (bottom half) -> after (top half) reveal.
  // Locked into `before` while the page is auto-scrolling to the top so
  // transitions only trigger on human scrolling.
  useEffect(() => {
    let rafId: number | null = null;

    const evaluate = () => {
      rafId = null;
      if (autoScrollLock.isLocked()) return;
      const node = containerRef.current;
      if (!node) return;

      const rect = node.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const scrollY = window.scrollY;
      const maxScrollY = Math.max(
        0,
        document.documentElement.scrollHeight - viewportHeight
      );

      const nextPhase = evaluateCharacterRevealState({
        rectTop: rect.top,
        rectHeight: rect.height,
        viewportHeight,
        scrollY,
        maxScrollY,
        currentPhase: phaseRef.current,
      });

      if (nextPhase !== phaseRef.current) {
        phaseRef.current = nextPhase;
        setPhase(nextPhase);
      }
    };

    const scheduleEvaluate = () => {
      if (autoScrollLock.isLocked()) return;
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(evaluate);
    };

    const unsubscribeLock = autoScrollLock.subscribe((locked) => {
      setIsScrollLocked(locked);
      if (locked) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (phaseRef.current !== 'before') {
          phaseRef.current = 'before';
          setPhase('before');
        }
      }
    });

    if (!autoScrollLock.isLocked()) {
      evaluate();
    }
    window.addEventListener('scroll', scheduleEvaluate, { passive: true });
    window.addEventListener('resize', scheduleEvaluate, { passive: true });

    return () => {
      unsubscribeLock();
      window.removeEventListener('scroll', scheduleEvaluate);
      window.removeEventListener('resize', scheduleEvaluate);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const isAfter = phase === 'after';
  const altText = getCharacterSceneAlt(scene, phase, language);
  const imgLoading = sceneId === 1 ? 'eager' : 'lazy';

  return (
    <div
      className={`relative max-w-6xl mx-auto px-5 sm:px-8 flex justify-center ${className}`}
    >
      <figure
        ref={containerRef}
        role="img"
        aria-label={altText}
        data-testid={`character-scene-${scene.id}`}
        data-scene-id={scene.id}
        data-phase={phase}
        data-frame={frame}
        className={`relative ${scene.widthClass} ${scene.aspectClass} max-w-full bg-white watercolour-character-blend select-none pointer-events-none`}
      >
        {/* BEFORE state (bottom half of viewport) */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${
            isScrollLocked
              ? 'transition-none'
              : `transition-opacity ${
                  prefersReducedMotion ? 'duration-150' : 'duration-500'
                } ease-in-out`
          } ${isAfter ? 'opacity-0' : 'opacity-100'}`}
        >
          <img
            src={scene.before.frame1}
            alt=""
            width={scene.width}
            height={scene.height}
            loading={imgLoading}
            decoding="async"
            draggable={false}
            className={`absolute inset-0 w-full h-full object-contain ${
              frame === 1 ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <img
            src={scene.before.frame2}
            alt=""
            width={scene.width}
            height={scene.height}
            loading={imgLoading}
            decoding="async"
            draggable={false}
            className={`absolute inset-0 w-full h-full object-contain ${
              frame === 2 ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        {/* AFTER state (top half of viewport — humorous reveal) */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${
            isScrollLocked
              ? 'transition-none'
              : `transition-opacity ${
                  prefersReducedMotion ? 'duration-150' : 'duration-500'
                } ease-in-out`
          } ${isAfter ? 'opacity-100' : 'opacity-0'}`}
        >
          <img
            src={scene.after.frame1}
            alt=""
            width={scene.width}
            height={scene.height}
            loading={imgLoading}
            decoding="async"
            draggable={false}
            className={`absolute inset-0 w-full h-full object-contain ${
              frame === 1 ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <img
            src={scene.after.frame2}
            alt=""
            width={scene.width}
            height={scene.height}
            loading={imgLoading}
            decoding="async"
            draggable={false}
            className={`absolute inset-0 w-full h-full object-contain ${
              frame === 2 ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      </figure>
    </div>
  );
}
