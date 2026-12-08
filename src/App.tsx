import { useCallback, useEffect, useState } from 'react';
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
import {
  getViewHash,
  parseViewFromHash,
  type ViewId,
} from './utils/navigation';
import { BotanicalParallaxBackdrop } from './components/BotanicalParallax';
import {
  GuestGateScreen,
  type GateErrorCode,
} from './components/GuestGateScreen';
import { HeroSection } from './components/HeroSection';
import { CountdownSection } from './components/CountdownSection';
import { StoryAndGallery } from './components/StoryAndGallery';
import { TimetableSection } from './components/TimetableSection';
import { TravelAndAccommodation } from './components/TravelAndAccommodation';
import { FaqSection } from './components/FaqSection';
import { RsvpSection } from './components/RsvpSection';
import { CharacterScene } from './components/CharacterScene';
import { LanguageToggle } from './components/LanguageToggle';
import { SiteNavigation, ViewPagerNav } from './components/SiteNavigation';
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

const TALL_VIEWS: ReadonlySet<ViewId> = new Set(['faq', 'schedule', 'rsvp']);

export default function App() {
  const [urlGuestId] = useState<string | null>(() =>
    extractGuestIdFromSearch(window.location.search)
  );
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    return urlLang ? parseGuestLanguage(urlLang) : 'en';
  });
  const [activeView, setActiveView] = useState<ViewId>(() =>
    parseViewFromHash(window.location.hash)
  );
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

  // Sync activeView when user navigates via browser Back/Forward or hash changes
  useEffect(() => {
    const syncFromLocation = () => {
      setActiveView(parseViewFromHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  // Switch between views while preserving all query parameters (?guest_id=, ?lang=, etc.)
  const handleSelectView = useCallback((view: ViewId) => {
    setActiveView(view);
    const nextHash = getViewHash(view);
    if (window.location.hash !== nextHash) {
      const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
      window.history.pushState(null, '', nextUrl);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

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
  const showMidPageAccents = Boolean(activeGuest) && TALL_VIEWS.has(activeView);

  const pageContent = (
    <div className="relative min-h-screen flex flex-col aged-paper-bg text-[#2B211B] overflow-x-clip">
      <BotanicalParallaxBackdrop showMidPageAccents={showMidPageAccents} />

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
          <SiteNavigation
            activeView={activeView}
            language={language}
            onSelectView={handleSelectView}
            onChangeLanguage={setLanguage}
          />

          <main className="relative flex-1">
            {/* 1. Welcome View: Hero details + Countdown */}
            {activeView === 'welcome' && (
              <div data-testid="welcome-view">
                <HeroSection guest={activeGuest} language={language} />
                <CharacterScene
                  sceneId={1}
                  language={language}
                  className="-mt-1 mb-2 sm:-mt-2 sm:mb-4"
                />
                <CountdownSection language={language} />

                {/* Editorial quick-action strip inviting guests to reply or explore */}
                <section className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 pt-6 pb-8 text-center">
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
                    <button
                      type="button"
                      onClick={() => handleSelectView('rsvp')}
                      className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] px-7 py-3 text-[15.5px] font-medium text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D] rounded-md ring-1 ring-[#CFA95B]/60 shadow-xs transition-colors cursor-pointer"
                    >
                      {copy.welcomeCta.rsvpButton}
                    </button>

                    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[15px] text-[#5A4A3D]">
                      <button
                        type="button"
                        onClick={() => handleSelectView('schedule')}
                        className="py-2 font-medium text-[#3E3128] hover:text-[#7E2326] underline underline-offset-4 decoration-[#CFA95B] hover:decoration-[#7E2326] transition-colors cursor-pointer"
                      >
                        {copy.welcomeCta.scheduleLink}
                      </button>
                      <span aria-hidden="true" className="text-[#C49A3E]">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSelectView('faq')}
                        className="py-2 font-medium text-[#3E3128] hover:text-[#7E2326] underline underline-offset-4 decoration-[#CFA95B] hover:decoration-[#7E2326] transition-colors cursor-pointer"
                      >
                        {copy.welcomeCta.faqLink}
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* 2. The Day View: Order of the Day */}
            {activeView === 'schedule' && (
              <div data-testid="schedule-view">
                <TimetableSection
                  inviteType={activeGuest.invite_type}
                  language={language}
                />
                <CharacterScene
                  sceneId={2}
                  language={language}
                  className="mt-2 mb-6 sm:mt-4 sm:mb-8"
                />
              </div>
            )}

            {/* 3. Travel View: Getting There */}
            {activeView === 'travel' && (
              <div data-testid="travel-view">
                <TravelAndAccommodation language={language} />
              </div>
            )}

            {/* 4. Our Story View: Chronological Photo Gallery */}
            {activeView === 'story' && (
              <div data-testid="story-view">
                <StoryAndGallery language={language} />
                <CharacterScene
                  sceneId={5}
                  language={language}
                  className="mt-4 mb-6 sm:mt-6 sm:mb-8"
                />
              </div>
            )}

            {/* 5. FAQ View: Dress Code, Gifts, Cantley House Stay, Other Hotels & Q&A */}
            {activeView === 'faq' && (
              <FaqSection
                language={language}
                onNavigateView={handleSelectView}
              />
            )}

            {/* 6. RSVP View: Kept mounted when inactive so guests never lose partial form input */}
            <div
              data-testid="rsvp-view"
              hidden={activeView !== 'rsvp'}
              aria-hidden={activeView !== 'rsvp'}
            >
              <RsvpSection
                guest={activeGuest}
                inviteType={activeGuest.invite_type}
                isPreviewMode={isSimulatedSubmit}
                language={language}
                isActive={activeView === 'rsvp'}
              />
            </div>

            <ViewPagerNav
              activeView={activeView}
              language={language}
              onSelectView={handleSelectView}
            />
          </main>

          <footer className="relative z-10 border-t border-[#CFA95B]/65 bg-[#F4EDE0]/65 py-10 px-5 sm:px-8">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <p className="font-serif text-2xl sm:text-[1.6rem] text-[#2B211B]">
                  Thomas{' '}
                  <span className="italic gold-foil-text">&amp;</span>{' '}
                  Tiffany
                </p>
                <p className="mt-1 text-[13.5px] sm:text-sm text-[#5A4A3D]">
                  {WEDDING_CONFIG.date.displayLong[language]}{' '}
                  <span className="text-[#A27727]" aria-hidden="true">
                    ·
                  </span>{' '}
                  {WEDDING_CONFIG.venue.name}, {WEDDING_CONFIG.venue.postcode}
                </p>
              </div>
              <div className="flex items-center gap-6 text-[13.5px] sm:text-sm text-[#5A4A3D]">
                <button
                  type="button"
                  onClick={() =>
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }
                  className="py-1 font-medium hover:text-[#7E2326] underline-offset-4 hover:underline transition-colors cursor-pointer"
                >
                  {copy.footer.backToTop}
                </button>
                {!isLiveInvitation && switcherDismissed && (
                  <button
                    type="button"
                    onClick={() => setSwitcherDismissed(false)}
                    className="py-1 font-medium hover:text-[#7E2326] underline-offset-4 hover:underline transition-colors cursor-pointer"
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
      {/* Show floating language toggle on the locked gate screen; unlocked views place it cleanly in SiteNavigation */}
      {!activeGuest && (
        <LanguageToggle language={language} onChange={setLanguage} />
      )}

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
