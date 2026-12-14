import type {
  GuestRecord,
  GuestType,
  InviteType,
  LanguageCode,
} from '../data/weddingData';

export type AttendingChoice = 'Yes' | 'No' | '';
export type OvernightChoice = 'Yes' | 'No' | 'N/A';

export interface HouseholdMember {
  guest_name: string;
  guest_type: GuestType;
}

export interface MemberFormState {
  guest_name: string;
  guest_type: GuestType;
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
  guest_type: GuestType;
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
  previous_responses?: Array<Partial<RsvpResponseRow> & { timestamp?: string }>;
}

export interface GuestLookupResult {
  status: 'found' | 'not_found' | 'error';
  guest?: GuestRecord;
  previousResponses?: RsvpResponseRow[];
  errorMessage?: string;
}

export interface HydratedRsvpState {
  hasSavedResponse: boolean;
  members: MemberFormState[];
  stayingOvernight: OvernightSelection;
  roomsNeeded: number;
  extraBeds: number;
  roomRequestTags: string[];
  roomRequests: string;
  additionalEmails: string[];
  sharedNotes: string;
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
 * Determines whether developer preview / admin tools (Test View Switcher,
 * Sheet Manager modal, ?autostart=1, ?admin=1) are allowed.
 * Always disabled on published/production builds and shared preview hosts
 * so wedding visitors cannot bypass the personal invitation code gate.
 */
export function isDevPreviewAllowed(env: {
  isDev: boolean;
  hostname?: string;
}): boolean {
  if (!env.isDev) return false;
  const host = (env.hostname ?? '').trim().toLowerCase();
  if (host.startsWith('ais-pre-')) return false;
  return true;
}

const LOCAL_RSVP_STORAGE_PREFIX = 'wedding_rsvp_saved_v1:';

function normalizeGuestType(raw: unknown): GuestType {
  return String(raw ?? '').trim().toLowerCase() === 'child' ? 'Child' : 'Adult';
}

function normalizeResponseRow(
  raw: Partial<RsvpResponseRow> | null | undefined
): RsvpResponseRow | null {
  if (!raw || typeof raw !== 'object') return null;
  const guestName = String(raw.guest_name ?? '').trim();
  if (!guestName) return null;
  const attendingRaw = String(raw.attending ?? '').trim().toLowerCase();
  if (attendingRaw !== 'yes' && attendingRaw !== 'no') return null;

  const stayRaw = String(raw.staying_overnight ?? '').trim().toLowerCase();
  const staying_overnight: 'Yes' | 'No' | 'N/A' =
    stayRaw === 'yes' ? 'Yes' : stayRaw === 'no' ? 'No' : 'N/A';

  return {
    guest_name: guestName,
    guest_type: normalizeGuestType(raw.guest_type),
    attending: attendingRaw === 'yes' ? 'Yes' : 'No',
    dietary_requirements: String(raw.dietary_requirements ?? '').trim(),
    staying_overnight,
    rooms_needed: String(raw.rooms_needed ?? '').trim(),
    room_requests: String(raw.room_requests ?? '').trim(),
    update_emails: String(raw.update_emails ?? '').trim(),
    notes: String(raw.notes ?? '').trim(),
  };
}

/**
 * Splits a saved dietary_requirements string back into known quick-tag values
 * and freeform custom dietary text.
 */
export function parseSavedDietaryString(
  raw: string | undefined,
  knownTagValues: readonly string[]
): { dietaryTags: string[]; dietaryCustom: string } {
  const cleaned = (raw ?? '').trim();
  if (
    !cleaned ||
    cleaned.toLowerCase() === 'none' ||
    cleaned.toLowerCase() === 'n/a'
  ) {
    return { dietaryTags: [], dietaryCustom: '' };
  }

  const tagByLower = new Map<string, string>(
    knownTagValues.map((tag) => [tag.toLowerCase(), tag])
  );
  const dietaryTags: string[] = [];
  const customParts: string[] = [];

  for (const part of cleaned.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const matchedTag = tagByLower.get(trimmed.toLowerCase());
    if (matchedTag) {
      if (!dietaryTags.includes(matchedTag)) {
        dietaryTags.push(matchedTag);
      }
    } else {
      customParts.push(trimmed);
    }
  }

  return {
    dietaryTags,
    dietaryCustom: customParts.join(', '),
  };
}

/**
 * Splits a saved room_requests string back into extra bed count (up to 2 per room),
 * known quick-tag values, and freeform custom room request text.
 */
export function parseSavedRoomRequestsString(
  raw: string | undefined,
  knownTagValues: readonly string[]
): { extraBeds: number; roomRequestTags: string[]; roomRequestsCustom: string } {
  const cleaned = (raw ?? '').trim();
  if (!cleaned || cleaned.toLowerCase() === 'n/a') {
    return { extraBeds: 0, roomRequestTags: [], roomRequestsCustom: '' };
  }

  const tagByLower = new Map<string, string>();
  for (const tag of knownTagValues) {
    const lower = tag.toLowerCase();
    tagByLower.set(lower, tag);
    // Backward-compatible alias if a fee suffix like " (£25)" was added later
    const baseWithoutParen = lower.replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (baseWithoutParen && !tagByLower.has(baseWithoutParen)) {
      tagByLower.set(baseWithoutParen, tag);
    }
    // Backward-compatible singular alias (e.g. "twin bed" -> "Twin beds")
    if (baseWithoutParen.endsWith('s') && baseWithoutParen.length > 3) {
      const singular = baseWithoutParen.slice(0, -1);
      if (!tagByLower.has(singular)) {
        tagByLower.set(singular, tag);
      }
    }
  }

  let extraBeds = 0;
  const roomRequestTags: string[] = [];
  const customParts: string[] = [];

  for (const part of cleaned.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    const numberedExtraMatch = trimmed.match(
      /^(\d+)\s+extra\s+beds?(?:\s*\([^)]*\))?$/i
    );
    if (numberedExtraMatch) {
      const parsedCount = Number.parseInt(numberedExtraMatch[1], 10);
      if (Number.isInteger(parsedCount) && parsedCount >= 1) {
        extraBeds = Math.min(6, Math.max(extraBeds, parsedCount));
      }
      continue;
    }
    if (/^extra\s+bed(?:\s*\([^)]*\))?$/i.test(trimmed)) {
      extraBeds = Math.max(extraBeds, 1);
      continue;
    }

    const matchedTag = tagByLower.get(trimmed.toLowerCase());
    if (matchedTag) {
      if (!roomRequestTags.includes(matchedTag)) {
        roomRequestTags.push(matchedTag);
      }
    } else {
      customParts.push(trimmed);
    }
  }

  return {
    extraBeds,
    roomRequestTags,
    roomRequestsCustom: customParts.join(', '),
  };
}

/**
 * Restores full RSVP form state from previously submitted response rows
 * (either returned by Google Apps Script or cached locally on the device).
 */
export function hydrateRsvpFormFromResponses(params: {
  membersList: readonly (string | HouseholdMember)[];
  knownEmails: readonly string[];
  previousResponses?: readonly RsvpResponseRow[] | null;
  knownDietaryTags: readonly string[];
  knownRoomRequestTags?: readonly string[];
}): HydratedRsvpState {
  const baseMembers = createInitialMemberStates([...params.membersList]);
  const rows = params.previousResponses ?? [];

  if (rows.length === 0) {
    return {
      hasSavedResponse: false,
      members: baseMembers,
      stayingOvernight: '',
      roomsNeeded: 1,
      extraBeds: 0,
      roomRequestTags: [],
      roomRequests: '',
      additionalEmails: [],
      sharedNotes: '',
    };
  }

  const rowByLowerName = new Map<string, RsvpResponseRow>();
  for (const row of rows) {
    rowByLowerName.set(row.guest_name.trim().toLowerCase(), row);
  }

  let matchedAny = false;
  const members: MemberFormState[] = baseMembers.map((member) => {
    const saved = rowByLowerName.get(member.guest_name.trim().toLowerCase());
    if (!saved) return member;
    matchedAny = true;
    const isAttending = saved.attending === 'Yes';
    const parsedDietary = isAttending
      ? parseSavedDietaryString(
          saved.dietary_requirements,
          params.knownDietaryTags
        )
      : { dietaryTags: [], dietaryCustom: '' };

    return {
      guest_name: member.guest_name,
      guest_type: member.guest_type,
      attending: saved.attending,
      dietaryTags: parsedDietary.dietaryTags,
      dietaryCustom: parsedDietary.dietaryCustom,
    };
  });

  if (!matchedAny) {
    return {
      hasSavedResponse: false,
      members: baseMembers,
      stayingOvernight: '',
      roomsNeeded: 1,
      extraBeds: 0,
      roomRequestTags: [],
      roomRequests: '',
      additionalEmails: [],
      sharedNotes: '',
    };
  }

  const attendingRows = rows.filter((r) => r.attending === 'Yes');
  const stayingRow =
    attendingRows.find((r) => r.staying_overnight === 'Yes') ??
    attendingRows[0];
  let stayingOvernight: OvernightSelection = '';
  let roomsNeeded = 1;
  let extraBeds = 0;
  let roomRequestTags: string[] = [];
  let roomRequests = '';

  if (stayingRow) {
    if (stayingRow.staying_overnight === 'Yes') {
      stayingOvernight = 'Yes';
      const rowWithRooms = attendingRows.find(
        (r) => r.rooms_needed.trim().length > 0
      );
      if (rowWithRooms) {
        const parsedRooms = Number.parseInt(rowWithRooms.rooms_needed, 10);
        if (
          Number.isInteger(parsedRooms) &&
          parsedRooms >= 1 &&
          parsedRooms <= 3
        ) {
          roomsNeeded = parsedRooms;
        }
      }
      const rowWithRoomRequests = attendingRows.find(
        (r) => r.room_requests.trim().length > 0
      );
      if (rowWithRoomRequests) {
        const knownRoomTags = params.knownRoomRequestTags ?? [];
        if (knownRoomTags.length > 0) {
          const parsedRoomRequests = parseSavedRoomRequestsString(
            rowWithRoomRequests.room_requests,
            knownRoomTags
          );
          extraBeds = Math.min(roomsNeeded * 2, parsedRoomRequests.extraBeds);
          roomRequestTags = parsedRoomRequests.roomRequestTags;
          roomRequests = parsedRoomRequests.roomRequestsCustom;
        } else {
          roomRequests = rowWithRoomRequests.room_requests.trim();
        }
      }
    } else if (stayingRow.staying_overnight === 'No') {
      stayingOvernight = 'No';
    }
  }

  const knownLower = new Set(
    params.knownEmails.map((email) => email.trim().toLowerCase())
  );
  const firstWithEmails = rows.find((r) => r.update_emails.trim().length > 0);
  const additionalEmails = firstWithEmails
    ? parseEmailList(firstWithEmails.update_emails).filter(
        (email) => !knownLower.has(email.toLowerCase())
      )
    : [];

  const firstWithNotes = rows.find((r) => r.notes.trim().length > 0);
  const sharedNotes = firstWithNotes ? firstWithNotes.notes.trim() : '';

  return {
    hasSavedResponse: true,
    members,
    stayingOvernight,
    roomsNeeded,
    extraBeds,
    roomRequestTags,
    roomRequests,
    additionalEmails,
    sharedNotes,
  };
}

export function saveLocalRsvpResponses(
  guestId: string,
  responses: readonly RsvpResponseRow[]
): void {
  const key = `${LOCAL_RSVP_STORAGE_PREFIX}${guestId.trim().toLowerCase()}`;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, JSON.stringify(responses));
    }
  } catch {
    // Ignore storage quota or privacy-mode restrictions
  }
}

export function loadLocalRsvpResponses(guestId: string): RsvpResponseRow[] {
  const key = `${LOCAL_RSVP_STORAGE_PREFIX}${guestId.trim().toLowerCase()}`;
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => normalizeResponseRow(item as Partial<RsvpResponseRow>))
      .filter((row): row is RsvpResponseRow => row !== null);
  } catch {
    return [];
  }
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
 * Builds the full ordered household member list from separate `adults` and `children`
 * spreadsheet columns, falling back to a legacy `members` column if both are empty.
 */
export function parseHouseholdMembers(guest: {
  adults?: string;
  children?: string;
  members?: string;
}): HouseholdMember[] {
  const adultNames = parseGuestMembers(guest.adults ?? '');
  const childNames = parseGuestMembers(guest.children ?? '');

  if (adultNames.length > 0 || childNames.length > 0) {
    return [
      ...adultNames.map(
        (guest_name): HouseholdMember => ({ guest_name, guest_type: 'Adult' })
      ),
      ...childNames.map(
        (guest_name): HouseholdMember => ({ guest_name, guest_type: 'Child' })
      ),
    ];
  }

  return parseGuestMembers(guest.members ?? '').map(
    (guest_name): HouseholdMember => ({ guest_name, guest_type: 'Adult' })
  );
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
 * Combines extra beds count (up to 2 per room, at £25 each), selected room request
 * quick-tags, and freeform room notes into a single string.
 */
export function buildRoomRequestsString(
  selectedTags: string[],
  customText: string,
  extraBeds = 0,
  maxExtraBeds = 6
): string {
  const safeMax = Number.isInteger(maxExtraBeds) && maxExtraBeds >= 0 ? maxExtraBeds : 6;
  const clampedExtraBeds = Number.isInteger(extraBeds)
    ? Math.min(safeMax, Math.max(0, extraBeds))
    : 0;
  const cleanedTags = selectedTags
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
  const cleanedCustom = customText.trim();

  const parts: string[] = [];
  if (clampedExtraBeds === 1) {
    parts.push('1 extra bed (£25)');
  } else if (clampedExtraBeds > 1) {
    parts.push(`${clampedExtraBeds} extra beds (£${clampedExtraBeds * 25})`);
  }
  parts.push(...cleanedTags);
  if (cleanedCustom.length > 0) {
    parts.push(cleanedCustom);
  }
  return parts.join(', ');
}

/**
 * Creates initial per-member RSVP state from household members (or plain names).
 */
export function createInitialMemberStates(
  membersList: readonly (string | HouseholdMember)[]
): MemberFormState[] {
  return membersList.map((entry) =>
    typeof entry === 'string'
      ? {
          guest_name: entry,
          guest_type: 'Adult' as GuestType,
          attending: '',
          dietaryTags: [],
          dietaryCustom: '',
        }
      : {
          guest_name: entry.guest_name,
          guest_type: entry.guest_type,
          attending: '',
          dietaryTags: [],
          dietaryCustom: '',
        }
  );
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

  const firstAttendingIndex = params.members.findIndex(
    (member) => member.attending === 'Yes'
  );

  const responses: RsvpResponseRow[] = params.members.map((member, index) => {
    const attending: 'Yes' | 'No' = member.attending === 'Yes' ? 'Yes' : 'No';
    const isAttending = attending === 'Yes';
    const isPrimaryAttending = isAttending && index === firstAttendingIndex;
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
      guest_type: member.guest_type === 'Child' ? 'Child' : 'Adult',
      attending,
      dietary_requirements,
      staying_overnight,
      rooms_needed: isPrimaryAttending && partyStaying ? partyRoomsNeeded : '',
      room_requests:
        isPrimaryAttending && partyStaying ? partyRoomRequests : '',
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
 * Fetches guest details (and any previously submitted RSVP rows) by personal
 * guest_id / password from the Google Apps Script Web App.
 */
export async function fetchGuestById(
  scriptUrl: string,
  guestId: string,
  fetchImpl: typeof fetch = fetch,
  language: LanguageCode = 'en'
): Promise<GuestLookupResult> {
  const cleanedId = normalizeGuestCode(guestId);
  if (!cleanedId) {
    return { status: 'not_found' };
  }
  const isYue = language === 'yue';

  try {
    const url = `${scriptUrl}?guest_id=${encodeURIComponent(cleanedId)}`;
    const response = await fetchImpl(url, {
      method: 'GET',
      redirect: 'follow',
    });

    if (!response.ok) {
      return {
        status: 'error',
        errorMessage: isYue
          ? `暫時未能讀取邀請函（狀態碼 ${response.status}），請稍後再試。`
          : `Unable to look up invitation (status ${response.status}).`,
      };
    }

    const data = (await response.json()) as GuestLookupApiResponse;
    if (data && data.found && data.guest) {
      const previousResponses = Array.isArray(data.previous_responses)
        ? data.previous_responses
            .map((row) => normalizeResponseRow(row))
            .filter((row): row is RsvpResponseRow => row !== null)
        : undefined;

      const rawGuest = data.guest as Record<string, unknown>;
      const readGuestField = (...keys: string[]): string => {
        for (const key of keys) {
          if (rawGuest[key] !== undefined && rawGuest[key] !== null) {
            return String(rawGuest[key]).trim();
          }
        }
        const entries = Object.entries(rawGuest);
        for (const key of keys) {
          const target = key.toLowerCase();
          const match = entries.find(
            ([k]) => k.trim().toLowerCase() === target
          );
          if (match && match[1] !== undefined && match[1] !== null) {
            return String(match[1]).trim();
          }
        }
        return '';
      };

      const adults = readGuestField('adults');
      const children = readGuestField('children');
      const legacyMembers = readGuestField('members');

      return {
        status: 'found',
        guest: {
          guest_id: readGuestField('guest_id') || cleanedId,
          household_name:
            readGuestField('household_name') || 'Our Dear Guests',
          adults,
          children,
          ...(legacyMembers ? { members: legacyMembers } : {}),
          invite_type:
            readGuestField('invite_type').toLowerCase() === 'evening'
              ? 'evening'
              : 'all_day',
          language: parseGuestLanguage(readGuestField('language', 'lang')),
          email: readGuestField('email', 'email_address'),
        },
        previousResponses:
          previousResponses && previousResponses.length > 0
            ? previousResponses
            : undefined,
      };
    }

    return { status: 'not_found' };
  } catch (err) {
    return {
      status: 'error',
      errorMessage: isYue
        ? '暫時未能連接回覆服務，請稍後再試。'
        : err instanceof Error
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
    language?: LanguageCode;
  }
): Promise<RsvpSubmitResult> {
  if (options?.previewMode) {
    return { ok: true, simulated: true };
  }

  const isYue = options?.language === 'yue';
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
        errorMessage: isYue
          ? `回覆服務暫時無法處理（狀態碼 ${response.status}），請再試一次。`
          : `The RSVP service returned status ${response.status}. Please try again.`,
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
            errorMessage: isYue
              ? '暫時未能儲存你嘅回覆，請稍後再試。'
              : parsed.error ||
                parsed.message ||
                'The RSVP service could not save your response. Please try again.',
          };
        }
      } catch {
        // Non-JSON 200 response from Apps Script is treated as success unless HTML error page
        if (rawText.toLowerCase().includes('script function not found')) {
          return {
            ok: false,
            errorMessage: isYue
              ? '回覆系統暫時未能運作，請稍後再試或直接聯絡新人。'
              : 'The RSVP backend script is missing a doPost handler. Please check your Apps Script deployment.',
          };
        }
      }
    }

    return { ok: true, simulated: false };
  } catch (err) {
    return {
      ok: false,
      errorMessage: isYue
        ? '傳送回覆時出現網絡問題，請再試一次。'
        : err instanceof Error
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
  language?: LanguageCode;
}): string {
  const isYue = options.language === 'yue';
  const couple = options.coupleNames ?? 'Thomas & Tiffany';
  const location =
    options.location ?? 'Cantley House Hotel, Milton Road, Wokingham, RG40 1JY';
  // August 14, 2027 is British Summer Time (UTC+1).
  // All-day arrives 12:00 BST = 11:00 UTC; Evening arrives 18:30 BST = 17:30 UTC; Carriages 00:00 BST = 23:00 UTC.
  const dtStart =
    options.inviteType === 'evening' ? '20270814T173000Z' : '20270814T110000Z';
  const dtEnd = '20270814T230000Z';
  const dtStamp = '20261205T120000Z';
  const invitationLabel = isYue
    ? options.inviteType === 'evening'
      ? '18:30 開始入場'
      : '12:00 開始入場，13:00 證婚儀式'
    : options.inviteType === 'evening'
    ? 'Arrivals from 18:30'
    : 'Arrivals from 12:00, ceremony at 13:00';

  const summary = isYue
    ? `${couple} — 婚禮慶典`
    : `${couple} — Wedding Celebration`;

  const descriptionParts = isYue
    ? [
        `${couple} 婚禮慶典，地點：Wokingham Cantley House (RG40 1JY)。`,
        invitationLabel,
      ]
    : [
        `Wedding celebration of ${couple} at Cantley House, Wokingham (RG40 1JY).`,
        invitationLabel,
      ];
  if (options.householdName?.trim()) {
    descriptionParts.push(
      isYue
        ? `受邀賓客：${options.householdName.trim()}`
        : `Guest party: ${options.householdName.trim()}`
    );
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
    `SUMMARY:${escapeIcs(summary)}`,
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

