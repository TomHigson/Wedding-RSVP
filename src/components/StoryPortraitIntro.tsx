import { useId, useState } from 'react';
import thomasPortrait from '../assets/portraits/thomas-portrait.webp';
import tiffanyPortrait from '../assets/portraits/tiffany-portrait.webp';
import { getCopy } from '../data/translations';
import type { LanguageCode } from '../data/weddingData';
import { GoldGlitterOverlay } from './GoldGlitterOverlay';
import { WatercolourFlourish } from './WatercolourFlourish';

interface PortraitSubject {
  id: 'thomas' | 'tiffany';
  name: string;
  monogram: string;
  src: string;
  alt: Record<LanguageCode, string>;
}

const PORTRAIT_SUBJECTS: readonly PortraitSubject[] = [
  {
    id: 'thomas',
    name: 'Thomas',
    monogram: 'T',
    src: thomasPortrait,
    alt: {
      en: 'Portrait of Thomas smiling warmly',
      yue: 'Thomas 微笑嘅個人肖像相',
    },
  },
  {
    id: 'tiffany',
    name: 'Tiffany',
    monogram: 'T',
    src: tiffanyPortrait,
    alt: {
      en: 'Portrait of Tiffany smiling warmly',
      yue: 'Tiffany 微笑嘅個人肖像相',
    },
  },
];

// Clean gallery-matched oval frame geometry (aspect 320 × 396)
const VB_W = 320;
const VB_H = 396;
const CX = 160;
const CY = 198;
const OUTER_RX = 136;
const OUTER_RY = 168;
const APERTURE_RX = 128;
const APERTURE_RY = 160;

// Percentages for overlaying the warm cotton-paper mat and oval portrait cleanly inside the double gold hairlines
const MAT_LEFT_PCT = ((CX - OUTER_RX) / VB_W) * 100;
const MAT_TOP_PCT = ((CY - OUTER_RY) / VB_H) * 100;
const MAT_WIDTH_PCT = ((OUTER_RX * 2) / VB_W) * 100;
const MAT_HEIGHT_PCT = ((OUTER_RY * 2) / VB_H) * 100;

const APERTURE_LEFT_PCT = ((CX - APERTURE_RX) / VB_W) * 100;
const APERTURE_TOP_PCT = ((CY - APERTURE_RY) / VB_H) * 100;
const APERTURE_WIDTH_PCT = ((APERTURE_RX * 2) / VB_W) * 100;
const APERTURE_HEIGHT_PCT = ((APERTURE_RY * 2) / VB_H) * 100;

function PortraitMedallion({
  subject,
  language,
}: {
  subject: PortraitSubject;
  language: LanguageCode;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');

  return (
    <figure
      data-testid={`story-portrait-${subject.id}`}
      className="flex flex-col items-center shrink-0"
    >
      {/* Gallery-matched double brushed-gold oval medallion */}
      <div className="relative w-[170px] sm:w-[248px] lg:w-[278px] aspect-[320/396] select-none drop-shadow-[0_4px_12px_rgba(122,87,26,0.12)]">
        {/* Warm cotton-paper mat peeking between the double brushed-gold hairlines */}
        <div
          aria-hidden="true"
          style={{
            left: `${MAT_LEFT_PCT}%`,
            top: `${MAT_TOP_PCT}%`,
            width: `${MAT_WIDTH_PCT}%`,
            height: `${MAT_HEIGHT_PCT}%`,
            borderRadius: '50%',
          }}
          className="absolute bg-[#FAF6EE]"
        />

        {/* Oval-cropped compressed WebP portrait framed cleanly inside the inner gold hairline */}
        <div
          style={{
            left: `${APERTURE_LEFT_PCT}%`,
            top: `${APERTURE_TOP_PCT}%`,
            width: `${APERTURE_WIDTH_PCT}%`,
            height: `${APERTURE_HEIGHT_PCT}%`,
            borderRadius: '50%',
          }}
          className="absolute overflow-hidden bg-[#E7DCC7]"
        >
          {imgFailed ? (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F4EDE0] via-[#EFE3CB] to-[#E2CEAA]">
              <span className="font-serif italic text-4xl sm:text-5xl gold-foil-text">
                {subject.monogram}
              </span>
            </div>
          ) : (
            <img
              src={subject.src}
              alt={subject.alt[language]}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              draggable={false}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_12px_rgba(43,33,27,0.18)]"
          />
        </div>

        {/* Simple Double Brushed-Gold Hairline Border echoing GalleryPhotoFrame */}
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none relative z-10 w-full h-full overflow-visible"
        >
          <defs>
            <linearGradient
              id={`portrait-gold-outer-${uid}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#B88E3D" />
              <stop offset="28%" stopColor="#E5C87E" />
              <stop offset="56%" stopColor="#C49A45" />
              <stop offset="82%" stopColor="#9E762A" />
              <stop offset="100%" stopColor="#DFBF74" />
            </linearGradient>
            <linearGradient
              id={`portrait-gold-inner-${uid}`}
              x1="100%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#CFA95B" />
              <stop offset="50%" stopColor="#E6CB84" />
              <stop offset="100%" stopColor="#B38938" />
            </linearGradient>
          </defs>

          {/* Outer brushed-gold hairline */}
          <ellipse
            cx={CX}
            cy={CY}
            rx={OUTER_RX}
            ry={OUTER_RY}
            stroke={`url(#portrait-gold-outer-${uid})`}
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            opacity="0.92"
          />

          {/* Inner brushed-gold hairline hugging the portrait edge */}
          <ellipse
            cx={CX}
            cy={CY}
            rx={APERTURE_RX}
            ry={APERTURE_RY}
            stroke={`url(#portrait-gold-inner-${uid})`}
            strokeWidth="1.05"
            vectorEffect="non-scaling-stroke"
            opacity="0.82"
          />

          {/* Four restrained architectural brushed-gold micro-diamonds at N, S, E, W */}
          {[
            { x: CX, y: CY - OUTER_RY },
            { x: CX, y: CY + OUTER_RY },
            { x: CX - OUTER_RX, y: CY },
            { x: CX + OUTER_RX, y: CY },
          ].map((pt, idx) => (
            <path
              key={idx}
              d={`M ${pt.x} ${pt.y - 4.2} L ${pt.x + 3.4} ${pt.y} L ${pt.x} ${pt.y + 4.2} L ${pt.x - 3.4} ${pt.y} Z`}
              fill={`url(#portrait-gold-outer-${uid})`}
              stroke="#FAF6EE"
              strokeWidth="0.9"
            />
          ))}
        </svg>
      </div>

      {/* Subtle gallery portrait plate name */}
      <figcaption className="mt-2 sm:mt-2.5 flex flex-col items-center">
        <span className="font-serif text-[1.28rem] sm:text-[1.5rem] tracking-wide text-[#2B211B] leading-none">
          {subject.name}
        </span>
        <span
          aria-hidden="true"
          className="mt-1.5 w-10 h-px bg-gradient-to-r from-transparent via-[#CFA95B] to-transparent"
        />
      </figcaption>
    </figure>
  );
}

interface StoryPortraitIntroProps {
  language: LanguageCode;
}

/**
 * Heirloom portrait-gallery introduction at the top of the Our Journey So Far page.
 * Pairs two oval-cropped face portraits of Thomas and Tiffany inside simple gallery-matched
 * double brushed-gold borders above a short warm welcome paragraph.
 */
export function StoryPortraitIntro({ language }: StoryPortraitIntroProps) {
  const copy = getCopy(language);

  return (
    <header
      data-testid="story-portrait-intro"
      className="mt-8 sm:mt-10 text-center max-w-3xl mx-auto"
    >
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.95rem] leading-[1.12] text-[#2B211B]">
        {copy.gallery.heading}
      </h2>

      {/* Twin gallery-matched portrait medallions resting on a balanced sunlit watercolour bloom */}
      <div className="relative mt-5 sm:mt-7 flex items-center justify-center gap-2 sm:gap-4 lg:gap-6">
        <WatercolourFlourish
          variant="gallery-splodge"
          loading="eager"
          testId="flourish-story-portraits-left"
          className="absolute top-1/2 left-1/2 -translate-x-[86%] -translate-y-[56%] w-[245px] sm:w-[385px] lg:w-[435px] max-w-[70vw] h-auto -scale-x-100 -rotate-6 opacity-86 sm:opacity-90 z-0"
        />
        <WatercolourFlourish
          variant="gallery-splodge"
          loading="eager"
          testId="flourish-story-portraits"
          className="absolute top-1/2 left-1/2 -translate-x-[14%] -translate-y-[56%] w-[245px] sm:w-[385px] lg:w-[435px] max-w-[70vw] h-auto -scale-y-100 rotate-6 opacity-86 sm:opacity-90 z-0"
        />
        <GoldGlitterOverlay
          variant="portraits"
          testId="glitter-story-portraits"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[55%] w-[390px] sm:w-[640px] lg:w-[720px] max-w-[96vw] h-auto z-[5]"
        />

        <div className="relative z-10">
          <PortraitMedallion
            subject={PORTRAIT_SUBJECTS[0]}
            language={language}
          />
        </div>

        {/* Delicate brushed-gold ampersand bridging the two portraits on tablet & desktop */}
        <div
          aria-hidden="true"
          className="relative z-20 hidden sm:flex flex-col items-center justify-center pb-7 shrink-0 w-7 lg:w-8 overflow-visible"
        >
          <span className="w-px h-7 bg-gradient-to-b from-transparent via-[#CFA95B]/75 to-transparent" />
          <span className="my-1 font-serif italic text-5xl lg:text-[3.75rem] gold-foil-text leading-none px-1.5 whitespace-nowrap">
            &amp;
          </span>
          <span className="w-px h-7 bg-gradient-to-b from-transparent via-[#CFA95B]/75 to-transparent" />
        </div>

        <div className="relative z-10">
          <PortraitMedallion
            subject={PORTRAIT_SUBJECTS[1]}
            language={language}
          />
        </div>
      </div>

      {/* Warm short introduction paragraph */}
      <p
        className={`mt-6 sm:mt-7 mx-auto text-[15.5px] sm:text-[16.5px] leading-[1.78] text-[#3E3128] text-pretty ${
          language === 'yue' ? 'max-w-[36rem]' : 'max-w-2xl'
        }`}
      >
        {copy.gallery.introParagraph}
      </p>

      <p
        className={`mt-3 font-serif ${
          language === 'yue' ? 'not-italic' : 'italic'
        } text-[14.5px] sm:text-[15.5px] text-[#7A571A]`}
      >
        {copy.gallery.tapHint}
      </p>
    </header>
  );
}
