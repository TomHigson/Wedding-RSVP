import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeParticleGlint,
  generateGlitterParticles,
  generateTitleGlitterParticles,
} from './goldGlitter';

test('generateTitleGlitterParticles produces deterministic multi-scale painted gold flakes clear of top/bottom golden text', () => {
  const wideA = generateTitleGlitterParticles('wide');
  const wideB = generateTitleGlitterParticles('wide');
  assert.deepEqual(wideA, wideB);

  const largeWide = wideA.filter((p) => p.tier === 'large');
  const mediumWide = wideA.filter((p) => p.tier === 'medium');
  const fineWide = wideA.filter((p) => p.tier === 'fine');

  assert.ok(largeWide.length >= 20, 'expected generous chunky hexagonal flakes');
  assert.ok(mediumWide.length >= 35, 'expected medium flakes');
  assert.ok(fineWide.length >= 100, 'expected fine glitter dust');
  assert.ok(
    largeWide.every((p) => p.shape === 'hex'),
    'large flakes should be hexagonal sequins'
  );

  // Every desktop particle stays inside bounds AND avoids the top/bottom golden caption zones
  for (const p of wideA) {
    assert.ok(p.x >= 0.03 && p.x <= 0.97);
    assert.ok(p.y >= 0.07 && p.y <= 0.93);
    if (p.x >= 0.16 && p.x <= 0.84) {
      assert.ok(
        p.y >= 0.17 && p.y <= 0.83,
        `wide particle (${p.x}, ${p.y}) overlaps top/bottom golden text zone`
      );
    }
  }

  // Mobile layout has compact counts, smaller radii, and avoids top/bottom golden text zones
  const mobile = generateTitleGlitterParticles('mobile');
  assert.ok(mobile.length > 80 && mobile.length < wideA.length);
  for (const p of mobile) {
    if (p.x >= 0.14 && p.x <= 0.86) {
      assert.ok(
        p.y >= 0.12 && p.y <= 0.88,
        `mobile particle (${p.x}, ${p.y}) overlaps top/bottom golden text zone`
      );
    }
  }
  const maxLargeMobile = Math.max(
    ...mobile.filter((p) => p.tier === 'large').map((p) => p.radius)
  );
  const maxLargeWide = Math.max(...largeWide.map((p) => p.radius));
  assert.ok(maxLargeMobile < maxLargeWide);
});

test('generateGlitterParticles supports rings, portraits, and rsvp-attending variants with focal exclusion zones', () => {
  const rings = generateGlitterParticles('rings');
  assert.equal(rings.length, 91);
  for (const p of rings) {
    if (p.tier !== 'fine') {
      const dx = (p.x - 0.5) / 0.25;
      const dy = (p.y - 0.5) / 0.22;
      assert.ok(
        dx * dx + dy * dy >= 1,
        `rings flake (${p.x}, ${p.y}) intrudes on center rings icon`
      );
    }
  }

  const portraits = generateGlitterParticles('portraits');
  assert.equal(portraits.length, 210);
  for (const p of portraits) {
    const inLeftOval =
      ((p.x - 0.285) / 0.155) ** 2 + ((p.y - 0.48) / 0.36) ** 2 < 1;
    const inRightOval =
      ((p.x - 0.715) / 0.155) ** 2 + ((p.y - 0.48) / 0.36) ** 2 < 1;
    assert.ok(!inLeftOval && !inRightOval, 'portraits glitter should frame outside oval faces');
  }

  const attending = generateGlitterParticles('rsvp-attending');
  assert.equal(attending.length, 186);
  for (const p of attending) {
    const inThomas =
      ((p.x - 0.395) / 0.125) ** 2 + ((p.y - 0.52) / 0.32) ** 2 < 1;
    const inTiffany =
      ((p.x - 0.605) / 0.115) ** 2 + ((p.y - 0.58) / 0.33) ** 2 < 1;
    assert.ok(!inThomas && !inTiffany, 'rsvp-attending glitter should keep both characters clear');
  }

  const goldSwatch = generateGlitterParticles('gold-swatch');
  assert.equal(goldSwatch.length, 114);
  for (const p of goldSwatch) {
    const dist = Math.hypot(p.x - 0.5, p.y - 0.51);
    assert.ok(dist <= 0.371, `gold-swatch flake (${p.x}, ${p.y}) extends outside the watercolour blob`);
  }

  const ctaSweep = generateGlitterParticles('cta-sweep');
  assert.equal(ctaSweep.length, 80);
  for (const p of ctaSweep) {
    const hiddenUnderButton =
      p.x >= 0.24 && p.x <= 0.76 && p.y >= 0.3 && p.y <= 0.7;
    assert.ok(!hiddenUnderButton, `cta-sweep flake (${p.x}, ${p.y}) sits hidden under button core`);
  }
});

test('computeParticleGlint gives frequent crisp white flashes with preserved brief fade-in/out and a few longer-lived glints', () => {
  const particles = generateTitleGlitterParticles('wide');
  const briefParticles = particles.filter((p) => p.glintSharpness >= 55);
  const longLivedParticles = particles.filter((p) => p.glintSharpness <= 22);

  // Majority (~82%) should be brief on/off flashes; a minority can linger longer
  assert.ok(briefParticles.length > particles.length * 0.65);
  assert.ok(
    longLivedParticles.length >= 10 &&
      longLivedParticles.length < particles.length * 0.35
  );

  const briefFlake =
    briefParticles.find((p) => p.tier === 'large') ?? briefParticles[0];

  // Sample across a 480px scroll sweep at 1px increments to measure repeat rate and unclipped per-flash width
  const offsets = Array.from({ length: 481 }, (_, y) => y);
  const measureInteriorSpans = (particle: (typeof particles)[number]) => {
    const states = offsets.map((y) => computeParticleGlint(particle, y));
    const spans: number[] = [];
    let current = 0;
    let startedAt = -1;
    for (let i = 0; i < states.length; i++) {
      if (states[i].glint > 0.35) {
        if (current === 0) startedAt = i;
        current++;
      } else if (current > 0) {
        if (startedAt > 0) spans.push(current);
        current = 0;
      }
    }
    return { states, spans };
  };

  const briefSample = briefParticles.slice(0, 20).map(measureInteriorSpans);
  const longSample = longLivedParticles.slice(0, 12).map(measureInteriorSpans);

  const briefAllSpans = briefSample.flatMap((entry) => entry.spans);
  const longAllSpans = longSample.flatMap((entry) => entry.spans);
  const avgBriefSpan =
    briefAllSpans.reduce((a, b) => a + b, 0) / Math.max(1, briefAllSpans.length);
  const avgLongSpan =
    longAllSpans.reduce((a, b) => a + b, 0) / Math.max(1, longAllSpans.length);

  const briefStates = measureInteriorSpans(briefFlake).states;
  const briefPeak = briefStates.reduce((best, s) =>
    s.glint > best.glint ? s : best
  );

  // Brief flakes flash almost pure white, repeat frequently (~2+ times per 480px), and preserve brief fade-in/out
  assert.ok(briefPeak.glint > 0.85);
  assert.ok(
    briefPeak.fillRgb[0] >= 250 &&
      briefPeak.fillRgb[1] >= 248 &&
      briefPeak.fillRgb[2] >= 240
  );
  const avgBriefCountPer480 = briefAllSpans.length / briefSample.length;
  assert.ok(
    avgBriefCountPer480 >= 2,
    `expected brief flakes to glint more frequently (>=2 times per 480px), got ${avgBriefCountPer480.toFixed(2)}`
  );
  assert.ok(
    avgBriefSpan >= 5 && avgBriefSpan <= 18,
    `expected preserved brief fade-in/out per flash (5–18px), got ${avgBriefSpan.toFixed(1)}px`
  );
  assert.ok(
    avgLongSpan > avgBriefSpan * 1.8,
    `expected longer-lived flashes (${avgLongSpan.toFixed(1)}px) to clearly outlast brief flashes (${avgBriefSpan.toFixed(1)}px)`
  );

  for (const s of briefStates) {
    assert.ok(s.alpha >= 0 && s.alpha <= 1);
    for (const rgb of [s.fillRgb, s.highlightRgb, s.rimRgb]) {
      for (const ch of rgb) {
        assert.ok(ch >= 0 && ch <= 255);
      }
    }
  }
});
