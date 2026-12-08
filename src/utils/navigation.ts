/**
 * View routing and navigation metadata for the multi-view wedding invitation.
 * Syncs with URL hash (#welcome, #schedule, #travel, #story, #faq, #rsvp)
 * while preserving query parameters (?guest_id=, ?autostart=, ?lang=).
 */

export type ViewId =
  | 'welcome'
  | 'schedule'
  | 'travel'
  | 'story'
  | 'faq'
  | 'rsvp';

export const VIEW_ORDER: readonly ViewId[] = [
  'welcome',
  'schedule',
  'travel',
  'story',
  'faq',
  'rsvp',
] as const;

export const PRIMARY_NAV_VIEWS: readonly ViewId[] = [
  'welcome',
  'schedule',
  'travel',
  'story',
  'faq',
] as const;

const HASH_ALIASES: Record<string, ViewId> = {
  welcome: 'welcome',
  intro: 'welcome',
  home: 'welcome',
  top: 'welcome',
  schedule: 'schedule',
  day: 'schedule',
  'the-day': 'schedule',
  timetable: 'schedule',
  travel: 'travel',
  venue: 'travel',
  directions: 'travel',
  story: 'story',
  gallery: 'story',
  'our-story': 'story',
  faq: 'faq',
  qa: 'faq',
  details: 'faq',
  'dress-code': 'faq',
  gifts: 'faq',
  accommodation: 'faq',
  hotels: 'faq',
  rsvp: 'rsvp',
};

export function parseViewFromHash(hash: string): ViewId {
  const cleaned = hash.replace(/^#/, '').trim().toLowerCase();
  if (!cleaned) return 'welcome';
  return HASH_ALIASES[cleaned] ?? 'welcome';
}

export function getViewHash(view: ViewId): string {
  return `#${view}`;
}

export function getAdjacentViews(view: ViewId): {
  prev: ViewId | null;
  next: ViewId | null;
} {
  const index = VIEW_ORDER.indexOf(view);
  if (index === -1) {
    return { prev: null, next: 'schedule' };
  }
  return {
    prev: index > 0 ? VIEW_ORDER[index - 1] : null,
    next: index < VIEW_ORDER.length - 1 ? VIEW_ORDER[index + 1] : null,
  };
}
