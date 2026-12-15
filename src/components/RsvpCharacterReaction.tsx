import { useEffect, useRef, useState } from 'react';
import { getCopy } from '../data/translations';
import type { LanguageCode } from '../data/weddingData';
import {
  getNextSquiggleFrame,
  RSVP_REACTION_SCENE,
  type RsvpReactionState,
  type SquiggleFrame,
} from '../utils/characterScenes';
import { GoldGlitterOverlay } from './GoldGlitterOverlay';

const SQUIGGLE_INTERVAL_MS = 185;
const REACTION_STATES: readonly RsvpReactionState[] = [
  'waiting',
  'attending',
  'not_attending',
];

interface RsvpCharacterReactionProps {
  state: RsvpReactionState;
  language: LanguageCode;
  className?: string;
}

/**
 * Reactive squigglevision character vignette at the bottom of the RSVP view.
 * Blends directly onto the aged-paper backdrop and smoothly transitions
 * between `waiting`, `attending`, and `not_attending` states with pre-reserved
 * message space so toggling attendance never causes page height jumps.
 */
export function RsvpCharacterReaction({
  state,
  language,
  className = '',
}: RsvpCharacterReactionProps) {
  const copy = getCopy(language);
  const containerRef = useRef<HTMLElement | null>(null);

  const [frame, setFrame] = useState<SquiggleFrame>(1);
  const [isNearViewport, setIsNearViewport] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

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

  useEffect(() => {
    if (!isNearViewport || prefersReducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setFrame((prev) => getNextSquiggleFrame(prev));
    }, SQUIGGLE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isNearViewport, prefersReducedMotion]);

  const activeMessage =
    state === 'attending'
      ? copy.rsvp.reactionAttending
      : state === 'not_attending'
      ? copy.rsvp.reactionNotAttending
      : '';

  return (
    <div
      data-testid="rsvp-reaction-container"
      data-reaction-state={state}
      className={`flex flex-col items-center text-center ${className}`}
    >
      <div
        className={`relative ${RSVP_REACTION_SCENE.widthClass} ${RSVP_REACTION_SCENE.aspectClass} max-w-full`}
      >
        <figure
          ref={containerRef}
          role="img"
          aria-label={RSVP_REACTION_SCENE.alt[state][language]}
          data-testid="character-scene-10"
          data-scene-id={10}
          data-state={state}
          data-frame={frame}
          className="relative w-full h-full bg-white watercolour-character-blend select-none pointer-events-none"
        >
          {REACTION_STATES.map((variant) => {
            const isCurrent = state === variant;
            const frames = RSVP_REACTION_SCENE.states[variant];
            const sizeClass = RSVP_REACTION_SCENE.variantSizeClass[variant];
            return (
              <div
                key={variant}
                aria-hidden="true"
                className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                  prefersReducedMotion ? 'duration-150' : 'duration-400'
                } ease-in-out ${isCurrent ? 'opacity-100' : 'opacity-0'}`}
              >
                <div
                  className={`relative ${sizeClass} ${RSVP_REACTION_SCENE.aspectClass}`}
                >
                  <img
                    src={frames.frame1}
                    alt=""
                    width={RSVP_REACTION_SCENE.width}
                    height={RSVP_REACTION_SCENE.height}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className={`absolute inset-0 w-full h-full object-contain ${
                      frame === 1 ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <img
                    src={frames.frame2}
                    alt=""
                    width={RSVP_REACTION_SCENE.width}
                    height={RSVP_REACTION_SCENE.height}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className={`absolute inset-0 w-full h-full object-contain ${
                      frame === 2 ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </figure>

        {/* Painted gold glitter sparkling across the celebratory flowers only when attending */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 transition-opacity ${
            prefersReducedMotion ? 'duration-150' : 'duration-400'
          } ease-in-out ${state === 'attending' ? 'opacity-100' : 'opacity-0'}`}
        >
          <GoldGlitterOverlay
            variant="rsvp-attending"
            active={state === 'attending'}
            testId="glitter-rsvp-attending"
            className="w-full h-full"
          />
        </div>
      </div>

      {/* Pre-reserved grid stack so message height never expands or shifts the page */}
      <div className="mt-3 grid max-w-lg w-full px-2">
        <p
          aria-hidden="true"
          className={`col-start-1 row-start-1 invisible select-none pointer-events-none font-serif ${
            language === 'yue' ? 'not-italic' : 'italic'
          } text-[1.22rem] sm:text-[1.35rem] leading-relaxed`}
        >
          {copy.rsvp.reactionNotAttending}
        </p>
        <p
          aria-hidden="true"
          className={`col-start-1 row-start-1 invisible select-none pointer-events-none font-serif ${
            language === 'yue' ? 'not-italic' : 'italic'
          } text-[1.22rem] sm:text-[1.35rem] leading-relaxed`}
        >
          {copy.rsvp.reactionAttending}
        </p>
        <p
          aria-live="polite"
          data-testid="rsvp-reaction-message"
          className={`col-start-1 row-start-1 flex items-center justify-center font-serif ${
            language === 'yue' ? 'not-italic' : 'italic'
          } text-[1.22rem] sm:text-[1.35rem] leading-relaxed transition-opacity ${
            prefersReducedMotion ? 'duration-150' : 'duration-300'
          } ${
            state === 'attending'
              ? 'text-[#7E2326] opacity-100'
              : state === 'not_attending'
              ? 'text-[#5A4A3D] opacity-100'
              : 'opacity-0'
          }`}
        >
          {activeMessage}
        </p>
      </div>
    </div>
  );
}
