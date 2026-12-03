import React, { useEffect, useRef } from 'react';
import type { SoundscapeCategoryId } from '../lib/soundscapesData';

interface SoundscapeVisualizerProps {
  categoryId: SoundscapeCategoryId;
  isPlaying: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  width: number;
}

interface GlassDrop {
  x: number;
  y: number;
  r: number;
  speed: number;
  wobblePhase: number;
  alpha: number;
}

interface ShimmerSpot {
  x: number;
  y: number;
  w: number;
  phase: number;
  speed: number;
}

const THEME_BACKGROUNDS: Record<SoundscapeCategoryId, string> = {
  'pink-noise': 'linear-gradient(160deg, #FDF6FA 0%, #F7DFEC 52%, #EFE3F5 100%)',
  'brown-noise': 'linear-gradient(160deg, #FAF4ED 0%, #EFE0D1 52%, #E3CCB6 100%)',
  'white-noise': 'linear-gradient(160deg, #FBFCFE 0%, #EDF2F7 54%, #DFE7F0 100%)',
  rain: 'linear-gradient(170deg, #EDF3F8 0%, #DAE7F1 55%, #C9DBE9 100%)',
  'ocean-waves': 'linear-gradient(180deg, #FAF1E6 0%, #E4F2F7 38%, #CBE6EE 76%, #E8D9C5 100%)',
};

function prefersReducedMotionActive(): boolean {
  if (typeof window === 'undefined') return false;
  if (document.querySelector('.reduced-motion')) return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export const SoundscapeVisualizer: React.FC<SoundscapeVisualizerProps> = ({
  categoryId,
  isPlaying,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastTime = performance.now();
    let lastPaintTime = 0;
    let elapsed = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);

    // Seed category-specific particle sets
    const particles: Particle[] = Array.from({ length: 42 }, (_, idx) => ({
      x: ((idx * 97) % 100) / 100,
      y: ((idx * 53) % 100) / 100,
      vx: (Math.sin(idx * 1.7) * 0.012) + 0.004,
      vy: -(0.006 + ((idx % 5) * 0.003)),
      r: 2.2 + (idx % 6) * 1.4,
      alpha: 0.16 + (idx % 5) * 0.07,
      phase: idx * 0.65,
    }));

    const rainDrops: RainDrop[] = Array.from({ length: 110 }, (_, idx) => ({
      x: ((idx * 73) % 100) / 100,
      y: ((idx * 37) % 100) / 100,
      len: 18 + (idx % 5) * 9,
      speed: 0.42 + (idx % 7) * 0.09,
      alpha: 0.18 + (idx % 4) * 0.09,
      width: 1 + (idx % 3) * 0.45,
    }));

    const glassDrops: GlassDrop[] = Array.from({ length: 24 }, (_, idx) => ({
      x: (0.06 + ((idx * 41) % 88) / 100),
      y: ((idx * 61) % 100) / 100,
      r: 2.5 + (idx % 4) * 1.3,
      speed: 0.022 + (idx % 5) * 0.008,
      wobblePhase: idx * 1.3,
      alpha: 0.34 + (idx % 3) * 0.12,
    }));

    const shimmers: ShimmerSpot[] = Array.from({ length: 28 }, (_, idx) => ({
      x: ((idx * 67) % 94) / 100 + 0.03,
      y: 0.48 + ((idx * 29) % 38) / 100,
      w: 22 + (idx % 5) * 14,
      phase: idx * 0.85,
      speed: 0.9 + (idx % 4) * 0.35,
    }));

    const drawWaveBand = (
      baseY: number,
      amp: number,
      freq: number,
      speed: number,
      phase: number,
      fillStyle: string,
      strokeStyle?: string,
      strokeWidth = 2
    ) => {
      ctx.beginPath();
      ctx.moveTo(0, height);
      const step = Math.max(12, Math.floor(width / 48));
      for (let x = 0; x <= width + step; x += step) {
        const normX = x / Math.max(1, width);
        const y =
          baseY +
          Math.sin(normX * Math.PI * freq + elapsed * speed + phase) * amp +
          Math.cos(normX * Math.PI * (freq * 0.55) - elapsed * (speed * 0.7) + phase) *
            (amp * 0.42);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();

      if (strokeStyle) {
        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const normX = x / Math.max(1, width);
          const y =
            baseY +
            Math.sin(normX * Math.PI * freq + elapsed * speed + phase) * amp +
            Math.cos(normX * Math.PI * (freq * 0.55) - elapsed * (speed * 0.7) + phase) *
              (amp * 0.42);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
      }
    };

    const drawGlowOrb = (cx: number, cy: number, radius: number, color: string) => {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    const renderFrame = (now: number) => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (lastPaintTime !== 0 && now - lastPaintTime < 30) {
        return;
      }
      lastPaintTime = now;

      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const reduced = prefersReducedMotionActive();
      const motionScale = reduced ? 0.08 : isPlayingRef.current ? 1 : 0.45;
      elapsed += rawDt * motionScale;

      ctx.clearRect(0, 0, width, height);

      if (categoryId === 'pink-noise') {
        // Warm soft blush orbs
        drawGlowOrb(
          width * (0.24 + Math.sin(elapsed * 0.28) * 0.05),
          height * (0.3 + Math.cos(elapsed * 0.22) * 0.04),
          Math.max(width, height) * 0.34,
          'rgba(244, 187, 217, 0.36)'
        );
        drawGlowOrb(
          width * (0.76 + Math.cos(elapsed * 0.24) * 0.05),
          height * (0.38 + Math.sin(elapsed * 0.2) * 0.04),
          Math.max(width, height) * 0.3,
          'rgba(219, 198, 240, 0.35)'
        );

        // Layered soft flowing pink abstract waves
        drawWaveBand(
          height * 0.56,
          26,
          2.2,
          0.65,
          0,
          'rgba(236, 179, 209, 0.34)',
          'rgba(186, 114, 152, 0.24)',
          1.8
        );
        drawWaveBand(
          height * 0.65,
          22,
          2.8,
          0.9,
          1.4,
          'rgba(225, 190, 229, 0.38)',
          'rgba(167, 116, 165, 0.26)',
          1.8
        );
        drawWaveBand(
          height * 0.76,
          18,
          3.1,
          1.15,
          2.8,
          'rgba(245, 206, 224, 0.52)',
          'rgba(255, 255, 255, 0.55)',
          2
        );

        // Subtle drifting blush particles
        for (const p of particles) {
          const px = ((p.x + elapsed * p.vx * 0.6 + 1) % 1) * width;
          const py = ((p.y + elapsed * p.vy * 0.7 + 1) % 1) * height;
          const pulse = 0.75 + Math.sin(elapsed * 1.4 + p.phase) * 0.25;
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(176, 98, 138, ${p.alpha * pulse})`;
          ctx.fill();
        }
      } else if (categoryId === 'brown-noise') {
        // Warm earthy golden-beige ambient glows
        drawGlowOrb(
          width * (0.3 + Math.sin(elapsed * 0.18) * 0.04),
          height * (0.28 + Math.cos(elapsed * 0.15) * 0.03),
          Math.max(width, height) * 0.36,
          'rgba(222, 185, 148, 0.4)'
        );
        drawGlowOrb(
          width * (0.72 + Math.cos(elapsed * 0.16) * 0.04),
          height * (0.46 + Math.sin(elapsed * 0.14) * 0.03),
          Math.max(width, height) * 0.32,
          'rgba(196, 152, 114, 0.3)'
        );

        // Deep flowing low-frequency curves
        drawWaveBand(
          height * 0.52,
          30,
          1.6,
          0.42,
          0.4,
          'rgba(198, 159, 125, 0.28)',
          'rgba(143, 102, 71, 0.28)',
          2.2
        );
        drawWaveBand(
          height * 0.64,
          26,
          2.0,
          0.56,
          1.9,
          'rgba(179, 138, 104, 0.32)',
          'rgba(128, 89, 59, 0.28)',
          2.2
        );
        drawWaveBand(
          height * 0.77,
          20,
          2.4,
          0.7,
          3.2,
          'rgba(218, 187, 158, 0.46)',
          'rgba(255, 248, 240, 0.48)',
          2
        );

        // Cosy drifting warm dust motes
        for (const p of particles) {
          const px = ((p.x + elapsed * (p.vx * 0.4) + 1) % 1) * width;
          const py = ((p.y + Math.sin(elapsed * 0.5 + p.phase) * 0.015 + 1) % 1) * height;
          const pulse = 0.7 + Math.sin(elapsed * 1.1 + p.phase) * 0.3;
          ctx.beginPath();
          ctx.arc(px, py, p.r * 1.15, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(138, 96, 62, ${p.alpha * 0.85 * pulse})`;
          ctx.fill();
        }
      } else if (categoryId === 'white-noise') {
        // Clean luminous studio air sheen
        drawGlowOrb(
          width * 0.5,
          height * (0.28 + Math.sin(elapsed * 0.2) * 0.03),
          Math.max(width, height) * 0.42,
          'rgba(255, 255, 255, 0.72)'
        );

        // Gentle silver-mist flowing wave filaments
        drawWaveBand(
          height * 0.54,
          16,
          3.0,
          0.72,
          0.2,
          'rgba(205, 217, 230, 0.34)',
          'rgba(124, 143, 163, 0.25)',
          1.6
        );
        drawWaveBand(
          height * 0.64,
          14,
          3.6,
          0.95,
          1.7,
          'rgba(218, 227, 237, 0.44)',
          'rgba(135, 152, 171, 0.28)',
          1.5
        );
        drawWaveBand(
          height * 0.74,
          12,
          4.2,
          1.15,
          3.1,
          'rgba(241, 245, 249, 0.65)',
          'rgba(255, 255, 255, 0.85)',
          1.8
        );

        // Crisp subtle moving pearl particles
        for (const p of particles) {
          const px = ((p.x + elapsed * (p.vx * 0.85) + 1) % 1) * width;
          const py = ((p.y + elapsed * (p.vy * 0.55) + 1) % 1) * height;
          const pulse = 0.75 + Math.sin(elapsed * 1.6 + p.phase) * 0.25;
          ctx.beginPath();
          ctx.arc(px, py, p.r * 0.85, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(110, 128, 148, ${p.alpha * 0.8 * pulse})`;
          ctx.fill();
        }
      } else if (categoryId === 'rain') {
        // Soft blurred window reflections & warm-cool atmospheric bokeh outside
        drawGlowOrb(
          width * 0.22,
          height * 0.26,
          Math.max(width, height) * 0.26,
          'rgba(252, 236, 207, 0.45)'
        );
        drawGlowOrb(
          width * 0.78,
          height * 0.22,
          Math.max(width, height) * 0.28,
          'rgba(182, 212, 234, 0.46)'
        );
        drawGlowOrb(
          width * 0.56,
          height * 0.48,
          Math.max(width, height) * 0.24,
          'rgba(247, 233, 214, 0.34)'
        );

        // Subtle atmospheric windowpane framing & condensation sheen
        const paneGrad = ctx.createLinearGradient(0, 0, width, height);
        paneGrad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
        paneGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.04)');
        paneGrad.addColorStop(1, 'rgba(218, 233, 245, 0.2)');
        ctx.fillStyle = paneGrad;
        ctx.fillRect(0, 0, width, height);

        // Subtle window mullion lines (soft translucent daylight pane)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(width * 0.5, 0);
        ctx.lineTo(width * 0.5, height);
        ctx.moveTo(0, height * 0.44);
        ctx.lineTo(width, height * 0.44);
        ctx.stroke();

        // Falling continuous raindrops
        for (const drop of rainDrops) {
          const travel = (drop.y + elapsed * drop.speed) % 1.15;
          const x = ((drop.x - travel * 0.08 + 1) % 1) * width;
          const y = travel * (height + 40) - 20;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - drop.len * 0.14, y + drop.len);
          ctx.strokeStyle = `rgba(68, 108, 138, ${drop.alpha})`;
          ctx.lineWidth = drop.width;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        // Raindrops sliding softly down the windowpane with delicate trails
        for (const gd of glassDrops) {
          const gy = ((gd.y + elapsed * gd.speed) % 1.08) * height;
          const wobble = Math.sin(elapsed * 2.2 + gd.wobblePhase) * 3;
          const gx = gd.x * width + wobble;

          // Faint trail above glass droplet
          const trailGrad = ctx.createLinearGradient(gx, gy - 26, gx, gy);
          trailGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          trailGrad.addColorStop(1, `rgba(255, 255, 255, ${gd.alpha * 0.6})`);
          ctx.strokeStyle = trailGrad;
          ctx.lineWidth = gd.r * 0.7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(gx - wobble * 0.4, gy - 26);
          ctx.lineTo(gx, gy);
          ctx.stroke();

          // Translucent water bead on glass
          ctx.beginPath();
          ctx.arc(gx, gy, gd.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${gd.alpha})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(74, 114, 145, ${gd.alpha * 0.55})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      } else {
        // ocean-waves: warm sunlit coastal horizon + rolling multi-layered waves + water reflections
        drawGlowOrb(
          width * 0.5,
          height * 0.24,
          Math.max(width, height) * 0.34,
          'rgba(255, 241, 219, 0.72)'
        );

        // Distant horizon sea band
        drawWaveBand(
          height * 0.47,
          8,
          2.2,
          0.35,
          0,
          'rgba(147, 200, 212, 0.36)',
          'rgba(255, 255, 255, 0.45)',
          1.4
        );

        // Shimmering sunlight reflections on ocean water
        for (const s of shimmers) {
          const sx = s.x * width + Math.sin(elapsed * 0.7 + s.phase) * 10;
          const sy = s.y * height;
          const alpha = 0.18 + Math.max(0, Math.sin(elapsed * s.speed + s.phase)) * 0.34;
          ctx.beginPath();
          ctx.moveTo(sx - s.w * 0.5, sy);
          ctx.lineTo(sx + s.w * 0.5, sy);
          ctx.strokeStyle = `rgba(255, 252, 242, ${alpha})`;
          ctx.lineWidth = 2.2;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        // Slow rolling coastal swells with seafoam crest highlights
        drawWaveBand(
          height * 0.58,
          18,
          2.0,
          0.55,
          1.1,
          'rgba(126, 189, 204, 0.4)',
          'rgba(255, 255, 255, 0.72)',
          2.4
        );
        drawWaveBand(
          height * 0.68,
          22,
          1.7,
          0.68,
          2.5,
          'rgba(154, 209, 219, 0.48)',
          'rgba(255, 255, 255, 0.85)',
          2.8
        );
        drawWaveBand(
          height * 0.79,
          16,
          2.3,
          0.82,
          4.0,
          'rgba(227, 212, 191, 0.52)',
          'rgba(255, 255, 255, 0.9)',
          3
        );
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
    };
  }, [categoryId]);

  return (
    <div
      className="fixed inset-0 pointer-events-none select-none overflow-hidden"
      style={{ background: THEME_BACKGROUNDS[categoryId] }}
      data-testid={`soundscape-visual-${categoryId}`}
      data-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
