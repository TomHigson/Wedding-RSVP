export type GlitterVariant =
  | 'wide'
  | 'mobile'
  | 'rings'
  | 'portraits'
  | 'rsvp-attending'
  | 'gold-swatch'
  | 'cta-sweep';
export type GlitterTier = 'large' | 'medium' | 'fine';
export type GlitterShape = 'hex' | 'shard' | 'dot';

export interface GlitterParticle {
  /** Normalized horizontal coordinate in [0, 1] */
  x: number;
  /** Normalized vertical coordinate in [0, 1] */
  y: number;
  /** Base radius in CSS pixels at canonical canvas width */
  radius: number;
  tier: GlitterTier;
  shape: GlitterShape;
  /** In-plane rotation in radians */
  rotation: number;
  /** Perspective foreshortening ratio [0.76, 1.0] for tilted flat craft glitter flakes */
  tiltScaleY: number;
  /** Individual micro-tilt angle phase in [0, 2π) determining when this flake catches the light */
  tiltPhase: number;
  /** Rate at which scrolling shifts this flake's specular angle */
  tiltRate: number;
  /** Specular lobe sharpness exponent (higher = much briefer on/off white flash) */
  glintSharpness: number;
  /** Natural metallic gold tint variance in [0, 1] (antique bronze-gold to sunlit marigold-gold) */
  baseTone: number;
  /** Base opacity of the painted particle in binder */
  baseAlpha: number;
}

export interface ParticleGlintState {
  /** Broad metallic reflection intensity [0, 1] (0 = angled away/burnished bronze, 1 = facing light) */
  sheen: number;
  /** Sharp specular highlight peak [0, 1] for brief mirror-white glint */
  glint: number;
  /** Primary metallic face fill color */
  fillRgb: [number, number, number];
  /** Opposite facet / highlight edge RGB for 3D tilted foil sheen */
  highlightRgb: [number, number, number];
  /** Fine rim color simulating metallic flake edge thickness */
  rimRgb: [number, number, number];
  /** Effective opacity in [0, 1] */
  alpha: number;
}

interface ClusterAnchor {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  weight: number;
}

interface VariantLayoutSpec {
  seed: number;
  clusters: readonly ClusterAnchor[];
  tierCounts: Record<GlitterTier, number>;
  radii: Record<GlitterTier, readonly [number, number]>;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  fallback: (rand: () => number) => { x: number; y: number };
  /** Optional multiplier on angular scroll tilt rate (>1 makes sparkles glimmer more vividly) */
  tiltRateBoost?: number;
  /** Optional chance of longer-lived glints (defaults to 0.18) */
  longLivedChance?: number;
  /** Optional sharpness override [min, max] for brief and long-lived glints */
  briefSharpness?: readonly [number, number];
  longSharpness?: readonly [number, number];
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleGaussian(rand: () => number): number {
  const u1 = Math.max(1e-6, rand());
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(
  c1: readonly [number, number, number],
  c2: readonly [number, number, number],
  t: number
): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  return [
    Math.round(lerp(c1[0], c2[0], clamped)),
    Math.round(lerp(c1[1], c2[1], clamped)),
    Math.round(lerp(c1[2], c2[2], clamped)),
  ];
}

function insideEllipse(
  x: number,
  y: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): boolean {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  return dx * dx + dy * dy < 1;
}

// Horizontal ribbon clusters flanking "Thomas & Tiffany" while staying well clear of the
// golden uppercase lines above ("Together with their families") and below ("Invite you...")
const WIDE_CLUSTERS: readonly ClusterAnchor[] = [
  // Far-left festive wing beside "Thomas"
  { cx: 0.09, cy: 0.48, rx: 0.055, ry: 0.24, weight: 1.35 },
  // Left upper & lower shoulders
  { cx: 0.17, cy: 0.27, rx: 0.065, ry: 0.11, weight: 0.95 },
  { cx: 0.18, cy: 0.74, rx: 0.07, ry: 0.11, weight: 1.15 },
  // Far-right celebratory sparkle wing beside "Tiffany"
  { cx: 0.91, cy: 0.48, rx: 0.055, ry: 0.24, weight: 1.4 },
  // Right upper & lower shoulders
  { cx: 0.83, cy: 0.26, rx: 0.065, ry: 0.11, weight: 1.1 },
  { cx: 0.82, cy: 0.74, rx: 0.07, ry: 0.11, weight: 1.0 },
  // Subtle inner edge wisps tucked close to the title band (never reaching the top/bottom golden text)
  { cx: 0.36, cy: 0.25, rx: 0.09, ry: 0.06, weight: 0.42 },
  { cx: 0.64, cy: 0.76, rx: 0.09, ry: 0.06, weight: 0.42 },
];

// Compact horizontal clusters flanking the stacked mobile title without touching top/bottom golden text
const MOBILE_CLUSTERS: readonly ClusterAnchor[] = [
  // Left flank beside "Thomas &" and "Tiffany"
  { cx: 0.12, cy: 0.46, rx: 0.07, ry: 0.24, weight: 1.3 },
  { cx: 0.2, cy: 0.75, rx: 0.08, ry: 0.11, weight: 1.0 },
  // Right flank
  { cx: 0.88, cy: 0.46, rx: 0.07, ry: 0.24, weight: 1.35 },
  { cx: 0.8, cy: 0.26, rx: 0.08, ry: 0.11, weight: 1.05 },
  { cx: 0.78, cy: 0.75, rx: 0.08, ry: 0.11, weight: 0.95 },
  // Delicate corner accents tucked safely inside the title height
  { cx: 0.22, cy: 0.25, rx: 0.08, ry: 0.1, weight: 0.85 },
];

// Organic halo hugging the rings-splat watercolour flourish around the ceremony rings icon
const RINGS_CLUSTERS: readonly ClusterAnchor[] = [
  { cx: 0.35, cy: 0.2, rx: 0.12, ry: 0.08, weight: 1.2 },
  { cx: 0.71, cy: 0.26, rx: 0.11, ry: 0.09, weight: 1.05 },
  { cx: 0.81, cy: 0.56, rx: 0.08, ry: 0.13, weight: 1.15 },
  { cx: 0.64, cy: 0.8, rx: 0.12, ry: 0.08, weight: 1.05 },
  { cx: 0.24, cy: 0.76, rx: 0.11, ry: 0.1, weight: 1.1 },
  { cx: 0.18, cy: 0.46, rx: 0.08, ry: 0.13, weight: 1.15 },
];

// Twin oval framing halo sparkling on the gallery-splodge blooms around Thomas & Tiffany's portraits
const PORTRAITS_CLUSTERS: readonly ClusterAnchor[] = [
  // Outer-left sunlit bloom beside Thomas
  { cx: 0.09, cy: 0.44, rx: 0.055, ry: 0.2, weight: 1.35 },
  { cx: 0.15, cy: 0.17, rx: 0.08, ry: 0.08, weight: 1.05 },
  { cx: 0.14, cy: 0.75, rx: 0.065, ry: 0.09, weight: 1.0 },
  // Outer-right sunlit bloom beside Tiffany
  { cx: 0.91, cy: 0.44, rx: 0.055, ry: 0.2, weight: 1.35 },
  { cx: 0.85, cy: 0.17, rx: 0.08, ry: 0.08, weight: 1.05 },
  { cx: 0.86, cy: 0.75, rx: 0.065, ry: 0.09, weight: 1.0 },
  // Upper crowns peeking cleanly above the twin ovals
  { cx: 0.32, cy: 0.09, rx: 0.1, ry: 0.045, weight: 0.75 },
  { cx: 0.68, cy: 0.09, rx: 0.1, ry: 0.045, weight: 0.75 },
  // Center cleft bridging the two medallions around the gold ampersand
  { cx: 0.5, cy: 0.2, rx: 0.065, ry: 0.09, weight: 1.15 },
  { cx: 0.5, cy: 0.76, rx: 0.065, ry: 0.085, weight: 1.0 },
];

// Celebratory floral & paint-splatter burst framing the jumping couple in the RSVP attending reaction
const RSVP_ATTENDING_CLUSTERS: readonly ClusterAnchor[] = [
  // Upper floral crown above Thomas & Tiffany
  { cx: 0.47, cy: 0.13, rx: 0.16, ry: 0.065, weight: 1.15 },
  // Upper-left daisies & marigolds
  { cx: 0.23, cy: 0.24, rx: 0.085, ry: 0.11, weight: 1.2 },
  // Left flower cascade
  { cx: 0.16, cy: 0.56, rx: 0.075, ry: 0.16, weight: 1.25 },
  // Lower-left rose cluster
  { cx: 0.23, cy: 0.8, rx: 0.08, ry: 0.085, weight: 0.95 },
  // Upper-right coral blooms & paint splatters
  { cx: 0.79, cy: 0.23, rx: 0.105, ry: 0.11, weight: 1.35 },
  // Right lilac & blossom burst
  { cx: 0.82, cy: 0.57, rx: 0.085, ry: 0.15, weight: 1.25 },
  // Lower-right flower accents
  { cx: 0.74, cy: 0.82, rx: 0.075, ry: 0.08, weight: 0.9 },
];

// Dense, saturated metallic glitter clusters filling the dress-code gold watercolour puddle
const GOLD_SWATCH_CLUSTERS: readonly ClusterAnchor[] = [
  // Rich center puddle core
  { cx: 0.5, cy: 0.51, rx: 0.14, ry: 0.14, weight: 2.0 },
  // Upper-left warm gold wash
  { cx: 0.42, cy: 0.37, rx: 0.11, ry: 0.1, weight: 1.15 },
  // Right sunlit crest
  { cx: 0.62, cy: 0.46, rx: 0.11, ry: 0.11, weight: 1.2 },
  // Lower-left deep pigment pool
  { cx: 0.38, cy: 0.62, rx: 0.11, ry: 0.1, weight: 1.2 },
  // Lower-right soft gold bloom
  { cx: 0.58, cy: 0.63, rx: 0.11, ry: 0.1, weight: 1.1 },
];

// Subtle, restrained glitter clusters hugging the feathered ends & edges of cta-sweep button flourishes
const CTA_SWEEP_CLUSTERS: readonly ClusterAnchor[] = [
  // Feathered left brushstroke tail
  { cx: 0.14, cy: 0.48, rx: 0.07, ry: 0.17, weight: 1.45 },
  { cx: 0.25, cy: 0.27, rx: 0.075, ry: 0.075, weight: 0.85 },
  { cx: 0.27, cy: 0.72, rx: 0.075, ry: 0.085, weight: 0.8 },
  // Right brushstroke bloom & droplets
  { cx: 0.85, cy: 0.5, rx: 0.075, ry: 0.18, weight: 1.5 },
  { cx: 0.72, cy: 0.26, rx: 0.08, ry: 0.08, weight: 0.85 },
  { cx: 0.72, cy: 0.75, rx: 0.085, ry: 0.085, weight: 0.85 },
  // Gentle top & bottom brushstroke crests peeking past the button
  { cx: 0.5, cy: 0.18, rx: 0.13, ry: 0.05, weight: 0.6 },
  { cx: 0.48, cy: 0.82, rx: 0.13, ry: 0.05, weight: 0.6 },
];

const VARIANT_SPECS: Record<GlitterVariant, VariantLayoutSpec> = {
  wide: {
    seed: 0x20270814,
    clusters: WIDE_CLUSTERS,
    tierCounts: { large: 24, medium: 44, fine: 128 },
    radii: {
      large: [2.8, 4.5],
      medium: [1.45, 2.45],
      fine: [0.55, 1.2],
    },
    bounds: { minX: 0.03, maxX: 0.97, minY: 0.07, maxY: 0.93 },
    fallback: (rand) => ({
      x: rand() < 0.5 ? 0.1 : 0.9,
      y: lerp(0.28, 0.72, rand()),
    }),
  },
  mobile: {
    seed: 0x14082027,
    clusters: MOBILE_CLUSTERS,
    tierCounts: { large: 14, medium: 26, fine: 74 },
    radii: {
      large: [2.0, 3.2],
      medium: [1.1, 1.85],
      fine: [0.45, 0.95],
    },
    bounds: { minX: 0.03, maxX: 0.97, minY: 0.07, maxY: 0.93 },
    fallback: (rand) => ({
      x: rand() < 0.5 ? 0.1 : 0.9,
      y: lerp(0.28, 0.72, rand()),
    }),
  },
  rings: {
    seed: 0x31952027,
    clusters: RINGS_CLUSTERS,
    tierCounts: { large: 11, medium: 22, fine: 58 },
    radii: {
      large: [1.9, 3.0],
      medium: [1.05, 1.75],
      fine: [0.45, 0.9],
    },
    bounds: { minX: 0.07, maxX: 0.93, minY: 0.06, maxY: 0.94 },
    fallback: (rand) => {
      const angle = rand() * Math.PI * 2;
      const dist = lerp(0.32, 0.42, rand());
      return {
        x: 0.5 + Math.cos(angle) * dist,
        y: 0.5 + Math.sin(angle) * dist,
      };
    },
  },
  portraits: {
    seed: 0x70972027,
    clusters: PORTRAITS_CLUSTERS,
    tierCounts: { large: 26, medium: 48, fine: 136 },
    radii: {
      large: [2.8, 4.4],
      medium: [1.45, 2.4],
      fine: [0.55, 1.15],
    },
    bounds: { minX: 0.03, maxX: 0.97, minY: 0.04, maxY: 0.9 },
    fallback: (rand) => ({
      x: rand() < 0.5 ? lerp(0.05, 0.11, rand()) : lerp(0.89, 0.95, rand()),
      y: lerp(0.24, 0.68, rand()),
    }),
  },
  'rsvp-attending': {
    seed: 0x10102027,
    clusters: RSVP_ATTENDING_CLUSTERS,
    tierCounts: { large: 22, medium: 42, fine: 122 },
    radii: {
      large: [2.6, 4.1],
      medium: [1.35, 2.25],
      fine: [0.55, 1.1],
    },
    bounds: { minX: 0.05, maxX: 0.95, minY: 0.05, maxY: 0.92 },
    fallback: (rand) => ({
      x: rand() < 0.5 ? lerp(0.11, 0.22, rand()) : lerp(0.78, 0.89, rand()),
      y: lerp(0.22, 0.72, rand()),
    }),
  },
  'gold-swatch': {
    seed: 0x901d2027,
    clusters: GOLD_SWATCH_CLUSTERS,
    tierCounts: { large: 14, medium: 28, fine: 72 },
    radii: {
      large: [1.85, 2.9],
      medium: [1.05, 1.75],
      fine: [0.45, 0.9],
    },
    bounds: { minX: 0.12, maxX: 0.88, minY: 0.12, maxY: 0.88 },
    fallback: (rand) => {
      const angle = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * 0.26;
      return {
        x: 0.5 + Math.cos(angle) * dist,
        y: 0.51 + Math.sin(angle) * dist,
      };
    },
    // Extra lively specular catch rate so the gold swatch genuinely glimmers as you scroll
    tiltRateBoost: 1.38,
    longLivedChance: 0.28,
    briefSharpness: [36, 76],
    longSharpness: [7, 13],
  },
  'cta-sweep': {
    seed: 0xc7a52027,
    clusters: CTA_SWEEP_CLUSTERS,
    tierCounts: { large: 8, medium: 18, fine: 54 },
    radii: {
      large: [1.75, 2.7],
      medium: [0.95, 1.6],
      fine: [0.42, 0.82],
    },
    bounds: { minX: 0.05, maxX: 0.95, minY: 0.11, maxY: 0.89 },
    fallback: (rand) => ({
      x: rand() < 0.5 ? lerp(0.1, 0.19, rand()) : lerp(0.81, 0.9, rand()),
      y: lerp(0.32, 0.68, rand()),
    }),
    // Delicate, subtle sparkle rate so buttons feel refined rather than competing with focal art
    tiltRateBoost: 0.82,
    longLivedChance: 0.12,
  },
};

function pickCluster(
  clusters: readonly ClusterAnchor[],
  rand: () => number
): ClusterAnchor {
  const total = clusters.reduce((sum, c) => sum + c.weight, 0);
  let target = rand() * total;
  for (const cluster of clusters) {
    target -= cluster.weight;
    if (target <= 0) return cluster;
  }
  return clusters[clusters.length - 1];
}

/**
 * Returns how deeply inside the central title lettering corridor (x, y) lies:
 * 1.0 right behind "Thomas & Tiffany", smoothly tapering to 0 outside.
 */
function textCorridorPenalty(
  x: number,
  y: number,
  variant: 'wide' | 'mobile'
): number {
  const rx = variant === 'wide' ? 0.36 : 0.31;
  const ry = variant === 'wide' ? 0.27 : 0.3;
  const dx = (x - 0.5) / rx;
  const dy = (y - 0.5) / ry;
  const d2 = dx * dx + dy * dy;
  return Math.exp(-d2 * 1.65);
}

/**
 * Returns true if (x, y) enters the top or bottom band reserved for the
 * golden uppercase caption lines above and below "Thomas & Tiffany".
 */
function overlapsTopOrBottomGoldenText(
  x: number,
  y: number,
  variant: 'wide' | 'mobile'
): boolean {
  if (variant === 'wide') {
    // Keep the entire horizontal span of the top & bottom golden text clear
    if (x >= 0.16 && x <= 0.84 && (y < 0.17 || y > 0.83)) {
      return true;
    }
    return false;
  }
  // On mobile, keep top and bottom margins cleanly clear of both golden text lines
  if (x >= 0.14 && x <= 0.86 && (y < 0.12 || y > 0.88)) {
    return true;
  }
  return false;
}

/**
 * Checks whether a candidate (x, y) point should be rejected for a given variant
 * so focal artwork, faces, rings, or golden captions remain completely unobstructed.
 */
function isExcludedForVariant(
  x: number,
  y: number,
  tier: GlitterTier,
  variant: GlitterVariant,
  rand: () => number
): boolean {
  if (variant === 'wide' || variant === 'mobile') {
    if (overlapsTopOrBottomGoldenText(x, y, variant)) return true;
    const penalty = textCorridorPenalty(x, y, variant);
    if (tier === 'large' && penalty > 0.3) return true;
    if (tier === 'medium' && penalty > 0.48) return true;
    if (tier === 'fine' && penalty > 0.68 && rand() < 0.78) return true;
    return false;
  }

  if (variant === 'rings') {
    const distFromCenter = Math.hypot(x - 0.5, y - 0.5);
    // Keep particles inside the organic circular splatter footprint (allow slight trail toward bottom-left droplets)
    const isDropletCorner = x < 0.34 && y > 0.66;
    if (distFromCenter > (isDropletCorner ? 0.5 : 0.46)) return true;
    // Keep the interlocked rings & rosebud center crisp and unobstructed
    if (insideEllipse(x, y, 0.5, 0.5, 0.25, 0.22)) {
      return tier !== 'fine' || insideEllipse(x, y, 0.5, 0.5, 0.21, 0.18);
    }
    return false;
  }

  if (variant === 'portraits') {
    // Avoid placing wasted particles deep inside the opaque Thomas & Tiffany oval medallions
    if (insideEllipse(x, y, 0.285, 0.48, 0.155, 0.36)) return true;
    if (insideEllipse(x, y, 0.715, 0.48, 0.155, 0.36)) return true;
    // Keep bottom portrait caption zones ("Thomas" and "Tiffany") clear
    if (y > 0.86 && ((x >= 0.16 && x <= 0.42) || (x >= 0.58 && x <= 0.84))) {
      return true;
    }
    return false;
  }

  if (variant === 'gold-swatch') {
    // Keep glitter organically contained inside the masked gold watercolour puddle
    const distFromBlob = Math.hypot(x - 0.5, y - 0.51);
    const maxRadius = tier === 'fine' ? 0.37 : tier === 'medium' ? 0.33 : 0.29;
    return distFromBlob > maxRadius;
  }

  if (variant === 'cta-sweep') {
    // Avoid wasting flakes hidden behind the central solid crimson CTA button
    if (x >= 0.24 && x <= 0.76 && y >= 0.3 && y <= 0.7) return true;
    // Trim transparent outer corners of the cta-sweep brushstroke silhouette
    if (x < 0.14 && (y < 0.28 || y > 0.72)) return true;
    if (x > 0.88 && y < 0.24) return true;
    return false;
  }

  // 'rsvp-attending': keep Thomas and Tiffany's faces & outfits clear while sparkling across the surrounding flowers
  if (insideEllipse(x, y, 0.395, 0.52, 0.125, 0.32)) return true;
  if (insideEllipse(x, y, 0.605, 0.58, 0.115, 0.33)) return true;
  return false;
}

/**
 * Generates a deterministic field of painted gold craft glitter particles
 * (chunky hexagonal flakes, medium metallic shards, and fine glitter dust)
 * shaped specifically for each wedding illustration or typography variant.
 */
export function generateGlitterParticles(
  variant: GlitterVariant
): GlitterParticle[] {
  const spec = VARIANT_SPECS[variant];
  const rand = createMulberry32(spec.seed);
  const particles: GlitterParticle[] = [];

  const samplePosition = (tier: GlitterTier): { x: number; y: number } => {
    for (let attempt = 0; attempt < 36; attempt++) {
      const cluster = pickCluster(spec.clusters, rand);
      const spread = tier === 'fine' ? 1.12 : tier === 'medium' ? 0.94 : 0.8;
      const x = cluster.cx + sampleGaussian(rand) * cluster.rx * spread;
      const y = cluster.cy + sampleGaussian(rand) * cluster.ry * spread;

      if (
        x < spec.bounds.minX ||
        x > spec.bounds.maxX ||
        y < spec.bounds.minY ||
        y > spec.bounds.maxY
      ) {
        continue;
      }

      if (isExcludedForVariant(x, y, tier, variant, rand)) continue;

      return { x, y };
    }

    return spec.fallback(rand);
  };

  const tiers: readonly GlitterTier[] = ['fine', 'medium', 'large'];
  for (const tier of tiers) {
    const count = spec.tierCounts[tier];
    const [minR, maxR] = spec.radii[tier];
    for (let i = 0; i < count; i++) {
      const { x, y } = samplePosition(tier);
      const radius = lerp(minR, maxR, rand());

      const shape: GlitterShape =
        tier === 'large'
          ? 'hex'
          : tier === 'medium'
          ? rand() < 0.68
            ? 'hex'
            : 'shard'
          : rand() < 0.3
          ? 'shard'
          : 'dot';

      const basePhase =
        ((i / Math.max(1, count)) * Math.PI * 2 + rand() * 0.9) % (Math.PI * 2);

      // ~18% of particles (more for gold-swatch) have broader, longer-lived glints; majority flash on and off very briefly
      // Scaled inversely with (angularSpeed)^2 so fade-in/out duration stays identical while glinting more often
      const isLongLived = rand() < (spec.longLivedChance ?? 0.18);
      const [longMin, longMax] = spec.longSharpness ?? [10, 18];
      const [briefMin, briefMax] = spec.briefSharpness ?? [58, 116];
      const glintSharpness = isLongLived
        ? lerp(longMin, longMax, rand())
        : lerp(briefMin, briefMax, rand());
      const rateBoost = spec.tiltRateBoost ?? 1;

      particles.push({
        x,
        y,
        radius,
        tier,
        shape,
        rotation: rand() * Math.PI * 2,
        tiltScaleY:
          tier === 'fine' ? lerp(0.86, 1.0, rand()) : lerp(0.76, 1.0, rand()),
        tiltPhase: basePhase,
        tiltRate:
          (tier === 'large'
            ? lerp(0.72, 1.12, rand())
            : tier === 'medium'
            ? lerp(0.8, 1.22, rand())
            : lerp(0.86, 1.32, rand())) * rateBoost,
        glintSharpness,
        baseTone: rand(),
        baseAlpha:
          tier === 'large'
            ? lerp(0.82, 0.96, rand())
            : tier === 'medium'
            ? lerp(0.72, 0.92, rand())
            : lerp(0.54, 0.84, rand()),
      });
    }
  }

  return particles;
}

export const generateTitleGlitterParticles = generateGlitterParticles;

// Sunlit burnished-gold to pure mirror-white stops so resting flakes read light & warm while white glints still pop crisply
const DEEP_BRONZE_GOLD: readonly [number, number, number] = [148, 114, 48];
const WARM_ANTIQUE_GOLD: readonly [number, number, number] = [192, 152, 68];
const RICH_SATIN_GOLD: readonly [number, number, number] = [224, 184, 84];
const BRIGHT_MARIGOLD_GOLD: readonly [number, number, number] = [246, 218, 134];
const MIRROR_WHITE: readonly [number, number, number] = [255, 255, 253];
const CHAMPAGNE_RIM: readonly [number, number, number] = [236, 214, 162];

/**
 * Computes a single glitter particle's physical metallic colour and brief
 * mirror-white specular glint at a given scroll position (`scrollY` in pixels).
 */
export function computeParticleGlint(
  particle: GlitterParticle,
  scrollY: number
): ParticleGlintState {
  // Livelier angular progression (~135–240px per full cycle) so sparkles catch the eye more often site-wide
  const viewAngle = scrollY * 0.036;
  const alignment =
    0.5 + 0.5 * Math.cos(viewAngle * particle.tiltRate + particle.tiltPhase);

  // Broad metallic orientation shift (warm honey-gold -> luminous satin gold)
  const sheen = Math.pow(alignment, 2.8);
  // Crisp mirror-reflection spike controlled by each particle's sharpness (most are very brief on/off)
  const glint = Math.pow(alignment, particle.glintSharpness);
  // Clean snap into near-pure white right at the specular peak without a long lingering ramp
  const whiteFlash = Math.min(1, glint * 1.25);

  const shadowColor = lerpRgb(
    DEEP_BRONZE_GOLD,
    WARM_ANTIQUE_GOLD,
    particle.baseTone * 0.7
  );
  const midColor = lerpRgb(
    RICH_SATIN_GOLD,
    BRIGHT_MARIGOLD_GOLD,
    particle.baseTone * 0.65
  );

  // Flake face shifts from light honey-gold to sunlit gold, then flashes almost entirely crisp white
  const baseMetallic = lerpRgb(shadowColor, midColor, sheen);
  const fillRgb = lerpRgb(baseMetallic, MIRROR_WHITE, whiteFlash);

  // Subtle metallic tilt gradient across the flat face; converges to pure white during glint
  const highlightMetallic = lerpRgb(
    WARM_ANTIQUE_GOLD,
    BRIGHT_MARIGOLD_GOLD,
    Math.min(1, sheen * 1.1 + 0.16)
  );
  const highlightRgb = lerpRgb(
    highlightMetallic,
    MIRROR_WHITE,
    Math.min(1, whiteFlash * 1.1 + sheen * 0.14)
  );

  // Well-defined crisp edge rim: warm honey-gold when unlit, delicate champagne-gold when flashing white
  const rimRgb = lerpRgb(
    DEEP_BRONZE_GOLD,
    CHAMPAGNE_RIM,
    Math.min(1, sheen * 0.5 + whiteFlash * 0.72)
  );

  // Slightly airier opacity while resting, snapping to full 1.0 during the brief pure-white glint
  const alpha = Math.min(
    1,
    lerp(particle.baseAlpha * (0.72 + sheen * 0.18), 1, whiteFlash)
  );

  return {
    sheen,
    glint,
    fillRgb,
    highlightRgb,
    rimRgb,
    alpha,
  };
}
