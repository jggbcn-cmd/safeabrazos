import type { LanguageCode } from '../i18n/translations';
import type { Article } from '../types';

export type TranslatedArticleFields = Pick<
  Article,
  | 'id'
  | 'title'
  | 'subtitle'
  | 'authorRole'
  | 'publishedDate'
  | 'imageCaption'
  | 'pullQuote'
  | 'bodyParagraphs'
  | 'marginNotes'
>;

const CACHE_STORAGE_KEY = 'safe_abrazos_article_translations_v2';
const memoryCache = new Map<string, TranslatedArticleFields>();

function hydrateMemoryCache(): void {
  if (memoryCache.size > 0) return;
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, TranslatedArticleFields>;
    if (parsed && typeof parsed === 'object') {
      for (const [k, v] of Object.entries(parsed)) {
        if (v && typeof v === 'object' && typeof v.title === 'string') {
          memoryCache.set(k, v);
        }
      }
    }
  } catch {
    // ignore corrupted or unavailable localStorage
  }
}

function persistMemoryCache(): void {
  try {
    const entries = Array.from(memoryCache.entries()).slice(-120);
    const obj: Record<string, TranslatedArticleFields> = Object.fromEntries(entries);
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // ignore storage quota errors
  }
}

export function getArticleContentSignature(art: Article): string {
  const payload = [
    art.title,
    art.subtitle,
    art.authorRole,
    art.publishedDate,
    art.imageCaption,
    art.pullQuote,
    art.bodyParagraphs.join('\n'),
    art.marginNotes.join('\n'),
  ].join('|');

  let hash = 5381;
  for (let i = 0; i < payload.length; i += 1) {
    hash = ((hash << 5) + hash + payload.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36);
}

function buildCacheKey(id: string, signature: string, lang: LanguageCode): string {
  return `${id}::${signature}::${lang}`;
}

export function getCachedArticleTranslation(
  art: Article,
  lang: LanguageCode
): TranslatedArticleFields | null {
  hydrateMemoryCache();
  const key = buildCacheKey(art.id, getArticleContentSignature(art), lang);
  return memoryCache.get(key) ?? null;
}

export function markArticleSourceLanguage(art: Article, lang: LanguageCode): void {
  hydrateMemoryCache();
  const sig = getArticleContentSignature(art);
  const key = buildCacheKey(art.id, sig, lang);
  memoryCache.set(key, {
    id: art.id,
    title: art.title,
    subtitle: art.subtitle,
    authorRole: art.authorRole,
    publishedDate: art.publishedDate,
    imageCaption: art.imageCaption,
    pullQuote: art.pullQuote,
    bodyParagraphs: art.bodyParagraphs,
    marginNotes: art.marginNotes,
  });
  persistMemoryCache();
}

export function applyTranslationFields(
  base: Article,
  tr: TranslatedArticleFields | null | undefined
): Article {
  if (!tr) return base;
  return {
    ...base,
    title: tr.title || base.title,
    subtitle: tr.subtitle || base.subtitle,
    authorRole: tr.authorRole || base.authorRole,
    publishedDate: tr.publishedDate || base.publishedDate,
    imageCaption: tr.imageCaption ?? base.imageCaption,
    pullQuote: tr.pullQuote ?? base.pullQuote,
    bodyParagraphs:
      Array.isArray(tr.bodyParagraphs) && tr.bodyParagraphs.length > 0
        ? tr.bodyParagraphs
        : base.bodyParagraphs,
    marginNotes: Array.isArray(tr.marginNotes) ? tr.marginNotes : base.marginNotes,
  };
}

export async function translateArticlesBatch(
  articles: Article[],
  targetLang: LanguageCode,
  signal?: AbortSignal
): Promise<Record<string, TranslatedArticleFields>> {
  hydrateMemoryCache();
  const result: Record<string, TranslatedArticleFields> = {};
  const uncached: Array<{ article: Article; signature: string }> = [];

  for (const art of articles) {
    const sig = getArticleContentSignature(art);
    const cached = memoryCache.get(buildCacheKey(art.id, sig, targetLang));
    if (cached) {
      result[art.id] = cached;
    } else {
      uncached.push({ article: art, signature: sig });
    }
  }

  if (uncached.length === 0) {
    return result;
  }

  const response = await fetch('/api/translate-articles', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      targetLang,
      articles: uncached.map(({ article }) => ({
        id: article.id,
        title: article.title,
        subtitle: article.subtitle,
        authorRole: article.authorRole,
        publishedDate: article.publishedDate,
        imageCaption: article.imageCaption,
        pullQuote: article.pullQuote,
        bodyParagraphs: article.bodyParagraphs,
        marginNotes: article.marginNotes,
      })),
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(errText || `Translation failed with status ${response.status}`);
  }

  const data = (await response.json()) as { translations?: TranslatedArticleFields[] };
  const list = Array.isArray(data.translations) ? data.translations : [];
  const sigById = new Map(uncached.map((u) => [u.article.id, u.signature]));

  for (const item of list) {
    if (!item || typeof item.id !== 'string') continue;
    const sig = sigById.get(item.id);
    if (!sig) continue;
    memoryCache.set(buildCacheKey(item.id, sig, targetLang), item);
    result[item.id] = item;
  }

  persistMemoryCache();
  return result;
}
