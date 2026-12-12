import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CHARACTER_SCENES,
  evaluateCharacterRevealState,
  getCharacterSceneAlt,
  getCharacterSceneById,
  getNextSquiggleFrame,
  resolveRsvpReactionState,
  RSVP_REACTION_SCENE,
} from './characterScenes';

test('CHARACTER_SCENES lists all 8 active scenes in strict ascending order (1–3, 5–9)', () => {
  assert.equal(CHARACTER_SCENES.length, 8);
  assert.deepEqual(
    CHARACTER_SCENES.map((s) => s.id),
    [1, 2, 3, 5, 6, 7, 8, 9]
  );
  assert.equal(getCharacterSceneById(6).id, 6);
});

test('all 38 character webp files referenced by CHARACTER_SCENES and RSVP_REACTION_SCENE exist with no unused files in public/characters', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  const expectedFiles = new Set<string>();

  for (const scene of CHARACTER_SCENES) {
    const paths = [
      scene.before.frame1,
      scene.before.frame2,
      scene.after.frame1,
      scene.after.frame2,
    ];
    for (const rel of paths) {
      assert.ok(
        rel.startsWith('/characters/'),
        `Expected /characters/ path, got ${rel}`
      );
      const cleanRel = rel.split('?')[0];
      const diskPath = path.join(publicDir, cleanRel.replace(/^\//, ''));
      assert.ok(
        fs.existsSync(diskPath),
        `Missing character image on disk: ${diskPath}`
      );
      expectedFiles.add(path.basename(diskPath));
    }
  }

  for (const variant of Object.values(RSVP_REACTION_SCENE.states)) {
    for (const rel of [variant.frame1, variant.frame2]) {
      assert.ok(
        rel.startsWith('/characters/'),
        `Expected /characters/ path, got ${rel}`
      );
      const cleanRel = rel.split('?')[0];
      const diskPath = path.join(publicDir, cleanRel.replace(/^\//, ''));
      assert.ok(
        fs.existsSync(diskPath),
        `Missing RSVP reaction image on disk: ${diskPath}`
      );
      expectedFiles.add(path.basename(diskPath));
    }
  }

  const actualFiles = fs
    .readdirSync(path.join(publicDir, 'characters'))
    .filter((f) => f.endsWith('.webp'))
    .sort();

  assert.equal(expectedFiles.size, 38);
  assert.deepEqual(actualFiles, Array.from(expectedFiles).sort());
});

test('getNextSquiggleFrame alternates cleanly between frame 1 and frame 2', () => {
  assert.equal(getNextSquiggleFrame(1), 2);
  assert.equal(getNextSquiggleFrame(2), 1);
});

test('evaluateCharacterRevealState uses before in bottom half and after in top half', () => {
  const base = {
    rectHeight: 200,
    viewportHeight: 900,
    scrollY: 1000,
    maxScrollY: 5000,
  };

  // Center at 600px (bottom half of 900px viewport) -> before
  assert.equal(
    evaluateCharacterRevealState({
      ...base,
      rectTop: 500,
      currentPhase: 'before',
    }),
    'before'
  );

  // Center at 450px (exact midpoint entering top half) -> after
  assert.equal(
    evaluateCharacterRevealState({
      ...base,
      rectTop: 350,
      currentPhase: 'before',
    }),
    'after'
  );

  // Center at 200px (well inside top half) -> after
  assert.equal(
    evaluateCharacterRevealState({
      ...base,
      rectTop: 100,
      currentPhase: 'before',
    }),
    'after'
  );

  // Tiny jitter 8px below midpoint while 'after' -> stays 'after' due to hysteresis
  assert.equal(
    evaluateCharacterRevealState({
      ...base,
      rectTop: 358,
      currentPhase: 'after',
    }),
    'after'
  );

  // Scrolled clearly back into bottom half (center at 500px) -> reverts to 'before'
  assert.equal(
    evaluateCharacterRevealState({
      ...base,
      rectTop: 400,
      currentPhase: 'after',
    }),
    'before'
  );
});

test('evaluateCharacterRevealState reveals closing scene near footer when user scrolls to bottom', () => {
  // Closing scene sits 200px from document bottom; on a 900px screen at maxScroll its center is at 680px (>450px)
  assert.equal(
    evaluateCharacterRevealState({
      rectTop: 780,
      rectHeight: 200,
      viewportHeight: 900,
      scrollY: 4800,
      maxScrollY: 5000,
      currentPhase: 'before',
    }),
    'before'
  );

  // Once scrolled right to the bottom (remainingScroll = 10 <= 48), reveal 'after'
  assert.equal(
    evaluateCharacterRevealState({
      rectTop: 590,
      rectHeight: 200,
      viewportHeight: 900,
      scrollY: 4990,
      maxScrollY: 5000,
      currentPhase: 'before',
    }),
    'after'
  );

  // Scrolling back up away from bottom reverts cleanly to 'before'
  assert.equal(
    evaluateCharacterRevealState({
      rectTop: 720,
      rectHeight: 200,
      viewportHeight: 900,
      scrollY: 4860,
      maxScrollY: 5000,
      currentPhase: 'after',
    }),
    'before'
  );
});

test('getCharacterSceneAlt returns localized alt copy for both phases', () => {
  const scene = getCharacterSceneById(1);
  assert.match(getCharacterSceneAlt(scene, 'before', 'en'), /puddle/i);
  assert.match(getCharacterSceneAlt(scene, 'after', 'en'), /piggyback/i);
  assert.ok(getCharacterSceneAlt(scene, 'after', 'yue').includes('Thomas'));
});

test('resolveRsvpReactionState selects attending, not_attending, or waiting accurately', () => {
  // Waiting before submission (null / undefined / empty) or incomplete without Yes
  assert.equal(resolveRsvpReactionState(null), 'waiting');
  assert.equal(resolveRsvpReactionState(undefined), 'waiting');
  assert.equal(resolveRsvpReactionState([]), 'waiting');
  assert.equal(
    resolveRsvpReactionState([{ attending: '' }, { attending: '' }]),
    'waiting'
  );
  assert.equal(
    resolveRsvpReactionState([{ attending: 'No' }, { attending: '' }]),
    'waiting'
  );

  // Attending if any submitted guest is attending
  assert.equal(
    resolveRsvpReactionState([{ attending: 'Yes' }, { attending: '' }]),
    'attending'
  );
  assert.equal(
    resolveRsvpReactionState([{ attending: 'No' }, { attending: 'Yes' }]),
    'attending'
  );
  assert.equal(
    resolveRsvpReactionState([{ attending: 'Yes' }, { attending: 'Yes' }]),
    'attending'
  );

  // Not attending only when all submitted guests decline
  assert.equal(
    resolveRsvpReactionState([{ attending: 'No' }]),
    'not_attending'
  );
  assert.equal(
    resolveRsvpReactionState([{ attending: 'No' }, { attending: 'No' }]),
    'not_attending'
  );

  // Attending fills the larger reserved container while waiting/not_attending stay proportioned inside it
  assert.equal(RSVP_REACTION_SCENE.variantSizeClass.attending, 'w-full');
  assert.notEqual(
    RSVP_REACTION_SCENE.variantSizeClass.waiting,
    RSVP_REACTION_SCENE.variantSizeClass.attending
  );
  assert.equal(
    RSVP_REACTION_SCENE.variantSizeClass.waiting,
    RSVP_REACTION_SCENE.variantSizeClass.not_attending
  );
});
