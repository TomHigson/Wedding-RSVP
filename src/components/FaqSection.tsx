import { useState } from 'react';
import { ChevronDown, ExternalLink, MapPin } from 'lucide-react';
import bedSketch from '../assets/icons/bed.webp';
import { getCopy } from '../data/translations';
import {
  WEDDING_CONFIG,
  type InviteType,
  type LanguageCode,
} from '../data/weddingData';
import type { ViewId } from '../utils/navigation';
import { BotanicalDivider } from './BotanicalParallax';
import { CharacterScene } from './CharacterScene';
import { DressCodeSection } from './DressCodeSection';
import { GiftsSection } from './GiftsSection';
import { GoldGlitterOverlay } from './GoldGlitterOverlay';
import { WatercolourFlourish } from './WatercolourFlourish';

interface FaqSectionProps {
  inviteType: InviteType;
  language: LanguageCode;
  onNavigateView: (view: ViewId) => void;
}

/**
 * Dedicated FAQ view uniting Dress Code, Wedding Gifts, Staying at Cantley House,
 * Other Nearby Hotel Options, and an extensible More Questions section.
 */
export function FaqSection({
  inviteType,
  language,
  onNavigateView,
}: FaqSectionProps) {
  const copy = getCopy(language);
  const isEvening = inviteType === 'evening';
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>(() => {
    const firstId = WEDDING_CONFIG.faq.items[0]?.id;
    return firstId ? { [firstId]: true } : {};
  });

  const toggleFaqItem = (id: string) => {
    setOpenFaqIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const scrollToSubSection = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const jumpLinks = [
    { id: 'faq-dress-code', label: copy.faq.jumpDressCode },
    { id: 'faq-gifts', label: copy.faq.jumpGifts },
    { id: 'faq-accommodation', label: copy.faq.jumpCantleyStay },
    { id: 'faq-other-hotels', label: copy.faq.jumpOtherHotels },
    { id: 'faq-more', label: copy.faq.jumpMoreQuestions },
  ];

  return (
    <div data-testid="faq-view" className="relative">
      {/* FAQ View Header & Quiet Typographic Quick-Jump Index */}
      <section className="scroll-mt-20 max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-4">
        <div className="relative text-center max-w-2xl mx-auto">
          <WatercolourFlourish
            variant="ceremony-ribbon"
            loading="eager"
            testId="flourish-faq-header"
            className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[58%] w-[110%] max-w-[680px] h-auto opacity-62 z-0"
          />
          <p className="relative z-10 text-[13px] sm:text-sm tracking-[0.2em] uppercase text-[#7A571A] font-medium">
            {copy.faq.divider}
          </p>
          <div className="relative mt-2.5">
            <WatercolourFlourish
              variant="ceremony-ribbon"
              loading="eager"
              testId="flourish-faq-header-mobile"
              className="sm:hidden absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[112%] max-w-[360px] h-auto opacity-62 z-0"
            />
            <h1 className="relative z-10 font-serif text-4xl sm:text-5xl text-[#2B211B]">
              {copy.faq.heading}
            </h1>
          </div>
          <p className="relative z-10 mt-3.5 text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#3E3128]">
            {copy.faq.intro}
          </p>

          <nav
            aria-label={copy.faq.jumpNavAria}
            className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[14.5px] sm:text-[15px] text-[#5A4A3D]"
          >
            {jumpLinks.map((item, idx) => (
              <span key={item.id} className="inline-flex items-center gap-3">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#C49A3E]">
                    ·
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => scrollToSubSection(item.id)}
                  className="py-1.5 font-medium text-[#3E3128] hover:text-[#7E2326] underline-offset-4 hover:underline transition-colors whitespace-nowrap cursor-pointer"
                >
                  {item.label}
                </button>
              </span>
            ))}
          </nav>
        </div>
      </section>

      {/* 1. Dress Code */}
      <div id="faq-dress-code" className="scroll-mt-24">
        <DressCodeSection language={language} embedded />
      </div>

      <CharacterScene
        sceneId={6}
        language={language}
        className="-my-2 sm:-my-4"
      />

      {/* 2. Wedding Gifts */}
      <div id="faq-gifts" className="scroll-mt-24">
        <GiftsSection language={language} embedded />
      </div>

      <CharacterScene
        sceneId={7}
        language={language}
        className="-my-2 sm:-my-4"
      />

      {/* 3. Staying at Cantley House (Accommodation Details) */}
      <section
        id="faq-accommodation"
        data-testid="faq-accommodation-section"
        className="scroll-mt-24 max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16"
      >
        <BotanicalDivider label={copy.faq.stayDivider} />

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left editorial details list */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3.5">
              <img
                src={bedSketch}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-13 h-13 sm:w-15 sm:h-15 -my-1.5 object-contain watercolour-spot-blend select-none pointer-events-none shrink-0"
              />
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.16] text-[#2B211B]">
                {copy.faq.stayHeading}
              </h2>
            </div>

            <p className="mt-4 text-[15.5px] sm:text-[16.5px] leading-[1.75] text-[#3E3128] max-w-2xl">
              {copy.faq.stayIntro}
            </p>

            <dl className="mt-7 divide-y divide-[#CFA95B]/45 border-t border-b border-[#CFA95B]/45">
              <div className="py-4 sm:py-5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4">
                <dt className="sm:col-span-4 text-[13.5px] uppercase tracking-[0.14em] font-medium text-[#7A571A] pt-0.5">
                  {copy.faq.stayRateLabel}
                </dt>
                <dd className="sm:col-span-8">
                  <p className="font-serif text-2xl text-[#2B211B] tabular-nums">
                    {copy.faq.stayRateValue}
                  </p>
                  <p className="mt-1 text-[15px] leading-relaxed text-[#3E3128]">
                    {copy.faq.stayRateDetail}
                  </p>
                </dd>
              </div>

              <div className="py-4 sm:py-5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4">
                <dt className="sm:col-span-4 text-[13.5px] uppercase tracking-[0.14em] font-medium text-[#7A571A] pt-0.5">
                  {copy.faq.stayBedsLabel}
                </dt>
                <dd className="sm:col-span-8 text-[15px] leading-relaxed text-[#3E3128]">
                  {copy.faq.stayBedsDetail}
                </dd>
              </div>

              <div className="py-4 sm:py-5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4">
                <dt className="sm:col-span-4 text-[13.5px] uppercase tracking-[0.14em] font-medium text-[#7A571A] pt-0.5">
                  {isEvening
                    ? copy.faq.stayCheckInLabelEvening
                    : copy.faq.stayCheckInLabel}
                </dt>
                <dd className="sm:col-span-8 text-[15px] leading-relaxed text-[#3E3128]">
                  {isEvening
                    ? copy.faq.stayCheckInDetailEvening
                    : copy.faq.stayCheckInDetail}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right booking instructions card */}
          <div className="relative overflow-hidden lg:col-span-5 bg-[#FDFBF7]/95 gold-card-frame rounded-xl p-6 sm:p-8">
            <h3 className="relative z-10 font-serif text-2xl sm:text-[1.6rem] text-[#7E2326]">
              {copy.faq.stayBookingNoteHeading}
            </h3>
            <p className="relative z-10 mt-3 text-[15.5px] leading-[1.72] text-[#2B211B]">
              {copy.faq.stayBookingNote}
            </p>
            <div className="relative z-10 mt-6 pt-5 border-t border-[#CFA95B]/45">
              <div className="relative inline-flex items-center justify-center w-full sm:w-auto">
                <WatercolourFlourish
                  variant="cta-sweep"
                  testId="flourish-faq-stay-cta"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[325px] sm:w-[375px] max-w-[122%] h-auto opacity-92 z-0"
                />
                <GoldGlitterOverlay
                  variant="cta-sweep"
                  testId="glitter-faq-stay-cta"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[325px] sm:w-[375px] max-w-[122%] h-auto z-[5]"
                />
                <button
                  type="button"
                  onClick={() => onNavigateView('rsvp')}
                  className="relative z-10 w-full sm:w-auto inline-flex items-center justify-center min-h-[46px] px-6 py-3 text-[15px] font-medium text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D] rounded-md ring-1 ring-[#CFA95B]/60 transition-colors cursor-pointer shadow-xs"
                >
                  {copy.faq.stayRsvpCta}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CharacterScene
        sceneId={8}
        language={language}
        className="-my-2 sm:-my-4"
      />

      {/* 4. Other Nearby Hotel Options */}
      <section
        id="faq-other-hotels"
        data-testid="faq-other-hotels-section"
        className="scroll-mt-24 max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16"
      >
        <BotanicalDivider label={copy.faq.otherHotelsDivider} />

        <div className="mt-10 max-w-2xl">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.16] text-[#2B211B]">
            {copy.faq.otherHotelsHeading}
          </h2>
          <p className="mt-3 text-[15.5px] sm:text-[16.5px] leading-[1.75] text-[#3E3128]">
            {copy.faq.otherHotelsIntro}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {WEDDING_CONFIG.accommodation.nearbyHotels.map((hotel) => (
            <article
              key={hotel.id}
              data-testid={`nearby-hotel-${hotel.id}`}
              className="flex flex-col justify-between bg-[#FDFBF7]/92 border border-[#D8C7A8] rounded-xl p-6 sm:p-7"
            >
              <div>
                <h3 className="font-serif text-2xl sm:text-[1.6rem] text-[#2B211B] leading-snug">
                  {hotel.name}
                </h3>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[14px] font-medium text-[#7A571A]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {hotel.area[language]}
                  </span>
                  <span aria-hidden="true" className="text-[#C49A3E]">
                    ·
                  </span>
                  <span className="tabular-nums">{hotel.distance[language]}</span>
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-[#3E3128]">
                  {hotel.description[language]}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E6DAC2]">
                <a
                  href={hotel.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 py-1 text-[14.5px] font-medium text-[#7E2326] hover:text-[#631A1D] underline underline-offset-4 transition-colors"
                >
                  {copy.faq.viewOnMaps}
                  <ExternalLink
                    className="w-3.5 h-3.5 text-[#7A571A]"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </article>
          ))}
        </div>

        <p
          className={`mt-6 text-[14.5px] font-serif ${
            language === 'yue' ? 'not-italic' : 'italic'
          } text-[#7A571A]`}
        >
          {copy.faq.otherHotelsDirectNote}
        </p>
      </section>

      {/* 5. Extensible More Questions Section */}
      <section
        id="faq-more"
        data-testid="faq-more-questions-section"
        className="scroll-mt-24 max-w-4xl mx-auto px-5 sm:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16"
      >
        <BotanicalDivider label={copy.faq.moreQuestionsDivider} />

        <div className="mt-10 text-center max-w-2xl mx-auto">
          <h2 className="font-serif text-3xl sm:text-4xl text-[#2B211B]">
            {copy.faq.moreQuestionsHeading}
          </h2>
          <p className="mt-2.5 text-[15px] sm:text-base leading-relaxed text-[#5A4A3D]">
            {copy.faq.moreQuestionsIntro}
          </p>
        </div>

        <div className="mt-8 bg-[#FDFBF7]/94 gold-card-frame rounded-2xl px-6 sm:px-9 py-2 divide-y divide-[#CFA95B]/45">
          {WEDDING_CONFIG.faq.items.map((item) => {
            const isOpen = Boolean(openFaqIds[item.id]);
            return (
              <div key={item.id} className="py-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  onClick={() => toggleFaqItem(item.id)}
                  className="w-full flex items-center justify-between gap-4 min-h-[56px] py-4 text-left cursor-pointer group"
                >
                  <span className="font-serif text-[1.35rem] sm:text-[1.5rem] leading-snug text-[#2B211B] group-hover:text-[#7E2326] transition-colors">
                    {item.question[language]}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#A27727] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#7E2326]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={`faq-answer-${item.id}`}
                    className="pb-5 pr-6 text-[15.5px] leading-[1.72] text-[#3E3128]"
                  >
                    {isEvening && item.eveningAnswer
                      ? item.eveningAnswer[language]
                      : item.answer[language]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
