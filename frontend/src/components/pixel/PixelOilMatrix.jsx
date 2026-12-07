import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

/**
 * Interactive pixelated wave & golden oil-droplet matrix simulation.
 * Renders crisp square cells onto an HTML5 canvas, reacting to pointer proximity
 * while staying strictly inside the warm espresso / pressed-gold palette.
 */
export function PixelOilMatrix({
  className,
  cellSize = 14,
  variant = 'dark', // 'dark' | 'light'
  interactive = true,
}) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const visibleRef = useRef(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let rafId = 0;
    let time = 0;

    // Pre-computed LUT for zero GC inside the frame loop
    const palette =
      variant === 'dark'
        ? [
            'rgba(212, 155, 40, 0.04)',
            'rgba(212, 155, 40, 0.09)',
            'rgba(212, 155, 40, 0.16)',
            'rgba(240, 199, 110, 0.28)',
            'rgba(248, 224, 152, 0.44)',
          ]
        : [
            'rgba(140, 89, 39, 0.04)',
            'rgba(140, 89, 39, 0.08)',
            'rgba(212, 155, 40, 0.14)',
            'rgba(212, 155, 40, 0.24)',
            'rgba(85, 107, 47, 0.22)',
          ];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = width;
      canvas.height = height;
      cols = Math.ceil(width / cellSize);
      rows = Math.ceil(height / cellSize);
    };

    const drawFrame = (isStatic = false) => {
      ctx.clearRect(0, 0, width, height);
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const hasPointer = pointerRef.current.active;
      const t = isStatic ? 1.2 : time;

      for (let r = 0; r < rows; r++) {
        const cy = r * cellSize + cellSize * 0.5;
        for (let c = 0; c < cols; c++) {
          const cx = c * cellSize + cellSize * 0.5;

          // Harmonic wave interference simulating slow wooden press rotation
          const wave =
            Math.sin(c * 0.24 + t * 0.9) * Math.cos(r * 0.22 - t * 0.65) +
            Math.sin((c + r) * 0.16 - t * 0.5) * 0.55;

          let intensity = (wave + 1.55) / 3.1;

          if (hasPointer && interactive) {
            const dx = cx - px;
            const dy = cy - py;
            const distSq = dx * dx + dy * dy;
            if (distSq < 26000) {
              const boost = (1 - distSq / 26000) * 0.85;
              intensity = Math.min(1, intensity + boost);
            }
          }

          if (intensity < 0.34) continue;

          let level = 0;
          if (intensity > 0.85) level = 4;
          else if (intensity > 0.72) level = 3;
          else if (intensity > 0.58) level = 2;
          else if (intensity > 0.45) level = 1;

          const size = Math.max(2, Math.floor((cellSize - 4) * (0.45 + level * 0.14)));
          const offset = Math.floor((cellSize - size) * 0.5);

          ctx.fillStyle = palette[level];
          ctx.fillRect(c * cellSize + offset, r * cellSize + offset, size, size);
        }
      }
    };

    const tick = () => {
      if (visibleRef.current && !reducedMotion) {
        time += 0.022;
        drawFrame(false);
      }
      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.x = e.clientX - rect.left;
      pointerRef.current.y = e.clientY - rect.top;
      pointerRef.current.active = true;
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    resize();
    if (reducedMotion) {
      drawFrame(true);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion) drawFrame(true);
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(canvas);

    const parentEl = canvas.parentElement;
    if (parentEl && interactive) {
      parentEl.addEventListener('pointermove', onPointerMove, { passive: true });
      parentEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (parentEl && interactive) {
        parentEl.removeEventListener('pointermove', onPointerMove);
        parentEl.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, [cellSize, variant, interactive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    />
  );
}
