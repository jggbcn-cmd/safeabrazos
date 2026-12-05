import React from 'react';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-8 h-8' }) => {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Archival editorial seal */}
      <circle
        cx="18"
        cy="18"
        r="16.25"
        fill="#F2EFE9"
        stroke="#1C1917"
        strokeOpacity="0.22"
        strokeWidth="1.25"
      />
      {/* Left figure & embracing arc (Ink) */}
      <circle cx="13.5" cy="10.25" r="2.1" fill="#1C1917" />
      <path
        d="M11.5 26.5C10.5 20.5 11.75 15.25 16.5 14.75C19.5 14.45 21.75 15.9 23.25 18"
        stroke="#1C1917"
        strokeWidth="2.15"
        strokeLinecap="round"
      />
      {/* Right figure & embracing arc (Deep Garnet) */}
      <circle cx="22.5" cy="11.25" r="2.1" fill="#881337" />
      <path
        d="M24.5 26.5C25.5 20.75 24.25 16.25 19.75 16.75C16.75 17.05 14.25 18.6 12.75 20.75"
        stroke="#881337"
        strokeWidth="2.15"
        strokeLinecap="round"
      />
    </svg>
  );
};
