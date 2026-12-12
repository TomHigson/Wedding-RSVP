import { ExternalLink, Gift } from 'lucide-react';
import { getCopy } from '../data/translations';
import { WEDDING_CONFIG, type LanguageCode } from '../data/weddingData';
import { BotanicalDivider } from './BotanicalParallax';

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
      className={`relative z-10 max-w-4xl mx-auto px-5 sm:px-8 scroll-mt-20 ${
        embedded ? 'py-10 sm:py-14' : 'py-14 sm:py-20'
      }`}
    >
      <BotanicalDivider label={copy.gifts.divider} />

      <div className="mt-12 max-w-2xl mx-auto text-center">
        <div
          aria-hidden="true"
          className="w-12 h-12 mx-auto rounded-full bg-gradient-to-b from-[#FCF7EA] to-[#F3E6C8] border border-[#CFA95B] ring-2 ring-[#DFBE72]/35 text-[#7A571A] flex items-center justify-center shadow-xs"
        >
          <Gift className="w-5 h-5" />
        </div>

        <h2 className="mt-5 font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.16] text-[#2B211B]">
          {copy.gifts.heading}
        </h2>

        <p className="mt-4 text-[15.5px] sm:text-[16.5px] leading-[1.78] text-[#3E3128]">
          {copy.gifts.body}
        </p>

        <div className="mt-7 flex flex-col items-center gap-2.5">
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
            className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 text-[15px] font-medium rounded-md transition-colors whitespace-nowrap shadow-xs ring-1 ring-[#CFA95B]/55 ${
              hasFundUrl
                ? 'text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D]'
                : 'text-[#FAF6EC] bg-[#7E2326]/85 hover:bg-[#7E2326]/90 cursor-not-allowed'
            }`}
          >
            {copy.gifts.ctaLabel}
            <ExternalLink className="w-4 h-4 text-[#E8CD89]" aria-hidden="true" />
          </a>

          {!hasFundUrl && (
            <p
              className={`text-[14.5px] font-serif ${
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
