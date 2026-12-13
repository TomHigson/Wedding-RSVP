import { ExternalLink } from 'lucide-react';
import carSketch from '../assets/icons/car.webp';
import trainSketch from '../assets/icons/train.webp';
import { getCopy } from '../data/translations';
import {
  WEDDING_CONFIG,
  type LanguageCode,
} from '../data/weddingData';
import { BotanicalDivider } from './BotanicalParallax';
import { CharacterScene } from './CharacterScene';
import { WatercolourFlourish } from './WatercolourFlourish';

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
      className="scroll-mt-20 relative max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-10 sm:pb-14"
    >
      <BotanicalDivider label={copy.travel.divider} />

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="relative lg:col-span-5">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.16] text-[#2B211B]">
            {copy.travel.heading}
          </h2>
          <p className="mt-4 text-[15px] sm:text-base leading-[1.7] text-[#3E3128]">
            {copy.travel.intro}
          </p>

          <div className="mt-6 pt-5 border-t border-[#CFA95B]/65 text-[15px] text-[#5A4A3D] space-y-1.5">
            <p className="font-semibold text-[#2B211B]">
              {WEDDING_CONFIG.venue.name}
            </p>
            <p>{WEDDING_CONFIG.venue.fullAddress}</p>
          </div>
        </div>

        {/* Embedded Google Maps iframe + directions */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative">
            <WatercolourFlourish
              variant="gallery-splodge"
              testId="flourish-travel-map-top"
              className="absolute -top-9 -right-7 sm:-top-11 sm:-right-10 w-[200px] sm:w-[260px] max-w-[60vw] h-auto opacity-78 rotate-6 z-0"
            />
            <WatercolourFlourish
              variant="portrait-bloom"
              testId="flourish-travel-map-bottom"
              className="absolute -bottom-8 -left-6 sm:-bottom-10 sm:-left-10 w-[195px] sm:w-[250px] max-w-[58vw] h-auto opacity-74 -scale-x-100 -rotate-6 z-0"
            />
            <div className="relative z-10 w-full aspect-[16/10] rounded-xl overflow-hidden border border-[#CFA95B] ring-1 ring-[#DFBE72]/35 bg-[#E7DCC7] shadow-xs">
              <iframe
                title={copy.travel.mapTitle}
                src={WEDDING_CONFIG.venue.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
              />
            </div>
          </div>
          <div className="relative z-10 flex items-center justify-end text-[15px]">
            <a
              href={WEDDING_CONFIG.venue.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 py-1 font-medium text-[#7E2326] hover:text-[#631A1D] underline underline-offset-4 whitespace-nowrap"
            >
              {copy.travel.openMaps}
              <ExternalLink className="w-3.5 h-3.5 text-[#7A571A]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Humorous Character Vignette 3 between Venue Map and Travel Directions */}
      <CharacterScene
        sceneId={3}
        language={language}
        className="mt-10 mb-8 sm:mt-12 sm:mb-10 px-0!"
      />

      {/* Detailed Travel Grid */}
      <div>
        <div className="gold-foil-rule w-full" aria-hidden="true" />
        <div className="pt-12 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <div>
            <div className="flex items-center gap-3">
              <img
                src={trainSketch}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-12 h-12 sm:w-14 sm:h-14 -my-1.5 object-contain watercolour-spot-blend select-none pointer-events-none shrink-0"
              />
              <h3 className="font-serif text-2xl sm:text-[1.6rem] text-[#2B211B]">
                {copy.travel.byTrain}
              </h3>
            </div>
            <p className="mt-3 text-[15px] font-semibold text-[#2B211B]">
              {WEDDING_CONFIG.venue.trainStation.name[language]}{' '}
              <span className="text-[#A27727]" aria-hidden="true">
                ·
              </span>{' '}
              {WEDDING_CONFIG.venue.trainStation.distance[language]}
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-[#3E3128]">
              {WEDDING_CONFIG.venue.trainStation.routeDetails[language]}
            </p>
            <div className="mt-4 pt-3.5 border-t border-[#CFA95B]/45">
              <p className="text-sm font-semibold text-[#7E2326]">
                {copy.travel.walkingHeading}
              </p>
              <p className="mt-1 text-[15px] leading-relaxed text-[#3E3128]">
                {WEDDING_CONFIG.venue.trainStation.walkingNote[language]}
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3">
              <img
                src={carSketch}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-12 h-12 sm:w-14 sm:h-14 -my-1.5 object-contain watercolour-spot-blend select-none pointer-events-none shrink-0"
              />
              <h3 className="font-serif text-2xl sm:text-[1.6rem] text-[#2B211B]">
                {copy.travel.byCar}
              </h3>
            </div>
            <p className="mt-3 text-[15px] font-semibold text-[#2B211B]">
              {copy.travel.satNavLabel} {WEDDING_CONFIG.venue.postcode}
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-[#3E3128]">
              {WEDDING_CONFIG.venue.parkingNote[language]}
            </p>
            <div className="mt-4 pt-3.5 border-t border-[#CFA95B]/45">
              <p className="text-sm font-semibold text-[#7E2326]">
                {copy.travel.taxisHeading}
              </p>
              <p className="mt-1 text-[15px] leading-relaxed text-[#3E3128]">
                {WEDDING_CONFIG.venue.trainStation.taxiTip[language]}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
