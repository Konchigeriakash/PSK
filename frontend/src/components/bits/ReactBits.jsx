import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

/**
 * React Bits SplitText — word-by-word masked rise animation.
 */
export function SplitText({ text, className, delay = 0, stagger = 0.045, as = 'span' }) {
  const words = text.split(' ');
  const Component = motion[as] || motion.span;

  return (
    <Component className={cn('inline-flex flex-wrap gap-x-[0.26em] gap-y-1', className)}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '105%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.55,
              delay: delay + idx * stagger,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Component>
  );
}

/**
 * React Bits DecryptedText — monospace character-scramble reveal on mount or hover.
 */
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·°%';

export function DecryptedText({
  text,
  className,
  speed = 32,
  animateOnHover = true,
}) {
  const [displayText, setDisplayText] = useState(text);
  const intervalRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const runScramble = () => {
    if (shouldReduceMotion) {
      setDisplayText(text);
      return;
    }
    clearInterval(intervalRef.current);
    let iteration = 0;
    intervalRef.current = setInterval(() => {
      setDisplayText(
        text
          .split('')
          .map((char, idx) => {
            if (char === ' ') return ' ';
            if (idx < iteration) return text[idx];
            return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          })
          .join('')
      );
      iteration += 0.5;
      if (iteration >= text.length) {
        clearInterval(intervalRef.current);
        setDisplayText(text);
      }
    }, speed);
  };

  useEffect(() => {
    runScramble();
    return () => clearInterval(intervalRef.current);
  }, [text]);

  return (
    <span
      onMouseEnter={animateOnHover ? runScramble : undefined}
      className={cn('font-code tracking-wider', className)}
    >
      {displayText}
    </span>
  );
}

/**
 * React Bits CountUp — spring-driven numeric counter when scrolled into view.
 */
export function CountUp({
  to,
  from = 0,
  decimals = 0,
  prefix = '',
  suffix = '',
  className,
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const shouldReduceMotion = useReducedMotion();
  const motionVal = useMotionValue(from);
  const springVal = useSpring(motionVal, { stiffness: 80, damping: 20, mass: 0.8 });
  const [formatted, setFormatted] = useState(() =>
    Number(shouldReduceMotion ? to : from).toLocaleString('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );

  useEffect(() => {
    const unsub = springVal.on('change', (latest) => {
      setFormatted(
        Number(latest).toLocaleString('en-IN', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      );
    });
    return unsub;
  }, [springVal, decimals]);

  useEffect(() => {
    if (isInView) {
      if (shouldReduceMotion) {
        setFormatted(
          Number(to).toLocaleString('en-IN', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          })
        );
      } else {
        motionVal.set(to);
      }
    }
  }, [isInView, to, motionVal, shouldReduceMotion, decimals]);

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * React Bits SpotlightCard — cursor-tracking radial warm-amber surface glow.
 */
export function SpotlightCard({
  children,
  className,
  spotlightColor = 'rgba(212, 155, 40, 0.16)',
  ...props
}) {
  const divRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={cn(
        'relative overflow-hidden rounded-xl border border-border bg-surface transition-colors',
        className
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(460px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/**
 * React Bits Magnet — subtle spring-physics pointer pull for key CTAs.
 */
export function Magnet({ children, strength = 0.24, className }) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18 });
  const springY = useSpring(y, { stiffness: 260, damping: 18 });

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(dx);
    y.set(dy);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className={cn('inline-block', className)}
    >
      {children}
    </motion.div>
  );
}
