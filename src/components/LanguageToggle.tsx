import { getCopy } from '../data/translations';
import type { LanguageCode } from '../data/weddingData';

interface LanguageToggleProps {
  language: LanguageCode;
  onChange: (lang: LanguageCode) => void;
  variant?: 'floating' | 'inline';
  size?: 'default' | 'compact';
}

/**
 * 2-mode sliding toggle to switch between English and Cantonese.
 * Shared consistently across the sign-in screen (floating), desktop
 * navigation bar (inline compact), and mobile navigation menu (inline).
 */
export function LanguageToggle({
  language,
  onChange,
  variant = 'floating',
  size = 'default',
}: LanguageToggleProps) {
  const copy = getCopy(language);
  const isCantonese = language === 'yue';

  const widthClass = size === 'compact' ? 'w-[158px]' : 'w-[180px]';
  const buttonPaddingClass =
    size === 'compact' ? 'py-1.5 px-2 text-[13px]' : 'py-2 px-2.5 text-[13px]';

  const slider = (
    <div
      role="group"
      aria-label={copy.languageControlLabel}
      data-testid="language-slider"
      className={`relative grid grid-cols-2 items-center p-1 ${widthClass} shrink-0 rounded-full bg-[#FCF8EE]/95 backdrop-blur-md border border-[#CFA95B] ring-1 ring-[#DFBE72]/35 ${
        variant === 'floating' ? 'shadow-md' : 'shadow-xs'
      } select-none`}
    >
      {/* Sliding active indicator pill */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#7E2326] transition-transform duration-200 ease-out ${
          isCantonese ? 'translate-x-full' : 'translate-x-0'
        }`}
      />

      <button
        type="button"
        lang="en"
        aria-pressed={!isCantonese}
        onClick={() => onChange('en')}
        className={`relative z-10 ${buttonPaddingClass} font-medium tracking-wide text-center rounded-full transition-colors whitespace-nowrap cursor-pointer ${
          !isCantonese
            ? 'text-[#FAF6EC]'
            : 'text-[#3E3128] hover:text-[#2B211B]'
        }`}
      >
        English
      </button>

      <button
        type="button"
        lang="zh-HK"
        aria-pressed={isCantonese}
        onClick={() => onChange('yue')}
        className={`relative z-10 ${buttonPaddingClass} font-medium tracking-wide text-center rounded-full transition-colors whitespace-nowrap cursor-pointer ${
          isCantonese
            ? 'text-[#FAF6EC]'
            : 'text-[#3E3128] hover:text-[#2B211B]'
        }`}
      >
        廣東話
      </button>
    </div>
  );

  if (variant === 'inline') {
    return slider;
  }

  return (
    <div className="fixed top-3.5 right-3.5 sm:top-5 sm:right-6 z-50">
      {slider}
    </div>
  );
}
