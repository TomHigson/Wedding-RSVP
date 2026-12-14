import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractGuestIdFromSearch,
  parseGuestMembers,
  parseHouseholdMembers,
  normalizeGuestCode,
  buildDietaryString,
  buildRoomRequestsString,
  validateRsvpForm,
  buildRsvpPayload,
  generateWeddingIcs,
  submitRsvpResponses,
  fetchGuestById,
  isValidEmail,
  parseEmailList,
  mergeUpdateEmails,
  computePostRsvpScrollTarget,
  isDevPreviewAllowed,
  parseSavedDietaryString,
  parseSavedRoomRequestsString,
  hydrateRsvpFormFromResponses,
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

test('parseHouseholdMembers combines adults and children with guest_type and falls back to legacy members', () => {
  assert.deepEqual(
    parseHouseholdMembers({
      adults: 'Jamie Smith, Taylor Smith',
      children: 'Baby Smith',
    }),
    [
      { guest_name: 'Jamie Smith', guest_type: 'Adult' },
      { guest_name: 'Taylor Smith', guest_type: 'Adult' },
      { guest_name: 'Baby Smith', guest_type: 'Child' },
    ]
  );

  assert.deepEqual(
    parseHouseholdMembers({
      adults: 'Tom, Bom',
      children: '',
    }),
    [
      { guest_name: 'Tom', guest_type: 'Adult' },
      { guest_name: 'Bom', guest_type: 'Adult' },
    ]
  );

  assert.deepEqual(
    parseHouseholdMembers({
      adults: '',
      children: '',
      members: 'Legacy Adult',
    }),
    [{ guest_name: 'Legacy Adult', guest_type: 'Adult' }]
  );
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

test('validateRsvpForm requires a valid guestId, attending status per guest, and valid rooms count when staying', () => {
  const missingCode = validateRsvpForm({
    guestId: '',
    members: [
      {
        guest_name: 'Eleanor Hargreaves',
        guest_type: 'Adult',
        attending: '',
        dietaryTags: [],
        dietaryCustom: '',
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
        guest_type: 'Adult',
        attending: 'Yes',
        dietaryTags: ['Vegetarian'],
        dietaryCustom: '',
      },
    ],
    accommodation: {
      staying_overnight: 'Yes',
      rooms_needed: 2,
      room_requests: 'Away from the music',
    },
  });
  assert.equal(validInvited.valid, true);
  assert.equal(validInvited.errors.length, 0);

  const invalidRooms = validateRsvpForm({
    guestId: 'FAM-01',
    members: [
      {
        guest_name: 'Eleanor Hargreaves',
        guest_type: 'Adult',
        attending: 'Yes',
        dietaryTags: [],
        dietaryCustom: '',
      },
    ],
    accommodation: {
      staying_overnight: 'Yes',
      rooms_needed: 0,
      room_requests: '',
    },
  });
  assert.equal(invalidRooms.valid, false);
  assert.equal(invalidRooms.errors.length, 1);

  const tooManyRooms = validateRsvpForm({
    guestId: 'FAM-01',
    members: [
      {
        guest_name: 'Eleanor Hargreaves',
        guest_type: 'Adult',
        attending: 'Yes',
        dietaryTags: [],
        dietaryCustom: '',
      },
    ],
    accommodation: {
      staying_overnight: 'Yes',
      rooms_needed: 4,
      room_requests: '',
    },
  });
  assert.equal(tooManyRooms.valid, false);
  assert.equal(tooManyRooms.errors.length, 1);

  const unselectedOvernightAttending = validateRsvpForm({
    guestId: 'FAM-01',
    members: [
      {
        guest_name: 'Eleanor Hargreaves',
        guest_type: 'Adult',
        attending: 'Yes',
        dietaryTags: [],
        dietaryCustom: '',
      },
    ],
    accommodation: {
      staying_overnight: '',
      rooms_needed: 1,
      room_requests: '',
    },
  });
  assert.equal(unselectedOvernightAttending.valid, false);
  assert.equal(unselectedOvernightAttending.errors.length, 1);

  const unselectedOvernightAllDeclined = validateRsvpForm({
    guestId: 'FAM-01',
    members: [
      {
        guest_name: 'Eleanor Hargreaves',
        guest_type: 'Adult',
        attending: 'No',
        dietaryTags: [],
        dietaryCustom: '',
      },
    ],
    accommodation: {
      staying_overnight: '',
      rooms_needed: 1,
      room_requests: '',
    },
  });
  assert.equal(unselectedOvernightAllDeclined.valid, true);
});

test('buildRsvpPayload applies single party-level overnight stay, rooms_needed, and room_requests cleanly', () => {
  const payload = buildRsvpPayload({
    guestId: 'FAM-01',
    sharedNotes: 'Play Fleetwood Mac!',
    knownEmails: ['eleanor@example.com'],
    additionalEmails: ['oliver@example.com', 'ELEANOR@example.com'],
    accommodation: {
      staying_overnight: 'Yes',
      rooms_needed: 2,
      room_requests: '  Away from the music (quieter room), 1 extra bed  ',
    },
    members: [
      {
        guest_name: 'Eleanor Hargreaves',
        guest_type: 'Adult',
        attending: 'Yes',
        dietaryTags: ['Vegetarian'],
        dietaryCustom: 'No pine nuts',
      },
      {
        guest_name: 'Oliver Hargreaves',
        guest_type: 'Adult',
        attending: 'No',
        dietaryTags: ['Gluten-Free'],
        dietaryCustom: '',
      },
      {
        guest_name: 'Baby Hargreaves',
        guest_type: 'Child',
        attending: 'Yes',
        dietaryTags: [],
        dietaryCustom: 'High chair',
      },
    ],
  });

  assert.equal(payload.guest_id, 'FAM-01');
  assert.deepEqual(payload.responses, [
    {
      guest_name: 'Eleanor Hargreaves',
      guest_type: 'Adult',
      attending: 'Yes',
      dietary_requirements: 'Vegetarian, No pine nuts',
      staying_overnight: 'Yes',
      rooms_needed: '2',
      room_requests: 'Away from the music (quieter room), 1 extra bed',
      update_emails: 'eleanor@example.com, oliver@example.com',
      notes: 'Play Fleetwood Mac!',
    },
    {
      guest_name: 'Oliver Hargreaves',
      guest_type: 'Adult',
      attending: 'No',
      dietary_requirements: 'N/A',
      staying_overnight: 'N/A',
      rooms_needed: '',
      room_requests: '',
      update_emails: 'eleanor@example.com, oliver@example.com',
      notes: 'Play Fleetwood Mac!',
    },
    {
      guest_name: 'Baby Hargreaves',
      guest_type: 'Child',
      attending: 'Yes',
      dietary_requirements: 'High chair',
      staying_overnight: 'Yes',
      rooms_needed: '',
      room_requests: '',
      update_emails: 'eleanor@example.com, oliver@example.com',
      notes: 'Play Fleetwood Mac!',
    },
  ]);

  const notStayingPayload = buildRsvpPayload({
    guestId: 'EV-02',
    sharedNotes: '',
    accommodation: {
      staying_overnight: 'No',
      rooms_needed: 3,
      room_requests: 'Ignored when not staying',
    },
    members: [
      {
        guest_name: 'Hannah Davies',
        guest_type: 'Adult',
        attending: 'Yes',
        dietaryTags: [],
        dietaryCustom: '',
      },
    ],
  });
  assert.equal(notStayingPayload.responses[0].guest_type, 'Adult');
  assert.equal(notStayingPayload.responses[0].staying_overnight, 'No');
  assert.equal(notStayingPayload.responses[0].rooms_needed, '');
  assert.equal(notStayingPayload.responses[0].room_requests, '');
  assert.equal(notStayingPayload.responses[0].dietary_requirements, 'None');
  assert.equal(notStayingPayload.responses[0].update_emails, '');

  // When multiple guests in one party attend and stay overnight, rooms_needed & room_requests
  // are recorded only on the first attending guest so the sheet column sums cleanly.
  const coupleStayingPayload = buildRsvpPayload({
    guestId: 'COUPLE-01',
    sharedNotes: '',
    accommodation: {
      staying_overnight: 'Yes',
      rooms_needed: 1,
      room_requests: 'Quieter room please',
    },
    members: [
      {
        guest_name: 'Eleanor Hargreaves',
        guest_type: 'Adult',
        attending: 'Yes',
        dietaryTags: [],
        dietaryCustom: '',
      },
      {
        guest_name: 'Oliver Hargreaves',
        guest_type: 'Adult',
        attending: 'Yes',
        dietaryTags: [],
        dietaryCustom: '',
      },
    ],
  });
  assert.equal(coupleStayingPayload.responses[0].staying_overnight, 'Yes');
  assert.equal(coupleStayingPayload.responses[0].rooms_needed, '1');
  assert.equal(coupleStayingPayload.responses[0].room_requests, 'Quieter room please');
  assert.equal(coupleStayingPayload.responses[1].staying_overnight, 'Yes');
  assert.equal(coupleStayingPayload.responses[1].rooms_needed, '');
  assert.equal(coupleStayingPayload.responses[1].room_requests, '');

  // If the first guest declines and the second attends, the second guest carries the room count.
  const secondAttendingPayload = buildRsvpPayload({
    guestId: 'COUPLE-02',
    sharedNotes: '',
    accommodation: {
      staying_overnight: 'Yes',
      rooms_needed: 1,
      room_requests: 'Ground floor',
    },
    members: [
      {
        guest_name: 'Eleanor Hargreaves',
        guest_type: 'Adult',
        attending: 'No',
        dietaryTags: [],
        dietaryCustom: '',
      },
      {
        guest_name: 'Oliver Hargreaves',
        guest_type: 'Adult',
        attending: 'Yes',
        dietaryTags: [],
        dietaryCustom: '',
      },
    ],
  });
  assert.equal(secondAttendingPayload.responses[0].staying_overnight, 'N/A');
  assert.equal(secondAttendingPayload.responses[0].rooms_needed, '');
  assert.equal(secondAttendingPayload.responses[1].staying_overnight, 'Yes');
  assert.equal(secondAttendingPayload.responses[1].rooms_needed, '1');
  assert.equal(secondAttendingPayload.responses[1].room_requests, 'Ground floor');
});

test('generateWeddingIcs creates valid calendar content for all-day and evening guests', () => {
  const allDayIcs = generateWeddingIcs({
    inviteType: 'all_day',
    householdName: 'The Hargreaves Household',
  });
  assert.match(allDayIcs, /BEGIN:VCALENDAR/);
  assert.match(allDayIcs, /DTSTART:20270814T110000Z/);
  assert.match(allDayIcs, /SUMMARY:Thomas & Tiffany — Wedding Celebration/);
  assert.match(allDayIcs, /RG40 1JY/);

  const eveningIcs = generateWeddingIcs({ inviteType: 'evening' });
  assert.match(eveningIcs, /DTSTART:20270814T173000Z/);
  assert.match(eveningIcs, /Arrivals from 18:30/);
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
    accommodation: {
      staying_overnight: 'No',
      rooms_needed: 1,
      room_requests: '',
    },
    members: [
      {
        guest_name: 'Sam',
        guest_type: 'Adult',
        attending: 'Yes',
        dietaryTags: [],
        dietaryCustom: '',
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
          guest_id: 'W4R9',
          household_name: 'Sam & Alex',
          adults: 'Sam Patel, Alex Patel',
          children: 'Timmy Patel',
          invite_type: 'evening',
          language: 'Cantonese',
          email: 'samira@example.com',
        },
      }),
      { status: 200 }
    )) as typeof fetch;

  const found = await fetchGuestById('https://example.test/exec', 'W4R9', mockFoundFetch);
  assert.equal(found.status, 'found');
  assert.equal(found.guest?.invite_type, 'evening');
  assert.equal(found.guest?.household_name, 'Sam & Alex');
  assert.equal(found.guest?.adults, 'Sam Patel, Alex Patel');
  assert.equal(found.guest?.children, 'Timmy Patel');
  assert.equal(found.guest?.language, 'yue');
  assert.equal(found.guest?.email, 'samira@example.com');
  assert.deepEqual(parseHouseholdMembers(found.guest!), [
    { guest_name: 'Sam Patel', guest_type: 'Adult' },
    { guest_name: 'Alex Patel', guest_type: 'Adult' },
    { guest_name: 'Timmy Patel', guest_type: 'Child' },
  ]);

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

test('computePostRsvpScrollTarget keeps the reaction visible and maximizes confirmation summary visibility', () => {
  // Tall desktop monitor: both confirmation card and reaction fit together -> align confirmation top
  assert.equal(
    computePostRsvpScrollTarget({
      confirmationTop: 600,
      reactionBottom: 1550,
      viewportHeight: 1200,
      maxScrollY: 900,
      topOffsetPx: 88,
      bottomMarginPx: 24,
    }),
    512
  );

  // Standard laptop / phone: anchor reaction bottom near bottom edge so controls & summary fill above it
  assert.equal(
    computePostRsvpScrollTarget({
      confirmationTop: 600,
      reactionBottom: 1550,
      viewportHeight: 800,
      maxScrollY: 1000,
      topOffsetPx: 88,
      bottomMarginPx: 24,
    }),
    774
  );

  // Clamps safely to [0, maxScrollY]
  assert.equal(
    computePostRsvpScrollTarget({
      confirmationTop: 40,
      reactionBottom: 500,
      viewportHeight: 900,
      maxScrollY: 200,
    }),
    0
  );
  assert.equal(
    computePostRsvpScrollTarget({
      confirmationTop: 600,
      reactionBottom: 1800,
      viewportHeight: 700,
      maxScrollY: 950,
    }),
    950
  );
});

test('isDevPreviewAllowed disables preview/admin bypasses in production and shared hosts', () => {
  assert.equal(
    isDevPreviewAllowed({ isDev: false, hostname: 'localhost' }),
    false
  );
  assert.equal(
    isDevPreviewAllowed({ isDev: false, hostname: 'wedding.example.com' }),
    false
  );
  assert.equal(
    isDevPreviewAllowed({
      isDev: true,
      hostname: 'ais-pre-abc123.europe-west2.run.app',
    }),
    false
  );
  assert.equal(
    isDevPreviewAllowed({ isDev: true, hostname: 'localhost' }),
    true
  );
  assert.equal(
    isDevPreviewAllowed({ isDev: true, hostname: 'ais-dev-abc123.run.app' }),
    true
  );
});

test('parseSavedDietaryString separates known tags from custom dietary notes', () => {
  const known = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Nut Allergy'];
  assert.deepEqual(parseSavedDietaryString('None', known), {
    dietaryTags: [],
    dietaryCustom: '',
  });
  assert.deepEqual(parseSavedDietaryString('N/A', known), {
    dietaryTags: [],
    dietaryCustom: '',
  });
  assert.deepEqual(
    parseSavedDietaryString('Vegetarian, nut allergy, No shellfish', known),
    {
      dietaryTags: ['Vegetarian', 'Nut Allergy'],
      dietaryCustom: 'No shellfish',
    }
  );
});

test('hydrateRsvpFormFromResponses restores saved party answers, rooms, extra emails, and notes', () => {
  const known = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Nut Allergy'];
  const hydrated = hydrateRsvpFormFromResponses({
    membersList: [
      { guest_name: 'Eleanor Hargreaves', guest_type: 'Adult' },
      { guest_name: 'Oliver Hargreaves', guest_type: 'Adult' },
      { guest_name: 'Baby Hargreaves', guest_type: 'Child' },
    ],
    knownEmails: ['eleanor@example.com'],
    knownDietaryTags: known,
    previousResponses: [
      {
        guest_name: 'Eleanor Hargreaves',
        guest_type: 'Adult',
        attending: 'Yes',
        dietary_requirements: 'Vegetarian, No mushrooms',
        staying_overnight: 'Yes',
        rooms_needed: '2',
        room_requests: 'Ground floor if possible',
        update_emails: 'eleanor@example.com, oliver@example.com',
        notes: 'Cannot wait to celebrate!',
      },
      {
        guest_name: 'Oliver Hargreaves',
        guest_type: 'Adult',
        attending: 'No',
        dietary_requirements: 'N/A',
        staying_overnight: 'N/A',
        rooms_needed: '',
        room_requests: '',
        update_emails: 'eleanor@example.com, oliver@example.com',
        notes: 'Cannot wait to celebrate!',
      },
      {
        guest_name: 'Baby Hargreaves',
        guest_type: 'Adult', // Even if a legacy row lacked Child type, Guests tab guest_type wins
        attending: 'Yes',
        dietary_requirements: 'None',
        staying_overnight: 'Yes',
        rooms_needed: '',
        room_requests: '',
        update_emails: 'eleanor@example.com, oliver@example.com',
        notes: 'Cannot wait to celebrate!',
      },
    ],
  });

  assert.equal(hydrated.hasSavedResponse, true);
  assert.equal(hydrated.members[0].attending, 'Yes');
  assert.equal(hydrated.members[0].guest_type, 'Adult');
  assert.deepEqual(hydrated.members[0].dietaryTags, ['Vegetarian']);
  assert.equal(hydrated.members[0].dietaryCustom, 'No mushrooms');
  assert.equal(hydrated.members[1].attending, 'No');
  assert.equal(hydrated.members[2].attending, 'Yes');
  assert.equal(hydrated.members[2].guest_type, 'Child');
  assert.equal(hydrated.stayingOvernight, 'Yes');
  assert.equal(hydrated.roomsNeeded, 2);
  assert.equal(hydrated.roomRequests, 'Ground floor if possible');
  assert.deepEqual(hydrated.additionalEmails, ['oliver@example.com']);
  assert.equal(hydrated.sharedNotes, 'Cannot wait to celebrate!');

  // Hydration still recovers rooms_needed and room_requests if stored on the second attending row
  const hydratedFromSecondRow = hydrateRsvpFormFromResponses({
    membersList: ['Eleanor Hargreaves', 'Oliver Hargreaves'],
    knownEmails: [],
    knownDietaryTags: known,
    previousResponses: [
      {
        guest_name: 'Eleanor Hargreaves',
        guest_type: 'Adult',
        attending: 'Yes',
        dietary_requirements: 'None',
        staying_overnight: 'Yes',
        rooms_needed: '',
        room_requests: '',
        update_emails: '',
        notes: '',
      },
      {
        guest_name: 'Oliver Hargreaves',
        guest_type: 'Adult',
        attending: 'Yes',
        dietary_requirements: 'None',
        staying_overnight: 'Yes',
        rooms_needed: '1',
        room_requests: 'Away from music',
        update_emails: '',
        notes: '',
      },
    ],
  });
  assert.equal(hydratedFromSecondRow.stayingOvernight, 'Yes');
  assert.equal(hydratedFromSecondRow.roomsNeeded, 1);
  assert.equal(hydratedFromSecondRow.roomRequests, 'Away from music');

  // Room request extra beds (up to 2 per room), quick-tags, and freeform text build and hydrate cleanly
  const knownRoomTags = [
    'Twin beds',
    'Quieter room',
    'Cot',
    'Walk-in shower',
    'Bringing a dog (£25)',
  ];
  const combinedRoomReq = buildRoomRequestsString(
    ['Twin beds', 'Quieter room', 'Bringing a dog (£25)'],
    'Ground floor if possible',
    4,
    4
  );
  assert.equal(
    combinedRoomReq,
    '4 extra beds (£100), Twin beds, Quieter room, Bringing a dog (£25), Ground floor if possible'
  );
  assert.equal(buildRoomRequestsString([], '', 1, 2), '1 extra bed (£25)');
  assert.equal(buildRoomRequestsString([], '', 5, 2), '2 extra beds (£50)');
  assert.equal(buildRoomRequestsString([], '   ', 0, 2), '');

  const parsedRoomReq = parseSavedRoomRequestsString(
    '3 extra beds (£75), twin bed, Bringing a dog, Walk-in shower, Near lift',
    knownRoomTags
  );
  assert.equal(parsedRoomReq.extraBeds, 3);
  assert.deepEqual(parsedRoomReq.roomRequestTags, [
    'Twin beds',
    'Bringing a dog (£25)',
    'Walk-in shower',
  ]);
  assert.equal(parsedRoomReq.roomRequestsCustom, 'Near lift');

  // Legacy single "Extra bed" tag also hydrates cleanly as 1 extra bed
  const parsedLegacyExtraBed = parseSavedRoomRequestsString(
    'Extra bed, Cot',
    knownRoomTags
  );
  assert.equal(parsedLegacyExtraBed.extraBeds, 1);
  assert.deepEqual(parsedLegacyExtraBed.roomRequestTags, ['Cot']);

  const hydratedWithRoomTags = hydrateRsvpFormFromResponses({
    membersList: ['Eleanor Hargreaves'],
    knownEmails: [],
    knownDietaryTags: known,
    knownRoomRequestTags: knownRoomTags,
    previousResponses: [
      {
        guest_name: 'Eleanor Hargreaves',
        guest_type: 'Adult',
        attending: 'Yes',
        dietary_requirements: 'None',
        staying_overnight: 'Yes',
        rooms_needed: '2',
        room_requests:
          '4 extra beds (£100), Quieter room, Cot, Early check-in if available',
        update_emails: '',
        notes: '',
      },
    ],
  });
  assert.equal(hydratedWithRoomTags.extraBeds, 4);
  assert.deepEqual(hydratedWithRoomTags.roomRequestTags, [
    'Quieter room',
    'Cot',
  ]);
  assert.equal(
    hydratedWithRoomTags.roomRequests,
    'Early check-in if available'
  );
});

test('fetchGuestById parses previous_responses and localizes errors in Cantonese', async () => {
  const mockWithSaved = (async () =>
    new Response(
      JSON.stringify({
        found: true,
        guest: {
          guest_id: 'FAM-01',
          household_name: 'The Hargreaves',
          members: 'Eleanor Hargreaves',
          invite_type: 'all_day',
          language: 'en',
        },
        previous_responses: [
          {
            guest_name: 'Eleanor Hargreaves',
            attending: 'Yes',
            dietary_requirements: 'Vegan',
            staying_overnight: 'No',
            rooms_needed: '',
            room_requests: '',
            update_emails: '',
            notes: 'See you there!',
          },
        ],
      }),
      { status: 200 }
    )) as typeof fetch;

  const res = await fetchGuestById(
    'https://example.test/exec',
    'FAM-01',
    mockWithSaved
  );
  assert.equal(res.status, 'found');
  assert.equal(res.previousResponses?.length, 1);
  assert.equal(res.previousResponses?.[0].dietary_requirements, 'Vegan');

  const mockFail = (async () => new Response('fail', { status: 503 })) as typeof fetch;
  const errYue = await fetchGuestById(
    'https://example.test/exec',
    'FAM-01',
    mockFail,
    'yue'
  );
  assert.equal(errYue.status, 'error');
  assert.match(errYue.errorMessage ?? '', /暫時未能讀取邀請函/);
});

test('submitRsvpResponses and generateWeddingIcs localize properly in Cantonese', async () => {
  const payload = buildRsvpPayload({
    guestId: 'HK-01',
    sharedNotes: '',
    accommodation: { staying_overnight: 'No', rooms_needed: 1, room_requests: '' },
    members: [
      {
        guest_name: 'May',
        guest_type: 'Adult',
        attending: 'Yes',
        dietaryTags: [],
        dietaryCustom: '',
      },
    ],
  });

  const mockErrorFetch = (async () =>
    new Response(JSON.stringify({ ok: false, error: 'Sheet error' }), {
      status: 200,
    })) as typeof fetch;
  const res = await submitRsvpResponses('https://example.test/exec', payload, {
    fetchImpl: mockErrorFetch,
    language: 'yue',
  });
  assert.equal(res.ok, false);
  assert.match(res.errorMessage ?? '', /暫時未能儲存你嘅回覆/);

  const icsYue = generateWeddingIcs({
    inviteType: 'all_day',
    householdName: '陳氏一家',
    language: 'yue',
  });
  assert.match(icsYue, /SUMMARY:Thomas & Tiffany — 婚禮慶典/);
  assert.match(icsYue, /12:00 開始入場，13:00 證婚儀式/);
  assert.match(icsYue, /受邀賓客：陳氏一家/);
});
