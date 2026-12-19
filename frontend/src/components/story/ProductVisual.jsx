import React, { useState } from 'react';
import { OilBottleArt } from './OilBottleArt';

export function ProductVisual({ src, alt, category, className = '' }) {
  const [failedSource, setFailedSource] = useState(null);
  const showPhoto = src && !src.includes('images.unsplash.com') && failedSource !== src;
  if (showPhoto) {
    return <img src={src} alt={alt} className={className} onError={() => setFailedSource(src)} />;
  }
  return <div role="img" aria-label={alt} className={`flex items-center justify-center overflow-hidden bg-[#f2e1bd] ${className}`}>
    <OilBottleArt category={category} className="h-[90%] w-auto max-w-[72%]" />
  </div>;
}
