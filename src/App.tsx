import { useEffect, useState } from 'react';
import { getCopy } from './data/translations';
import {
  APPS_SCRIPT_URL,
  WEDDING_CONFIG,
  type GuestRecord,
  type InviteType,
  type LanguageCode,
} from './data/weddingData';
import {
  extractGuestIdFromSearch,
  fetchGuestById,
  normalizeGuestCode,
  parseGuestLanguage,
} from './utils/rsvpLogic';
import { BotanicalParallaxBackdrop } from './components/BotanicalParallax';
import {
  GuestGateScreen,
  type GateErrorCode,
} from './components/GuestGateScreen';
import { HeroSection } from './components/HeroSection';
import { CountdownSection } from './components/CountdownSection';
import { StoryAndGallery } from './components/StoryAndGallery';
import { DressCodeSection } from './components/DressCodeSection';
import { GiftsSection } from './components/GiftsSection';
import { TimetableSection } from './components/TimetableSection';
import { TravelAndAccommodation } from './components/TravelAndAccommodation';
import { RsvpSection } from './components/RsvpSection';
import { LanguageToggle } from './components/LanguageToggle';
import { SheetManagerModal } from './components/SheetManagerModal';
import {
  TestViewSwitcher,
  type PreviewEmailMode,
  type PreviewGuestMode,
  type ViewportFrameMode,
} from './components/TestViewSwitcher';

function getPreviewGuestPreset(
  inviteType: InviteType,
  guestLanguage: LanguageCode,
  emailMode: PreviewEmailMode
): GuestRecord {
  const base =
    inviteType === 'evening'
      ? WEDDING_CONFIG.previewGuests.evening
      : WEDDING_CONFIG.previewGuests.all_day;

  const fallbackKnownEmail =
    inviteType === 'evening'
      ? 'samira.patel@example.com'
      : 'eleanor.hargreaves@example.com';

  return {
    ...base,
    language: guestLanguage,
    email: emailMode === 'known' ? base.email || fallbackKnownEmail : '',
  };
}

export default function App() {
  const [urlGuestId] = useState<string | null>(() =>
    extractGuestIdFromSearch(window.location.search)
  );
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    return urlLang ? parseGuestLanguage(urlLang) : 'en';
  });
  const [liveGuest, setLiveGuest] = useState<GuestRecord | null>(null);
  const [loadingGuest, setLoadingGuest] = useState<boolean>(
    Boolean(urlGuestId)
  );
  const [verifyingCode, setVerifyingCode] = useState<boolean>(false);
  const [lookupNoticeCode, setLookupNoticeCode] =
    useState<GateErrorCode | null>(null);

  // Preview controls (only active when no live guest has authenticated via link or code)
  const [previewGuestMode, setPreviewGuestMode] =
    useState<PreviewGuestMode>(() => {
      const params = new URLSearchParams(window.location.search);
      return params.get('autostart') === '1' ? 'invited' : 'locked';
    });
  const [previewInviteType, setPreviewInviteType] =
    useState<InviteType>('all_day');
  const [previewGuestLanguage, setPreviewGuestLanguage] =
    useState<LanguageCode>(() => language);
  const [previewEmailMode, setPreviewEmailMode] =
    useState<PreviewEmailMode>('known');
  const [viewportFrame, setViewportFrame] =
    useState<ViewportFrameMode>('desktop');
  const [switcherDismissed, setSwitcherDismissed] = useState(false);
  const [sheetManagerOpen, setSheetManagerOpen] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('admin') === '1';
  });

  // Keep <html lang="..."> synced for screen readers and CJK glyph rendering
  useEffect(() => {
    document.documentElement.lang = language === 'yue' ? 'zh-HK' : 'en';
  }, [language]);

  // Fetch guest record if ?guest_id= or ?g= is encoded in the URL
  useEffect(() => {
    if (!urlGuestId) return;

    let cancelled = false;
    setLoadingGuest(true);

    fetchGuestById(APPS_SCRIPT_URL, urlGuestId).then((result) => {
      if (cancelled) return;
      setLoadingGuest(false);

      if (result.status === 'found' && result.guest) {
        setLiveGuest(result.guest);
        setLanguage(result.guest.language);
        setLookupNoticeCode(null);
      } else if (result.status === 'not_found') {
        setLookupNoticeCode('link_not_found');
      } else {
        setLookupNoticeCode('link_network');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [urlGuestId]);

  /**
   * Verifies a guest's unique invitation code directly against Google Apps Script.
   * Automatically switches the interface to the guest's spreadsheet language upon match.
   */
  const handleVerifyGuestCode = async (
    rawCode: string
  ): Promise<{ errorCode: GateErrorCode | null; detail?: string }> => {
    const cleaned = normalizeGuestCode(rawCode);
    if (!cleaned) {
      return { errorCode: 'empty' };
    }

    setVerifyingCode(true);
    const result = await fetchGuestById(APPS_SCRIPT_URL, cleaned);
    setVerifyingCode(false);

    if (result.status === 'found' && result.guest) {
      setLiveGuest(result.guest);
      setLanguage(result.guest.language);
      setLookupNoticeCode(null);
      return { errorCode: null };
    }

    if (result.status === 'not_found') {
      return { errorCode: 'code_not_found' };
    }

    return {
      errorCode: 'code_network',
      detail: result.errorMessage,
    };
  };

  const isLiveInvitation = liveGuest !== null;
  const activeGuest: GuestRecord | null = isLiveInvitation
    ? liveGuest
    : previewGuestMode === 'invited'
    ? getPreviewGuestPreset(
        previewInviteType,
        previewGuestLanguage,
        previewEmailMode
      )
    : null;

  // Simulate RSVP submission only when previewing a mock preset via the Test View Switcher
  const isSimulatedSubmit = !isLiveInvitation && previewGuestMode === 'invited';
  const copy = getCopy(language);

  const pageContent = (
    <div className="relative min-h-screen aged-paper-bg text-[#2B211B] overflow-x-clip">
      <BotanicalParallaxBackdrop showMidPageAccents={Boolean(activeGuest)} />

      {!activeGuest ? (
        <GuestGateScreen
          language={language}
          loadingFromUrl={loadingGuest}
          verifyingCode={verifyingCode}
          initialNoticeCode={lookupNoticeCode}
          onVerifyGuestCode={handleVerifyGuestCode}
        />
      ) : (
        <>
          <main className="relative">
            <HeroSection guest={activeGuest} language={language} />
            <StoryAndGallery language={language} />
            <CountdownSection language={language} />
            <TravelAndAccommodation language={language} />
            <TimetableSection
              inviteType={activeGuest.invite_type}
              language={language}
            />
            <DressCodeSection language={language} />
            <GiftsSection language={language} />
            <RsvpSection
              guest={activeGuest}
              inviteType={activeGuest.invite_type}
              isPreviewMode={isSimulatedSubmit}
              language={language}
            />
          </main>

          <footer className="relative z-10 border-t border-[#CFA95B]/65 bg-[#F4EDE0]/65 py-12 px-5 sm:px-8">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <p className="font-serif text-2xl sm:text-[1.75rem] text-[#2B211B]">
                  Thomas{' '}
                  <span className="italic gold-foil-text">&amp;</span>{' '}
                  Tiffany
                </p>
                <p className="mt-1.5 text-sm sm:text-base text-[#5A4A3D]">
                  {WEDDING_CONFIG.date.displayLong[language]}{' '}
                  <span className="text-[#A27727]" aria-hidden="true">
                    ·
                  </span>{' '}
                  {WEDDING_CONFIG.venue.name}, {WEDDING_CONFIG.venue.postcode}
                </p>
              </div>
              <div className="flex items-center gap-6 text-sm sm:text-base text-[#5A4A3D]">
                <a
                  href="#top"
                  className="py-1.5 font-medium hover:text-[#7E2326] underline-offset-4 hover:underline transition-colors"
                >
                  {copy.footer.backToTop}
                </a>
                {!isLiveInvitation && switcherDismissed && (
                  <button
                    type="button"
                    onClick={() => setSwitcherDismissed(false)}
                    className="py-1.5 font-medium hover:text-[#7E2326] underline-offset-4 hover:underline transition-colors cursor-pointer"
                  >
                    {copy.footer.openPreviewTools}
                  </button>
                )}
              </div>
            </div>
          </footer>
        </>
      )}
    </div>
  );

  return (
    <>
      <LanguageToggle language={language} onChange={setLanguage} />

      {viewportFrame === 'mobile' ? (
        <div className="min-h-screen bg-[#EFE7D8] py-8 px-4 flex justify-center">
          <div className="w-[390px] max-w-full rounded-[28px] overflow-hidden border border-[#D4BF96] shadow-2xl bg-[#FAF6F0]">
            {pageContent}
          </div>
        </div>
      ) : (
        pageContent
      )}

      {!isLiveInvitation && (
        <TestViewSwitcher
          guestMode={previewGuestMode}
          inviteType={previewInviteType}
          guestLanguage={previewGuestLanguage}
          guestEmailMode={previewEmailMode}
          viewportFrame={viewportFrame}
          dismissed={switcherDismissed}
          onChangeGuestMode={(mode) => {
            setPreviewGuestMode(mode);
            if (mode === 'invited') {
              setLanguage(previewGuestLanguage);
            }
          }}
          onChangeInviteType={(type) => {
            setPreviewInviteType(type);
            setPreviewGuestMode('invited');
          }}
          onChangeGuestLanguage={(lang) => {
            setPreviewGuestLanguage(lang);
            setLanguage(lang);
          }}
          onChangeGuestEmailMode={(mode) => {
            setPreviewEmailMode(mode);
            setPreviewGuestMode('invited');
          }}
          onChangeViewportFrame={setViewportFrame}
          onOpenSheetManager={() => setSheetManagerOpen(true)}
          onDismiss={() => {
            setViewportFrame('desktop');
            setSwitcherDismissed(true);
          }}
        />
      )}

      {!isLiveInvitation && (
        <SheetManagerModal
          open={sheetManagerOpen}
          onClose={() => setSheetManagerOpen(false)}
        />
      )}
    </>
  );
}
