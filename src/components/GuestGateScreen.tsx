import { useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { getCopy } from '../data/translations';
import { WEDDING_CONFIG, type LanguageCode } from '../data/weddingData';
import { BotanicalDivider } from './BotanicalParallax';

export type GateErrorCode =
  | 'empty'
  | 'link_not_found'
  | 'link_network'
  | 'code_not_found'
  | 'code_network';

interface GuestGateScreenProps {
  language: LanguageCode;
  loadingFromUrl: boolean;
  verifyingCode: boolean;
  initialNoticeCode: GateErrorCode | null;
  onVerifyGuestCode: (
    code: string
  ) => Promise<{ errorCode: GateErrorCode | null; detail?: string }>;
}

/**
 * Exclusive entry screen shown to non-identified visitors.
 * Contains no venue names, addresses, schedules, or private event details
 * until a valid personal invitation code is verified.
 */
export function GuestGateScreen({
  language,
  loadingFromUrl,
  verifyingCode,
  initialNoticeCode,
  onVerifyGuestCode,
}: GuestGateScreenProps) {
  const [codeInput, setCodeInput] = useState('');
  const [errorCode, setErrorCode] = useState<GateErrorCode | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const copy = getCopy(language);

  const resolveErrorText = (
    code: GateErrorCode | null,
    detail: string | null
  ): string | null => {
    if (!code) return null;
    switch (code) {
      case 'empty':
        return copy.gate.emptyCodeError;
      case 'link_not_found':
        return copy.gate.linkNotFoundNotice;
      case 'link_network':
        return copy.gate.linkNetworkNotice;
      case 'code_not_found':
        return copy.gate.codeNotFoundError;
      case 'code_network':
        return detail && language === 'en'
          ? detail
          : copy.gate.codeNetworkError;
      default:
        return null;
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = codeInput.trim();
    if (!trimmed) {
      setErrorCode('empty');
      setErrorDetail(null);
      return;
    }

    setErrorCode(null);
    setErrorDetail(null);
    const result = await onVerifyGuestCode(trimmed);
    if (result.errorCode) {
      setErrorCode(result.errorCode);
      setErrorDetail(result.detail ?? null);
    } else {
      setCodeInput('');
    }
  };

  const activeError =
    resolveErrorText(errorCode, errorDetail) ??
    resolveErrorText(initialNoticeCode, null);

  return (
    <main className="relative z-10 min-h-screen flex items-center justify-center px-5 sm:px-8 py-20">
      <div className="w-full max-w-lg text-center">
        <p className="text-[12.5px] sm:text-sm tracking-[0.18em] sm:tracking-[0.2em] uppercase text-[#7A571A] font-medium">
          {WEDDING_CONFIG.hero.kicker[language]}
        </p>

        <h1 className="mt-3.5 font-serif text-5xl sm:text-6xl font-normal leading-[1.05] tracking-tight text-[#2B211B]">
          Thomas{' '}
          <span className="italic gold-foil-text pr-0.5">&amp;</span>{' '}
          Tiffany
        </h1>

        <p className="mt-4 text-[12.5px] sm:text-sm tracking-[0.18em] sm:tracking-[0.2em] uppercase text-[#7A571A] font-medium text-balance">
          {copy.gate.invitationLine}
        </p>

        <p className="mt-4 font-serif text-[1.25rem] sm:text-[1.45rem] font-normal leading-snug text-[#2B211B]">
          {WEDDING_CONFIG.date.displayLong[language]}
        </p>

        <div className="my-8">
          <BotanicalDivider />
        </div>

        <div className="bg-[#FDFBF7] gold-card-frame rounded-2xl p-6 sm:p-9 text-left">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-gradient-to-b from-[#FCF7EA] to-[#F3E6C8] border border-[#CFA95B] ring-1 ring-[#DFBE72]/35 text-[#7A571A] flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-[15px] leading-relaxed text-[#3E3128]">
              {copy.gate.description}
            </p>
          </div>

          {loadingFromUrl ? (
            <p
              className={`mt-6 text-[15px] font-serif ${
                language === 'yue' ? 'not-italic' : 'italic'
              } text-[#5A4A3D] text-center py-4`}
            >
              {copy.gate.loadingUrl}
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-3.5" noValidate>
              <div>
                <label
                  htmlFor="guest-invitation-code"
                  className="block text-[13px] font-semibold tracking-wider uppercase text-[#7A571A] mb-2"
                >
                  {copy.gate.inputLabel}
                </label>
                <input
                  id="guest-invitation-code"
                  type="text"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value);
                    if (errorCode) {
                      setErrorCode(null);
                      setErrorDetail(null);
                    }
                  }}
                  placeholder={copy.gate.inputPlaceholder}
                  autoComplete="off"
                  autoFocus
                  className="w-full px-4 py-3 text-base sm:text-[15px] bg-[#FAF6EE] border border-[#CFA95B]/90 rounded-md text-[#2B211B] placeholder:text-[#6D5B4B] focus:border-[#7A571A] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={verifyingCode}
                className="w-full min-h-[46px] py-3.5 px-6 text-[15px] font-medium text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D] disabled:opacity-60 rounded-md ring-1 ring-[#CFA95B]/60 transition-colors cursor-pointer shadow-xs"
              >
                {verifyingCode ? copy.gate.checkingButton : copy.gate.submitButton}
              </button>

              {activeError && (
                <p
                  role="alert"
                  className="pt-1 text-sm font-medium text-[#8C1D1F]"
                >
                  {activeError}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
