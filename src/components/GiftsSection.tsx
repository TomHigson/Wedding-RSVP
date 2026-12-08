import { ExternalLink, Gift } from 'lucide-react';
import { getCopy } from '../data/translations';
import { WEDDING_CONFIG, type LanguageCode } from '../data/weddingData';
import { BotanicalDivider } from './BotanicalParallax';

interface GiftsSectionProps {
  language: LanguageCode;
}

export function GiftsSection({ language }: GiftsSectionProps) {
  const copy = getCopy(language);
  const rawUrl = WEDDING_CONFIG.gifts.honeymoonFundUrl.trim();
  const hasFundUrl = rawUrl.length > 0;

  return (
    <section
      id="gifts"
      data-testid="gifts-section"
      className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
    >
      <BotanicalDivider label={copy.gifts.divider} />

      <div className="mt-12 max-w-2xl mx-auto text-center">
        <div
          aria-hidden="true"
          className="w-11 h-11 mx-auto rounded-full bg-[#F4EDE0] border border-[#D4BF96] text-[#A47C30] flex items-center justify-center"
        >
          <Gift className="w-5 h-5" />
        </div>

        <h2 className="mt-5 font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.16] text-[#2B211B]">
          {copy.gifts.heading}
        </h2>

        <p className="mt-4 text-[15px] sm:text-base leading-[1.82] text-[#4F4035]">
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
            className={`inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium rounded-md transition-colors whitespace-nowrap shadow-xs ${
              hasFundUrl
                ? 'text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D]'
                : 'text-[#FAF6EC] bg-[#7E2326]/75 hover:bg-[#7E2326]/85 cursor-not-allowed'
            }`}
          >
            {copy.gifts.ctaLabel}
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          {!hasFundUrl && (
            <p className="text-xs font-serif italic text-[#7D6031]">
              {copy.gifts.comingSoonNote}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
