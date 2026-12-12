import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateBotanicalGarlandLeaves,
  generateEvenEllipsePoints,
} from './portraitFrameGeometry';

test('generateEvenEllipsePoints produces uniformly spaced points around an oval perimeter', () => {
  const pts = generateEvenEllipsePoints({
    cx: 160,
    cy: 195,
    rx: 108,
    ry: 138,
    count: 64,
  });

  assert.equal(pts.length, 64);

  // Measure chord lengths between consecutive points; arc-length spacing keeps them tightly uniform
  const distances: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % pts.length];
    distances.push(Math.hypot(next.x - curr.x, next.y - curr.y));
  }

  const minDist = Math.min(...distances);
  const maxDist = Math.max(...distances);
  assert.ok(
    maxDist / minDist < 1.06,
    `Expected near-uniform pearl spacing, got ratio ${(maxDist / minDist).toFixed(3)}`
  );
});

test('generateBotanicalGarlandLeaves produces symmetric left and right golden leaves', () => {
  const cx = 160;
  const cy = 195;
  const leaves = generateBotanicalGarlandLeaves({
    cx,
    cy,
    rx: 122,
    ry: 152,
  });

  const left = leaves.filter((l) => l.side === 'left');
  const right = leaves.filter((l) => l.side === 'right');

  assert.equal(left.length, right.length);
  assert.ok(left.length >= 10);

  for (let i = 0; i < left.length; i++) {
    assert.ok(
      Math.abs(left[i].x + right[i].x - 2 * cx) < 0.1,
      'Left and right leaves should mirror horizontally around cx'
    );
    assert.ok(
      Math.abs(left[i].y - right[i].y) < 0.1,
      'Left and right leaves should sit at matching vertical coordinates'
    );
  }
});
