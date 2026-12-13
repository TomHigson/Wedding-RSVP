import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getWatercolourFlourishMeta,
  WATERCOLOUR_FLOURISH_LIST,
  WATERCOLOUR_FLOURISHES,
} from './watercolourFlourishes';

test('all watercolour flourish WebP assets exist on disk with no orphaned files', () => {
  const flourishesDir = path.resolve(process.cwd(), 'src/assets/flourishes');
  assert.ok(fs.existsSync(flourishesDir), 'Missing src/assets/flourishes directory');

  const expectedFiles = new Set<string>();
  for (const meta of WATERCOLOUR_FLOURISH_LIST) {
    const filePath = path.join(flourishesDir, meta.filename);
    assert.ok(fs.existsSync(filePath), `Missing flourish asset: ${filePath}`);
    const stat = fs.statSync(filePath);
    assert.ok(stat.size > 1000, `Flourish asset appears empty: ${filePath}`);
    assert.ok(meta.width > 0 && meta.height > 0);
    assert.equal(getWatercolourFlourishMeta(meta.id), WATERCOLOUR_FLOURISHES[meta.id]);
    expectedFiles.add(meta.filename);
  }

  const actualFiles = fs
    .readdirSync(flourishesDir)
    .filter((f) => f.endsWith('.webp'))
    .sort();

  assert.equal(expectedFiles.size, 7);
  assert.deepEqual(actualFiles, Array.from(expectedFiles).sort());
});
