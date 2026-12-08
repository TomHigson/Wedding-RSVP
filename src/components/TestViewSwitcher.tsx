import { useState } from 'react';
import {
  FileSpreadsheet,
  SlidersHorizontal,
  X,
  Monitor,
  Smartphone,
} from 'lucide-react';
import type { InviteType, LanguageCode } from '../data/weddingData';

export type PreviewGuestMode = 'locked' | 'invited';
export type ViewportFrameMode = 'desktop' | 'mobile';
export type PreviewEmailMode = 'known' | 'unknown';

interface TestViewSwitcherProps {
  guestMode: PreviewGuestMode;
  inviteType: InviteType;
  guestLanguage: LanguageCode;
  guestEmailMode: PreviewEmailMode;
  viewportFrame: ViewportFrameMode;
  dismissed: boolean;
  onChangeGuestMode: (mode: PreviewGuestMode) => void;
  onChangeInviteType: (type: InviteType) => void;
  onChangeGuestLanguage: (lang: LanguageCode) => void;
  onChangeGuestEmailMode: (mode: PreviewEmailMode) => void;
  onChangeViewportFrame: (frame: ViewportFrameMode) => void;
  onOpenSheetManager: () => void;
  onDismiss: () => void;
}

export function TestViewSwitcher({
  guestMode,
  inviteType,
  guestLanguage,
  guestEmailMode,
  viewportFrame,
  dismissed,
  onChangeGuestMode,
  onChangeInviteType,
  onChangeGuestLanguage,
  onChangeGuestEmailMode,
  onChangeViewportFrame,
  onOpenSheetManager,
  onDismiss,
}: TestViewSwitcherProps) {
  const [expanded, setExpanded] = useState(false);

  if (dismissed) return null;

  if (!expanded) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-label="Open Test View Switcher"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#2B211B] text-[#FAF6EC] border border-[#C6A052]/35 rounded-full shadow-lg hover:bg-[#7E2326] transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#E5C98E]" aria-hidden="true" />
          <span>Test View Switcher</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Test View Switcher"
      className="fixed bottom-4 right-4 z-50 w-[300px] sm:w-[320px] bg-[#FBF7EE] border border-[#CEB689] rounded-xl shadow-xl p-4 text-xs text-[#2B211B]"
    >
      <div className="flex items-center justify-between pb-3 border-b border-[#DFD0B5]">
        <div className="flex items-center gap-2 font-medium text-[#2B211B]">
          <SlidersHorizontal
            className="w-3.5 h-3.5 text-[#A47C30]"
            aria-hidden="true"
          />
          <span>Test View Switcher</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setExpanded(false)}
            aria-label="Minimise Test View Switcher"
            className="px-2 py-1 text-[11px] text-[#6F5D4D] hover:text-[#2B211B] rounded cursor-pointer"
          >
            Hide
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss Test View Switcher"
            className="inline-flex items-center justify-center w-6 h-6 rounded text-[#6F5D4D] hover:text-[#2B211B] hover:bg-[#EFE6D4] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-3 space-y-3">
        {/* Guest Access State */}
        <div>
          <p className="text-[11px] font-medium text-[#6F5D4D] mb-1.5">
            Guest Access
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              aria-pressed={guestMode === 'locked'}
              onClick={() => onChangeGuestMode('locked')}
              className={`py-1.5 px-2.5 rounded border text-center transition-colors cursor-pointer ${
                guestMode === 'locked'
                  ? 'bg-[#2B211B] text-[#FAF6EC] border-[#2B211B]'
                  : 'bg-[#F5EFE2] text-[#4F4035] border-[#D6C29C]'
              }`}
            >
              Password Gate
            </button>
            <button
              type="button"
              aria-pressed={guestMode === 'invited'}
              onClick={() => onChangeGuestMode('invited')}
              className={`py-1.5 px-2.5 rounded border text-center transition-colors cursor-pointer ${
                guestMode === 'invited'
                  ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                  : 'bg-[#F5EFE2] text-[#4F4035] border-[#D6C29C]'
              }`}
            >
              Preview Guest
            </button>
          </div>
        </div>

        {/* Invite Type */}
        <div>
          <p className="text-[11px] font-medium text-[#6F5D4D] mb-1.5">
            Invite Tier
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              aria-pressed={inviteType === 'all_day'}
              onClick={() => onChangeInviteType('all_day')}
              className={`py-1.5 px-2.5 rounded border text-center transition-colors cursor-pointer ${
                inviteType === 'all_day'
                  ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                  : 'bg-[#F5EFE2] text-[#4F4035] border-[#D6C29C]'
              }`}
            >
              All-Day Guest
            </button>
            <button
              type="button"
              aria-pressed={inviteType === 'evening'}
              onClick={() => onChangeInviteType('evening')}
              className={`py-1.5 px-2.5 rounded border text-center transition-colors cursor-pointer ${
                inviteType === 'evening'
                  ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                  : 'bg-[#F5EFE2] text-[#4F4035] border-[#D6C29C]'
              }`}
            >
              Evening Guest
            </button>
          </div>
        </div>

        {/* Guest Default Language from Sheet */}
        <div>
          <p className="text-[11px] font-medium text-[#6F5D4D] mb-1.5">
            Guest Sheet Language
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              aria-pressed={guestLanguage === 'en'}
              onClick={() => onChangeGuestLanguage('en')}
              className={`py-1.5 px-2.5 rounded border text-center transition-colors cursor-pointer ${
                guestLanguage === 'en'
                  ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                  : 'bg-[#F5EFE2] text-[#4F4035] border-[#D6C29C]'
              }`}
            >
              English (en)
            </button>
            <button
              type="button"
              aria-pressed={guestLanguage === 'yue'}
              onClick={() => onChangeGuestLanguage('yue')}
              className={`py-1.5 px-2.5 rounded border text-center transition-colors cursor-pointer ${
                guestLanguage === 'yue'
                  ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                  : 'bg-[#F5EFE2] text-[#4F4035] border-[#D6C29C]'
              }`}
            >
              廣東話 (yue)
            </button>
          </div>
        </div>

        {/* Guest Email on File */}
        <div>
          <p className="text-[11px] font-medium text-[#6F5D4D] mb-1.5">
            Guest Email on File
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              aria-pressed={guestEmailMode === 'known'}
              onClick={() => onChangeGuestEmailMode('known')}
              className={`py-1.5 px-2.5 rounded border text-center transition-colors cursor-pointer ${
                guestEmailMode === 'known'
                  ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                  : 'bg-[#F5EFE2] text-[#4F4035] border-[#D6C29C]'
              }`}
            >
              Known Email
            </button>
            <button
              type="button"
              aria-pressed={guestEmailMode === 'unknown'}
              onClick={() => onChangeGuestEmailMode('unknown')}
              className={`py-1.5 px-2.5 rounded border text-center transition-colors cursor-pointer ${
                guestEmailMode === 'unknown'
                  ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                  : 'bg-[#F5EFE2] text-[#4F4035] border-[#D6C29C]'
              }`}
            >
              Unknown Email
            </button>
          </div>
        </div>

        {/* Viewport Framing */}
        <div className="hidden md:block">
          <p className="text-[11px] font-medium text-[#6F5D4D] mb-1.5">
            Viewport Frame
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              aria-pressed={viewportFrame === 'desktop'}
              onClick={() => onChangeViewportFrame('desktop')}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded border transition-colors cursor-pointer ${
                viewportFrame === 'desktop'
                  ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                  : 'bg-[#F5EFE2] text-[#4F4035] border-[#D6C29C]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
              Desktop
            </button>
            <button
              type="button"
              aria-pressed={viewportFrame === 'mobile'}
              onClick={() => onChangeViewportFrame('mobile')}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded border transition-colors cursor-pointer ${
                viewportFrame === 'mobile'
                  ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                  : 'bg-[#F5EFE2] text-[#4F4035] border-[#D6C29C]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
              Mobile
            </button>
          </div>
        </div>

        {/* Google Sheet Structure Manager */}
        <div className="pt-2 border-t border-[#DFD0B5]">
          <button
            type="button"
            onClick={onOpenSheetManager}
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-md border border-[#CEB689] bg-[#EFE6D4] hover:bg-[#E5D7BC] text-[#7E2326] font-medium transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#A47C30]" aria-hidden="true" />
            Manage Google Sheet Structure
          </button>
        </div>
      </div>
    </aside>
  );
}
