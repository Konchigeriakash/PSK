import React, { useState } from 'react';
import { motion } from 'motion/react';

// 8x8 Pixel-mosaic golden oil drop + wooden ghani seal
const PIXEL_MAP = [
  [0, 0, 0, 1, 1, 0, 0, 0],
  [0, 0, 1, 2, 1, 1, 0, 0],
  [0, 1, 2, 2, 1, 1, 1, 0],
  [0, 1, 2, 1, 1, 3, 1, 0],
  [1, 1, 1, 1, 1, 3, 3, 1],
  [1, 1, 1, 1, 3, 3, 1, 1],
  [0, 1, 1, 3, 3, 1, 1, 0],
  [0, 0, 1, 1, 1, 1, 0, 0],
];

const FILL_BY_VAL = {
  1: '#d49b28', // pressed gold
  2: '#f6d67a', // oil highlight
  3: '#8c5927', // roasted timber
};

export function PixelBrandMark({ size = 36, className = '' }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className={className}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <rect x="2" y="2" width="76" height="76" rx="14" fill="#241910" stroke="#8c5927" strokeWidth="2.5" />
      {PIXEL_MAP.map((row, r) =>
        row.map((val, c) => {
          if (!val) return null;
          const x = 12 + c * 7;
          const y = 12 + r * 7;
          return (
            <motion.rect
              key={`${r}-${c}`}
              x={x}
              y={y}
              width="6"
              height="6"
              rx="1"
              fill={FILL_BY_VAL[val]}
              animate={
                hovered
                  ? {
                      scale: [1, 1.18, 1],
                      opacity: [0.9, 1, 0.9],
                    }
                  : { scale: 1, opacity: 1 }
              }
              transition={{
                duration: 0.45,
                delay: (r + c) * 0.025,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          );
        })
      )}
    </motion.svg>
  );
}
