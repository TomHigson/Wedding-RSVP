import { useState } from 'react';
import { getCopy } from '../data/translations';
import {
  WEDDING_CONFIG,
  type GuestRecord,
  type LanguageCode,
} from '../data/weddingData';

interface HeroSectionProps {
  guest: GuestRecord;
  language: LanguageCode;
}

export function HeroSection({ guest, language }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  const copy = getCopy(language);
  const arrivalTime = guest.invite_type === 'evening' ? '19:00' : '12:30';
  const arrivalDisplay =
    language === 'en'
      ? `${copy.hero.arrivalPrefix} ${arrivalTime}`
      : `${copy.hero.arrivalPrefix} ${arrivalTime} 開始`;

  return (
    <section
      id="top"
      className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-20 sm:pt-14 pb-10 sm:pb-14"
    >
      {/* Centred fine-stationery header */}
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs sm:text-sm tracking-[0.22em] uppercase text-[#8C6723]">
          {WEDDING_CONFIG.hero.kicker[language]}
        </p>

        <h1 className="mt-3 sm:mt-4 font-serif text-5xl sm:text-6xl lg:text-[4.5rem] font-normal leading-[1.03] tracking-tight text-[#2B211B]">
          {WEDDING_CONFIG.hero.headline}
        </h1>

        <p className="mt-3.5 text-base sm:text-lg leading-relaxed text-[#4F4035]">
          {WEDDING_CONFIG.hero.subtitle[language]}
        </p>

        <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-x-2.5 gap-y-0.5 text-sm text-[#6F5D4D]">
          <span className="font-medium text-[#2B211B] whitespace-nowrap">
            {WEDDING_CONFIG.date.displayLong[language]}
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#B58E43]">
            ·
          </span>
          <span className="whitespace-nowrap">
            {WEDDING_CONFIG.venue.name}, {WEDDING_CONFIG.venue.postcode}
          </span>
        </div>
      </div>

      {/* Unboxed panoramic watercolour illustration blended directly into the aged-paper texture */}
      <figure className="mt-5 sm:mt-6 max-w-4xl mx-auto">
        {imageError ? (
          <div className="w-full py-16 px-8 text-center rounded-xl border border-[#DECBA8] bg-[#F4EDE0]/60">
            <span className="font-serif text-3xl text-[#8C6723]">
              {WEDDING_CONFIG.couple.monogram}
            </span>
            <p className="mt-2 font-serif italic text-lg text-[#4F4035]">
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
        <figcaption className="mt-1 text-xs font-serif italic text-[#7D6031] text-center">
          {copy.hero.estateCaption}
        </figcaption>
      </figure>

      {/* Personal note from the couple */}
      <p className="mt-6 sm:mt-7 max-w-2xl mx-auto text-center font-serif italic text-lg sm:text-[1.22rem] leading-relaxed text-[#4F4035]">
        {copy.hero.personalNote}
      </p>

      {/* Full-width editorial summary strip below hero */}
      <div className="mt-7 sm:mt-8 pt-7 border-t border-[#DECBA8] grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 text-center sm:text-left">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#8C6723]">
            {copy.hero.theDateLabel}
          </p>
          <p className="mt-1.5 font-serif text-xl sm:text-2xl text-[#2B211B]">
            {WEDDING_CONFIG.date.displayLong[language]}
          </p>
        </div>
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#8C6723]">
            {copy.hero.theVenueLabel}
          </p>
          <p className="mt-1.5 font-serif text-xl sm:text-2xl text-[#2B211B]">
            {WEDDING_CONFIG.venue.name} · {WEDDING_CONFIG.venue.postcode}
          </p>
        </div>
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#8C6723]">
            {copy.hero.arrivalLabel}
          </p>
          <p className="mt-1.5 font-serif text-xl sm:text-2xl text-[#2B211B] tabular-nums">
            {arrivalDisplay}
          </p>
        </div>
      </div>
    </section>
  );
}
