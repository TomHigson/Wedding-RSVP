import type {
  GuestRecord,
  InviteType,
  LanguageCode,
} from '../data/weddingData';

export type AttendingChoice = 'Yes' | 'No' | '';
export type OvernightChoice = 'Yes' | 'No' | 'N/A';

export interface MemberFormState {
  guest_name: string;
  attending: AttendingChoice;
  dietaryTags: string[];
  dietaryCustom: string;
}

export type OvernightSelection = 'Yes' | 'No' | '';

export interface AccommodationFormState {
  staying_overnight: OvernightSelection;
  rooms_needed: number;
  room_requests: string;
}

export interface RsvpResponseRow {
  guest_name: string;
  attending: 'Yes' | 'No';
  dietary_requirements: string;
  staying_overnight: 'Yes' | 'No' | 'N/A';
  rooms_needed: string;
  room_requests: string;
  update_emails: string;
  notes: string;
}

export interface RsvpSubmissionPayload {
  guest_id: string;
  responses: RsvpResponseRow[];
}

export interface GuestLookupApiResponse {
  found: boolean;
  guest?: Partial<GuestRecord> & { lang?: string; email_address?: string };
}

export interface GuestLookupResult {
  status: 'found' | 'not_found' | 'error';
  guest?: GuestRecord;
  errorMessage?: string;
}

export interface RsvpSubmitResult {
  ok: boolean;
  simulated?: boolean;
  errorMessage?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Extracts ?guest_id=... or ?g=... from a URL query string.
 */
export function extractGuestIdFromSearch(search: string): string | null {
  const params = new URLSearchParams(search);
  const raw = params.get('guest_id') ?? params.get('g');
  if (!raw) return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Splits a comma-separated members string into individual guest names.
 */
export function parseGuestMembers(members: string): string[] {
  if (!members || typeof members !== 'string') return [];
  return members
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name.length > 0);
}

/**
 * Trims a guest's personal invitation password / code.
 */
export function normalizeGuestCode(input: string): string {
  return input.trim();
}

/**
 * Normalises the spreadsheet's `language` column value to 'en' or 'yue' (Cantonese).
 * Recognises values such as 'yue', 'cantonese', 'zh', 'zh-HK', 'zh-Hant', 'hk',
 * 'chinese', '粵語', '廣東話', '中文'. Defaults safely to 'en'.
 */
export function parseGuestLanguage(raw: unknown): LanguageCode {
  if (typeof raw !== 'string') return 'en';
  const normalized = raw.trim().toLowerCase();
  if (
    normalized === 'yue' ||
    normalized === 'cantonese' ||
    normalized === 'canto' ||
    normalized === 'zh' ||
    normalized === 'zh-hk' ||
    normalized === 'zh_hk' ||
    normalized === 'zh-hant' ||
    normalized === 'zh_hant' ||
    normalized === 'hk' ||
    normalized === 'chinese' ||
    normalized.includes('canton') ||
    normalized.includes('粵') ||
    normalized.includes('廣東') ||
    normalized.includes('中文') ||
    normalized.includes('繁體')
  ) {
    return 'yue';
  }
  return 'en';
}

/**
 * Basic RFC-pragmatic email format check for guest update addresses.
 */
export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

/**
 * Splits a raw email field (single address or comma/semicolon/newline-separated)
 * into a deduplicated, trimmed array of email strings.
 */
export function parseEmailList(raw: unknown): string[] {
  if (typeof raw !== 'string') return [];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(/[,;\n]+/)) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

/**
 * Merges pre-existing known guest email(s) with newly added addresses,
 * deduplicated case-insensitively and formatted as a comma-separated string.
 */
export function mergeUpdateEmails(
  knownEmails: string[],
  additionalEmails: string[]
): string {
  const seen = new Set<string>();
  const merged: string[] = [];

  for (const raw of [...knownEmails, ...additionalEmails]) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(trimmed);
    }
  }
  return merged.join(', ');
}

/**
 * Combines selected dietary quick-tags and freeform notes into a single string.
 */
export function buildDietaryString(
  selectedTags: string[],
  customText: string
): string {
  const cleanedTags = selectedTags
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
  const cleanedCustom = customText.trim();

  const parts = [...cleanedTags];
  if (cleanedCustom.length > 0) {
    parts.push(cleanedCustom);
  }
  return parts.length > 0 ? parts.join(', ') : 'None';
}

/**
 * Creates initial per-member RSVP state from a comma-separated members list.
 */
export function createInitialMemberStates(
  membersList: string[]
): MemberFormState[] {
  return membersList.map((name) => ({
    guest_name: name,
    attending: '',
    dietaryTags: [],
    dietaryCustom: '',
  }));
}

/**
 * Validates RSVP form fields before submission.
 */
export function validateRsvpForm(params: {
  guestId: string;
  members: MemberFormState[];
  accommodation?: AccommodationFormState;
  language?: LanguageCode;
}): ValidationResult {
  const errors: string[] = [];
  const isYue = params.language === 'yue';

  if (params.guestId.trim().length === 0) {
    errors.push(
      isYue
        ? '需要有效嘅專屬邀請碼先可以提交回覆。'
        : 'A valid personal invitation password is required to RSVP.'
    );
  }

  if (params.members.length === 0) {
    errors.push(
      isYue
        ? '呢張邀請函未有列出賓客姓名。'
        : 'No guests were found for this invitation.'
    );
  }

  params.members.forEach((member, idx) => {
    const label = member.guest_name.trim() || `Guest ${idx + 1}`;
    if (member.guest_name.trim().length === 0) {
      errors.push(
        isYue
          ? `第 ${idx + 1} 位賓客缺少姓名。`
          : `Guest ${idx + 1} is missing a name.`
      );
    }
    if (member.attending !== 'Yes' && member.attending !== 'No') {
      errors.push(
        isYue
          ? `請選擇 ${label} 會唔會出席。`
          : `Please select whether ${label} is attending.`
      );
    }
  });

  const anyAttending = params.members.some((m) => m.attending === 'Yes');
  if (anyAttending && params.accommodation) {
    const stay = params.accommodation.staying_overnight;
    if (stay !== 'Yes' && stay !== 'No') {
      errors.push(
        isYue
          ? '請選擇你哋係咪需要預訂 Cantley House 客房。'
          : 'Please select whether you would like room(s) at Cantley House.'
      );
    } else if (stay === 'Yes') {
      const rooms = params.accommodation.rooms_needed;
      if (!Number.isInteger(rooms) || rooms < 1 || rooms > 3) {
        errors.push(
          isYue
            ? '請輸入有效嘅房間數目（1 至 3 間）。'
            : 'Please enter a valid number of rooms needed (between 1 and 3).'
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Builds the exact JSON body expected by the Google Apps Script backend.
 */
export function buildRsvpPayload(params: {
  guestId: string;
  members: MemberFormState[];
  accommodation?: AccommodationFormState;
  sharedNotes: string;
  knownEmails?: string[];
  additionalEmails?: string[];
}): RsvpSubmissionPayload {
  const resolvedGuestId = params.guestId.trim();
  const trimmedNotes = params.sharedNotes.trim();
  const mergedEmails = mergeUpdateEmails(
    params.knownEmails ?? [],
    params.additionalEmails ?? []
  );

  const partyStaying = params.accommodation?.staying_overnight === 'Yes';
  const partyRoomsNeeded =
    partyStaying &&
    params.accommodation &&
    Number.isInteger(params.accommodation.rooms_needed) &&
    params.accommodation.rooms_needed >= 1
      ? String(params.accommodation.rooms_needed)
      : '';
  const partyRoomRequests = partyStaying
    ? (params.accommodation?.room_requests ?? '').trim()
    : '';

  const responses: RsvpResponseRow[] = params.members.map((member) => {
    const attending: 'Yes' | 'No' = member.attending === 'Yes' ? 'Yes' : 'No';
    const isAttending = attending === 'Yes';
    const dietary_requirements = isAttending
      ? buildDietaryString(member.dietaryTags, member.dietaryCustom)
      : 'N/A';

    const staying_overnight: 'Yes' | 'No' | 'N/A' = isAttending
      ? partyStaying
        ? 'Yes'
        : 'No'
      : 'N/A';

    return {
      guest_name: member.guest_name.trim(),
      attending,
      dietary_requirements,
      staying_overnight,
      rooms_needed: isAttending && partyStaying ? partyRoomsNeeded : '',
      room_requests: isAttending && partyStaying ? partyRoomRequests : '',
      update_emails: mergedEmails,
      notes: trimmedNotes,
    };
  });

  return {
    guest_id: resolvedGuestId,
    responses,
  };
}

/**
 * Fetches guest details by personal guest_id / password from the Google Apps Script Web App.
 */
export async function fetchGuestById(
  scriptUrl: string,
  guestId: string,
  fetchImpl: typeof fetch = fetch
): Promise<GuestLookupResult> {
  const cleanedId = normalizeGuestCode(guestId);
  if (!cleanedId) {
    return { status: 'not_found' };
  }

  try {
    const url = `${scriptUrl}?guest_id=${encodeURIComponent(cleanedId)}`;
    const response = await fetchImpl(url, {
      method: 'GET',
      redirect: 'follow',
    });

    if (!response.ok) {
      return {
        status: 'error',
        errorMessage: `Unable to look up invitation (status ${response.status}).`,
      };
    }

    const data = (await response.json()) as GuestLookupApiResponse;
    if (data && data.found && data.guest) {
      return {
        status: 'found',
        guest: {
          guest_id: String(data.guest.guest_id || cleanedId),
          household_name: String(data.guest.household_name || 'Our Dear Guests'),
          members: String(data.guest.members || ''),
          invite_type: data.guest.invite_type === 'evening' ? 'evening' : 'all_day',
          language: parseGuestLanguage(data.guest.language ?? data.guest.lang),
          email: String(data.guest.email ?? data.guest.email_address ?? '').trim(),
        },
      };
    }

    return { status: 'not_found' };
  } catch (err) {
    return {
      status: 'error',
      errorMessage:
        err instanceof Error
          ? err.message
          : 'Could not reach the RSVP service.',
    };
  }
}

/**
 * Submits RSVP responses to the Google Apps Script Web App.
 * Uses Content-Type: text/plain;charset=utf-8 to avoid CORS preflight checks,
 * and checks returned JSON payloads for Apps Script error fields.
 */
export async function submitRsvpResponses(
  scriptUrl: string,
  payload: RsvpSubmissionPayload,
  options?: {
    previewMode?: boolean;
    fetchImpl?: typeof fetch;
  }
): Promise<RsvpSubmitResult> {
  if (options?.previewMode) {
    return { ok: true, simulated: true };
  }

  const fetchImpl = options?.fetchImpl ?? fetch;
  try {
    const response = await fetchImpl(scriptUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });

    if (!response.ok) {
      return {
        ok: false,
        errorMessage: `The RSVP service returned status ${response.status}. Please try again.`,
      };
    }

    // Inspect JSON response body if returned by Apps Script so script-level errors are never swallowed
    const rawText = await response.text();
    if (rawText.trim().length > 0) {
      try {
        const parsed = JSON.parse(rawText) as {
          ok?: boolean;
          success?: boolean;
          error?: string;
          message?: string;
        };
        if (parsed.ok === false || parsed.success === false || parsed.error) {
          return {
            ok: false,
            errorMessage:
              parsed.error ||
              parsed.message ||
              'The RSVP service could not save your response. Please try again.',
          };
        }
      } catch {
        // Non-JSON 200 response from Apps Script is treated as success unless HTML error page
        if (rawText.toLowerCase().includes('script function not found')) {
          return {
            ok: false,
            errorMessage:
              'The RSVP backend script is missing a doPost handler. Please check your Apps Script deployment.',
          };
        }
      }
    }

    return { ok: true, simulated: false };
  } catch (err) {
    return {
      ok: false,
      errorMessage:
        err instanceof Error
          ? err.message
          : 'Network error while submitting your RSVP. Please try again.',
    };
  }
}

/**
 * Generates an RFC 5545 compliant .ics calendar invitation for
 * Thomas & Tiffany's wedding on Saturday 14th August 2027 (BST = UTC+1).
 */
export function generateWeddingIcs(options: {
  inviteType: InviteType;
  coupleNames?: string;
  location?: string;
  householdName?: string;
}): string {
  const couple = options.coupleNames ?? 'Thomas & Tiffany';
  const location =
    options.location ?? 'Cantley House Hotel, Milton Road, Wokingham, RG40 1JY';
  // August 14, 2027 is British Summer Time (UTC+1).
  // All-day arrives 12:00 BST = 11:00 UTC; Evening arrives 18:30 BST = 17:30 UTC; Carriages 00:00 BST = 23:00 UTC.
  const dtStart =
    options.inviteType === 'evening' ? '20270814T173000Z' : '20270814T110000Z';
  const dtEnd = '20270814T230000Z';
  const dtStamp = '20261205T120000Z';
  const invitationLabel =
    options.inviteType === 'evening'
      ? 'Arrivals from 18:30'
      : 'Arrivals from 12:00, ceremony at 13:00';

  const descriptionParts = [
    `Wedding celebration of ${couple} at Cantley House, Wokingham (RG40 1JY).`,
    invitationLabel,
  ];
  if (options.householdName?.trim()) {
    descriptionParts.push(`Guest party: ${options.householdName.trim()}`);
  }

  const escapeIcs = (value: string) =>
    value
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Thomas & Tiffany Wedding//RSVP App//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:thomas-tiffany-wedding-2027-${options.inviteType}@cantleyhouse`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcs(`${couple} — Wedding Celebration`)}`,
    `LOCATION:${escapeIcs(location)}`,
    `DESCRIPTION:${escapeIcs(descriptionParts.join('\n'))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.join('\r\n')}\r\n`;
}

export interface PostRsvpScrollInput {
  confirmationTop: number;
  reactionBottom: number;
  viewportHeight: number;
  maxScrollY: number;
  topOffsetPx?: number;
  bottomMarginPx?: number;
}

/**
 * Computes the ideal scroll position right after an RSVP is submitted so the
 * contracting form does not whisk the page away:
 * - On tall viewports where both the confirmation card and closing character +
 *   message fit together, aligns the confirmation card cleanly below the header.
 * - On shorter viewports (phones / laptops), anchors the bottom of the closing
 *   character + message near the bottom of the screen so both the character
 *   reaction and as much of the confirmation summary & controls as fit stay visible.
 */
export function computePostRsvpScrollTarget({
  confirmationTop,
  reactionBottom,
  viewportHeight,
  maxScrollY,
  topOffsetPx = 88,
  bottomMarginPx = 24,
}: PostRsvpScrollInput): number {
  const showConfirmationTop = confirmationTop - topOffsetPx;
  const showReactionBottom = reactionBottom + bottomMarginPx - viewportHeight;
  const desired = Math.max(showConfirmationTop, showReactionBottom);
  return Math.max(0, Math.min(maxScrollY, Math.round(desired)));
}

