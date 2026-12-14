import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { getCopy } from '../data/translations';
import { WEDDING_CONFIG, type LanguageCode } from '../data/weddingData';
import {
  calculateCountdown,
  padTwoDigits,
  type CountdownParts,
} from '../utils/countdown';

interface CountdownSectionProps {
  language: LanguageCode;
}

const DIGIT_TRANSITION = {
  duration: 0.36,
  ease: [0.22, 1, 0.36, 1] as const,
};

function RollingCountdownNumber({
  value,
  accent,
  reducedMotion,
}: {
  value: string;
  accent: boolean;
  reducedMotion: boolean;
}) {
  const digits = Array.from(value);
  const colorClass = accent ? 'gold-foil-text' : 'text-[#2B211B]';

  if (reducedMotion) {
    return (
      <span
        className={`font-serif text-4xl sm:text-5xl lg:text-[3.4rem] leading-none tabular-nums ${colorClass}`}
      >
        {value}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-baseline justify-center font-serif text-4xl sm:text-5xl lg:text-[3.4rem] leading-none tabular-nums"
      aria-label={value}
    >
      {digits.map((digit, index) => {
        // Key each slot from the right (ones, tens, hundreds) so place values stay stable
        const placeKey = digits.length - 1 - index;
        return (
          <span
            key={placeKey}
            aria-hidden="true"
            className="relative inline-flex justify-center overflow-hidden py-[0.16em] -my-[0.16em] [mask-image:linear-gradient(to_bottom,transparent_0%,#000_14%,#000_86%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,#000_14%,#000_86%,transparent_100%)]"
          >
            {/* Invisible spacer locks exact tabular digit width & height */}
            <span className="invisible select-none px-[0.02em]">{digit}</span>
            <AnimatePresence initial={false}>
              <motion.span
                key={digit}
                initial={{ y: '68%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                exit={{ y: '-68%', opacity: 0 }}
                transition={DIGIT_TRANSITION}
                className={`absolute inset-0 flex items-center justify-center will-change-transform ${colorClass}`}
              >
                {digit}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
    </span>
  );
}

export function CountdownSection({ language }: CountdownSectionProps) {
  const copy = getCopy(language);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const targetMs = useMemo(
    () => Date.parse(WEDDING_CONFIG.date.countdownTargetIso),
    []
  );

  const [remaining, setRemaining] = useState<CountdownParts>(() =>
    calculateCountdown(targetMs)
  );

  useEffect(() => {
    setRemaining(calculateCountdown(targetMs));
    const timer = window.setInterval(() => {
      const next = calculateCountdown(targetMs);
      setRemaining(next);
      if (next.isComplete) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [targetMs]);

  const units = [
    {
      id: 'days',
      value: String(remaining.days),
      label:
        remaining.days === 1 ? copy.countdown.day : copy.countdown.days,
      accent: false,
    },
    {
      id: 'hours',
      value: padTwoDigits(remaining.hours),
      label:
        remaining.hours === 1 ? copy.countdown.hour : copy.countdown.hours,
      accent: false,
    },
    {
      id: 'minutes',
      value: padTwoDigits(remaining.minutes),
      label:
        remaining.minutes === 1
          ? copy.countdown.minute
          : copy.countdown.minutes,
      accent: false,
    },
    {
      id: 'seconds',
      value: padTwoDigits(remaining.seconds),
      label:
        remaining.seconds === 1
          ? copy.countdown.second
          : copy.countdown.seconds,
      accent: true,
    },
  ];

  return (
    <section
      id="countdown"
      data-testid="countdown-section"
      aria-label={copy.countdown.ariaLabel}
      className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-8"
    >
      <div className="relative overflow-hidden bg-[#FDFBF7]/94 gold-card-frame rounded-xl px-5 sm:px-10 py-8 sm:py-10 text-center">
        <p className="relative z-10 text-[13px] sm:text-sm tracking-[0.2em] uppercase text-[#7A571A] font-medium">
          {copy.countdown.kicker}
        </p>

        {remaining.isComplete ? (
          <p
            className={`relative z-10 mt-4 font-serif ${
              language === 'yue' ? 'not-italic' : 'italic'
            } text-3xl sm:text-4xl text-[#7E2326]`}
          >
            {copy.countdown.arrived}
          </p>
        ) : (
          <div className="relative z-10 mt-6 grid grid-cols-2 sm:grid-cols-4 gap-y-6 sm:gap-y-0 sm:divide-x divide-[#CFA95B]/55">
            {units.map((unit) => (
              <div
                key={unit.id}
                data-testid={`countdown-${unit.id}`}
                className="flex flex-col items-center justify-center px-3 py-2"
              >
                <RollingCountdownNumber
                  value={unit.value}
                  accent={unit.accent}
                  reducedMotion={prefersReducedMotion}
                />
                <span className="mt-2.5 text-[13px] tracking-[0.16em] uppercase font-medium text-[#7A571A]">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
