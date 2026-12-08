export const WEDDING_COUNTDOWN_TARGET_ISO = '2027-08-14T12:00:00+01:00';

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isComplete: boolean;
}

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

/**
 * Computes the remaining whole days, hours, minutes, and seconds between
 * `nowMs` and `targetMs`. Clamps cleanly to zero once the target has passed.
 */
export function calculateCountdown(
  targetMs: number,
  nowMs: number = Date.now()
): CountdownParts {
  const diff = targetMs - nowMs;

  if (!Number.isFinite(diff) || diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isComplete: true,
    };
  }

  const days = Math.floor(diff / MS_PER_DAY);
  const hours = Math.floor((diff % MS_PER_DAY) / MS_PER_HOUR);
  const minutes = Math.floor((diff % MS_PER_HOUR) / MS_PER_MINUTE);
  const seconds = Math.floor((diff % MS_PER_MINUTE) / MS_PER_SECOND);

  return {
    days,
    hours,
    minutes,
    seconds,
    isComplete: false,
  };
}

/**
 * Formats a time unit (hours, minutes, seconds) as a zero-padded 2-digit string.
 */
export function padTwoDigits(value: number): string {
  const safe = Math.max(0, Math.floor(value));
  return String(safe).padStart(2, '0');
}
