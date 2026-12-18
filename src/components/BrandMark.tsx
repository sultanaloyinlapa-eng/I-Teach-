import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'h-7 w-7' }) => (
  <img
    src="/pwa-192x192.png?v=4"
    alt=""
    aria-hidden="true"
    referrerPolicy="no-referrer"
    className={`${className} rounded-lg object-cover shadow-sm ring-1 ring-emerald-400/35`}
  />
);
