import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractSpreadsheetId,
  columnIndexToA1,
  computeSheetSchemaDiff,
  applySheetSchemaSync,
  generateHeaderDrivenAppsScript,
  type SpreadsheetSnapshot,
} from './sheetSync';

test('extractSpreadsheetId parses full Google Sheets URLs and raw IDs', () => {
  assert.equal(
    extractSpreadsheetId(
      'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit#gid=0'
    ),
    '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'
  );
  assert.equal(
    extractSpreadsheetId('  1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms  '),
    '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'
  );
  assert.equal(extractSpreadsheetId('https://example.com/not-a-sheet'), null);
  assert.equal(extractSpreadsheetId('short'), null);
});

test('columnIndexToA1 converts 1-based column indices accurately', () => {
  assert.equal(columnIndexToA1(1), 'A');
  assert.equal(columnIndexToA1(5), 'E');
  assert.equal(columnIndexToA1(26), 'Z');
  assert.equal(columnIndexToA1(27), 'AA');
});

test('computeSheetSchemaDiff identifies missing tabs, missing columns, and legacy columns', () => {
  const snapshot: SpreadsheetSnapshot = {
    spreadsheetId: 'SHEET-123',
    title: 'Thomas & Tiffany Wedding',
    tabs: [
      {
        sheetId: 0,
        title: 'Guests',
        headers: [
          'guest_id',
          'household_name',
          'adults',
          'children',
          'invite_type',
          'overnight_eligible',
        ],
      },
    ],
  };

  const plan = computeSheetSchemaDiff(snapshot);
  assert.equal(plan.hasChanges, true);

  const guestsPlan = plan.tabs.find((t) => t.schemaId === 'guests')!;
  assert.equal(guestsPlan.tabExists, true);
  assert.deepEqual(guestsPlan.missingColumns, ['language', 'email']);
  assert.deepEqual(guestsPlan.extraColumns, ['overnight_eligible']);
  assert.equal(guestsPlan.needsUpdate, true);

  const responsesPlan = plan.tabs.find((t) => t.schemaId === 'responses')!;
  assert.equal(responsesPlan.tabExists, false);
  assert.equal(responsesPlan.missingColumns.length, 11);
  assert.equal(responsesPlan.needsUpdate, true);
});

test('applySheetSchemaSync creates missing tabs and appends missing headers non-destructively', async () => {
  const calls: Array<{ url: string; method: string; body: unknown }> = [];

  const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: String(input),
      method: init?.method ?? 'GET',
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    });
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }) as typeof fetch;

  const plan = computeSheetSchemaDiff({
    spreadsheetId: 'SHEET-123',
    title: 'Wedding',
    tabs: [
      {
        sheetId: 0,
        title: 'Guests',
        headers: [
          'guest_id',
          'household_name',
          'adults',
          'children',
          'invite_type',
        ],
      },
    ],
  });

  await applySheetSchemaSync(plan, 'fake-token', mockFetch);

  // 1 batchUpdate to create Responses tab + 2 PUTs for Guests (F1:G1) & Responses (A1:K1)
  assert.equal(calls.length, 3);
  assert.match(calls[0].url, /:batchUpdate$/);
  assert.equal(calls[0].method, 'POST');
  assert.match(decodeURIComponent(calls[1].url), /'Guests'!F1:G1/);
  assert.deepEqual((calls[1].body as { values: string[][] }).values, [
    ['language', 'email'],
  ]);
  assert.match(decodeURIComponent(calls[2].url), /'Responses'!A1:K1/);
});

test('generateHeaderDrivenAppsScript embeds configured tab names cleanly', () => {
  const script = generateHeaderDrivenAppsScript({
    guestsTabName: 'InviteList',
    responsesTabName: 'RSVPReplies',
  });
  assert.match(script, /const GUESTS_TAB = "InviteList"/);
  assert.match(script, /const RESPONSES_TAB = "RSVPReplies"/);
  assert.match(script, /function doGet\(e\)/);
  assert.match(script, /function doPost\(e\)/);
  assert.match(script, /function readLatestResponsesForGuest\(ss, targetLower\)/);
  assert.match(script, /previous_responses: previousResponses/);
});
