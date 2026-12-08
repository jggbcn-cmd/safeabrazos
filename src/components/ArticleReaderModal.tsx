import React, { useEffect, useState } from 'react';
import { X, ArrowLeft, Pencil } from 'lucide-react';
import type { Article } from '../types';
import type { TranslationBundle } from '../i18n/translations';
import { FormattedArticleBody, FormattedText } from '../utils/richText';

interface ArticleReaderModalProps {
  t: TranslationBundle;
  article: Article | null;
  canEdit?: boolean;
  onEditClick?: (article: Article) => void;
  onClose: () => void;
  onReportClick: () => void;
}

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({
  t,
  article,
  canEdit = false,
  onEditClick,
  onClose,
  onReportClick,
}) => {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (!article) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [article, onClose]);

  if (!article) return null;

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) {
      setScrollProgress(100);
      return;
    }
    setScrollProgress(Math.min(100, Math.round((el.scrollTop / max) * 100)));
  };

  const categoryLabel = t.enums.categories[article.category] || article.category;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/60 backdrop-blur-xs flex justify-center overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-title"
      onScroll={handleScroll}
    >
      <div className="relative w-full max-w-5xl my-4 sm:my-8 bg-[#FBF9F5] border border-[#E6E1D6] shadow-2xl min-h-fit">
        {/* Reading depth progress rail */}
        <div className="sticky top-0 z-20 bg-[#FBF9F5]/95 border-b border-[#E6E1D6]">
          <div
            className="h-0.5 bg-[#881337] transition-all duration-150"
            style={{ width: `${scrollProgress}%` }}
          />
          <div className="px-6 py-3 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.reader.backToEdition}
            </button>
            <div className="text-xs text-[#57534E] truncate font-mono tabular-nums">
              {categoryLabel} · {article.publishedDate} ·{' '}
              {t.reader.readTimeLabel(article.readMinutes)}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {canEdit && onEditClick && (
                <button
                  type="button"
                  onClick={() => onEditClick(article)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D6CEBE] text-[#1C1917] hover:border-[#881337] hover:text-[#881337] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  {t.drawer.editBtn}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label={t.reader.closeReader}
                className="p-2 text-[#57534E] hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Monograph Header */}
        <article className="px-6 sm:px-12 py-10">
          <header className="max-w-3xl pb-8 border-b border-[#E6E1D6]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#881337] font-medium mb-3">
              <span>{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#57534E] font-normal">{article.publishedDate}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#57534E] font-normal tabular-nums">
                {t.reader.readTimeLabel(article.readMinutes)}
              </span>
            </div>
            <h1
              id="reader-title"
              className="font-serif text-3xl sm:text-5xl font-semibold text-[#1C1917] leading-[1.12] tracking-tight"
            >
              {article.title}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#57534E] leading-relaxed">
              {article.subtitle}
            </p>
            <div className="mt-6 text-xs text-[#57534E]">
              <span className="font-semibold text-[#1C1917]">{article.authorName}</span>
              <span aria-hidden="true"> — </span>
              <span>{article.authorRole}</span>
            </div>
          </header>

          {/* Editorial Artwork / Figure */}
          {article.imageUrl ? (
            <figure className="my-8">
              <div className="aspect-video w-full overflow-hidden bg-[#F2EFE9] border border-[#E6E1D6]">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              {article.imageCaption ? (
                <figcaption className="mt-2.5 text-xs font-serif italic text-[#57534E]">
                  {article.imageCaption}
                </figcaption>
              ) : null}
            </figure>
          ) : null}

          {/* Asymmetric 70% / 30% Reading Canvas */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 max-w-2xl space-y-6">
              <FormattedArticleBody paragraphs={article.bodyParagraphs} />

              {/* Centered Pull Quote with top/bottom hairlines */}
              {article.pullQuote ? (
                <blockquote className="my-10 py-6 border-y border-[#D6CEBE] text-center">
                  <p className="font-serif italic text-2xl sm:text-3xl text-[#1C1917] leading-snug">
                    «{article.pullQuote}»
                  </p>
                </blockquote>
              ) : null}
            </div>

            {/* 30% Margin Notes & Action Rail */}
            <aside className="lg:col-span-4 space-y-6 lg:border-l lg:border-[#E6E1D6] lg:pl-8">
              {article.marginNotes.length > 0 && (
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#1C1917] pb-2 border-b border-[#E6E1D6]">
                    {t.reader.marginNotesHeading}
                  </h2>
                  <ul className="mt-4 space-y-4">
                    {article.marginNotes.map((note, idx) => (
                      <li key={idx} className="text-xs text-[#57534E] leading-relaxed">
                        <FormattedText text={note} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="p-5 bg-[#F2EFE9] border border-[#E6E1D6] space-y-3">
                <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                  {t.reader.calloutTitle}
                </h3>
                <p className="text-xs text-[#57534E] leading-relaxed">{t.reader.calloutBody}</p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onReportClick();
                  }}
                  className="w-full px-4 py-2 text-xs font-medium bg-[#881337] text-white hover:bg-[#6B0F2B] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t.reader.calloutButton}
                </button>
              </div>
            </aside>
          </div>
        </article>
      </div>
    </div>
  );
};
