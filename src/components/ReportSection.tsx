import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { type User } from 'firebase/auth';
import { Check, Copy, EyeOff, Lock, ShieldAlert, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType, signInWithGoogle } from '../firebase';
import type { TranslationBundle } from '../i18n/translations';
import {
  FIELD_LIMITS,
  type IncidentType,
  type IncidentUrgency,
  type RequestedAction,
} from '../types';

interface ReportSectionProps {
  t: TranslationBundle;
  user: User | null;
  onReportCreated: () => void;
  onOpenTracking: () => void;
}

const INCIDENT_TYPES: IncidentType[] = [
  'Contacte físic no consentit',
  'Assetjament verbal o sexista',
  'Abús de poder en classes',
  'Intimidació o seguiment',
  "Manca d'actuació organitzativa",
  'Altra situació de risc',
];

const URGENCY_OPTIONS: IncidentUrgency[] = [
  'Incident puntual',
  'Situació recurrent',
  'Risc immediat',
];

const REQUESTED_ACTIONS: RequestedAction[] = [
  'Registre confidencial',
  "Mediació amb l'organització",
  'Alerta comunitària interna',
  'Orientació i suport',
];

function generateCaseCode(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `AS-${year}-${suffix}`;
}

export const ReportSection: React.FC<ReportSectionProps> = ({
  t,
  user,
  onReportCreated,
  onOpenTracking,
}) => {
  const [channelMode, setChannelMode] = useState<'anonymous' | 'tracked'>('anonymous');
  const [incidentType, setIncidentType] = useState<IncidentType>('Contacte físic no consentit');
  const [urgency, setUrgency] = useState<IncidentUrgency>('Incident puntual');
  const [spaceName, setSpaceName] = useState('');
  const [city, setCity] = useState('Barcelona');
  const [incidentDate, setIncidentDate] = useState('');
  const [description, setDescription] = useState('');
  const [requestedAction, setRequestedAction] = useState<RequestedAction>('Registre confidencial');
  const [safeReturnRequested, setSafeReturnRequested] = useState(false);
  const [anonymousToModerators, setAnonymousToModerators] = useState(true);
  const [reporterAlias, setReporterAlias] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    caseCode: string;
    mode: 'anonymous' | 'tracked';
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const resetForm = () => {
    setSpaceName('');
    setIncidentDate('');
    setDescription('');
    setReporterAlias('');
    setSafeReturnRequested(false);
    setErrorMsg(null);
    setSubmittedReceipt(null);
  };

  const handleQuickClearAndHide = () => {
    resetForm();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanSpace = spaceName.trim().slice(0, FIELD_LIMITS.SPACE_NAME_MAX);
    const cleanCity = city.trim().slice(0, FIELD_LIMITS.CITY_MAX);
    const cleanDate = incidentDate.trim().slice(0, FIELD_LIMITS.DATE_MAX);
    const cleanDesc = description.trim().slice(0, FIELD_LIMITS.DESCRIPTION_MAX);

    if (cleanSpace.length < 2) {
      setErrorMsg(t.report.errSpace);
      return;
    }
    if (cleanDate.length < 4) {
      setErrorMsg(t.report.errDate);
      return;
    }
    if (cleanDesc.length < FIELD_LIMITS.DESCRIPTION_MIN) {
      setErrorMsg(t.report.errDesc(FIELD_LIMITS.DESCRIPTION_MIN));
      return;
    }

    const caseCode = generateCaseCode();

    if (channelMode === 'anonymous') {
      setSubmitting(true);
      try {
        await addDoc(collection(db, 'anonymous_reports'), {
          caseCode,
          incidentType,
          urgency,
          spaceName: cleanSpace,
          city: cleanCity,
          incidentDate: cleanDate,
          description: cleanDesc,
          requestedAction,
          safeReturnRequested,
          status: 'rebut',
          moderatorNote: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setSubmittedReceipt({ caseCode, mode: 'anonymous' });
        setSpaceName('');
        setIncidentDate('');
        setDescription('');
        setSafeReturnRequested(false);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'anonymous_reports');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    let activeUser = user;
    if (!activeUser) {
      try {
        activeUser = await signInWithGoogle();
      } catch {
        setErrorMsg(t.report.errAuth);
        return;
      }
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'reports'), {
        caseCode,
        reporterUid: activeUser.uid,
        anonymousToModerators,
        reporterAlias: anonymousToModerators
          ? ''
          : (reporterAlias.trim() || activeUser.displayName || '').slice(0, FIELD_LIMITS.ALIAS_MAX),
        incidentType,
        urgency,
        spaceName: cleanSpace,
        city: cleanCity,
        incidentDate: cleanDate,
        description: cleanDesc,
        requestedAction,
        status: 'rebut',
        moderatorNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedReceipt({ caseCode, mode: 'tracked' });
      setSpaceName('');
      setIncidentDate('');
      setDescription('');
      setReporterAlias('');
      onReportCreated();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'reports');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <section id="denunciar" className="py-16 bg-[#1C1917] text-[#FBF9F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Privacy Guarantees & Safety Briefing */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-widest text-[#F5D0D8] font-medium">
                {t.report.kicker}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                {t.report.heading}
              </h2>
              <p className="text-sm text-[#D6CEBE] leading-relaxed">{t.report.description}</p>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/15">
              <div className="flex items-start gap-3">
                <EyeOff className="w-4 h-4 text-[#F5D0D8] mt-1 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-white">{t.report.bulletAnonTitle}</h3>
                  <p className="text-xs text-[#D6CEBE] leading-relaxed mt-0.5">
                    {t.report.bulletAnonBody}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Lock className="w-4 h-4 text-[#F5D0D8] mt-1 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {t.report.bulletTrackedTitle}
                  </h3>
                  <p className="text-xs text-[#D6CEBE] leading-relaxed mt-0.5">
                    {t.report.bulletTrackedBody}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldAlert className="w-4 h-4 text-[#F5D0D8] mt-1 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-white">{t.report.bulletClearTitle}</h3>
                  <p className="text-xs text-[#D6CEBE] leading-relaxed mt-0.5">
                    {t.report.bulletClearBody}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleQuickClearAndHide}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-white/25 text-[#FBF9F5] hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.report.quickExitBtn}
              </button>
            </div>
          </div>

          {/* Right Column: Confidential Form Card */}
          <div className="lg:col-span-7 bg-[#FBF9F5] text-[#1C1917] border border-[#E6E1D6] p-6 sm:p-8">
            <div className="pb-6 mb-6 border-b border-[#E6E1D6] space-y-3">
              <p className="text-xs font-medium text-[#57534E]">{t.report.privacyLevelLabel}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setChannelMode('anonymous');
                    setErrorMsg(null);
                  }}
                  className={`p-3 text-left border transition-colors cursor-pointer ${
                    channelMode === 'anonymous'
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-white text-[#1C1917] border-[#D6CEBE] hover:border-[#1C1917]'
                  }`}
                >
                  <p className="text-xs font-semibold">{t.report.modeAnonTitle}</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      channelMode === 'anonymous' ? 'text-[#D6CEBE]' : 'text-[#57534E]'
                    }`}
                  >
                    {t.report.modeAnonDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setChannelMode('tracked');
                    setErrorMsg(null);
                  }}
                  className={`p-3 text-left border transition-colors cursor-pointer ${
                    channelMode === 'tracked'
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-white text-[#1C1917] border-[#D6CEBE] hover:border-[#1C1917]'
                  }`}
                >
                  <p className="text-xs font-semibold">{t.report.modeTrackedTitle}</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      channelMode === 'tracked' ? 'text-[#D6CEBE]' : 'text-[#57534E]'
                    }`}
                  >
                    {t.report.modeTrackedDesc}
                  </p>
                </button>
              </div>
            </div>

            {submittedReceipt ? (
              <div className="py-8 space-y-5">
                <p className="text-xs uppercase tracking-widest text-[#881337] font-medium">
                  {t.report.receiptKicker}
                </p>
                <h3 className="font-serif text-3xl font-semibold text-[#1C1917]">
                  {t.report.receiptHeading}
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  {submittedReceipt.mode === 'anonymous'
                    ? t.report.receiptBodyAnon
                    : t.report.receiptBodyTracked}
                </p>

                <div className="p-4 bg-[#F2EFE9] border border-[#D6CEBE] flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] text-[#57534E]">{t.report.receiptCodeLabel}</p>
                    <p className="font-mono text-lg font-semibold text-[#1C1917] tabular-nums">
                      {submittedReceipt.caseCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(submittedReceipt.caseCode)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#D6CEBE] hover:border-[#1C1917] cursor-pointer whitespace-nowrap"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#881337]" />
                        {t.report.copiedBtn}
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        {t.report.copyBtn}
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 text-xs font-medium bg-[#1C1917] text-white hover:bg-[#881337] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.report.sendAnotherBtn}
                  </button>
                  {submittedReceipt.mode === 'tracked' && (
                    <button
                      type="button"
                      onClick={onOpenTracking}
                      className="px-4 py-2 text-xs font-medium border border-[#1C1917] text-[#1C1917] hover:bg-[#F2EFE9] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t.report.viewMyReportsBtn}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      {t.report.fieldType}
                    </label>
                    <select
                      value={incidentType}
                      onChange={(e) => setIncidentType(e.target.value as IncidentType)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6CEBE] focus:outline-none focus:border-[#881337]"
                    >
                      {INCIDENT_TYPES.map((item) => (
                        <option key={item} value={item}>
                          {t.enums.incidentTypes[item]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      {t.report.fieldUrgency}
                    </label>
                    <select
                      value={urgency}
                      onChange={(e) => setUrgency(e.target.value as IncidentUrgency)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6CEBE] focus:outline-none focus:border-[#881337]"
                    >
                      {URGENCY_OPTIONS.map((u) => (
                        <option key={u} value={u}>
                          {t.enums.urgencies[u]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      {t.report.fieldSpace}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.SPACE_NAME_MAX}
                      value={spaceName}
                      onChange={(e) => setSpaceName(e.target.value)}
                      placeholder={t.report.fieldSpacePlaceholder}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6CEBE] focus:outline-none focus:border-[#881337]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      {t.report.fieldCity}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.CITY_MAX}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6CEBE] focus:outline-none focus:border-[#881337]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      {t.report.fieldDate}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.DATE_MAX}
                      value={incidentDate}
                      onChange={(e) => setIncidentDate(e.target.value)}
                      placeholder={t.report.fieldDatePlaceholder}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6CEBE] focus:outline-none focus:border-[#881337]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1C1917] mb-1">
                    {t.report.fieldDescription}
                  </label>
                  <textarea
                    required
                    minLength={FIELD_LIMITS.DESCRIPTION_MIN}
                    maxLength={FIELD_LIMITS.DESCRIPTION_MAX}
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t.report.fieldDescriptionPlaceholder}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D6CEBE] focus:outline-none focus:border-[#881337]"
                  />
                  <p className="mt-1 text-[11px] text-[#57534E] font-mono tabular-nums text-right">
                    {description.length} / {FIELD_LIMITS.DESCRIPTION_MAX}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      {t.report.fieldAction}
                    </label>
                    <select
                      value={requestedAction}
                      onChange={(e) => setRequestedAction(e.target.value as RequestedAction)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6CEBE] focus:outline-none focus:border-[#881337]"
                    >
                      {REQUESTED_ACTIONS.map((a) => (
                        <option key={a} value={a}>
                          {t.enums.actions[a]}
                        </option>
                      ))}
                    </select>
                  </div>

                  {channelMode === 'anonymous' ? (
                    <label className="flex items-start gap-2 text-xs text-[#1C1917] pt-4 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={safeReturnRequested}
                        onChange={(e) => setSafeReturnRequested(e.target.checked)}
                        className="mt-0.5 accent-[#881337]"
                      />
                      <span>{t.report.safeReturnCheck}</span>
                    </label>
                  ) : (
                    <div className="space-y-2 pt-1">
                      <label className="flex items-center gap-2 text-xs text-[#1C1917] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={anonymousToModerators}
                          onChange={(e) => setAnonymousToModerators(e.target.checked)}
                          className="accent-[#881337]"
                        />
                        {t.report.hideIdentityCheck}
                      </label>
                      {!anonymousToModerators && (
                        <input
                          type="text"
                          maxLength={FIELD_LIMITS.ALIAS_MAX}
                          value={reporterAlias}
                          onChange={(e) => setReporterAlias(e.target.value)}
                          placeholder={t.report.aliasPlaceholder}
                          className="w-full px-3 py-1.5 text-xs bg-white border border-[#D6CEBE]"
                        />
                      )}
                    </div>
                  )}
                </div>

                {errorMsg && (
                  <p className="text-xs font-medium text-[#881337] bg-[#881337]/10 border border-[#881337]/25 px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6E1D6]">
                  <span className="text-[11px] text-[#57534E]">
                    {channelMode === 'anonymous'
                      ? t.report.hintAnon
                      : user
                      ? t.report.hintTrackedActive(user.email || '')
                      : t.report.hintTrackedLogin}
                  </span>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 text-xs sm:text-sm font-medium bg-[#881337] text-white hover:bg-[#6B0F2B] disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {submitting
                      ? t.report.submittingBtn
                      : channelMode === 'anonymous'
                      ? t.report.submitAnonBtn
                      : t.report.submitTrackedBtn}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
