import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { GALLERY_CATEGORIES } from '../data/galleryCategories.ts';
import { buildGoldFramePaths } from './galleryFrameGeometry.ts';
import {
  buildTimelineYearAnchors,
  extractGalleryYear,
  formatGalleryDate,
  formatGalleryTimelineDate,
  getBentoTileLayout,
  getGalleryPhotoCaption,
  getGalleryPhotoObjectPosition,
  groupPhotosByCategory,
  hasDesktopGridHoles,
  isPortraitPhoto,
  parseGalleryManifest,
  parseGalleryPriority,
  pickMarqueePreviewPhotos,
  planGalleryBentoGrid,
  stepMomentumFrame,
} from './galleryManifest.ts';

test('parseGalleryManifest preserves exact array order, categories, optional captions, and safe fallbacks', () => {
  const raw = [
    {
      src: '/gallery/photo-03.webp',
      thumb: '/gallery/thumbs/photo-03.webp',
      date: '2023:03:14 12:33:39',
      alt: 'Third',
      category: 'adventures-and-laughter',
      caption: '  Lorem ipsum dolor sit amet.  ',
      captionYue: '  香港測試標題。  ',
    },
    {
      src: '/gallery/photo-01.webp',
      date: '2022:12:26 18:39:52',
      alt: 'First',
      category: 'celebrating-love',
      caption: '   ',
    },
    {
      src: '/gallery/photo-27.webp',
      thumb: 'https://evil.example/bad.webp',
      date: '9999:99:99 99:99:99',
      alt: '',
      category: 'unknown-category',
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
  assert.equal(parsed[0].category, 'adventures-and-laughter');
  assert.equal(parsed[1].category, 'celebrating-love');
  // Unknown category falls back deterministically by index
  assert.equal(parsed[2].category, GALLERY_CATEGORIES[2].id);
  assert.equal(parsed[0].caption, 'Lorem ipsum dolor sit amet.');
  assert.equal(parsed[0].captionYue, '香港測試標題。');
  assert.equal(getGalleryPhotoCaption(parsed[0], 'en'), 'Lorem ipsum dolor sit amet.');
  assert.equal(getGalleryPhotoCaption(parsed[0], 'yue'), '香港測試標題。');
  assert.equal(parsed[1].caption, null);
  assert.equal(parsed[1].captionYue, null);
  assert.equal(parsed[2].caption, null);
  assert.equal(parsed[0].alt, 'Third');
  assert.equal(parsed[2].alt, 'Gallery photo 3');
});

test('parseGalleryManifest skips malformed or unsafe external src entries', () => {
  const raw = [
    null,
    { src: 'https://evil.example/a.webp', alt: 'External' },
    { src: '//evil.example/b.webp', alt: 'Protocol-relative' },
    { src: 'javascript:alert(1)', alt: 'Script' },
    { src: '/gallery/photo-01.webp', alt: 'Safe', category: 'our-story' },
  ];

  const parsed = parseGalleryManifest(raw);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].src, '/gallery/photo-01.webp');
  assert.equal(parsed[0].category, 'our-story');
});

test('groupPhotosByCategory orders all 4 chapters consistently and pickMarqueePreviewPhotos interleaves them', () => {
  const items = parseGalleryManifest(
    GALLERY_CATEGORIES.flatMap((cat, cIdx) => [
      { src: `/gallery/c${cIdx}-1.webp`, category: cat.id },
      { src: `/gallery/c${cIdx}-2.webp`, category: cat.id },
    ])
  );

  const groups = groupPhotosByCategory(items);
  assert.equal(groups.length, 4);
  assert.deepEqual(
    groups.map((g) => g.category.id),
    [
      'familiar-faces',
      'our-story',
      'adventures-and-laughter',
      'celebrating-love',
    ]
  );
  groups.forEach((g) => assert.equal(g.photos.length, 2));

  const preview = pickMarqueePreviewPhotos(groups, 8);
  assert.equal(preview.length, 8);
  // First 4 entries in the marquee ribbon sample one photo from each chapter
  assert.deepEqual(
    preview.slice(0, 4).map((p) => p.category),
    GALLERY_CATEGORIES.map((c) => c.id)
  );
});

test('getBentoTileLayout packs 8-photo and 9-photo groups without trailing mobile or desktop holes', () => {
  // 8-photo group on desktop odd chapter: 1 hero (4 cells) + 1 wide (2 cells) + 6 standard (6 cells) = 12 cells (3 full 4-col rows)
  const odd8 = Array.from({ length: 8 }, (_, i) => getBentoTileLayout(i, 8, 0));
  const odd8Cells = odd8.reduce(
    (sum, t) => sum + (t.desktopVariant === 'hero' ? 4 : t.desktopVariant === 'wide' ? 2 : 1),
    0
  );
  assert.equal(odd8Cells, 12);
  // Mobile 2-col: first & last are full-width (2 each) + 6 middle (1 each) = 10 cells (5 full 2-col rows)
  const odd8MobileCells = odd8.reduce((sum, t) => sum + (t.mobileFullWidth ? 2 : 1), 0);
  assert.equal(odd8MobileCells % 2, 0);

  // 8-photo group on desktop even chapter: same 12 cells with alternate hero position
  const even8 = Array.from({ length: 8 }, (_, i) => getBentoTileLayout(i, 8, 1));
  const even8Cells = even8.reduce(
    (sum, t) => sum + (t.desktopVariant === 'hero' ? 4 : t.desktopVariant === 'wide' ? 2 : 1),
    0
  );
  assert.equal(even8Cells, 12);
  assert.equal(even8[1].desktopVariant, 'hero');

  // 9-photo group on desktop odd chapter: 1 hero (4 cells) + 8 standard (8 cells) = 12 cells (3 full 4-col rows)
  const odd9 = Array.from({ length: 9 }, (_, i) => getBentoTileLayout(i, 9, 0));
  const odd9Cells = odd9.reduce(
    (sum, t) => sum + (t.desktopVariant === 'hero' ? 4 : t.desktopVariant === 'wide' ? 2 : 1),
    0
  );
  assert.equal(odd9Cells, 12);
  // Mobile 2-col: first full-width (2) + 8 standard (8) = 10 cells (5 full 2-col rows)
  const odd9MobileCells = odd9.reduce((sum, t) => sum + (t.mobileFullWidth ? 2 : 1), 0);
  assert.equal(odd9MobileCells % 2, 0);
});

test('parseGalleryPriority normalizes string, boolean, numeric, and featured aliases cleanly', () => {
  assert.equal(parseGalleryPriority('high'), 'high');
  assert.equal(parseGalleryPriority('HERO'), 'high');
  assert.equal(parseGalleryPriority('large'), 'high');
  assert.equal(parseGalleryPriority(true), 'high');
  assert.equal(parseGalleryPriority(1), 'high');
  assert.equal(parseGalleryPriority(undefined, true), 'high');

  assert.equal(parseGalleryPriority('medium'), 'medium');
  assert.equal(parseGalleryPriority('wide'), 'medium');
  assert.equal(parseGalleryPriority(2), 'medium');

  assert.equal(parseGalleryPriority('normal'), 'normal');
  assert.equal(parseGalleryPriority(false), 'normal');
  assert.equal(parseGalleryPriority(0), 'normal');
  assert.equal(parseGalleryPriority(undefined), 'normal');
});

test('buildGoldFramePaths produces valid concave-notched double gold frame paths across tile sizes', () => {
  const sizes: Array<[number, number, 'hero' | 'wide' | 'tall' | 'standard']> = [
    [536, 490, 'hero'],
    [536, 236, 'wide'],
    [260, 490, 'tall'],
    [260, 236, 'standard'],
    [168, 168, 'standard'],
  ];

  for (const [w, h, variant] of sizes) {
    const geo = buildGoldFramePaths(w, h, variant);
    assert.ok(geo.outerPath.startsWith('M ') && geo.outerPath.endsWith('Z'));
    assert.ok(geo.innerPath.startsWith('M ') && geo.innerPath.endsWith('Z'));
    assert.equal(geo.outerPath.includes('NaN'), false);
    assert.equal(geo.innerPath.includes('NaN'), false);
    assert.ok(geo.innerClipPath.startsWith("path('M "));
  }
});

test('planGalleryBentoGrid assigns portrait photos to tall 1x2 tiles instead of wide strips and resolves safe focus', () => {
  const portraitChapter = parseGalleryManifest([
    { src: '/gallery/a.webp', category: 'celebrating-love', priority: 'high', width: 1500, height: 2000 },
    { src: '/gallery/b.webp', category: 'celebrating-love', priority: 'normal', width: 1500, height: 2000 },
    { src: '/gallery/c.webp', category: 'celebrating-love', priority: 'normal', width: 1500, height: 2000 },
    { src: '/gallery/d.webp', category: 'celebrating-love', priority: 'normal', width: 1600, height: 1200, focus: '50% 65%' },
    { src: '/gallery/e.webp', category: 'celebrating-love', priority: 'normal', width: 1600, height: 1200, focus: 'javascript:alert(1)' },
    { src: '/gallery/f.webp', category: 'celebrating-love', priority: 'normal', width: 1500, height: 2000 },
    { src: '/gallery/g.webp', category: 'celebrating-love', priority: 'normal', width: 1368, height: 4080 },
  ]);

  assert.equal(isPortraitPhoto(portraitChapter[0]), true);
  assert.equal(isPortraitPhoto(portraitChapter[3]), false);
  assert.equal(getGalleryPhotoObjectPosition(portraitChapter[3]), '50% 65%');
  assert.equal(getGalleryPhotoObjectPosition(portraitChapter[4]), '50% 48%');

  const planned = planGalleryBentoGrid(portraitChapter, 1);
  assert.equal(
    hasDesktopGridHoles(planned.map((t) => t.layout.desktopVariant)),
    false
  );
  assert.equal(
    planned.some((t) => isPortraitPhoto(t.photo) && t.layout.desktopVariant === 'wide'),
    false
  );
  assert.ok(
    planned.some((t) => isPortraitPhoto(t.photo) && t.layout.desktopVariant === 'tall')
  );
});

test('planGalleryBentoGrid honours manifest priorities without desktop or mobile grid holes', () => {
  const makePhotos = (priorities: Array<'high' | 'medium' | 'normal'>) =>
    parseGalleryManifest(
      priorities.map((priority, i) => ({
        src: `/gallery/p-${i + 1}.webp`,
        category: 'celebrating-love',
        priority,
      }))
    );

  // 1. No explicit priorities -> falls back to default editorial layout
  const defaultPlanned = planGalleryBentoGrid(
    makePhotos(['normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal']),
    1
  );
  assert.equal(defaultPlanned[0].layout.desktopVariant, 'wide');
  assert.equal(defaultPlanned[1].layout.desktopVariant, 'hero');
  assert.equal(
    hasDesktopGridHoles(defaultPlanned.map((t) => t.layout.desktopVariant)),
    false
  );

  // 2. Explicit high + medium in 8-photo gallery -> exact match with zero normal promotions
  const targeted8 = planGalleryBentoGrid(
    makePhotos(['normal', 'normal', 'high', 'normal', 'medium', 'normal', 'normal', 'normal']),
    0
  );
  const highTile = targeted8.find((t) => t.photo.src === '/gallery/p-3.webp');
  const medTile = targeted8.find((t) => t.photo.src === '/gallery/p-5.webp');
  assert.equal(highTile?.layout.desktopVariant, 'hero');
  assert.equal(highTile?.layout.mobileFullWidth, true);
  assert.equal(medTile?.layout.desktopVariant, 'wide');
  assert.equal(medTile?.layout.mobileFullWidth, true);
  assert.equal(
    targeted8.filter((t) => t.photo.priority === 'normal' && t.layout.desktopVariant !== 'standard').length,
    0
  );
  assert.equal(
    hasDesktopGridHoles(targeted8.map((t) => t.layout.desktopVariant)),
    false
  );
  const targeted8MobileSingleCols = targeted8.filter((t) => !t.layout.mobileFullWidth).length;
  assert.equal(targeted8MobileSingleCols % 2, 0);

  // 3. Stranded last-item high priority in 8-photo gallery -> automatically avoids a 2x2 bottom hole
  const trailingHero = planGalleryBentoGrid(
    makePhotos(['normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'high']),
    0
  );
  const lastHeroTile = trailingHero.find((t) => t.photo.src === '/gallery/p-8.webp');
  assert.equal(lastHeroTile?.layout.desktopVariant, 'hero');
  assert.equal(lastHeroTile?.layout.mobileFullWidth, true);
  assert.equal(
    hasDesktopGridHoles(trailingHero.map((t) => t.layout.desktopVariant)),
    false
  );

  // 4. Multiple high-priority photos (3 high in 8 photos) -> all 3 get hero, zero holes
  const multiHigh = planGalleryBentoGrid(
    makePhotos(['high', 'normal', 'normal', 'high', 'normal', 'normal', 'normal', 'high']),
    2
  );
  assert.equal(
    multiHigh.filter((t) => t.photo.priority === 'high' && t.layout.desktopVariant === 'hero').length,
    3
  );
  assert.equal(
    hasDesktopGridHoles(multiHigh.map((t) => t.layout.desktopVariant)),
    false
  );
  assert.equal(multiHigh.filter((t) => !t.layout.mobileFullWidth).length % 2, 0);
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

  const stopped = stepMomentumFrame(0.005, 16.667, 0);
  assert.equal(stopped.isSettled, true);
  assert.equal(stopped.deltaPx, 0);
  assert.equal(stopped.nextVelocity, 0);
});

test('public/gallery/manifest.json has valid entries, existing WebP assets, and hole-free chapter grids', () => {
  const manifestPath = path.resolve(
    process.cwd(),
    'public/gallery/manifest.json'
  );
  const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.ok(Array.isArray(raw) && raw.length > 0, 'Manifest must be a non-empty array');

  const items = parseGalleryManifest(raw);
  assert.equal(
    items.length,
    raw.length,
    'Every manifest entry should parse without being dropped'
  );

  const groups = groupPhotosByCategory(items);
  assert.equal(groups.length, GALLERY_CATEGORIES.length);

  for (let groupIndex = 0; groupIndex < groups.length; groupIndex += 1) {
    const group = groups[groupIndex];
    assert.ok(
      group.photos.length >= 1,
      `Expected at least 1 photo in ${group.category.id}`
    );

    const planned = planGalleryBentoGrid(group.photos, groupIndex);
    assert.equal(
      hasDesktopGridHoles(planned.map((t) => t.layout.desktopVariant)),
      false,
      `Expected zero desktop grid holes in ${group.category.id}`
    );
    assert.equal(
      planned.filter((t) => !t.layout.mobileFullWidth).length % 2,
      0,
      `Expected zero mobile orphan half-rows in ${group.category.id}`
    );
    assert.equal(
      planned.some(
        (t) => isPortraitPhoto(t.photo) && t.layout.desktopVariant === 'wide'
      ),
      false,
      `Expected zero portrait photos forced into wide slots in ${group.category.id}`
    );
  }

  const seenSrcs = new Set<string>();
  const seenThumbs = new Set<string>();
  for (let i = 0; i < items.length; i += 1) {
    assert.equal(seenSrcs.has(items[i].src), false, `Duplicate src ${items[i].src}`);
    seenSrcs.add(items[i].src);
    assert.equal(seenThumbs.has(items[i].thumb), false, `Duplicate thumb ${items[i].thumb}`);
    seenThumbs.add(items[i].thumb);
    if (items[i].caption !== null) {
      assert.ok(
        items[i].captionYue !== null,
        `Expected Cantonese captionYue for captioned photo ${items[i].src}`
      );
    }

    const fullPath = path.resolve(process.cwd(), 'public', items[i].src.slice(1));
    const thumbPath = path.resolve(process.cwd(), 'public', items[i].thumb.slice(1));
    assert.equal(fs.existsSync(fullPath), true, `Missing full image ${fullPath}`);
    assert.equal(fs.existsSync(thumbPath), true, `Missing thumb image ${thumbPath}`);

    for (const filePath of [fullPath, thumbPath]) {
      const header = fs.readFileSync(filePath).subarray(0, 12);
      assert.equal(
        header.subarray(0, 4).toString('ascii'),
        'RIFF',
        `Expected RIFF WebP header in ${filePath}`
      );
      assert.equal(
        header.subarray(8, 12).toString('ascii'),
        'WEBP',
        `Expected WEBP header in ${filePath}`
      );
    }
  }
});
