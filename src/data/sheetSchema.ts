/**
 * Single source of truth for the Google Spreadsheet structure.
 * Whenever fields are added, renamed, or removed in AI Studio, update this file
 * and click "Sync Sheet Structure" in the in-app Sheet Manager to apply changes
 * non-destructively to your Google Sheet.
 */

export interface SheetColumnDef {
  key: string;
  label: string;
  description: string;
  example: string;
}

export interface SheetTabSchema {
  id: 'guests' | 'responses';
  defaultTabName: string;
  purpose: string;
  columns: SheetColumnDef[];
}

export const SHEET_SCHEMA: Record<'guests' | 'responses', SheetTabSchema> = {
  guests: {
    id: 'guests',
    defaultTabName: 'Guests',
    purpose:
      'Master invitation list — each row holds one household/party and their unique personal code.',
    columns: [
      {
        key: 'guest_id',
        label: 'Guest ID / Code',
        description: 'Unique personal invitation password or URL code',
        example: 'HARGREAVES-01',
      },
      {
        key: 'household_name',
        label: 'Household Name',
        description: 'Greeting displayed on the invitation and RSVP header',
        example: 'The Hargreaves Household',
      },
      {
        key: 'adults',
        label: 'Adults',
        description: 'Comma-separated list of adult guests in this party',
        example: 'Eleanor Hargreaves, Oliver Hargreaves',
      },
      {
        key: 'children',
        label: 'Children',
        description:
          'Comma-separated list of child guests in this party (leave blank if none)',
        example: 'Baby Hargreaves',
      },
      {
        key: 'invite_type',
        label: 'Invite Type',
        description: 'Controls which schedule is shown (all_day or evening)',
        example: 'all_day',
      },
      {
        key: 'language',
        label: 'Language',
        description:
          'Auto-selected display language (en for English, yue / cantonese for Cantonese)',
        example: 'en',
      },
      {
        key: 'email',
        label: 'Email Address',
        description:
          'Optional pre-filled email address(es) for wedding updates — leave blank if unknown',
        example: 'eleanor@example.com',
      },
    ],
  },
  responses: {
    id: 'responses',
    defaultTabName: 'Responses',
    purpose:
      'Incoming RSVP submissions — kept separate from your master Guests tab so replies never overwrite your guest list.',
    columns: [
      {
        key: 'timestamp',
        label: 'Timestamp',
        description: 'ISO date/time when the RSVP was submitted',
        example: '2027-02-14T18:30:00Z',
      },
      {
        key: 'guest_id',
        label: 'Guest ID',
        description: 'Links each response back to the Guests tab',
        example: 'HARGREAVES-01',
      },
      {
        key: 'guest_name',
        label: 'Guest Name',
        description: 'Individual guest name from the party',
        example: 'Eleanor Hargreaves',
      },
      {
        key: 'guest_type',
        label: 'Guest Type',
        description: 'Whether this guest is an Adult or Child (for headcount tracking)',
        example: 'Adult',
      },
      {
        key: 'attending',
        label: 'Attending',
        description: 'Standardized attendance answer (Yes or No)',
        example: 'Yes',
      },
      {
        key: 'dietary_requirements',
        label: 'Dietary Requirements',
        description: 'Standardized dietary tags and custom allergies',
        example: 'Vegetarian, No pine nuts',
      },
      {
        key: 'staying_overnight',
        label: 'Staying Overnight',
        description:
          'Whether the party plans to stay overnight at Cantley House (Yes, No, or N/A)',
        example: 'Yes',
      },
      {
        key: 'notes',
        label: 'Additional Notes',
        description: 'Any additional notes or messages from the guest party',
        example: 'Arriving by train from London',
      },
      {
        key: 'update_emails',
        label: 'Update Emails',
        description:
          'Email address(es) to receive wedding updates (existing + any newly added)',
        example: 'eleanor@example.com, oliver@example.com',
      },
      {
        key: 'rooms_needed',
        label: 'Rooms Needed',
        description:
          'Number of rooms requested by the party at the £120 wedding guest rate (recorded once per party on the first attending guest so totals sum accurately)',
        example: '1',
      },
      {
        key: 'room_requests',
        label: 'Room Requests',
        description:
          'Optional room preferences recorded once per party on the first attending guest (e.g. quieter room away from music, extra beds)',
        example: 'Away from the music (quieter room), 1 additional bed',
      },
    ],
  },
};
