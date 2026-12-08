import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import type { Article, ArticleCategory } from '../types';
import {
  LANGUAGE_OPTIONS,
  type LanguageCode,
  type TranslationBundle,
} from '../i18n/translations';

interface NewsSectionProps {
  t: TranslationBundle;
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  articles: Article[];
  onSelectArticle: (article: Article) => void;
  onJumpToMap: () => void;
  onJumpToReport: () => void;
}

const CATEGORIES: Array<'Tots' | ArticleCategory> = [
  'Tots',
  'Investigació',
  'Notícies',
  'Protocols',
  'Testimonis',
  'Guia Pràctica',
];

const ArticleImage: React.FC<{ src: string; alt: string; className?: string }> = ({
  src,
  alt,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#F2EFE9] via-[#E8E2D6] to-[#DDD5C7] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <BookOpen className="w-7 h-7 text-[#881337]/70 mb-2" />
        <span className="font-serif italic text-sm text-[#57534E] max-w-xs line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};

export const NewsSection: React.FC<NewsSectionProps> = ({
  t,
  lang,
  onChangeLang,
  articles,
  onSelectArticle,
  onJumpToMap,
  onJumpToReport,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Tots' | ArticleCategory>('Tots');
  const [searchQuery, setSearchQuery] = useState('');

  const leadArticle = useMemo(
    () => articles.find((a) => a.featured) || articles[0],
    [articles]
  );

  const secondaryArticles = useMemo(
    () => articles.filter((a) => a.id !== leadArticle?.id).slice(0, 3),
    [articles, leadArticle]
  );

  const archiveArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((art) => {
      const matchesCat = selectedCategory === 'Tots' || art.category === selectedCategory;
      const matchesQuery =
        !q ||
        art.title.toLowerCase().includes(q) ||
        art.subtitle.toLowerCase().includes(q) ||
        art.authorName.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [articles, selectedCategory, searchQuery]);

  if (!leadArticle) return null;

  return (
    <section id="inici" className="pt-8 pb-16 border-b border-[#E6E1D6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Institutional Masthead Strip + Segmented Language Selector */}
        <div className="pb-5 mb-8 border-b border-[#1C1917] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-xs text-[#57534E]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <p className="tracking-widest uppercase font-medium text-[#1C1917]">
              {t.hero.mastheadLeft}
            </p>
            <span className="hidden sm:inline text-[#D6CEBE]" aria-hidden="true">
              |
            </span>
            <p className="font-mono tabular-nums">{t.hero.mastheadRight}</p>
          </div>

          <div
            role="group"
            aria-label="Language selector"
            className="inline-flex items-center gap-1 p-1 bg-[#F2EFE9] border border-[#E6E1D6] self-start lg:self-auto"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  lang={opt.code}
                  title={opt.label}
                  aria-pressed={active}
                  onClick={() => onChangeLang(opt.code)}
                  className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1C1917] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {opt.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tier 1: Lead Story (2-column asymmetric split when image present, full width when removed) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch pb-12 border-b border-[#E6E1D6]">
          <div
            className={`${
              leadArticle.imageUrl ? 'lg:col-span-6' : 'lg:col-span-12'
            } flex flex-col justify-between space-y-6`}
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                <span className="font-semibold text-[#881337]">
                  {t.enums.categories[leadArticle.category]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{leadArticle.publishedDate}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{t.hero.readMinutes(leadArticle.readMinutes)}</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C1917] leading-[1.08] tracking-tight">
                {leadArticle.title}
              </h1>

              <p
                className={`text-base sm:text-lg text-[#57534E] leading-relaxed ${
                  leadArticle.imageUrl ? 'max-w-xl' : 'max-w-3xl'
                }`}
              >
                {leadArticle.subtitle}
              </p>

              <p className="text-xs text-[#57534E]">
                {t.hero.byAuthor}{' '}
                <span className="font-semibold text-[#1C1917]">{leadArticle.authorName}</span>
                {' · '}
                {leadArticle.authorRole}
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onSelectArticle(leadArticle)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1C1917] text-white hover:bg-[#881337] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.hero.readFullReport}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onJumpToMap}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium border border-[#1C1917] text-[#1C1917] hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.hero.exploreSafeMap}
              </button>
            </div>
          </div>

          {leadArticle.imageUrl ? (
            <div className="lg:col-span-6 min-h-[280px] lg:min-h-[420px]">
              <button
                type="button"
                onClick={() => onSelectArticle(leadArticle)}
                className="group block w-full h-full text-left overflow-hidden border border-[#E6E1D6] bg-[#F2EFE9] cursor-pointer"
                aria-label={leadArticle.title}
              >
                <ArticleImage
                  src={leadArticle.imageUrl}
                  alt={leadArticle.title}
                  className="lg:h-full transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </button>
            </div>
          ) : null}
        </div>

        {/* Full-width Operational Utility Strip below Hero split */}
        <div className="py-6 border-b border-[#E6E1D6] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[#57534E]">{t.hero.statCoverageLabel}</p>
            <p className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums mt-0.5">
              {t.hero.statCoverageValue(articles.length)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#57534E]">{t.hero.statChannelLabel}</p>
            <p className="font-serif text-2xl font-semibold text-[#1C1917] mt-0.5">
              {t.hero.statChannelValue}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#57534E]">{t.hero.statCriteriaLabel}</p>
            <p className="font-serif text-2xl font-semibold text-[#1C1917] mt-0.5">
              {t.hero.statCriteriaValue}
            </p>
          </div>
          <div className="flex items-center sm:justify-end">
            <button
              type="button"
              onClick={onJumpToReport}
              className="text-sm font-medium text-[#881337] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              {t.hero.needHelpNow}
            </button>
          </div>
        </div>

        {/* Tier 2: Secondary Features */}
        <div id="noticies" className="pt-12 pb-12 border-b border-[#E6E1D6]">
          <div className="flex items-baseline justify-between mb-8">
            <h2 className="font-serif text-3xl font-semibold text-[#1C1917]">
              {t.news.featuredHeading}
            </h2>
            <span className="text-xs text-[#57534E] hidden sm:inline">
              {t.news.featuredSubheading}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {secondaryArticles.map((article) => (
              <article
                key={article.id}
                className="group flex flex-col border border-[#E6E1D6] bg-white hover:border-[#1C1917]/40 transition-colors"
              >
                {article.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article)}
                    className="aspect-[4/3] w-full overflow-hidden bg-[#F2EFE9] border-b border-[#E6E1D6] cursor-pointer"
                  >
                    <ArticleImage
                      src={article.imageUrl}
                      alt={article.title}
                      className="transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>
                ) : null}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-[#57534E]">
                      <span className="font-semibold text-[#881337]">
                        {t.enums.categories[article.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{article.publishedDate}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{article.readMinutes} min</span>
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-[#1C1917] leading-snug">
                      <button
                        type="button"
                        onClick={() => onSelectArticle(article)}
                        className="text-left hover:text-[#881337] transition-colors cursor-pointer"
                      >
                        {article.title}
                      </button>
                    </h3>
                    <p className="text-sm text-[#57534E] leading-relaxed line-clamp-3">
                      {article.subtitle}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E6E1D6] flex items-center justify-between text-xs">
                    <span className="text-[#57534E] truncate">{article.authorName}</span>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(article)}
                      className="font-medium text-[#1C1917] hover:text-[#881337] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t.news.readShort}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Tier 3: Filterable Editorial Archive */}
        <div className="pt-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-[#E6E1D6]">
            <div
              role="tablist"
              aria-label="Filter articles"
              className="flex flex-wrap items-center gap-1.5"
            >
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                const label = cat === 'Tots' ? t.news.allCategories : t.enums.categories[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#1C1917] text-white'
                        : 'bg-[#F2EFE9] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.news.searchPlaceholder}
                aria-label={t.news.searchAria}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E6E1D6] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#881337]"
              />
            </div>
          </div>

          {archiveArticles.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#57534E]">{t.news.emptySearch}</div>
          ) : (
            <div className="divide-y divide-[#E6E1D6]">
              {archiveArticles.map((art) => (
                <div
                  key={art.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F2EFE9]/50 px-2 transition-colors"
                >
                  <div className="space-y-1 max-w-3xl">
                    <div className="flex items-center gap-2 text-xs text-[#57534E]">
                      <span className="font-semibold text-[#881337]">
                        {t.enums.categories[art.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{art.publishedDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{art.authorName}</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                      <button
                        type="button"
                        onClick={() => onSelectArticle(art)}
                        className="text-left hover:text-[#881337] transition-colors cursor-pointer"
                      >
                        {art.title}
                      </button>
                    </h3>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-xs text-[#57534E] font-mono tabular-nums whitespace-nowrap">
                      {art.readMinutes} min
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(art)}
                      className="px-3.5 py-1.5 text-xs font-medium border border-[#D6CEBE] text-[#1C1917] hover:border-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t.news.openShort}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
