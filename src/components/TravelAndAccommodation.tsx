import { ExternalLink, Train, Car, BedDouble } from 'lucide-react';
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
 * Venue details, map, transport, and on-site stay — rendered exclusively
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
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#4F4035]">
            {copy.travel.intro}
          </p>

          <div className="mt-6 pt-5 border-t border-[#D6C29C] text-sm text-[#6F5D4D] space-y-1.5">
            <p className="font-medium text-[#2B211B]">
              {WEDDING_CONFIG.venue.name}
            </p>
            <p>{WEDDING_CONFIG.venue.fullAddress}</p>
          </div>
        </div>

        {/* Embedded Google Maps iframe + directions */}
        <div className="lg:col-span-7 space-y-4">
          <div className="w-full aspect-[16/10] rounded-xl overflow-hidden border border-[#CEB689] bg-[#E7DCC7]">
            <iframe
              title={copy.travel.mapTitle}
              src={WEDDING_CONFIG.venue.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full border-0"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-[#4F4035]">
              {WEDDING_CONFIG.venue.fullAddress}
            </span>
            <a
              href={WEDDING_CONFIG.venue.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#7E2326] hover:text-[#631A1D] hover:underline whitespace-nowrap"
            >
              {copy.travel.openMaps}
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Detailed Travel & On-Site Stay Grid */}
      <div className="mt-14 pt-12 border-t border-[#D6C29C]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 text-[#A47C30]">
              <Train className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3 className="font-serif text-2xl text-[#2B211B]">
                {copy.travel.byTrain}
              </h3>
            </div>
            <p className="mt-3 text-sm font-medium text-[#2B211B]">
              {WEDDING_CONFIG.venue.trainStation.name[language]} ·{' '}
              {WEDDING_CONFIG.venue.trainStation.distance[language]}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#4F4035]">
              {WEDDING_CONFIG.venue.trainStation.routeDetails[language]}
            </p>
            <div className="mt-3 pt-3 border-t border-[#DFD0B5]">
              <p className="text-xs font-medium text-[#7E2326]">
                {copy.travel.walkingHeading}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#4F4035]">
                {WEDDING_CONFIG.venue.trainStation.walkingNote[language]}
              </p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#6F5D4D]">
              {WEDDING_CONFIG.venue.trainStation.taxiTip[language]}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-[#A47C30]">
              <Car className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3 className="font-serif text-2xl text-[#2B211B]">
                {copy.travel.byCar}
              </h3>
            </div>
            <p className="mt-3 text-sm font-medium text-[#2B211B]">
              {copy.travel.satNavLabel} {WEDDING_CONFIG.venue.postcode}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#4F4035]">
              {WEDDING_CONFIG.venue.parkingNote[language]}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-[#A47C30]">
              <BedDouble className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3 className="font-serif text-2xl text-[#2B211B]">
                {copy.travel.stayingAtVenue}
              </h3>
            </div>
            <p className="mt-3 text-sm font-medium text-[#2B211B]">
              {copy.travel.overnightAvailable}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#4F4035]">
              {WEDDING_CONFIG.venue.overnightVenueNote[language]}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
