import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

class Pixel {
  constructor(canvas, context, x, y, color, speed, delay) {
    this.width = canvas.width;
    this.height = canvas.height;
    this.ctx = context;
    this.x = x;
    this.y = y;
    this.color = color;
    this.speed = this.getRandomValue(0.1, 0.9) * speed;
    this.size = 0;
    this.sizeStep = Math.random() * 0.42 + 0.12;
    this.minSize = 0.5;
    this.maxSizeInteger = 3;
    this.maxSize = this.getRandomValue(this.minSize, this.maxSizeInteger);
    this.delay = delay;
    this.counter = 0;
    this.counterStep = Math.random() * 4 + (this.width + this.height) * 0.01;
    this.isIdle = false;
    this.isReverse = false;
    this.isShimmer = false;
  }

  getRandomValue(min, max) {
    return Math.random() * (max - min) + min;
  }

  draw() {
    const centerOffset = this.maxSizeInteger * 0.5 - this.size * 0.5;
    this.ctx.fillStyle = this.color;
    this.ctx.fillRect(this.x + centerOffset, this.y + centerOffset, this.size, this.size);
  }

  appear() {
    this.isIdle = false;
    if (this.counter <= this.delay) {
      this.counter += this.counterStep;
      return;
    }
    if (this.size >= this.maxSize) {
      this.isShimmer = true;
    }
    if (this.isShimmer) {
      this.shimmer();
    } else {
      this.size += this.sizeStep;
    }
    this.draw();
  }

  disappear() {
    this.isShimmer = false;
    this.counter = 0;
    if (this.size <= 0) {
      this.isIdle = true;
      return;
    }
    this.size -= 0.15;
    this.draw();
  }

  shimmer() {
    if (this.size >= this.maxSize) {
      this.isReverse = true;
    } else if (this.size <= this.minSize) {
      this.isReverse = false;
    }
    if (this.isReverse) {
      this.size -= this.speed;
    } else {
      this.size += this.speed;
    }
  }
}

function getEffectiveSpeed(value, reducedMotion) {
  const min = 0;
  const max = 100;
  const throttle = 0.001;
  const parsed = parseInt(value, 10);
  if (parsed <= min || reducedMotion) return 0;
  if (parsed >= max) return max * throttle;
  return parsed * throttle;
}

const DEFAULT_COLORS = ['#d49b28', '#f0c76e', '#8c5927', '#556b2f'];

export function PixelCard({
  children,
  className,
  gap = 7,
  speed = 34,
  colors = DEFAULT_COLORS,
  onClick,
  ...props
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pixelsRef = useRef([]);
  const animationRef = useRef(null);
  const timePreviousRef = useRef(0);
  const reducedMotionRef = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const initPixels = () => {
    if (!containerRef.current || !canvasRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const width = Math.floor(rect.width);
    const height = Math.floor(rect.height);
    if (width <= 0 || height <= 0) return;

    const ctx = canvasRef.current.getContext('2d');
    canvasRef.current.width = width;
    canvasRef.current.height = height;
    canvasRef.current.style.width = `${width}px`;
    canvasRef.current.style.height = `${height}px`;

    const pxs = [];
    const effSpeed = getEffectiveSpeed(speed, reducedMotionRef.current);

    for (let x = 0; x < width; x += gap) {
      for (let y = 0; y < height; y += gap) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        const dx = x - width / 2;
        const dy = y - height / 2;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const delay = reducedMotionRef.current ? 0 : distance;
        pxs.push(new Pixel(canvasRef.current, ctx, x, y, color, effSpeed, delay));
      }
    }
    pixelsRef.current = pxs;
  };

  const doAnimate = (fnName) => {
    if (reducedMotionRef.current) return;
    animationRef.current = requestAnimationFrame((now) => {
      const timePassed = now - timePreviousRef.current;
      const timeInterval = 1000 / 60;
      if (timePassed < timeInterval) {
        doAnimate(fnName);
        return;
      }
      timePreviousRef.current = now - (timePassed % timeInterval);

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let allIdle = true;
      const pixels = pixelsRef.current;
      for (let i = 0; i < pixels.length; i++) {
        const pixel = pixels[i];
        pixel[fnName]();
        if (!pixel.isIdle) {
          allIdle = false;
        }
      }
      if (allIdle) {
        cancelAnimationFrame(animationRef.current);
      } else {
        doAnimate(fnName);
      }
    });
  };

  const handleAnimation = (name) => {
    cancelAnimationFrame(animationRef.current);
    timePreviousRef.current = performance.now();
    doAnimate(name);
  };

  useEffect(() => {
    initPixels();
    const observer = new ResizeObserver(() => {
      initPixels();
    });
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animationRef.current);
    };
  }, [gap, speed]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => handleAnimation('appear')}
      onMouseLeave={() => handleAnimation('disappear')}
      onFocus={() => handleAnimation('appear')}
      onBlur={() => handleAnimation('disappear')}
      onClick={onClick}
      className={cn(
        'relative overflow-hidden rounded-xl border border-border bg-surface transition-colors',
        className
      )}
      {...props}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-60"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
