import floralCornerTr from '../assets/botanical/floral-corner-tr.webp';
import floralCornerBl from '../assets/botanical/floral-corner-bl.webp';
import washBloomTl from '../assets/botanical/wash-bloom-tl.webp';
import washBloomBr from '../assets/botanical/wash-bloom-br.webp';
import floralEdgeLeft from '../assets/botanical/floral-edge-left.webp';
import washEdgeRight from '../assets/botanical/wash-edge-right.webp';
import floralEdgeRight from '../assets/botanical/floral-edge-right.webp';

/**
 * Page-scrolling storybook botanical stationery backdrop.
 * Anchored directly onto the cotton-paper canvas (absolute inset-0, no parallax)
 * so all watercolour washes and botanical clusters scroll naturally 1:1
 * together with the page content.
 * - Four outer corners use dedicated corner compositions.
 * - Mid-page side accents use dedicated uncropped side-edge compositions whose
 *   petals, leaves, and washes terminate naturally on both top and bottom.
 */
export function BotanicalParallaxBackdrop({
  showMidPageAccents = true,
}: {
  showMidPageAccents?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Top-left organic wet-on-wet champagne & muted burnt-orange watercolour wash */}
      <img
        src={washBloomTl}
        alt=""
        loading="eager"
        decoding="async"
        className="absolute top-0 left-0 w-[210px] sm:w-[340px] lg:w-[430px] h-auto opacity-60 sm:opacity-90 watercolour-botanical-blend"
      />

      {/* Top-right lush burnt-orange, apricot & sage botanical floral corner cluster */}
      <img
        src={floralCornerTr}
        alt=""
        loading="eager"
        decoding="async"
        className="absolute -top-2 -right-4 sm:top-0 sm:right-0 w-[185px] sm:w-[310px] lg:w-[400px] h-auto opacity-55 sm:opacity-88 lg:opacity-92 watercolour-botanical-blend"
      />

      {showMidPageAccents && (
        <>
          {/* Upper-mid left uncropped botanical floral spray (scrolls alongside Countdown / Getting There) */}
          <img
            src={floralEdgeLeft}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute top-[22%] -left-16 sm:-left-10 lg:-left-6 w-[195px] sm:w-[270px] lg:w-[340px] h-auto opacity-30 sm:opacity-78 lg:opacity-90 watercolour-botanical-blend"
          />

          {/* Mid-right uncropped organic watercolour wash with delicate droplets (scrolls alongside Schedule) */}
          <img
            src={washEdgeRight}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute top-[43%] right-0 w-[200px] sm:w-[310px] lg:w-[390px] h-auto opacity-45 sm:opacity-78 lg:opacity-88 watercolour-botanical-blend"
          />

          {/* Lower-mid right uncropped botanical floral spray (scrolls alongside Dress Code / Wedding Gifts) */}
          <img
            src={floralEdgeRight}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute top-[64%] -right-8 sm:-right-4 lg:right-0 w-[190px] sm:w-[275px] lg:w-[355px] h-auto opacity-30 sm:opacity-78 lg:opacity-90 watercolour-botanical-blend"
          />
        </>
      )}

      {/* Bottom-left lush burnt-orange, apricot & sage botanical floral corner cluster */}
      <img
        src={floralCornerBl}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute bottom-0 -left-4 sm:left-0 w-[210px] sm:w-[320px] lg:w-[410px] h-auto opacity-65 sm:opacity-85 lg:opacity-92 watercolour-botanical-blend"
      />

      {/* Bottom-right organic wet-on-wet champagne & terracotta watercolour wash */}
      <img
        src={washBloomBr}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute bottom-0 right-0 w-[220px] sm:w-[330px] lg:w-[430px] h-auto opacity-75 sm:opacity-88 watercolour-botanical-blend"
      />
    </div>
  );
}

/**
 * Refined section divider featuring a Chinese Double Happiness (囍) emblem
 * flanked by delicate gilded gradient hairlines.
 */
export function BotanicalDivider({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3.5 my-2" aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#CFA95B]/80 to-[#C49A3E]" />
      <span className="w-1.5 h-1.5 rotate-45 bg-[#D4AE5E] shrink-0" />
      <svg
        className={`${label ? 'w-[22px] h-[22px]' : 'w-6 h-6'} text-[#C2973C] shrink-0 drop-shadow-[0_1px_1px_rgba(140,103,35,0.16)]`}
        viewBox="0 0 32 32"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Twin vertical stems of top 士 */}
        <rect x="8.2" y="2" width="1.6" height="7.6" rx="0.4" />
        <rect x="22.2" y="2" width="1.6" height="7.6" rx="0.4" />
        {/* Upper horizontal bars of twin 士 */}
        <rect x="4.5" y="4.6" width="9" height="1.5" rx="0.4" />
        <rect x="18.5" y="4.6" width="9" height="1.5" rx="0.4" />
        {/* Joined lower horizontal bar of 士 */}
        <rect x="3" y="8.2" width="26" height="1.5" rx="0.4" />
        {/* Upper twin 口 boxes with central link */}
        <rect
          x="5"
          y="12"
          width="8"
          height="4.2"
          rx="0.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect
          x="19"
          y="12"
          width="8"
          height="4.2"
          rx="0.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect x="13" y="13.35" width="6" height="1.5" />
        {/* Traditional paired vertical connectors (丷) into the waist */}
        <rect x="6" y="16.4" width="1.4" height="3" rx="0.3" />
        <rect x="10.6" y="16.4" width="1.4" height="3" rx="0.3" />
        <rect x="20" y="16.4" width="1.4" height="3" rx="0.3" />
        <rect x="24.6" y="16.4" width="1.4" height="3" rx="0.3" />
        {/* Full-span central waist bar */}
        <rect x="2.5" y="19" width="27" height="1.6" rx="0.4" />
        {/* Lower twin 口 boxes with central link */}
        <rect
          x="5"
          y="23.2"
          width="8"
          height="5.2"
          rx="0.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect
          x="19"
          y="23.2"
          width="8"
          height="5.2"
          rx="0.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect x="13" y="25.05" width="6" height="1.5" />
      </svg>
      {label ? (
        <span
          className={`font-serif ${
            /[\u3400-\u9fff]/.test(label) ? 'not-italic' : 'italic'
          } text-[15px] sm:text-base text-[#7A571A] tracking-wide whitespace-nowrap`}
        >
          {label}
        </span>
      ) : null}
      <span className="w-1.5 h-1.5 rotate-45 bg-[#D4AE5E] shrink-0" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#CFA95B]/80 to-[#C49A3E]" />
    </div>
  );
}
