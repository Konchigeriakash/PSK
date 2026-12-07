import React, { useId } from 'react';

const BOTTLE_PALETTES = {
  GROUNDNUT: {
    body: '#D99326',
    highlight: '#F4C45E',
    deep: '#9E6210',
    shoulder: '#E8A93B',
  },
  COCONUT: {
    body: '#E8E0C8',
    highlight: '#F8F4E6',
    deep: '#C6B999',
    shoulder: '#EFE9D6',
  },
  SESAME: {
    body: '#BD7818',
    highlight: '#DE9D3B',
    deep: '#7E4A09',
    shoulder: '#CE8823',
  },
  MUSTARD: {
    body: '#C7AE24',
    highlight: '#E5CE4E',
    deep: '#8F7B0E',
    shoulder: '#D4BC32',
  },
  SUNFLOWER: {
    body: '#E8BC38',
    highlight: '#F9DC75',
    deep: '#B08716',
    shoulder: '#F0C84B',
  },
  OTHER: {
    body: '#C58519',
    highlight: '#E8A93B',
    deep: '#85530C',
    shoulder: '#D49424',
  },
};

/**
 * Illustrated 1L oil bottle matching the Figma Product Card component (node 3:158).
 */
export function OilBottleArt({ category = 'GROUNDNUT', className = 'w-28 h-48' }) {
  const palette = BOTTLE_PALETTES[category] || BOTTLE_PALETTES.GROUNDNUT;
  const uid = useId();
  const gradId = `bottle-grad-${category.toLowerCase()}-${uid}`;

  return (
    <svg
      viewBox="0 0 140 230"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="30" y1="54" x2="110" y2="206" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.highlight} />
          <stop offset="52%" stopColor={palette.body} />
          <stop offset="100%" stopColor={palette.deep} />
        </linearGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="70" cy="215" rx="46" ry="7" fill="#15100A" fillOpacity="0.18" />

      {/* Cap */}
      <rect x="55" y="14" width="30" height="16" rx="4" fill="#20180F" />
      <rect x="57" y="16" width="26" height="4" rx="2" fill="#3A2D1E" />

      {/* Neck & Collar */}
      <path d="M58 30H82V42L96 58C101 64 104 71 104 79V194C104 202.837 96.8366 210 88 210H52C43.1634 210 36 202.837 36 194V79C36 71 39 64 44 58L58 42V30Z" fill={`url(#${gradId})`} stroke="#15100A" strokeOpacity="0.16" strokeWidth="1.5" />

      {/* Neck ring */}
      <rect x="56" y="37" width="28" height="4" rx="2" fill="#15100A" fillOpacity="0.35" />

      {/* Glass specular highlight */}
      <path
        d="M46 72C46 66 50 60 55 55V194C50 194 46 190 46 184V72Z"
        fill="#FFFFFF"
        fillOpacity="0.22"
      />

      {/* Label card */}
      <rect x="47" y="96" width="46" height="68" rx="6" fill="#FCF8EE" />
      <rect x="47.5" y="96.5" width="45" height="67" rx="5.5" stroke="#15100A" strokeOpacity="0.08" />

      {/* Leaf emblem on label */}
      <circle cx="70" cy="114" r="9" fill="#4E6F34" />
      <path d="M70 108.5C73.2 110.4 73.7 114.6 70 119.5C66.3 114.6 66.8 110.4 70 108.5Z" fill="#FCF8EE" fillOpacity="0.92" />
      <path d="M70 110.5V118.5" stroke="#4E6F34" strokeWidth="1.1" strokeLinecap="round" />

      {/* Label typography rules */}
      <rect x="55" y="130" width="30" height="3.2" rx="1.6" fill="#15100A" />
      <rect x="59" y="137" width="22" height="2" rx="1" fill="#7A6A52" fillOpacity="0.65" />
      <rect x="56" y="147" width="28" height="7" rx="3.5" fill={palette.shoulder} />
    </svg>
  );
}
