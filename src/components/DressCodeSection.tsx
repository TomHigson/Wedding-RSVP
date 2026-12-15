import { getCopy } from '../data/translations';
import { WEDDING_CONFIG, type LanguageCode } from '../data/weddingData';
import { BotanicalDivider } from './BotanicalParallax';
import { GoldGlitterOverlay } from './GoldGlitterOverlay';
import creamSplashImg from '../assets/swatches/cream.webp';
import goldSplashImg from '../assets/swatches/gold.webp';
import redSplashImg from '../assets/swatches/red.webp';

interface DressCodeSectionProps {
  language: LanguageCode;
  embedded?: boolean;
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

export function DressCodeSection({
  language,
  embedded = false,
}: DressCodeSectionProps) {
  const copy = getCopy(language);

  return (
    <section
      id="dress-code"
      data-testid="dress-code-section"
      className={`relative max-w-6xl mx-auto px-5 sm:px-8 ${
        embedded ? 'py-10 sm:py-14' : 'py-14 sm:py-20'
      }`}
    >
      <BotanicalDivider label={copy.dressCode.divider} />

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left editorial prose column */}
        <div className="lg:col-span-7 max-w-2xl">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.16] text-[#2B211B]">
            {copy.dressCode.heading}
          </h2>

          <p className="mt-5 text-[15.5px] sm:text-[16.5px] leading-[1.78] text-[#3E3128]">
            {copy.dressCode.comfortParagraph}
          </p>

          <div className="mt-7 pt-6 border-t border-[#CFA95B]/65">
            <h3 className="font-serif text-[1.35rem] text-[#7E2326]">
              {copy.dressCode.footwearHeading}
            </h3>
            <p className="mt-2 text-[15px] sm:text-[15.5px] leading-relaxed text-[#5A4A3D]">
              {copy.dressCode.footwearParagraph}
            </p>
          </div>
        </div>

        {/* Right wedding colour palette swatches */}
        <div className="lg:col-span-5 bg-[#FDFBF7]/94 gold-card-frame rounded-xl p-6 sm:p-8">
          <h3 className="font-serif text-2xl sm:text-[1.6rem] text-[#2B211B]">
            {copy.dressCode.paletteHeading}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-[#5A4A3D]">
            {copy.dressCode.paletteDescription}
          </p>

          <ul
            aria-label={copy.dressCode.paletteHeading}
            data-testid="wedding-colour-swatches"
            className="mt-6 pt-5 border-t border-[#CFA95B]/50 flex items-center justify-center gap-4 sm:gap-7"
          >
            {WEDDING_CONFIG.dressCode.swatches.map((swatch) => {
              const asset = SWATCH_IMAGES[swatch.id];
              return (
                <li
                  key={swatch.id}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24">
                    <img
                      src={asset.src}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full object-contain select-none ${asset.blendClass} ${asset.scaleClass}`}
                    />
                    {swatch.id === 'gold' && (
                      <GoldGlitterOverlay
                        variant="gold-swatch"
                        testId="glitter-dress-code-gold"
                        className="absolute inset-0 w-full h-full z-10"
                      />
                    )}
                  </div>
                  <span className="text-[13.5px] sm:text-[15px] font-medium text-[#2B211B] tracking-wide">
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
