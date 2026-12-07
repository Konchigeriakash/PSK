import React from 'react';
import { motion, useTransform } from 'motion/react';
import plateHeroSvg from '@/assets/figma/plate-hero.svg';
import plateSeedsSvg from '@/assets/figma/plate-seeds.svg';

/**
 * Plate 1: Hero — Flowing golden oil stream & concentric pool (from Figma node 5:62)
 */
export function PlateHero({ className = '' }) {
  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#0E0A06] ${className}`}>
      <img
        src={plateHeroSvg}
        alt=""
        aria-hidden="true"
        className="h-full w-full object-cover object-center select-none pointer-events-none"
      />
      {/* Subtle warm ambient pulse over the golden pool */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute right-[8%] bottom-[8%] h-[34%] w-[46%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(232,169,59,0.22),transparent_70%)] blur-xl"
      />
    </div>
  );
}

/**
 * Plate 2: The Seed — Sun-dried seeds in warm light beam (from Figma node 5:410)
 */
export function PlateSeeds({ progress, className = '' }) {
  const parallaxX = useTransform(progress, [0.06, 0.34], ['8%', '-2%']);

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#0E0A06] ${className}`}>
      <motion.div
        style={{ x: parallaxX }}
        className="h-full w-[116%] -ml-[2%] will-change-transform"
      >
        <img
          src={plateSeedsSvg}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center select-none pointer-events-none"
        />
      </motion.div>
    </div>
  );
}

/**
 * Plate 3: The Wooden Ghani — Vagai wood mortar & slowly rotating pestle
 */
export function PlateGhani({ progress, className = '', mobileCenter = false }) {
  const platePanX = useTransform(progress, [0.28, 0.54], ['4%', '-8%']);
  const pestleAngle = useTransform(progress, [0.26, 0.54], [-14, 14]);

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#0E0A06] ${className}`}>
      <motion.div
        style={mobileCenter ? undefined : { x: platePanX }}
        className={mobileCenter ? 'h-full w-full' : 'h-full w-[112%] -ml-[6%] will-change-transform'}
      >
        <svg
          viewBox={mobileCenter ? '120 60 720 760' : '0 0 1440 900'}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ghani-bg" x1="0" y1="0" x2="1440" y2="900" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0E0A06" />
              <stop offset="55%" stopColor="#1B130B" />
              <stop offset="100%" stopColor="#0E0A06" />
            </linearGradient>
            <radialGradient id="ghani-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(460 560) rotate(90) scale(340 480)">
              <stop offset="0%" stopColor="#E8A93B" stopOpacity="0.28" />
              <stop offset="55%" stopColor="#8A5A2B" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0E0A06" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ghani-beam" x1="200" y1="0" x2="720" y2="900" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F2BE5C" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#F2BE5C" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="wood-body" x1="250" y1="380" x2="670" y2="790" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6D4420" />
              <stop offset="48%" stopColor="#4A2D14" />
              <stop offset="100%" stopColor="#261609" />
            </linearGradient>
            <linearGradient id="pestle-wood" x1="420" y1="120" x2="540" y2="520" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8A5A2B" />
              <stop offset="55%" stopColor="#5D3A1A" />
              <stop offset="100%" stopColor="#2E1B0B" />
            </linearGradient>
            <linearGradient id="oil-rim" x1="300" y1="420" x2="620" y2="420" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C58519" />
              <stop offset="50%" stopColor="#F7D58B" />
              <stop offset="100%" stopColor="#C58519" />
            </linearGradient>
          </defs>

          <rect width="1440" height="900" fill="url(#ghani-bg)" />
          <ellipse cx="460" cy="560" rx="520" ry="340" fill="url(#ghani-glow)" />
          <path d="M180 0H520L880 900H420L180 0Z" fill="url(#ghani-beam)" />

          {/* Floor shadow */}
          <ellipse cx="460" cy="770" rx="280" ry="36" fill="#070503" fillOpacity="0.85" />

          {/* Vagai Wooden Mortar (Ghani) */}
          <path
            d="M270 430C270 404 355 385 460 385C565 385 650 404 650 430L616 740C612 764 544 780 460 780C376 780 308 764 304 740L270 430Z"
            fill="url(#wood-body)"
          />
          {/* Wood grain rings */}
          <path d="M286 520C345 538 575 538 634 520" stroke="#221409" strokeWidth="4" strokeOpacity="0.55" />
          <path d="M294 610C350 628 570 628 626 610" stroke="#221409" strokeWidth="4" strokeOpacity="0.55" />
          <path d="M300 692C356 708 564 708 620 692" stroke="#1A0F07" strokeWidth="5" strokeOpacity="0.7" />

          {/* Mortar top cavity & glistening pressed oil rim */}
          <ellipse cx="460" cy="430" rx="190" ry="48" fill="#2A1A0C" stroke="url(#oil-rim)" strokeWidth="4" />
          <ellipse cx="460" cy="434" rx="146" ry="32" fill="#180E06" />
          <ellipse cx="460" cy="438" rx="126" ry="22" fill="#E8A93B" fillOpacity="0.55" />

          {/* Rotating Wooden Pestle (Lathe) driven by scroll */}
          <motion.g
            style={{
              rotate: pestleAngle,
              transformOrigin: '460px 440px',
            }}
          >
            <path
              d="M428 110C428 96 442 86 460 86C478 86 492 96 492 110L482 435C482 446 472 454 460 454C448 454 438 446 438 435L428 110Z"
              fill="url(#pestle-wood)"
            />
            <ellipse cx="460" cy="110" rx="32" ry="10" fill="#A9743D" />
            {/* Oil sheen on pestle base */}
            <path d="M439 360L481 360L482 435C482 446 472 454 460 454C448 454 438 446 438 435L439 360Z" fill="#E8A93B" fillOpacity="0.32" />
            {/* Horizontal lever arm */}
            <path d="M482 220L710 268C722 271 728 282 724 294C720 305 708 310 697 307L478 260V220Z" fill="#5B391A" />
          </motion.g>

          {/* Warm golden spout drip on left side */}
          <path d="M292 548C292 548 258 564 258 608C258 652 260 725 260 725" stroke="#E8A93B" strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="260" cy="752" rx="44" ry="12" fill="#E8A93B" fillOpacity="0.6" />

          {/* Subtle warm floating motes */}
          <circle cx="670" cy="360" r="5" fill="#F2BE5C" fillOpacity="0.45" />
          <circle cx="330" cy="270" r="4" fill="#F7D58B" fillOpacity="0.35" />
          <circle cx="590" cy="190" r="6" fill="#C9A064" fillOpacity="0.35" />
          <circle cx="210" cy="470" r="4" fill="#E8A93B" fillOpacity="0.4" />
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * Plate 4: The Slow Press — Oil stream scaleY & settling vessel fill tied to scroll
 */
export function PlatePress({ progress, className = '', mobileCenter = false }) {
  const streamScaleY = useTransform(progress, [0.48, 0.72], [0.25, 1]);
  const fillScaleY = useTransform(progress, [0.48, 0.72], [0.18, 0.84]);

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#0E0A06] ${className}`}>
      <svg
        viewBox={mobileCenter ? '660 60 740 760' : '0 0 1440 900'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="press-bg" x1="0" y1="0" x2="1440" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0E0A06" />
            <stop offset="60%" stopColor="#17110A" />
            <stop offset="100%" stopColor="#0E0A06" />
          </linearGradient>
          <radialGradient id="press-halo" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(1030 560) rotate(90) scale(340 420)">
            <stop offset="0%" stopColor="#E8A93B" stopOpacity="0.3" />
            <stop offset="60%" stopColor="#C58519" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#0E0A06" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="stream-grad" x1="1030" y1="0" x2="1030" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F7D58B" />
            <stop offset="50%" stopColor="#E8A93B" />
            <stop offset="100%" stopColor="#C58519" />
          </linearGradient>
          <linearGradient id="jar-glass" x1="870" y1="360" x2="1190" y2="780" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FCF8EE" stopOpacity="0.14" />
            <stop offset="50%" stopColor="#FCF8EE" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#FCF8EE" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="oil-fill" x1="880" y1="440" x2="1180" y2="770" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2BE5C" />
            <stop offset="45%" stopColor="#E8A93B" />
            <stop offset="100%" stopColor="#9C6410" />
          </linearGradient>
          <clipPath id="jar-clip">
            <rect x="886" y="388" width="288" height="378" rx="34" />
          </clipPath>
        </defs>

        <rect width="1440" height="900" fill="url(#press-bg)" />
        <ellipse cx="1030" cy="560" rx="440" ry="340" fill="url(#press-halo)" />

        {/* Diagonal warm light */}
        <path d="M740 0H1120L1420 900H940L740 0Z" fill="#F2BE5C" fillOpacity="0.06" />

        {/* Pouring golden stream tied to scroll */}
        <motion.rect
          x="1020"
          y="0"
          width="20"
          height="520"
          rx="10"
          fill="url(#stream-grad)"
          style={{ scaleY: streamScaleY, transformOrigin: '1030px 0px' }}
        />

        {/* Settling tank shadow */}
        <ellipse cx="1030" cy="786" rx="190" ry="26" fill="#060402" fillOpacity="0.9" />

        {/* Settling Jar Oil Fill tied to scroll */}
        <g clipPath="url(#jar-clip)">
          <motion.rect
            x="886"
            y="388"
            width="288"
            height="378"
            fill="url(#oil-fill)"
            style={{ scaleY: fillScaleY, transformOrigin: '1030px 766px' }}
          />
          {/* Subtle golden surface ripples */}
          <ellipse cx="1030" cy="555" rx="130" ry="14" fill="#F7D58B" fillOpacity="0.28" />
        </g>

        {/* Glass vessel outer frame */}
        <rect
          x="882"
          y="384"
          width="296"
          height="386"
          rx="36"
          fill="url(#jar-glass)"
          stroke="#FCF8EE"
          strokeOpacity="0.26"
          strokeWidth="2.5"
        />
        {/* Rim */}
        <ellipse cx="1030" cy="384" rx="140" ry="18" fill="#1D150D" stroke="#FCF8EE" strokeOpacity="0.3" strokeWidth="2" />
        {/* Glass reflection */}
        <path d="M912 426V726" stroke="#FCF8EE" strokeOpacity="0.22" strokeWidth="8" strokeLinecap="round" />

        {/* Oil droplets */}
        <circle cx="998" cy="322" r="4.5" fill="#F7D58B" fillOpacity="0.7" />
        <circle cx="1062" cy="276" r="3.5" fill="#E8A93B" fillOpacity="0.6" />
        <circle cx="1044" cy="348" r="3" fill="#F2BE5C" fillOpacity="0.8" />
      </svg>
    </div>
  );
}

/**
 * Plate 5: The Bottle — Parvati Shankar 1L amber glass bottle rising & scaling 0.92 -> 1
 */
export function PlateBottle({ progress, className = '', mobileCenter = false }) {
  const bottleScale = useTransform(progress, [0.68, 0.88], [0.92, 1]);
  const bottleY = useTransform(progress, [0.68, 0.88], [24, 0]);

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#0E0A06] ${className}`}>
      <svg
        viewBox={mobileCenter ? '120 90 680 720' : '0 0 1440 900'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bottle-stage-bg" x1="0" y1="0" x2="1440" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0E0A06" />
            <stop offset="50%" stopColor="#1A120A" />
            <stop offset="100%" stopColor="#0E0A06" />
          </linearGradient>
          <radialGradient id="bottle-halo" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(460 470) rotate(90) scale(360 360)">
            <stop offset="0%" stopColor="#F2BE5C" stopOpacity="0.34" />
            <stop offset="48%" stopColor="#C58519" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#0E0A06" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hero-bottle-glass" x1="340" y1="220" x2="580" y2="760" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F7D58B" />
            <stop offset="42%" stopColor="#E8A93B" />
            <stop offset="100%" stopColor="#9A6010" />
          </linearGradient>
        </defs>

        <rect width="1440" height="900" fill="url(#bottle-stage-bg)" />
        <circle cx="460" cy="470" r="380" fill="url(#bottle-halo)" />

        {/* Pedestal shadow */}
        <ellipse cx="460" cy="774" rx="170" ry="22" fill="#060402" fillOpacity="0.9" />

        <motion.g
          style={{
            scale: bottleScale,
            y: bottleY,
            transformOrigin: '460px 500px',
          }}
        >
          {/* Cap */}
          <rect x="415" y="138" width="90" height="46" rx="10" fill="#20180F" stroke="#F2BE5C" strokeOpacity="0.35" strokeWidth="2" />
          <rect x="422" y="146" width="76" height="10" rx="5" fill="#3D2E1E" />

          {/* Bottle silhouette */}
          <path
            d="M424 184H496V224L548 278C565 296 574 320 574 345V712C574 740.719 550.719 764 522 764H398C369.281 764 346 740.719 346 712V345C346 320 355 296 372 278L424 224V184Z"
            fill="url(#hero-bottle-glass)"
          />

          {/* Glass reflection */}
          <path
            d="M374 328C374 308 386 290 404 275V720C386 716 374 702 374 684V328Z"
            fill="#FFFFFF"
            fillOpacity="0.24"
          />

          {/* Parvati Shankar Cream Label */}
          <rect x="380" y="384" width="160" height="232" rx="16" fill="#FCF8EE" />
          <rect x="382" y="386" width="156" height="228" rx="14" stroke="#E8A93B" strokeOpacity="0.35" strokeWidth="2" />

          {/* Label leaf seal */}
          <circle cx="460" cy="446" r="28" fill="#4E6F34" />
          <path d="M460 428C471 434.5 473 449 460 464C447 449 449 434.5 460 428Z" fill="#FCF8EE" />
          <path d="M460 434V460" stroke="#4E6F34" strokeWidth="2.5" strokeLinecap="round" />

          {/* Label lines */}
          <rect x="406" y="494" width="108" height="10" rx="5" fill="#15100A" />
          <rect x="422" y="514" width="76" height="6" rx="3" fill="#7A6A52" fillOpacity="0.65" />
          <rect x="408" y="544" width="104" height="24" rx="12" fill="#E8A93B" />
          <rect x="434" y="582" width="52" height="5" rx="2.5" fill="#7A6A52" fillOpacity="0.45" />
        </motion.g>
      </svg>
    </div>
  );
}
