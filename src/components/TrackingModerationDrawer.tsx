import React, { useEffect, useState } from 'react';
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { type User } from 'firebase/auth';
import { CheckCircle2, LogIn, LogOut, Shield, X } from 'lucide-react';
import {
  db,
  handleFirestoreError,
  isAdminUser,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import type { TranslationBundle } from '../i18n/translations';
import {
  type Article,
  type ArticleCategory,
  type ReportStatus,
  type SafetyReport,
  type SpaceNomination,
} from '../types';
import { EDITORIAL_IMAGES } from '../data/editorialData';

interface TrackingModerationDrawerProps {
  t: TranslationBundle;
  open: boolean;
  onClose: () => void;
  user: User | null;
  myReports: SafetyReport[];
  adminReports: SafetyReport[];
  nominations: SpaceNomination[];
  onRefresh: () => void;
}

export const TrackingModerationDrawer: React.FC<TrackingModerationDrawerProps> = ({
  t,
  open,
  onClose,
  user,
  myReports,
  adminReports,
  nominations,
  onRefresh,
}) => {
  const isAdmin = isAdminUser(user);
  const [activeTab, setActiveTab] = useState<
    'my-reports' | 'admin-reports' | 'admin-spaces' | 'admin-articles'
  >('my-reports');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [statusDrafts, setStatusDrafts] = useState<Record<string, ReportStatus>>({});
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [artTitle, setArtTitle] = useState('');
  const [artSubtitle, setArtSubtitle] = useState('');
  const [artCategory, setArtCategory] = useState<ArticleCategory>('Notícies');
  const [artAuthor, setArtAuthor] = useState('Abrazo Seguro');
  const [artBody, setArtBody] = useState('');
  const [artQuote, setArtQuote] = useState('');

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
        description: nom.whySafe,
        protocolSummary: nom.whySafe,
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

  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setActionBusyId('new-article');
    setFeedback(null);
    try {
      const paragraphs = artBody
        .split('\n')
        .map((p) => p.trim())
        .filter((p) => p.length > 0)
        .slice(0, 20);

      const newArt: Omit<Article, 'id' | 'isEditorialSeed'> & {
        createdBy: string;
        createdAt: unknown;
        updatedAt: unknown;
      } = {
        title: artTitle.trim().slice(0, 160),
        subtitle: artSubtitle.trim().slice(0, 300),
        category: artCategory,
        authorName: artAuthor.trim().slice(0, 100),
        authorRole: t.brandName,
        publishedDate: new Date().toLocaleDateString(t.htmlLang, {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        readMinutes: Math.max(2, Math.min(20, paragraphs.length * 2)),
        imageUrl: EDITORIAL_IMAGES.communityCircle,
        imageCaption: t.brandName,
        pullQuote: artQuote.trim().slice(0, 400),
        bodyParagraphs: paragraphs.length > 0 ? paragraphs : [artSubtitle.trim()],
        marginNotes: [t.brandName],
        featured: false,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'articles'), newArt);
      setArtTitle('');
      setArtSubtitle('');
      setArtBody('');
      setArtQuote('');
      setFeedback(t.drawer.articlePublishedMsg);
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'articles');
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
      <div className="w-full max-w-2xl bg-[#FBF9F5] h-full overflow-y-auto border-l border-[#E6E1D6] flex flex-col">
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
          ) : activeTab === 'admin-articles' && isAdmin ? (
            <form
              onSubmit={handlePublishArticle}
              className="bg-white border border-[#E6E1D6] p-6 space-y-4"
            >
              <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                {t.drawer.publishArticleTitle}
              </h3>
              <div>
                <label className="block text-xs font-medium mb-1">{t.drawer.artTitleLabel}</label>
                <input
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
              <div className="grid grid-cols-2 gap-3">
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
                    maxLength={100}
                    value={artAuthor}
                    onChange={(e) => setArtAuthor(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D6CEBE]"
                  />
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
                <textarea
                  required
                  rows={5}
                  value={artBody}
                  onChange={(e) => setArtBody(e.target.value)}
                  placeholder={t.drawer.artBodyPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE]"
                />
              </div>
              <button
                type="submit"
                disabled={actionBusyId === 'new-article'}
                className="px-5 py-2 text-xs font-medium bg-[#881337] text-white hover:bg-[#6B0F2B] cursor-pointer"
              >
                {actionBusyId === 'new-article' ? t.drawer.artPublishingBtn : t.drawer.artPublishBtn}
              </button>
            </form>
          ) : null}
        </div>
      </div>
    </div>
  );
};
