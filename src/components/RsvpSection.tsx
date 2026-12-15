import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CalendarPlus,
  Check,
  Edit3,
  Mail,
  Minus,
  Pencil,
  Plus,
  X,
} from 'lucide-react';
import bedSketch from '../assets/icons/bed.webp';
import confirmedSketch from '../assets/icons/confirmed.webp';
import envelopeSketch from '../assets/icons/envelope.webp';
import { getCopy } from '../data/translations';
import {
  APPS_SCRIPT_URL,
  WEDDING_CONFIG,
  type GuestRecord,
  type InviteType,
  type LanguageCode,
} from '../data/weddingData';
import {
  buildRoomRequestsString,
  buildRsvpPayload,
  computePostRsvpScrollTarget,
  generateWeddingIcs,
  hydrateRsvpFormFromResponses,
  isValidEmail,
  loadLocalRsvpResponses,
  parseEmailList,
  parseHouseholdMembers,
  saveLocalRsvpResponses,
  submitRsvpResponses,
  validateRsvpForm,
  type AccommodationFormState,
  type MemberFormState,
  type OvernightSelection,
  type RsvpResponseRow,
  type RsvpSubmissionPayload,
} from '../utils/rsvpLogic';
import { resolveRsvpReactionState } from '../utils/characterScenes';
import { BotanicalDivider } from './BotanicalParallax';
import { CharacterScene } from './CharacterScene';
import { GoldGlitterOverlay } from './GoldGlitterOverlay';
import { RsvpCharacterReaction } from './RsvpCharacterReaction';
import { WatercolourFlourish } from './WatercolourFlourish';

interface RsvpSectionProps {
  guest: GuestRecord;
  inviteType: InviteType;
  isPreviewMode: boolean;
  language: LanguageCode;
  isActive?: boolean;
  previousResponses?: RsvpResponseRow[];
}

const KNOWN_DIETARY_TAG_VALUES = WEDDING_CONFIG.dietaryOptions.map(
  (opt) => opt.value
);

const KNOWN_ROOM_REQUEST_TAG_VALUES = WEDDING_CONFIG.roomRequestOptions.map(
  (opt) => opt.value
);

function formatDietarySummary(raw: string, language: LanguageCode): string {
  if (language === 'en') return raw;
  if (raw === 'None') return '無特別要求';
  if (raw === 'N/A') return '不適用';

  const lookup = new Map<string, string>(
    WEDDING_CONFIG.dietaryOptions.map((opt) => [opt.value, opt.label.yue])
  );

  return raw
    .split(',')
    .map((part) => {
      const trimmed = part.trim();
      return lookup.get(trimmed) ?? trimmed;
    })
    .join('、');
}

function formatRoomRequestsSummary(
  raw: string,
  language: LanguageCode
): string {
  if (language === 'en') return raw;

  const lookup = new Map<string, string>();
  for (const opt of WEDDING_CONFIG.roomRequestOptions) {
    const lower = opt.value.toLowerCase();
    lookup.set(lower, opt.label.yue);
    const baseWithoutParen = lower.replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (baseWithoutParen && !lookup.has(baseWithoutParen)) {
      lookup.set(baseWithoutParen, opt.label.yue);
    }
    if (baseWithoutParen.endsWith('s') && baseWithoutParen.length > 3) {
      const singular = baseWithoutParen.slice(0, -1);
      if (!lookup.has(singular)) {
        lookup.set(singular, opt.label.yue);
      }
    }
  }

  return raw
    .split(',')
    .map((part) => {
      const trimmed = part.trim();
      const numberedMatch = trimmed.match(
        /^(\d+)\s+extra\s+beds?(?:\s*\([^)]*\))?$/i
      );
      if (numberedMatch) {
        const count = Number.parseInt(numberedMatch[1], 10);
        if (Number.isInteger(count) && count >= 1) {
          return `加床 ${count} 張 (£${count * 25})`;
        }
      }
      if (/^extra\s+bed(?:\s*\([^)]*\))?$/i.test(trimmed)) {
        return '加床 1 張 (£25)';
      }
      return lookup.get(trimmed.toLowerCase()) ?? trimmed;
    })
    .join('、');
}

export function RsvpSection({
  guest,
  inviteType,
  isPreviewMode,
  language,
  isActive = true,
  previousResponses,
}: RsvpSectionProps) {
  const copy = getCopy(language);
  const prefersReduced = useReducedMotion();
  const placeholderItalicClass =
    language === 'yue' ? 'placeholder:not-italic' : 'placeholder:italic';

  const knownEmails = useMemo(
    () => parseEmailList(guest.email),
    [guest.email]
  );
  const hasKnownEmail = knownEmails.length > 0;

  const initialHydrated = useMemo(() => {
    const savedRows =
      previousResponses && previousResponses.length > 0
        ? previousResponses
        : loadLocalRsvpResponses(guest.guest_id);
    return hydrateRsvpFormFromResponses({
      membersList: parseHouseholdMembers(guest),
      knownEmails,
      previousResponses: savedRows,
      knownDietaryTags: KNOWN_DIETARY_TAG_VALUES,
      knownRoomRequestTags: KNOWN_ROOM_REQUEST_TAG_VALUES,
    });
  }, [
    guest.guest_id,
    guest.adults,
    guest.children,
    guest.members,
    knownEmails,
    previousResponses,
  ]);

  const [members, setMembers] = useState<MemberFormState[]>(
    () => initialHydrated.members
  );
  const [stayingOvernight, setStayingOvernight] = useState<OvernightSelection>(
    () => initialHydrated.stayingOvernight
  );
  const [roomsNeeded, setRoomsNeeded] = useState<number>(
    () => initialHydrated.roomsNeeded
  );
  const [extraBeds, setExtraBeds] = useState<number>(
    () => initialHydrated.extraBeds
  );
  const [roomRequestTags, setRoomRequestTags] = useState<string[]>(
    () => initialHydrated.roomRequestTags
  );
  const [roomRequests, setRoomRequests] = useState<string>(
    () => initialHydrated.roomRequests
  );
  const [additionalEmails, setAdditionalEmails] = useState<string[]>(
    () => initialHydrated.additionalEmails
  );
  const [emailInput, setEmailInput] = useState('');
  const [emailInputError, setEmailInputError] = useState<string | null>(null);
  const [showAdditionalEmailInput, setShowAdditionalEmailInput] =
    useState<boolean>(
      () => !hasKnownEmail || initialHydrated.additionalEmails.length > 0
    );
  const [sharedNotes, setSharedNotes] = useState(
    () => initialHydrated.sharedNotes
  );
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedPayload, setSubmittedPayload] =
    useState<RsvpSubmissionPayload | null>(null);
  const [lastSubmittedPayload, setLastSubmittedPayload] =
    useState<RsvpSubmissionPayload | null>(() => {
      if (!initialHydrated.hasSavedResponse) return null;
      const savedRows =
        previousResponses && previousResponses.length > 0
          ? previousResponses
          : loadLocalRsvpResponses(guest.guest_id);
      return savedRows.length > 0
        ? { guest_id: guest.guest_id, responses: savedRows }
        : null;
    });
  const [wasSimulated, setWasSimulated] = useState(false);
  const [hasUpdatedOnce, setHasUpdatedOnce] = useState(
    () => initialHydrated.hasSavedResponse
  );
  const confirmationRef = useRef<HTMLDivElement | null>(null);
  const reactionRef = useRef<HTMLDivElement | null>(null);
  const lastCompensatedPayloadRef = useRef<RsvpSubmissionPayload | null>(null);

  const allGuestsDeclined =
    members.length > 0 && members.every((m) => m.attending === 'No');
  const reactionState = resolveRsvpReactionState(
    lastSubmittedPayload?.responses
  );

  // Compensate scroll position synchronously before paint when a new RSVP
  // submission collapses the tall form into the shorter confirmation summary,
  // keeping the closing character & message visible alongside as much of the
  // summary controls as fit.
  useLayoutEffect(() => {
    if (!submittedPayload) {
      lastCompensatedPayloadRef.current = null;
      return;
    }
    if (!isActive || submittedPayload === lastCompensatedPayloadRef.current) {
      return;
    }
    const confirmationEl = confirmationRef.current;
    const reactionEl = reactionRef.current;
    if (!confirmationEl || !reactionEl) return;

    lastCompensatedPayloadRef.current = submittedPayload;

    const headerEl = document.querySelector<HTMLElement>(
      '[data-testid="site-navigation"]'
    );
    const headerHeight = headerEl
      ? headerEl.getBoundingClientRect().height
      : 72;
    const confirmationTop =
      confirmationEl.getBoundingClientRect().top + window.scrollY;
    const reactionBottom =
      reactionEl.getBoundingClientRect().bottom + window.scrollY;
    const viewportHeight = window.innerHeight;
    const maxScrollY = Math.max(
      0,
      document.documentElement.scrollHeight - viewportHeight
    );

    const targetY = computePostRsvpScrollTarget({
      confirmationTop,
      reactionBottom,
      viewportHeight,
      maxScrollY,
      topOffsetPx: headerHeight + 16,
      bottomMarginPx: 24,
    });

    window.scrollTo({ top: targetY, behavior: 'instant' });
  }, [submittedPayload, isActive]);

  // Re-synchronise form whenever guest record or fetched previous responses change
  useEffect(() => {
    const savedRows =
      previousResponses && previousResponses.length > 0
        ? previousResponses
        : loadLocalRsvpResponses(guest.guest_id);
    const hydrated = hydrateRsvpFormFromResponses({
      membersList: parseHouseholdMembers(guest),
      knownEmails: parseEmailList(guest.email),
      previousResponses: savedRows,
      knownDietaryTags: KNOWN_DIETARY_TAG_VALUES,
      knownRoomRequestTags: KNOWN_ROOM_REQUEST_TAG_VALUES,
    });

    setMembers(hydrated.members);
    setStayingOvernight(hydrated.stayingOvernight);
    setRoomsNeeded(hydrated.roomsNeeded);
    setExtraBeds(hydrated.extraBeds);
    setRoomRequestTags(hydrated.roomRequestTags);
    setRoomRequests(hydrated.roomRequests);
    setAdditionalEmails(hydrated.additionalEmails);
    setSharedNotes(hydrated.sharedNotes);
    setEmailInput('');
    setEmailInputError(null);
    setShowAdditionalEmailInput(
      parseEmailList(guest.email).length === 0 ||
        hydrated.additionalEmails.length > 0
    );
    setValidationErrors([]);
    setSubmitError(null);
    setSubmittedPayload(null);
    setLastSubmittedPayload(
      hydrated.hasSavedResponse && savedRows.length > 0
        ? { guest_id: guest.guest_id, responses: savedRows }
        : null
    );
    setHasUpdatedOnce(hydrated.hasSavedResponse);
  }, [
    guest.guest_id,
    guest.adults,
    guest.children,
    guest.members,
    guest.household_name,
    guest.email,
    previousResponses,
  ]);

  // Clear stale validation messages when user switches language
  useEffect(() => {
    if (validationErrors.length > 0) {
      setValidationErrors([]);
    }
    if (emailInputError) {
      setEmailInputError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const handleAddEmails = () => {
    const candidates = parseEmailList(emailInput);
    if (candidates.length === 0) {
      setEmailInputError(copy.rsvp.emailInvalidError);
      return;
    }

    const existingLower = new Set(
      [...knownEmails, ...additionalEmails].map((e) => e.toLowerCase())
    );
    const toAdd: string[] = [];

    for (const candidate of candidates) {
      if (!isValidEmail(candidate)) {
        setEmailInputError(copy.rsvp.emailInvalidError);
        return;
      }
      if (existingLower.has(candidate.toLowerCase())) {
        setEmailInputError(copy.rsvp.emailDuplicateError);
        return;
      }
      existingLower.add(candidate.toLowerCase());
      toAdd.push(candidate);
    }

    setAdditionalEmails((prev) => [...prev, ...toAdd]);
    setEmailInput('');
    setEmailInputError(null);
  };

  const handleRemoveAdditionalEmail = (emailToRemove: string) => {
    setAdditionalEmails((prev) => prev.filter((e) => e !== emailToRemove));
    if (emailInputError) setEmailInputError(null);
  };

  const handleEmailKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddEmails();
    }
  };

  const updateMember = (
    index: number,
    updater: (prev: MemberFormState) => MemberFormState
  ) => {
    setMembers((prev) =>
      prev.map((item, idx) => (idx === index ? updater(item) : item))
    );
    if (validationErrors.length > 0) setValidationErrors([]);
  };

  const toggleDietaryTag = (memberIndex: number, tagValue: string) => {
    updateMember(memberIndex, (member) => {
      const exists = member.dietaryTags.includes(tagValue);
      return {
        ...member,
        dietaryTags: exists
          ? member.dietaryTags.filter((t) => t !== tagValue)
          : [...member.dietaryTags, tagValue],
      };
    });
  };

  const toggleRoomRequestTag = (tagValue: string) => {
    setRoomRequestTags((prev) =>
      prev.includes(tagValue)
        ? prev.filter((t) => t !== tagValue)
        : [...prev, tagValue]
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    // Include any pending email typed into the input box even if guest clicked Submit directly
    let effectiveAdditionalEmails = [...additionalEmails];
    if (emailInput.trim().length > 0) {
      const pending = parseEmailList(emailInput);
      const invalidPending = pending.find((addr) => !isValidEmail(addr));
      if (pending.length === 0 || invalidPending) {
        setEmailInputError(copy.rsvp.emailInvalidError);
        return;
      }
      const existingLower = new Set(
        [...knownEmails, ...effectiveAdditionalEmails].map((e) =>
          e.toLowerCase()
        )
      );
      const uniquePending = pending.filter(
        (addr) => !existingLower.has(addr.toLowerCase())
      );
      effectiveAdditionalEmails = [
        ...effectiveAdditionalEmails,
        ...uniquePending,
      ];
      setAdditionalEmails(effectiveAdditionalEmails);
      setEmailInput('');
      setEmailInputError(null);
    }

    const maxExtraBedsForParty = Math.max(1, roomsNeeded) * 2;
    const accommodation: AccommodationFormState = {
      staying_overnight: stayingOvernight,
      rooms_needed: roomsNeeded,
      room_requests: buildRoomRequestsString(
        roomRequestTags,
        roomRequests,
        extraBeds,
        maxExtraBedsForParty
      ),
    };

    const check = validateRsvpForm({
      guestId: guest.guest_id,
      members,
      accommodation,
      language,
    });

    if (!check.valid) {
      setValidationErrors(check.errors);
      return;
    }

    const payload = buildRsvpPayload({
      guestId: guest.guest_id,
      members,
      accommodation,
      sharedNotes,
      knownEmails,
      additionalEmails: effectiveAdditionalEmails,
    });

    setIsSubmitting(true);
    const result = await submitRsvpResponses(APPS_SCRIPT_URL, payload, {
      previewMode: isPreviewMode,
      language,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.errorMessage || copy.rsvp.submitFallbackError);
      return;
    }

    saveLocalRsvpResponses(guest.guest_id, payload.responses);
    setSubmittedPayload(payload);
    setLastSubmittedPayload(payload);
    setWasSimulated(Boolean(result.simulated));
    setHasUpdatedOnce(true);
  };

  const handleDownloadIcs = () => {
    const icsContent = generateWeddingIcs({
      inviteType,
      coupleNames: WEDDING_CONFIG.couple.displayNames,
      location: WEDDING_CONFIG.venue.fullAddress,
      householdName: guest.household_name,
      language,
    });

    const blob = new Blob([icsContent], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Thomas-and-Tiffany-Wedding-2027.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="rsvp"
      className="scroll-mt-20 relative max-w-4xl mx-auto px-5 sm:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20"
    >
      <BotanicalDivider label={copy.rsvp.divider} />

      <div className="mt-10 sm:mt-12 text-center max-w-2xl mx-auto">
        <p className="text-[13px] sm:text-sm tracking-[0.16em] uppercase text-[#7A571A] font-medium">
          {language === 'en'
            ? `${copy.rsvp.deadlinePrefix} ${WEDDING_CONFIG.date.rsvpDeadline[language]}`
            : `${copy.rsvp.deadlinePrefix}${WEDDING_CONFIG.date.rsvpDeadline[language]}`}
        </p>
        <h2 className="mt-5 sm:mt-6 font-serif text-4xl sm:text-5xl leading-[1.12] text-[#2B211B]">
          <span className="block font-sans not-italic text-[15px] sm:text-base font-normal leading-snug tracking-normal text-[#3E3128] mb-1.5">
            {copy.rsvp.welcomeHeading}
          </span>
          {guest.household_name}
        </h2>
        <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#3E3128]">
          {copy.rsvp.instructions}
        </p>
      </div>

      {isActive && (
        <CharacterScene
          sceneId={9}
          language={language}
          className="mt-8 mb-2 sm:mt-10 sm:mb-4 px-0!"
        />
      )}

      {submittedPayload ? (
        <div
          ref={confirmationRef}
          data-testid="rsvp-confirmation"
          className="mt-4 sm:mt-6 bg-[#FDFBF7] gold-card-frame rounded-2xl p-6 sm:p-10"
        >
          <div className="flex flex-col items-center text-center pb-8 border-b border-[#CFA95B]/50">
            <img
              src={confirmedSketch}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-16 h-16 sm:w-[74px] sm:h-[74px] object-contain watercolour-spot-blend select-none pointer-events-none"
            />
            <h3 className="mt-4 font-serif text-3xl sm:text-4xl text-[#2B211B]">
              {language === 'en'
                ? `${copy.rsvp.confirmThankYou} ${guest.household_name}`
                : `${copy.rsvp.confirmThankYou}${guest.household_name}`}
            </h3>
            <p className="mt-2 text-[15px] sm:text-base leading-relaxed text-[#3E3128] max-w-lg">
              {submittedPayload.responses.some((r) => r.attending === 'Yes')
                ? copy.rsvp.confirmAttendingBody
                : copy.rsvp.confirmDeclineBody}
            </p>
            {wasSimulated && (
              <p className="mt-2 text-[13.5px] text-[#5A4A3D]">
                {copy.rsvp.confirmSimulatedNote}
              </p>
            )}
          </div>

          {/* Summary of submitted responses */}
          <div className="mt-7">
            <h4 className="text-[13px] font-medium tracking-[0.16em] uppercase text-[#7A571A]">
              {copy.rsvp.summaryHeading}
            </h4>
            <ul className="mt-4 divide-y divide-[#DFD0B5]">
              {submittedPayload.responses.map((row, idx) => (
                <li
                  key={`${row.guest_name}-${idx}`}
                  className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                >
                  <div>
                    <p className="font-serif text-[1.35rem] text-[#2B211B]">
                      {row.guest_name}
                    </p>
                    <p className="mt-0.5 text-sm text-[#5A4A3D]">
                      {copy.rsvp.summaryDietaryLabel}{' '}
                      {formatDietarySummary(row.dietary_requirements, language)}
                    </p>
                  </div>
                  <span
                    className={`text-[15px] font-medium whitespace-nowrap ${
                      row.attending === 'Yes'
                        ? 'text-[#7E2326]'
                        : 'text-[#5A4A3D]'
                    }`}
                  >
                    {row.attending === 'Yes'
                      ? copy.rsvp.summaryAttendingBadge
                      : copy.rsvp.summaryDeclineBadge}
                  </span>
                </li>
              ))}
            </ul>

            {(() => {
              const attendingRows = submittedPayload.responses.filter(
                (r) => r.attending === 'Yes'
              );
              if (attendingRows.length === 0) return null;

              const isStaying = attendingRows.some(
                (r) => r.staying_overnight === 'Yes'
              );
              const roomsValue =
                attendingRows.find((r) => r.rooms_needed.trim().length > 0)
                  ?.rooms_needed ?? '';
              const roomRequestsValue =
                attendingRows.find((r) => r.room_requests.trim().length > 0)
                  ?.room_requests ?? '';
              const parsedRooms = Number(roomsValue);
              const roomUnit =
                parsedRooms === 1
                  ? copy.rsvp.summaryRoomsSingular
                  : copy.rsvp.summaryRoomsPlural;

              return (
                <div className="mt-4 pt-4 border-t border-[#DFD0B5] text-[15px] text-[#3E3128] space-y-1.5">
                  <div>
                    <span className="font-semibold text-[#2B211B]">
                      {copy.rsvp.summaryOvernightLabel}{' '}
                    </span>
                    {isStaying
                      ? `${copy.rsvp.summaryYes} · ${roomsValue} ${roomUnit}`
                      : copy.rsvp.summaryNotStaying}
                  </div>
                  {isStaying && roomRequestsValue && (
                    <div>
                      <span className="font-semibold text-[#2B211B]">
                        {copy.rsvp.summaryRoomRequestsLabel}{' '}
                      </span>
                      {formatRoomRequestsSummary(roomRequestsValue, language)}
                    </div>
                  )}
                </div>
              );
            })()}

            {submittedPayload.responses[0]?.update_emails ? (
              <div className="mt-4 pt-4 border-t border-[#DFD0B5] text-[15px] text-[#3E3128]">
                <span className="font-semibold text-[#2B211B]">
                  {copy.rsvp.summaryEmailsLabel}{' '}
                </span>
                {submittedPayload.responses[0].update_emails}
              </div>
            ) : null}

            {submittedPayload.responses[0]?.notes ? (
              <div className="mt-4 pt-4 border-t border-[#DFD0B5] text-[15px] text-[#3E3128]">
                <span className="font-semibold text-[#2B211B]">
                  {copy.rsvp.summaryNotesLabel}{' '}
                </span>
                {submittedPayload.responses[0].notes}
              </div>
            ) : null}
          </div>

          <div className="mt-9 pt-6 border-t border-[#DFD0B5] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleDownloadIcs}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 text-[15px] font-medium text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D] rounded-md transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" aria-hidden="true" />
              {copy.rsvp.addToCalendar}
            </button>

            <button
              type="button"
              onClick={() => setSubmittedPayload(null)}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 text-[15px] font-medium text-[#2B211B] border border-[#CEB689] hover:border-[#7A571A] rounded-md transition-colors cursor-pointer"
            >
              <Edit3 className="w-4 h-4" aria-hidden="true" />
              {copy.rsvp.editRsvp}
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-4 sm:mt-6 bg-[#FDFBF7] gold-card-frame rounded-2xl p-6 sm:p-10 space-y-8"
        >
          {/* Individual Guest Rows */}
          <div className="divide-y divide-[#CFA95B]/45">
            {members.map((member, index) => {
              const displayLabel =
                member.guest_name.trim() || `Guest ${index + 1}`;
              const isAttending = member.attending === 'Yes';

              return (
                <div
                  key={`member-${index}`}
                  className={index === 0 ? 'pb-8' : 'py-8'}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-2xl sm:text-[1.78rem] text-[#2B211B]">
                        {member.guest_name}
                      </h3>
                    </div>

                    {/* Attending Yes / No buttons */}
                    <div
                      role="group"
                      aria-label={`${copy.rsvp.attendanceGroupAria} ${displayLabel}`}
                      className="flex flex-wrap items-center gap-2.5 shrink-0"
                    >
                      <button
                        type="button"
                        aria-pressed={member.attending === 'Yes'}
                        onClick={() =>
                          updateMember(index, (prev) => ({
                            ...prev,
                            attending: 'Yes',
                          }))
                        }
                        className={`min-h-[44px] px-5 py-2.5 text-[15px] font-medium rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
                          member.attending === 'Yes'
                            ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                            : 'bg-[#FAF6EE] text-[#2B211B] border-[#CEB689] hover:border-[#7A571A]'
                        }`}
                      >
                        {copy.rsvp.attendingYes}
                      </button>
                      <button
                        type="button"
                        aria-pressed={member.attending === 'No'}
                        onClick={() =>
                          updateMember(index, (prev) => ({
                            ...prev,
                            attending: 'No',
                          }))
                        }
                        className={`min-h-[44px] px-5 py-2.5 text-[15px] font-medium rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
                          member.attending === 'No'
                            ? 'bg-[#2B211B] text-[#FAF6EC] border-[#2B211B]'
                            : 'bg-[#FAF6EE] text-[#2B211B] border-[#CEB689] hover:border-[#2B211B]'
                        }`}
                      >
                        {copy.rsvp.attendingNo}
                      </button>
                    </div>
                  </div>

                  {/* Smoothly expanded details when guest is attending */}
                  <AnimatePresence initial={false}>
                    {isAttending && (
                      <motion.div
                        key={`attending-details-${index}`}
                        data-testid={`attending-details-${index}`}
                        initial={
                          prefersReduced
                            ? { opacity: 1 }
                            : { height: 0, opacity: 0 }
                        }
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={
                          prefersReduced
                            ? { opacity: 0 }
                            : { height: 0, opacity: 0 }
                        }
                        transition={{
                          height: { duration: 0.34, ease: [0.16, 1, 0.3, 1] },
                          opacity: { duration: 0.24, ease: 'easeOut' },
                        }}
                        className="overflow-hidden"
                      >
                        <div className="pt-6">
                          <div className="pt-5 border-t border-[#E6DAC2] space-y-5">
                            {/* Dietary Requirements */}
                            <div>
                              <p className="text-[13px] font-medium tracking-wider uppercase text-[#7A571A]">
                                {copy.rsvp.dietaryHeading} {displayLabel}
                              </p>
                              <div className="mt-2.5 flex flex-wrap gap-2">
                                {WEDDING_CONFIG.dietaryOptions.map((option) => {
                                  const selected = member.dietaryTags.includes(
                                    option.value
                                  );
                                  const tagLabel = option.label[language];
                                  return (
                                    <button
                                      key={option.value}
                                      type="button"
                                      aria-pressed={selected}
                                      onClick={() =>
                                        toggleDietaryTag(index, option.value)
                                      }
                                      className={`inline-flex items-center gap-2 min-h-[40px] pl-3 pr-3.5 py-2 text-sm sm:text-[15px] font-medium rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
                                        selected
                                          ? 'bg-[#7E2326] border-[#7E2326] text-[#FAF6EC] shadow-xs'
                                          : 'bg-[#F4EDE0]/90 border-[#D6C29C] text-[#3E3128] hover:border-[#7A571A] hover:bg-[#EFE5D2]'
                                      }`}
                                    >
                                      <span
                                        aria-hidden="true"
                                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                                          selected
                                            ? 'bg-[#FAF6EC]/20 border-[#FAF6EC]/75 text-[#FAF6EC]'
                                            : 'border-[#BFA472] bg-[#FDFBF7]'
                                        }`}
                                      >
                                        <Check
                                          className={`w-2.5 h-2.5 transition-opacity ${
                                            selected ? 'opacity-100' : 'opacity-0'
                                          }`}
                                          strokeWidth={3}
                                        />
                                      </span>
                                      <span>{tagLabel}</span>
                                    </button>
                                  );
                                })}
                              </div>
                              <div className="mt-4">
                                <label
                                  htmlFor={`dietary-custom-${index}`}
                                  className="block text-[13.5px] font-medium text-[#5A4A3D] mb-1.5"
                                >
                                  {copy.rsvp.dietaryCustomLabel}
                                  <span className="sr-only">
                                    {' '}
                                    ({displayLabel})
                                  </span>
                                </label>
                                <div className="relative">
                                  <Pencil
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C7454]"
                                    aria-hidden="true"
                                  />
                                  <input
                                    id={`dietary-custom-${index}`}
                                    type="text"
                                    value={member.dietaryCustom}
                                    onChange={(e) =>
                                      updateMember(index, (prev) => ({
                                        ...prev,
                                        dietaryCustom: e.target.value,
                                      }))
                                    }
                                    placeholder={copy.rsvp.dietaryPlaceholder}
                                    className={`w-full min-h-[44px] pl-10 pr-3.5 py-2.5 text-base sm:text-[15px] bg-white border border-[#C8B28A] border-b-[#B59867] rounded-lg shadow-[inset_0_1px_2px_rgba(43,33,27,0.08)] text-[#2B211B] placeholder:text-[#7D6B58] ${placeholderItalicClass} focus:border-[#7A571A] focus:ring-2 focus:ring-[#CFA95B]/35 focus:outline-none transition-shadow`}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Single Party-Level Overnight Accommodation Section */}
          <AnimatePresence initial={false}>
            {!allGuestsDeclined && (
              <motion.div
                key="party-accommodation-panel"
                data-testid="rsvp-accommodation-section"
                initial={
                  prefersReduced
                    ? { opacity: 1 }
                    : { height: 0, opacity: 0 }
                }
                animate={{ height: 'auto', opacity: 1 }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { height: 0, opacity: 0 }
                }
                transition={{
                  height: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
                  opacity: { duration: 0.22, ease: 'easeOut' },
                }}
                className="overflow-hidden"
              >
                <div className="pt-6 border-t border-[#DFD0B5] space-y-5">
                  <div className="flex items-center gap-3">
                    <img
                      src={bedSketch}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 sm:w-14 sm:h-14 -my-2 object-contain watercolour-spot-blend select-none pointer-events-none shrink-0"
                    />
                    <h3 className="font-serif text-[1.35rem] sm:text-[1.6rem] text-[#2B211B]">
                      {copy.rsvp.overnightHeading}
                    </h3>
                  </div>

                  <div className="p-4 sm:p-5 rounded-xl bg-[#F4EDE0]/75 border border-[#DECBA8] text-[14.5px] sm:text-[15px] leading-relaxed text-[#3E3128] space-y-2">
                    <p className="font-medium text-[#2B211B]">
                      {copy.rsvp.overnightRateHighlight}
                    </p>
                    <p className="font-semibold text-[#7E2326]">
                      {copy.rsvp.overnightPaymentNote}
                    </p>
                  </div>

                  {/* Single Yes / No toggle for the party (styled to match Attending controls) */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-[15px] font-medium text-[#2B211B]">
                      {copy.rsvp.overnightQuestion}
                    </p>
                    <div
                      role="group"
                      aria-label={copy.rsvp.overnightGroupAria}
                      className="flex flex-wrap items-center gap-2.5 shrink-0"
                    >
                      <button
                        type="button"
                        aria-pressed={stayingOvernight === 'Yes'}
                        onClick={() => {
                          setStayingOvernight('Yes');
                          if (roomsNeeded < 1) setRoomsNeeded(1);
                          if (validationErrors.length > 0) setValidationErrors([]);
                        }}
                        className={`min-h-[44px] px-5 py-2.5 text-[15px] font-medium rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
                          stayingOvernight === 'Yes'
                            ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                            : 'bg-[#FAF6EE] text-[#2B211B] border-[#CEB689] hover:border-[#7A571A]'
                        }`}
                      >
                        {copy.rsvp.overnightYes}
                      </button>
                      <button
                        type="button"
                        aria-pressed={stayingOvernight === 'No'}
                        onClick={() => {
                          setStayingOvernight('No');
                          if (validationErrors.length > 0) setValidationErrors([]);
                        }}
                        className={`min-h-[44px] px-5 py-2.5 text-[15px] font-medium rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
                          stayingOvernight === 'No'
                            ? 'bg-[#2B211B] text-[#FAF6EC] border-[#2B211B]'
                            : 'bg-[#FAF6EE] text-[#2B211B] border-[#CEB689] hover:border-[#2B211B]'
                        }`}
                      >
                        {copy.rsvp.overnightNo}
                      </button>
                    </div>
                  </div>

                  {/* Rooms needed & free-text room requests when staying */}
                  <AnimatePresence initial={false}>
                    {stayingOvernight === 'Yes' && (
                      <motion.div
                        key="accommodation-room-details"
                        data-testid="rsvp-room-details"
                        initial={
                          prefersReduced
                            ? { opacity: 1 }
                            : { height: 0, opacity: 0 }
                        }
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={
                          prefersReduced
                            ? { opacity: 0 }
                            : { height: 0, opacity: 0 }
                        }
                        transition={{
                          height: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
                          opacity: { duration: 0.2, ease: 'easeOut' },
                        }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4 border-t border-[#E6DAC2] space-y-5">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <label
                              htmlFor="rsvp-rooms-needed"
                              className="text-[15px] font-medium text-[#2B211B]"
                            >
                              {copy.rsvp.roomsNeededLabel}
                            </label>
                            <div className="inline-flex items-center gap-2 self-start sm:self-auto">
                              <button
                                type="button"
                                onClick={() => {
                                  const nextRooms = Math.max(1, roomsNeeded - 1);
                                  setRoomsNeeded(nextRooms);
                                  setExtraBeds((prev) =>
                                    Math.min(nextRooms * 2, prev)
                                  );
                                }}
                                disabled={roomsNeeded <= 1}
                                aria-label={copy.rsvp.roomsDecreaseAria}
                                className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-[#CEB689] bg-[#FAF6EE] text-[#2B211B] hover:border-[#7A571A] disabled:opacity-40 transition-colors cursor-pointer"
                              >
                                <Minus className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <input
                                id="rsvp-rooms-needed"
                                type="number"
                                min={1}
                                max={3}
                                value={roomsNeeded}
                                onChange={(e) => {
                                  const next = parseInt(e.target.value, 10);
                                  if (!Number.isNaN(next)) {
                                    const clampedRooms = Math.min(
                                      3,
                                      Math.max(1, next)
                                    );
                                    setRoomsNeeded(clampedRooms);
                                    setExtraBeds((prev) =>
                                      Math.min(clampedRooms * 2, prev)
                                    );
                                  }
                                }}
                                className="w-16 h-10 px-2.5 text-center text-base sm:text-[15px] font-semibold tabular-nums bg-[#FAF6EE] border border-[#D4BF96] rounded-md text-[#2B211B] focus:border-[#7A571A] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setRoomsNeeded((prev) => Math.min(3, prev + 1))
                                }
                                disabled={roomsNeeded >= 3}
                                aria-label={copy.rsvp.roomsIncreaseAria}
                                className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-[#CEB689] bg-[#FAF6EE] text-[#2B211B] hover:border-[#7A571A] disabled:opacity-40 transition-colors cursor-pointer"
                              >
                                <Plus className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <label
                                htmlFor="rsvp-extra-beds"
                                className="block text-[15px] font-medium text-[#2B211B]"
                              >
                                {copy.rsvp.extraBedsLabel}
                              </label>
                              <p className="mt-0.5 text-[13.5px] sm:text-sm text-[#5A4A3D]">
                                {copy.rsvp.extraBedsHelp}
                              </p>
                            </div>
                            <div className="inline-flex items-center gap-2 self-start sm:self-auto">
                              <button
                                type="button"
                                onClick={() =>
                                  setExtraBeds((prev) => Math.max(0, prev - 1))
                                }
                                disabled={extraBeds <= 0}
                                aria-label={copy.rsvp.extraBedsDecreaseAria}
                                className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-[#CEB689] bg-[#FAF6EE] text-[#2B211B] hover:border-[#7A571A] disabled:opacity-40 transition-colors cursor-pointer"
                              >
                                <Minus className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <input
                                id="rsvp-extra-beds"
                                type="number"
                                min={0}
                                max={roomsNeeded * 2}
                                value={extraBeds}
                                onChange={(e) => {
                                  const next = parseInt(e.target.value, 10);
                                  if (!Number.isNaN(next)) {
                                    setExtraBeds(
                                      Math.min(
                                        roomsNeeded * 2,
                                        Math.max(0, next)
                                      )
                                    );
                                  }
                                }}
                                className="w-16 h-10 px-2.5 text-center text-base sm:text-[15px] font-semibold tabular-nums bg-[#FAF6EE] border border-[#D4BF96] rounded-md text-[#2B211B] focus:border-[#7A571A] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setExtraBeds((prev) =>
                                    Math.min(roomsNeeded * 2, prev + 1)
                                  )
                                }
                                disabled={extraBeds >= roomsNeeded * 2}
                                aria-label={copy.rsvp.extraBedsIncreaseAria}
                                className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-[#CEB689] bg-[#FAF6EE] text-[#2B211B] hover:border-[#7A571A] disabled:opacity-40 transition-colors cursor-pointer"
                              >
                                <Plus className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <p className="text-[15px] font-medium text-[#2B211B]">
                              {copy.rsvp.roomRequestsLabel}
                            </p>
                            <p className="mt-1 text-[13.5px] sm:text-sm leading-relaxed text-[#5A4A3D]">
                              {copy.rsvp.roomRequestsHelp}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2">
                              {WEDDING_CONFIG.roomRequestOptions.map(
                                (option) => {
                                  const selected = roomRequestTags.includes(
                                    option.value
                                  );
                                  const tagLabel = option.label[language];
                                  return (
                                    <button
                                      key={option.value}
                                      type="button"
                                      aria-pressed={selected}
                                      onClick={() =>
                                        toggleRoomRequestTag(option.value)
                                      }
                                      className={`inline-flex items-center gap-2 min-h-[40px] pl-3 pr-3.5 py-2 text-sm sm:text-[15px] font-medium rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
                                        selected
                                          ? 'bg-[#7E2326] border-[#7E2326] text-[#FAF6EC] shadow-xs'
                                          : 'bg-[#F4EDE0]/90 border-[#D6C29C] text-[#3E3128] hover:border-[#7A571A] hover:bg-[#EFE5D2]'
                                      }`}
                                    >
                                      <span
                                        aria-hidden="true"
                                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                                          selected
                                            ? 'bg-[#FAF6EC]/20 border-[#FAF6EC]/75 text-[#FAF6EC]'
                                            : 'border-[#BFA472] bg-[#FDFBF7]'
                                        }`}
                                      >
                                        <Check
                                          className={`w-2.5 h-2.5 transition-opacity ${
                                            selected
                                              ? 'opacity-100'
                                              : 'opacity-0'
                                          }`}
                                          strokeWidth={3}
                                        />
                                      </span>
                                      <span>{tagLabel}</span>
                                    </button>
                                  );
                                }
                              )}
                            </div>

                            <div className="mt-4">
                              <label
                                htmlFor="rsvp-room-requests"
                                className="block text-[13.5px] font-medium text-[#5A4A3D] mb-1.5"
                              >
                                {copy.rsvp.roomRequestsCustomLabel}
                              </label>
                              <textarea
                                id="rsvp-room-requests"
                                rows={2}
                                value={roomRequests}
                                onChange={(e) =>
                                  setRoomRequests(e.target.value)
                                }
                                placeholder={copy.rsvp.roomRequestsPlaceholder}
                                className={`w-full min-h-[78px] max-h-[220px] px-3.5 py-2.5 text-base sm:text-[15px] leading-6 bg-white border border-[#C8B28A] border-b-[#B59867] rounded-lg shadow-[inset_0_1px_2px_rgba(43,33,27,0.08)] text-[#2B211B] placeholder:text-[#7D6B58] ${placeholderItalicClass} focus:border-[#7A571A] focus:ring-2 focus:ring-[#CFA95B]/35 focus:outline-none transition-shadow resize-y`}
                              />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Wedding Updates by Email Section */}
          <div
            data-testid="rsvp-email-section"
            className="pt-6 border-t border-[#DFD0B5] space-y-4"
          >
            <div className="flex items-start gap-3">
              <img
                src={envelopeSketch}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-11 h-11 sm:w-[52px] sm:h-[52px] -my-1 object-contain watercolour-spot-blend select-none pointer-events-none shrink-0 mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-serif text-[1.35rem] sm:text-[1.6rem] text-[#2B211B]">
                  {copy.rsvp.emailUpdatesHeading}
                </h3>
                <p className="mt-1 text-[14.5px] sm:text-[15px] leading-relaxed text-[#3E3128]">
                  {hasKnownEmail
                    ? copy.rsvp.emailKnownMessage
                    : copy.rsvp.emailUnknownMessage}
                </p>
              </div>
            </div>

            {/* Pre-filled known email address(es) from the Guests list */}
            {hasKnownEmail && (
              <div className="p-3 sm:p-3.5 bg-[#F4EDE0]/80 border border-[#DECBA8] rounded-lg flex flex-wrap items-center gap-2">
                {knownEmails.map((email) => (
                  <span
                    key={email}
                    className="inline-flex items-center gap-1.5 max-w-full px-2.5 sm:px-3 py-1.5 text-[13px] sm:text-[15px] font-medium text-[#7E2326] bg-[#FDFBF7] border border-[#D4BF96] rounded-md"
                  >
                    <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#7A571A]" aria-hidden="true" />
                    <span className="break-words [overflow-wrap:anywhere]">{email}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Toggle button for known-email guests to optionally add extra addresses */}
            {hasKnownEmail && !showAdditionalEmailInput && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowAdditionalEmailInput(true)}
                  className="inline-flex items-center gap-1.5 py-1 text-[14.5px] sm:text-[15px] font-medium text-[#7E2326] hover:text-[#631A1D] underline underline-offset-4 cursor-pointer"
                >
                  {copy.rsvp.emailKnownAddToggle}
                </button>
              </div>
            )}

            {/* Email adder input (always open when email is unknown, smoothly expanded when known) */}
            <AnimatePresence initial={false}>
              {(!hasKnownEmail || showAdditionalEmailInput) && (
                <motion.div
                  key="additional-email-panel"
                  initial={
                    prefersReduced
                      ? { opacity: 1 }
                      : { height: 0, opacity: 0 }
                  }
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { height: 0, opacity: 0 }
                  }
                  transition={{
                    height: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
                    opacity: { duration: 0.2, ease: 'easeOut' },
                  }}
                  className="overflow-hidden"
                >
                  <div className="space-y-3 pt-1">
                    {hasKnownEmail && (
                      <p className="text-[13.5px] sm:text-sm leading-relaxed text-[#5A4A3D]">
                        {copy.rsvp.emailKnownAddPrompt}
                      </p>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2">
                      <label htmlFor="rsvp-update-email" className="sr-only">
                        {copy.rsvp.emailInputLabel}
                      </label>
                      <input
                        id="rsvp-update-email"
                        type="email"
                        value={emailInput}
                        onChange={(e) => {
                          setEmailInput(e.target.value);
                          if (emailInputError) setEmailInputError(null);
                        }}
                        onKeyDown={handleEmailKeyDown}
                        placeholder={copy.rsvp.emailInputPlaceholder}
                        className={`flex-1 min-h-[44px] px-3.5 py-2.5 text-base sm:text-[15px] bg-white border border-[#C8B28A] border-b-[#B59867] rounded-lg shadow-[inset_0_1px_2px_rgba(43,33,27,0.08)] text-[#2B211B] placeholder:text-[#7D6B58] ${placeholderItalicClass} focus:border-[#7A571A] focus:ring-2 focus:ring-[#CFA95B]/35 focus:outline-none transition-shadow`}
                      />
                      <button
                        type="button"
                        onClick={handleAddEmails}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 text-[15px] font-medium text-[#7E2326] bg-[#EFE6D4] hover:bg-[#E5D7BC] border border-[#CEB689] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        {copy.rsvp.emailAddButton}
                      </button>
                    </div>

                    {emailInputError && (
                      <p role="alert" className="text-sm font-medium text-[#8C1D1F]">
                        {emailInputError}
                      </p>
                    )}

                    {additionalEmails.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[13.5px] sm:text-sm font-medium text-[#5A4A3D]">
                          {hasKnownEmail
                            ? copy.rsvp.emailAdditionalHeading
                            : copy.rsvp.emailAddedHeading}
                        </p>
                        <ul className="flex flex-wrap gap-2">
                          {additionalEmails.map((email) => (
                            <li
                              key={email}
                              className="inline-flex items-center gap-1.5 max-w-full pl-2.5 sm:pl-3 pr-1.5 py-1 text-[13px] sm:text-[15px] text-[#2B211B] bg-[#FAF6EE] border border-[#D4BF96] rounded-md"
                            >
                              <span className="break-words [overflow-wrap:anywhere]">{email}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveAdditionalEmail(email)}
                                aria-label={`${copy.rsvp.emailRemoveAria}: ${email}`}
                                className="inline-flex items-center justify-center w-7 h-7 rounded text-[#5A4A3D] hover:text-[#2B211B] hover:bg-[#E5D7BC] transition-colors cursor-pointer shrink-0"
                              >
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Additional Notes */}
          <div className="pt-6 border-t border-[#DFD0B5]">
            <label
              htmlFor="shared-notes"
              className="block text-[15px] font-medium text-[#2B211B]"
            >
              {copy.rsvp.notesLabel}
            </label>
            <p className="mt-1 text-[13.5px] sm:text-sm leading-relaxed text-[#5A4A3D]">
              {copy.rsvp.notesHelp}
            </p>
            <textarea
              id="shared-notes"
              rows={3}
              value={sharedNotes}
              onChange={(e) => setSharedNotes(e.target.value)}
              placeholder={copy.rsvp.notesPlaceholder}
              className={`mt-2.5 w-full min-h-[100px] max-h-[260px] px-4 py-3 text-base sm:text-[15px] leading-6 bg-white border border-[#C8B28A] border-b-[#B59867] rounded-lg shadow-[inset_0_1px_2px_rgba(43,33,27,0.08)] text-[#2B211B] placeholder:text-[#7D6B58] ${placeholderItalicClass} focus:border-[#7A571A] focus:ring-2 focus:ring-[#CFA95B]/35 focus:outline-none transition-shadow resize-y`}
            />
          </div>

          {/* Inline validation or submission errors */}
          {validationErrors.length > 0 && (
            <div
              role="alert"
              className="p-4 bg-[#F9ECEA] border border-[#DFB4B0] rounded-lg text-[15px] text-[#7E2326]"
            >
              <ul className="list-disc pl-5 space-y-1">
                {validationErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="p-4 bg-[#F9ECEA] border border-[#DFB4B0] rounded-lg text-[15px] text-[#7E2326]"
            >
              {submitError}
            </div>
          )}

          {/* Submit / Update CTA */}
          <div className="pt-5 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <p className="relative z-10 text-[13.5px] sm:text-sm leading-relaxed text-[#5A4A3D]">
              {isPreviewMode
                ? copy.rsvp.previewFooterNote
                : copy.rsvp.liveFooterNote}
            </p>
            <div className="relative inline-flex items-center justify-center shrink-0 sm:mr-8">
              <WatercolourFlourish
                variant="cta-sweep"
                testId="flourish-rsvp-submit"
                className="absolute top-1/2 left-1/2 -translate-x-[53%] -translate-y-1/2 w-[255px] sm:w-[268px] max-w-[84vw] h-auto scale-y-[1.12] opacity-95 z-0"
              />
              <GoldGlitterOverlay
                variant="cta-sweep"
                testId="glitter-rsvp-submit"
                className="absolute top-1/2 left-1/2 -translate-x-[53%] -translate-y-1/2 w-[255px] sm:w-[268px] max-w-[84vw] h-auto z-[5]"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="relative z-10 w-full sm:w-auto min-h-[46px] px-8 py-3.5 text-[15px] font-medium text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D] disabled:opacity-60 rounded-md ring-1 ring-[#CFA95B]/60 transition-colors whitespace-nowrap cursor-pointer shadow-xs"
              >
                {isSubmitting
                  ? copy.rsvp.submittingButton
                  : hasUpdatedOnce
                  ? copy.rsvp.updateButton
                  : copy.rsvp.submitButton}
              </button>
            </div>
          </div>
        </form>
      )}

      {isActive && (
        <div ref={reactionRef}>
          <RsvpCharacterReaction
            state={reactionState}
            language={language}
            className="mt-6 sm:mt-8"
          />
        </div>
      )}
    </section>
  );
}
