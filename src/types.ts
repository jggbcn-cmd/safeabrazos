export type ArticleCategory =
  | 'Investigació'
  | 'Notícies'
  | 'Protocols'
  | 'Testimonis'
  | 'Guia Pràctica';

export interface Article {
  id: string;
  title: string;
  subtitle: string;
  category: ArticleCategory;
  authorName: string;
  authorRole: string;
  publishedDate: string;
  readMinutes: number;
  imageUrl: string;
  imageCaption: string;
  pullQuote: string;
  bodyParagraphs: string[];
  marginNotes: string[];
  featured: boolean;
  isEditorialSeed?: boolean;
}

export type SpaceType = 'Milonga' | 'Pràctica' | 'Escola' | 'Festival';

export interface SafeSpace {
  id: string;
  name: string;
  spaceType: SpaceType;
  city: string;
  neighborhood: string;
  address: string;
  schedule: string;
  description: string;
  protocolSummary: string;
  commitments: string[];
  safetyContact: string;
  websiteUrl: string;
  verifiedBy: string;
}

export interface MapPlaceResult {
  placeId: string;
  spaceKey: string;
  name: string;
  formattedAddress: string;
  city: string;
  location: { lat: number; lng: number };
  rating?: number;
  userRatingCount?: number;
  types?: string[];
  googleMapsUri?: string;
}

export interface SpaceReview {
  id: string;
  spaceKey: string;
  spaceName: string;
  city: string;
  reviewerUid: string;
  reviewerLabel: string;
  safetyScore: number;
  hasVisibleProtocol: boolean;
  respectfulCabeceo: boolean;
  staffResponsive: boolean;
  comment: string;
  createdAt?: unknown;
}

export type IncidentType =
  | 'Assetjament verbal o sexista'
  | 'Contacte físic no consentit'
  | 'Abús de poder en classes'
  | 'Intimidació o seguiment'
  | "Manca d'actuació organitzativa"
  | 'Altra situació de risc';

export type IncidentUrgency = 'Situació recurrent' | 'Incident puntual' | 'Risc immediat';

export type RequestedAction =
  | 'Registre confidencial'
  | "Mediació amb l'organització"
  | 'Alerta comunitària interna'
  | 'Orientació i suport';

export type ReportStatus = 'rebut' | 'en_revisio' | 'protocol_activat' | 'tancat';

export interface SafetyReport {
  id: string;
  caseCode: string;
  reporterUid?: string;
  anonymousToModerators?: boolean;
  reporterAlias?: string;
  safeReturnRequested?: boolean;
  isAnonymousChannel?: boolean;
  incidentType: IncidentType;
  urgency: IncidentUrgency;
  spaceName: string;
  city: string;
  incidentDate: string;
  description: string;
  requestedAction: RequestedAction;
  status: ReportStatus;
  moderatorNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SpaceNomination {
  id: string;
  nomineeUid: string;
  name: string;
  spaceType: SpaceType;
  city: string;
  neighborhood: string;
  address: string;
  schedule: string;
  whySafe: string;
  contactInfo: string;
  status: 'pendent' | 'aprovat' | 'rebutjat';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type SupportSpecialty =
  | 'Psicologia del trauma'
  | 'Assessoria jurídica'
  | 'Atenció mèdica i crisi'
  | 'Treball social i acompanyament'
  | 'Teràpia corporal i somàtica';

export type SupportFocus =
  | 'Agressions físiques i psicològiques'
  | 'Agressions psicològiques i assetjament'
  | 'Agressions físiques i sexuals'
  | 'Suport integral a víctimes';

export type SupportModality = 'Presencial' | 'Online' | 'Presencial i Online';

export interface SupportProfessional {
  id: string;
  name: string;
  specialty: SupportSpecialty;
  supportFocus: SupportFocus;
  modality: SupportModality;
  city: string;
  address: string;
  placeId: string;
  collegiateNumber: string;
  languages: string;
  contactPhone: string;
  contactEmail: string;
  websiteUrl: string;
  description: string;
  verifiedBy: string;
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProfessionalNomination {
  id: string;
  nomineeUid: string;
  name: string;
  specialty: SupportSpecialty;
  supportFocus: SupportFocus;
  modality: SupportModality;
  city: string;
  address: string;
  placeId: string;
  collegiateNumber: string;
  languages: string;
  contactPhone: string;
  contactEmail: string;
  websiteUrl: string;
  whyVerified: string;
  status: 'pendent' | 'aprovat' | 'rebutjat';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const FIELD_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  CASE_CODE_PATTERN: /^AS-[0-9]{4}-[A-Z0-9]{4}$/,
  TITLE_MAX: 160,
  SUBTITLE_MAX: 300,
  SPACE_NAME_MAX: 140,
  CITY_MAX: 80,
  DATE_MAX: 40,
  DESCRIPTION_MIN: 15,
  DESCRIPTION_MAX: 2000,
  COMMENT_MIN: 10,
  COMMENT_MAX: 1000,
  WHY_SAFE_MIN: 15,
  WHY_SAFE_MAX: 1000,
  ALIAS_MAX: 80,
} as const;
