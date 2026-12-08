import { getCopy } from '../data/translations';
import { WEDDING_CONFIG, type LanguageCode } from '../data/weddingData';
import { BotanicalDivider } from './BotanicalParallax';
import creamSplashImg from '../assets/images/swatch_cream_clean_1796731304669.jpg';
import goldSplashImg from '../assets/images/swatch_watercolour_gold_1796727383430.jpg';
import redSplashImg from '../assets/images/swatch_red_simple_1796731280823.jpg';

interface DressCodeSectionProps {
  language: LanguageCode;
}

const SWATCH_IMAGES: Record<
  string,
  { src: string; scaleClass: string; blendClass: string }
> = {
  cream: {
    src: creamSplashImg,
    scaleClass: 'p-2.5',
    blendClass: 'watercolour-blend',
  },
  gold: {
    src: goldSplashImg,
    scaleClass: '',
    blendClass: 'watercolour-swatch-blend',
  },
  red: {
    src: redSplashImg,
    scaleClass: 'p-0.5',
    blendClass: 'watercolour-swatch-blend',
  },
};

export function DressCodeSection({ language }: DressCodeSectionProps) {
  const copy = getCopy(language);

  return (
    <section
      id="dress-code"
      data-testid="dress-code-section"
      className="relative max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
    >
      <BotanicalDivider label={copy.dressCode.divider} />

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left editorial prose column */}
        <div className="lg:col-span-7 max-w-2xl">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.16] text-[#2B211B]">
            {copy.dressCode.heading}
          </h2>

          <p className="mt-5 text-[15px] sm:text-base leading-[1.82] text-[#4F4035]">
            {copy.dressCode.comfortParagraph}
          </p>

          <div className="mt-7 pt-6 border-t border-[#D6C29C]">
            <h3 className="font-serif text-xl text-[#7E2326]">
              {copy.dressCode.footwearHeading}
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#6F5D4D]">
              {copy.dressCode.footwearParagraph}
            </p>
          </div>
        </div>

        {/* Right wedding colour palette swatches */}
        <div className="lg:col-span-5 bg-[#FDFBF7]/90 border border-[#DECBA8] ring-1 ring-[#C6A052]/15 rounded-xl p-6 sm:p-8 shadow-xs">
          <h3 className="font-serif text-2xl text-[#2B211B]">
            {copy.dressCode.paletteHeading}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#6F5D4D]">
            {copy.dressCode.paletteDescription}
          </p>

          <ul
            aria-label={copy.dressCode.paletteHeading}
            data-testid="wedding-colour-swatches"
            className="mt-6 pt-5 border-t border-[#DFD0B5] flex items-center justify-center gap-4 sm:gap-7"
          >
            {WEDDING_CONFIG.dressCode.swatches.map((swatch) => {
              const asset = SWATCH_IMAGES[swatch.id];
              return (
                <li
                  key={swatch.id}
                  className="flex flex-col items-center gap-1.5"
                >
                  <img
                    src={asset.src}
                    alt=""
                    aria-hidden="true"
                    className={`w-20 h-20 sm:w-24 sm:h-24 object-contain select-none ${asset.blendClass} ${asset.scaleClass}`}
                  />
                  <span className="text-xs sm:text-sm font-medium text-[#2B211B] tracking-wide">
                    {swatch.name[language]}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
