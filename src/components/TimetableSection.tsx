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
import { getCopy } from '../data/translations';
import {
  WEDDING_CONFIG,
  type InviteType,
  type ItineraryIllustrationId,
  type LanguageCode,
} from '../data/weddingData';
import { BotanicalDivider } from './BotanicalParallax';
import { GoldGlitterOverlay } from './GoldGlitterOverlay';
import { WatercolourFlourish } from './WatercolourFlourish';

const ITINERARY_ILLUSTRATIONS: Record<ItineraryIllustrationId, string> = {
  arrival: arrivalIllustration,
  ceremony: ceremonyIllustration,
  canapes: canapesIllustration,
  rooms: roomsIllustration,
  breakfast: breakfastIllustration,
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
      className="scroll-mt-20 relative max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-8 sm:pb-10"
    >
      <BotanicalDivider label={copy.timetable.divider} />

      <div className="mt-12 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.16] text-[#2B211B]">
          {copy.timetable.heading}
        </h2>
        <p className="mt-2.5 text-[15px] sm:text-base leading-relaxed text-[#5A4A3D]">
          {copy.timetable.subtitle}
        </p>
      </div>

      {/* Compact editorial timetable with simple watercolour icons on the left before the schedule text */}
      <div className="mt-10">
        <div className="gold-foil-rule w-full" aria-hidden="true" />
        <ol className="divide-y divide-[#CFA95B]/45">
          {events.map((item) => {
            const illustrationSrc = ITINERARY_ILLUSTRATIONS[item.illustration];
            const isCeremony = item.illustration === 'ceremony';

            return (
              <li
                key={`${inviteType}-${item.time}-${item.title.en}`}
                data-testid={isCeremony ? 'timetable-ceremony-row' : undefined}
                className={`relative ${
                  item.dayBanner
                    ? 'pt-6 pb-4 sm:pt-7 sm:pb-5'
                    : isCeremony
                    ? 'py-6 sm:py-8'
                    : 'py-4 sm:py-5'
                }`}
              >
                {item.dayBanner && (
                  <p className="relative mb-3 text-[13px] sm:text-sm font-medium tracking-[0.16em] uppercase text-[#7A571A]">
                    {item.dayBanner[language]}
                  </p>
                )}
                <div className="relative grid grid-cols-[64px_1fr] sm:grid-cols-[76px_104px_1fr] lg:grid-cols-[84px_116px_1fr] gap-x-4 sm:gap-x-6 items-center">
                  <div
                    aria-hidden="true"
                    className="relative flex items-center justify-center shrink-0"
                  >
                    {isCeremony && (
                      <>
                        <WatercolourFlourish
                          variant="rings-splat"
                          loading="eager"
                          testId="flourish-ceremony-rings"
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[114px] sm:w-[134px] lg:w-[148px] max-w-none h-auto opacity-88 z-0"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[82px] sm:w-[94px] lg:w-[102px] aspect-square rounded-full bg-[radial-gradient(circle,rgba(250,246,240,0.95)_0%,rgba(250,246,240,0.8)_42%,rgba(250,246,240,0.34)_64%,rgba(250,246,240,0)_82%)] z-[1]"
                        />
                        <GoldGlitterOverlay
                          variant="rings"
                          testId="glitter-ceremony-rings"
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120px] sm:w-[140px] lg:w-[154px] max-w-none h-auto z-[2]"
                        />
                      </>
                    )}
                    <img
                      src={illustrationSrc}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={`relative z-10 w-16 h-16 sm:w-[72px] sm:h-[72px] lg:w-[78px] lg:h-[78px] -my-1.5 sm:-my-2 object-contain watercolour-spot-blend select-none pointer-events-none ${
                        isCeremony ? 'contrast-[1.24] saturate-[1.2]' : ''
                      }`}
                    />
                  </div>

                  <div className="min-w-0 sm:contents">
                    <div className="sm:self-center">
                      <span className="font-serif text-2xl sm:text-[1.78rem] text-[#7A571A] font-medium tabular-nums">
                        {item.time}
                      </span>
                    </div>
                    <div className="mt-0.5 sm:mt-0 min-w-0">
                      <h3 className="font-serif text-[1.35rem] sm:text-[1.55rem] font-medium text-[#2B211B]">
                        {item.title[language]}
                      </h3>
                      <p className="mt-0.5 text-[13.5px] sm:text-[15px] font-medium tracking-wide text-[#7A571A]">
                        {item.location[language]}
                      </p>
                      {item.note && (
                        <p className="mt-1.5 text-[15px] leading-relaxed text-[#3E3128] max-w-2xl">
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
