import React from 'react';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'h-8 sm:h-9' }) => {
  return (
    <img
      src="/assets/aistudio/logo_safeabrazos_4b529fdc.png"
      alt=""
      aria-hidden="true"
      className={`${className} w-auto object-contain block shrink-0`}
    />
  );
};
