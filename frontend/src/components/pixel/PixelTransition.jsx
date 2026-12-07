import React, { useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

export function PixelTransition({
  firstContent,
  secondContent,
  gridSize = 8,
  pixelColor = '#2b1d12',
  animationStepDuration = 0.32,
  className,
  active: controlledActive,
  onToggle,
}) {
  const [internalActive, setInternalActive] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'covering' | 'uncovering'
  const timerRef = useRef([]);
  const shouldReduceMotion = useReducedMotion();

  const isActive = controlledActive !== undefined ? controlledActive : internalActive;

  const tiles = useMemo(() => {
    const items = [];
    const total = gridSize * gridSize;
    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        // Deterministic pseudo-random radial stagger so transitions look organic and crisp
        const seed = Math.sin((row + 1) * 12.9898 + (col + 1) * 78.233) * 43758.5453;
        const rand = seed - Math.floor(seed);
        items.push({
          key: `${row}-${col}`,
          row,
          col,
          delay: rand * (animationStepDuration * 0.65),
          tone: (row + col) % 3 === 0 ? '#d49b28' : pixelColor,
        });
      }
    }
    return { items, total };
  }, [gridSize, animationStepDuration, pixelColor]);

  const clearTimers = () => {
    timerRef.current.forEach((id) => clearTimeout(id));
    timerRef.current = [];
  };

  const triggerSwap = (nextActive) => {
    if (shouldReduceMotion) {
      if (controlledActive === undefined) setInternalActive(nextActive);
      onToggle?.(nextActive);
      return;
    }

    clearTimers();
    setIsTransitioning(true);
    setPhase('covering');

    const midDelay = animationStepDuration * 650;
    const endDelay = animationStepDuration * 1350;

    const t1 = setTimeout(() => {
      if (controlledActive === undefined) setInternalActive(nextActive);
      onToggle?.(nextActive);
      setPhase('uncovering');
    }, midDelay);

    const t2 = setTimeout(() => {
      setIsTransitioning(false);
      setPhase('idle');
    }, endDelay);

    timerRef.current.push(t1, t2);
  };

  return (
    <div
      className={cn('relative overflow-hidden select-none', className)}
      onMouseEnter={() => {
        if (controlledActive === undefined && !isActive) triggerSwap(true);
      }}
      onMouseLeave={() => {
        if (controlledActive === undefined && isActive) triggerSwap(false);
      }}
    >
      <div className={cn('h-full w-full', isActive ? 'hidden' : 'block')}>
        {firstContent}
      </div>

      <div className={cn('h-full w-full', isActive ? 'block' : 'hidden')}>
        {secondContent}
      </div>

      {isTransitioning && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 grid"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
          }}
        >
          {tiles.items.map((tile) => (
            <div
              key={tile.key}
              style={{
                backgroundColor: tile.tone,
                opacity: phase === 'covering' ? 1 : 0,
                transform: phase === 'covering' ? 'scale(1.04)' : 'scale(0.6)',
                transitionProperty: 'opacity, transform',
                transitionDuration: '140ms',
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                transitionDelay: `${tile.delay}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
