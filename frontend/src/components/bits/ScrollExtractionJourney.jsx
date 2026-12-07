import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { Theme } from '@astryxdesign/core/theme';
import { themes, defaultThemeSlug } from '@/astryx-themes';
import { PixelOilMatrix } from '@/components/pixel/PixelOilMatrix';
import { DecryptedText } from '@/components/bits/ReactBits';
import { Droplets, Flame, Filter, PackageCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

const STAGES = [
  {
    id: '01',
    title: 'Sun-cured whole seeds',
    detail:
      'Single-origin groundnuts, sulfur-free copra, sesame, and mustard seeds are cleaned and sun-dried to balance moisture before pressing.',
    metric: 'MOISTURE 6–8%',
    icon: Flame,
  },
  {
    id: '02',
    title: 'Slow wooden ghani press',
    detail:
      'A rotating pestle inside a Vagai wood mortar crushes seeds at low RPM, keeping extraction temperatures strictly below 45°C.',
    metric: 'TEMP < 45°C',
    icon: Droplets,
  },
  {
    id: '03',
    title: 'Natural gravity settling',
    detail:
      'Freshly pressed oil rests undisturbed in food-grade stainless tanks for 48 hours so fine seed sediment settles without chemical bleaching.',
    metric: '0% SOLVENTS',
    icon: Filter,
  },
  {
    id: '04',
    title: 'Small-batch seal & dispatch',
    detail:
      'Unrefined oil is bottled in 1L food-safe packs and dispatched directly from Adur Market Rd with order tracking over WhatsApp.',
    metric: 'ADUR · 581101',
    icon: PackageCheck,
  },
];

export function ScrollExtractionJourney() {
  const sectionRef = useRef(null);
  const [focusedIndex, setFocusedIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.8', 'end 0.3'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  const oilGaugeHeight = useTransform(smoothProgress, [0, 1], ['16%', '100%']);

  return (
    <Theme theme={themes[defaultThemeSlug]} mode="dark">
      <section
        ref={sectionRef}
        aria-labelledby="extraction-heading"
        className="relative overflow-hidden bg-[#19120b] text-[#f7f0e4] py-20 md:py-28 border-y border-[#3b2c1d]"
      >
        <PixelOilMatrix variant="dark" cellSize={16} />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(25,18,11,0.92),rgba(25,18,11,0.72)_60%,rgba(25,18,11,0.95))]"
        />

        <div className="psk-container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d49b28]/35 bg-[#d49b28]/10 px-3 py-1 text-xs font-medium text-[#f0c76e]">
                <span className="h-2 w-2 rounded-xs bg-[#d49b28]" />
                <DecryptedText text="LAKDI GHANA EXTRACTION" />
              </div>

              <h2
                id="extraction-heading"
                className="font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-normal leading-[1.12] tracking-tight text-[#fdf9f2]"
              >
                Cold-pressed in Vagai wood, never refined with heat
              </h2>

              <p className="text-base leading-relaxed text-[#d4c3ad] max-w-md">
                Industrial expellers heat oil past 180°C and strip aroma with hexane. Our wooden press turns slowly at ambient heat so natural antioxidants stay intact.
              </p>

              <div className="rounded-xl border border-[#3b2c1d] bg-[#221910]/90 p-5 space-y-3">
                <div className="flex items-center justify-between text-xs font-code text-[#c9b396]">
                  <span>PRESSING PROGRESS</span>
                  <span className="text-[#f0c76e]">STAGE {STAGES[focusedIndex].id} / 04</span>
                </div>
                <div className="relative h-3 w-full overflow-hidden rounded-xs bg-[#130d08] border border-[#3b2c1d]">
                  <motion.div
                    style={{ width: oilGaugeHeight }}
                    className="h-full bg-[linear-gradient(90deg,#8c5927,#d49b28,#f3cb6c)]"
                  />
                </div>
                <p className="text-xs text-[#b39d82]">
                  {STAGES[focusedIndex].metric} — {STAGES[focusedIndex].title}
                </p>
              </div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {STAGES.map((stage, idx) => {
                const Icon = stage.icon;
                const isSelected = focusedIndex === idx;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setFocusedIndex(idx)}
                    onMouseEnter={() => setFocusedIndex(idx)}
                    className={cn(
                      'group text-left rounded-xl border p-6 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d49b28]',
                      isSelected
                        ? 'border-[#d49b28]/70 bg-[#2a1f14]/95 shadow-[0_0_0_1px_rgba(212,155,40,0.25)]'
                        : 'border-[#3b2c1d] bg-[#20170f]/85 hover:border-[#6e5235]'
                    )}
                  >
                    <div className="flex items-center justify-between mb-5">
                      <span className="font-code text-xs tracking-wider text-[#d49b28] border border-[#d49b28]/30 bg-[#d49b28]/10 px-2.5 py-1 rounded-sm">
                        {stage.id} · {stage.metric}
                      </span>
                      <div
                        className={cn(
                          'flex h-9 w-9 items-center justify-center rounded-lg border transition-colors',
                          isSelected
                            ? 'border-[#d49b28]/50 bg-[#d49b28]/20 text-[#f3cb6c]'
                            : 'border-[#3b2c1d] bg-[#19120b] text-[#b39d82]'
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>
                    <h3 className="font-heading text-xl font-medium text-[#fdf9f2] mb-2">
                      {stage.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#cbb9a1]">{stage.detail}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </Theme>
  );
}
