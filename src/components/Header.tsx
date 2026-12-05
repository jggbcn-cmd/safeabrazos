import React from 'react';
import type { TranslationBundle } from '../i18n/translations';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  t: TranslationBundle;
  onNavigate: (sectionId: string) => void;
  onOpenTracking: () => void;
  onOpenReport: () => void;
  trackingCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  t,
  onNavigate,
  onOpenTracking,
  onOpenReport,
  trackingCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E6E1D6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand lockup (emblem + wordmark) */}
        <a
          href="#inici"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('inici');
          }}
          className="inline-flex items-center gap-2.5 font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#881337]"
        >
          <BrandLogo className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
          <span>{t.brandName}</span>
        </a>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]"
        >
          <a
            href="#noticies"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('noticies');
            }}
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            {t.nav.news}
          </a>
          <a
            href="#mapa-espais"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('mapa-espais');
            }}
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            {t.nav.map}
          </a>
          <a
            href="#protocols"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('protocols');
            }}
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            {t.nav.protocols}
          </a>
          <button
            type="button"
            onClick={onOpenTracking}
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            {trackingCount > 0 ? `${t.nav.tracking} (${trackingCount})` : t.nav.tracking}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenReport}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#881337] hover:bg-[#6B0F2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#881337]"
          >
            {t.nav.reportCta}
          </button>
        </div>
      </div>
    </header>
  );
};
