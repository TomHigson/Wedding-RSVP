import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  buildTimelineYearAnchors,
  extractGalleryYear,
  formatGalleryDate,
  formatGalleryTimelineDate,
  parseGalleryManifest,
  stepMomentumFrame,
} from './galleryManifest.ts';

test('parseGalleryManifest preserves exact array order, thumbs, and fallback', () => {
  const raw = [
    {
      src: '/gallery/photo-03.webp',
      thumb: '/gallery/thumbs/photo-03.webp',
      date: '2023:03:14 12:33:39',
      alt: 'Third',
    },
    { src: '/gallery/photo-01.webp', date: '2022:12:26 18:39:52', alt: 'First' },
    {
      src: '/gallery/photo-27.webp',
      thumb: 'https://evil.example/bad.webp',
      date: '9999:99:99 99:99:99',
      alt: '',
    },
  ];

  const parsed = parseGalleryManifest(raw);
  assert.equal(parsed.length, 3);
  assert.deepEqual(
    parsed.map((item) => item.src),
    ['/gallery/photo-03.webp', '/gallery/photo-01.webp', '/gallery/photo-27.webp']
  );
  assert.equal(parsed[0].thumb, '/gallery/thumbs/photo-03.webp');
  assert.equal(parsed[1].thumb, '/gallery/photo-01.webp');
  assert.equal(parsed[2].thumb, '/gallery/photo-27.webp');
  assert.equal(parsed[0].alt, 'Third');
  assert.equal(parsed[2].alt, 'Gallery photo 3');
});

test('parseGalleryManifest skips malformed or unsafe external src entries', () => {
  const raw = [
    null,
    { src: 'https://evil.example/a.webp', alt: 'External' },
    { src: '//evil.example/b.webp', alt: 'Protocol-relative' },
    { src: 'javascript:alert(1)', alt: 'Script' },
    { src: '/gallery/photo-01.webp', alt: 'Safe' },
  ];

  const parsed = parseGalleryManifest(raw);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].src, '/gallery/photo-01.webp');
});

test('formatGalleryDate and formatGalleryTimelineDate format valid EXIF dates and ignore sentinels', () => {
  assert.equal(
    formatGalleryDate('2022:12:26 18:39:52', 'en'),
    '26 December 2022'
  );
  assert.equal(
    formatGalleryDate('2022:12:26 18:39:52', 'yue'),
    '2022年12月26日'
  );
  assert.equal(
    formatGalleryTimelineDate('2022:07:01 00:00:00', 'en'),
    '1 Jul 2022'
  );
  assert.equal(
    formatGalleryTimelineDate('2022:07:01 00:00:00', 'yue'),
    '2022年7月1日'
  );
  assert.equal(formatGalleryDate('9999:99:99 99:99:99', 'en'), null);
  assert.equal(formatGalleryTimelineDate(null, 'en'), null);
  assert.equal(extractGalleryYear('2025:04:12 00:00:00'), 2025);
  assert.equal(extractGalleryYear('9999:99:99 99:99:99'), null);
});

test('buildTimelineYearAnchors extracts unique years in order with first indices', () => {
  const items = parseGalleryManifest([
    { src: '/gallery/a.webp', date: '2022:07:01 00:00:00' },
    { src: '/gallery/b.webp', date: '2022:10:02 00:00:00' },
    { src: '/gallery/c.webp', date: '2023:03:12 00:00:00' },
    { src: '/gallery/d.webp', date: '2025:01:01 00:00:00' },
  ]);

  assert.deepEqual(buildTimelineYearAnchors(items), [
    { year: 2022, firstIndex: 0 },
    { year: 2023, firstIndex: 2 },
    { year: 2025, firstIndex: 3 },
  ]);
});

test('stepMomentumFrame decelerates smoothly toward default cruise speed or zero', () => {
  const cruise = 0.032;
  const forwardStep = stepMomentumFrame(2.0, 16.667, cruise);
  assert.equal(forwardStep.isSettled, false);
  assert.ok(forwardStep.deltaPx > 30 && forwardStep.deltaPx < 35);
  assert.ok(forwardStep.nextVelocity > cruise && forwardStep.nextVelocity < 2.0);

  const backwardStep = stepMomentumFrame(-1.5, 16.667, cruise);
  assert.equal(backwardStep.isSettled, false);
  assert.ok(backwardStep.deltaPx < 0);
  assert.ok(backwardStep.nextVelocity > -1.5 && backwardStep.nextVelocity < cruise);

  // Iterating frames converges cleanly onto cruise speed without stopping at zero
  let v = 2.0;
  let settled = false;
  for (let i = 0; i < 200; i += 1) {
    const res = stepMomentumFrame(v, 16.667, cruise);
    v = res.nextVelocity;
    if (res.isSettled) {
      settled = true;
      break;
    }
  }
  assert.equal(settled, true);
  assert.equal(v, cruise);

  // When paused (targetVelocity = 0), settles cleanly to 0
  const stopped = stepMomentumFrame(0.005, 16.667, 0);
  assert.equal(stopped.isSettled, true);
  assert.equal(stopped.deltaPx, 0);
  assert.equal(stopped.nextVelocity, 0);
});

test('public/gallery/manifest.json has 49 valid entries in chronological date order with existing files', () => {
  const manifestPath = path.resolve(
    process.cwd(),
    'public/gallery/manifest.json'
  );
  const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const items = parseGalleryManifest(raw);

  assert.equal(items.length, 49);
  assert.equal(items[0].src, '/gallery/photo-35.webp');
  assert.equal(items[0].date, '2022:07:01 00:00:00');
  assert.equal(items[48].src, '/gallery/photo-26.webp');
  assert.equal(items[48].date, '2026:09:08 21:47:27');

  const anchors = buildTimelineYearAnchors(items);
  assert.deepEqual(
    anchors.map((a) => a.year),
    [2022, 2023, 2024, 2025, 2026]
  );

  const seenSrcs = new Set<string>();
  for (let i = 0; i < items.length; i += 1) {
    assert.equal(seenSrcs.has(items[i].src), false, `Duplicate src ${items[i].src}`);
    seenSrcs.add(items[i].src);
    assert.notEqual(
      formatGalleryDate(items[i].date, 'en'),
      null,
      `Expected valid date at index ${i}: ${items[i].date}`
    );

    if (i > 0) {
      assert.equal(
        (items[i - 1].date ?? '').localeCompare(items[i].date ?? '') <= 0,
        true,
        `Expected chronological order at index ${i}: ${items[i - 1].date} <= ${items[i].date}`
      );
    }

    const fullPath = path.resolve(process.cwd(), 'public', items[i].src.slice(1));
    const thumbPath = path.resolve(process.cwd(), 'public', items[i].thumb.slice(1));
    assert.equal(fs.existsSync(fullPath), true, `Missing full image ${fullPath}`);
    assert.equal(fs.existsSync(thumbPath), true, `Missing thumb image ${thumbPath}`);
  }
});
