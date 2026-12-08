import arrivalIllustration from '../assets/itinerary/arrival.webp';
import breakfastIllustration from '../assets/itinerary/breakfast.webp';
import cakeDanceIllustration from '../assets/itinerary/cake.webp';
import canapesIllustration from '../assets/itinerary/canapes.webp';
import carriagesIllustration from '../assets/itinerary/carriages.webp';
import ceremonyIllustration from '../assets/itinerary/ceremony.webp';
import grazingIllustration from '../assets/itinerary/grazing.webp';
import morningBreakfastIllustration from '../assets/itinerary/morning-breakfast.webp';
import musicIllustration from '../assets/itinerary/music.webp';
import roomsIllustration from '../assets/itinerary/rooms.webp';
import twilightIllustration from '../assets/itinerary/twilight.webp';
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
  morning_breakfast: morningBreakfastIllustration,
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
        <p className="mt-3 text-base sm:text-[17px] leading-relaxed text-[#5A4A3D]">
          {copy.timetable.subtitle}
        </p>
      </div>

      {/* Compact editorial timetable with simple watercolour icons on the left before the schedule text */}
      <div className="mt-10">
        <div className="gold-foil-rule w-full" aria-hidden="true" />
        <ol className="divide-y divide-[#CFA95B]/45">
          {events.map((item) => {
            const illustrationSrc = ITINERARY_ILLUSTRATIONS[item.illustration];

            return (
              <li
                key={`${inviteType}-${item.time}-${item.title.en}`}
                className={item.dayBanner ? 'pt-7 pb-5 sm:pt-8 sm:pb-6' : 'py-5 sm:py-6'}
              >
                {item.dayBanner && (
                  <p className="mb-3 text-sm font-semibold tracking-[0.14em] uppercase text-[#7A571A]">
                    {item.dayBanner[language]}
                  </p>
                )}
                <div className="grid grid-cols-[64px_1fr] sm:grid-cols-[76px_108px_1fr] lg:grid-cols-[84px_120px_1fr] gap-x-4 sm:gap-x-6 items-center">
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
                      <span className="font-serif text-2xl sm:text-[1.85rem] text-[#7A571A] font-semibold tabular-nums">
                        {item.time}
                      </span>
                    </div>
                    <div className="mt-0.5 sm:mt-0 min-w-0">
                      <h3 className="font-serif text-2xl sm:text-[1.65rem] font-medium text-[#2B211B]">
                        {item.title[language]}
                      </h3>
                      <p className="mt-1 text-sm sm:text-base font-medium tracking-wide text-[#7A571A]">
                        {item.location[language]}
                      </p>
                      {item.note && (
                        <p className="mt-1.5 text-base leading-relaxed text-[#3E3128] max-w-2xl">
                          {item.note[language]}
                        </p>
                      )}
                    </div>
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
