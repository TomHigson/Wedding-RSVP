import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * Scroll-linked lightweight decorative botanical SVG layers.
 * Uses only GPU-composited transforms (translateY, rotate) and honours
 * prefers-reduced-motion for silky performance on mobile devices.
 */
export function BotanicalParallaxBackdrop() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const slowDriftY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const midDriftY = useTransform(scrollYProgress, [0, 1], [20, -240]);
  const reverseDriftY = useTransform(scrollYProgress, [0, 1], [-40, 160]);
  const gentleRotateA = useTransform(scrollYProgress, [0, 1], [-4, 8]);
  const gentleRotateB = useTransform(scrollYProgress, [0, 1], [6, -7]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      {/* Top-left delicate olive sprig */}
      <motion.div
        style={
          prefersReduced
            ? undefined
            : { y: slowDriftY, rotate: gentleRotateA, willChange: 'transform' }
        }
        className="absolute -left-28 sm:-left-12 lg:-left-8 top-24 w-44 sm:w-56 opacity-[0.11] sm:opacity-[0.18] text-[#A8823B]"
      >
        <svg viewBox="0 0 200 320" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M28 308C46 244 74 176 138 36"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M52 240C24 226 16 198 30 180C54 190 66 214 52 240Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M66 208C98 198 122 212 126 232C98 238 74 228 66 208Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M84 164C54 150 44 122 60 104C82 114 96 138 84 164Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M100 132C130 118 156 128 162 148C136 156 112 148 100 132Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M118 86C94 74 88 50 102 36C122 44 130 66 118 86Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M134 52C158 38 176 42 184 58C164 68 144 66 134 52Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <circle cx="88" cy="186" r="3" stroke="currentColor" strokeWidth="1" />
          <circle cx="114" cy="108" r="2.8" stroke="currentColor" strokeWidth="1" />
        </svg>
      </motion.div>

      {/* Mid-right wild botanical stem */}
      <motion.div
        style={
          prefersReduced
            ? undefined
            : { y: midDriftY, rotate: gentleRotateB, willChange: 'transform' }
        }
        className="absolute -right-24 sm:-right-10 lg:-right-6 top-[44vh] w-44 sm:w-64 opacity-[0.1] sm:opacity-[0.16] text-[#9E7936]"
      >
        <svg viewBox="0 0 220 340" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M196 324C166 248 136 172 78 24"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M156 236C124 234 102 250 96 270C124 274 148 260 156 236Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M142 198C172 182 196 188 206 206C182 220 156 218 142 198Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M122 152C92 146 72 162 66 182C92 186 116 174 122 152Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M104 114C132 96 156 100 166 118C144 132 118 132 104 114Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M84 68C58 64 42 78 38 94C60 98 78 88 84 68Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M78 24C64 12 46 14 38 28C52 38 68 38 78 24Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M126 172C108 164 102 146 110 134"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeDasharray="2 3"
          />
        </svg>
      </motion.div>

      {/* Lower-left trailing eucalyptus & blossom line art */}
      <motion.div
        style={
          prefersReduced
            ? undefined
            : { y: reverseDriftY, willChange: 'transform' }
        }
        className="hidden md:block absolute -left-6 bottom-[10vh] w-52 opacity-[0.14] text-[#8F7053]"
      >
        <svg viewBox="0 0 210 260" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M16 18C68 82 116 146 164 246"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <ellipse
            cx="54"
            cy="92"
            rx="18"
            ry="11"
            transform="rotate(-24 54 92)"
            stroke="currentColor"
            strokeWidth="1"
          />
          <ellipse
            cx="94"
            cy="88"
            rx="16"
            ry="10"
            transform="rotate(28 94 88)"
            stroke="currentColor"
            strokeWidth="1"
          />
          <ellipse
            cx="84"
            cy="144"
            rx="19"
            ry="11"
            transform="rotate(-20 84 144)"
            stroke="currentColor"
            strokeWidth="1"
          />
          <ellipse
            cx="130"
            cy="144"
            rx="17"
            ry="10"
            transform="rotate(24 130 144)"
            stroke="currentColor"
            strokeWidth="1"
          />
          <ellipse
            cx="118"
            cy="198"
            rx="17"
            ry="10"
            transform="rotate(-18 118 198)"
            stroke="currentColor"
            strokeWidth="1"
          />
          <ellipse
            cx="162"
            cy="202"
            rx="15"
            ry="9"
            transform="rotate(20 162 202)"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>
      </motion.div>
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
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#CEB37D]/70 to-[#C4A15A]/80" />
      <svg
        className={`${label ? 'w-[22px] h-[22px]' : 'w-6 h-6'} text-[#B58E43] shrink-0`}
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
        <span className="font-serif italic text-sm text-[#7D6031] tracking-wide whitespace-nowrap">
          {label}
        </span>
      ) : null}
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#CEB37D]/70 to-[#C4A15A]/80" />
    </div>
  );
}
