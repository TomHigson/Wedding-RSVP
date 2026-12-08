import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getAdjacentViews,
  getViewHash,
  parseViewFromHash,
  PRIMARY_NAV_VIEWS,
  VIEW_ORDER,
} from './navigation.ts';

test('VIEW_ORDER contains all 6 views in intended sequence', () => {
  assert.deepEqual(VIEW_ORDER, [
    'welcome',
    'schedule',
    'travel',
    'story',
    'faq',
    'rsvp',
  ]);
  assert.deepEqual(PRIMARY_NAV_VIEWS, [
    'welcome',
    'schedule',
    'travel',
    'story',
    'faq',
  ]);
});

test('parseViewFromHash resolves canonical hashes and friendly aliases', () => {
  assert.equal(parseViewFromHash(''), 'welcome');
  assert.equal(parseViewFromHash('#welcome'), 'welcome');
  assert.equal(parseViewFromHash('#intro'), 'welcome');
  assert.equal(parseViewFromHash('#schedule'), 'schedule');
  assert.equal(parseViewFromHash('#the-day'), 'schedule');
  assert.equal(parseViewFromHash('#travel'), 'travel');
  assert.equal(parseViewFromHash('#story'), 'story');
  assert.equal(parseViewFromHash('#gallery'), 'story');
  assert.equal(parseViewFromHash('#faq'), 'faq');
  assert.equal(parseViewFromHash('#hotels'), 'faq');
  assert.equal(parseViewFromHash('#rsvp'), 'rsvp');
  assert.equal(parseViewFromHash('#unknown-hash'), 'welcome');
});

test('getViewHash formats view identifiers cleanly', () => {
  assert.equal(getViewHash('faq'), '#faq');
  assert.equal(getViewHash('rsvp'), '#rsvp');
});

test('getAdjacentViews returns accurate previous and next views across boundaries', () => {
  assert.deepEqual(getAdjacentViews('welcome'), {
    prev: null,
    next: 'schedule',
  });
  assert.deepEqual(getAdjacentViews('travel'), {
    prev: 'schedule',
    next: 'story',
  });
  assert.deepEqual(getAdjacentViews('faq'), {
    prev: 'story',
    next: 'rsvp',
  });
  assert.deepEqual(getAdjacentViews('rsvp'), {
    prev: 'faq',
    next: null,
  });
});
