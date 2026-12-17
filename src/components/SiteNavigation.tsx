import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Menu, X } from 'lucide-react';
import { getCopy, UI_COPY } from '../data/translations';
import type { LanguageCode } from '../data/weddingData';
import {
  getAdjacentViews,
  PRIMARY_NAV_VIEWS,
  VIEW_ORDER,
  type ViewId,
} from '../utils/navigation';
import { GoldGlitterOverlay } from './GoldGlitterOverlay';
import { LanguageToggle } from './LanguageToggle';
import { WatercolourFlourish } from './WatercolourFlourish';

interface SiteNavigationProps {
  activeView: ViewId;
  language: LanguageCode;
  onSelectView: (view: ViewId) => void;
  onChangeLanguage: (lang: LanguageCode) => void;
}

/**
 * Consistent sticky top navigation bar following a single-row, three-zone
 * editorial layout: Brand wordmark — 5 view links — sliding language switch + RSVP CTA.
 * On smaller screens (< 1024px), collapses into a clean labelled Menu drawer
 * housing the same sliding English / Cantonese toggle switch at the top.
 */
export function SiteNavigation({
  activeView,
  language,
  onSelectView,
  onChangeLanguage,
}: SiteNavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const copy = getCopy(language);

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Close mobile drawer whenever active view changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [activeView]);

  const handleNavigate = (view: ViewId) => {
    setMobileMenuOpen(false);
    onSelectView(view);
  };

  return (
    <header
      data-testid="site-navigation"
      className="sticky top-0 z-40 bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#CFA95B]/55"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line editorial brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavigate('welcome')}
          aria-label={copy.nav.brandAria}
          className="font-serif text-[1.35rem] sm:text-[1.5rem] lg:text-[1.6rem] leading-none tracking-tight text-[#2B211B] hover:text-[#7E2326] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
        >
          Thomas{' '}
          <span className="italic gold-foil-text pr-0.5">&amp;</span>{' '}
          Tiffany
        </button>

        {/* Zone 2: Desktop primary navigation links (clean unboxed typography) */}
        <nav
          aria-label={copy.nav.ariaLabel}
          className="hidden lg:flex items-center gap-6 xl:gap-7"
        >
          {PRIMARY_NAV_VIEWS.map((viewId) => {
            const isActive = activeView === viewId;
            return (
              <button
                key={viewId}
                type="button"
                data-testid={`nav-link-${viewId}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavigate(viewId)}
                className={`relative min-h-[44px] py-2 px-1 text-[15px] tracking-wide whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#7E2326] font-semibold'
                    : 'text-[#3E3128] font-medium hover:text-[#7E2326]'
                }`}
              >
                {copy.nav.views[viewId]}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-1.5 h-[2px] rounded-full transition-opacity duration-200 ${
                    isActive
                      ? 'opacity-100 bg-gradient-to-r from-[#7E2326] via-[#C49A3E] to-[#7E2326]'
                      : 'opacity-0 bg-[#CFA95B]'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Desktop sliding language switch + primary RSVP action */}
        <div className="hidden lg:flex items-center gap-3.5 shrink-0">
          <LanguageToggle
            language={language}
            onChange={onChangeLanguage}
            variant="inline"
            size="compact"
          />

          <button
            type="button"
            data-testid="nav-link-rsvp"
            aria-current={activeView === 'rsvp' ? 'page' : undefined}
            onClick={() => handleNavigate('rsvp')}
            className={`inline-grid place-items-center min-h-[42px] min-w-[104px] px-5 py-2 text-[14.5px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'rsvp'
                ? 'bg-[#631A1D] text-[#FAF6EC] ring-2 ring-[#CFA95B] shadow-xs'
                : 'bg-[#7E2326] hover:bg-[#631A1D] text-[#FAF6EC] ring-1 ring-[#CFA95B]/60 shadow-xs'
            }`}
          >
            <span
              aria-hidden="true"
              className="col-start-1 row-start-1 invisible select-none pointer-events-none"
            >
              {UI_COPY.en.nav.views.rsvp}
            </span>
            <span
              aria-hidden="true"
              className="col-start-1 row-start-1 invisible select-none pointer-events-none"
            >
              {UI_COPY.yue.nav.views.rsvp}
            </span>
            <span className="col-start-1 row-start-1">
              {copy.nav.views.rsvp}
            </span>
          </button>
        </div>

        {/* Mobile / Tablet Control: Clean labelled Menu button */}
        <div className="flex lg:hidden items-center shrink-0">
          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={
              mobileMenuOpen ? copy.nav.closeMenu : copy.nav.menuButton
            }
            data-testid="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] min-w-[92px] px-3.5 py-2 text-[14.5px] font-medium text-[#2B211B] bg-[#FCF8EE] border border-[#CFA95B] rounded-md hover:border-[#7A571A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4 text-[#7E2326]" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4 text-[#7E2326]" aria-hidden="true" />
            )}
            <span className="inline-grid place-items-center">
              <span
                aria-hidden="true"
                className="col-start-1 row-start-1 invisible select-none pointer-events-none"
              >
                {UI_COPY.en.nav.menuButton}
              </span>
              <span
                aria-hidden="true"
                className="col-start-1 row-start-1 invisible select-none pointer-events-none"
              >
                {UI_COPY.yue.nav.menuButton}
              </span>
              <span className="col-start-1 row-start-1">
                {copy.nav.menuButton}
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label={copy.nav.ariaLabel}
          data-testid="mobile-nav-drawer"
          className="lg:hidden border-t border-[#CFA95B]/45 bg-[#FAF6F0] px-4 pt-3.5 pb-4 shadow-lg"
        >
          {/* Consistent sliding English / Cantonese toggle switch at the top of the menu */}
          <div className="flex items-center justify-between gap-3 pb-3.5 mb-2.5 border-b border-[#CFA95B]/40 px-1">
            <span className="text-[14px] font-medium text-[#5A4A3D]">
              {copy.nav.languageLabel}
            </span>
            <LanguageToggle
              language={language}
              onChange={onChangeLanguage}
              variant="inline"
              size="default"
            />
          </div>

          <ul className="space-y-1">
            {VIEW_ORDER.map((viewId) => {
              const isActive = activeView === viewId;
              const isRsvp = viewId === 'rsvp';
              return (
                <li
                  key={viewId}
                  className={
                    isRsvp ? 'pt-2 mt-2 border-t border-[#CFA95B]/40' : ''
                  }
                >
                  <button
                    type="button"
                    data-testid={`mobile-nav-link-${viewId}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavigate(viewId)}
                    className={`w-full flex items-center justify-between min-h-[48px] px-4 py-3 text-[16px] rounded-lg transition-colors text-left cursor-pointer ${
                      isRsvp
                        ? isActive
                          ? 'bg-[#631A1D] text-[#FAF6EC] font-semibold ring-2 ring-[#CFA95B]'
                          : 'bg-[#7E2326] text-[#FAF6EC] font-medium hover:bg-[#631A1D]'
                        : isActive
                        ? 'bg-[#F4EDE0] text-[#7E2326] font-semibold border border-[#CFA95B]/70'
                        : 'text-[#2B211B] font-medium hover:bg-[#F4EDE0]/70'
                    }`}
                  >
                    <span>{copy.nav.views[viewId]}</span>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 ${
                        isRsvp
                          ? 'text-[#E8CD89]'
                          : isActive
                          ? 'text-[#7E2326]'
                          : 'text-[#A27727]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}

interface ViewPagerNavProps {
  activeView: ViewId;
  language: LanguageCode;
  onSelectView: (view: ViewId) => void;
}

/**
 * Editorial chapter progression bar at the base of each view with previous/next
 * navigation and a centred Kindly Reply (RSVP) CTA on every page except the RSVP page.
 */
export function ViewPagerNav({
  activeView,
  language,
  onSelectView,
}: ViewPagerNavProps) {
  const copy = getCopy(language);
  const { prev, next } = getAdjacentViews(activeView);
  const showRsvpButton = activeView !== 'rsvp';

  if (!prev && !next && !showRsvpButton) return null;

  return (
    <nav
      aria-label={copy.nav.ariaLabel}
      data-testid="view-pager-nav"
      className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-4 pb-14 sm:pb-16"
    >
      <div className="gold-foil-rule w-full mb-8" aria-hidden="true" />
      <div
        className={
          showRsvpButton
            ? 'grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] items-center gap-x-4 gap-y-6'
            : 'flex items-center justify-between gap-4'
        }
      >
        {showRsvpButton && (
          <div className="col-span-2 md:col-span-1 md:col-start-2 md:row-start-1 flex justify-center">
            <div className="relative inline-flex items-center justify-center w-full sm:w-auto">
              <WatercolourFlourish
                variant="cta-sweep"
                testId="flourish-pager-rsvp"
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[335px] sm:w-[410px] max-w-[94vw] h-auto opacity-95 z-0"
              />
              <GoldGlitterOverlay
                variant="cta-sweep"
                testId="glitter-pager-rsvp"
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[335px] sm:w-[410px] max-w-[94vw] h-auto z-[5]"
              />
              <button
                type="button"
                data-testid="view-pager-rsvp"
                onClick={() => onSelectView('rsvp')}
                className="relative z-10 w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] px-7 py-3 text-[15.5px] font-medium text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D] rounded-md ring-1 ring-[#CFA95B]/60 shadow-xs transition-colors whitespace-nowrap cursor-pointer"
              >
                {copy.welcomeCta.rsvpButton}
              </button>
            </div>
          </div>
        )}

        <div
          className={
            showRsvpButton
              ? 'relative z-10 col-start-1 row-start-2 md:col-start-1 md:row-start-1 justify-self-start max-w-full'
              : 'relative z-10 max-w-full'
          }
        >
          {prev ? (
            <button
              type="button"
              onClick={() => onSelectView(prev)}
              className="group inline-flex items-center gap-2.5 max-w-full min-h-[48px] px-3 sm:px-4 py-2 rounded-lg bg-[#FDFBF7]/86 hover:bg-[#FDFBF7]/96 backdrop-blur-[3px] border border-[#CFA95B]/35 hover:border-[#CFA95B]/70 shadow-[0_1px_8px_rgba(122,87,26,0.06)] text-left text-[#3E3128] hover:text-[#7E2326] transition-[background-color,border-color,color] duration-200 cursor-pointer"
            >
              <ArrowLeft
                className="w-4 h-4 text-[#A27727] group-hover:text-[#7E2326] transition-transform duration-200 group-hover:-translate-x-0.5 shrink-0"
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-[12px] sm:text-[12.5px] uppercase tracking-[0.16em] text-[#7A571A]">
                  {copy.nav.previousView}
                </span>
                <span className="block font-serif text-lg sm:text-2xl leading-snug text-[#2B211B] group-hover:text-[#7E2326] transition-colors">
                  {copy.nav.views[prev]}
                </span>
              </span>
            </button>
          ) : (
            <span />
          )}
        </div>

        <div
          className={
            showRsvpButton
              ? 'relative z-10 col-start-2 row-start-2 md:col-start-3 md:row-start-1 justify-self-end max-w-full'
              : 'relative z-10 max-w-full'
          }
        >
          {next ? (
            <button
              type="button"
              onClick={() => onSelectView(next)}
              className="group inline-flex items-center gap-2.5 max-w-full min-h-[48px] px-3 sm:px-4 py-2 rounded-lg bg-[#FDFBF7]/86 hover:bg-[#FDFBF7]/96 backdrop-blur-[3px] border border-[#CFA95B]/35 hover:border-[#CFA95B]/70 shadow-[0_1px_8px_rgba(122,87,26,0.06)] text-right text-[#3E3128] hover:text-[#7E2326] transition-[background-color,border-color,color] duration-200 cursor-pointer"
            >
              <span className="min-w-0">
                <span className="block text-[12px] sm:text-[12.5px] uppercase tracking-[0.16em] text-[#7A571A]">
                  {copy.nav.nextView}
                </span>
                <span className="block font-serif text-lg sm:text-2xl leading-snug text-[#2B211B] group-hover:text-[#7E2326] transition-colors">
                  {copy.nav.views[next]}
                </span>
              </span>
              <ArrowRight
                className="w-4 h-4 text-[#A27727] group-hover:text-[#7E2326] transition-transform duration-200 group-hover:translate-x-0.5 shrink-0"
                aria-hidden="true"
              />
            </button>
          ) : (
            <span />
          )}
        </div>
      </div>
    </nav>
  );
}
