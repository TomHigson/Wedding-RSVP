import { useId, useMemo, useState } from 'react';
import thomasPortrait from '../assets/portraits/thomas-portrait.webp';
import tiffanyPortrait from '../assets/portraits/tiffany-portrait.webp';
import { getCopy } from '../data/translations';
import type { LanguageCode } from '../data/weddingData';
import { generateBotanicalGarlandLeaves } from '../utils/portraitFrameGeometry';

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

// Frame SVG coordinate geometry (aspect 320 × 396)
// Expanded oval aperture lets the portraits shine while keeping only a delicate outer gilded frame
const VB_W = 320;
const VB_H = 396;
const CX = 160;
const CY = 198;
const APERTURE_RX = 110;
const APERTURE_RY = 136;

// Percentages for overlaying the compressed oval portrait cleanly inside the delicate gilt rim
const APERTURE_LEFT_PCT = ((CX - APERTURE_RX) / VB_W) * 100;
const APERTURE_TOP_PCT = ((CY - APERTURE_RY) / VB_H) * 100;
const APERTURE_WIDTH_PCT = ((APERTURE_RX * 2) / VB_W) * 100;
const APERTURE_HEIGHT_PCT = ((APERTURE_RY * 2) / VB_H) * 100;

interface BlossomPos {
  x: number;
  y: number;
  scale: number;
  rotate: number;
}

const GARLAND_BLOSSOMS: readonly BlossomPos[] = [
  // Right flank blossoms
  { x: 256, y: 294, scale: 1.0, rotate: 18 },
  { x: 281, y: 204, scale: 0.9, rotate: -10 },
  { x: 258, y: 112, scale: 0.82, rotate: 24 },
  // Left flank mirrored blossoms
  { x: 64, y: 294, scale: 1.0, rotate: -18 },
  { x: 39, y: 204, scale: 0.9, rotate: 10 },
  { x: 62, y: 112, scale: 0.82, rotate: -24 },
];

function OrnatePortraitMedallion({
  subject,
  language,
}: {
  subject: PortraitSubject;
  language: LanguageCode;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');

  const leaves = useMemo(
    () =>
      generateBotanicalGarlandLeaves({
        cx: CX,
        cy: CY,
        rx: 121,
        ry: 147,
      }),
    []
  );

  return (
    <figure
      data-testid={`story-portrait-${subject.id}`}
      className="flex flex-col items-center shrink-0"
    >
      {/* Generous medallion container sized responsively while preserving exact 320:396 proportion */}
      <div className="relative w-[170px] sm:w-[258px] lg:w-[294px] aspect-[320/396] select-none">
        {/* Oval-cropped compressed WebP portrait framed cleanly by the delicate gilt hairline */}
        <div
          style={{
            left: `${APERTURE_LEFT_PCT}%`,
            top: `${APERTURE_TOP_PCT}%`,
            width: `${APERTURE_WIDTH_PCT}%`,
            height: `${APERTURE_HEIGHT_PCT}%`,
            borderRadius: '50%',
          }}
          className="absolute overflow-hidden bg-[#EFE6D4] shadow-[inset_0_0_14px_rgba(43,33,27,0.28)]"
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
          {/* Subtle inner rim shading so the portrait sits naturally within the delicate gold border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_16px_rgba(43,33,27,0.24)]"
          />
        </div>

        {/* Delicate Outer Gold Frame, Scrollwork Crest & Golden Botanical Leaf Garland */}
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none relative z-10 w-full h-full overflow-visible drop-shadow-[0_5px_12px_rgba(92,65,20,0.14)]"
        >
          <defs>
            {/* Primary brushed antique-gold metallic gradient */}
            <linearGradient
              id={`gold-main-${uid}`}
              x1="12%"
              y1="6%"
              x2="88%"
              y2="94%"
            >
              <stop offset="0%" stopColor="#855C19" />
              <stop offset="22%" stopColor="#CFA44B" />
              <stop offset="44%" stopColor="#F2DC9B" />
              <stop offset="56%" stopColor="#C3963A" />
              <stop offset="80%" stopColor="#9B7022" />
              <stop offset="100%" stopColor="#6F4B12" />
            </linearGradient>

            {/* Counter-angled gold sheen for fine hairline depth */}
            <linearGradient
              id={`gold-bevel-${uid}`}
              x1="88%"
              y1="10%"
              x2="12%"
              y2="90%"
            >
              <stop offset="0%" stopColor="#F7E8B7" />
              <stop offset="28%" stopColor="#C89D42" />
              <stop offset="62%" stopColor="#865E1B" />
              <stop offset="86%" stopColor="#DFBA64" />
              <stop offset="100%" stopColor="#775215" />
            </linearGradient>

            {/* Warm gilded leaf gradient */}
            <linearGradient
              id={`gold-leaf-${uid}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#F1DB9A" />
              <stop offset="45%" stopColor="#C89D42" />
              <stop offset="100%" stopColor="#855D1A" />
            </linearGradient>

            {/* Soft sunlit pearl radial shading for berry buds & crest finials */}
            <radialGradient id={`gold-pearl-${uid}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFF5D4" />
              <stop offset="55%" stopColor="#CFA246" />
              <stop offset="100%" stopColor="#7A5416" />
            </radialGradient>
          </defs>

          {/* 1. Sweeping gilded botanical garland stems hugging left & right outer flanks */}
          <path
            d="M 152 346 C 95 344, 39 286, 39 198 C 39 124, 78 68, 128 52"
            stroke={`url(#gold-main-${uid})`}
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path
            d="M 168 346 C 225 344, 281 286, 281 198 C 281 124, 242 68, 192 52"
            stroke={`url(#gold-main-${uid})`}
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          {/* Secondary airy trailing filigree vine */}
          <path
            d="M 140 342 C 86 334, 46 278, 46 198 C 46 132, 82 78, 126 60"
            stroke={`url(#gold-bevel-${uid})`}
            strokeWidth="0.85"
            strokeOpacity="0.72"
            strokeLinecap="round"
          />
          <path
            d="M 180 342 C 234 334, 274 278, 274 198 C 274 132, 238 78, 194 60"
            stroke={`url(#gold-bevel-${uid})`}
            strokeWidth="0.85"
            strokeOpacity="0.72"
            strokeLinecap="round"
          />

          {/* 2. Symmetrical golden botanical leaves with engraved central veins */}
          <g>
            {leaves.map((leaf, idx) => (
              <g
                key={idx}
                transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angleDeg}) scale(${leaf.scale})`}
              >
                <path
                  d="M 0 0 C 6 -5.2, 15 -6, 22.5 0 C 15 6, 6 5.2, 0 0 Z"
                  fill={`url(#gold-leaf-${uid})`}
                  stroke="#765115"
                  strokeWidth="0.55"
                />
                <path
                  d="M 1.5 0 Q 11 -0.9, 19.5 0"
                  stroke="#F7E9BC"
                  strokeWidth="0.7"
                  strokeLinecap="round"
                  opacity="0.9"
                />
                {idx % 3 === 0 && (
                  <g>
                    <path
                      d="M 2 0 Q 6.5 -6.5, 11 -8.8"
                      stroke="#9F7427"
                      strokeWidth="0.75"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="11.6"
                      cy="-9.1"
                      r="2.05"
                      fill={`url(#gold-pearl-${uid})`}
                      stroke="#785316"
                      strokeWidth="0.4"
                    />
                  </g>
                )}
              </g>
            ))}

            {/* Graceful outer sweeping golden leaf sprigs echoing the corner watercolour foliage */}
            <g opacity="0.95">
              <g transform="translate(56 292) rotate(138)">
                <path
                  d="M 0 0 Q 14 -4, 28 -2"
                  stroke={`url(#gold-main-${uid})`}
                  strokeWidth="1.15"
                  strokeLinecap="round"
                />
                <path
                  d="M 6 -1 C 11 -7, 19 -9, 25 -4 C 19 0, 12 1, 6 -1 Z"
                  fill={`url(#gold-leaf-${uid})`}
                  stroke="#765115"
                  strokeWidth="0.5"
                />
                <path
                  d="M 11 -1 C 16 4, 24 6, 30 1 C 24 -2, 16 -3, 11 -1 Z"
                  fill={`url(#gold-leaf-${uid})`}
                  stroke="#765115"
                  strokeWidth="0.5"
                />
              </g>
              <g transform="translate(264 292) scale(-1 1) rotate(138)">
                <path
                  d="M 0 0 Q 14 -4, 28 -2"
                  stroke={`url(#gold-main-${uid})`}
                  strokeWidth="1.15"
                  strokeLinecap="round"
                />
                <path
                  d="M 6 -1 C 11 -7, 19 -9, 25 -4 C 19 0, 12 1, 6 -1 Z"
                  fill={`url(#gold-leaf-${uid})`}
                  stroke="#765115"
                  strokeWidth="0.5"
                />
                <path
                  d="M 11 -1 C 16 4, 24 6, 30 1 C 24 -2, 16 -3, 11 -1 Z"
                  fill={`url(#gold-leaf-${uid})`}
                  stroke="#765115"
                  strokeWidth="0.5"
                />
              </g>
              <g transform="translate(64 108) rotate(-138) scale(0.88)">
                <path
                  d="M 0 0 Q 14 -3, 26 -1"
                  stroke={`url(#gold-main-${uid})`}
                  strokeWidth="1.15"
                  strokeLinecap="round"
                />
                <path
                  d="M 5 -1 C 10 -6.5, 18 -8, 24 -3 C 18 0.5, 11 1, 5 -1 Z"
                  fill={`url(#gold-leaf-${uid})`}
                  stroke="#765115"
                  strokeWidth="0.5"
                />
                <path
                  d="M 10 -1 C 15 4, 23 5.5, 29 0.5 C 23 -2.5, 15 -3, 10 -1 Z"
                  fill={`url(#gold-leaf-${uid})`}
                  stroke="#765115"
                  strokeWidth="0.5"
                />
              </g>
              <g transform="translate(256 108) scale(-1 1) rotate(-138) scale(0.88)">
                <path
                  d="M 0 0 Q 14 -3, 26 -1"
                  stroke={`url(#gold-main-${uid})`}
                  strokeWidth="1.15"
                  strokeLinecap="round"
                />
                <path
                  d="M 5 -1 C 10 -6.5, 18 -8, 24 -3 C 18 0.5, 11 1, 5 -1 Z"
                  fill={`url(#gold-leaf-${uid})`}
                  stroke="#765115"
                  strokeWidth="0.5"
                />
                <path
                  d="M 10 -1 C 15 4, 23 5.5, 29 0.5 C 23 -2.5, 15 -3, 10 -1 Z"
                  fill={`url(#gold-leaf-${uid})`}
                  stroke="#765115"
                  strokeWidth="0.5"
                />
              </g>
            </g>
          </g>

          {/* 3. Whisper-Thin Delicate Gilded Oval Rim (no chunky inner bezel) */}
          {/* Fine outer hairline filigree loop */}
          <ellipse
            cx={CX}
            cy={CY}
            rx={114.6}
            ry={140.6}
            stroke={`url(#gold-bevel-${uid})`}
            strokeWidth="0.95"
            opacity="0.82"
          />
          {/* Delicate primary gilded oval wire hugging the portrait edge */}
          <ellipse
            cx={CX}
            cy={CY}
            rx={110.8}
            ry={136.8}
            stroke={`url(#gold-main-${uid})`}
            strokeWidth="2.3"
          />
          {/* Crisp sunlit inner highlight hairline */}
          <ellipse
            cx={CX}
            cy={CY}
            rx={109.5}
            ry={135.5}
            stroke="#FBF0CB"
            strokeWidth="0.7"
            opacity="0.85"
          />

          {/* 4. Six Delicate Five-Petal Golden Botanical Blossoms echoing page florals */}
          <g>
            {GARLAND_BLOSSOMS.map((b, idx) => (
              <g
                key={idx}
                transform={`translate(${b.x} ${b.y}) rotate(${b.rotate}) scale(${b.scale})`}
              >
                {[0, 72, 144, 216, 288].map((deg) => (
                  <path
                    key={deg}
                    transform={`rotate(${deg})`}
                    d="M 0 -1.5 C 3.4 -4, 4.2 -9.5, 0 -11.5 C -4.2 -9.5, -3.4 -4, 0 -1.5 Z"
                    fill={`url(#gold-leaf-${uid})`}
                    stroke="#7A5416"
                    strokeWidth="0.55"
                  />
                ))}
                <circle
                  cx="0"
                  cy="0"
                  r="2.4"
                  fill={`url(#gold-pearl-${uid})`}
                  stroke="#6D4912"
                  strokeWidth="0.5"
                />
              </g>
            ))}
          </g>

          {/* 5. Delicate Gallery Crown Crest (Top) — Symmetrical Acanthus Scrollwork & Fleur */}
          <g transform={`translate(${CX} 48)`}>
            <path
              d="M -6 10 C -18 2, -32 -4, -46 3 C -54 7, -54 16, -45 18 C -39 19, -35 15, -37 11 C -38 8, -43 9, -43 13"
              stroke={`url(#gold-main-${uid})`}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M 6 10 C 18 2, 32 -4, 46 3 C 54 7, 54 16, 45 18 C 39 19, 35 15, 37 11 C 38 8, 43 9, 43 13"
              stroke={`url(#gold-main-${uid})`}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M -8 4 C -16 -9, -30 -11, -36 -3 C -39 1, -35 6, -30 4"
              stroke={`url(#gold-bevel-${uid})`}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M 8 4 C 16 -9, 30 -11, 36 -3 C 39 1, 35 6, 30 4"
              stroke={`url(#gold-bevel-${uid})`}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M -5 5 C -12 -1, -21 -2, -26 4 C -20 8, -11 8, -5 5 Z"
              fill={`url(#gold-leaf-${uid})`}
              stroke="#765115"
              strokeWidth="0.55"
            />
            <path
              d="M 5 5 C 12 -1, 21 -2, 26 4 C 20 8, 11 8, 5 5 Z"
              fill={`url(#gold-leaf-${uid})`}
              stroke="#765115"
              strokeWidth="0.55"
            />
            <path
              d="M 0 -22 C 5.5 -14, 6 -5, 0 2 C -6 -5, -5.5 -14, 0 -22 Z"
              fill={`url(#gold-leaf-${uid})`}
              stroke="#744F14"
              strokeWidth="0.7"
            />
            <path
              d="M -3 -4 C -10 -12, -17 -10, -15 -3 C -13 2, -6 2, -3 -4 Z"
              fill={`url(#gold-leaf-${uid})`}
              stroke="#744F14"
              strokeWidth="0.6"
            />
            <path
              d="M 3 -4 C 10 -12, 17 -10, 15 -3 C 13 2, 6 2, 3 -4 Z"
              fill={`url(#gold-leaf-${uid})`}
              stroke="#744F14"
              strokeWidth="0.6"
            />
            <ellipse
              cx="0"
              cy="6"
              rx="5.6"
              ry="7"
              fill={`url(#gold-pearl-${uid})`}
              stroke="#6F4A12"
              strokeWidth="0.85"
            />
            <ellipse
              cx="0"
              cy="6"
              rx="2.7"
              ry="3.4"
              fill="#FFF4D1"
              opacity="0.65"
            />
            <circle
              cx="0"
              cy="-25"
              r="2.0"
              fill={`url(#gold-pearl-${uid})`}
              stroke="#724D14"
              strokeWidth="0.45"
            />
          </g>

          {/* 6. Symmetrical Bottom Crossed-Leaf Finial & Ribbon Flourish */}
          <g transform={`translate(${CX} 348)`}>
            <path
              d="M -4 0 C -18 10, -34 10, -42 1 C -46 -4, -39 -10, -32 -6 C -26 -3, -24 3, -29 5"
              stroke={`url(#gold-main-${uid})`}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M 4 0 C 18 10, 34 10, 42 1 C 46 -4, 39 -10, 32 -6 C 26 -3, 24 3, 29 5"
              stroke={`url(#gold-main-${uid})`}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M -2 2 C -9 9, -18 13, -24 10 C -18 5, -10 2, -2 2 Z"
              fill={`url(#gold-leaf-${uid})`}
              stroke="#744F14"
              strokeWidth="0.55"
            />
            <path
              d="M 2 2 C 9 9, 18 13, 24 10 C 18 5, 10 2, 2 2 Z"
              fill={`url(#gold-leaf-${uid})`}
              stroke="#744F14"
              strokeWidth="0.55"
            />
            <path
              d="M 0 -5 L 5.2 1.5 L 0 10.5 L -5.2 1.5 Z"
              fill={`url(#gold-leaf-${uid})`}
              stroke="#6F4A12"
              strokeWidth="0.7"
            />
            <circle
              cx="0"
              cy="15"
              r="2.0"
              fill={`url(#gold-pearl-${uid})`}
              stroke="#724D14"
              strokeWidth="0.45"
            />
          </g>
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
 * Pairs two oval-cropped face portraits of Thomas and Tiffany inside delicate gilded
 * botanical-leaf frames above a short warm welcome paragraph.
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

      {/* Twin delicate ornate portrait medallions brought intimately closer and larger */}
      <div className="mt-5 sm:mt-7 flex items-center justify-center gap-1.5 sm:gap-2.5 lg:gap-4">
        <OrnatePortraitMedallion
          subject={PORTRAIT_SUBJECTS[0]}
          language={language}
        />

        {/* Delicate brushed-gold ampersand bridging the two portraits on tablet & desktop */}
        <div
          aria-hidden="true"
          className="hidden sm:flex flex-col items-center justify-center pb-7 shrink-0"
        >
          <span className="w-px h-7 bg-gradient-to-b from-transparent via-[#CFA95B]/75 to-transparent" />
          <span className="my-1.5 font-serif italic text-3xl lg:text-[2.15rem] gold-foil-text leading-none px-0.5">
            &amp;
          </span>
          <span className="w-px h-7 bg-gradient-to-b from-transparent via-[#CFA95B]/75 to-transparent" />
        </div>

        <OrnatePortraitMedallion
          subject={PORTRAIT_SUBJECTS[1]}
          language={language}
        />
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
