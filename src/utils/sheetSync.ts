import { SHEET_SCHEMA, type SheetTabSchema } from '../data/sheetSchema';

export interface SpreadsheetTabSnapshot {
  sheetId: number;
  title: string;
  headers: string[];
}

export interface SpreadsheetSnapshot {
  spreadsheetId: string;
  title: string;
  tabs: SpreadsheetTabSnapshot[];
}

export interface TabSyncPlan {
  schemaId: 'guests' | 'responses';
  targetTabName: string;
  tabExists: boolean;
  existingHeaders: string[];
  missingColumns: string[];
  extraColumns: string[];
  needsUpdate: boolean;
}

export interface SheetSyncPlan {
  spreadsheetId: string;
  spreadsheetTitle: string;
  tabs: TabSyncPlan[];
  hasChanges: boolean;
}

/**
 * Extracts a Google Sheets spreadsheet ID from either a full docs.google.com URL
 * or a raw spreadsheet ID string.
 */
export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1];
  }

  // Raw spreadsheet IDs are typically 20+ alphanumeric/dash/underscore characters
  if (/^[a-zA-Z0-9-_]{15,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * Converts a 1-based column number (1 -> A, 26 -> Z, 27 -> AA) to A1 notation.
 */
export function columnIndexToA1(index: number): string {
  if (index < 1 || !Number.isInteger(index)) {
    throw new Error(`Invalid 1-based column index: ${index}`);
  }
  let n = index;
  let result = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

/**
 * Computes a non-destructive sync plan comparing the live spreadsheet tabs/headers
 * against the app's SHEET_SCHEMA. Existing columns and data rows are never deleted.
 */
export function computeSheetSchemaDiff(
  snapshot: SpreadsheetSnapshot,
  tabMapping?: Partial<Record<'guests' | 'responses', string>>
): SheetSyncPlan {
  const schemas: SheetTabSchema[] = [
    SHEET_SCHEMA.guests,
    SHEET_SCHEMA.responses,
  ];

  const tabPlans: TabSyncPlan[] = schemas.map((schema) => {
    const desiredName =
      tabMapping?.[schema.id]?.trim() || schema.defaultTabName;

    const matchedTab = snapshot.tabs.find(
      (t) => t.title.trim().toLowerCase() === desiredName.toLowerCase()
    );

    const existingHeaders = matchedTab
      ? matchedTab.headers.map((h) => h.trim()).filter((h) => h.length > 0)
      : [];

    const existingLower = new Set(existingHeaders.map((h) => h.toLowerCase()));
    const expectedKeys = schema.columns.map((c) => c.key);
    const expectedLower = new Set(expectedKeys.map((k) => k.toLowerCase()));

    const missingColumns = expectedKeys.filter(
      (key) => !existingLower.has(key.toLowerCase())
    );
    const extraColumns = existingHeaders.filter(
      (header) => !expectedLower.has(header.toLowerCase())
    );

    const tabExists = Boolean(matchedTab);
    return {
      schemaId: schema.id,
      targetTabName: matchedTab ? matchedTab.title : desiredName,
      tabExists,
      existingHeaders,
      missingColumns,
      extraColumns,
      needsUpdate: !tabExists || missingColumns.length > 0,
    };
  });

  return {
    spreadsheetId: snapshot.spreadsheetId,
    spreadsheetTitle: snapshot.title,
    tabs: tabPlans,
    hasChanges: tabPlans.some((p) => p.needsUpdate),
  };
}

function escapeSheetTitleForA1(title: string): string {
  return `'${title.replace(/'/g, "''")}'`;
}

/**
 * Reads a spreadsheet's metadata (title, tab names) and Row 1 headers for every tab.
 */
export async function inspectSpreadsheet(
  spreadsheetId: string,
  accessToken: string,
  fetchImpl: typeof fetch = fetch
): Promise<SpreadsheetSnapshot> {
  const metaUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}?fields=properties.title,sheets.properties(sheetId,title)`;

  const metaRes = await fetchImpl(metaUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!metaRes.ok) {
    const body = await metaRes.text().catch(() => '');
    throw new Error(
      metaRes.status === 404
        ? 'Spreadsheet not found. Double-check the URL or ID.'
        : metaRes.status === 403
        ? 'You do not have permission to access this spreadsheet with the signed-in Google account.'
        : `Google Sheets API error (${metaRes.status})${body ? `: ${body.slice(0, 140)}` : ''}`
    );
  }

  const meta = (await metaRes.json()) as {
    properties?: { title?: string };
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  };

  const sheetProps = (meta.sheets ?? [])
    .map((s) => s.properties)
    .filter((p): p is { sheetId: number; title: string } =>
      Boolean(p && typeof p.title === 'string')
    );

  const headerMap = new Map<string, string[]>();

  if (sheetProps.length > 0) {
    const rangeParams = sheetProps
      .map(
        (p) =>
          `ranges=${encodeURIComponent(`${escapeSheetTitleForA1(p.title)}!1:1`)}`
      )
      .join('&');

    const batchUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values:batchGet?${rangeParams}`;

    const valuesRes = await fetchImpl(batchUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (valuesRes.ok) {
      const batchData = (await valuesRes.json()) as {
        valueRanges?: Array<{ values?: string[][] }>;
      };
      (batchData.valueRanges ?? []).forEach((vr, idx) => {
        const prop = sheetProps[idx];
        if (!prop) return;
        const firstRow = vr.values?.[0] ?? [];
        headerMap.set(
          prop.title,
          firstRow.map((cell) => String(cell ?? '').trim())
        );
      });
    }
  }

  return {
    spreadsheetId,
    title: meta.properties?.title ?? 'Untitled Spreadsheet',
    tabs: sheetProps.map((p) => ({
      sheetId: p.sheetId ?? 0,
      title: p.title,
      headers: headerMap.get(p.title) ?? [],
    })),
  };
}

/**
 * Applies a non-destructive SheetSyncPlan:
 * 1. Creates any missing tabs (e.g. "Guests" or "Responses") via batchUpdate.
 * 2. Appends any missing column headers into Row 1 without touching existing data rows.
 */
export async function applySheetSchemaSync(
  plan: SheetSyncPlan,
  accessToken: string,
  fetchImpl: typeof fetch = fetch
): Promise<void> {
  const tabsToCreate = plan.tabs.filter((t) => !t.tabExists);

  if (tabsToCreate.length > 0) {
    const batchRes = await fetchImpl(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        plan.spreadsheetId
      )}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: tabsToCreate.map((tab) => ({
            addSheet: {
              properties: {
                title: tab.targetTabName,
                gridProperties: { frozenRowCount: 1 },
              },
            },
          })),
        }),
      }
    );

    if (!batchRes.ok) {
      const errText = await batchRes.text().catch(() => '');
      throw new Error(
        `Failed to create missing tab(s) (${batchRes.status})${errText ? `: ${errText.slice(0, 140)}` : ''}`
      );
    }
  }

  for (const tab of plan.tabs) {
    if (tab.missingColumns.length === 0) continue;

    const startColIndex = tab.existingHeaders.length + 1;
    const endColIndex = startColIndex + tab.missingColumns.length - 1;
    const range = `${escapeSheetTitleForA1(tab.targetTabName)}!${columnIndexToA1(
      startColIndex
    )}1:${columnIndexToA1(endColIndex)}1`;

    const updateRes = await fetchImpl(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        plan.spreadsheetId
      )}/values/${encodeURIComponent(range)}?valueInputOption=RAW`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range,
          majorDimension: 'ROWS',
          values: [tab.missingColumns],
        }),
      }
    );

    if (!updateRes.ok) {
      const errText = await updateRes.text().catch(() => '');
      throw new Error(
        `Failed to update headers on "${tab.targetTabName}" (${updateRes.status})${errText ? `: ${errText.slice(0, 140)}` : ''}`
      );
    }
  }
}

/**
 * Generates a single, header-driven Google Apps Script (Code.gs) that reads
 * and writes columns dynamically by Row 1 header name. Once deployed once,
 * future column changes synced from AI Studio work automatically without
 * editing Apps Script again.
 */
export function generateHeaderDrivenAppsScript(options?: {
  guestsTabName?: string;
  responsesTabName?: string;
}): string {
  const guestsTab = options?.guestsTabName?.trim() || SHEET_SCHEMA.guests.defaultTabName;
  const responsesTab =
    options?.responsesTabName?.trim() || SHEET_SCHEMA.responses.defaultTabName;

  return `/**
 * Header-Driven Wedding RSVP Web App (Google Apps Script)
 * Reads and writes columns dynamically using Row 1 headers, so adding or
 * removing columns in your Google Sheet works without editing this script.
 */

const GUESTS_TAB = ${JSON.stringify(guestsTab)};
const RESPONSES_TAB = ${JSON.stringify(responsesTab)};

function doGet(e) {
  const guestId = String((e && e.parameter && (e.parameter.guest_id || e.parameter.g)) || '').trim();
  if (!guestId) {
    return jsonResponse({ found: false });
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(GUESTS_TAB);
  if (!sheet) {
    return jsonResponse({ found: false, error: 'Missing tab: ' + GUESTS_TAB });
  }

  const values = sheet.getDataRange().getValues();
  if (values.length < 2) {
    return jsonResponse({ found: false });
  }

  const headers = values[0].map(function (h) { return String(h || '').trim(); });
  const idIndex = headers.findIndex(function (h) { return h.toLowerCase() === 'guest_id'; });
  if (idIndex === -1) {
    return jsonResponse({ found: false, error: 'Missing guest_id column in ' + GUESTS_TAB });
  }

  const targetLower = guestId.toLowerCase();
  for (var r = 1; r < values.length; r++) {
    const rowId = String(values[r][idIndex] || '').trim().toLowerCase();
    if (rowId === targetLower) {
      var guest = {};
      for (var c = 0; c < headers.length; c++) {
        if (headers[c]) {
          guest[headers[c]] = values[r][c] === null || values[r][c] === undefined ? '' : String(values[r][c]).trim();
        }
      }
      var previousResponses = readLatestResponsesForGuest(ss, targetLower);
      return jsonResponse({ found: true, guest: guest, previous_responses: previousResponses });
    }
  }

  return jsonResponse({ found: false });
}

function readLatestResponsesForGuest(ss, targetLower) {
  var sheet = ss.getSheetByName(RESPONSES_TAB);
  if (!sheet) return [];
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];

  var headers = values[0].map(function (h) { return String(h || '').trim(); });
  var idIdx = headers.findIndex(function (h) { return h.toLowerCase() === 'guest_id'; });
  var nameIdx = headers.findIndex(function (h) { return h.toLowerCase() === 'guest_name'; });
  if (idIdx === -1 || nameIdx === -1) return [];

  var latestByName = {};
  var order = [];
  for (var r = 1; r < values.length; r++) {
    var rowId = String(values[r][idIdx] || '').trim().toLowerCase();
    if (rowId !== targetLower) continue;
    var rowName = String(values[r][nameIdx] || '').trim();
    if (!rowName) continue;
    var nameKey = rowName.toLowerCase();
    if (!latestByName[nameKey]) {
      order.push(nameKey);
    }
    var record = {};
    for (var c = 0; c < headers.length; c++) {
      if (headers[c]) {
        record[headers[c]] = values[r][c] === null || values[r][c] === undefined ? '' : String(values[r][c]).trim();
      }
    }
    latestByName[nameKey] = record;
  }

  return order.map(function (k) { return latestByName[k]; });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const guestId = String(body.guest_id || '').trim();
    const responses = Array.isArray(body.responses) ? body.responses : [];

    if (!guestId || responses.length === 0) {
      return jsonResponse({ ok: false, error: 'Missing guest_id or responses.' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(RESPONSES_TAB);
    if (!sheet) {
      sheet = ss.insertSheet(RESPONSES_TAB);
    }

    // Read current Row 1 headers (or initialize if empty)
    var lastCol = sheet.getLastColumn();
    var headers = lastCol > 0
      ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h || '').trim(); })
      : [];

    var nowIso = new Date().toISOString();

    // Auto-append any new response fields as header columns so schema updates never drop data
    var desiredKeys = ['timestamp', 'guest_id'];
    responses.forEach(function (item) {
      Object.keys(item || {}).forEach(function (key) {
        if (desiredKeys.indexOf(key) === -1) desiredKeys.push(key);
      });
    });

    var headerLower = headers.map(function (h) { return h.toLowerCase(); });
    desiredKeys.forEach(function (key) {
      if (headerLower.indexOf(key.toLowerCase()) === -1) {
        headers.push(key);
        headerLower.push(key.toLowerCase());
      }
    });

    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

    // Append one row per guest in the party, mapped dynamically by header name
    responses.forEach(function (item) {
      var record = Object.assign({ timestamp: nowIso, guest_id: guestId }, item || {});
      var row = headers.map(function (header) {
        var matchedKey = Object.keys(record).find(function (k) {
          return k.toLowerCase() === header.toLowerCase();
        });
        return matchedKey ? record[matchedKey] : '';
      });
      sheet.appendRow(row);
    });

    return jsonResponse({ ok: true, saved: responses.length });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
`;
}
