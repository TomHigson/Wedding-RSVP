import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  FileSpreadsheet,
  LogOut,
  RefreshCw,
  X,
} from 'lucide-react';
import { SHEET_SCHEMA } from '../data/sheetSchema';
import {
  googleSignIn,
  googleSignOut,
  initGoogleAuth,
} from '../utils/googleAuth';
import {
  applySheetSchemaSync,
  computeSheetSchemaDiff,
  extractSpreadsheetId,
  generateHeaderDrivenAppsScript,
  inspectSpreadsheet,
  type SpreadsheetSnapshot,
} from '../utils/sheetSync';

interface SheetManagerModalProps {
  open: boolean;
  onClose: () => void;
}

const STORAGE_KEY_SHEET_INPUT = 'wedding_sheet_manager_sheet_url';
const STORAGE_KEY_GUESTS_TAB = 'wedding_sheet_manager_guests_tab';
const STORAGE_KEY_RESPONSES_TAB = 'wedding_sheet_manager_responses_tab';

export function SheetManagerModal({ open, onClose }: SheetManagerModalProps) {
  const [activeTab, setActiveTab] = useState<'sync' | 'script'>('sync');
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [sheetInput, setSheetInput] = useState<string>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY_SHEET_INPUT) ?? '';
    } catch {
      return '';
    }
  });
  const [guestsTabName, setGuestsTabName] = useState<string>(() => {
    try {
      return (
        window.localStorage.getItem(STORAGE_KEY_GUESTS_TAB) ||
        SHEET_SCHEMA.guests.defaultTabName
      );
    } catch {
      return SHEET_SCHEMA.guests.defaultTabName;
    }
  });
  const [responsesTabName, setResponsesTabName] = useState<string>(() => {
    try {
      return (
        window.localStorage.getItem(STORAGE_KEY_RESPONSES_TAB) ||
        SHEET_SCHEMA.responses.defaultTabName
      );
    } catch {
      return SHEET_SCHEMA.responses.defaultTabName;
    }
  });

  const [snapshot, setSnapshot] = useState<SpreadsheetSnapshot | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setAccessToken(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_SHEET_INPUT, sheetInput);
      window.localStorage.setItem(STORAGE_KEY_GUESTS_TAB, guestsTabName);
      window.localStorage.setItem(STORAGE_KEY_RESPONSES_TAB, responsesTabName);
    } catch {
      // Ignore storage restrictions
    }
  }, [sheetInput, guestsTabName, responsesTabName]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (confirmOpen) {
          setConfirmOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, confirmOpen, onClose]);

  const syncPlan = useMemo(() => {
    if (!snapshot) return null;
    return computeSheetSchemaDiff(snapshot, {
      guests: guestsTabName,
      responses: responsesTabName,
    });
  }, [snapshot, guestsTabName, responsesTabName]);

  const appsScriptCode = useMemo(
    () =>
      generateHeaderDrivenAppsScript({
        guestsTabName,
        responsesTabName,
      }),
    [guestsTabName, responsesTabName]
  );

  if (!open) return null;

  const handleSignIn = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSigningIn(true);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setAccessToken(result.accessToken);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Sign-in was cancelled or could not be completed.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await googleSignOut();
    setUser(null);
    setAccessToken(null);
    setSnapshot(null);
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const handleInspect = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!accessToken) {
      setErrorMessage('Please sign in with Google first.');
      return;
    }

    const spreadsheetId = extractSpreadsheetId(sheetInput);
    if (!spreadsheetId) {
      setErrorMessage(
        'Please paste a valid Google Sheets URL (e.g. https://docs.google.com/spreadsheets/d/...) or Spreadsheet ID.'
      );
      return;
    }

    setIsInspecting(true);
    try {
      const liveSnapshot = await inspectSpreadsheet(spreadsheetId, accessToken);
      setSnapshot(liveSnapshot);
    } catch (err) {
      setSnapshot(null);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not read spreadsheet metadata.'
      );
    } finally {
      setIsInspecting(false);
    }
  };

  const handleConfirmSync = async () => {
    if (!syncPlan || !accessToken) return;
    setConfirmOpen(false);
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSyncing(true);

    try {
      await applySheetSchemaSync(syncPlan, accessToken);
      const refreshed = await inspectSpreadsheet(
        syncPlan.spreadsheetId,
        accessToken
      );
      setSnapshot(refreshed);
      setSuccessMessage(
        'Spreadsheet structure synced cleanly. All existing rows were left untouched.'
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Failed to update spreadsheet columns.'
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(appsScriptCode);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2400);
    } catch {
      setErrorMessage('Could not copy automatically — select the code text and copy manually.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Google Sheet Structure Manager"
      className="fixed inset-0 z-50 bg-[#1B1815]/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#F5EFE2] border border-[#CEB689] rounded-2xl shadow-2xl text-[#2B211B]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#F5EFE2]/95 backdrop-blur border-b border-[#D6C29C]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#EFE6D4] border border-[#D4BF96] text-[#A47C30] flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl leading-tight text-[#2B211B]">
                Wedding Sheet Manager
              </h2>
              <p className="text-xs text-[#6F5D4D]">
                Sync your Guests &amp; Responses tab structure directly from this app
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Wedding Sheet Manager"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#6F5D4D] hover:text-[#2B211B] hover:bg-[#EAE0CC] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="px-6 pt-4 border-b border-[#D6C29C] flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('sync')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'sync'
                ? 'border-[#7E2326] text-[#7E2326]'
                : 'border-transparent text-[#6F5D4D] hover:text-[#2B211B]'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
            1. Sync Sheet Columns
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('script')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'script'
                ? 'border-[#7E2326] text-[#7E2326]'
                : 'border-transparent text-[#6F5D4D] hover:text-[#2B211B]'
            }`}
          >
            <Code2 className="w-4 h-4" aria-hidden="true" />
            2. One-Time Apps Script
          </button>
        </div>

        <div className="p-6 space-y-6">
          {activeTab === 'sync' ? (
            <>
              {/* Google Sign-In Bar */}
              <div className="p-4 bg-[#FFFFFF] border border-[#E2DACB] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {user && accessToken ? (
                  <>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#6B6259]">
                        Connected Google Account
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-[#231F1C]">
                        {user.displayName || user.email}{' '}
                        {user.email && user.displayName ? (
                          <span className="font-normal text-[#6B6259]">
                            ({user.email})
                          </span>
                        ) : null}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#4F4740] border border-[#D4CBB9] hover:border-[#231F1C] rounded-md transition-colors cursor-pointer self-start sm:self-auto"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <div>
                      <p className="text-sm font-medium text-[#231F1C]">
                        Connect your Google Sheets account
                      </p>
                      <p className="mt-0.5 text-xs text-[#6B6259]">
                        Only you sign in here to inspect or sync column headers.
                        Wedding guests never sign in.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isSigningIn}
                      onClick={handleSignIn}
                      className="inline-flex items-center justify-center gap-2.5 px-4 py-2.5 bg-[#FFFFFF] hover:bg-[#F8F6F2] text-[#1F1F1F] text-sm font-medium border border-[#747775]/40 rounded-md shadow-xs transition-colors disabled:opacity-60 shrink-0 cursor-pointer"
                    >
                      <svg
                        viewBox="0 0 48 48"
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      >
                        <path
                          fill="#EA4335"
                          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                        />
                        <path
                          fill="#4285F4"
                          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                        />
                        <path
                          fill="#34A853"
                          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                        />
                      </svg>
                      <span>
                        {isSigningIn ? 'Signing in…' : 'Sign in with Google'}
                      </span>
                    </button>
                  </>
                )}
              </div>

              {/* Spreadsheet URL & Tab Names */}
              <div className="p-5 bg-[#FFFFFF] border border-[#E2DACB] rounded-xl space-y-4">
                <div>
                  <label
                    htmlFor="spreadsheet-url-input"
                    className="block text-xs font-medium uppercase tracking-wide text-[#6B6259] mb-1.5"
                  >
                    Google Sheet URL or Spreadsheet ID
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id="spreadsheet-url-input"
                      type="text"
                      value={sheetInput}
                      onChange={(e) => setSheetInput(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/..."
                      className="flex-1 px-3.5 py-2.5 text-sm bg-[#F5EFE2] border border-[#D4BF96] rounded-md text-[#2B211B] placeholder:text-[#8E7B68] focus:border-[#B58E43] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={isInspecting || !accessToken}
                      onClick={handleInspect}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D] disabled:opacity-50 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-4 h-4 ${isInspecting ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      {isInspecting ? 'Checking…' : 'Inspect Sheet'}
                    </button>
                  </div>
                </div>

                {/* Tab name selectors (never assume "Sheet1") */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label
                      htmlFor="guests-tab-input"
                      className="block text-xs font-medium text-[#6B6259] mb-1"
                    >
                      Guests Tab Name
                    </label>
                    <input
                      id="guests-tab-input"
                      type="text"
                      list="detected-sheet-tabs"
                      value={guestsTabName}
                      onChange={(e) => setGuestsTabName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#D4CBB9] rounded-md text-[#231F1C] focus:border-[#2D4A3E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="responses-tab-input"
                      className="block text-xs font-medium text-[#6B6259] mb-1"
                    >
                      Responses Tab Name
                    </label>
                    <input
                      id="responses-tab-input"
                      type="text"
                      list="detected-sheet-tabs"
                      value={responsesTabName}
                      onChange={(e) => setResponsesTabName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#D4CBB9] rounded-md text-[#231F1C] focus:border-[#2D4A3E] focus:outline-none"
                    />
                  </div>
                  {snapshot && (
                    <datalist id="detected-sheet-tabs">
                      {snapshot.tabs.map((tab) => (
                        <option key={tab.sheetId} value={tab.title} />
                      ))}
                    </datalist>
                  )}
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="p-3.5 bg-[#FDF4F4] border border-[#E7C2C2] rounded-lg text-xs sm:text-sm text-[#7F2525]"
                >
                  {errorMessage}
                </div>
              )}

              {successMessage && (
                <div
                  role="status"
                  className="p-3.5 bg-[#EFF5F1] border border-[#BDD4C7] rounded-lg text-xs sm:text-sm text-[#234334] flex items-center gap-2"
                >
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{successMessage}</span>
                </div>
              )}

              {/* Live Diff Results OR Expected Schema Overview */}
              {syncPlan ? (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#6B6259]">
                        Inspected Spreadsheet
                      </p>
                      <h3 className="font-serif text-xl text-[#231F1C]">
                        {syncPlan.spreadsheetTitle}
                      </h3>
                    </div>
                    {syncPlan.hasChanges ? (
                      <button
                        type="button"
                        disabled={isSyncing}
                        onClick={() => setConfirmOpen(true)}
                        className="px-5 py-2.5 text-sm font-medium text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                      >
                        {isSyncing ? 'Syncing…' : 'Sync Sheet Structure'}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D4A3E] bg-[#EFF5F1] border border-[#BDD4C7] px-3 py-1.5 rounded-full">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Up to date with app schema
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {syncPlan.tabs.map((tab) => {
                      const schema = SHEET_SCHEMA[tab.schemaId];
                      return (
                        <div
                          key={tab.schemaId}
                          className="p-4 bg-[#FFFFFF] border border-[#E2DACB] rounded-xl space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-serif text-lg text-[#231F1C]">
                              {tab.targetTabName}
                            </h4>
                            <span
                              className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                                !tab.tabExists
                                  ? 'bg-[#FDF4E7] text-[#8A5314] border border-[#EBD1AC]'
                                  : tab.missingColumns.length > 0
                                  ? 'bg-[#FDF4E7] text-[#8A5314] border border-[#EBD1AC]'
                                  : 'bg-[#EFF5F1] text-[#2D4A3E] border border-[#BDD4C7]'
                              }`}
                            >
                              {!tab.tabExists
                                ? 'Will create tab'
                                : tab.missingColumns.length > 0
                                ? `+${tab.missingColumns.length} column(s)`
                                : 'Synced'}
                            </span>
                          </div>

                          <ul className="space-y-1.5 text-xs">
                            {schema.columns.map((col) => {
                              const isMissing = tab.missingColumns.includes(
                                col.key
                              );
                              return (
                                <li
                                  key={col.key}
                                  className="flex items-center justify-between gap-2 py-1 border-b border-[#F2ECE2] last:border-b-0"
                                >
                                  <code className="font-mono text-[#231F1C]">
                                    {col.key}
                                  </code>
                                  <span
                                    className={
                                      isMissing
                                        ? 'text-[#8A5314] font-medium'
                                        : 'text-[#2D4A3E]'
                                    }
                                  >
                                    {isMissing ? 'Missing (will add)' : 'Present'}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>

                          {tab.extraColumns.length > 0 && (
                            <p className="text-[11px] text-[#6B6259] pt-1">
                              Extra columns kept untouched:{' '}
                              <span className="font-mono">
                                {tab.extraColumns.join(', ')}
                              </span>
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-wider text-[#6B6259]">
                    Current App Schema (2 Tabs in One Spreadsheet)
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[SHEET_SCHEMA.guests, SHEET_SCHEMA.responses].map(
                      (schema) => (
                        <div
                          key={schema.id}
                          className="p-4 bg-[#FFFFFF] border border-[#E2DACB] rounded-xl space-y-2.5"
                        >
                          <h4 className="font-serif text-lg text-[#231F1C]">
                            {schema.defaultTabName} tab
                          </h4>
                          <p className="text-xs text-[#6B6259]">
                            {schema.purpose}
                          </p>
                          <ul className="space-y-1 pt-1 text-xs">
                            {schema.columns.map((col) => (
                              <li
                                key={col.key}
                                className="flex items-baseline justify-between gap-2 py-1 border-b border-[#F2ECE2] last:border-b-0"
                              >
                                <code className="font-mono text-[#7E2326]">
                                  {col.key}
                                </code>
                                <span className="text-[#6B6259] text-right">
                                  {col.example}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Tab 2: One-Time Header-Driven Apps Script */
            <div className="space-y-4">
              <div className="p-4 bg-[#FFFFFF] border border-[#E2DACB] rounded-xl text-xs sm:text-sm text-[#4F4740] space-y-2">
                <p className="font-medium text-[#231F1C]">
                  Deploy this header-driven script once — never edit Apps Script again
                </p>
                <p>
                  This script reads and writes columns dynamically by Row 1
                  header name on your{' '}
                  <code className="font-mono text-[#2D4A3E]">{guestsTabName}</code>{' '}
                  and{' '}
                  <code className="font-mono text-[#2D4A3E]">
                    {responsesTabName}
                  </code>{' '}
                  tabs. Whenever you ask AI Studio to change form fields and
                  click <strong>Sync Sheet Structure</strong>, your Apps Script
                  automatically picks up the new columns.
                </p>
              </div>

              <div className="relative">
                <div className="flex items-center justify-between px-4 py-2 bg-[#231F1C] text-[#FBF9F5] rounded-t-xl text-xs">
                  <span className="font-mono">Code.gs</span>
                  <button
                    type="button"
                    onClick={handleCopyScript}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-[#FBF9F5] transition-colors cursor-pointer"
                  >
                    {copiedScript ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        Copy Script
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 bg-[#1B1815] text-[#EDE7DC] text-xs font-mono overflow-x-auto max-h-[340px] rounded-b-xl leading-relaxed">
                  {appsScriptCode}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Explicit Confirmation Dialog before modifying spreadsheet (MANDATORY) */}
        {confirmOpen && syncPlan && (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-sheet-sync-title"
            className="fixed inset-0 z-60 bg-[#1B1815]/60 flex items-center justify-center p-4"
            onClick={() => setConfirmOpen(false)}
          >
            <div
              className="w-full max-w-md bg-[#FFFFFF] border border-[#D4CBB9] rounded-xl shadow-2xl p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#FDF4E7] text-[#8A5314] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3
                    id="confirm-sheet-sync-title"
                    className="font-serif text-xl text-[#231F1C]"
                  >
                    Update “{syncPlan.spreadsheetTitle}”?
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#4F4740]">
                    This will apply the following non-destructive structure
                    updates. Existing guest rows and extra columns will not be
                    deleted.
                  </p>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-[#231F1C] bg-[#FBF9F5] border border-[#E2DACB] rounded-lg p-3.5">
                {syncPlan.tabs
                  .filter((t) => t.needsUpdate)
                  .map((tab) => (
                    <li key={tab.schemaId} className="space-y-0.5">
                      <p className="font-medium">
                        {tab.tabExists
                          ? `Update tab "${tab.targetTabName}"`
                          : `Create new tab "${tab.targetTabName}"`}
                      </p>
                      {tab.missingColumns.length > 0 && (
                        <p className="text-[#6B6259]">
                          Append to Row 1:{' '}
                          <span className="font-mono text-[#2D4A3E]">
                            {tab.missingColumns.join(', ')}
                          </span>
                        </p>
                      )}
                    </li>
                  ))}
              </ul>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  className="px-4 py-2 text-xs sm:text-sm font-medium text-[#4F4740] border border-[#D4CBB9] hover:border-[#231F1C] rounded-md transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSync}
                  className="px-4 py-2 text-xs sm:text-sm font-medium text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D] rounded-md transition-colors cursor-pointer"
                >
                  Confirm &amp; Update Sheet
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
