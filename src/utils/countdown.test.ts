import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  WEDDING_COUNTDOWN_TARGET_ISO,
  calculateCountdown,
  padTwoDigits,
} from './countdown.ts';

describe('WEDDING_COUNTDOWN_TARGET_ISO', () => {
  it('resolves to 12:00 BST (11:00 UTC) on 14th August 2027', () => {
    const targetMs = Date.parse(WEDDING_COUNTDOWN_TARGET_ISO);
    const expectedUtcMs = Date.UTC(2027, 7, 14, 11, 0, 0); // August is month index 7
    assert.equal(targetMs, expectedUtcMs);
  });
});

describe('calculateCountdown', () => {
  const targetMs = Date.parse(WEDDING_COUNTDOWN_TARGET_ISO);

  it('splits remaining time into exact days, hours, minutes, and seconds', () => {
    const offsetMs =
      (120 * 24 * 3600 + 5 * 3600 + 42 * 60 + 19) * 1000 + 850;
    const result = calculateCountdown(targetMs, targetMs - offsetMs);

    assert.deepEqual(result, {
      days: 120,
      hours: 5,
      minutes: 42,
      seconds: 19,
      isComplete: false,
    });
  });

  it('handles 1 second remaining cleanly', () => {
    const result = calculateCountdown(targetMs, targetMs - 1000);
    assert.deepEqual(result, {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 1,
      isComplete: false,
    });
  });

  it('clamps to zeros and sets isComplete at the exact target time', () => {
    const result = calculateCountdown(targetMs, targetMs);
    assert.deepEqual(result, {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isComplete: true,
    });
  });

  it('clamps to zeros when current time is past the target', () => {
    const result = calculateCountdown(targetMs, targetMs + 999_999);
    assert.deepEqual(result, {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isComplete: true,
    });
  });
});

describe('padTwoDigits', () => {
  it('pads single-digit values with a leading zero and keeps two-digit values intact', () => {
    assert.equal(padTwoDigits(0), '00');
    assert.equal(padTwoDigits(7), '07');
    assert.equal(padTwoDigits(23), '23');
    assert.equal(padTwoDigits(59), '59');
  });
});
