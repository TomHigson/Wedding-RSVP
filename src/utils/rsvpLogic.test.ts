import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractGuestIdFromSearch,
  parseGuestMembers,
  normalizeGuestCode,
  buildDietaryString,
  validateRsvpForm,
  buildRsvpPayload,
  generateWeddingIcs,
  submitRsvpResponses,
  fetchGuestById,
  isValidEmail,
  parseEmailList,
  mergeUpdateEmails,
} from './rsvpLogic';

test('extractGuestIdFromSearch supports ?guest_id= and ?g=', () => {
  assert.equal(extractGuestIdFromSearch('?guest_id=FAM-104'), 'FAM-104');
  assert.equal(extractGuestIdFromSearch('?g=EV-22&foo=bar'), 'EV-22');
  assert.equal(extractGuestIdFromSearch('?guest_id=%20ABC%20'), 'ABC');
  assert.equal(extractGuestIdFromSearch('?other=123'), null);
  assert.equal(extractGuestIdFromSearch(''), null);
});

test('parseGuestMembers splits comma-separated names cleanly', () => {
  assert.deepEqual(parseGuestMembers('Eleanor Hargreaves, Oliver Hargreaves'), [
    'Eleanor Hargreaves',
    'Oliver Hargreaves',
  ]);
  assert.deepEqual(parseGuestMembers('  Hannah Davies , ,  '), ['Hannah Davies']);
  assert.deepEqual(parseGuestMembers(''), []);
});

test('normalizeGuestCode trims surrounding whitespace', () => {
  assert.equal(normalizeGuestCode('  HARGREAVES-01  '), 'HARGREAVES-01');
  assert.equal(normalizeGuestCode('   '), '');
});

test('buildDietaryString combines tags and custom text cleanly', () => {
  assert.equal(
    buildDietaryString(['Vegetarian', 'Nut Allergy'], 'No mushrooms'),
    'Vegetarian, Nut Allergy, No mushrooms'
  );
  assert.equal(buildDietaryString([], '  Coeliac  '), 'Coeliac');
  assert.equal(buildDietaryString([], '   '), 'None');
});

test('validateRsvpForm requires a valid guestId and attending status per guest', () => {
  const missingCode = validateRsvpForm({
    guestId: '',
    members: [
      {
        guest_name: 'Eleanor Hargreaves',
        attending: '',
        dietaryTags: [],
        dietaryCustom: '',
        staying_overnight: 'N/A',
      },
    ],
  });
  assert.equal(missingCode.valid, false);
  assert.equal(missingCode.errors.length, 2);

  const validInvited = validateRsvpForm({
    guestId: 'FAM-01',
    members: [
      {
        guest_name: 'Eleanor Hargreaves',
        attending: 'Yes',
        dietaryTags: ['Vegetarian'],
        dietaryCustom: '',
        staying_overnight: 'Yes',
      },
    ],
  });
  assert.equal(validInvited.valid, true);
  assert.equal(validInvited.errors.length, 0);
});

test('buildRsvpPayload allows overnight stay for all attending guests and enforces N/A when not attending', () => {
  const payload = buildRsvpPayload({
    guestId: 'FAM-01',
    sharedNotes: 'Play Fleetwood Mac!',
    knownEmails: ['eleanor@example.com'],
    additionalEmails: ['oliver@example.com', 'ELEANOR@example.com'],
    members: [
      {
        guest_name: 'Eleanor Hargreaves',
        attending: 'Yes',
        dietaryTags: ['Vegetarian'],
        dietaryCustom: 'No pine nuts',
        staying_overnight: 'Yes',
      },
      {
        guest_name: 'Oliver Hargreaves',
        attending: 'No',
        dietaryTags: ['Gluten-Free'],
        dietaryCustom: '',
        staying_overnight: 'Yes',
      },
    ],
  });

  assert.equal(payload.guest_id, 'FAM-01');
  assert.deepEqual(payload.responses, [
    {
      guest_name: 'Eleanor Hargreaves',
      attending: 'Yes',
      dietary_requirements: 'Vegetarian, No pine nuts',
      staying_overnight: 'Yes',
      update_emails: 'eleanor@example.com, oliver@example.com',
      notes: 'Play Fleetwood Mac!',
    },
    {
      guest_name: 'Oliver Hargreaves',
      attending: 'No',
      dietary_requirements: 'N/A',
      staying_overnight: 'N/A',
      update_emails: 'eleanor@example.com, oliver@example.com',
      notes: 'Play Fleetwood Mac!',
    },
  ]);

  const eveningOvernightPayload = buildRsvpPayload({
    guestId: 'EV-02',
    sharedNotes: '',
    members: [
      {
        guest_name: 'Hannah Davies',
        attending: 'Yes',
        dietaryTags: [],
        dietaryCustom: '',
        staying_overnight: 'No',
      },
    ],
  });
  assert.equal(eveningOvernightPayload.responses[0].staying_overnight, 'No');
  assert.equal(eveningOvernightPayload.responses[0].dietary_requirements, 'None');
  assert.equal(eveningOvernightPayload.responses[0].update_emails, '');
});

test('generateWeddingIcs creates valid calendar content for all-day and evening guests', () => {
  const allDayIcs = generateWeddingIcs({
    inviteType: 'all_day',
    householdName: 'The Hargreaves Household',
  });
  assert.match(allDayIcs, /BEGIN:VCALENDAR/);
  assert.match(allDayIcs, /DTSTART:20270814T113000Z/);
  assert.match(allDayIcs, /SUMMARY:Thomas & Tiffany — Wedding Celebration/);
  assert.match(allDayIcs, /RG40 1JY/);

  const eveningIcs = generateWeddingIcs({ inviteType: 'evening' });
  assert.match(eveningIcs, /DTSTART:20270814T180000Z/);
  assert.match(eveningIcs, /Arrivals from 19:00/);
  assert.doesNotMatch(eveningIcs, /Evening Reception/);
  assert.doesNotMatch(allDayIcs, /All-Day/);
});

test('submitRsvpResponses sends text/plain;charset=utf-8 POST body and surfaces script errors', async () => {
  let capturedUrl = '';
  let capturedInit: RequestInit | undefined;

  const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedInit = init;
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }) as typeof fetch;

  const payload = buildRsvpPayload({
    guestId: 'TEST-1',
    sharedNotes: 'Excited!',
    members: [
      {
        guest_name: 'Sam',
        attending: 'Yes',
        dietaryTags: [],
        dietaryCustom: '',
        staying_overnight: 'No',
      },
    ],
  });

  const res = await submitRsvpResponses('https://example.test/exec', payload, {
    fetchImpl: mockFetch,
  });

  assert.equal(res.ok, true);
  assert.equal(capturedUrl, 'https://example.test/exec');
  assert.equal(capturedInit?.method, 'POST');
  assert.deepEqual(capturedInit?.headers, {
    'Content-Type': 'text/plain;charset=utf-8',
  });
  assert.equal(capturedInit?.body, JSON.stringify(payload));

  const mockScriptErrorFetch = (async () =>
    new Response(
      JSON.stringify({ ok: false, error: 'Guest ID not found in sheet' }),
      { status: 200 }
    )) as typeof fetch;
  const errRes = await submitRsvpResponses('https://example.test/exec', payload, {
    fetchImpl: mockScriptErrorFetch,
  });
  assert.equal(errRes.ok, false);
  assert.equal(errRes.errorMessage, 'Guest ID not found in sheet');
});

test('fetchGuestById parses found and not_found responses safely', async () => {
  const mockFoundFetch = (async () =>
    new Response(
      JSON.stringify({
        found: true,
        guest: {
          guest_id: 'G-99',
          household_name: 'The Patels',
          members: 'Samira Patel, Alex Chen',
          invite_type: 'evening',
          language: 'Cantonese',
          email: 'samira@example.com',
        },
      }),
      { status: 200 }
    )) as typeof fetch;

  const found = await fetchGuestById('https://example.test/exec', 'G-99', mockFoundFetch);
  assert.equal(found.status, 'found');
  assert.equal(found.guest?.invite_type, 'evening');
  assert.equal(found.guest?.household_name, 'The Patels');
  assert.equal(found.guest?.language, 'yue');
  assert.equal(found.guest?.email, 'samira@example.com');

  const mockNotFound = (async () =>
    new Response(JSON.stringify({ found: false }), { status: 200 })) as typeof fetch;
  const notFound = await fetchGuestById('https://example.test/exec', 'MISSING', mockNotFound);
  assert.equal(notFound.status, 'not_found');
});

test('parseGuestLanguage maps English and Cantonese spreadsheet values accurately', async () => {
  const { parseGuestLanguage } = await import('./rsvpLogic');
  assert.equal(parseGuestLanguage('en'), 'en');
  assert.equal(parseGuestLanguage('English'), 'en');
  assert.equal(parseGuestLanguage(''), 'en');
  assert.equal(parseGuestLanguage(undefined), 'en');
  assert.equal(parseGuestLanguage('yue'), 'yue');
  assert.equal(parseGuestLanguage('Cantonese'), 'yue');
  assert.equal(parseGuestLanguage('zh-HK'), 'yue');
  assert.equal(parseGuestLanguage('廣東話'), 'yue');
  assert.equal(parseGuestLanguage('粵語'), 'yue');
});

test('email helpers validate, parse, and deduplicate guest update addresses', () => {
  assert.equal(isValidEmail('guest@example.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('missing@tld'), false);

  assert.deepEqual(
    parseEmailList('alice@example.com, bob@example.com; ALICE@example.com\n'),
    ['alice@example.com', 'bob@example.com']
  );
  assert.deepEqual(parseEmailList(''), []);

  assert.equal(
    mergeUpdateEmails(
      ['alice@example.com'],
      ['bob@example.com', 'Alice@example.com']
    ),
    'alice@example.com, bob@example.com'
  );
});
