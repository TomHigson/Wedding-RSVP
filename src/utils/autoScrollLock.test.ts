import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAutoScrollLock,
  shouldReleaseOnScrollPosition,
} from './autoScrollLock';

test('createAutoScrollLock notifies subscribers cleanly on lock/unlock transitions', () => {
  const controller = createAutoScrollLock();
  const events: boolean[] = [];

  assert.equal(controller.isLocked(), false);

  const unsubscribe = controller.subscribe((locked) => {
    events.push(locked);
  });

  // Redundant unlock does not fire listeners
  controller.unlock();
  assert.deepEqual(events, []);

  // Lock fires once; redundant lock does not re-fire
  controller.lock();
  controller.lock();
  assert.equal(controller.isLocked(), true);
  assert.deepEqual(events, [true]);

  // Unlock fires once
  controller.unlock();
  assert.equal(controller.isLocked(), false);
  assert.deepEqual(events, [true, false]);

  // Unsubscribed listener stops receiving updates
  unsubscribe();
  controller.lock();
  assert.equal(controller.isLocked(), true);
  assert.deepEqual(events, [true, false]);
});

test('shouldReleaseOnScrollPosition stays locked during upward scroll and releases on downward human scroll', () => {
  // Upward progress toward top never releases
  assert.equal(shouldReleaseOnScrollPosition(1200, 1500), false);
  assert.equal(shouldReleaseOnScrollPosition(0, 0), false);
  // Sub-threshold jitter (<= 4px) does not release
  assert.equal(shouldReleaseOnScrollPosition(4, 0), false);
  assert.equal(shouldReleaseOnScrollPosition(504, 500), false);
  // Genuine downward scroll releases immediately
  assert.equal(shouldReleaseOnScrollPosition(5, 0), true);
  assert.equal(shouldReleaseOnScrollPosition(510, 500), true);
});
