import { useEffect, useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CalendarPlus, Check, Edit3, Mail, Plus, X } from 'lucide-react';
import { getCopy } from '../data/translations';
import {
  APPS_SCRIPT_URL,
  WEDDING_CONFIG,
  type GuestRecord,
  type InviteType,
  type LanguageCode,
} from '../data/weddingData';
import {
  buildRsvpPayload,
  createInitialMemberStates,
  generateWeddingIcs,
  isValidEmail,
  parseEmailList,
  parseGuestMembers,
  submitRsvpResponses,
  validateRsvpForm,
  type MemberFormState,
  type RsvpSubmissionPayload,
} from '../utils/rsvpLogic';
import { BotanicalDivider } from './BotanicalParallax';

interface RsvpSectionProps {
  guest: GuestRecord;
  inviteType: InviteType;
  isPreviewMode: boolean;
  language: LanguageCode;
}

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

export function RsvpSection({
  guest,
  inviteType,
  isPreviewMode,
  language,
}: RsvpSectionProps) {
  const copy = getCopy(language);
  const prefersReduced = useReducedMotion();

  const knownEmails = useMemo(
    () => parseEmailList(guest.email),
    [guest.email]
  );
  const hasKnownEmail = knownEmails.length > 0;

  const [members, setMembers] = useState<MemberFormState[]>(() =>
    createInitialMemberStates(parseGuestMembers(guest.members))
  );
  const [additionalEmails, setAdditionalEmails] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState('');
  const [emailInputError, setEmailInputError] = useState<string | null>(null);
  const [showAdditionalEmailInput, setShowAdditionalEmailInput] =
    useState<boolean>(() => !hasKnownEmail);
  const [sharedNotes, setSharedNotes] = useState('');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedPayload, setSubmittedPayload] =
    useState<RsvpSubmissionPayload | null>(null);
  const [wasSimulated, setWasSimulated] = useState(false);
  const [hasUpdatedOnce, setHasUpdatedOnce] = useState(false);

  // Re-synchronise form whenever guest record changes
  useEffect(() => {
    setMembers(createInitialMemberStates(parseGuestMembers(guest.members)));
    setAdditionalEmails([]);
    setEmailInput('');
    setEmailInputError(null);
    setShowAdditionalEmailInput(parseEmailList(guest.email).length === 0);
    setValidationErrors([]);
    setSubmitError(null);
    setSubmittedPayload(null);
  }, [guest.guest_id, guest.members, guest.household_name, guest.email]);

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

    const check = validateRsvpForm({
      guestId: guest.guest_id,
      members,
      language,
    });

    if (!check.valid) {
      setValidationErrors(check.errors);
      return;
    }

    const payload = buildRsvpPayload({
      guestId: guest.guest_id,
      members,
      sharedNotes,
      knownEmails,
      additionalEmails: effectiveAdditionalEmails,
    });

    setIsSubmitting(true);
    const result = await submitRsvpResponses(APPS_SCRIPT_URL, payload, {
      previewMode: isPreviewMode,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(
        language === 'en' && result.errorMessage
          ? result.errorMessage
          : copy.rsvp.submitFallbackError
      );
      return;
    }

    setSubmittedPayload(payload);
    setWasSimulated(Boolean(result.simulated));
    setHasUpdatedOnce(true);
  };

  const handleDownloadIcs = () => {
    const icsContent = generateWeddingIcs({
      inviteType,
      coupleNames: WEDDING_CONFIG.couple.displayNames,
      location: WEDDING_CONFIG.venue.fullAddress,
      householdName: guest.household_name,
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
      className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 pt-14 pb-24 sm:pt-20 sm:pb-32"
    >
      <BotanicalDivider label={copy.rsvp.divider} />

      <div className="mt-12 text-center max-w-2xl mx-auto">
        <p className="text-xs tracking-[0.18em] uppercase text-[#8C6723]">
          {language === 'en'
            ? `${copy.rsvp.deadlinePrefix} ${WEDDING_CONFIG.date.rsvpDeadline[language]}`
            : `${copy.rsvp.deadlinePrefix}${WEDDING_CONFIG.date.rsvpDeadline[language]}`}
        </p>
        <h2 className="mt-2 font-serif text-4xl sm:text-5xl text-[#2B211B]">
          <span className="block font-serif italic text-2xl sm:text-3xl text-[#7E2326] mb-1">
            {copy.rsvp.welcomeHeading}
          </span>
          {guest.household_name}
        </h2>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#4F4035]">
          {copy.rsvp.instructions}
        </p>
      </div>

      {submittedPayload ? (
        <div
          data-testid="rsvp-confirmation"
          className="mt-10 bg-[#FDFBF7] border border-[#DAC6A0] ring-1 ring-[#C6A052]/15 rounded-2xl p-6 sm:p-10 shadow-xs"
        >
          <div className="flex flex-col items-center text-center pb-8 border-b border-[#DFD0B5]">
            <div className="w-12 h-12 rounded-full bg-[#7E2326]/10 border border-[#C6A052]/40 text-[#7E2326] flex items-center justify-center">
              <Check className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-serif text-3xl sm:text-4xl text-[#2B211B]">
              {language === 'en'
                ? `${copy.rsvp.confirmThankYou} ${guest.household_name}`
                : `${copy.rsvp.confirmThankYou}${guest.household_name}`}
            </h3>
            <p className="mt-2 text-sm sm:text-base text-[#4F4035] max-w-lg">
              {submittedPayload.responses.some((r) => r.attending === 'Yes')
                ? copy.rsvp.confirmAttendingBody
                : copy.rsvp.confirmDeclineBody}
            </p>
            {wasSimulated && (
              <p className="mt-2 text-xs text-[#6F5D4D]">
                {copy.rsvp.confirmSimulatedNote}
              </p>
            )}
          </div>

          {/* Summary of submitted responses */}
          <div className="mt-7">
            <h4 className="text-xs tracking-[0.16em] uppercase text-[#8C6723]">
              {copy.rsvp.summaryHeading}
            </h4>
            <ul className="mt-4 divide-y divide-[#DFD0B5]">
              {submittedPayload.responses.map((row) => {
                const overnightDisplay =
                  row.staying_overnight === 'Yes'
                    ? copy.rsvp.summaryYes
                    : copy.rsvp.summaryNo;

                return (
                  <li
                    key={row.guest_name}
                    className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                  >
                    <div>
                      <p className="font-serif text-xl text-[#2B211B]">
                        {row.guest_name}
                      </p>
                      <p className="mt-0.5 text-xs sm:text-sm text-[#6F5D4D]">
                        {copy.rsvp.summaryDietaryLabel}{' '}
                        {formatDietarySummary(
                          row.dietary_requirements,
                          language
                        )}
                        {row.staying_overnight !== 'N/A'
                          ? ` · ${copy.rsvp.summaryOvernightLabel} ${overnightDisplay}`
                          : ''}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-medium whitespace-nowrap ${
                        row.attending === 'Yes'
                          ? 'text-[#7E2326]'
                          : 'text-[#6F5D4D]'
                      }`}
                    >
                      {row.attending === 'Yes'
                        ? copy.rsvp.summaryAttendingBadge
                        : copy.rsvp.summaryDeclineBadge}
                    </span>
                  </li>
                );
              })}
            </ul>

            {submittedPayload.responses[0]?.update_emails ? (
              <div className="mt-4 pt-4 border-t border-[#DFD0B5] text-sm text-[#4F4035]">
                <span className="font-medium text-[#2B211B]">
                  {copy.rsvp.summaryEmailsLabel}{' '}
                </span>
                {submittedPayload.responses[0].update_emails}
              </div>
            ) : null}

            {submittedPayload.responses[0]?.notes ? (
              <div className="mt-4 pt-4 border-t border-[#DFD0B5] text-sm text-[#4F4035]">
                <span className="font-medium text-[#2B211B]">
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
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D] rounded-md transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" aria-hidden="true" />
              {copy.rsvp.addToCalendar}
            </button>

            <button
              type="button"
              onClick={() => setSubmittedPayload(null)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-[#2B211B] border border-[#CEB689] hover:border-[#B58E43] rounded-md transition-colors cursor-pointer"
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
          className="mt-10 bg-[#FDFBF7] border border-[#DAC6A0] ring-1 ring-[#C6A052]/15 rounded-2xl p-6 sm:p-10 space-y-8 shadow-xs"
        >
          {/* Individual Guest Rows */}
          <div className="divide-y divide-[#DFD0B5]">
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
                      <h3 className="font-serif text-2xl sm:text-[1.7rem] text-[#2B211B]">
                        {member.guest_name}
                      </h3>
                    </div>

                    {/* Attending Yes / No buttons */}
                    <div
                      role="group"
                      aria-label={`${copy.rsvp.attendanceGroupAria} ${displayLabel}`}
                      className="flex items-center gap-2.5 shrink-0"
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
                        className={`px-5 py-2.5 text-sm font-medium rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
                          member.attending === 'Yes'
                            ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                            : 'bg-[#FAF6EE] text-[#2B211B] border-[#CEB689] hover:border-[#B58E43]'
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
                        className={`px-5 py-2.5 text-sm font-medium rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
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
                              <p className="text-xs font-medium tracking-wide uppercase text-[#8C6723]">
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
                                      className={`px-3.5 py-1.5 text-xs sm:text-sm rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                                        selected
                                          ? 'bg-[#7E2326]/10 border-[#7E2326] text-[#7E2326] font-medium'
                                          : 'bg-[#FAF6EE] border-[#D6C29C] text-[#4F4035] hover:border-[#B58E43]'
                                      }`}
                                    >
                                      {selected ? `✓ ${tagLabel}` : tagLabel}
                                    </button>
                                  );
                                })}
                              </div>
                              <div className="mt-3">
                                <label
                                  htmlFor={`dietary-custom-${index}`}
                                  className="sr-only"
                                >
                                  {copy.rsvp.dietaryCustomSrLabel} {displayLabel}
                                </label>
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
                                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE] border border-[#D4BF96] rounded-md text-[#2B211B] placeholder:text-[#8E7B68] focus:border-[#B58E43] focus:outline-none"
                                />
                              </div>
                            </div>

                            {/* Overnight Accommodation (available to all guests) */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                              <div>
                                <p className="text-sm font-medium text-[#2B211B]">
                                  {copy.rsvp.overnightQuestion}
                                </p>
                                <p className="text-xs text-[#6F5D4D]">
                                  {copy.rsvp.overnightSub}
                                </p>
                              </div>
                              <div
                                role="group"
                                aria-label={`${copy.rsvp.overnightGroupAria} ${displayLabel}`}
                                className="flex items-center gap-2 shrink-0"
                              >
                                <button
                                  type="button"
                                  aria-pressed={member.staying_overnight === 'Yes'}
                                  onClick={() =>
                                    updateMember(index, (prev) => ({
                                      ...prev,
                                      staying_overnight: 'Yes',
                                    }))
                                  }
                                  className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                                    member.staying_overnight === 'Yes'
                                      ? 'bg-[#7E2326] text-[#FAF6EC] border-[#7E2326]'
                                      : 'bg-[#FAF6EE] text-[#2B211B] border-[#CEB689] hover:border-[#B58E43]'
                                  }`}
                                >
                                  {copy.rsvp.overnightYes}
                                </button>
                                <button
                                  type="button"
                                  aria-pressed={member.staying_overnight === 'No'}
                                  onClick={() =>
                                    updateMember(index, (prev) => ({
                                      ...prev,
                                      staying_overnight: 'No',
                                    }))
                                  }
                                  className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                                    member.staying_overnight === 'No'
                                      ? 'bg-[#2B211B] text-[#FAF6EC] border-[#2B211B]'
                                      : 'bg-[#FAF6EE] text-[#2B211B] border-[#CEB689] hover:border-[#2B211B]'
                                  }`}
                                >
                                  {copy.rsvp.overnightNo}
                                </button>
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

          {/* Wedding Updates by Email Section */}
          <div
            data-testid="rsvp-email-section"
            className="pt-6 border-t border-[#DFD0B5] space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#F4EDE0] border border-[#D4BF96] text-[#A47C30] flex items-center justify-center shrink-0 mt-0.5">
                <Mail className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-serif text-xl sm:text-2xl text-[#2B211B]">
                  {copy.rsvp.emailUpdatesHeading}
                </h3>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#4F4035]">
                  {hasKnownEmail
                    ? copy.rsvp.emailKnownMessage
                    : copy.rsvp.emailUnknownMessage}
                </p>
              </div>
            </div>

            {/* Pre-filled known email address(es) from the Guests list */}
            {hasKnownEmail && (
              <div className="p-3.5 bg-[#F4EDE0]/80 border border-[#DECBA8] rounded-lg flex flex-wrap items-center gap-2">
                {knownEmails.map((email) => (
                  <span
                    key={email}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-[#7E2326] bg-[#FDFBF7] border border-[#D4BF96] rounded-md"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0 text-[#A47C30]" aria-hidden="true" />
                    <span className="break-all">{email}</span>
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
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#7E2326] hover:text-[#631A1D] hover:underline cursor-pointer"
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
                      <p className="text-xs text-[#6F5D4D]">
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
                        className="flex-1 px-3.5 py-2.5 text-sm bg-[#FAF6EE] border border-[#D4BF96] rounded-md text-[#2B211B] placeholder:text-[#8E7B68] focus:border-[#B58E43] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddEmails}
                        className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-medium text-[#7E2326] bg-[#EFE6D4] hover:bg-[#E5D7BC] border border-[#CEB689] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        {copy.rsvp.emailAddButton}
                      </button>
                    </div>

                    {emailInputError && (
                      <p role="alert" className="text-xs text-[#9E2A2B]">
                        {emailInputError}
                      </p>
                    )}

                    {additionalEmails.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-[#6F5D4D]">
                          {hasKnownEmail
                            ? copy.rsvp.emailAdditionalHeading
                            : copy.rsvp.emailAddedHeading}
                        </p>
                        <ul className="flex flex-wrap gap-2">
                          {additionalEmails.map((email) => (
                            <li
                              key={email}
                              className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 text-xs sm:text-sm text-[#2B211B] bg-[#FAF6EE] border border-[#D4BF96] rounded-md"
                            >
                              <span className="break-all">{email}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveAdditionalEmail(email)}
                                aria-label={`${copy.rsvp.emailRemoveAria}: ${email}`}
                                className="inline-flex items-center justify-center w-6 h-6 rounded text-[#6F5D4D] hover:text-[#2B211B] hover:bg-[#E5D7BC] transition-colors cursor-pointer"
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
              className="block text-sm font-medium text-[#2B211B]"
            >
              {copy.rsvp.notesLabel}
            </label>
            <p className="mt-1 text-xs text-[#6F5D4D]">{copy.rsvp.notesHelp}</p>
            <textarea
              id="shared-notes"
              rows={3}
              value={sharedNotes}
              onChange={(e) => setSharedNotes(e.target.value)}
              placeholder={copy.rsvp.notesPlaceholder}
              className="mt-2.5 w-full px-4 py-3 text-sm bg-[#FAF6EE] border border-[#D4BF96] rounded-md text-[#2B211B] placeholder:text-[#8E7B68] focus:border-[#B58E43] focus:outline-none resize-y"
            />
          </div>

          {/* Inline validation or submission errors */}
          {validationErrors.length > 0 && (
            <div
              role="alert"
              className="p-4 bg-[#F9ECEA] border border-[#DFB4B0] rounded-lg text-sm text-[#7E2326]"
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
              className="p-4 bg-[#F9ECEA] border border-[#DFB4B0] rounded-lg text-sm text-[#7E2326]"
            >
              {submitError}
            </div>
          )}

          {/* Submit / Update CTA */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-[#6F5D4D]">
              {isPreviewMode
                ? copy.rsvp.previewFooterNote
                : copy.rsvp.liveFooterNote}
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3.5 text-sm font-medium text-[#FAF6EC] bg-[#7E2326] hover:bg-[#631A1D] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap cursor-pointer shadow-xs"
            >
              {isSubmitting
                ? copy.rsvp.submittingButton
                : hasUpdatedOnce
                ? copy.rsvp.updateButton
                : copy.rsvp.submitButton}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
