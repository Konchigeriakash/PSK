import React, { useEffect, useRef } from 'react';

/**
 * React Bits ClickSpark adapted for square golden-oil pixel sparks.
 */
export function PixelClickSpark({
  children,
  sparkColor = '#d49b28',
  secondaryColor = '#556b2f',
  sparkSize = 5,
  sparkRadius = 22,
  sparkCount = 10,
  duration = 420,
  className,
}) {
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      canvas.width = Math.max(1, rect.width);
      canvas.height = Math.max(1, rect.height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = 0;

    const draw = (timestamp) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      sparksRef.current = sparksRef.current.filter((spark) => {
        const elapsed = timestamp - spark.startTime;
        if (elapsed >= duration) return false;

        const progress = elapsed / duration;
        const eased = 1 - Math.pow(1 - progress, 3);
        const distance = eased * sparkRadius;
        const size = Math.max(1.5, sparkSize * (1 - progress * 0.75));
        const x = spark.x + distance * Math.cos(spark.angle);
        const y = spark.y + distance * Math.sin(spark.angle);

        ctx.globalAlpha = 1 - progress;
        ctx.fillStyle = spark.color;
        ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
        return true;
      });

      ctx.globalAlpha = 1;
      if (sparksRef.current.length > 0) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onClick = (e) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const now = performance.now();

      for (let i = 0; i < sparkCount; i++) {
        sparksRef.current.push({
          x,
          y,
          angle: (2 * Math.PI * i) / sparkCount + (Math.random() - 0.5) * 0.25,
          startTime: now,
          color: i % 3 === 0 ? secondaryColor : sparkColor,
        });
      }
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(draw);
    };

    const parent = canvas.parentElement;
    parent?.addEventListener('click', onClick);
    return () => {
      parent?.removeEventListener('click', onClick);
      cancelAnimationFrame(rafId);
    };
  }, [sparkColor, secondaryColor, sparkSize, sparkRadius, sparkCount, duration]);

  return (
    <div className={className ? `relative ${className}` : 'relative inline-block'}>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 h-full w-full" />
      {children}
    </div>
  );
}
