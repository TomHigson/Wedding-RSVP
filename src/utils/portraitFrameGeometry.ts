export interface EllipsePoint {
  x: number;
  y: number;
  angleDeg: number;
}

export interface BotanicalLeafPlacement {
  x: number;
  y: number;
  angleDeg: number;
  scale: number;
  side: 'left' | 'right';
  /** Outward tilt relative to ellipse tangent */
  direction: 1 | -1;
}

/**
 * Computes evenly spaced points around an ellipse perimeter using arc-length
 * parameterization (so pearl beads never bunch near the top/bottom poles).
 */
export function generateEvenEllipsePoints(params: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  count: number;
  startAngleRad?: number;
}): EllipsePoint[] {
  const { cx, cy, rx, ry, count, startAngleRad = -Math.PI / 2 } = params;
  if (count <= 0 || rx <= 0 || ry <= 0) return [];

  const samples = Math.max(count * 32, 720);
  const cumulative: number[] = new Array(samples + 1).fill(0);
  let prevX = cx + rx * Math.cos(startAngleRad);
  let prevY = cy + ry * Math.sin(startAngleRad);

  for (let i = 1; i <= samples; i++) {
    const theta = startAngleRad + (i / samples) * Math.PI * 2;
    const x = cx + rx * Math.cos(theta);
    const y = cy + ry * Math.sin(theta);
    cumulative[i] = cumulative[i - 1] + Math.hypot(x - prevX, y - prevY);
    prevX = x;
    prevY = y;
  }

  const totalLength = cumulative[samples];
  const points: EllipsePoint[] = [];

  for (let k = 0; k < count; k++) {
    const targetLen = (k / count) * totalLength;
    let lo = 0;
    let hi = samples;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cumulative[mid] < targetLen) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    const idx = Math.max(1, lo);
    const segLen = cumulative[idx] - cumulative[idx - 1] || 1;
    const frac = (targetLen - cumulative[idx - 1]) / segLen;
    const theta =
      startAngleRad + ((idx - 1 + frac) / samples) * Math.PI * 2;

    const x = cx + rx * Math.cos(theta);
    const y = cy + ry * Math.sin(theta);
    // Tangent vector along ellipse
    const dx = -rx * Math.sin(theta);
    const dy = ry * Math.cos(theta);
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

    points.push({
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      angleDeg: Number(angleDeg.toFixed(2)),
    });
  }

  return points;
}

/**
 * Generates paired antique-gold botanical leaves hugging the left and right
 * garlands of the portrait gallery medallion frame, tapering organically from
 * the lush lower-side sprays toward the delicate upper crown.
 */
export function generateBotanicalGarlandLeaves(params: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}): BotanicalLeafPlacement[] {
  const { cx, cy, rx, ry } = params;
  const leaves: BotanicalLeafPlacement[] = [];

  // Angles measured in degrees from the bottom pole (+90°), sweeping upward on each flank
  // From lower garland (112°..198° on left, 68°..-18° on right)
  const stops = [
    { offsetDeg: 16, scale: 1.15, splay: 36, inner: true },
    { offsetDeg: 27, scale: 1.28, splay: -30, inner: false },
    { offsetDeg: 39, scale: 1.18, splay: 34, inner: true },
    { offsetDeg: 52, scale: 1.3, splay: -32, inner: false },
    { offsetDeg: 65, scale: 1.14, splay: 30, inner: true },
    { offsetDeg: 78, scale: 1.22, splay: -32, inner: false },
    { offsetDeg: 92, scale: 1.08, splay: 28, inner: true },
    { offsetDeg: 106, scale: 1.12, splay: -28, inner: false },
    { offsetDeg: 120, scale: 0.96, splay: 26, inner: true },
    { offsetDeg: 133, scale: 0.94, splay: -24, inner: false },
    { offsetDeg: 145, scale: 0.8, splay: 20, inner: true },
  ];

  for (const stop of stops) {
    // Right flank: starts at +90° (bottom) and sweeps counter-clockwise toward -90° (top)
    const rightRad = ((90 - stop.offsetDeg) * Math.PI) / 180;
    const rxPos = cx + rx * Math.cos(rightRad);
    const ryPos = cy + ry * Math.sin(rightRad);
    // Upward tangent on right flank (decreasing angle)
    const rdx = rx * Math.sin(rightRad);
    const rdy = -ry * Math.cos(rightRad);
    const rightTangentDeg = (Math.atan2(rdy, rdx) * 180) / Math.PI;

    leaves.push({
      x: Number(rxPos.toFixed(2)),
      y: Number(ryPos.toFixed(2)),
      angleDeg: Number((rightTangentDeg + stop.splay).toFixed(2)),
      scale: stop.scale,
      side: 'right',
      direction: stop.inner ? -1 : 1,
    });

    // Left flank: exact horizontal mirror across cx
    const leftRad = ((90 + stop.offsetDeg) * Math.PI) / 180;
    const lxPos = cx + rx * Math.cos(leftRad);
    const lyPos = cy + ry * Math.sin(leftRad);
    // Upward tangent on left flank (increasing angle)
    const ldx = -rx * Math.sin(leftRad);
    const ldy = ry * Math.cos(leftRad);
    const leftTangentDeg = (Math.atan2(ldy, ldx) * 180) / Math.PI;

    leaves.push({
      x: Number(lxPos.toFixed(2)),
      y: Number(lyPos.toFixed(2)),
      angleDeg: Number((leftTangentDeg - stop.splay).toFixed(2)),
      scale: stop.scale,
      side: 'left',
      direction: stop.inner ? 1 : -1,
    });
  }

  return leaves;
}
