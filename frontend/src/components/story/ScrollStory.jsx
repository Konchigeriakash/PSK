import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import iconPlaySvg from '@/assets/figma/icon-play.svg';
import dotFactSvg from '@/assets/figma/dot-fact.svg';
import { PlateBottle, PlateGhani, PlateHero, PlatePress, PlateSeeds } from './StoryPlates';
import { cn } from '@/lib/utils';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

const CHAPTERS = [
  {
    id: 'hero',
    railLabel: '01  Seed',
    shortLabel: 'Hero',
    eyebrow: 'Cold-pressed · Wood-pressed · Adur, Karnataka',
    scrollTarget: 0.0,
    facts: [],
  },
  {
    id: 'seed',
    railLabel: '01  Seed',
    eyebrow: 'Chapter 01 — The Seed',
    scrollTarget: 0.2,
    mobileTime: '00:12 / 00:48',
    mobileIndex: '01 / 05',
    headlineLines: ['Handpicked,', 'sun-dried,'],
    headlineAccent: 'honest.',
    body: 'Every batch begins with premium handpicked groundnuts, sesame and mustard — and sulfur-free copra for our coconut oil. Cleaned, sun-dried, never bleached.',
    facts: ['Handpicked', 'Sun-dried', 'Unrefined'],
  },
  {
    id: 'ghani',
    railLabel: '02  Ghani',
    eyebrow: 'Chapter 02 — The Ghani',
    scrollTarget: 0.4,
    mobileTime: '00:24 / 00:48',
    mobileIndex: '02 / 05',
    headlineLines: ['Slow wooden'],
    headlineAccent: 'ghani.',
    body: 'A rotating pestle inside a Vagai wood mortar crushes seeds at low RPM, keeping extraction temperatures strictly below 45°C.',
    facts: ['Low temperature', 'Wood ghani'],
  },
  {
    id: 'press',
    railLabel: '03  Press',
    eyebrow: 'Chapter 03 — The Slow Press',
    scrollTarget: 0.6,
    mobileTime: '00:36 / 00:48',
    mobileIndex: '03 / 05',
    headlineLines: ['Golden trickle,', 'zero'],
    headlineAccent: 'solvents.',
    body: 'Freshly pressed oil rests undisturbed for 48 hours so fine sediment settles naturally — never bleached, never deodorized.',
    facts: ['Below 45°C', '48h settled', '0% chemicals'],
  },
  {
    id: 'bottle',
    railLabel: '04  Bottle',
    eyebrow: 'Chapter 04 — The Bottle',
    scrollTarget: 0.79,
    mobileTime: '00:44 / 00:48',
    mobileIndex: '04 / 05',
    headlineLines: ['Small-batch', 'sealed'],
    headlineAccent: 'fresh.',
    body: 'Filtered through fine muslin and bottled in 1 litre packs directly at our Adur mill.',
    facts: ['1 litre', 'Fresh-bottled'],
  },
];

const RAIL_ITEMS = [
  { id: 'seed', label: '01  Seed', target: 0.2 },
  { id: 'ghani', label: '02  Ghani', target: 0.4 },
  { id: 'press', label: '03  Press', target: 0.6 },
  { id: 'bottle', label: '04  Bottle', target: 0.79 },
  { id: 'shop', label: '05  Shop', href: '#shop' },
];

function formatSeconds(sec) {
  const clamped = Math.max(0, Math.min(48, Math.round(sec)));
  const s = clamped < 10 ? `0${clamped}` : `${clamped}`;
  return `00:${s}`;
}

export function ScrollStory({ onExploreShop }) {
  const stageRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [cinematicEnabled, setCinematicEnabled] = useState(false);
  const staticMode = prefersReducedMotion && !cinematicEnabled;

  const { scrollYProgress: rawProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });
  const scrollYProgress = useSpring(rawProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  const [progressValue, setProgressValue] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [mobileChapterIdx, setMobileChapterIdx] = useState(0);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setProgressValue(latest);
  });

  // Auto-scrub demo when user clicks Play on Video HUD
  useEffect(() => {
    if (!autoPlaying || !stageRef.current || staticMode) return;
    let rafId;
    let firstFrame;
    const startingY = window.scrollY;
    const pause = () => setAutoPlaying(false);
    const onKey = (event) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) pause();
    };
    const step = (now) => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const totalScrollable = stageRef.current.offsetHeight - window.innerHeight;
      const currentInside = -rect.top;
      if (currentInside >= totalScrollable - 4) {
        setAutoPlaying(false);
        return;
      }
      firstFrame ??= now;
      const destination = startingY + (totalScrollable / 48000) * (now - firstFrame);
      window.scrollTo({ top: Math.min(destination, window.scrollY + totalScrollable - currentInside), behavior: 'instant' });
      rafId = requestAnimationFrame(step);
    };
    window.addEventListener('wheel', pause, { passive: true });
    window.addEventListener('touchstart', pause, { passive: true });
    window.addEventListener('keydown', onKey);
    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', pause);
      window.removeEventListener('touchstart', pause);
      window.removeEventListener('keydown', onKey);
    };
  }, [autoPlaying, staticMode]);

  const exploreShop = () => {
    setAutoPlaying(false);
    onExploreShop?.();
  };

  const scrollToStageFraction = (fraction) => {
    setAutoPlaying(false);
    if (!stageRef.current) return;
    const top = stageRef.current.offsetTop;
    const scrollable = Math.max(0, stageRef.current.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: top + scrollable * fraction,
      behavior: staticMode ? 'instant' : 'smooth',
    });
  };

  const handleRailClick = (item) => {
    if (item.href === '#shop') {
      exploreShop();
      return;
    }
    scrollToStageFraction(item.target);
  };

  // Layer opacities across 500vh scroll range (4% crossfades at boundaries)
  const heroOpacity = useTransform(scrollYProgress, [0, 0.08, 0.12], [1, 1, 0]);
  const seedOpacity = useTransform(scrollYProgress, [0.08, 0.12, 0.28, 0.32], [0, 1, 1, 0]);
  const ghaniOpacity = useTransform(scrollYProgress, [0.28, 0.32, 0.48, 0.52], [0, 1, 1, 0]);
  const pressOpacity = useTransform(scrollYProgress, [0.48, 0.52, 0.68, 0.72], [0, 1, 1, 0]);
  const bottleOpacity = useTransform(scrollYProgress, [0.68, 0.72, 0.86, 0.92], [0, 1, 1, 0]);
  const creamFadeOpacity = useTransform(scrollYProgress, [0.87, 0.98], [0, 1]);
  const chromeOpacity = useTransform(scrollYProgress, [0, 0.86, 0.93], [1, 1, 0]);
  const hudBarWidth = useTransform(scrollYProgress, [0, 0.88], ['2%', '100%']);

  // Active rail chapter index (0..4 matching RAIL_ITEMS)
  const activeRailIndex =
    progressValue < 0.3 ? 0 : progressValue < 0.5 ? 1 : progressValue < 0.7 ? 2 : progressValue < 0.88 ? 3 : 4;

  const videoSeconds = progressValue * 48;
  const mobileActiveChapter = CHAPTERS[mobileChapterIdx + 1] || CHAPTERS[1];

  return (
    <>
      {/* ============================================================
          DESKTOP CINEMATIC 500vh STICKY SCROLL STAGE (md+)
         ============================================================ */}
      <section
        ref={stageRef}
        aria-label="Cold-pressed oil extraction story"
        className={cn('relative h-[440vh] bg-[#0E0A06]', staticMode ? 'hidden' : 'hidden md:block')}
      >
        <div id="the-process" className="absolute top-[16%] h-px w-px pointer-events-none" />

        <div className="sticky top-0 h-dvh w-full overflow-hidden bg-[#0E0A06] text-[#FCF8EE]">
          {/* 1. HERO CHAPTER (0 - 10%) */}
          <motion.div
            style={{ opacity: heroOpacity }}
            inert={progressValue >= 0.1}
            className={cn(
              'absolute inset-0 will-change-[opacity]',
              progressValue >= 0.13 && 'pointer-events-none'
            )}
          >
            <div className="absolute inset-0">
              <PlateHero progress={scrollYProgress} animated />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-[68%] bg-gradient-to-r from-[#0E0A06]/80 via-[#0E0A06]/38 to-transparent"
            />

            <div className="psk-cinema-copy absolute inset-0 z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-center px-10 lg:px-20">
              <div className="max-w-[980px] space-y-6">
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                  className="flex items-center gap-3.5"
                >
                  <span className="h-[2px] w-10 bg-[#E8A93B]" />
                  <span className="font-story-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#F2BE5C]">
                    Cold-pressed · Wood-pressed · Adur, Karnataka
                  </span>
                </motion.div>

                <motion.h1
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                  className="font-story-display font-light text-[clamp(3.75rem,8.4vw,8.25rem)] leading-[1.03] tracking-[-0.03em] text-[#FCF8EE]"
                >
                  <span className="block">Pressed slow.</span>
                  <span className="block">
                    Poured{' '}
                    <em className="font-light italic text-[#F2BE5C]">golden.</em>
                  </span>
                </motion.h1>

                <motion.p
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.12, ease: EASE_OUT_EXPO }}
                  className="font-story-sans max-w-[540px] text-[18px] lg:text-[20px] leading-[1.6] text-[#F5ECD6]/80"
                >
                  Traditional groundnut, coconut, sesame and mustard oils — unrefined, chemical-free and extracted in a wooden ghani at our unit in Adur.
                </motion.p>

                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.24, ease: EASE_OUT_EXPO }}
                  className="flex flex-wrap items-center gap-4 pt-2"
                >
                  <button
                    type="button"
                    onClick={exploreShop}
                    className="inline-flex items-center justify-center rounded-full bg-[#E8A93B] px-7 py-[18px] font-story-sans text-[15px] font-semibold leading-none tracking-[0.15px] text-[#0E0A06] transition-transform duration-200 hover:bg-[#F2BE5C] active:scale-[0.98] cursor-pointer"
                  >
                    Explore the oils
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToStageFraction(0.2)}
                    className="inline-flex items-center justify-center rounded-full border-[1.5px] border-[#FCF8EE] px-7 py-[18px] font-story-sans text-[15px] font-semibold leading-none tracking-[0.15px] text-[#FCF8EE] transition-colors duration-200 hover:bg-[#FCF8EE]/10 active:scale-[0.98] cursor-pointer"
                  >
                    Watch the process
                  </button>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* 2. CHAPTER 01 — THE SEED (10 - 30%) */}
          <motion.div
            style={{ opacity: seedOpacity }}
            inert={progressValue < 0.1 || progressValue >= 0.3}
            className={cn(
              'absolute inset-0 will-change-[opacity]',
              (progressValue < 0.08 || progressValue > 0.34) && 'pointer-events-none'
            )}
          >
            <div className="absolute inset-0 left-[12%]">
              <PlateSeeds progress={scrollYProgress} />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-[62%] bg-gradient-to-r from-[#0E0A06]/95 via-[#0E0A06]/75 to-transparent"
            />
            <div className="psk-cinema-copy absolute inset-0 z-10 mx-auto flex h-full max-w-[1440px] items-center px-10 lg:px-20">
              <div className="max-w-[620px] space-y-6">
                <div className="flex items-center gap-3.5">
                  <span className="h-[2px] w-10 bg-[#E8A93B]" />
                  <span className="font-story-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#F2BE5C]">
                    Chapter 01 — The Seed
                  </span>
                </div>
                <h2 className="font-story-display font-light text-[clamp(3.25rem,6.1vw,5.5rem)] leading-[1.0] tracking-[-0.025em] text-[#FCF8EE]">
                  <span className="block">Handpicked,</span>
                  <span className="block">sun-dried,</span>
                  <em className="block font-light italic text-[#F2BE5C]">honest.</em>
                </h2>
                <p className="font-story-sans max-w-[500px] text-[18px] lg:text-[20px] leading-[1.6] text-[#F5ECD6]/80">
                  Every batch begins with premium handpicked groundnuts, sesame and mustard — and sulfur-free copra for our coconut oil. Cleaned, sun-dried, never bleached.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {['Handpicked', 'Sun-dried', 'Unrefined'].map((fact) => (
                    <span
                      key={fact}
                      className="inline-flex items-center gap-2 rounded-full border border-[#FCF8EE]/28 bg-[#0E0A06]/45 px-4 py-2 font-story-sans text-[14px] text-[#FCF8EE]"
                    >
                      <img src={dotFactSvg} alt="" aria-hidden="true" width={6} height={6} />
                      {fact}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* 3. CHAPTER 02 — THE WOODEN GHANI (30 - 50%, Right-aligned copy) */}
          <motion.div
            style={{ opacity: ghaniOpacity }}
            inert={progressValue < 0.3 || progressValue >= 0.5}
            className={cn(
              'absolute inset-0 will-change-[opacity]',
              (progressValue < 0.27 || progressValue > 0.54) && 'pointer-events-none'
            )}
          >
            <div className="absolute inset-0">
              <PlateGhani progress={scrollYProgress} />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-[56%] bg-gradient-to-l from-[#0E0A06]/95 via-[#0E0A06]/78 to-transparent"
            />
            <div className="psk-cinema-copy absolute inset-0 z-10 mx-auto flex h-full max-w-[1440px] items-center justify-end pl-10 pr-40 lg:pl-28 lg:pr-48">
              <div className="w-full max-w-[460px] space-y-6">
                <div className="flex items-center gap-3.5">
                  <span className="h-[2px] w-10 bg-[#E8A93B]" />
                  <span className="font-story-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#F2BE5C]">
                    Chapter 02 — The Ghani
                  </span>
                </div>
                <h2 className="font-story-display font-light text-[clamp(3rem,5.2vw,4.75rem)] leading-[1.04] tracking-[-0.025em] text-[#FCF8EE]">
                  Slow wooden <em className="block font-light italic text-[#F2BE5C]">ghani.</em>
                </h2>
                <p className="font-story-sans max-w-[400px] text-[18px] leading-[1.6] text-[#F5ECD6]/80">
                  A rotating pestle inside a Vagai wood mortar crushes seeds at low RPM, keeping extraction temperatures strictly below 45°C.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {['Low temperature', 'Wood ghani'].map((fact) => (
                    <span
                      key={fact}
                      className="inline-flex items-center gap-2 rounded-full border border-[#FCF8EE]/28 bg-[#0E0A06]/45 px-4 py-2 font-story-sans text-[14px] text-[#FCF8EE]"
                    >
                      <img src={dotFactSvg} alt="" aria-hidden="true" width={6} height={6} />
                      {fact}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* 4. CHAPTER 03 — THE SLOW PRESS (50 - 70%, Left-aligned copy) */}
          <motion.div
            style={{ opacity: pressOpacity }}
            inert={progressValue < 0.5 || progressValue >= 0.7}
            className={cn(
              'absolute inset-0 will-change-[opacity]',
              (progressValue < 0.47 || progressValue > 0.74) && 'pointer-events-none'
            )}
          >
            <div className="absolute inset-0">
              <PlatePress progress={scrollYProgress} />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-[60%] bg-gradient-to-r from-[#0E0A06]/95 via-[#0E0A06]/72 to-transparent"
            />
            <div className="psk-cinema-copy absolute inset-0 z-10 mx-auto flex h-full max-w-[1440px] items-center px-10 lg:px-20">
              <div className="max-w-[640px] space-y-6">
                <div className="flex items-center gap-3.5">
                  <span className="h-[2px] w-10 bg-[#E8A93B]" />
                  <span className="font-story-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#F2BE5C]">
                    Chapter 03 — The Slow Press
                  </span>
                </div>
                <h2 className="font-story-display font-light text-[clamp(3.25rem,5.8vw,5.25rem)] leading-[1.03] tracking-[-0.025em] text-[#FCF8EE]">
                  <span className="block">Golden trickle,</span>
                  <span>
                    zero <em className="font-light italic text-[#F2BE5C]">solvents.</em>
                  </span>
                </h2>
                <p className="font-story-sans max-w-[500px] text-[18px] lg:text-[20px] leading-[1.6] text-[#F5ECD6]/80">
                  Freshly pressed oil rests undisturbed for 48 hours so fine seed sediment settles naturally — never bleached, never deodorized.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {['Below 45°C', '48h settled', '0% chemicals'].map((fact) => (
                    <span
                      key={fact}
                      className="inline-flex items-center gap-2 rounded-full border border-[#FCF8EE]/28 bg-[#0E0A06]/45 px-4 py-2 font-story-sans text-[14px] text-[#FCF8EE]"
                    >
                      <img src={dotFactSvg} alt="" aria-hidden="true" width={6} height={6} />
                      {fact}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* 5. CHAPTER 04 — THE BOTTLE (70 - 88%, Right-aligned copy + From price) */}
          <motion.div
            style={{ opacity: bottleOpacity }}
            inert={progressValue < 0.7 || progressValue >= 0.88}
            className={cn(
              'absolute inset-0 will-change-[opacity]',
              (progressValue < 0.67 || progressValue > 0.92) && 'pointer-events-none'
            )}
          >
            <div className="absolute inset-0">
              <PlateBottle progress={scrollYProgress} />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-[56%] bg-gradient-to-l from-[#0E0A06]/95 via-[#0E0A06]/78 to-transparent"
            />
            <div className="psk-cinema-copy absolute inset-0 z-10 mx-auto flex h-full max-w-[1440px] items-center justify-end pl-10 pr-40 lg:pl-28 lg:pr-48">
              <div className="w-full max-w-[460px] space-y-6">
                <div className="flex items-center gap-3.5">
                  <span className="h-[2px] w-10 bg-[#E8A93B]" />
                  <span className="font-story-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#F2BE5C]">
                    Chapter 04 — The Bottle
                  </span>
                </div>
                <h2 className="font-story-display font-light text-[clamp(3rem,5.2vw,4.75rem)] leading-[1.04] tracking-[-0.025em] text-[#FCF8EE]">
                  <span className="block">Small-batch</span>
                  <span>
                    sealed <em className="font-light italic text-[#F2BE5C]">fresh.</em>
                  </span>
                </h2>
                <p className="font-story-sans max-w-[400px] text-[18px] leading-[1.6] text-[#F5ECD6]/80">
                  Filtered through fine muslin and bottled in 1 litre packs directly at our Adur mill.
                </p>
                <div className="flex items-center gap-5 pt-2">
                  <button
                    type="button"
                    onClick={exploreShop}
                    className="inline-flex items-center justify-center rounded-full bg-[#E8A93B] px-7 py-[18px] font-story-sans text-[15px] font-semibold leading-none tracking-[0.15px] text-[#0E0A06] transition-transform duration-200 hover:bg-[#F2BE5C] active:scale-[0.98] cursor-pointer"
                  >
                    Shop the oils
                  </button>
                  <div>
                    <p className="font-story-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B3A488]">
                      FROM
                    </p>
                    <p className="font-story-display text-[22px] font-semibold leading-[1.2] text-[#FCF8EE]">
                      ₹240 / litre
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Cream transition veil at 88-100% leading seamlessly into S6 Shop */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: creamFadeOpacity }}
            className="pointer-events-none absolute inset-0 z-20 bg-[#FCF8EE]"
          />

          {/* ============================================================
              OVERLAY CHROME: Video HUD + Chapter Rail + Scroll Hint + Address
             ============================================================ */}
          <motion.div
            style={{ opacity: chromeOpacity }}
            inert={progressValue >= 0.93}
            className="pointer-events-none absolute inset-0 z-30 mx-auto max-w-[1440px]"
          >
            {/* Right-edge Chapter Rail */}
            <nav
              aria-label="Story chapters"
              className="pointer-events-auto absolute right-3 lg:right-6 top-1/2 -translate-y-1/2 flex flex-col gap-3 rounded-2xl bg-[#0E0A06]/70 px-4 py-5 backdrop-blur-sm"
            >
              {RAIL_ITEMS.map((item, idx) => {
                const isActive = activeRailIndex === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleRailClick(item)}
                    aria-current={isActive ? 'step' : undefined}
                    className="group flex items-center gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A93B] rounded-sm"
                  >
                    <span className="flex h-3 w-3 items-center justify-center">
                      <span
                        className={cn(
                          'rounded-full transition-all duration-300',
                          isActive
                            ? 'h-3 w-3 bg-[#F2BE5C] shadow-[0_0_12px_rgba(242,190,92,0.75)]'
                            : 'h-2 w-2 bg-[#FCF8EE]/35 group-hover:bg-[#FCF8EE]/70'
                        )}
                      />
                    </span>
                    <span
                      className={cn(
                        'font-story-sans text-[12px] font-medium tracking-[0.24px] whitespace-pre transition-colors duration-200',
                        isActive
                          ? 'text-[#F2BE5C]'
                          : 'text-[#FCF8EE]/50 group-hover:text-[#FCF8EE]/85'
                      )}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
              {cinematicEnabled && (
                <button type="button" onClick={() => { setAutoPlaying(false); setCinematicEnabled(false); window.scrollTo({ top: 0, behavior: 'instant' }); }} className="font-story-sans text-xs text-[#FCF8EE]/80 hover:text-[#F2BE5C] text-left cursor-pointer">Reduce motion</button>
              )}
            </nav>

            {/* Bottom-left Video HUD */}
            <div className="pointer-events-auto absolute bottom-7 left-10 lg:left-20 flex items-center gap-3.5 rounded-full border border-[#FCF8EE]/22 bg-[#0E0A06]/65 py-2.5 pl-2.5 pr-5 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setAutoPlaying((p) => !p)}
                aria-label={autoPlaying ? 'Pause story scrub' : 'Auto-play story scrub'}
                className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#E8A93B] text-[#0E0A06] transition-transform hover:scale-105 cursor-pointer"
              >
                {autoPlaying ? (
                  <span className="flex gap-1">
                    <span className="h-3 w-1 rounded-xs bg-[#0E0A06]" />
                    <span className="h-3 w-1 rounded-xs bg-[#0E0A06]" />
                  </span>
                ) : (
                  <img src={iconPlaySvg} alt="" aria-hidden="true" width={12} height={14} className="ml-0.5" />
                )}
              </button>
              <span className="font-story-sans text-[12px] font-medium tracking-[0.24px] text-[#FCF8EE] whitespace-nowrap">
                {autoPlaying ? 'PLAYING STORY' : 'SCROLL TO SCRUB'}
              </span>
              <div className="relative h-1 w-[120px] overflow-hidden rounded-[2px] bg-[#FCF8EE]/25">
                <motion.div
                  style={{ width: hudBarWidth }}
                  className="absolute inset-y-0 left-0 bg-[#E8A93B]"
                />
              </div>
              <span className="font-story-sans text-[12px] font-medium tracking-[0.24px] text-[#B3A488] tabular-nums whitespace-nowrap">
                {formatSeconds(videoSeconds)} / 00:48
              </span>
            </div>

            {/* Bottom-center Scroll cue (Hero only) */}
            {progressValue < 0.08 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2.5">
                <span className="font-story-sans text-[12px] font-medium tracking-[0.24px] text-[#FCF8EE]/70">
                  SCROLL
                </span>
                <span className="h-11 w-[1.5px] bg-gradient-to-b from-[#F2BF5C] to-transparent" />
              </div>
            )}

            {/* Bottom-right Adur contact */}
            <p className="absolute bottom-8 right-10 lg:right-20 font-story-sans text-[12px] font-medium tracking-[0.24px] text-[#B3A488] whitespace-nowrap">
              Adur Market Rd · +91 96631 36842
            </p>
          </motion.div>
        </div>
      </section>

      {/* ============================================================
          MOBILE HERO & STORY PANEL (< md) — matches M1..M4 Figma screens
         ============================================================ */}
      <section className={cn('bg-[#0E0A06] text-[#FCF8EE]', !staticMode && 'md:hidden')}>
        {/* M1 · Mobile Hero */}
        <div className="relative min-h-[100svh] flex flex-col justify-end overflow-hidden px-6 pb-9 pt-24 md:justify-center md:px-16 lg:px-20">
          <div className="absolute inset-0">
            <PlateHero progress={scrollYProgress} />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-[#0E0A06] via-[#0E0A06]/85 to-transparent md:inset-y-0 md:left-0 md:right-auto md:h-full md:w-[68%] md:bg-gradient-to-r"
          />

          {/* Right-edge chapter dots (M1) */}
          <div className="absolute right-4 top-[38%] flex flex-col gap-2" aria-hidden="true">
            <span className="h-6 w-1 rounded-full bg-[#E8A93B]" />
            <span className="h-1 w-1 rounded-full bg-[#FCF8EE]/40" />
            <span className="h-1 w-1 rounded-full bg-[#FCF8EE]/40" />
            <span className="h-1 w-1 rounded-full bg-[#FCF8EE]/40" />
            <span className="h-1 w-1 rounded-full bg-[#FCF8EE]/40" />
          </div>

          <div className="relative z-10 space-y-4 md:max-w-[680px] md:space-y-6">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#E8A93B]" />
              <span className="font-story-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F2BE5C]">
                Cold-pressed · Adur
              </span>
            </div>

            <h1 className="font-story-display font-light text-[3rem] md:text-[clamp(3.75rem,7.2vw,7rem)] leading-[1.04] tracking-[-0.025em] text-[#FCF8EE]">
              Pressed slow.
              <br />
              Poured <em className="italic text-[#F2BE5C]">golden.</em>
            </h1>

            <p className="font-story-sans text-[15px] md:text-lg max-w-lg leading-[1.55] text-[#F5ECD6]/80">
              Traditional groundnut, coconut, sesame and mustard oils — unrefined, chemical-free and extracted in a wooden ghani at our unit in Adur.
            </p>

            <button
              type="button"
              onClick={exploreShop}
              className="w-full md:w-auto md:px-7 rounded-full bg-[#E8A93B] py-4 font-story-sans text-[15px] font-semibold text-[#0E0A06] active:scale-[0.99]"
            >
              Explore the oils
            </button>

            {staticMode && (
              <button type="button" onClick={() => { setCinematicEnabled(true); window.scrollTo({ top: 0, behavior: 'instant' }); }} className="hidden md:inline-flex md:ml-4 rounded-full border border-[#FCF8EE]/50 px-6 py-4 font-story-sans text-sm text-[#FCF8EE] hover:border-[#F2BE5C]">Enable cinematic story</button>
            )}

            <a
              href="#mobile-story-panel"
              className="block pt-1 font-story-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B3A488]"
            >
              SCROLL TO BEGIN ↓
            </a>
          </div>
        </div>

        {/* M2–M4 · Mobile Story Bottom-Sheet Stage */}
        <div id="mobile-story-panel" className="relative bg-[#0E0A06]">
          <div className="relative h-[440px] w-full overflow-hidden">
            <motion.figure key={mobileChapterIdx} className="h-full" initial={prefersReducedMotion ? false : { opacity: 0.35, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: prefersReducedMotion ? 0 : 0.5, ease: EASE_OUT_EXPO }}>
              {mobileChapterIdx === 0 && <PlateSeeds progress={scrollYProgress} />}
              {mobileChapterIdx === 1 && <PlateGhani progress={scrollYProgress} mobileCenter />}
              {mobileChapterIdx === 2 && <PlatePress progress={scrollYProgress} mobileCenter />}
              {mobileChapterIdx === 3 && <PlateBottle progress={scrollYProgress} mobileCenter />}
            </motion.figure>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0E0A06] to-transparent"
            />

            {/* Right-edge 5 chapter dots */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-10">
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Story chapter ${idx + 1}`}
                  onClick={() => setMobileChapterIdx(idx)}
                  className={cn(
                    'w-1 rounded-full transition-all',
                    mobileChapterIdx === idx ? 'h-6 bg-[#E8A93B]' : 'h-1.5 bg-[#FCF8EE]/45'
                  )}
                />
              ))}
              <button
                type="button"
                aria-label="Jump to shop"
                onClick={exploreShop}
                className="h-1.5 w-1 rounded-full bg-[#FCF8EE]/45"
              />
            </div>
          </div>

          {/* Rounded-top Bottom Sheet (M2–M4) */}
          <div className="relative z-10 -mt-10 rounded-t-[28px] border-t border-[#FCF8EE]/12 bg-[#15100A] px-6 pb-8 pt-3">
            <div className="mx-auto mb-6 h-1 w-10 rounded-full bg-[#FCF8EE]/25" />

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-7 bg-[#E8A93B]" />
                <span className="font-story-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F2BE5C]">
                  {mobileActiveChapter.eyebrow}
                </span>
              </div>

              <h2 className="font-story-display font-light text-[2.25rem] leading-[1.06] tracking-[-0.02em] text-[#FCF8EE]">
                {mobileActiveChapter.headlineLines.join(' ')}{' '}
                <em className="italic text-[#F2BE5C]">{mobileActiveChapter.headlineAccent}</em>
              </h2>

              <p className="font-story-sans text-[15px] leading-[1.58] text-[#F5ECD6]/80">
                {mobileActiveChapter.body}
              </p>

              <div className="flex flex-wrap gap-2">
                {mobileActiveChapter.facts.map((fact) => (
                  <span
                    key={fact}
                    className="inline-flex items-center gap-2 rounded-full border border-[#FCF8EE]/25 bg-[#0E0A06]/40 px-3.5 py-2 font-story-sans text-[13px] text-[#FCF8EE]"
                  >
                    <img src={dotFactSvg} alt="" aria-hidden="true" width={6} height={6} />
                    {fact}
                  </span>
                ))}
              </div>

              {/* 5-segment mobile scrub bar & chapter switcher */}
              <div className="pt-4 space-y-3">
                <div className="grid grid-cols-5 gap-1.5">
                  {[0, 1, 2, 3, 4].map((segIdx) => (
                    <button
                      key={segIdx}
                      type="button"
                      aria-label={segIdx < 4 ? `Chapter ${segIdx + 1}` : 'Shop'}
                      onClick={() => (segIdx < 4 ? setMobileChapterIdx(segIdx) : exploreShop())}
                      className={cn(
                        'h-[3px] rounded-full transition-colors',
                        segIdx <= mobileChapterIdx ? 'bg-[#E8A93B]' : 'bg-[#FCF8EE]/20'
                      )}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between font-story-sans text-[12px] font-medium text-[#B3A488]">
                  <span>{mobileActiveChapter.mobileIndex}</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={mobileChapterIdx === 0}
                      onClick={() => setMobileChapterIdx((i) => Math.max(0, i - 1))}
                      className="text-[#FCF8EE] disabled:opacity-35"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        mobileChapterIdx < 3
                          ? setMobileChapterIdx((i) => i + 1)
                          : exploreShop()
                      }
                      className="text-[#F2BE5C] font-semibold"
                    >
                      {mobileChapterIdx < 3 ? 'Next →' : 'Shop →'}
                    </button>
                  </div>
                  <span className="tabular-nums">{mobileActiveChapter.mobileTime}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
