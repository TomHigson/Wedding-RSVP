import { ExternalLink } from 'lucide-react';
import giftSketch from '../assets/icons/gift.webp';
import { getCopy } from '../data/translations';
import { WEDDING_CONFIG, type LanguageCode } from '../data/weddingData';
import { BotanicalDivider } from './BotanicalParallax';
import { GoldGlitterOverlay } from './GoldGlitterOverlay';
import { WatercolourFlourish } from './WatercolourFlourish';

interface GiftsSectionProps {
  language: LanguageCode;
  embedded?: boolean;
}

export function GiftsSection({
  language,
  embedded = false,
}: GiftsSectionProps) {
  const copy = getCopy(language);
  const rawUrl = WEDDING_CONFIG.gifts.honeymoonFundUrl.trim();
  const hasFundUrl = rawUrl.length > 0;

  return (
    <section
      id="gifts"
      data-testid="gifts-section"
      className={`relative max-w-4xl mx-auto px-5 sm:px-8 scroll-mt-20 ${
        embedded ? 'py-10 sm:py-14' : 'py-14 sm:py-20'
      }`}
    >
      <BotanicalDivider label={copy.gifts.divider} />

      <div className="mt-12 max-w-2xl mx-auto text-center">
        <div className="relative inline-flex items-center justify-center">
          <WatercolourFlourish
            variant="seconds-halo"
            testId="flourish-gifts-emblem"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[134px] sm:w-[152px] h-auto opacity-88"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[82px] sm:w-[94px] aspect-square rounded-full bg-[radial-gradient(circle,rgba(250,246,240,0.88)_0%,rgba(250,246,240,0.68)_42%,rgba(250,246,240,0.24)_66%,rgba(250,246,240,0)_85%)]"
          />
          <img
            src={giftSketch}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="relative w-[72px] h-[72px] sm:w-[82px] sm:h-[82px] object-contain watercolour-spot-blend select-none pointer-events-none"
          />
        </div>

        <h2 className="mt-5 font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.16] text-[#2B211B]">
          {copy.gifts.heading}
        </h2>

        <p className="mt-4 text-[15.5px] sm:text-[16.5px] leading-[1.78] text-[#3E3128]">
          {copy.gifts.body}
        </p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="relative inline-flex items-center justify-center">
            <WatercolourFlourish
              variant="cta-sweep"
              testId="flourish-gifts-cta"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[390px] sm:w-[495px] max-w-[96vw] h-auto opacity-95 z-0"
            />
            <GoldGlitterOverlay
              variant="cta-sweep"
              testId="glitter-gifts-cta"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[390px] sm:w-[495px] max-w-[96vw] h-auto z-[5]"
            />
            <a
              href={hasFundUrl ? rawUrl : '#'}
              target={hasFundUrl ? '_blank' : undefined}
              rel={hasFundUrl ? 'noopener noreferrer' : undefined}
              aria-disabled={hasFundUrl ? undefined : true}
              onClick={
                hasFundUrl
                  ? undefined
                  : (event) => {
                      event.preventDefault();
                    }
              }
              data-testid="honeymoon-fund-link"
              className={`relative z-10 inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 text-[15px] font-medium rounded-md transition-colors whitespace-nowrap shadow-xs ring-1 ring-[#CFA95B]/55 ${
                hasFundUrl
                  ? 'text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D]'
                  : 'text-[#FAF6EC] bg-[#7E2326]/85 hover:bg-[#7E2326]/90 cursor-not-allowed'
              }`}
            >
              {copy.gifts.ctaLabel}
              <ExternalLink className="w-4 h-4 text-[#E8CD89]" aria-hidden="true" />
            </a>
          </div>

          {!hasFundUrl && (
            <p
              className={`relative z-10 text-[14.5px] font-serif ${
                language === 'yue' ? 'not-italic' : 'italic'
              } text-[#7A571A]`}
            >
              {copy.gifts.comingSoonNote}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
