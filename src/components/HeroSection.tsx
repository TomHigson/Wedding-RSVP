import { useState } from 'react';
import { getCopy } from '../data/translations';
import {
  WEDDING_CONFIG,
  type GuestRecord,
  type LanguageCode,
} from '../data/weddingData';
import { GoldGlitterOverlay } from './GoldGlitterOverlay';
import { WatercolourFlourish } from './WatercolourFlourish';

interface HeroSectionProps {
  guest: GuestRecord;
  language: LanguageCode;
}

export function HeroSection({ guest, language }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  const copy = getCopy(language);
  const arrivalTime = guest.invite_type === 'evening' ? '18:30' : '12:00';
  const arrivalDisplay =
    language === 'en'
      ? `${copy.hero.arrivalPrefix} ${arrivalTime}`
      : `${copy.hero.arrivalPrefix} ${arrivalTime} 開始`;

  return (
    <section
      id="top"
      className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-9 sm:pt-12 pb-8 sm:pb-10 scroll-mt-20"
    >
      {/* Centred fine-stationery header */}
      <div className="relative text-center max-w-2xl mx-auto">
        <p className="relative z-10 text-[12.5px] sm:text-sm tracking-[0.18em] sm:tracking-[0.2em] uppercase text-[#7A571A] font-medium">
          {WEDDING_CONFIG.hero.kicker[language]}
        </p>

        <div className="relative inline-block mt-3.5">
          <WatercolourFlourish
            variant="title-wash-mobile"
            loading="eager"
            testId="flourish-hero-title-mobile"
            className="sm:hidden absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[47%] w-[216px] max-w-[70vw] h-auto opacity-[0.44] z-0"
          />
          <WatercolourFlourish
            variant="title-wash-wide"
            loading="eager"
            testId="flourish-hero-title"
            className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[490px] lg:w-[560px] max-w-[92vw] h-auto opacity-[0.44] z-0"
          />
          <GoldGlitterOverlay
            variant="mobile"
            testId="glitter-hero-title-mobile"
            className="sm:hidden absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[252px] max-w-[80vw] h-auto z-[5]"
          />
          <GoldGlitterOverlay
            variant="wide"
            testId="glitter-hero-title"
            className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] lg:w-[620px] max-w-[94vw] h-auto z-[5]"
          />

          <h1 className="relative z-10 font-serif text-5xl sm:text-6xl lg:text-[4.5rem] font-normal leading-[1.03] tracking-tight text-[#2B211B]">
            Thomas{' '}
            <span className="italic gold-foil-text pr-0.5">&amp;</span>{' '}
            Tiffany
          </h1>
        </div>

        <p className="relative z-10 mt-6 sm:mt-6 text-[12.5px] sm:text-sm tracking-[0.18em] sm:tracking-[0.2em] uppercase text-[#7A571A] font-medium text-balance">
          {copy.gate.invitationLine}
        </p>

        <div className="relative z-10 mt-4 flex flex-col sm:flex-row items-center justify-center gap-x-3 gap-y-0.5 font-serif text-[1.25rem] sm:text-[1.45rem] font-normal leading-snug text-[#2B211B]">
          <span className="whitespace-nowrap">
            {WEDDING_CONFIG.date.displayLong[language]}
          </span>
          <span
            aria-hidden="true"
            className="hidden sm:inline text-[0.75rem] text-[#A27727]"
          >
            ◆
          </span>
          <span className="whitespace-nowrap">
            {WEDDING_CONFIG.venue.name}, {WEDDING_CONFIG.venue.postcode}
          </span>
        </div>
      </div>

      {/* Unboxed panoramic watercolour illustration blended directly into the aged-paper texture */}
      <figure className="mt-5 sm:mt-6 max-w-4xl mx-auto">
        {imageError ? (
          <div className="w-full py-16 px-8 text-center rounded-xl gold-card-frame bg-[#F4EDE0]/60">
            <span className="font-serif text-3xl gold-foil-text">
              {WEDDING_CONFIG.couple.monogram}
            </span>
            <p className="mt-2 font-serif italic text-lg text-[#3E3128]">
              {WEDDING_CONFIG.venue.name}, Wokingham
            </p>
          </div>
        ) : (
          <div className="relative flex justify-center">
            <img
              src={WEDDING_CONFIG.hero.image}
              alt={WEDDING_CONFIG.hero.imageAlt[language]}
              fetchPriority="high"
              decoding="async"
              onError={() => setImageError(true)}
              className="w-full max-w-[780px] max-h-[470px] h-auto object-contain watercolour-blend select-none"
            />
          </div>
        )}
        <figcaption
          className={`mt-2.5 text-[1.0625rem] sm:text-[1.15rem] leading-snug tracking-[0.01em] font-serif font-medium ${
            language === 'yue' ? 'not-italic' : 'italic'
          } text-[#4A3828] text-center`}
        >
          {copy.hero.estateCaption}
        </figcaption>
      </figure>

      {/* Delicate gilded diamond flourish above personal note */}
      <div
        aria-hidden="true"
        className="mt-6 flex items-center justify-center gap-3 max-w-xs mx-auto"
      >
        <span className="gold-foil-rule flex-1" />
        <span className="w-1.5 h-1.5 rotate-45 bg-[#C89F49] shrink-0" />
        <span className="gold-foil-rule flex-1" />
      </div>

      {/* Personal note from the couple */}
      <div className="mt-4 sm:mt-5 max-w-2xl mx-auto text-center">
        <p
          className={`font-serif ${
            language === 'yue' ? 'not-italic' : 'italic'
          } text-[1.18rem] sm:text-[1.32rem] leading-relaxed text-[#3E3128]`}
        >
          {copy.hero.personalNote}
        </p>
      </div>

      {/* Full-width editorial summary strip below hero */}
      <div className="mt-7 sm:mt-8">
        <div className="gold-foil-rule w-full" aria-hidden="true" />
        <div className="pt-7 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 sm:divide-x divide-[#CFA95B]/50 text-center sm:text-left">
          <div className="sm:pr-6">
            <p className="text-[13px] tracking-[0.16em] uppercase text-[#7A571A] font-medium">
              {copy.hero.theDateLabel}
            </p>
            <p className="mt-1.5 font-serif text-[1.35rem] sm:text-2xl text-[#2B211B]">
              {WEDDING_CONFIG.date.displayLong[language]}
            </p>
          </div>
          <div className="sm:px-7">
            <p className="text-[13px] tracking-[0.16em] uppercase text-[#7A571A] font-medium">
              {copy.hero.theVenueLabel}
            </p>
            <p className="mt-1.5 font-serif text-[1.35rem] sm:text-2xl text-[#2B211B]">
              {WEDDING_CONFIG.venue.name}{' '}
              <span className="text-[#A27727]" aria-hidden="true">
                ·
              </span>{' '}
              {WEDDING_CONFIG.venue.postcode}
            </p>
          </div>
          <div className="sm:pl-7">
            <p className="text-[13px] tracking-[0.16em] uppercase text-[#7A571A] font-medium">
              {copy.hero.arrivalLabel}
            </p>
            <p className="mt-1.5 font-serif text-[1.35rem] sm:text-2xl text-[#2B211B] tabular-nums">
              {arrivalDisplay}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
