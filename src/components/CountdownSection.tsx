import { useEffect, useMemo, useState } from 'react';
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

export function CountdownSection({ language }: CountdownSectionProps) {
  const copy = getCopy(language);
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
      <div className="bg-[#F4EDE0]/65 border border-[#DECBA8] ring-1 ring-[#C6A052]/15 rounded-xl px-5 sm:px-10 py-7 sm:py-9 text-center">
        <p className="text-xs tracking-[0.22em] uppercase text-[#8C6723]">
          {copy.countdown.kicker}
        </p>

        {remaining.isComplete ? (
          <p className="mt-4 font-serif italic text-3xl sm:text-4xl text-[#7E2326]">
            {copy.countdown.arrived}
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-y-6 sm:gap-y-0 sm:divide-x divide-[#DECBA8]">
            {units.map((unit) => (
              <div
                key={unit.id}
                data-testid={`countdown-${unit.id}`}
                className="flex flex-col items-center justify-center px-3"
              >
                <span
                  className={`font-serif text-4xl sm:text-5xl lg:text-[3.35rem] leading-none tabular-nums ${
                    unit.accent ? 'text-[#8C6723]' : 'text-[#2B211B]'
                  }`}
                >
                  {unit.value}
                </span>
                <span className="mt-2.5 text-[11px] sm:text-xs tracking-[0.18em] uppercase text-[#6F5D4D]">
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
