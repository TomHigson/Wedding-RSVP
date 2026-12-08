import { ExternalLink, Train, Car } from 'lucide-react';
import { getCopy } from '../data/translations';
import {
  WEDDING_CONFIG,
  type LanguageCode,
} from '../data/weddingData';
import { BotanicalDivider } from './BotanicalParallax';

interface TravelAndAccommodationProps {
  language: LanguageCode;
}

/**
 * Venue details, map, and transport — rendered exclusively
 * for guests who have identified themselves with a valid invitation code.
 */
export function TravelAndAccommodation({
  language,
}: TravelAndAccommodationProps) {
  const copy = getCopy(language);

  return (
    <section
      id="travel"
      className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
    >
      <BotanicalDivider label={copy.travel.divider} />

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-5">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.16] text-[#2B211B]">
            {copy.travel.heading}
          </h2>
          <p className="mt-4 text-base sm:text-[17px] leading-[1.75] text-[#3E3128]">
            {copy.travel.intro}
          </p>

          <div className="mt-6 pt-5 border-t border-[#CFA95B]/65 text-base text-[#5A4A3D] space-y-1.5">
            <p className="font-semibold text-[#2B211B]">
              {WEDDING_CONFIG.venue.name}
            </p>
            <p>{WEDDING_CONFIG.venue.fullAddress}</p>
          </div>
        </div>

        {/* Embedded Google Maps iframe + directions */}
        <div className="lg:col-span-7 space-y-4">
          <div className="w-full aspect-[16/10] rounded-xl overflow-hidden border border-[#CFA95B] ring-1 ring-[#DFBE72]/35 bg-[#E7DCC7] shadow-xs">
            <iframe
              title={copy.travel.mapTitle}
              src={WEDDING_CONFIG.venue.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full border-0"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-base">
            <span className="text-[#3E3128]">
              {WEDDING_CONFIG.venue.fullAddress}
            </span>
            <a
              href={WEDDING_CONFIG.venue.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 py-1.5 font-semibold text-[#7E2326] hover:text-[#631A1D] underline underline-offset-4 whitespace-nowrap"
            >
              {copy.travel.openMaps}
              <ExternalLink className="w-4 h-4 text-[#7A571A]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Detailed Travel Grid */}
      <div className="mt-14">
        <div className="gold-foil-rule w-full" aria-hidden="true" />
        <div className="pt-12 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <div>
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-gradient-to-b from-[#FCF7EA] to-[#F3E6C8] border border-[#CFA95B] text-[#7A571A] flex items-center justify-center shrink-0">
                <Train className="w-4 h-4" aria-hidden="true" />
              </span>
              <h3 className="font-serif text-2xl sm:text-[1.75rem] text-[#2B211B]">
                {copy.travel.byTrain}
              </h3>
            </div>
            <p className="mt-3 text-base font-semibold text-[#2B211B]">
              {WEDDING_CONFIG.venue.trainStation.name[language]}{' '}
              <span className="text-[#A27727]" aria-hidden="true">
                ·
              </span>{' '}
              {WEDDING_CONFIG.venue.trainStation.distance[language]}
            </p>
            <p className="mt-2 text-base leading-[1.75] text-[#3E3128]">
              {WEDDING_CONFIG.venue.trainStation.routeDetails[language]}
            </p>
            <div className="mt-4 pt-3.5 border-t border-[#CFA95B]/45">
              <p className="text-sm sm:text-base font-semibold text-[#7E2326]">
                {copy.travel.walkingHeading}
              </p>
              <p className="mt-1.5 text-base leading-[1.75] text-[#3E3128]">
                {WEDDING_CONFIG.venue.trainStation.walkingNote[language]}
              </p>
            </div>
            <p className="mt-3.5 text-sm sm:text-[15px] leading-relaxed text-[#5A4A3D]">
              {WEDDING_CONFIG.venue.trainStation.taxiTip[language]}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-gradient-to-b from-[#FCF7EA] to-[#F3E6C8] border border-[#CFA95B] text-[#7A571A] flex items-center justify-center shrink-0">
                <Car className="w-4 h-4" aria-hidden="true" />
              </span>
              <h3 className="font-serif text-2xl sm:text-[1.75rem] text-[#2B211B]">
                {copy.travel.byCar}
              </h3>
            </div>
            <p className="mt-3 text-base font-semibold text-[#2B211B]">
              {copy.travel.satNavLabel} {WEDDING_CONFIG.venue.postcode}
            </p>
            <p className="mt-2 text-base leading-[1.75] text-[#3E3128]">
              {WEDDING_CONFIG.venue.parkingNote[language]}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
