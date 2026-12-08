import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { auth, db, handleFirestoreError, isAdminUser, OperationType } from './firebase';
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  type LanguageCode,
} from './i18n/translations';
import { getLocalizedSeedArticles } from './i18n/articlesI18n';
import {
  applyTranslationFields,
  getCachedArticleTranslation,
  translateArticlesBatch,
  type TranslatedArticleFields,
} from './services/articleTranslation';
import type {
  Article,
  ProfessionalNomination,
  SafeSpace,
  SafetyReport,
  SpaceNomination,
  SpaceReview,
  SupportProfessional,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { NewsSection } from './components/NewsSection';
import { SafeSpacesMapSection } from './components/SafeSpacesMapSection';
import { ProtocolsSection } from './components/ProtocolsSection';
import { ReportSection } from './components/ReportSection';
import { ArticleReaderModal } from './components/ArticleReaderModal';
import { TrackingModerationDrawer } from './components/TrackingModerationDrawer';
import { BrandLogo } from './components/BrandLogo';

const LANG_STORAGE_KEY = 'abrazo_seguro_lang';

function getInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'es' || saved === 'ca' || saved === 'en' || saved === 'fr' || saved === 'de') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'es';
}

function AppContent() {
  const [lang, setLang] = useState<LanguageCode>(getInitialLanguage);
  const t = TRANSLATIONS[lang];

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [dbArticles, setDbArticles] = useState<Article[]>([]);
  const [communitySpaces, setCommunitySpaces] = useState<SafeSpace[]>([]);
  const [supportProfessionals, setSupportProfessionals] = useState<SupportProfessional[]>([]);
  const [reviews, setReviews] = useState<SpaceReview[]>([]);
  const [myReports, setMyReports] = useState<SafetyReport[]>([]);
  const [adminReports, setAdminReports] = useState<SafetyReport[]>([]);
  const [nominations, setNominations] = useState<SpaceNomination[]>([]);
  const [proNominations, setProNominations] = useState<ProfessionalNomination[]>([]);

  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [externalEditArticle, setExternalEditArticle] = useState<Article | null>(null);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [translatedByLang, setTranslatedByLang] = useState<
    Partial<Record<LanguageCode, Record<string, TranslatedArticleFields>>>
  >({});
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const handleChangeLang = useCallback((nextLang: LanguageCode) => {
    setLang(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
    document.title = t.pageTitle;
  }, [t.htmlLang, t.pageTitle]);

  useEffect(() => {
    const handler = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadPublicData = useCallback(async () => {
    try {
      const [artSnap, spaceSnap, revSnap, proSnap] = await Promise.all([
        getDocs(query(collection(db, 'articles'), orderBy('createdAt', 'desc'), limit(20))),
        getDocs(query(collection(db, 'safe_spaces'), orderBy('createdAt', 'desc'), limit(30))),
        getDocs(query(collection(db, 'space_reviews'), orderBy('createdAt', 'desc'), limit(60))),
        getDocs(
          query(collection(db, 'support_professionals'), orderBy('createdAt', 'desc'), limit(40))
        ),
      ]);

      setDbArticles(
        artSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Article, 'id'>),
        }))
      );
      setCommunitySpaces(
        spaceSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SafeSpace, 'id'>),
        }))
      );
      setReviews(
        revSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SpaceReview, 'id'>),
        }))
      );
      setSupportProfessionals(
        proSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SupportProfessional, 'id'>),
        }))
      );
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.LIST,
        'articles|safe_spaces|space_reviews|support_professionals'
      );
    }
  }, []);

  const loadUserData = useCallback(async () => {
    if (!authReady || !user || !user.emailVerified) {
      setMyReports([]);
      setAdminReports([]);
      setNominations([]);
      setProNominations([]);
      return;
    }

    try {
      const mySnap = await getDocs(
        query(collection(db, 'reports'), where('reporterUid', '==', user.uid), limit(30))
      );
      const loadedMyReports = mySnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SafetyReport, 'id'>),
      }));
      loadedMyReports.sort((a, b) => {
        const aMs = (a.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
        const bMs = (b.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
        return bMs - aMs;
      });
      setMyReports(loadedMyReports);

      if (isAdminUser(user)) {
        const [allRepSnap, anonRepSnap, nomSnap, proNomSnap] = await Promise.all([
          getDocs(query(collection(db, 'reports'), orderBy('createdAt', 'desc'), limit(40))),
          getDocs(
            query(collection(db, 'anonymous_reports'), orderBy('createdAt', 'desc'), limit(40))
          ),
          getDocs(
            query(collection(db, 'space_nominations'), orderBy('createdAt', 'desc'), limit(40))
          ),
          getDocs(
            query(
              collection(db, 'professional_nominations'),
              orderBy('createdAt', 'desc'),
              limit(40)
            )
          ),
        ]);

        const combinedReports: SafetyReport[] = [
          ...anonRepSnap.docs.map((d) => ({
            id: d.id,
            isAnonymousChannel: true,
            ...(d.data() as Omit<SafetyReport, 'id'>),
          })),
          ...allRepSnap.docs.map((d) => ({
            id: d.id,
            isAnonymousChannel: false,
            ...(d.data() as Omit<SafetyReport, 'id'>),
          })),
        ];

        setAdminReports(combinedReports);
        setNominations(
          nomSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<SpaceNomination, 'id'>),
          }))
        );
        setProNominations(
          proNomSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ProfessionalNomination, 'id'>),
          }))
        );
      } else {
        setAdminReports([]);
        const [myNomSnap, myProNomSnap] = await Promise.all([
          getDocs(
            query(
              collection(db, 'space_nominations'),
              where('nomineeUid', '==', user.uid),
              limit(20)
            )
          ),
          getDocs(
            query(
              collection(db, 'professional_nominations'),
              where('nomineeUid', '==', user.uid),
              limit(20)
            )
          ),
        ]);
        setNominations(
          myNomSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<SpaceNomination, 'id'>),
          }))
        );
        setProNominations(
          myProNomSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ProfessionalNomination, 'id'>),
          }))
        );
      }
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.LIST,
        'reports|space_nominations|professional_nominations'
      );
    }
  }, [authReady, user]);

  useEffect(() => {
    void loadPublicData().catch((err: unknown) => {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    });
  }, [loadPublicData]);

  useEffect(() => {
    void loadUserData().catch((err: unknown) => {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    });
  }, [loadUserData]);

  useEffect(() => {
    if (dbArticles.length === 0) return;
    const hasUncached = dbArticles.some((art) => !getCachedArticleTranslation(art, lang));
    if (!hasUncached) return;

    const controller = new AbortController();
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const runTranslation = (attempt: number) => {
      void translateArticlesBatch(dbArticles, lang, controller.signal)
        .then((translatedMap) => {
          if (controller.signal.aborted) return;
          setTranslatedByLang((prev) => ({
            ...prev,
            [lang]: { ...(prev[lang] || {}), ...translatedMap },
          }));
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          console.error('Could not translate articles:', err);
          if (attempt < 2 && !controller.signal.aborted) {
            retryTimer = setTimeout(() => runTranslation(attempt + 1), 1500);
          }
        });
    };

    runTranslation(0);

    return () => {
      controller.abort();
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [dbArticles, lang]);

  const seedArticles = useMemo(() => getLocalizedSeedArticles(lang), [lang]);

  const seedArticleIds = useMemo(
    () => new Set(seedArticles.map((s) => s.id)),
    [seedArticles]
  );

  const dbArticleIds = useMemo(
    () => new Set(dbArticles.map((a) => a.id)),
    [dbArticles]
  );

  const dbById = useMemo(
    () => new Map(dbArticles.map((a) => [a.id, a])),
    [dbArticles]
  );

  const localizedDbArticles = useMemo(() => {
    const langMap = translatedByLang[lang];
    return dbArticles.map((art) => {
      const tr = langMap?.[art.id] ?? getCachedArticleTranslation(art, lang);
      return applyTranslationFields(art, tr);
    });
  }, [dbArticles, lang, translatedByLang]);

  const allArticles = useMemo(() => {
    const localizedDbById = new Map(localizedDbArticles.map((a) => [a.id, a]));
    const customDb = localizedDbArticles.filter((a) => !seedArticleIds.has(a.id));
    const resolvedSeeds = seedArticles.map((s) => localizedDbById.get(s.id) || s);
    return [...customDb, ...resolvedSeeds];
  }, [localizedDbArticles, seedArticles, seedArticleIds]);

  const selectedArticle = useMemo(
    () => (selectedArticleId ? allArticles.find((a) => a.id === selectedArticleId) || null : null),
    [selectedArticleId, allArticles]
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header
        t={t}
        onNavigate={scrollToSection}
        onOpenTracking={() => setTrackingOpen(true)}
        onOpenReport={() => scrollToSection('denunciar')}
        trackingCount={myReports.length}
      />

      <main className="flex-1">
        <NewsSection
          t={t}
          lang={lang}
          onChangeLang={handleChangeLang}
          articles={allArticles}
          onSelectArticle={(article) => setSelectedArticleId(article.id)}
          onJumpToMap={() => scrollToSection('mapa-espais')}
          onJumpToReport={() => scrollToSection('denunciar')}
        />

        <SafeSpacesMapSection
          t={t}
          user={user}
          reviews={reviews}
          communitySpaces={communitySpaces}
          supportProfessionals={supportProfessionals}
          onRefreshData={() => {
            void loadPublicData();
            void loadUserData();
          }}
        />

        <ProtocolsSection t={t} onOpenReport={() => scrollToSection('denunciar')} />

        <ReportSection
          t={t}
          user={user}
          onReportCreated={() => void loadUserData()}
          onOpenTracking={() => setTrackingOpen(true)}
        />
      </main>

      <footer className="bg-[#F2EFE9] border-t border-[#E6E1D6] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 text-xs text-[#57534E]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2.5">
              <BrandLogo className="h-7" />
              <p className="font-serif text-lg font-semibold text-[#1C1917]">{t.brandName}</p>
            </div>
            <p>{t.footer.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="inline-flex items-center gap-1.5">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  lang={opt.code}
                  onClick={() => handleChangeLang(opt.code)}
                  className={`px-2 py-1 text-xs transition-colors cursor-pointer ${
                    lang === opt.code
                      ? 'font-semibold text-[#1C1917] underline underline-offset-4'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <a
              href="https://cloud.google.com/maps-platform/terms?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1C1917] underline underline-offset-2"
            >
              {t.footer.mapsTerms}
            </a>
            <a
              href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1C1917] underline underline-offset-2"
            >
              {t.footer.privacy}
            </a>
            <button
              type="button"
              onClick={() => setTrackingOpen(true)}
              className="hover:text-[#1C1917] underline underline-offset-2 cursor-pointer"
            >
              {t.footer.trackingLink}
            </button>
          </div>
        </div>
      </footer>

      <ArticleReaderModal
        t={t}
        article={selectedArticle}
        canEdit={isAdminUser(user)}
        onEditClick={(art) => {
          setSelectedArticleId(null);
          setExternalEditArticle(dbById.get(art.id) || art);
          setTrackingOpen(true);
        }}
        onClose={() => setSelectedArticleId(null)}
        onReportClick={() => scrollToSection('denunciar')}
      />

      <TrackingModerationDrawer
        t={t}
        lang={lang}
        open={trackingOpen}
        onClose={() => setTrackingOpen(false)}
        user={user}
        myReports={myReports}
        adminReports={adminReports}
        nominations={nominations}
        proNominations={proNominations}
        supportProfessionals={supportProfessionals}
        allArticles={allArticles}
        dbById={dbById}
        dbArticleIds={dbArticleIds}
        seedArticleIds={seedArticleIds}
        externalEditArticle={externalEditArticle}
        onExternalEditConsumed={() => setExternalEditArticle(null)}
        onRefresh={() => {
          void loadPublicData();
          void loadUserData();
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
