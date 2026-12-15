import { useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  computeParticleGlint,
  generateGlitterParticles,
  type GlitterParticle,
  type GlitterVariant,
} from '../utils/goldGlitter';

interface GoldGlitterOverlayProps {
  variant: GlitterVariant;
  active?: boolean;
  className?: string;
  testId?: string;
}

const CANONICAL_SIZE: Record<GlitterVariant, { width: number; height: number }> =
  {
    wide: { width: 620, height: 132 },
    mobile: { width: 256, height: 124 },
    rings: { width: 156, height: 150 },
    portraits: { width: 680, height: 380 },
    'rsvp-attending': { width: 540, height: 308 },
  };

const ASPECT_CLASS: Record<GlitterVariant, string> = {
  wide: 'aspect-[620/132]',
  mobile: 'aspect-[256/124]',
  rings: 'aspect-[156/150]',
  portraits: 'aspect-[680/380]',
  'rsvp-attending': 'aspect-[300/171]',
};

function drawHexPath(
  ctx: CanvasRenderingContext2D,
  radius: number
): void {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
}

function drawShardPath(
  ctx: CanvasRenderingContext2D,
  radius: number
): void {
  ctx.beginPath();
  ctx.moveTo(0, -radius * 1.15);
  ctx.lineTo(radius * 0.82, -radius * 0.15);
  ctx.lineTo(radius * 0.32, radius * 1.05);
  ctx.lineTo(-radius * 0.88, radius * 0.25);
  ctx.closePath();
}

function drawGlitterFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  particles: readonly GlitterParticle[],
  scrollY: number,
  canonicalWidth: number
): void {
  ctx.clearRect(0, 0, width, height);
  const scale = width / canonicalWidth;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const state = computeParticleGlint(p, scrollY);
    const cx = p.x * width;
    const cy = p.y * height;
    const r = p.radius * scale;

    const [fr, fg, fb] = state.fillRgb;
    const [hr, hg, hb] = state.highlightRgb;
    const [rr, rg, rb] = state.rimRgb;

    // 1. Very slight faded glow hugging the particle only during its brief specular glint
    if (state.glint > 0.16) {
      const glow = Math.min(1, (state.glint - 0.16) / 0.84);
      const glowRadius =
        r * (p.tier === 'large' ? 1.75 : p.tier === 'medium' ? 1.65 : 1.55);
      const glowGrad = ctx.createRadialGradient(
        cx,
        cy,
        r * 0.45,
        cx,
        cy,
        glowRadius
      );
      const glowAlpha =
        glow * (p.tier === 'large' ? 0.36 : p.tier === 'medium' ? 0.28 : 0.22);
      glowGrad.addColorStop(
        0,
        `rgba(255, 254, 246, ${glowAlpha.toFixed(3)})`
      );
      glowGrad.addColorStop(
        0.55,
        `rgba(255, 247, 214, ${(glowAlpha * 0.42).toFixed(3)})`
      );
      glowGrad.addColorStop(1, 'rgba(255, 247, 214, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Crisp, well-defined painted metallic flake body (flashes almost entirely pure white at glint peak)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(p.rotation);
    ctx.scale(1, p.tiltScaleY);
    ctx.globalAlpha = state.alpha;

    if (p.shape === 'dot') {
      ctx.fillStyle = `rgb(${fr}, ${fg}, ${fb})`;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      if (p.shape === 'hex') {
        drawHexPath(ctx, r);
      } else {
        drawShardPath(ctx, r);
      }

      const facetGrad = ctx.createLinearGradient(-r, -r, r, r);
      facetGrad.addColorStop(0, `rgb(${hr}, ${hg}, ${hb})`);
      facetGrad.addColorStop(0.55, `rgb(${fr}, ${fg}, ${fb})`);
      facetGrad.addColorStop(1, `rgb(${rr}, ${rg}, ${rb})`);
      ctx.fillStyle = facetGrad;
      ctx.fill();

      // Fine crisp rim keeps the hexagonal/shard silhouette sharply defined even when flashing white
      if (p.tier !== 'fine') {
        const rimAlpha =
          state.glint > 0.25
            ? 0.44 + Math.min(0.18, state.glint * 0.18)
            : 0.42;
        ctx.lineWidth = Math.max(
          0.5,
          (p.tier === 'large' ? 0.65 : 0.5) * scale
        );
        ctx.strokeStyle = `rgba(${rr}, ${rg}, ${rb}, ${rimAlpha.toFixed(3)})`;
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

/**
 * Painted metallic gold glitter overlay rendered on a crisp HiDPI canvas.
 * Mixes chunky hexagonal craft sequins, medium flakes, and fine gold dust
 * that briefly catch the light in crisp near-white flashes as the user scrolls.
 */
export function GoldGlitterOverlay({
  variant,
  active = true,
  className = '',
  testId,
}: GoldGlitterOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();
  const particles = useMemo(
    () => generateGlitterParticles(variant),
    [variant]
  );
  const canonical = CANONICAL_SIZE[variant];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number | null = null;
    let cssWidth = canonical.width;
    let cssHeight = canonical.height;
    let currentScroll = prefersReduced ? 0 : window.scrollY;
    let targetScroll = currentScroll;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      cssWidth = rect.width;
      cssHeight = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const pixelW = Math.max(1, Math.round(cssWidth * dpr));
      const pixelH = Math.max(1, Math.round(cssHeight * dpr));
      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawGlitterFrame(
        ctx,
        cssWidth,
        cssHeight,
        particles,
        currentScroll,
        canonical.width
      );
    };

    const tick = () => {
      rafId = null;
      const diff = targetScroll - currentScroll;
      if (Math.abs(diff) < 0.15) {
        currentScroll = targetScroll;
      } else {
        // Fluid sweep so brief 5–10px mirror flashes catch the eye cleanly even on notched mouse wheels
        const step = Math.sign(diff) * Math.min(Math.abs(diff) * 0.34, 14);
        currentScroll += Math.abs(step) < 0.15 ? diff : step;
        rafId = window.requestAnimationFrame(tick);
      }

      if (cssWidth > 0 && cssHeight > 0) {
        drawGlitterFrame(
          ctx,
          cssWidth,
          cssHeight,
          particles,
          currentScroll,
          canonical.width
        );
      }
    };

    const handleScroll = () => {
      if (prefersReduced) return;
      targetScroll = window.scrollY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resizeCanvas();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(resizeCanvas);
      observer.observe(canvas);
    }
    window.addEventListener('resize', resizeCanvas, { passive: true });
    if (!prefersReduced && active) {
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [particles, canonical.width, canonical.height, prefersReduced, active]);

  const aspectClass = ASPECT_CLASS[variant];

  return (
    <canvas
      ref={canvasRef}
      width={canonical.width}
      height={canonical.height}
      aria-hidden="true"
      data-testid={testId ?? `gold-glitter-${variant}`}
      className={`pointer-events-none select-none ${aspectClass} ${className}`}
    />
  );
}
