import React from 'react';
import { PhoneCall } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';

export const ProtocolsSection: React.FC<{
  t: TranslationBundle;
  onOpenReport: () => void;
}> = ({ t, onOpenReport }) => {
  return (
    <section id="protocols" className="py-16 border-b border-[#E6E1D6] bg-[#FBF9F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs uppercase tracking-widest text-[#881337] font-medium">
              {t.protocols.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              {t.protocols.heading}
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed">{t.protocols.description}</p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {t.pillars.map((pillar) => (
              <div
                key={pillar.index}
                className="p-6 bg-white border border-[#E6E1D6] space-y-2.5"
              >
                <p className="font-mono text-xs text-[#881337] font-medium tabular-nums">
                  {pillar.index}
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#1C1917]">{pillar.title}</h3>
                <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency & Institutional Helplines */}
        <div className="p-6 sm:p-8 bg-[#F2EFE9] border border-[#D6CEBE] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#881337]">
              <PhoneCall className="w-4 h-4" />
              {t.protocols.urgentLabel}
            </div>
            <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
              {t.protocols.urgentHeading}
            </h3>
            <p className="text-xs text-[#57534E] leading-relaxed">{t.protocols.urgentBody}</p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {t.helplines.map((line) => (
              <div key={line.contact} className="bg-white border border-[#E6E1D6] p-4 space-y-1.5">
                <p className="font-mono text-xl sm:text-2xl font-semibold text-[#881337] tabular-nums">
                  {line.contact}
                </p>
                <p className="text-xs font-semibold text-[#1C1917] leading-snug">{line.name}</p>
                <p className="text-[11px] text-[#57534E] leading-relaxed">{line.detail}</p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-12 pt-4 border-t border-[#D6CEBE] flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#57534E]">{t.protocols.urgentPrompt}</p>
            <button
              type="button"
              onClick={onOpenReport}
              className="px-4 py-2 text-xs font-medium bg-[#1C1917] text-white hover:bg-[#881337] transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.protocols.goToReport}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
