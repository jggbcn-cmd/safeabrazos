import React, { useEffect, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { type User } from 'firebase/auth';
import {
  CheckCircle2,
  Image as ImageIcon,
  LogIn,
  LogOut,
  Pencil,
  RotateCcw,
  Shield,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  isAdminUser,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import type { LanguageCode, TranslationBundle } from '../i18n/translations';
import { markArticleSourceLanguage } from '../services/articleTranslation';
import { RichTextEditor } from './RichTextEditor';
import {
  type Article,
  type ArticleCategory,
  type ProfessionalNomination,
  type ReportStatus,
  type SafetyReport,
  type SpaceNomination,
  type SupportProfessional,
} from '../types';
import { EDITORIAL_IMAGES } from '../data/editorialData';

const MAX_IMAGE_DATA_URL_LENGTH = 245000;

async function compressImageFileToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Invalid image'));
      el.src = objectUrl;
    });

    const encodeAt = (maxWidth: number, quality: number): string => {
      const scale = Math.min(1, maxWidth / Math.max(1, img.naturalWidth));
      const width = Math.max(1, Math.round(img.naturalWidth * scale));
      const height = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      return canvas.toDataURL('image/jpeg', quality);
    };

    let dataUrl = encodeAt(960, 0.78);
    if (dataUrl.length > MAX_IMAGE_DATA_URL_LENGTH) {
      dataUrl = encodeAt(720, 0.62);
    }
    if (dataUrl.length > MAX_IMAGE_DATA_URL_LENGTH) {
      dataUrl = encodeAt(540, 0.5);
    }
    if (dataUrl.length > MAX_IMAGE_DATA_URL_LENGTH) {
      throw new Error('Image too large');
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

interface TrackingModerationDrawerProps {
  t: TranslationBundle;
  lang: LanguageCode;
  open: boolean;
  onClose: () => void;
  user: User | null;
  myReports: SafetyReport[];
  adminReports: SafetyReport[];
  nominations: SpaceNomination[];
  proNominations: ProfessionalNomination[];
  supportProfessionals: SupportProfessional[];
  allArticles: Article[];
  dbById: Map<string, Article>;
  dbArticleIds: Set<string>;
  seedArticleIds: Set<string>;
  externalEditArticle?: Article | null;
  onExternalEditConsumed?: () => void;
  onRefresh: () => void;
}

export const TrackingModerationDrawer: React.FC<TrackingModerationDrawerProps> = ({
  t,
  lang,
  open,
  onClose,
  user,
  myReports,
  adminReports,
  nominations,
  proNominations,
  supportProfessionals,
  allArticles,
  dbById,
  dbArticleIds,
  seedArticleIds,
  externalEditArticle,
  onExternalEditConsumed,
  onRefresh,
}) => {
  const isAdmin = isAdminUser(user);
  const [activeTab, setActiveTab] = useState<
    'my-reports' | 'admin-reports' | 'admin-spaces' | 'admin-pros' | 'admin-articles'
  >('my-reports');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [statusDrafts, setStatusDrafts] = useState<Record<string, ReportStatus>>({});
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const drawerScrollRef = useRef<HTMLDivElement>(null);
  const artTitleInputRef = useRef<HTMLInputElement>(null);
  const artImageFileInputRef = useRef<HTMLInputElement>(null);

  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [artTitle, setArtTitle] = useState('');
  const [artSubtitle, setArtSubtitle] = useState('');
  const [artCategory, setArtCategory] = useState<ArticleCategory>('Notícies');
  const [artAuthor, setArtAuthor] = useState('Safe Abrazos');
  const [artAuthorRole, setArtAuthorRole] = useState('Safe Abrazos');
  const [artImageUrl, setArtImageUrl] = useState('');
  const [artImageCaption, setArtImageCaption] = useState('');
  const [artBody, setArtBody] = useState('');
  const [artQuote, setArtQuote] = useState('');
  const [artMarginNotes, setArtMarginNotes] = useState('');

  const [editorScrollTick, setEditorScrollTick] = useState(0);
  const [editorSyncKey, setEditorSyncKey] = useState(0);

  useEffect(() => {
    if (!open || activeTab !== 'admin-articles' || editorScrollTick === 0) return;
    const frameId = requestAnimationFrame(() => {
      if (drawerScrollRef.current) {
        drawerScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
      artTitleInputRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frameId);
  }, [open, activeTab, editorScrollTick]);

  useEffect(() => {
    if (!open || !externalEditArticle) return;
    setActiveTab('admin-articles');
    setEditingArticle(externalEditArticle);
    setArtTitle(externalEditArticle.title);
    setArtSubtitle(externalEditArticle.subtitle);
    setArtCategory(externalEditArticle.category);
    setArtAuthor(externalEditArticle.authorName);
    setArtAuthorRole(externalEditArticle.authorRole || t.brandName);
    setArtImageUrl(externalEditArticle.imageUrl || '');
    setArtImageCaption(externalEditArticle.imageCaption || '');
    setArtQuote(externalEditArticle.pullQuote || '');
    setArtBody(externalEditArticle.bodyParagraphs.join('\n'));
    setArtMarginNotes((externalEditArticle.marginNotes || []).join('\n'));
    setFeedback(null);
    setEditorSyncKey((n) => n + 1);
    setEditorScrollTick((n) => n + 1);
    onExternalEditConsumed?.();
  }, [open, externalEditArticle, onExternalEditConsumed, t.brandName]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const handleUpdateReport = async (report: SafetyReport) => {
    const colName = report.isAnonymousChannel ? 'anonymous_reports' : 'reports';
    const nextStatus = statusDrafts[report.id] || report.status;
    const nextNote = (noteDrafts[report.id] ?? report.moderatorNote).slice(0, 1000);

    setActionBusyId(report.id);
    setFeedback(null);
    try {
      await updateDoc(doc(db, colName, report.id), {
        status: nextStatus,
        moderatorNote: nextNote,
        updatedAt: serverTimestamp(),
      });
      setFeedback(t.drawer.caseUpdatedMsg(report.caseCode));
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `${colName}/${report.id}`);
    } finally {
      setActionBusyId(null);
    }
  };

  const handleApproveNomination = async (nom: SpaceNomination) => {
    if (!user) return;
    setActionBusyId(nom.id);
    setFeedback(null);
    try {
      await addDoc(collection(db, 'safe_spaces'), {
        name: nom.name,
        spaceType: nom.spaceType,
        city: nom.city,
        neighborhood: nom.neighborhood,
        address: nom.address,
        schedule: nom.schedule,
        description: nom.whySafe.slice(0, 800),
        protocolSummary: nom.whySafe.slice(0, 800),
        commitments: [
          t.pillars[0]?.title || 'Consentiment actiu',
          t.pillars[1]?.title || 'Referent identificat',
        ],
        safetyContact: nom.contactInfo,
        websiteUrl: '',
        verifiedBy: t.brandName,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'space_nominations', nom.id), {
        status: 'aprovat',
        updatedAt: serverTimestamp(),
      });
      setFeedback(t.drawer.nomApprovedMsg(nom.name));
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `space_nominations/${nom.id}`);
    } finally {
      setActionBusyId(null);
    }
  };

  const handleRejectNomination = async (nom: SpaceNomination) => {
    setActionBusyId(nom.id);
    setFeedback(null);
    try {
      await updateDoc(doc(db, 'space_nominations', nom.id), {
        status: 'rebutjat',
        updatedAt: serverTimestamp(),
      });
      setFeedback(t.drawer.nomRejectedMsg(nom.name));
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `space_nominations/${nom.id}`);
    } finally {
      setActionBusyId(null);
    }
  };

  const handleApproveProNomination = async (nom: ProfessionalNomination) => {
    if (!user) return;
    setActionBusyId(nom.id);
    setFeedback(null);
    try {
      await addDoc(collection(db, 'support_professionals'), {
        name: nom.name,
        specialty: nom.specialty,
        supportFocus: nom.supportFocus,
        modality: nom.modality,
        city: nom.city,
        address: nom.address,
        placeId: nom.placeId,
        collegiateNumber: nom.collegiateNumber,
        languages: nom.languages,
        contactPhone: nom.contactPhone,
        contactEmail: nom.contactEmail,
        websiteUrl: nom.websiteUrl,
        description: nom.whyVerified.slice(0, 800),
        verifiedBy: t.brandName,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'professional_nominations', nom.id), {
        status: 'aprovat',
        updatedAt: serverTimestamp(),
      });
      setFeedback(t.drawer.proApprovedMsg(nom.name));
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `professional_nominations/${nom.id}`);
    } finally {
      setActionBusyId(null);
    }
  };

  const handleRejectProNomination = async (nom: ProfessionalNomination) => {
    setActionBusyId(nom.id);
    setFeedback(null);
    try {
      await updateDoc(doc(db, 'professional_nominations', nom.id), {
        status: 'rebutjat',
        updatedAt: serverTimestamp(),
      });
      setFeedback(t.drawer.proRejectedMsg(nom.name));
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `professional_nominations/${nom.id}`);
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDeleteProfessional = async (prof: SupportProfessional) => {
    setActionBusyId(prof.id);
    setFeedback(null);
    try {
      await deleteDoc(doc(db, 'support_professionals', prof.id));
      setFeedback(t.drawer.proDeletedMsg(prof.name));
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `support_professionals/${prof.id}`);
    } finally {
      setActionBusyId(null);
    }
  };

  const resetArticleForm = () => {
    setEditingArticle(null);
    setArtTitle('');
    setArtSubtitle('');
    setArtCategory('Notícies');
    setArtAuthor('Safe Abrazos');
    setArtAuthorRole(t.brandName);
    setArtImageUrl('');
    setArtImageCaption('');
    setArtBody('');
    setArtQuote('');
    setArtMarginNotes('');
    if (artImageFileInputRef.current) {
      artImageFileInputRef.current.value = '';
    }
    setEditorSyncKey((n) => n + 1);
  };

  const handleStartEditArticle = (art: Article) => {
    const sourceArt = dbById.get(art.id) || art;
    setEditingArticle(sourceArt);
    setArtTitle(sourceArt.title);
    setArtSubtitle(sourceArt.subtitle);
    setArtCategory(sourceArt.category);
    setArtAuthor(sourceArt.authorName);
    setArtAuthorRole(sourceArt.authorRole || t.brandName);
    setArtImageUrl(sourceArt.imageUrl || '');
    setArtImageCaption(sourceArt.imageCaption || '');
    setArtQuote(sourceArt.pullQuote || '');
    setArtBody(sourceArt.bodyParagraphs.join('\n'));
    setArtMarginNotes((sourceArt.marginNotes || []).join('\n'));
    setFeedback(null);
    setEditorSyncKey((n) => n + 1);
    setEditorScrollTick((n) => n + 1);
  };

  const handleArticleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFeedback(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setArtImageUrl(dataUrl);
    } catch {
      setFeedback(t.drawer.artImageError);
    }
  };

  const handleDeleteArticle = async (art: Article) => {
    if (!dbArticleIds.has(art.id)) return;
    setActionBusyId(art.id);
    setFeedback(null);
    try {
      await deleteDoc(doc(db, 'articles', art.id));
      if (editingArticle?.id === art.id) {
        resetArticleForm();
      }
      setFeedback(
        seedArticleIds.has(art.id) ? t.drawer.artRestoredMsg(art.title) : t.drawer.artDeletedMsg(art.title)
      );
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `articles/${art.id}`);
    } finally {
      setActionBusyId(null);
    }
  };

  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setActionBusyId('new-article');
    setFeedback(null);
    try {
      const paragraphs = artBody
        .split('\n')
        .map((p) => p.trim().slice(0, 2000))
        .filter((p) => p.length > 0)
        .slice(0, 20);
      if (paragraphs.length === 0) {
        setFeedback(t.drawer.artBodyRequiredMsg);
        return;
      }
      const safeParagraphs = paragraphs;
      const computedMinutes = Math.max(2, Math.min(20, safeParagraphs.length * 2));
      const cleanAuthorRole = (artAuthorRole.trim() || t.brandName).slice(0, 120);

      const cleanTitle = artTitle.trim().slice(0, 160);
      const cleanSubtitle = artSubtitle.trim().slice(0, 300);
      const cleanAuthor = artAuthor.trim().slice(0, 100);
      const cleanQuote = artQuote.trim().slice(0, 400);
      const cleanImageUrl = artImageUrl.trim().slice(0, 250000);
      const cleanImageCaption = artImageCaption.trim().slice(0, 240);
      const cleanMarginNotes = artMarginNotes
        .split('\n')
        .map((n) => n.trim().slice(0, 400))
        .filter((n) => n.length > 0)
        .slice(0, 8);

      if (
        cleanImageUrl &&
        !/^(https?:\/\/|\/|data:image\/)/i.test(cleanImageUrl)
      ) {
        setFeedback(t.drawer.artImageError);
        return;
      }

      if (editingArticle && dbArticleIds.has(editingArticle.id)) {
        await updateDoc(doc(db, 'articles', editingArticle.id), {
          title: cleanTitle,
          subtitle: cleanSubtitle,
          category: artCategory,
          authorName: cleanAuthor,
          authorRole: cleanAuthorRole,
          readMinutes: computedMinutes,
          imageUrl: cleanImageUrl,
          imageCaption: cleanImageCaption,
          pullQuote: cleanQuote,
          bodyParagraphs: safeParagraphs,
          marginNotes: cleanMarginNotes,
          updatedAt: serverTimestamp(),
        });
        resetArticleForm();
        setFeedback(t.drawer.artUpdatedMsg);
        onRefresh();
        return;
      }

      if (editingArticle) {
        const seedPayload = {
          title: cleanTitle,
          subtitle: cleanSubtitle,
          category: artCategory,
          authorName: cleanAuthor,
          authorRole: cleanAuthorRole,
          publishedDate: (editingArticle.publishedDate || new Date().toLocaleDateString(t.htmlLang)).slice(
            0,
            40
          ),
          readMinutes: computedMinutes,
          imageUrl: cleanImageUrl,
          imageCaption: cleanImageCaption,
          pullQuote: cleanQuote,
          bodyParagraphs: safeParagraphs,
          marginNotes: cleanMarginNotes,
          featured: Boolean(editingArticle.featured),
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'articles', editingArticle.id), seedPayload);
        markArticleSourceLanguage({ id: editingArticle.id, ...seedPayload }, lang);
        resetArticleForm();
        setFeedback(t.drawer.artUpdatedMsg);
        onRefresh();
        return;
      }

      const newArt: Omit<Article, 'id' | 'isEditorialSeed'> & {
        createdBy: string;
        createdAt: unknown;
        updatedAt: unknown;
      } = {
        title: cleanTitle,
        subtitle: cleanSubtitle,
        category: artCategory,
        authorName: cleanAuthor,
        authorRole: cleanAuthorRole,
        publishedDate: new Date().toLocaleDateString(t.htmlLang, {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        readMinutes: computedMinutes,
        imageUrl: cleanImageUrl,
        imageCaption: cleanImageCaption,
        pullQuote: cleanQuote,
        bodyParagraphs: safeParagraphs,
        marginNotes: cleanMarginNotes,
        featured: false,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'articles'), newArt);
      markArticleSourceLanguage({ id: docRef.id, ...newArt }, lang);
      resetArticleForm();
      setFeedback(t.drawer.articlePublishedMsg);
      onRefresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setFeedback(msg);
      console.error('Error saving article:', err);
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/60 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.drawer.heading}
    >
      <div
        ref={drawerScrollRef}
        className="w-full max-w-2xl bg-[#FBF9F5] h-full overflow-y-auto border-l border-[#E6E1D6] flex flex-col"
      >
        <div className="p-6 border-b border-[#E6E1D6] flex items-center justify-between gap-4 bg-white sticky top-0 z-10">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#881337] font-medium">
              {t.drawer.kicker}
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">{t.drawer.heading}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.drawer.closeAria}
            className="p-2 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-4 bg-[#F2EFE9] border-b border-[#E6E1D6] flex flex-wrap items-center justify-between gap-3">
          {user ? (
            <>
              <div className="text-xs text-[#1C1917]">
                <span className="font-semibold">{user.displayName || t.drawer.verifiedUser}</span>
                <span className="text-[#57534E]"> · {user.email}</span>
                {isAdmin && (
                  <span className="ml-2 inline-flex items-center gap-1 font-medium text-[#881337]">
                    <Shield className="w-3.5 h-3.5" />
                    {t.drawer.moderationBadge}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#D6CEBE] hover:border-[#1C1917] cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t.drawer.signOut}
              </button>
            </>
          ) : (
            <>
              <p className="text-xs text-[#57534E]">{t.drawer.signInPrompt}</p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1C1917] text-white hover:bg-[#881337] cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                {t.drawer.signInBtn}
              </button>
            </>
          )}
        </div>

        {user && (
          <div className="px-6 pt-4 border-b border-[#E6E1D6] flex flex-wrap gap-2 bg-white">
            <button
              type="button"
              onClick={() => setActiveTab('my-reports')}
              className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'my-reports'
                  ? 'border-[#881337] text-[#881337]'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {t.drawer.tabMyReports(myReports.length)}
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('admin-reports')}
                  className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'admin-reports'
                      ? 'border-[#881337] text-[#881337]'
                      : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.drawer.tabAdminReports(adminReports.length)}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('admin-spaces')}
                  className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'admin-spaces'
                      ? 'border-[#881337] text-[#881337]'
                      : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.drawer.tabAdminSpaces(nominations.length)}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('admin-pros')}
                  className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'admin-pros'
                      ? 'border-[#0F766E] text-[#0F766E]'
                      : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.drawer.tabAdminPros(proNominations.length)}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('admin-articles')}
                  className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'admin-articles'
                      ? 'border-[#881337] text-[#881337]'
                      : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.drawer.tabAdminArticles}
                </button>
              </>
            )}
          </div>
        )}

        <div className="p-6 space-y-4 flex-1">
          {feedback && (
            <p className="text-xs font-medium text-[#881337] bg-white border border-[#E6E1D6] p-3">
              {feedback}
            </p>
          )}

          {!user ? (
            <div className="py-12 text-center space-y-2">
              <p className="font-serif text-xl font-semibold text-[#1C1917]">
                {t.drawer.anonExplainerTitle}
              </p>
              <p className="text-xs text-[#57534E] max-w-md mx-auto leading-relaxed">
                {t.drawer.anonExplainerBody}
              </p>
            </div>
          ) : activeTab === 'my-reports' ? (
            myReports.length === 0 ? (
              <p className="text-sm text-[#57534E] py-8 text-center">
                {t.drawer.noTrackedReports}
              </p>
            ) : (
              <div className="space-y-4">
                {myReports.map((rep) => (
                  <div key={rep.id} className="bg-white border border-[#E6E1D6] p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#1C1917] tabular-nums">
                        {rep.caseCode}
                      </span>
                      <span className="font-medium text-[#881337]">
                        {t.drawer.statusPrefix} {t.enums.statuses[rep.status]}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                      {rep.spaceName} ({rep.city})
                    </h3>
                    <p className="text-xs text-[#57534E]">
                      {t.enums.incidentTypes[rep.incidentType]} · {t.enums.urgencies[rep.urgency]}{' '}
                      · {rep.incidentDate}
                    </p>
                    <p className="text-xs text-[#292524] leading-relaxed">{rep.description}</p>
                    {rep.moderatorNote && (
                      <div className="mt-2 p-3 bg-[#F2EFE9] border border-[#E6E1D6] text-xs">
                        <span className="font-semibold text-[#1C1917]">
                          {t.drawer.moderatorResponseLabel}{' '}
                        </span>
                        <span className="text-[#292524]">{rep.moderatorNote}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          ) : activeTab === 'admin-reports' && isAdmin ? (
            <div className="space-y-4">
              {adminReports.length === 0 ? (
                <p className="text-sm text-[#57534E]">{t.drawer.noCases}</p>
              ) : (
                adminReports.map((rep) => (
                  <div key={rep.id} className="bg-white border border-[#E6E1D6] p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[#1C1917] tabular-nums">
                        {rep.caseCode} ·{' '}
                        {rep.isAnonymousChannel ? t.drawer.channelAnon : t.drawer.channelTracked}
                      </span>
                      <span className="text-[#881337] font-medium">
                        {t.enums.urgencies[rep.urgency]}
                      </span>
                    </div>
                    <h4 className="font-serif text-lg font-semibold text-[#1C1917]">
                      {rep.spaceName} ({rep.city}) — {t.enums.incidentTypes[rep.incidentType]}
                    </h4>
                    <p className="text-xs text-[#57534E]">
                      {t.drawer.dateLabel} {rep.incidentDate} · {t.drawer.requestLabel}{' '}
                      {t.enums.actions[rep.requestedAction]}
                    </p>
                    <p className="text-xs text-[#292524] leading-relaxed">{rep.description}</p>

                    <div className="pt-3 border-t border-[#E6E1D6] space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <select
                          value={statusDrafts[rep.id] || rep.status}
                          onChange={(e) =>
                            setStatusDrafts((prev) => ({
                              ...prev,
                              [rep.id]: e.target.value as ReportStatus,
                            }))
                          }
                          className="px-2.5 py-1.5 text-xs bg-[#FBF9F5] border border-[#D6CEBE]"
                        >
                          {(['rebut', 'en_revisio', 'protocol_activat', 'tancat'] as ReportStatus[]).map(
                            (st) => (
                              <option key={st} value={st}>
                                {t.enums.statuses[st]}
                              </option>
                            )
                          )}
                        </select>
                        <button
                          type="button"
                          disabled={actionBusyId === rep.id}
                          onClick={() => void handleUpdateReport(rep)}
                          className="px-3 py-1.5 text-xs font-medium bg-[#1C1917] text-white hover:bg-[#881337] cursor-pointer"
                        >
                          {actionBusyId === rep.id ? t.drawer.savingBtn : t.drawer.updateCaseBtn}
                        </button>
                      </div>
                      <input
                        type="text"
                        value={noteDrafts[rep.id] ?? rep.moderatorNote}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [rep.id]: e.target.value }))
                        }
                        placeholder={t.drawer.notePlaceholder}
                        className="w-full px-2.5 py-1.5 text-xs bg-[#FBF9F5] border border-[#D6CEBE]"
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : activeTab === 'admin-spaces' && isAdmin ? (
            <div className="space-y-4">
              {nominations.length === 0 ? (
                <p className="text-sm text-[#57534E]">{t.drawer.noNominations}</p>
              ) : (
                nominations.map((nom) => (
                  <div key={nom.id} className="bg-white border border-[#E6E1D6] p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#881337]">
                        {t.enums.spaceTypes[nom.spaceType]} · {nom.city}
                      </span>
                      <span className="font-mono text-[#57534E]">
                        {t.drawer.statusPrefix} {t.enums.nomStatuses[nom.status]}
                      </span>
                    </div>
                    <h4 className="font-serif text-lg font-semibold text-[#1C1917]">{nom.name}</h4>
                    <p className="text-xs text-[#57534E]">
                      {nom.address} · {nom.schedule}
                    </p>
                    <p className="text-xs text-[#292524] leading-relaxed">{nom.whySafe}</p>
                    {nom.status === 'pendent' && (
                      <div className="pt-2 flex gap-2">
                        <button
                          type="button"
                          disabled={actionBusyId === nom.id}
                          onClick={() => void handleApproveNomination(nom)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#881337] text-white cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {t.drawer.approvePublishBtn}
                        </button>
                        <button
                          type="button"
                          disabled={actionBusyId === nom.id}
                          onClick={() => void handleRejectNomination(nom)}
                          className="px-3 py-1.5 text-xs font-medium border border-[#D6CEBE] text-[#57534E] cursor-pointer"
                        >
                          {t.drawer.discardBtn}
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : activeTab === 'admin-pros' && isAdmin ? (
            <div className="space-y-6">
              <div className="space-y-3">
                {proNominations.length === 0 ? (
                  <p className="text-sm text-[#57534E]">{t.drawer.noProNominations}</p>
                ) : (
                  proNominations.map((nom) => (
                    <div key={nom.id} className="bg-white border border-[#E6E1D6] p-5 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#0F766E]">
                          {t.enums.specialties[nom.specialty]} · {nom.city}
                        </span>
                        <span className="font-mono text-[#57534E]">
                          {t.drawer.statusPrefix} {t.enums.nomStatuses[nom.status]}
                        </span>
                      </div>
                      <h4 className="font-serif text-lg font-semibold text-[#1C1917]">{nom.name}</h4>
                      <p className="text-xs text-[#57534E]">
                        {nom.address} · {t.enums.modalities[nom.modality]} · {nom.collegiateNumber}
                      </p>
                      <p className="text-xs text-[#292524] leading-relaxed">{nom.whyVerified}</p>
                      {nom.status === 'pendent' && (
                        <div className="pt-2 flex gap-2">
                          <button
                            type="button"
                            disabled={actionBusyId === nom.id}
                            onClick={() => void handleApproveProNomination(nom)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#0F766E] text-white cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t.drawer.approvePublishBtn}
                          </button>
                          <button
                            type="button"
                            disabled={actionBusyId === nom.id}
                            onClick={() => void handleRejectProNomination(nom)}
                            className="px-3 py-1.5 text-xs font-medium border border-[#D6CEBE] text-[#57534E] cursor-pointer"
                          >
                            {t.drawer.discardBtn}
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {supportProfessionals.length > 0 && (
                <div className="pt-4 border-t border-[#D6CEBE] space-y-3">
                  <h4 className="font-serif text-lg font-semibold text-[#1C1917]">
                    {t.drawer.publishedProsHeading(supportProfessionals.length)}
                  </h4>
                  {supportProfessionals.map((prof) => (
                    <div
                      key={prof.id}
                      className="bg-white border border-[#E6E1D6] p-4 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 text-xs">
                        <p className="font-semibold text-[#0F766E]">
                          {t.enums.specialties[prof.specialty]} · {prof.city}
                        </p>
                        <p className="font-serif text-base font-semibold text-[#1C1917]">
                          {prof.name}
                        </p>
                        <p className="text-[#57534E]">
                          {prof.address} · {prof.collegiateNumber}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={actionBusyId === prof.id}
                        onClick={() => void handleDeleteProfessional(prof)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#D6CEBE] text-[#881337] hover:border-[#881337] shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t.drawer.deleteProBtn}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'admin-articles' && isAdmin ? (
            <div className="space-y-6">
              <form
                onSubmit={handlePublishArticle}
                className={`bg-white p-6 space-y-4 scroll-mt-24 ${
                  editingArticle ? 'border-2 border-[#881337]' : 'border border-[#E6E1D6]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                    {editingArticle ? t.drawer.editArticleTitle : t.drawer.publishArticleTitle}
                  </h3>
                  {editingArticle && (
                    <button
                      type="button"
                      onClick={resetArticleForm}
                      className="text-xs font-medium text-[#57534E] hover:text-[#1C1917] underline underline-offset-2 cursor-pointer"
                    >
                      {t.drawer.artCancelEditBtn}
                    </button>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">{t.drawer.artTitleLabel}</label>
                  <input
                    ref={artTitleInputRef}
                    type="text"
                    required
                    minLength={5}
                    maxLength={160}
                    value={artTitle}
                    onChange={(e) => setArtTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D6CEBE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    {t.drawer.artSubtitleLabel}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={10}
                    maxLength={300}
                    value={artSubtitle}
                    onChange={(e) => setArtSubtitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D6CEBE]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {t.drawer.artCategoryLabel}
                    </label>
                    <select
                      value={artCategory}
                      onChange={(e) => setArtCategory(e.target.value as ArticleCategory)}
                      className="w-full px-3 py-2 text-sm border border-[#D6CEBE]"
                    >
                      {(
                        [
                          'Notícies',
                          'Investigació',
                          'Protocols',
                          'Testimonis',
                          'Guia Pràctica',
                        ] as ArticleCategory[]
                      ).map((cat) => (
                        <option key={cat} value={cat}>
                          {t.enums.categories[cat]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {t.drawer.artAuthorLabel}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={artAuthor}
                      onChange={(e) => setArtAuthor(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D6CEBE]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {t.drawer.artAuthorRoleLabel}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={artAuthorRole}
                      onChange={(e) => setArtAuthorRole(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D6CEBE]"
                    />
                  </div>
                </div>
                <div className="space-y-3 p-4 bg-[#FBF9F5] border border-[#E6E1D6]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-medium text-[#1C1917]">
                      {t.drawer.artImageLabel}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        ref={artImageFileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleArticleImageFileChange(e)}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => artImageFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-white border border-[#D6CEBE] text-[#1C1917] hover:border-[#1C1917] cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        {t.drawer.artUploadImageBtn}
                      </button>
                      {artImageUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setArtImageUrl('');
                            setArtImageCaption('');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-white border border-[#D6CEBE] text-[#881337] hover:border-[#881337] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {t.drawer.artRemoveImageBtn}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 items-start">
                    <div className="w-full sm:w-36 aspect-video bg-[#F2EFE9] border border-[#D6CEBE] overflow-hidden shrink-0 flex items-center justify-center">
                      {artImageUrl ? (
                        <img
                          src={artImageUrl}
                          alt={artTitle || t.drawer.artImageLabel}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#78716C] px-2 text-center">
                          <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                          {t.drawer.artNoImageHint}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 w-full space-y-2">
                      <input
                        type="text"
                        value={artImageUrl}
                        onChange={(e) => setArtImageUrl(e.target.value)}
                        placeholder={t.drawer.artImageUrlPlaceholder}
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#D6CEBE]"
                      />
                      <input
                        type="text"
                        maxLength={240}
                        value={artImageCaption}
                        onChange={(e) => setArtImageCaption(e.target.value)}
                        placeholder={t.drawer.artImageCaptionPlaceholder}
                        aria-label={t.drawer.artImageCaptionLabel}
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#D6CEBE]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] text-[#57534E]">{t.drawer.artImagePresetsLabel}</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(EDITORIAL_IMAGES).map(([key, presetUrl]) => {
                        const selected = artImageUrl === presetUrl;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setArtImageUrl(presetUrl)}
                            className={`w-14 h-10 overflow-hidden border cursor-pointer transition-opacity ${
                              selected
                                ? 'border-2 border-[#881337] opacity-100'
                                : 'border-[#D6CEBE] opacity-75 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={presetUrl}
                              alt={key}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">{t.drawer.artQuoteLabel}</label>
                  <input
                    type="text"
                    maxLength={400}
                    value={artQuote}
                    onChange={(e) => setArtQuote(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D6CEBE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">{t.drawer.artBodyLabel}</label>
                  <RichTextEditor
                    value={artBody}
                    syncKey={editorSyncKey}
                    labels={{
                      ...t.drawer.richText,
                      placeholder: t.drawer.artBodyPlaceholder,
                    }}
                    onChange={setArtBody}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    {t.drawer.artMarginNotesLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={artMarginNotes}
                    onChange={(e) => setArtMarginNotes(e.target.value)}
                    placeholder={t.drawer.artMarginNotesPlaceholder}
                    className="w-full px-3 py-2 text-xs border border-[#D6CEBE]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={actionBusyId === 'new-article'}
                    className="px-5 py-2 text-xs font-medium bg-[#881337] text-white hover:bg-[#6B0F2B] cursor-pointer"
                  >
                    {actionBusyId === 'new-article'
                      ? editingArticle
                        ? t.drawer.savingBtn
                        : t.drawer.artPublishingBtn
                      : editingArticle
                        ? t.drawer.artUpdateBtn
                        : t.drawer.artPublishBtn}
                  </button>
                  {editingArticle && (
                    <button
                      type="button"
                      onClick={resetArticleForm}
                      className="px-4 py-2 text-xs font-medium border border-[#D6CEBE] text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                    >
                      {t.drawer.artCancelEditBtn}
                    </button>
                  )}
                </div>
              </form>

              <div className="pt-4 border-t border-[#D6CEBE] space-y-3">
                <h4 className="font-serif text-lg font-semibold text-[#1C1917]">
                  {t.drawer.publishedArticlesHeading(allArticles.length)}
                </h4>
                {allArticles.length === 0 ? (
                  <p className="text-xs text-[#57534E]">{t.drawer.noPublishedArticles}</p>
                ) : (
                  <div className="space-y-3">
                    {allArticles.map((art) => {
                      const isSeed = seedArticleIds.has(art.id);
                      const isInDb = dbArticleIds.has(art.id);
                      const isBeingEdited = editingArticle?.id === art.id;
                      return (
                        <div
                          key={art.id}
                          className={`p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 border ${
                            isBeingEdited
                              ? 'bg-[#FBF9F5] border-[#881337]'
                              : 'bg-white border-[#E6E1D6]'
                          }`}
                        >
                          <div className="space-y-1 text-xs min-w-0">
                            <p className="font-semibold text-[#881337]">
                              {t.enums.categories[art.category]} · {art.publishedDate}
                            </p>
                            <p className="font-serif text-base font-semibold text-[#1C1917]">
                              {art.title}
                            </p>
                            <p className="text-[#57534E] truncate">{art.authorName}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={actionBusyId === art.id}
                              onClick={() => handleStartEditArticle(art)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border cursor-pointer ${
                                isBeingEdited
                                  ? 'bg-[#881337] border-[#881337] text-white'
                                  : 'border-[#D6CEBE] text-[#1C1917] hover:border-[#1C1917]'
                              }`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              {t.drawer.editBtn}
                            </button>
                            {isInDb && (
                              <button
                                type="button"
                                disabled={actionBusyId === art.id}
                                onClick={() => void handleDeleteArticle(art)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#D6CEBE] text-[#881337] hover:border-[#881337] cursor-pointer"
                              >
                                {isSeed ? (
                                  <RotateCcw className="w-3.5 h-3.5" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                                {isSeed ? t.drawer.artRestoreBtn : t.drawer.deleteBtn}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
