import arrivalIllustration from '../assets/images/itinerary_simple_arrival_1796732481299.jpg';
import breakfastIllustration from '../assets/images/itinerary_simple_breakfast_1796732486078.jpg';
import cakeDanceIllustration from '../assets/images/itinerary_simple_cake_1796732521667.jpg';
import canapesIllustration from '../assets/images/itinerary_simple_canapes_1796732484691.jpg';
import carriagesIllustration from '../assets/images/itinerary_simple_carriages_1796732524128.jpg';
import ceremonyIllustration from '../assets/images/itinerary_simple_ceremony_1796732493225.jpg';
import grazingIllustration from '../assets/images/itinerary_simple_grazing_1796732526013.jpg';
import musicIllustration from '../assets/images/itinerary_simple_music_1796732523445.jpg';
import roomsIllustration from '../assets/images/itinerary_simple_rooms_1796732485537.jpg';
import twilightIllustration from '../assets/images/itinerary_simple_twilight_1796732520424.jpg';
import { getCopy } from '../data/translations';
import {
  WEDDING_CONFIG,
  type InviteType,
  type ItineraryIllustrationId,
  type LanguageCode,
} from '../data/weddingData';
import { BotanicalDivider } from './BotanicalParallax';

const ITINERARY_ILLUSTRATIONS: Record<ItineraryIllustrationId, string> = {
  arrival: arrivalIllustration,
  ceremony: ceremonyIllustration,
  canapes: canapesIllustration,
  rooms: roomsIllustration,
  breakfast: breakfastIllustration,
  twilight: twilightIllustration,
  cake_dance: cakeDanceIllustration,
  music: musicIllustration,
  grazing: grazingIllustration,
  carriages: carriagesIllustration,
};

interface TimetableSectionProps {
  inviteType: InviteType;
  language: LanguageCode;
}

export function TimetableSection({
  inviteType,
  language,
}: TimetableSectionProps) {
  const copy = getCopy(language);
  const events = WEDDING_CONFIG.timetables[inviteType];

  return (
    <section
      id="schedule"
      className="relative max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
    >
      <BotanicalDivider label={copy.timetable.divider} />

      <div className="mt-12 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.16] text-[#2B211B]">
          {copy.timetable.heading}
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-[#6F5D4D]">
          {copy.timetable.subtitle}
        </p>
      </div>

      {/* Compact editorial timetable with simple watercolour icons on the left before the schedule text */}
      <div className="mt-10 border-t border-[#D6C29C]">
        <ol className="divide-y divide-[#DFD0B5]">
          {events.map((item) => {
            const illustrationSrc = ITINERARY_ILLUSTRATIONS[item.illustration];

            return (
              <li
                key={`${inviteType}-${item.time}-${item.title.en}`}
                className="py-4 sm:py-5 grid grid-cols-[64px_1fr] sm:grid-cols-[76px_100px_1fr] lg:grid-cols-[84px_112px_1fr] gap-x-4 sm:gap-x-6 items-center"
              >
                <div
                  aria-hidden="true"
                  className="flex items-center justify-center shrink-0"
                >
                  <img
                    src={illustrationSrc}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-16 h-16 sm:w-[72px] sm:h-[72px] lg:w-[78px] lg:h-[78px] -my-1.5 sm:-my-2 object-contain watercolour-spot-blend select-none pointer-events-none"
                  />
                </div>

                <div className="min-w-0 sm:contents">
                  <div className="sm:self-center">
                    <span className="font-serif text-2xl sm:text-[1.7rem] text-[#8C6723] tabular-nums">
                      {item.time}
                    </span>
                  </div>
                  <div className="mt-0.5 sm:mt-0 min-w-0">
                    <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#2B211B]">
                      {item.title[language]}
                    </h3>
                    <p className="mt-0.5 text-xs sm:text-sm tracking-wide text-[#7D6031]">
                      {item.location[language]}
                    </p>
                    {item.note && (
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4F4035] max-w-2xl">
                        {item.note[language]}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
