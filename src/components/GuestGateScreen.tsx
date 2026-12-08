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
        <p className="text-xs sm:text-sm tracking-[0.22em] uppercase text-[#8C6723]">
          {WEDDING_CONFIG.hero.kicker[language]}
        </p>

        <h1 className="mt-4 font-serif text-5xl sm:text-6xl font-normal leading-[1.05] tracking-tight text-[#2B211B]">
          {WEDDING_CONFIG.couple.displayNames}
        </h1>

        <p className="mt-4 font-serif italic text-xl text-[#4F4035]">
          {WEDDING_CONFIG.date.displayLong[language]}
        </p>

        <div className="my-8">
          <BotanicalDivider />
        </div>

        <div className="bg-[#FDFBF7] border border-[#DAC6A0] ring-1 ring-[#C6A052]/15 rounded-2xl p-6 sm:p-9 text-left shadow-xs">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-[#F4EDE0] border border-[#D4BF96] text-[#A47C30] flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-serif text-2xl sm:text-[1.75rem] leading-tight text-[#2B211B]">
                {copy.gate.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4F4035]">
                {copy.gate.description}
              </p>
            </div>
          </div>

          {loadingFromUrl ? (
            <p className="mt-6 text-sm font-serif italic text-[#6F5D4D] text-center py-4">
              {copy.gate.loadingUrl}
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-3" noValidate>
              <div>
                <label
                  htmlFor="guest-invitation-code"
                  className="block text-xs font-medium tracking-wide uppercase text-[#8C6723] mb-2"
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
                  className="w-full px-4 py-3 text-sm bg-[#FAF6EE] border border-[#D4BF96] rounded-md text-[#2B211B] placeholder:text-[#8E7B68] focus:border-[#B58E43] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={verifyingCode}
                className="w-full py-3.5 px-6 text-sm font-medium text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D] disabled:opacity-60 rounded-md transition-colors cursor-pointer shadow-xs"
              >
                {verifyingCode ? copy.gate.checkingButton : copy.gate.submitButton}
              </button>

              {activeError && (
                <p
                  role="alert"
                  className="pt-1 text-xs sm:text-sm text-[#9E2A2B]"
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
