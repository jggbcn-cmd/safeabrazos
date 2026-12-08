import type {
  ArticleCategory,
  IncidentType,
  IncidentUrgency,
  ReportStatus,
  RequestedAction,
  SpaceType,
  SupportFocus,
  SupportModality,
  SupportSpecialty,
} from '../types';

export type LanguageCode = 'es' | 'ca' | 'en' | 'fr' | 'de';

export const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; short: string; label: string }> = [
  { code: 'es', short: 'ES', label: 'Castellano' },
  { code: 'ca', short: 'CA', label: 'Català' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'fr', short: 'FR', label: 'Français' },
  { code: 'de', short: 'DE', label: 'Deutsch' },
];

export interface TranslationBundle {
  htmlLang: string;
  pageTitle: string;
  brandName: string;
  nav: {
    news: string;
    map: string;
    protocols: string;
    tracking: string;
    reportCta: string;
  };
  hero: {
    mastheadLeft: string;
    mastheadRight: string;
    readFullReport: string;
    exploreSafeMap: string;
    statCoverageLabel: string;
    statCoverageValue: (count: number) => string;
    statChannelLabel: string;
    statChannelValue: string;
    statCriteriaLabel: string;
    statCriteriaValue: string;
    needHelpNow: string;
    byAuthor: string;
    readMinutes: (min: number) => string;
  };
  news: {
    featuredHeading: string;
    featuredSubheading: string;
    readShort: string;
    openShort: string;
    allCategories: string;
    searchPlaceholder: string;
    searchAria: string;
    emptySearch: string;
  };
  reader: {
    backToEdition: string;
    closeReader: string;
    readTimeLabel: (min: number) => string;
    marginNotesHeading: string;
    calloutTitle: string;
    calloutBody: string;
    calloutButton: string;
  };
  map: {
    kicker: string;
    heading: string;
    description: string;
    nominateToggleOpen: string;
    nominateToggleClose: string;
    nomTitle: string;
    nomSubtitle: string;
    nomName: string;
    nomNamePlaceholder: string;
    nomType: string;
    nomCity: string;
    nomNeighborhood: string;
    nomNeighborhoodPlaceholder: string;
    nomAddress: string;
    nomAddressPlaceholder: string;
    nomSchedule: string;
    nomSchedulePlaceholder: string;
    nomWhySafe: string;
    nomWhySafePlaceholder: string;
    nomContact: string;
    nomContactPlaceholder: string;
    nomFeedbackLogin: string;
    nomFeedbackMin: (min: number) => string;
    nomFeedbackSuccess: string;
    nomSignedAs: (name: string) => string;
    nomLoginHint: string;
    nomSubmitting: string;
    nomSubmitBtn: string;
    searchPlaceholder: string;
    searchAria: string;
    searchBtn: string;
    filterVerifiedOn: string;
    filterVerifiedOff: string;
    legendVerified: string;
    legendPending: string;
    searchingSpaces: string;
    spacesCountInCity: (count: number, city: string) => string;
    placesError: string;
    mapConfigTitle: string;
    mapConfigBody: string;
    mapInitErrorTitle: string;
    mapInitErrorBody: string;
    listHeading: (city: string) => string;
    listLoading: string;
    listEmpty: string;
    infoVerified: string;
    infoDetected: string;
    infoScore: (avg: string, count: number) => string;
    infoNoReviews: string;
    selectedVerified: (count: number) => string;
    selectedPending: string;
    safetyScoreLabel: string;
    protocolVisiblePct: (pct: number) => string;
    respectfulCabeceoPct: (pct: number) => string;
    staffSupportPct: (pct: number) => string;
    noReviewsYetBox: string;
    reviewsHeading: (count: number) => string;
    verifyBtnOpen: string;
    verifyBtnClose: string;
    reviewLoginRequired: string;
    reviewMinChars: (min: number) => string;
    reviewSuccess: string;
    reviewScoreLabel: string;
    reviewScoreOpts: string[];
    reviewAliasLabel: string;
    reviewAliasPlaceholder: string;
    reviewCheckProtocol: string;
    reviewCheckCabeceo: string;
    reviewCheckStaff: string;
    reviewCommentLabel: string;
    reviewCommentPlaceholder: string;
    reviewSubmitting: string;
    reviewSubmitBtn: string;
    reviewProtocolTag: string;
    reviewConsentTag: string;
    selectMarkerPrompt: string;
    approvedDirectoryTitle: string;
    filterAll: string;
    filterSpaces: string;
    filterProfessionals: string;
    legendProfessional: string;
    addProToggleOpen: string;
    addProToggleClose: string;
    proFormTitleAdmin: string;
    proFormTitleCommunity: string;
    proFormSubtitleAdmin: string;
    proFormSubtitleCommunity: string;
    proNameLabel: string;
    proNamePlaceholder: string;
    proSpecialtyLabel: string;
    proFocusLabel: string;
    proModalityLabel: string;
    proCityLabel: string;
    proAddressLabel: string;
    proAddressPlaceholder: string;
    proLocateBtn: string;
    proLocatingBtn: string;
    proLocatedOk: string;
    proLocateNotFound: string;
    proCollegiateLabel: string;
    proCollegiatePlaceholder: string;
    proLanguagesLabel: string;
    proLanguagesPlaceholder: string;
    proPhoneLabel: string;
    proEmailLabel: string;
    proWebLabel: string;
    proDescLabel: string;
    proDescPlaceholder: string;
    proErrMin: (min: number) => string;
    proErrLocation: string;
    proSuccessAdmin: string;
    proSuccessCommunity: string;
    proSubmitAdminBtn: string;
    proSubmitCommunityBtn: string;
    infoProfessional: string;
    selectedProfessionalVerified: string;
    proDirectoryTitle: string;
    proDirectorySubtitle: string;
    proModalityLabelCard: string;
    proFocusLabelCard: string;
    proCredentialLabelCard: string;
    proLanguagesLabelCard: string;
    proContactLabelCard: string;
  };
  protocols: {
    kicker: string;
    heading: string;
    description: string;
    urgentLabel: string;
    urgentHeading: string;
    urgentBody: string;
    urgentPrompt: string;
    goToReport: string;
  };
  report: {
    kicker: string;
    heading: string;
    description: string;
    bulletAnonTitle: string;
    bulletAnonBody: string;
    bulletTrackedTitle: string;
    bulletTrackedBody: string;
    bulletClearTitle: string;
    bulletClearBody: string;
    quickExitBtn: string;
    privacyLevelLabel: string;
    modeAnonTitle: string;
    modeAnonDesc: string;
    modeTrackedTitle: string;
    modeTrackedDesc: string;
    receiptKicker: string;
    receiptHeading: string;
    receiptBodyAnon: string;
    receiptBodyTracked: string;
    receiptCodeLabel: string;
    copyBtn: string;
    copiedBtn: string;
    sendAnotherBtn: string;
    viewMyReportsBtn: string;
    fieldType: string;
    fieldUrgency: string;
    fieldSpace: string;
    fieldSpacePlaceholder: string;
    fieldCity: string;
    fieldDate: string;
    fieldDatePlaceholder: string;
    fieldDescription: string;
    fieldDescriptionPlaceholder: string;
    fieldAction: string;
    safeReturnCheck: string;
    hideIdentityCheck: string;
    aliasPlaceholder: string;
    errSpace: string;
    errDate: string;
    errDesc: (min: number) => string;
    errAuth: string;
    hintAnon: string;
    hintTrackedActive: (email: string) => string;
    hintTrackedLogin: string;
    submittingBtn: string;
    submitAnonBtn: string;
    submitTrackedBtn: string;
  };
  drawer: {
    kicker: string;
    heading: string;
    closeAria: string;
    verifiedUser: string;
    moderationBadge: string;
    signOut: string;
    signInPrompt: string;
    signInBtn: string;
    tabMyReports: (count: number) => string;
    tabAdminReports: (count: number) => string;
    tabAdminSpaces: (count: number) => string;
    tabAdminPros: (count: number) => string;
    tabAdminArticles: string;
    anonExplainerTitle: string;
    anonExplainerBody: string;
    noTrackedReports: string;
    statusPrefix: string;
    moderatorResponseLabel: string;
    noCases: string;
    channelAnon: string;
    channelTracked: string;
    dateLabel: string;
    requestLabel: string;
    savingBtn: string;
    updateCaseBtn: string;
    notePlaceholder: string;
    noNominations: string;
    approvePublishBtn: string;
    discardBtn: string;
    publishArticleTitle: string;
    artTitleLabel: string;
    artSubtitleLabel: string;
    artCategoryLabel: string;
    artAuthorLabel: string;
    artQuoteLabel: string;
    artBodyLabel: string;
    artBodyPlaceholder: string;
    artPublishingBtn: string;
    artPublishBtn: string;
    caseUpdatedMsg: (code: string) => string;
    nomApprovedMsg: (name: string) => string;
    nomRejectedMsg: (name: string) => string;
    articlePublishedMsg: string;
    noProNominations: string;
    proApprovedMsg: (name: string) => string;
    proRejectedMsg: (name: string) => string;
    publishedProsHeading: (count: number) => string;
    deleteProBtn: string;
    proDeletedMsg: (name: string) => string;
    editArticleTitle: string;
    artUpdateBtn: string;
    artCancelEditBtn: string;
    artUpdatedMsg: string;
    artDeletedMsg: (title: string) => string;
    publishedArticlesHeading: (count: number) => string;
    noPublishedArticles: string;
    editBtn: string;
    deleteBtn: string;
    artAuthorRoleLabel: string;
    artRestoreBtn: string;
    artRestoredMsg: (title: string) => string;
    artImageLabel: string;
    artImageUrlPlaceholder: string;
    artUploadImageBtn: string;
    artRemoveImageBtn: string;
    artImagePresetsLabel: string;
    artImageCaptionLabel: string;
    artImageCaptionPlaceholder: string;
    artNoImageHint: string;
    artImageError: string;
    artBodyRequiredMsg: string;
    artMarginNotesLabel: string;
    artMarginNotesPlaceholder: string;
    richText: {
      bold: string;
      italic: string;
      underline: string;
      strike: string;
      highlight: string;
      heading: string;
      list: string;
      color: string;
      clear: string;
    };
  };
  footer: {
    tagline: string;
    mapsTerms: string;
    privacy: string;
    trackingLink: string;
  };
  enums: {
    categories: Record<ArticleCategory, string>;
    spaceTypes: Record<SpaceType, string>;
    incidentTypes: Record<IncidentType, string>;
    urgencies: Record<IncidentUrgency, string>;
    actions: Record<RequestedAction, string>;
    statuses: Record<ReportStatus, string>;
    nomStatuses: Record<'pendent' | 'aprovat' | 'rebutjat', string>;
    specialties: Record<SupportSpecialty, string>;
    supportFocuses: Record<SupportFocus, string>;
    modalities: Record<SupportModality, string>;
  };
  pillars: Array<{ index: string; title: string; description: string }>;
  helplines: Array<{ name: string; contact: string; detail: string }>;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  es: {
    htmlLang: 'es',
    pageTitle: 'Safe Abrazos — Seguridad de las mujeres en el mundo del tango',
    brandName: 'Safe Abrazos',
    nav: {
      news: 'Noticias y Artículos',
      map: 'Mapa de Espacios',
      protocols: 'Protocolos',
      tracking: 'Seguimiento',
      reportCta: 'Denunciar situación',
    },
    hero: {
      mastheadLeft: 'Observatorio de seguridad y cuidados en el tango · Edición 2026',
      mastheadRight: 'Periodismo independiente · Canal anónimo · Red de espacios verificados',
      readFullReport: 'Leer el reportaje completo',
      exploreSafeMap: 'Explorar mapa de espacios seguros',
      statCoverageLabel: 'Cobertura editorial',
      statCoverageValue: (c) => `${c} publicaciones activas`,
      statChannelLabel: 'Canal de aviso ciudadano',
      statChannelValue: '100% anónimo y cifrado',
      statCriteriaLabel: 'Criterios de verificación',
      statCriteriaValue: 'Reseñas comunitarias',
      needHelpNow: '¿Necesitas ayuda o denunciar ahora? →',
      byAuthor: 'Por',
      readMinutes: (m) => `${m} min de lectura`,
    },
    news: {
      featuredHeading: 'Noticias y artículos destacados',
      featuredSubheading: 'Actualidad, guías y testimonios de la pista',
      readShort: 'Leer →',
      openShort: 'Abrir',
      allCategories: 'Todos',
      searchPlaceholder: 'Buscar artículos o autoras...',
      searchAria: 'Buscar artículos o autoras',
      emptySearch: 'No se han encontrado artículos que coincidan con la búsqueda actual.',
    },
    reader: {
      backToEdition: 'Volver a la edición',
      closeReader: 'Cerrar lector',
      readTimeLabel: (m) => `${m} min de lectura`,
      marginNotesHeading: 'Notas al margen y referencias',
      calloutTitle: '¿Has vivido una situación similar?',
      calloutBody:
        'Puedes registrar un aviso de forma 100% anónima o solicitar mediación confidencial con el equipo del Observatorio.',
      calloutButton: 'Abrir canal de denuncia',
    },
    map: {
      kicker: 'Mapa interactivo de espacios seguros',
      heading: 'Encuentra milongas y escuelas verificadas por la comunidad',
      description:
        'Explora salas de baile y academias sobre el mapa en tiempo real, consulta las reseñas sobre respeto al consentimiento y añade tu verificación comunitaria.',
      nominateToggleOpen: 'Proponer un espacio seguro',
      nominateToggleClose: 'Cerrar propuesta',
      nomTitle: 'Proponer una milonga o escuela para el sello de Espacio Seguro',
      nomSubtitle:
        'El equipo de revisión contrastará el protocolo antes de publicarlo en el directorio.',
      nomName: 'Nombre del espacio *',
      nomNamePlaceholder: 'Ej. Práctica del Raval',
      nomType: 'Tipo *',
      nomCity: 'Ciudad *',
      nomNeighborhood: 'Barrio',
      nomNeighborhoodPlaceholder: 'Ej. Gràcia',
      nomAddress: 'Dirección *',
      nomAddressPlaceholder: 'Calle y número',
      nomSchedule: 'Horario habitual *',
      nomSchedulePlaceholder: 'Ej. Jueves de 20:30 a 00:00',
      nomWhySafe: '¿Por qué lo consideras un espacio seguro? (mínimo 15 caracteres) *',
      nomWhySafePlaceholder:
        'Describe si hay protocolo violeta, persona referente, respeto al cabeceo o intercambio de roles...',
      nomContact: 'Contacto o web de la sala *',
      nomContactPlaceholder: 'Correo o perfil de Instagram',
      nomFeedbackLogin: 'Es necesario iniciar sesión para enviar una propuesta de espacio.',
      nomFeedbackMin: (min) => `Explica con al menos ${min} caracteres por qué este espacio es seguro.`,
      nomFeedbackSuccess: 'Propuesta enviada a revisión comunitaria. ¡Gracias!',
      nomSignedAs: (name) => `Enviando como ${name}`,
      nomLoginHint: 'Te pediremos iniciar sesión con Google para validar la propuesta.',
      nomSubmitting: 'Enviando...',
      nomSubmitBtn: 'Enviar propuesta de verificación',
      searchPlaceholder: 'Buscar barrio o nombre de sala...',
      searchAria: 'Buscar sala de tango en el mapa',
      searchBtn: 'Buscar',
      filterVerifiedOn: 'Mostrando solo verificados',
      filterVerifiedOff: 'Filtrar con reseñas',
      legendVerified: 'Marcador carmesí: con verificación comunitaria',
      legendPending: 'Marcador oscuro: pendiente de reseñas',
      searchingSpaces: 'Buscando espacios...',
      spacesCountInCity: (count, city) => `${count} espacios en ${city}`,
      placesError:
        'No se han podido cargar nuevos espacios desde Google Places en este momento. Puedes revisar las fichas y reseñas comunitarias abajo.',
      mapConfigTitle: 'Mapa en configuración',
      mapConfigBody: 'No se ha detectado la clave de Google Maps en el entorno.',
      mapInitErrorTitle: 'No se pudo inicializar el mapa interactivo',
      mapInitErrorBody:
        'Revisa la clave de Google Maps o la conexión. Mientras tanto, puedes consultar reseñas y proponer espacios desde el panel lateral.',
      listHeading: (city) => `Espacios localizados en ${city}`,
      listLoading: 'Cargando salas y escuelas de tango...',
      listEmpty:
        'Sin resultados con el filtro seleccionado. Prueba desactivar el filtro o cambiar de ciudad.',
      infoVerified: 'Espacio verificado por la comunidad',
      infoDetected: 'Espacio de tango detectado',
      infoScore: (avg, count) =>
        `Seguridad comunitaria: ${avg}/5 (${count} ${count === 1 ? 'reseña' : 'reseñas'})`,
      infoNoReviews: 'Sin reseñas de seguridad todavía',
      selectedVerified: (count) =>
        `Verificado por la comunidad · ${count} ${count === 1 ? 'reseña' : 'reseñas'}`,
      selectedPending: 'Pendiente de verificación comunitaria',
      safetyScoreLabel: 'Puntuación de seguridad',
      protocolVisiblePct: (p) => `Protocolo visible: ${p}%`,
      respectfulCabeceoPct: (p) => `Cabeceo respetuoso: ${p}%`,
      staffSupportPct: (p) => `Apoyo de sala: ${p}%`,
      noReviewsYetBox:
        'Este espacio aún no tiene verificaciones de seguridad registradas. Si has bailado aquí recientemente, puedes ser la primera en valorar si cuenta con un ambiente respetuoso y seguro.',
      reviewsHeading: (c) => `Reseñas y verificaciones (${c})`,
      verifyBtnOpen: 'Verificar espacio',
      verifyBtnClose: 'Cancelar',
      reviewLoginRequired: 'Inicia sesión con Google para verificar que la reseña es real.',
      reviewMinChars: (min) =>
        `Escribe al menos ${min} caracteres explicando tu experiencia en la sala.`,
      reviewSuccess: 'Verificación registrada. Gracias por ayudar a la comunidad.',
      reviewScoreLabel: 'Sensación de seguridad (1-5)',
      reviewScoreOpts: [
        '5 — Muy seguro y acogedor',
        '4 — Seguro en general',
        '3 — Mejorable',
        '2 — Inseguro / sin respuesta',
        '1 — Situación de riesgo grave',
      ],
      reviewAliasLabel: 'Alias público (opcional)',
      reviewAliasPlaceholder: 'Bailarina verificada',
      reviewCheckProtocol: 'Protocolo o referente de seguridad visible en la sala',
      reviewCheckCabeceo: 'Se respeta el "no" sin presiones ni comentarios',
      reviewCheckStaff: 'La organización responde activamente ante cualquier incomodidad',
      reviewCommentLabel: 'Tu reseña *',
      reviewCommentPlaceholder: 'Comenta el ambiente, la iluminación, el trato de la organización...',
      reviewSubmitting: 'Guardando...',
      reviewSubmitBtn: 'Publicar verificación comunitaria',
      reviewProtocolTag: 'Protocolo visible',
      reviewConsentTag: 'Consentimiento respetado',
      selectMarkerPrompt:
        'Selecciona un marcador en el mapa para consultar las verificaciones de seguridad y reseñas de la comunidad.',
      approvedDirectoryTitle: 'Espacios con sello oficial aprobado por el Observatorio',
      filterAll: 'Todos',
      filterSpaces: 'Milongas y escuelas',
      filterProfessionals: 'Profesionales de apoyo',
      legendProfessional: 'Marcador verde azulado: profesional contrastado/a',
      addProToggleOpen: 'Añadir profesional de apoyo',
      addProToggleClose: 'Cerrar formulario profesional',
      proFormTitleAdmin: 'Añadir profesional contrastado al mapa',
      proFormTitleCommunity: 'Proponer profesional de apoyo a víctimas',
      proFormSubtitleAdmin:
        'Se publicará directamente en el mapa tras validar la dirección con Google Maps.',
      proFormSubtitleCommunity:
        'El equipo de moderación contrastará la colegiación y experiencia antes de publicarlo.',
      proNameLabel: 'Nombre completo o centro *',
      proNamePlaceholder: 'Ej. Dra. Laura Méndez · Centro Trauma y Vínculo',
      proSpecialtyLabel: 'Especialidad *',
      proFocusLabel: 'Área de apoyo *',
      proModalityLabel: 'Modalidad *',
      proCityLabel: 'Ciudad *',
      proAddressLabel: 'Dirección de consulta o referencia *',
      proAddressPlaceholder: 'Calle, número o zona',
      proLocateBtn: 'Localizar en el mapa',
      proLocatingBtn: 'Localizando...',
      proLocatedOk: 'Ubicación verificada en Google Maps',
      proLocateNotFound: 'No se encontró esa dirección en Google Maps. Añade calle y ciudad.',
      proCollegiateLabel: 'Nº colegiación / acreditación *',
      proCollegiatePlaceholder: 'Ej. COPC 24189 / ICAB 38910',
      proLanguagesLabel: 'Idiomas de atención *',
      proLanguagesPlaceholder: 'Ej. Español, Catalán, Inglés',
      proPhoneLabel: 'Teléfono de contacto',
      proEmailLabel: 'Correo profesional',
      proWebLabel: 'Web o perfil contrastado',
      proDescLabel: 'Enfoque de apoyo y experiencia (mín. 15 caracteres) *',
      proDescPlaceholder:
        'Describe la experiencia en atención a víctimas de agresiones físicas o psicológicas, trauma o asesoramiento...',
      proErrMin: (min) => `Describe el enfoque profesional con al menos ${min} caracteres.`,
      proErrLocation:
        'Pulsa "Localizar en el mapa" o introduce una dirección válida para ubicarlo en Google Maps.',
      proSuccessAdmin: 'Profesional contrastado añadido y publicado en el mapa.',
      proSuccessCommunity: 'Propuesta enviada para contrastación y verificación comunitaria.',
      proSubmitAdminBtn: 'Publicar profesional en el mapa',
      proSubmitCommunityBtn: 'Enviar profesional a revisión',
      infoProfessional: 'Profesional contrastado/a de apoyo',
      selectedProfessionalVerified: 'Profesional contrastado/a · Apoyo a víctimas',
      proDirectoryTitle: 'Profesionales contrastados de apoyo físico y psicológico',
      proDirectorySubtitle:
        'Psicología del trauma, asesoría jurídica y atención sanitaria verificada para acompañar a víctimas de agresiones.',
      proModalityLabelCard: 'Modalidad:',
      proFocusLabelCard: 'Atención:',
      proCredentialLabelCard: 'Acreditación:',
      proLanguagesLabelCard: 'Idiomas:',
      proContactLabelCard: 'Contacto:',
    },
    protocols: {
      kicker: 'Estándar comunitario',
      heading: 'Protocolo de actuación para milongas y escuelas libres de violencias',
      description:
        'Cuatro compromisos verificables que cualquier organización debe cumplir para obtener el reconocimiento comunitario y garantizar un baile seguro para todas las mujeres.',
      urgentLabel: 'Atención inmediata 24 horas',
      urgentHeading: 'Teléfonos de ayuda urgente y apoyo psicológico',
      urgentBody:
        'Si te encuentras en una situación de peligro inmediato o necesitas asesoramiento jurídico urgente, contacta directamente con los servicios especializados.',
      urgentPrompt:
        '¿Quieres registrar un incidente en la comunidad del tango de forma anónima o confidencial?',
      goToReport: 'Ir al canal de denuncia',
    },
    report: {
      kicker: 'Canal confidencial de denuncias',
      heading: 'Denuncia situaciones de riesgo con privacidad absoluta',
      description:
        'Este formulario te permite comunicar conductas inadecuadas, acoso o falta de seguridad en milongas, prácticas y escuelas. Ninguna denuncia se publica jamás directamente sin revisión ni consentimiento.',
      bulletAnonTitle: 'Opción 100% anónima sin registro',
      bulletAnonBody:
        'En el modo anónimo no recogemos correo electrónico, nombre ni identificador de cuenta. El buzón solo admite envíos cifrados y ninguna persona externa puede leer su contenido.',
      bulletTrackedTitle: 'Seguimiento confidencial opcional',
      bulletTrackedBody:
        'Si deseas consultar en qué estado se encuentra tu aviso o pedir mediación, puedes usar el modo con seguimiento manteniendo oculto tu nombre ante la sala.',
      bulletClearTitle: 'Limpieza rápida de pantalla',
      bulletClearBody:
        'Si compartes dispositivo, puedes borrar el formulario y volver a la portada con un solo clic en cualquier momento.',
      quickExitBtn: 'Salida rápida y limpiar formulario',
      privacyLevelLabel: 'Elige el nivel de privacidad del envío',
      modeAnonTitle: 'Buzón 100% Anónimo',
      modeAnonDesc: 'Sin iniciar sesión · Cero datos personales',
      modeTrackedTitle: 'Confidencial con Seguimiento',
      modeTrackedDesc: 'Consulta el estado de resolución en tu panel privado',
      receiptKicker: 'Registro confidencial completado',
      receiptHeading: 'Hemos recibido tu aviso de forma segura',
      receiptBodyAnon:
        'No se ha guardado ningún dato identificativo ni de sesión. Guarda este código de referencia si deseas citar este caso en el futuro:',
      receiptBodyTracked:
        'Tu aviso queda registrado en tu espacio privado de seguimiento. Solo tú y el equipo de moderación verificado podéis consultarlo.',
      receiptCodeLabel: 'Código de referencia del caso',
      copyBtn: 'Copiar código',
      copiedBtn: 'Copiado',
      sendAnotherBtn: 'Enviar otro aviso',
      viewMyReportsBtn: 'Ver mis denuncias',
      fieldType: 'Tipo de situación *',
      fieldUrgency: 'Nivel de urgencia *',
      fieldSpace: 'Espacio o milonga *',
      fieldSpacePlaceholder: 'Nombre de la sala o clase',
      fieldCity: 'Ciudad *',
      fieldDate: 'Fecha aproximada *',
      fieldDatePlaceholder: 'Ej. 29/11/2026',
      fieldDescription: 'Descripción de los hechos (no incluyas datos tuyos) *',
      fieldDescriptionPlaceholder:
        'Explica qué ocurrió, si había responsable de sala y cómo actuó la organización...',
      fieldAction: 'Acción solicitada',
      safeReturnCheck:
        'Marca si el incidente ocurrió a la salida de la sala o camino al transporte',
      hideIdentityCheck: 'Ocultar mi nombre ante el equipo de mediación',
      aliasPlaceholder: 'Nombre o alias de contacto',
      errSpace: 'Indica el nombre de la milonga, práctica o escuela donde sucedió.',
      errDate: 'Indica una fecha aproximada (ej. Noviembre 2026 o 24/11/2026).',
      errDesc: (min) =>
        `Describe la situación con al menos ${min} caracteres para poder registrarla correctamente.`,
      errAuth:
        'No se completó el inicio de sesión. Si prefieres no identificarte, selecciona el "Buzón 100% Anónimo".',
      hintAnon: 'Envío anónimo sin cuenta de usuaria.',
      hintTrackedActive: (email) => `Sesión activa: ${email}`,
      hintTrackedLogin: 'Se solicitará iniciar sesión para habilitar el seguimiento.',
      submittingBtn: 'Registrando de forma segura...',
      submitAnonBtn: 'Enviar denuncia anónima',
      submitTrackedBtn: 'Enviar con seguimiento privado',
    },
    drawer: {
      kicker: 'Espacio privado y seguimiento',
      heading: 'Mis denuncias y moderación',
      closeAria: 'Cerrar panel',
      verifiedUser: 'Usuaria verificada',
      moderationBadge: 'Moderación',
      signOut: 'Cerrar sesión',
      signInPrompt:
        'Inicia sesión para consultar el estado de las denuncias con seguimiento.',
      signInBtn: 'Acceder con Google',
      tabMyReports: (c) => `Mis denuncias (${c})`,
      tabAdminReports: (c) => `Buzón de casos (${c})`,
      tabAdminSpaces: (c) => `Propuestas de espacios (${c})`,
      tabAdminPros: (c) => `Profesionales (${c})`,
      tabAdminArticles: 'Artículos',
      anonExplainerTitle: 'Las denuncias anónimas no se muestran públicamente',
      anonExplainerBody:
        'Si enviaste una denuncia en modo "100% Anónimo", se protege sin vincularla a ninguna cuenta. Si usaste el modo con seguimiento, inicia sesión para ver su estado.',
      noTrackedReports: 'No tienes ninguna denuncia con seguimiento asociada a esta cuenta.',
      statusPrefix: 'Estado:',
      moderatorResponseLabel: 'Respuesta de moderación:',
      noCases: 'No hay casos registrados todavía.',
      channelAnon: 'Buzón anónimo',
      channelTracked: 'Con seguimiento',
      dateLabel: 'Fecha:',
      requestLabel: 'Solicitud:',
      savingBtn: 'Guardando...',
      updateCaseBtn: 'Actualizar caso',
      notePlaceholder: 'Nota interna o respuesta de seguimiento...',
      noNominations: 'No hay propuestas de espacios pendientes.',
      approvePublishBtn: 'Aprobar y publicar',
      discardBtn: 'Descartar',
      publishArticleTitle: 'Publicar nuevo artículo o noticia',
      artTitleLabel: 'Título *',
      artSubtitleLabel: 'Subtítulo *',
      artCategoryLabel: 'Categoría',
      artAuthorLabel: 'Autora',
      artQuoteLabel: 'Cita destacada',
      artBodyLabel: 'Cuerpo del artículo *',
      artBodyPlaceholder: 'Separa los párrafos con un salto de línea...',
      artPublishingBtn: 'Publicando...',
      artPublishBtn: 'Publicar artículo',
      caseUpdatedMsg: (code) => `Caso ${code} actualizado correctamente.`,
      nomApprovedMsg: (name) => `Espacio "${name}" aprobado y publicado en el directorio.`,
      nomRejectedMsg: (name) => `Propuesta "${name}" marcada como descartada.`,
      articlePublishedMsg: 'Artículo publicado en la portada.',
      noProNominations: 'No hay propuestas de profesionales pendientes.',
      proApprovedMsg: (name) => `Profesional "${name}" contrastado y publicado en el mapa.`,
      proRejectedMsg: (name) => `Propuesta de "${name}" descartada.`,
      publishedProsHeading: (c) => `Profesionales publicados en el mapa (${c})`,
      deleteProBtn: 'Retirar del mapa',
      proDeletedMsg: (name) => `"${name}" retirado del directorio.`,
      editArticleTitle: 'Editar artículo publicado',
      artUpdateBtn: 'Guardar cambios',
      artCancelEditBtn: 'Cancelar edición',
      artUpdatedMsg: 'Artículo actualizado correctamente.',
      artDeletedMsg: (title) => `Artículo "${title}" eliminado.`,
      publishedArticlesHeading: (c) => `Artículos publicados (${c})`,
      noPublishedArticles:
        'Todavía no hay artículos publicados.',
      editBtn: 'Editar',
      deleteBtn: 'Eliminar',
      artAuthorRoleLabel: 'Rol o cargo',
      artRestoreBtn: 'Restaurar original',
      artRestoredMsg: (title) => `Se ha restaurado la versión original de "${title}".`,
      artImageLabel: 'Imagen del artículo (opcional)',
      artImageUrlPlaceholder: 'Pega una URL de imagen (https://...) o sube un archivo',
      artUploadImageBtn: 'Subir imagen',
      artRemoveImageBtn: 'Eliminar imagen',
      artImagePresetsLabel: 'O elige una imagen editorial:',
      artImageCaptionLabel: 'Pie de foto (opcional)',
      artImageCaptionPlaceholder: 'Descripción breve de la imagen',
      artNoImageHint: 'Sin imagen asignada',
      artImageError: 'No se pudo procesar la imagen. Prueba con otra imagen o pega una URL.',
      artBodyRequiredMsg: 'Escribe al menos un párrafo en el cuerpo del artículo.',
      artMarginNotesLabel: 'Notas al margen y referencias (opcional)',
      artMarginNotesPlaceholder: 'Una nota o referencia por línea (máx. 8)',
      richText: {
        bold: 'Negrita',
        italic: 'Cursiva',
        underline: 'Subrayado',
        strike: 'Tachado',
        highlight: 'Resaltar',
        heading: 'Subtítulo',
        list: 'Lista con viñetas',
        color: 'Color de texto',
        clear: 'Quitar formato',
      },
    },
    footer: {
      tagline: 'Observatorio independiente para la seguridad de las mujeres en el tango · © 2026',
      mapsTerms: 'Condiciones de Google Maps',
      privacy: 'Privacidad',
      trackingLink: 'Acceso a seguimiento y moderación',
    },
    enums: {
      categories: {
        Investigació: 'Investigación',
        Notícies: 'Noticias',
        Protocols: 'Protocolos',
        Testimonis: 'Testimonios',
        'Guia Pràctica': 'Guía Práctica',
      },
      spaceTypes: {
        Milonga: 'Milonga',
        Pràctica: 'Práctica',
        Escola: 'Escuela',
        Festival: 'Festival',
      },
      incidentTypes: {
        'Contacte físic no consentit': 'Contacto físico no consentido',
        'Assetjament verbal o sexista': 'Acoso verbal o sexista',
        'Abús de poder en classes': 'Abuso de poder en clases',
        'Intimidació o seguiment': 'Intimidación o seguimiento',
        "Manca d'actuació organitzativa": 'Falta de actuación organizativa',
        'Altra situació de risc': 'Otra situación de riesgo',
      },
      urgencies: {
        'Incident puntual': 'Incidente puntual',
        'Situació recurrent': 'Situación recurrente',
        'Risc immediat': 'Riesgo inmediato',
      },
      actions: {
        'Registre confidencial': 'Registro confidencial',
        "Mediació amb l'organització": 'Mediación con la organización',
        'Alerta comunitària interna': 'Alerta comunitaria interna',
        'Orientació i suport': 'Orientación y apoyo',
      },
      statuses: {
        rebut: 'Recibido',
        en_revisio: 'En revisión',
        protocol_activat: 'Protocolo activado',
        tancat: 'Cerrado',
      },
      nomStatuses: {
        pendent: 'Pendiente',
        aprovat: 'Aprobado',
        rebutjat: 'Descartado',
      },
      specialties: {
        'Psicologia del trauma': 'Psicología del trauma',
        'Assessoria jurídica': 'Asesoría jurídica',
        'Atenció mèdica i crisi': 'Atención médica y crisis',
        'Treball social i acompanyament': 'Trabajo social y acompañamiento',
        'Teràpia corporal i somàtica': 'Terapia corporal y somática',
      },
      supportFocuses: {
        'Agressions físiques i psicològiques': 'Agresiones físicas y psicológicas',
        'Agressions psicològiques i assetjament': 'Agresiones psicológicas y acoso',
        'Agressions físiques i sexuals': 'Agresiones físicas y sexuales',
        'Suport integral a víctimes': 'Apoyo integral a víctimas',
      },
      modalities: {
        Presencial: 'Presencial',
        Online: 'Online',
        'Presencial i Online': 'Presencial y Online',
      },
    },
    pillars: [
      {
        index: '01.',
        title: 'Consentimiento explícito en el abrazo',
        description:
          'Ninguna persona tiene la obligación de aceptar una tanda ni de mantener un abrazo cerrado. Decir que no o detener un baile a mitad de tema es un derecho incuestionable sin necesidad de justificación.',
      },
      {
        index: '02.',
        title: 'Referente de seguridad identificado',
        description:
          'Cada espacio adherido designa una persona visible en recepción o cabina encargada de escuchar cualquier aviso con discreción e intervenir de inmediato.',
      },
      {
        index: '03.',
        title: 'Tolerancia cero y derecho de admisión',
        description:
          'Ante conductas de acoso verbal, tocamientos no consentidos o intimidación reiterada, la organización activa la retirada de la pista y la suspensión de acceso.',
      },
      {
        index: '04.',
        title: 'Protección y no revictimización',
        description:
          'La persona afectada nunca debe demostrar su incomodidad ni confrontar al agresor en público. El acompañamiento y el regreso seguro tienen prioridad absoluta.',
      },
    ],
    helplines: [
      {
        name: 'Línea estatal de atención a violencias machistas',
        contact: '016',
        detail: 'Disponible 24 horas · Gratuita y confidencial · No deja rastro en factura',
      },
      {
        name: 'Atención a mujeres en situación de violencia (Cataluña)',
        contact: '900 900 120',
        detail: 'Gratuito, confidencial y 24 horas · WhatsApp 601 001 122',
      },
      {
        name: 'Emergencias inmediatas',
        contact: '112',
        detail: 'Asistencia policial y sanitaria urgente en toda Europa',
      },
    ],
  },

  ca: {
    htmlLang: 'ca',
    pageTitle: 'Safe Abrazos — Seguretat de les dones al món del tango',
    brandName: 'Safe Abrazos',
    nav: {
      news: 'Notícies i Articles',
      map: "Mapa d'Espais",
      protocols: 'Protocols',
      tracking: 'Seguiment',
      reportCta: 'Denunciar situació',
    },
    hero: {
      mastheadLeft: 'Observatori de seguretat i cures en el tango · Edició 2026',
      mastheadRight: 'Periodisme independent · Canal anònim · Xarxa d’espais verificats',
      readFullReport: 'Llegir el reportatge complet',
      exploreSafeMap: "Explorar mapa d'espais segurs",
      statCoverageLabel: 'Cobertura editorial',
      statCoverageValue: (c) => `${c} publicacions actives`,
      statChannelLabel: "Canal d'avís ciutadà",
      statChannelValue: '100% anònim i xifrat',
      statCriteriaLabel: 'Criteris de verificació',
      statCriteriaValue: 'Ressenyes comunitàries',
      needHelpNow: 'Necessites ajuda o denunciar ara? →',
      byAuthor: 'Per',
      readMinutes: (m) => `${m} min de lectura`,
    },
    news: {
      featuredHeading: 'Notícies i articles destacats',
      featuredSubheading: 'Actualitat, guies i testimonis de la pista',
      readShort: 'Llegir →',
      openShort: 'Obrir',
      allCategories: 'Tots',
      searchPlaceholder: 'Cercar articles o autores...',
      searchAria: 'Cercar articles o autores',
      emptySearch: "No s'han trobat articles que coincideixin amb la cerca actual.",
    },
    reader: {
      backToEdition: "Tornar a l'edició",
      closeReader: 'Tancar lector',
      readTimeLabel: (m) => `${m} min de lectura`,
      marginNotesHeading: 'Notes al marge i referències',
      calloutTitle: 'Has viscut una situació similar?',
      calloutBody:
        "Pots registrar un avís de manera 100% anònima o demanar mediació confidencial amb l'equip de l'Observatori.",
      calloutButton: 'Obrir canal de denúncia',
    },
    map: {
      kicker: "Mapa interactiu d'espais segurs",
      heading: 'Troba milongues i escoles verificades per la comunitat',
      description:
        'Explora sales de ball i acadèmies sobre el mapa en temps real, consulta les ressenyes sobre respecte al consentiment i afegeix la teva verificació comunitària.',
      nominateToggleOpen: 'Proposar un espai segur',
      nominateToggleClose: 'Tancar proposta',
      nomTitle: "Proposar una milonga o escola per al segell d'Espai Segur",
      nomSubtitle:
        "L'equip de revisió contrastarà el protocol abans de publicar-lo al directori.",
      nomName: "Nom de l'espai *",
      nomNamePlaceholder: 'Ex. Pràctica del Raval',
      nomType: 'Tipus *',
      nomCity: 'Ciutat *',
      nomNeighborhood: 'Barri',
      nomNeighborhoodPlaceholder: 'Ex. Gràcia',
      nomAddress: 'Adreça *',
      nomAddressPlaceholder: 'Carrer i número',
      nomSchedule: 'Horari habitual *',
      nomSchedulePlaceholder: 'Ex. Dijous de 20:30 a 00:00',
      nomWhySafe: 'Per què el consideres un espai segur? (mínim 15 caràcters) *',
      nomWhySafePlaceholder:
        'Descriu si hi ha protocol violeta, persona referent, respecte al cabeceo o intercanvi de rols...',
      nomContact: 'Contacte o web de la sala *',
      nomContactPlaceholder: "Correu o perfil d'Instagram",
      nomFeedbackLogin: "Cal iniciar sessió per enviar una proposta d'espai.",
      nomFeedbackMin: (min) =>
        `Explica amb almenys ${min} caràcters per què aquest espai és segur.`,
      nomFeedbackSuccess: 'Proposta enviada a revisió comunitària. Gràcies!',
      nomSignedAs: (name) => `Enviant com a ${name}`,
      nomLoginHint: 'Et demanarem iniciar sessió amb Google per validar la proposta.',
      nomSubmitting: 'Enviant...',
      nomSubmitBtn: 'Enviar proposta de verificació',
      searchPlaceholder: 'Cercar barri o nom de sala...',
      searchAria: 'Cercar sala de tango al mapa',
      searchBtn: 'Cercar',
      filterVerifiedOn: 'Mostrant només verificats',
      filterVerifiedOff: 'Filtrar amb ressenyes',
      legendVerified: 'Marcador carmí: amb verificació comunitària',
      legendPending: 'Marcador fosc: pendent de ressenyes',
      searchingSpaces: 'Cercant espais...',
      spacesCountInCity: (count, city) => `${count} espais a ${city}`,
      placesError:
        "No s'han pogut carregar nous espais des de Google Places en aquest moment. Pots revisar les fitxes i ressenyes comunitàries a sota.",
      mapConfigTitle: 'Mapa en configuració',
      mapConfigBody: "No s'ha detectat la clau de Google Maps a l'entorn.",
      mapInitErrorTitle: "No s'ha pogut inicialitzar el mapa interactiu",
      mapInitErrorBody:
        'Revisa la clau de Google Maps o la connexió. Mentrestant, pots consultar les ressenyes i proposar espais segurs des del panell lateral.',
      listHeading: (city) => `Espais localitzats a ${city}`,
      listLoading: 'Carregant sales i escoles de tango...',
      listEmpty:
        'Cap resultat amb el filtre seleccionat. Prova de desactivar el filtre o canviar de ciutat.',
      infoVerified: 'Espai verificat per la comunitat',
      infoDetected: 'Espai de tango detectat',
      infoScore: (avg, count) =>
        `Seguretat comunitària: ${avg}/5 (${count} ${count === 1 ? 'ressenya' : 'ressenyes'})`,
      infoNoReviews: 'Sense ressenyes de seguretat encara',
      selectedVerified: (count) =>
        `Verificat per la comunitat · ${count} ${count === 1 ? 'ressenya' : 'ressenyes'}`,
      selectedPending: 'Pendent de verificació comunitària',
      safetyScoreLabel: 'Puntuació de seguretat',
      protocolVisiblePct: (p) => `Protocol visible: ${p}%`,
      respectfulCabeceoPct: (p) => `Cabeceo respectuós: ${p}%`,
      staffSupportPct: (p) => `Suport de sala: ${p}%`,
      noReviewsYetBox:
        'Aquest espai encara no té verificacions de seguretat registrades. Si hi has ballat recentment, pots ser la primera a valorar si compta amb un ambient respectuós i segur.',
      reviewsHeading: (c) => `Ressenyes i verificacions (${c})`,
      verifyBtnOpen: 'Verificar espai',
      verifyBtnClose: 'Cancel·lar',
      reviewLoginRequired: 'Cal iniciar sessió amb Google per verificar que la ressenya és real.',
      reviewMinChars: (min) =>
        `Escriu almenys ${min} caràcters explicant la teva experiència a la sala.`,
      reviewSuccess: 'Verificació registrada. Gràcies per ajudar la comunitat.',
      reviewScoreLabel: 'Sensació de seguretat (1-5)',
      reviewScoreOpts: [
        '5 — Molt segur i acollidor',
        '4 — Segur en general',
        '3 — Millorable',
        '2 — Insegur / sense resposta',
        '1 — Situació de risc greu',
      ],
      reviewAliasLabel: 'Àlies públic (opcional)',
      reviewAliasPlaceholder: 'Ballarina verificada',
      reviewCheckProtocol: 'Protocol o referent de seguretat visible a la sala',
      reviewCheckCabeceo: 'Es respecta el "no" sense pressions ni comentaris',
      reviewCheckStaff: "L'organització respon activament davant qualsevol incomoditat",
      reviewCommentLabel: 'La teva ressenya *',
      reviewCommentPlaceholder: "Comenta l'ambient, la il·luminació, el tracte de l'organització...",
      reviewSubmitting: 'Desant...',
      reviewSubmitBtn: 'Publicar verificació comunitària',
      reviewProtocolTag: 'Protocol visible',
      reviewConsentTag: 'Consentiment respectat',
      selectMarkerPrompt:
        'Selecciona un marcador al mapa per consultar les verificacions de seguretat i ressenyes de la comunitat.',
      approvedDirectoryTitle: "Espais amb segell oficial aprovat per l'Observatori",
      filterAll: 'Tots',
      filterSpaces: 'Milongues i escoles',
      filterProfessionals: 'Professionals de suport',
      legendProfessional: 'Marcador verd blavós: professional contrastat/da',
      addProToggleOpen: 'Afegir professional de suport',
      addProToggleClose: 'Tancar formulari professional',
      proFormTitleAdmin: 'Afegir professional contrastat al mapa',
      proFormTitleCommunity: 'Proposar professional de suport a víctimes',
      proFormSubtitleAdmin:
        "Es publicarà directament al mapa després de validar l'adreça amb Google Maps.",
      proFormSubtitleCommunity:
        "L'equip de moderació contrastarà la col·legiació i experiència abans de publicar-lo.",
      proNameLabel: 'Nom complet o centre *',
      proNamePlaceholder: 'Ex. Dra. Laura Méndez · Centre Trauma i Vincle',
      proSpecialtyLabel: 'Especialitat *',
      proFocusLabel: 'Àrea de suport *',
      proModalityLabel: 'Modalitat *',
      proCityLabel: 'Ciutat *',
      proAddressLabel: 'Adreça de consulta o referència *',
      proAddressPlaceholder: 'Carrer, número o zona',
      proLocateBtn: 'Localitzar al mapa',
      proLocatingBtn: 'Localitzant...',
      proLocatedOk: 'Ubicació verificada a Google Maps',
      proLocateNotFound: "No s'ha trobat aquesta adreça a Google Maps. Afegeix carrer i ciutat.",
      proCollegiateLabel: 'Núm. col·legiació / acreditació *',
      proCollegiatePlaceholder: 'Ex. COPC 24189 / ICAB 38910',
      proLanguagesLabel: "Idiomes d'atenció *",
      proLanguagesPlaceholder: 'Ex. Català, Castellà, Anglès',
      proPhoneLabel: 'Telèfon de contacte',
      proEmailLabel: 'Correu professional',
      proWebLabel: 'Web o perfil contrastat',
      proDescLabel: 'Enfocament de suport i experiència (mín. 15 caràcters) *',
      proDescPlaceholder:
        "Descriu l'experiència en atenció a víctimes d'agressions físiques o psicològiques, trauma o assessorament...",
      proErrMin: (min) => `Descriu l'enfocament professional amb almenys ${min} caràcters.`,
      proErrLocation:
        'Prem "Localitzar al mapa" o introdueix una adreça vàlida per ubicar-lo a Google Maps.',
      proSuccessAdmin: 'Professional contrastat afegit i publicat al mapa.',
      proSuccessCommunity: 'Proposta enviada per a contrastació i verificació comunitària.',
      proSubmitAdminBtn: 'Publicar professional al mapa',
      proSubmitCommunityBtn: 'Enviar professional a revisió',
      infoProfessional: 'Professional contrastat/da de suport',
      selectedProfessionalVerified: 'Professional contrastat/da · Suport a víctimes',
      proDirectoryTitle: 'Professionals contrastats de suport físic i psicològic',
      proDirectorySubtitle:
        "Psicologia del trauma, assessoria jurídica i atenció sanitària verificada per acompanyar víctimes d'agressions.",
      proModalityLabelCard: 'Modalitat:',
      proFocusLabelCard: 'Atenció:',
      proCredentialLabelCard: 'Acreditació:',
      proLanguagesLabelCard: 'Idiomes:',
      proContactLabelCard: 'Contacte:',
    },
    protocols: {
      kicker: 'Estàndard comunitari',
      heading: "Protocol d'actuació per a milongues i escoles lliures de violències",
      description:
        'Quatre compromisos verificables que qualsevol organització ha de complir per obtenir el reconeixement comunitari i garantir un ball segur per a totes les dones.',
      urgentLabel: 'Atenció immediata 24 hores',
      urgentHeading: "Telèfons d'ajuda urgent i suport psicològic",
      urgentBody:
        'Si et trobes en una situació de perill immediat o necessites assessorament jurídic urgent, contacta directament amb els serveis especialitzats.',
      urgentPrompt:
        'Vols registrar un incident dins la comunitat de tango de manera anònima o confidencial?',
      goToReport: 'Anar al canal de denúncia',
    },
    report: {
      kicker: 'Canal confidencial de denúncies',
      heading: 'Denuncia situacions de risc amb privacitat absoluta',
      description:
        'Aquest formulari et permet comunicar conductes inadequades, assetjament o manca de seguretat en milongues, pràctiques i escoles. Cap denúncia no es publica mai directament sense revisió ni consentiment.',
      bulletAnonTitle: 'Opció 100% anònima sense registre',
      bulletAnonBody:
        'En el mode anònim no recollim correu electrònic, nom ni identificador de compte. La bústia només admet enviaments xifrats i cap persona externa no pot llegir-ne el contingut.',
      bulletTrackedTitle: 'Seguiment confidencial opcional',
      bulletTrackedBody:
        'Si vols consultar en quin estat es troba el teu avís o demanar mediació, pots utilitzar el mode amb seguiment mantenint ocult el teu nom davant de sala.',
      bulletClearTitle: 'Neteja ràpida de pantalla',
      bulletClearBody:
        'Si comparteixes dispositiu, pots esborrar el formulari i tornar a la portada en un sol clic en qualsevol moment.',
      quickExitBtn: 'Sortida ràpida i netejar formulari',
      privacyLevelLabel: "Tria el nivell de privacitat de l'enviament",
      modeAnonTitle: 'Bústia 100% Anònima',
      modeAnonDesc: 'Sense iniciar sessió · Zero dades personals',
      modeTrackedTitle: 'Confidencial amb Seguiment',
      modeTrackedDesc: "Consulta l'estat de resolució al teu panell privat",
      receiptKicker: 'Registre confidencial completat',
      receiptHeading: 'Hem rebut el teu avís de manera segura',
      receiptBodyAnon:
        "No s'ha desat cap dada identificativa ni de sessió. Guarda aquest codi de referència si vols citar aquest cas en el futur:",
      receiptBodyTracked:
        'El teu avís queda registrat al teu espai privat de seguiment. Només tu i l’equip de moderació verificat podeu consultar-lo.',
      receiptCodeLabel: 'Codi de referència del cas',
      copyBtn: 'Copiar codi',
      copiedBtn: 'Copiat',
      sendAnotherBtn: 'Enviar un altre avís',
      viewMyReportsBtn: 'Veure les meves denúncies',
      fieldType: 'Tipus de situació *',
      fieldUrgency: "Nivell d'urgència *",
      fieldSpace: 'Espai o milonga *',
      fieldSpacePlaceholder: 'Nom de la sala o classe',
      fieldCity: 'Ciutat *',
      fieldDate: 'Data aproximada *',
      fieldDatePlaceholder: 'Ex. 29/11/2026',
      fieldDescription: 'Descripció dels fets (no cal incloure dades teves) *',
      fieldDescriptionPlaceholder:
        "Explica què va passar, si hi havia responsable de sala i com va actuar l'organització...",
      fieldAction: 'Acció sol·licitada',
      safeReturnCheck:
        "Marca si l'incident es va produir a la sortida de la sala o camí al transport",
      hideIdentityCheck: "Ocultar el meu nom davant l'equip de mediació",
      aliasPlaceholder: 'Nom o àlies de contacte',
      errSpace: 'Indica el nom de la milonga, pràctica o escola on va succeir.',
      errDate: 'Indica una data aproximada (ex. Novembre 2026 o 24/11/2026).',
      errDesc: (min) =>
        `Descriu la situació amb almenys ${min} caràcters per poder registrar-la correctament.`,
      errAuth:
        'No s’ha completat l’inici de sessió. Si prefereixes no identificar-te, selecciona la "Bústia 100% Anònima".',
      hintAnon: 'Enviament anònim sense compte d’usuària.',
      hintTrackedActive: (email) => `Sessió activa: ${email}`,
      hintTrackedLogin: 'Es demanarà iniciar sessió per habilitar el seguiment.',
      submittingBtn: 'Registrant de manera segura...',
      submitAnonBtn: 'Enviar denúncia anònima',
      submitTrackedBtn: 'Enviar amb seguiment privat',
    },
    drawer: {
      kicker: 'Espai privat i seguiment',
      heading: 'Les meves denúncies i moderació',
      closeAria: 'Tancar panell',
      verifiedUser: 'Usuària verificada',
      moderationBadge: 'Moderació',
      signOut: 'Tancar sessió',
      signInPrompt: "Inicia sessió per consultar l'estat de les denúncies amb seguiment.",
      signInBtn: 'Accedir amb Google',
      tabMyReports: (c) => `Les meves denúncies (${c})`,
      tabAdminReports: (c) => `Bústia de casos (${c})`,
      tabAdminSpaces: (c) => `Propostes d'espais (${c})`,
      tabAdminPros: (c) => `Professionals (${c})`,
      tabAdminArticles: 'Articles',
      anonExplainerTitle: 'Les denúncies anònimes no es mostren públicament',
      anonExplainerBody:
        'Si vas enviar una denúncia en mode "100% Anònim", es protegeix sense vincular-la a cap compte. Si vas fer servir el mode amb seguiment, inicia sessió per veure’n l’estat.',
      noTrackedReports: 'No tens cap denúncia amb seguiment associada a aquest compte.',
      statusPrefix: 'Estat:',
      moderatorResponseLabel: 'Resposta de moderació:',
      noCases: 'No hi ha casos registrats encara.',
      channelAnon: 'Bústia anònima',
      channelTracked: 'Amb seguiment',
      dateLabel: 'Data:',
      requestLabel: 'Sol·licitud:',
      savingBtn: 'Desant...',
      updateCaseBtn: 'Actualitzar cas',
      notePlaceholder: 'Nota interna o resposta de seguiment...',
      noNominations: "No hi ha propostes d'espais pendents.",
      approvePublishBtn: 'Aprovar i publicar',
      discardBtn: 'Descartar',
      publishArticleTitle: 'Publicar nou article o notícia',
      artTitleLabel: 'Títol *',
      artSubtitleLabel: 'Subtítol *',
      artCategoryLabel: 'Categoria',
      artAuthorLabel: 'Autora',
      artQuoteLabel: 'Cita destacada',
      artBodyLabel: "Cos de l'article *",
      artBodyPlaceholder: 'Separa els paràgrafs amb un salt de línia...',
      artPublishingBtn: 'Publicant...',
      artPublishBtn: 'Publicar article',
      caseUpdatedMsg: (code) => `Cas ${code} actualitzat correctament.`,
      nomApprovedMsg: (name) => `Espai "${name}" aprovat i publicat al directori.`,
      nomRejectedMsg: (name) => `Proposta "${name}" marcada com a descartada.`,
      articlePublishedMsg: 'Article publicat a la portada.',
      noProNominations: 'No hi ha propostes de professionals pendents.',
      proApprovedMsg: (name) => `Professional "${name}" contrastat i publicat al mapa.`,
      proRejectedMsg: (name) => `Proposta de "${name}" descartada.`,
      publishedProsHeading: (c) => `Professionals publicats al mapa (${c})`,
      deleteProBtn: 'Retirar del mapa',
      proDeletedMsg: (name) => `"${name}" retirat del directori.`,
      editArticleTitle: 'Editar article publicat',
      artUpdateBtn: 'Desar canvis',
      artCancelEditBtn: 'Cancel·lar edició',
      artUpdatedMsg: 'Article actualitzat correctament.',
      artDeletedMsg: (title) => `Article "${title}" eliminat.`,
      publishedArticlesHeading: (c) => `Articles publicats (${c})`,
      noPublishedArticles:
        'Encara no hi ha articles publicats.',
      editBtn: 'Editar',
      deleteBtn: 'Eliminar',
      artAuthorRoleLabel: 'Rol o càrrec',
      artRestoreBtn: 'Restaurar original',
      artRestoredMsg: (title) => `S'ha restaurat la versió original de "${title}".`,
      artImageLabel: "Imatge de l'article (opcional)",
      artImageUrlPlaceholder: "Enganxa una URL d'imatge (https://...) o puja un arxiu",
      artUploadImageBtn: 'Pujar imatge',
      artRemoveImageBtn: 'Eliminar imatge',
      artImagePresetsLabel: 'O tria una imatge editorial:',
      artImageCaptionLabel: 'Peu de foto (opcional)',
      artImageCaptionPlaceholder: 'Descripció breu de la imatge',
      artNoImageHint: 'Sense imatge assignada',
      artImageError: "No s'ha pogut processar la imatge. Prova amb una altra imatge o enganxa una URL.",
      artBodyRequiredMsg: "Escriu almenys un paràgraf al cos de l'article.",
      artMarginNotesLabel: 'Notes al marge i referències (opcional)',
      artMarginNotesPlaceholder: 'Una nota o referència per línia (màx. 8)',
      richText: {
        bold: 'Negreta',
        italic: 'Cursiva',
        underline: 'Subratllat',
        strike: 'Ratllat',
        highlight: 'Ressaltar',
        heading: 'Subtítol',
        list: 'Llista amb pics',
        color: 'Color de text',
        clear: 'Treure format',
      },
    },
    footer: {
      tagline: 'Observatori independent per a la seguretat de les dones al tango · © 2026',
      mapsTerms: 'Condicions de Google Maps',
      privacy: 'Privacitat',
      trackingLink: 'Accés a seguiment i moderació',
    },
    enums: {
      categories: {
        Investigació: 'Investigació',
        Notícies: 'Notícies',
        Protocols: 'Protocols',
        Testimonis: 'Testimonis',
        'Guia Pràctica': 'Guia Pràctica',
      },
      spaceTypes: {
        Milonga: 'Milonga',
        Pràctica: 'Pràctica',
        Escola: 'Escola',
        Festival: 'Festival',
      },
      incidentTypes: {
        'Contacte físic no consentit': 'Contacte físic no consentit',
        'Assetjament verbal o sexista': 'Assetjament verbal o sexista',
        'Abús de poder en classes': 'Abús de poder en classes',
        'Intimidació o seguiment': 'Intimidació o seguiment',
        "Manca d'actuació organitzativa": "Manca d'actuació organitzativa",
        'Altra situació de risc': 'Altra situació de risc',
      },
      urgencies: {
        'Incident puntual': 'Incident puntual',
        'Situació recurrent': 'Situació recurrent',
        'Risc immediat': 'Risc immediat',
      },
      actions: {
        'Registre confidencial': 'Registre confidencial',
        "Mediació amb l'organització": "Mediació amb l'organització",
        'Alerta comunitària interna': 'Alerta comunitària interna',
        'Orientació i suport': 'Orientació i suport',
      },
      statuses: {
        rebut: 'Rebut',
        en_revisio: 'En revisió',
        protocol_activat: 'Protocol activat',
        tancat: 'Tancat',
      },
      nomStatuses: {
        pendent: 'Pendent',
        aprovat: 'Aprovat',
        rebutjat: 'Descartat',
      },
      specialties: {
        'Psicologia del trauma': 'Psicologia del trauma',
        'Assessoria jurídica': 'Assessoria jurídica',
        'Atenció mèdica i crisi': 'Atenció mèdica i crisi',
        'Treball social i acompanyament': 'Treball social i acompanyament',
        'Teràpia corporal i somàtica': 'Teràpia corporal i somàtica',
      },
      supportFocuses: {
        'Agressions físiques i psicològiques': 'Agressions físiques i psicològiques',
        'Agressions psicològiques i assetjament': 'Agressions psicològiques i assetjament',
        'Agressions físiques i sexuals': 'Agressions físiques i sexuals',
        'Suport integral a víctimes': 'Suport integral a víctimes',
      },
      modalities: {
        Presencial: 'Presencial',
        Online: 'En línia',
        'Presencial i Online': 'Presencial i en línia',
      },
    },
    pillars: [
      {
        index: '01.',
        title: 'Consentiment explícit a l’abraçada',
        description:
          'Cap persona no té l’obligació d’acceptar una tanda ni de mantenir una abraçada tancada. Dir que no o aturar un ball a mitja peça és un dret inqüestionable sense necessitat de justificació.',
      },
      {
        index: '02.',
        title: 'Referent de seguretat identificat',
        description:
          'Cada espai adherit designa una persona visible a la recepció o cabina encarregada d’escoltar qualsevol avís amb discreció i d’intervenir de manera immediata.',
      },
      {
        index: '03.',
        title: 'Tolerància zero i dret d’admissió',
        description:
          'Davant conductes d’assetjament verbal, tocaments no consentits o intimidació reiterada, l’organització activa la retirada de la pista i la suspensió d’accés.',
      },
      {
        index: '04.',
        title: 'Protecció i no-revictimització',
        description:
          'La persona afectada mai no ha de demostrar la seva incomoditat ni confrontar l’agressor en públic. L’acompanyament i el retorn segur tenen prioritat absoluta.',
      },
    ],
    helplines: [
      {
        name: 'Atenció a dones en situació de violència (Catalunya)',
        contact: '900 900 120',
        detail: 'Gratuït, confidencial i 24 hores · WhatsApp 601 001 122',
      },
      {
        name: 'Línia estatal d’atenció a violències masclistes',
        contact: '016',
        detail: 'Disponible 24 hores · No deixa rastre a la factura telefònica',
      },
      {
        name: 'Emergències immediates',
        contact: '112',
        detail: 'Assistència policial i sanitària urgent en qualsevol municipi',
      },
    ],
  },

  en: {
    htmlLang: 'en',
    pageTitle: 'Safe Abrazos — Women’s Safety in the Tango World',
    brandName: 'Safe Abrazos',
    nav: {
      news: 'News & Articles',
      map: 'Safe Spaces Map',
      protocols: 'Protocols',
      tracking: 'Case Tracking',
      reportCta: 'Report Incident',
    },
    hero: {
      mastheadLeft: 'Tango Safety & Care Observatory · 2026 Edition',
      mastheadRight: 'Independent journalism · Anonymous channel · Verified spaces network',
      readFullReport: 'Read full investigation',
      exploreSafeMap: 'Explore safe spaces map',
      statCoverageLabel: 'Editorial coverage',
      statCoverageValue: (c) => `${c} published features`,
      statChannelLabel: 'Community reporting',
      statChannelValue: '100% anonymous & encrypted',
      statCriteriaLabel: 'Verification criteria',
      statCriteriaValue: 'Community reviews',
      needHelpNow: 'Need help or want to report now? →',
      byAuthor: 'By',
      readMinutes: (m) => `${m} min read`,
    },
    news: {
      featuredHeading: 'Featured News & Articles',
      featuredSubheading: 'Reporting, practical guides, and floor testimonies',
      readShort: 'Read →',
      openShort: 'Open',
      allCategories: 'All',
      searchPlaceholder: 'Search articles or authors...',
      searchAria: 'Search articles or authors',
      emptySearch: 'No articles matched your current search.',
    },
    reader: {
      backToEdition: 'Back to edition',
      closeReader: 'Close reader',
      readTimeLabel: (m) => `${m} min read`,
      marginNotesHeading: 'Margin notes & references',
      calloutTitle: 'Have you experienced a similar situation?',
      calloutBody:
        'You can submit a 100% anonymous report or request confidential mediation with the Observatory team.',
      calloutButton: 'Open reporting channel',
    },
    map: {
      kicker: 'Interactive safe spaces map',
      heading: 'Find milongas and tango schools verified by the community',
      description:
        'Browse dance halls and academies on the live map, inspect consent-focused community reviews, and add your own safety verification.',
      nominateToggleOpen: 'Nominate a safe space',
      nominateToggleClose: 'Close form',
      nomTitle: 'Nominate a milonga or school for the Safe Space seal',
      nomSubtitle:
        'Our review team will verify the venue’s safety protocol before publishing it.',
      nomName: 'Venue name *',
      nomNamePlaceholder: 'e.g. Práctica del Raval',
      nomType: 'Type *',
      nomCity: 'City *',
      nomNeighborhood: 'Neighborhood',
      nomNeighborhoodPlaceholder: 'e.g. Gràcia',
      nomAddress: 'Street address *',
      nomAddressPlaceholder: 'Street and number',
      nomSchedule: 'Regular schedule *',
      nomSchedulePlaceholder: 'e.g. Thursdays 20:30 – 00:00',
      nomWhySafe: 'Why do you consider this space safe? (min. 15 characters) *',
      nomWhySafePlaceholder:
        'Describe visible safety protocols, designated contact person, respectful cabeceo, or role-exchange...',
      nomContact: 'Venue contact or website *',
      nomContactPlaceholder: 'Email or Instagram handle',
      nomFeedbackLogin: 'Please sign in with Google to submit a venue nomination.',
      nomFeedbackMin: (min) =>
        `Please write at least ${min} characters explaining why this venue is safe.`,
      nomFeedbackSuccess: 'Nomination submitted for community review. Thank you!',
      nomSignedAs: (name) => `Submitting as ${name}`,
      nomLoginHint: 'You will be asked to sign in with Google to validate your nomination.',
      nomSubmitting: 'Submitting...',
      nomSubmitBtn: 'Submit verification nomination',
      searchPlaceholder: 'Search neighborhood or venue...',
      searchAria: 'Search tango venue on map',
      searchBtn: 'Search',
      filterVerifiedOn: 'Showing verified only',
      filterVerifiedOff: 'Filter with reviews',
      legendVerified: 'Crimson pin: community-verified',
      legendPending: 'Dark pin: awaiting reviews',
      searchingSpaces: 'Searching venues...',
      spacesCountInCity: (count, city) => `${count} venues in ${city}`,
      placesError:
        'Unable to load additional Google Places results right now. You can still browse existing reviews and nominate venues.',
      mapConfigTitle: 'Map configuration pending',
      mapConfigBody: 'No Google Maps key was detected in the environment.',
      mapInitErrorTitle: 'Unable to initialize interactive map',
      mapInitErrorBody:
        'Please check your Google Maps key or network connection. You can still read reviews and submit nominations from the side panel.',
      listHeading: (city) => `Venues located in ${city}`,
      listLoading: 'Loading tango halls and schools...',
      listEmpty:
        'No venues match the active filter. Try clearing the filter or switching cities.',
      infoVerified: 'Community-verified space',
      infoDetected: 'Detected tango venue',
      infoScore: (avg, count) =>
        `Community safety: ${avg}/5 (${count} ${count === 1 ? 'review' : 'reviews'})`,
      infoNoReviews: 'No safety reviews yet',
      selectedVerified: (count) =>
        `Verified by the community · ${count} ${count === 1 ? 'review' : 'reviews'}`,
      selectedPending: 'Awaiting community verification',
      safetyScoreLabel: 'Safety rating',
      protocolVisiblePct: (p) => `Visible protocol: ${p}%`,
      respectfulCabeceoPct: (p) => `Respectful cabeceo: ${p}%`,
      staffSupportPct: (p) => `Staff support: ${p}%`,
      noReviewsYetBox:
        'This venue does not have safety verifications yet. If you have danced here recently, be the first to share whether the environment feels respectful and safe.',
      reviewsHeading: (c) => `Reviews & verifications (${c})`,
      verifyBtnOpen: 'Verify venue',
      verifyBtnClose: 'Cancel',
      reviewLoginRequired: 'Please sign in with Google to verify that your review is authentic.',
      reviewMinChars: (min) =>
        `Please write at least ${min} characters describing your experience at the venue.`,
      reviewSuccess: 'Verification recorded. Thank you for helping the community.',
      reviewScoreLabel: 'Safety feeling (1-5)',
      reviewScoreOpts: [
        '5 — Very safe and welcoming',
        '4 — Generally safe',
        '3 — Needs improvement',
        '2 — Unsafe / unresponsive',
        '1 — Serious risk situation',
      ],
      reviewAliasLabel: 'Public alias (optional)',
      reviewAliasPlaceholder: 'Verified dancer',
      reviewCheckProtocol: 'Visible safety protocol or designated contact at the venue',
      reviewCheckCabeceo: '"No" is respected without pressure or remarks',
      reviewCheckStaff: 'Organizers respond promptly to any discomfort',
      reviewCommentLabel: 'Your review *',
      reviewCommentPlaceholder: 'Comment on atmosphere, lighting, organizer response...',
      reviewSubmitting: 'Saving...',
      reviewSubmitBtn: 'Publish community verification',
      reviewProtocolTag: 'Visible protocol',
      reviewConsentTag: 'Consent respected',
      selectMarkerPrompt:
        'Select a map marker to view community safety verifications and reviews.',
      approvedDirectoryTitle: 'Spaces with official Observatory approval seal',
      filterAll: 'All',
      filterSpaces: 'Milongas & schools',
      filterProfessionals: 'Support professionals',
      legendProfessional: 'Teal marker: vetted support professional',
      addProToggleOpen: 'Add support professional',
      addProToggleClose: 'Close professional form',
      proFormTitleAdmin: 'Add vetted professional to the map',
      proFormTitleCommunity: 'Nominate a victim support professional',
      proFormSubtitleAdmin:
        'Published directly to the map once the address is validated with Google Maps.',
      proFormSubtitleCommunity:
        'Our moderation team will verify credentials and background before publishing.',
      proNameLabel: 'Full name or center *',
      proNamePlaceholder: 'e.g. Dr. Laura Méndez · Trauma & Care Center',
      proSpecialtyLabel: 'Specialty *',
      proFocusLabel: 'Support focus *',
      proModalityLabel: 'Modality *',
      proCityLabel: 'City *',
      proAddressLabel: 'Clinic or reference address *',
      proAddressPlaceholder: 'Street, number, or district',
      proLocateBtn: 'Locate on map',
      proLocatingBtn: 'Locating...',
      proLocatedOk: 'Location verified on Google Maps',
      proLocateNotFound: 'Address not found on Google Maps. Include street and city.',
      proCollegiateLabel: 'License / accreditation no. *',
      proCollegiatePlaceholder: 'e.g. License #24189 / Bar #38910',
      proLanguagesLabel: 'Languages spoken *',
      proLanguagesPlaceholder: 'e.g. English, Spanish, Catalan',
      proPhoneLabel: 'Contact phone',
      proEmailLabel: 'Professional email',
      proWebLabel: 'Verified website or profile',
      proDescLabel: 'Support approach & experience (min. 15 characters) *',
      proDescPlaceholder:
        'Describe experience supporting survivors of physical or psychological assault, trauma care, or legal counsel...',
      proErrMin: (min) => `Describe the professional approach with at least ${min} characters.`,
      proErrLocation:
        'Click "Locate on map" or enter a valid address to pin on Google Maps.',
      proSuccessAdmin: 'Vetted professional added and published to the map.',
      proSuccessCommunity: 'Nomination submitted for credential verification.',
      proSubmitAdminBtn: 'Publish professional to map',
      proSubmitCommunityBtn: 'Submit professional for review',
      infoProfessional: 'Vetted support professional',
      selectedProfessionalVerified: 'Vetted professional · Survivor support',
      proDirectoryTitle: 'Vetted physical and psychological support professionals',
      proDirectorySubtitle:
        'Trauma psychology, legal counsel, and verified crisis care supporting assault survivors.',
      proModalityLabelCard: 'Modality:',
      proFocusLabelCard: 'Support:',
      proCredentialLabelCard: 'Credential:',
      proLanguagesLabelCard: 'Languages:',
      proContactLabelCard: 'Contact:',
    },
    protocols: {
      kicker: 'Community standard',
      heading: 'Action protocol for violence-free milongas and tango schools',
      description:
        'Four verifiable commitments any organizer must uphold to earn community recognition and ensure safe dancing for all women.',
      urgentLabel: '24-hour immediate support',
      urgentHeading: 'Emergency helplines & psychological support',
      urgentBody:
        'If you are in immediate danger or require urgent legal or medical support, contact specialized services directly.',
      urgentPrompt:
        'Want to log an incident within the tango community anonymously or confidentially?',
      goToReport: 'Go to reporting channel',
    },
    report: {
      kicker: 'Confidential reporting channel',
      heading: 'Report risky situations with complete privacy',
      description:
        'This form allows you to report misconduct, harassment, or unsafe practices at milongas, prácticas, and schools. No report is ever published publicly without review and consent.',
      bulletAnonTitle: '100% anonymous option without sign-in',
      bulletAnonBody:
        'In anonymous mode we collect no email, name, or account ID. The dropbox accepts encrypted submissions only, unreadable by the public.',
      bulletTrackedTitle: 'Optional confidential tracking',
      bulletTrackedBody:
        'If you wish to follow your case status or request mediation, use tracked mode while keeping your identity hidden from venue organizers.',
      bulletClearTitle: 'Quick screen clear',
      bulletClearBody:
        'If you share a device, you can clear the form and return to the top of the page in a single click at any time.',
      quickExitBtn: 'Quick exit & clear form',
      privacyLevelLabel: 'Choose your submission privacy level',
      modeAnonTitle: '100% Anonymous Dropbox',
      modeAnonDesc: 'No login required · Zero personal data',
      modeTrackedTitle: 'Confidential with Tracking',
      modeTrackedDesc: 'Follow resolution status in your private panel',
      receiptKicker: 'Confidential record completed',
      receiptHeading: 'We have safely received your report',
      receiptBodyAnon:
        'No identifying or session data was stored. Save this reference code if you wish to cite this case later:',
      receiptBodyTracked:
        'Your report is stored in your private tracking space. Only you and verified moderators can view it.',
      receiptCodeLabel: 'Case reference code',
      copyBtn: 'Copy code',
      copiedBtn: 'Copied',
      sendAnotherBtn: 'Submit another report',
      viewMyReportsBtn: 'View my reports',
      fieldType: 'Incident type *',
      fieldUrgency: 'Urgency level *',
      fieldSpace: 'Venue or milonga *',
      fieldSpacePlaceholder: 'Hall or school name',
      fieldCity: 'City *',
      fieldDate: 'Approximate date *',
      fieldDatePlaceholder: 'e.g. 29/11/2026',
      fieldDescription: 'Description of what happened (no need to include your details) *',
      fieldDescriptionPlaceholder:
        'Describe what occurred, whether a floor contact was present, and how organizers responded...',
      fieldAction: 'Requested action',
      safeReturnCheck: 'Check if the incident happened outside the venue or on the way home',
      hideIdentityCheck: 'Hide my name from the mediation team',
      aliasPlaceholder: 'Contact name or alias',
      errSpace: 'Please enter the name of the milonga, práctica, or school.',
      errDate: 'Please enter an approximate date (e.g. November 2026).',
      errDesc: (min) =>
        `Please describe the situation with at least ${min} characters so it can be logged properly.`,
      errAuth:
        'Sign-in was not completed. If you prefer not to sign in, choose "100% Anonymous Dropbox".',
      hintAnon: 'Anonymous submission without a user account.',
      hintTrackedActive: (email) => `Signed in as: ${email}`,
      hintTrackedLogin: 'Sign-in will be requested to enable private tracking.',
      submittingBtn: 'Submitting securely...',
      submitAnonBtn: 'Submit anonymous report',
      submitTrackedBtn: 'Submit with private tracking',
    },
    drawer: {
      kicker: 'Private space & tracking',
      heading: 'My reports & moderation',
      closeAria: 'Close panel',
      verifiedUser: 'Verified user',
      moderationBadge: 'Moderation',
      signOut: 'Sign out',
      signInPrompt: 'Sign in to check the status of your tracked reports.',
      signInBtn: 'Sign in with Google',
      tabMyReports: (c) => `My reports (${c})`,
      tabAdminReports: (c) => `Case inbox (${c})`,
      tabAdminSpaces: (c) => `Space nominations (${c})`,
      tabAdminPros: (c) => `Professionals (${c})`,
      tabAdminArticles: 'Articles',
      anonExplainerTitle: 'Anonymous reports are never publicly listed',
      anonExplainerBody:
        'If you submitted in "100% Anonymous" mode, your report is protected without linking any account. If you used tracked mode, sign in to view updates.',
      noTrackedReports: 'You have no tracked reports linked to this account.',
      statusPrefix: 'Status:',
      moderatorResponseLabel: 'Moderator note:',
      noCases: 'No cases recorded yet.',
      channelAnon: 'Anonymous dropbox',
      channelTracked: 'Tracked',
      dateLabel: 'Date:',
      requestLabel: 'Request:',
      savingBtn: 'Saving...',
      updateCaseBtn: 'Update case',
      notePlaceholder: 'Internal note or follow-up response...',
      noNominations: 'No pending venue nominations.',
      approvePublishBtn: 'Approve & publish',
      discardBtn: 'Discard',
      publishArticleTitle: 'Publish new article or news item',
      artTitleLabel: 'Title *',
      artSubtitleLabel: 'Subtitle *',
      artCategoryLabel: 'Category',
      artAuthorLabel: 'Author',
      artQuoteLabel: 'Pull quote',
      artBodyLabel: 'Article body *',
      artBodyPlaceholder: 'Separate paragraphs with a new line...',
      artPublishingBtn: 'Publishing...',
      artPublishBtn: 'Publish article',
      caseUpdatedMsg: (code) => `Case ${code} updated successfully.`,
      nomApprovedMsg: (name) => `Venue "${name}" approved and published to the directory.`,
      nomRejectedMsg: (name) => `Nomination "${name}" marked as discarded.`,
      articlePublishedMsg: 'Article published to the front page.',
      noProNominations: 'No pending professional nominations.',
      proApprovedMsg: (name) => `Professional "${name}" verified and published to the map.`,
      proRejectedMsg: (name) => `Nomination for "${name}" discarded.`,
      publishedProsHeading: (c) => `Professionals on the map (${c})`,
      deleteProBtn: 'Remove from map',
      proDeletedMsg: (name) => `"${name}" removed from directory.`,
      editArticleTitle: 'Edit published article',
      artUpdateBtn: 'Save changes',
      artCancelEditBtn: 'Cancel editing',
      artUpdatedMsg: 'Article updated successfully.',
      artDeletedMsg: (title) => `Article "${title}" deleted.`,
      publishedArticlesHeading: (c) => `Published articles (${c})`,
      noPublishedArticles:
        'No published articles yet.',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      artAuthorRoleLabel: 'Role or title',
      artRestoreBtn: 'Restore original',
      artRestoredMsg: (title) => `Original version of "${title}" restored.`,
      artImageLabel: 'Article image (optional)',
      artImageUrlPlaceholder: 'Paste an image URL (https://...) or upload a file',
      artUploadImageBtn: 'Upload image',
      artRemoveImageBtn: 'Remove image',
      artImagePresetsLabel: 'Or choose an editorial image:',
      artImageCaptionLabel: 'Image caption (optional)',
      artImageCaptionPlaceholder: 'Short image description',
      artNoImageHint: 'No image assigned',
      artImageError: 'Could not process the image. Try a smaller file or paste an image URL.',
      artBodyRequiredMsg: 'Please write at least one paragraph in the article body.',
      artMarginNotesLabel: 'Margin notes & references (optional)',
      artMarginNotesPlaceholder: 'One note or reference per line (max 8)',
      richText: {
        bold: 'Bold',
        italic: 'Italic',
        underline: 'Underline',
        strike: 'Strikethrough',
        highlight: 'Highlight',
        heading: 'Subheading',
        list: 'Bullet list',
        color: 'Text color',
        clear: 'Clear formatting',
      },
    },
    footer: {
      tagline: 'Independent observatory for women’s safety in tango · © 2026',
      mapsTerms: 'Google Maps Terms',
      privacy: 'Privacy',
      trackingLink: 'Case tracking & moderation',
    },
    enums: {
      categories: {
        Investigació: 'Investigation',
        Notícies: 'News',
        Protocols: 'Protocols',
        Testimonis: 'Testimonies',
        'Guia Pràctica': 'Practical Guide',
      },
      spaceTypes: {
        Milonga: 'Milonga',
        Pràctica: 'Práctica',
        Escola: 'School',
        Festival: 'Festival',
      },
      incidentTypes: {
        'Contacte físic no consentit': 'Non-consensual physical contact',
        'Assetjament verbal o sexista': 'Verbal or sexist harassment',
        'Abús de poder en classes': 'Abuse of power in classes',
        'Intimidació o seguiment': 'Intimidation or stalking',
        "Manca d'actuació organitzativa": 'Lack of organizer action',
        'Altra situació de risc': 'Other unsafe situation',
      },
      urgencies: {
        'Incident puntual': 'Single incident',
        'Situació recurrent': 'Recurring situation',
        'Risc immediat': 'Immediate risk',
      },
      actions: {
        'Registre confidencial': 'Confidential log',
        "Mediació amb l'organització": 'Mediation with organizers',
        'Alerta comunitària interna': 'Internal community alert',
        'Orientació i suport': 'Guidance & support',
      },
      statuses: {
        rebut: 'Received',
        en_revisio: 'Under review',
        protocol_activat: 'Protocol activated',
        tancat: 'Closed',
      },
      nomStatuses: {
        pendent: 'Pending',
        aprovat: 'Approved',
        rebutjat: 'Discarded',
      },
      specialties: {
        'Psicologia del trauma': 'Trauma psychology',
        'Assessoria jurídica': 'Legal counsel',
        'Atenció mèdica i crisi': 'Medical & crisis care',
        'Treball social i acompanyament': 'Social work & advocacy',
        'Teràpia corporal i somàtica': 'Somatic & body therapy',
      },
      supportFocuses: {
        'Agressions físiques i psicològiques': 'Physical & psychological assault',
        'Agressions psicològiques i assetjament': 'Psychological abuse & harassment',
        'Agressions físiques i sexuals': 'Physical & sexual assault',
        'Suport integral a víctimes': 'Comprehensive survivor support',
      },
      modalities: {
        Presencial: 'In-person',
        Online: 'Online',
        'Presencial i Online': 'In-person & Online',
      },
    },
    pillars: [
      {
        index: '01.',
        title: 'Explicit consent in the embrace',
        description:
          'No one is obligated to accept a tanda or remain in a close embrace. Saying no or stopping a dance mid-song is an unquestionable right requiring zero justification.',
      },
      {
        index: '02.',
        title: 'Identified safety contact',
        description:
          'Every participating venue designates a visible person at reception or the DJ booth trained to listen discreetly and intervene immediately.',
      },
      {
        index: '03.',
        title: 'Zero tolerance & right of admission',
        description:
          'Upon verbal harassment, non-consensual touching, or repeated intimidation, organizers enforce immediate floor removal and access suspension.',
      },
      {
        index: '04.',
        title: 'Protection without revictimization',
        description:
          'The affected dancer never has to prove her discomfort or confront the aggressor publicly. Accompaniment and a safe trip home come first.',
      },
    ],
    helplines: [
      {
        name: 'National helpline against gender violence (Spain)',
        contact: '016',
        detail: '24/7 free & confidential · Leaves no trace on phone bills',
      },
      {
        name: '24h Women’s Support Line (Catalonia)',
        contact: '900 900 120',
        detail: 'Free, confidential & 24 hours · WhatsApp +34 601 001 122',
      },
      {
        name: 'European Emergency Number',
        contact: '112',
        detail: 'Immediate police and medical assistance across Europe',
      },
    ],
  },

  fr: {
    htmlLang: 'fr',
    pageTitle: 'Safe Abrazos — Sécurité des femmes dans le monde du tango',
    brandName: 'Safe Abrazos',
    nav: {
      news: 'Actualités et Articles',
      map: 'Carte des Lieux',
      protocols: 'Protocoles',
      tracking: 'Suivi',
      reportCta: 'Signaler un incident',
    },
    hero: {
      mastheadLeft: 'Observatoire de sécurité et de soin dans le tango · Édition 2026',
      mastheadRight: 'Journalisme indépendant · Canal anonyme · Réseau de lieux vérifiés',
      readFullReport: 'Lire le dossier complet',
      exploreSafeMap: 'Explorer la carte des lieux sûrs',
      statCoverageLabel: 'Couverture éditoriale',
      statCoverageValue: (c) => `${c} publications actives`,
      statChannelLabel: 'Signalement citoyen',
      statChannelValue: '100% anonyme et chiffré',
      statCriteriaLabel: 'Critères de vérification',
      statCriteriaValue: 'Avis de la communauté',
      needHelpNow: "Besoin d'aide ou signaler maintenant ? →",
      byAuthor: 'Par',
      readMinutes: (m) => `${m} min de lecture`,
    },
    news: {
      featuredHeading: 'Actualités et articles à la une',
      featuredSubheading: 'Enquêtes, guides pratiques et témoignages de piste',
      readShort: 'Lire →',
      openShort: 'Ouvrir',
      allCategories: 'Tous',
      searchPlaceholder: 'Rechercher articles ou autrices...',
      searchAria: 'Rechercher articles ou autrices',
      emptySearch: 'Aucun article ne correspond à votre recherche.',
    },
    reader: {
      backToEdition: "Retour à l'édition",
      closeReader: 'Fermer le lecteur',
      readTimeLabel: (m) => `${m} min de lecture`,
      marginNotesHeading: 'Notes en marge et références',
      calloutTitle: 'Avez-vous vécu une situation similaire ?',
      calloutBody:
        "Vous pouvez enregistrer un signalement 100% anonyme ou demander une médiation confidentielle avec l'équipe de l'Observatoire.",
      calloutButton: 'Ouvrir le canal de signalement',
    },
    map: {
      kicker: 'Carte interactive des lieux sûrs',
      heading: 'Trouvez des milongas et écoles vérifiées par la communauté',
      description:
        'Parcourez les salles de danse et académies sur la carte en temps réel, consultez les avis sur le respect du consentement et ajoutez votre vérification.',
      nominateToggleOpen: 'Proposer un lieu sûr',
      nominateToggleClose: 'Fermer le formulaire',
      nomTitle: 'Proposer une milonga ou école pour le label Lieu Sûr',
      nomSubtitle:
        'Notre équipe examinera le protocole du lieu avant sa publication dans le répertoire.',
      nomName: 'Nom du lieu *',
      nomNamePlaceholder: 'Ex. Práctica del Raval',
      nomType: 'Type *',
      nomCity: 'Ville *',
      nomNeighborhood: 'Quartier',
      nomNeighborhoodPlaceholder: 'Ex. Gràcia',
      nomAddress: 'Adresse *',
      nomAddressPlaceholder: 'Rue et numéro',
      nomSchedule: 'Horaires habituels *',
      nomSchedulePlaceholder: 'Ex. Jeudi 20h30 – 00h00',
      nomWhySafe: 'Pourquoi considérez-vous ce lieu sûr ? (min. 15 caractères) *',
      nomWhySafePlaceholder:
        'Décrivez la présence d’un protocole, d’une personne référente, le respect du cabeceo...',
      nomContact: 'Contact ou site du lieu *',
      nomContactPlaceholder: 'E-mail ou compte Instagram',
      nomFeedbackLogin: 'Veuillez vous connecter avec Google pour proposer un lieu.',
      nomFeedbackMin: (min) =>
        `Veuillez rédiger au moins ${min} caractères expliquant pourquoi ce lieu est sûr.`,
      nomFeedbackSuccess: 'Proposition envoyée pour examen communautaire. Merci !',
      nomSignedAs: (name) => `Envoi en tant que ${name}`,
      nomLoginHint: 'Une connexion Google sera demandée pour valider votre proposition.',
      nomSubmitting: 'Envoi...',
      nomSubmitBtn: 'Envoyer la proposition',
      searchPlaceholder: 'Chercher un quartier ou une salle...',
      searchAria: 'Chercher une salle de tango sur la carte',
      searchBtn: 'Chercher',
      filterVerifiedOn: 'Vérifiés uniquement',
      filterVerifiedOff: 'Filtrer avec avis',
      legendVerified: 'Marqueur carmin : vérifié par la communauté',
      legendPending: 'Marqueur sombre : en attente d’avis',
      searchingSpaces: 'Recherche de lieux...',
      spacesCountInCity: (count, city) => `${count} lieux à ${city}`,
      placesError:
        'Impossible de charger de nouveaux résultats Google Places pour le moment. Vous pouvez consulter les avis existants ci-contre.',
      mapConfigTitle: 'Carte en configuration',
      mapConfigBody: 'Aucune clé Google Maps détectée.',
      mapInitErrorTitle: "Impossible d'initialiser la carte interactive",
      mapInitErrorBody:
        'Vérifiez la clé Google Maps ou votre connexion. Vous pouvez consulter les avis dans le panneau latéral.',
      listHeading: (city) => `Lieux localisés à ${city}`,
      listLoading: 'Chargement des salles et écoles de tango...',
      listEmpty: 'Aucun résultat avec ce filtre. Désactivez le filtre ou changez de ville.',
      infoVerified: 'Lieu vérifié par la communauté',
      infoDetected: 'Lieu de tango détecté',
      infoScore: (avg, count) =>
        `Sécurité communautaire : ${avg}/5 (${count} ${count === 1 ? 'avis' : 'avis'})`,
      infoNoReviews: "Pas encore d'avis de sécurité",
      selectedVerified: (count) => `Vérifié par la communauté · ${count} avis`,
      selectedPending: 'En attente de vérification communautaire',
      safetyScoreLabel: 'Note de sécurité',
      protocolVisiblePct: (p) => `Protocole visible : ${p}%`,
      respectfulCabeceoPct: (p) => `Cabeceo respectueux : ${p}%`,
      staffSupportPct: (p) => `Soutien de l'équipe : ${p}%`,
      noReviewsYetBox:
        'Ce lieu ne dispose pas encore de vérifications de sécurité. Si vous y avez dansé récemment, partagez votre expérience pour aider la communauté.',
      reviewsHeading: (c) => `Avis et vérifications (${c})`,
      verifyBtnOpen: 'Vérifier ce lieu',
      verifyBtnClose: 'Annuler',
      reviewLoginRequired: 'Connectez-vous avec Google pour authentifier votre avis.',
      reviewMinChars: (min) => `Écrivez au moins ${min} caractères décrivant votre expérience.`,
      reviewSuccess: 'Vérification enregistrée. Merci pour votre contribution.',
      reviewScoreLabel: 'Sentiment de sécurité (1-5)',
      reviewScoreOpts: [
        '5 — Très sûr et accueillant',
        '4 — Globalement sûr',
        '3 — À améliorer',
        '2 — Peu sûr / sans réponse',
        '1 — Situation à risque grave',
      ],
      reviewAliasLabel: 'Pseudonyme public (optionnel)',
      reviewAliasPlaceholder: 'Danseuse vérifiée',
      reviewCheckProtocol: 'Protocole ou personne référente visible dans la salle',
      reviewCheckCabeceo: 'Le « non » est respecté sans pression ni remarque',
      reviewCheckStaff: "L'organisation réagit rapidement en cas de malaise",
      reviewCommentLabel: 'Votre avis *',
      reviewCommentPlaceholder: "Commentez l'ambiance, l'éclairage, la réactivité...",
      reviewSubmitting: 'Enregistrement...',
      reviewSubmitBtn: 'Publier la vérification',
      reviewProtocolTag: 'Protocole visible',
      reviewConsentTag: 'Consentement respecté',
      selectMarkerPrompt:
        'Sélectionnez un marqueur sur la carte pour consulter les vérifications et avis.',
      approvedDirectoryTitle: "Lieux labellisés officiellement par l'Observatoire",
      filterAll: 'Tous',
      filterSpaces: 'Milongas et écoles',
      filterProfessionals: 'Professionnel·le·s de soutien',
      legendProfessional: 'Marqueur bleu-vert : professionnel·le vérifié·e',
      addProToggleOpen: 'Ajouter un·e professionnel·le',
      addProToggleClose: 'Fermer le formulaire',
      proFormTitleAdmin: 'Ajouter un·e professionnel·le vérifié·e sur la carte',
      proFormTitleCommunity: 'Proposer un·e professionnel·le de soutien aux victimes',
      proFormSubtitleAdmin:
        'Publication directe sur la carte après validation de l’adresse via Google Maps.',
      proFormSubtitleCommunity:
        'La modération vérifiera les accréditations et références avant publication.',
      proNameLabel: 'Nom complet ou centre *',
      proNamePlaceholder: 'Ex. Dre Laura Méndez · Centre Trauma & Soin',
      proSpecialtyLabel: 'Spécialité *',
      proFocusLabel: "Domaine d'accompagnement *",
      proModalityLabel: 'Modalité *',
      proCityLabel: 'Ville *',
      proAddressLabel: 'Adresse du cabinet ou repère *',
      proAddressPlaceholder: 'Rue, numéro ou quartier',
      proLocateBtn: 'Localiser sur la carte',
      proLocatingBtn: 'Localisation...',
      proLocatedOk: 'Position vérifiée sur Google Maps',
      proLocateNotFound: 'Adresse introuvable sur Google Maps. Précisez rue et ville.',
      proCollegiateLabel: "N° d'ordre / accréditation *",
      proCollegiatePlaceholder: 'Ex. RPPS / Barreau 38910',
      proLanguagesLabel: 'Langues parlées *',
      proLanguagesPlaceholder: 'Ex. Français, Espagnol, Anglais',
      proPhoneLabel: 'Téléphone de contact',
      proEmailLabel: 'E-mail professionnel',
      proWebLabel: 'Site ou profil vérifié',
      proDescLabel: 'Approche et expérience (min. 15 caractères) *',
      proDescPlaceholder:
        'Décrivez l’expérience auprès des victimes d’agressions physiques ou psychologiques, trauma ou conseil...',
      proErrMin: (min) => `Décrivez l’approche professionnelle avec au moins ${min} caractères.`,
      proErrLocation:
        'Cliquez sur « Localiser sur la carte » ou indiquez une adresse valide.',
      proSuccessAdmin: 'Professionnel·le vérifié·e ajouté·e et publié·e sur la carte.',
      proSuccessCommunity: 'Proposition envoyée pour vérification des références.',
      proSubmitAdminBtn: 'Publier sur la carte',
      proSubmitCommunityBtn: 'Soumettre pour vérification',
      infoProfessional: 'Professionnel·le de soutien vérifié·e',
      selectedProfessionalVerified: 'Professionnel·le vérifié·e · Soutien aux victimes',
      proDirectoryTitle: 'Réseau vérifié de soutien physique et psychologique',
      proDirectorySubtitle:
        'Psychologie du trauma, conseil juridique et soins de crise vérifiés pour accompagner les victimes.',
      proModalityLabelCard: 'Modalité :',
      proFocusLabelCard: 'Accompagnement :',
      proCredentialLabelCard: 'Accréditation :',
      proLanguagesLabelCard: 'Langues :',
      proContactLabelCard: 'Contact :',
    },
    protocols: {
      kicker: 'Standard communautaire',
      heading: 'Protocole d’action pour des milongas et écoles sans violences',
      description:
        'Quatre engagements vérifiables que toute organisation doit respecter pour obtenir la reconnaissance communautaire et garantir un bal sûr aux femmes.',
      urgentLabel: 'Assistance immédiate 24h/24',
      urgentHeading: "Lignes d'aide d'urgence et soutien psychologique",
      urgentBody:
        'En cas de danger immédiat ou de besoin urgent de soutien juridique, contactez directement les services spécialisés.',
      urgentPrompt:
        'Vous souhaitez signaler un incident dans la communauté tango de façon anonyme ou confidentielle ?',
      goToReport: 'Accéder au signalement',
    },
    report: {
      kicker: 'Canal confidentiel de signalement',
      heading: 'Signalez les situations à risque en toute confidentialité',
      description:
        'Ce formulaire vous permet de signaler des comportements inappropriés, du harcèlement ou un manque de sécurité. Aucun signalement n’est jamais publié sans examen et consentement.',
      bulletAnonTitle: 'Option 100% anonyme sans inscription',
      bulletAnonBody:
        'En mode anonyme, aucun e-mail, nom ni identifiant n’est collecté. La boîte de dépôt chiffrée reste strictement inaccessible au public.',
      bulletTrackedTitle: 'Suivi confidentiel optionnel',
      bulletTrackedBody:
        'Pour suivre l’avancement de votre dossier ou demander une médiation, utilisez le mode avec suivi tout en masquant votre nom à la salle.',
      bulletClearTitle: 'Effacement rapide de l’écran',
      bulletClearBody:
        'Si vous partagez votre appareil, effacez le formulaire et revenez en haut de page en un clic à tout moment.',
      quickExitBtn: 'Sortie rapide et effacer',
      privacyLevelLabel: "Choisissez le niveau de confidentialité de l'envoi",
      modeAnonTitle: 'Boîte 100% Anonyme',
      modeAnonDesc: 'Sans connexion · Zéro donnée personnelle',
      modeTrackedTitle: 'Confidentiel avec Suivi',
      modeTrackedDesc: 'Consultez le statut dans votre espace privé',
      receiptKicker: 'Enregistrement confidentiel terminé',
      receiptHeading: 'Nous avons bien reçu votre signalement',
      receiptBodyAnon:
        'Aucune donnée d’identification ni de session n’a été enregistrée. Conservez ce code de référence si nécessaire :',
      receiptBodyTracked:
        'Votre signalement est enregistré dans votre espace privé. Seules vous et la modération vérifiée y avez accès.',
      receiptCodeLabel: 'Code de référence du dossier',
      copyBtn: 'Copier le code',
      copiedBtn: 'Copié',
      sendAnotherBtn: 'Envoyer un autre signalement',
      viewMyReportsBtn: 'Voir mes signalements',
      fieldType: 'Type de situation *',
      fieldUrgency: "Niveau d'urgence *",
      fieldSpace: 'Lieu ou milonga *',
      fieldSpacePlaceholder: 'Nom de la salle ou école',
      fieldCity: 'Ville *',
      fieldDate: 'Date approximative *',
      fieldDatePlaceholder: 'Ex. 29/11/2026',
      fieldDescription: 'Description des faits (sans vos données personnelles) *',
      fieldDescriptionPlaceholder:
        "Décrivez les faits, la présence d'un référent et la réaction de l'organisation...",
      fieldAction: 'Action souhaitée',
      safeReturnCheck: "Cocher si l'incident a eu lieu à la sortie ou sur le trajet retour",
      hideIdentityCheck: "Masquer mon nom auprès de l'équipe de médiation",
      aliasPlaceholder: 'Nom ou pseudonyme de contact',
      errSpace: 'Indiquez le nom de la milonga, práctica ou école concernée.',
      errDate: 'Indiquez une date approximative (ex. Novembre 2026).',
      errDesc: (min) => `Décrivez la situation avec au moins ${min} caractères.`,
      errAuth:
        'Connexion non finalisée. Choisissez « Boîte 100% Anonyme » si vous préférez ne pas vous identifier.',
      hintAnon: 'Envoi anonyme sans compte utilisateur.',
      hintTrackedActive: (email) => `Session active : ${email}`,
      hintTrackedLogin: 'Une connexion sera demandée pour activer le suivi.',
      submittingBtn: 'Enregistrement sécurisé...',
      submitAnonBtn: 'Envoyer anonymement',
      submitTrackedBtn: 'Envoyer avec suivi privé',
    },
    drawer: {
      kicker: 'Espace privé et suivi',
      heading: 'Mes signalements et modération',
      closeAria: 'Fermer le panneau',
      verifiedUser: 'Utilisatrice vérifiée',
      moderationBadge: 'Modération',
      signOut: 'Déconnexion',
      signInPrompt: 'Connectez-vous pour consulter vos signalements avec suivi.',
      signInBtn: 'Connexion avec Google',
      tabMyReports: (c) => `Mes signalements (${c})`,
      tabAdminReports: (c) => `Dossiers reçus (${c})`,
      tabAdminSpaces: (c) => `Lieux proposés (${c})`,
      tabAdminPros: (c) => `Professionnel·le·s (${c})`,
      tabAdminArticles: 'Articles',
      anonExplainerTitle: 'Les signalements anonymes ne sont jamais publics',
      anonExplainerBody:
        'En mode « 100% Anonyme », aucun compte n’est associé. Si vous avez choisi le mode avec suivi, connectez-vous pour voir les mises à jour.',
      noTrackedReports: 'Aucun signalement avec suivi associé à ce compte.',
      statusPrefix: 'Statut :',
      moderatorResponseLabel: 'Réponse de la modération :',
      noCases: 'Aucun dossier enregistré pour le moment.',
      channelAnon: 'Boîte anonyme',
      channelTracked: 'Avec suivi',
      dateLabel: 'Date :',
      requestLabel: 'Demande :',
      savingBtn: 'Enregistrement...',
      updateCaseBtn: 'Mettre à jour',
      notePlaceholder: 'Note interne ou réponse de suivi...',
      noNominations: 'Aucune proposition de lieu en attente.',
      approvePublishBtn: 'Approuver et publier',
      discardBtn: 'Écarter',
      publishArticleTitle: 'Publier un nouvel article ou actualité',
      artTitleLabel: 'Titre *',
      artSubtitleLabel: 'Sous-titre *',
      artCategoryLabel: 'Catégorie',
      artAuthorLabel: 'Autrice',
      artQuoteLabel: 'Citation mise en avant',
      artBodyLabel: "Corps de l'article *",
      artBodyPlaceholder: 'Séparez les paragraphes par un saut de ligne...',
      artPublishingBtn: 'Publication...',
      artPublishBtn: "Publier l'article",
      caseUpdatedMsg: (code) => `Dossier ${code} mis à jour.`,
      nomApprovedMsg: (name) => `Lieu « ${name} » approuvé et publié.`,
      nomRejectedMsg: (name) => `Proposition « ${name} » écartée.`,
      articlePublishedMsg: 'Article publié à la une.',
      noProNominations: 'Aucune proposition de professionnel·le en attente.',
      proApprovedMsg: (name) => `« ${name} » vérifié·e et publié·e sur la carte.`,
      proRejectedMsg: (name) => `Proposition pour « ${name} » écartée.`,
      publishedProsHeading: (c) => `Professionnel·le·s publié·e·s (${c})`,
      deleteProBtn: 'Retirer de la carte',
      proDeletedMsg: (name) => `« ${name} » retiré·e du répertoire.`,
      editArticleTitle: 'Modifier l’article publié',
      artUpdateBtn: 'Enregistrer les modifications',
      artCancelEditBtn: 'Annuler la modification',
      artUpdatedMsg: 'Article mis à jour avec succès.',
      artDeletedMsg: (title) => `Article « ${title} » supprimé.`,
      publishedArticlesHeading: (c) => `Articles publiés (${c})`,
      noPublishedArticles:
        'Aucun article publié pour le moment.',
      editBtn: 'Modifier',
      deleteBtn: 'Supprimer',
      artAuthorRoleLabel: 'Rôle ou fonction',
      artRestoreBtn: 'Restaurer l’original',
      artRestoredMsg: (title) => `Version originale de « ${title} » restaurée.`,
      artImageLabel: "Image de l'article (facultatif)",
      artImageUrlPlaceholder: "Collez une URL d'image (https://...) ou importez un fichier",
      artUploadImageBtn: 'Importer une image',
      artRemoveImageBtn: "Supprimer l'image",
      artImagePresetsLabel: 'Ou choisissez une image éditoriale :',
      artImageCaptionLabel: 'Légende (facultatif)',
      artImageCaptionPlaceholder: "Brève description de l'image",
      artNoImageHint: 'Aucune image assignée',
      artImageError: "Impossible de traiter l'image. Essayez un autre fichier ou une URL.",
      artBodyRequiredMsg: "Veuillez rédiger au moins un paragraphe dans le corps de l'article.",
      artMarginNotesLabel: 'Notes en marge et références (facultatif)',
      artMarginNotesPlaceholder: 'Une note ou référence par ligne (max. 8)',
      richText: {
        bold: 'Gras',
        italic: 'Italique',
        underline: 'Souligné',
        strike: 'Barré',
        highlight: 'Surligner',
        heading: 'Sous-titre',
        list: 'Liste à puces',
        color: 'Couleur du texte',
        clear: 'Effacer le format',
      },
    },
    footer: {
      tagline: 'Observatoire indépendant pour la sécurité des femmes dans le tango · © 2026',
      mapsTerms: 'Conditions Google Maps',
      privacy: 'Confidentialité',
      trackingLink: 'Accès suivi et modération',
    },
    enums: {
      categories: {
        Investigació: 'Enquête',
        Notícies: 'Actualités',
        Protocols: 'Protocoles',
        Testimonis: 'Témoignages',
        'Guia Pràctica': 'Guide Pratique',
      },
      spaceTypes: {
        Milonga: 'Milonga',
        Pràctica: 'Práctica',
        Escola: 'École',
        Festival: 'Festival',
      },
      incidentTypes: {
        'Contacte físic no consentit': 'Contact physique non consenti',
        'Assetjament verbal o sexista': 'Harcèlement verbal ou sexiste',
        'Abús de poder en classes': 'Abus de pouvoir en cours',
        'Intimidació o seguiment': 'Intimidation ou filature',
        "Manca d'actuació organitzativa": "Absence d'action de l'organisation",
        'Altra situació de risc': 'Autre situation à risque',
      },
      urgencies: {
        'Incident puntual': 'Incident ponctuel',
        'Situació recurrent': 'Situation récurrente',
        'Risc immediat': 'Risque immédiat',
      },
      actions: {
        'Registre confidencial': 'Enregistrement confidentiel',
        "Mediació amb l'organització": "Médiation avec l'organisation",
        'Alerta comunitària interna': 'Alerte communautaire interne',
        'Orientació i suport': 'Orientation et soutien',
      },
      statuses: {
        rebut: 'Reçu',
        en_revisio: 'En cours d’examen',
        protocol_activat: 'Protocole activé',
        tancat: 'Clôturé',
      },
      nomStatuses: {
        pendent: 'En attente',
        aprovat: 'Approuvé',
        rebutjat: 'Écarté',
      },
      specialties: {
        'Psicologia del trauma': 'Psychologie du trauma',
        'Assessoria jurídica': 'Conseil juridique',
        'Atenció mèdica i crisi': 'Soins médicaux et crise',
        'Treball social i acompanyament': 'Travail social et accompagnement',
        'Teràpia corporal i somàtica': 'Thérapie corporelle et somatique',
      },
      supportFocuses: {
        'Agressions físiques i psicològiques': 'Agressions physiques et psychologiques',
        'Agressions psicològiques i assetjament': 'Violences psychologiques et harcèlement',
        'Agressions físiques i sexuals': 'Agressions physiques et sexuelles',
        'Suport integral a víctimes': 'Soutien global aux victimes',
      },
      modalities: {
        Presencial: 'Présentiel',
        Online: 'En ligne',
        'Presencial i Online': 'Présentiel et en ligne',
      },
    },
    pillars: [
      {
        index: '01.',
        title: 'Consentement explicite dans l’abrazo',
        description:
          'Personne n’est obligé d’accepter une tanda ni de maintenir une étreinte fermée. Dire non ou interrompre une danse est un droit absolu sans aucune justification.',
      },
      {
        index: '02.',
        title: 'Référent·e de sécurité identifié·e',
        description:
          'Chaque lieu adhérent désigne une personne visible à l’accueil ou à la régie chargée d’écouter discrètement et d’intervenir sans délai.',
      },
      {
        index: '03.',
        title: 'Tolérance zéro et droit d’admission',
        description:
          'Face au harcèlement verbal, aux attouchements ou à l’intimidation répétée, l’organisation prononce le retrait de la piste et la suspension d’accès.',
      },
      {
        index: '04.',
        title: 'Protection sans revictimisation',
        description:
          'La personne affectée n’a jamais à prouver son malaise ni à confronter l’agresseur publiquement. L’accompagnement et le retour sûr priment.',
      },
    ],
    helplines: [
      {
        name: 'Violences Femmes Info (France)',
        contact: '3919',
        detail: 'Anonyme, gratuit 24h/24 · Ne figure pas sur la facture',
      },
      {
        name: 'Ligne violences sexistes (Espagne / Catalogne)',
        contact: '016 / 900 900 120',
        detail: 'Disponible 24h/24 · Gratuit et confidentiel',
      },
      {
        name: "Numéro d'urgence européen",
        contact: '112',
        detail: 'Assistance policière et médicale urgente dans toute l’Europe',
      },
    ],
  },

  de: {
    htmlLang: 'de',
    pageTitle: 'Safe Abrazos — Sicherheit für Frauen in der Tangowelt',
    brandName: 'Safe Abrazos',
    nav: {
      news: 'Artikel & News',
      map: 'Karte sicherer Orte',
      protocols: 'Protokolle',
      tracking: 'Fallstatus',
      reportCta: 'Vorfall melden',
    },
    hero: {
      mastheadLeft: 'Observatorium für Sicherheit und Fürsorge im Tango · Ausgabe 2026',
      mastheadRight: 'Unabhängiger Journalismus · Anonymer Kanal · Geprüftes Netzwerk',
      readFullReport: 'Vollständigen Bericht lesen',
      exploreSafeMap: 'Karte sicherer Orte erkunden',
      statCoverageLabel: 'Redaktionelle Beiträge',
      statCoverageValue: (c) => `${c} aktive Berichte`,
      statChannelLabel: 'Meldekanal',
      statChannelValue: '100% anonym & verschlüsselt',
      statCriteriaLabel: 'Prüfkriterien',
      statCriteriaValue: 'Community-Bewertungen',
      needHelpNow: 'Sofortige Hilfe oder Vorfall melden? →',
      byAuthor: 'Von',
      readMinutes: (m) => `${m} Min. Lesezeit`,
    },
    news: {
      featuredHeading: 'Ausgewählte Nachrichten & Artikel',
      featuredSubheading: 'Recherchen, Praxisleitfäden und Stimmen von der Tanzfläche',
      readShort: 'Lesen →',
      openShort: 'Öffnen',
      allCategories: 'Alle',
      searchPlaceholder: 'Artikel oder Autorinnen suchen...',
      searchAria: 'Artikel oder Autorinnen suchen',
      emptySearch: 'Keine Artikel gefunden, die Ihrer Suche entsprechen.',
    },
    reader: {
      backToEdition: 'Zurück zur Ausgabe',
      closeReader: 'Leser schließen',
      readTimeLabel: (m) => `${m} Min. Lesezeit`,
      marginNotesHeading: 'Randnotizen & Quellen',
      calloutTitle: 'Haben Sie etwas Ähnliches erlebt?',
      calloutBody:
        'Sie können einen Vorfall 100% anonym melden oder eine vertrauliche Vermittlung durch unser Team anfragen.',
      calloutButton: 'Meldekanal öffnen',
    },
    map: {
      kicker: 'Interaktive Karte sicherer Orte',
      heading: 'Milongas und Tangoschulen mit Community-Prüfung finden',
      description:
        'Entdecken Sie Tanzsäle und Schulen live auf der Karte, lesen Sie Bewertungen zu Konsens und Sicherheit und teilen Sie Ihre eigene Einschätzung.',
      nominateToggleOpen: 'Sicheren Ort vorschlagen',
      nominateToggleClose: 'Formular schließen',
      nomTitle: 'Milonga oder Schule für das Siegel „Sicherer Ort“ vorschlagen',
      nomSubtitle:
        'Unser Prüfteam kontaktiert und verifiziert das Schutzkonzept vor der Veröffentlichung.',
      nomName: 'Name des Ortes *',
      nomNamePlaceholder: 'z. B. Práctica del Raval',
      nomType: 'Art *',
      nomCity: 'Stadt *',
      nomNeighborhood: 'Stadtteil',
      nomNeighborhoodPlaceholder: 'z. B. Gràcia',
      nomAddress: 'Adresse *',
      nomAddressPlaceholder: 'Straße und Hausnummer',
      nomSchedule: 'Übliche Zeiten *',
      nomSchedulePlaceholder: 'z. B. Donnerstags 20:30 – 00:00',
      nomWhySafe: 'Warum ist dieser Ort sicher? (mind. 15 Zeichen) *',
      nomWhySafePlaceholder:
        'Beschreiben Sie sichtbare Schutzkonzepte, Ansprechpersonen, respektvolles Cabeceo...',
      nomContact: 'Kontakt oder Website *',
      nomContactPlaceholder: 'E-Mail oder Instagram-Profil',
      nomFeedbackLogin: 'Bitte melden Sie sich mit Google an, um einen Ort vorzuschlagen.',
      nomFeedbackMin: (min) =>
        `Bitte schreiben Sie mindestens ${min} Zeichen zur Begründung.`,
      nomFeedbackSuccess: 'Vorschlag zur Prüfung eingereicht. Vielen Dank!',
      nomSignedAs: (name) => `Eingereicht als ${name}`,
      nomLoginHint: 'Zur Validierung ist eine Anmeldung mit Google erforderlich.',
      nomSubmitting: 'Wird gesendet...',
      nomSubmitBtn: 'Vorschlag einreichen',
      searchPlaceholder: 'Stadtteil oder Saal suchen...',
      searchAria: 'Tangosaal auf der Karte suchen',
      searchBtn: 'Suchen',
      filterVerifiedOn: 'Nur geprüfte Orte',
      filterVerifiedOff: 'Mit Bewertungen filtern',
      legendVerified: 'Karminrote Markierung: von der Community geprüft',
      legendPending: 'Dunkle Markierung: noch ohne Bewertungen',
      searchingSpaces: 'Orte werden gesucht...',
      spacesCountInCity: (count, city) => `${count} Orte in ${city}`,
      placesError:
        'Weitere Google-Places-Ergebnisse konnten momentan nicht geladen werden. Bestehende Bewertungen bleiben abrufbar.',
      mapConfigTitle: 'Karte wird konfiguriert',
      mapConfigBody: 'Kein Google-Maps-Schlüssel in der Umgebung gefunden.',
      mapInitErrorTitle: 'Interaktive Karte konnte nicht geladen werden',
      mapInitErrorBody:
        'Bitte prüfen Sie den Google-Maps-Schlüssel oder Ihre Verbindung. Bewertungen sind weiterhin in der Seitenleiste sichtbar.',
      listHeading: (city) => `Gefundene Orte in ${city}`,
      listLoading: 'Tangosäle und Schulen werden geladen...',
      listEmpty: 'Keine Treffer für diesen Filter. Filter zurücksetzen oder Stadt wechseln.',
      infoVerified: 'Von der Community geprüfter Ort',
      infoDetected: 'Erkannter Tango-Ort',
      infoScore: (avg, count) =>
        `Sicherheitsbewertung: ${avg}/5 (${count} ${count === 1 ? 'Bewertung' : 'Bewertungen'})`,
      infoNoReviews: 'Noch keine Sicherheitsbewertungen',
      selectedVerified: (count) =>
        `Von der Community geprüft · ${count} ${count === 1 ? 'Bewertung' : 'Bewertungen'}`,
      selectedPending: 'Community-Prüfung ausstehend',
      safetyScoreLabel: 'Sicherheitswertung',
      protocolVisiblePct: (p) => `Sichtbares Konzept: ${p}%`,
      respectfulCabeceoPct: (p) => `Respektvolles Cabeceo: ${p}%`,
      staffSupportPct: (p) => `Unterstützung vor Ort: ${p}%`,
      noReviewsYetBox:
        'Für diesen Ort liegen noch keine Sicherheitsbewertungen vor. Wenn Sie hier kürzlich getanzt haben, teilen Sie Ihre Erfahrung.',
      reviewsHeading: (c) => `Bewertungen & Prüfungen (${c})`,
      verifyBtnOpen: 'Ort bewerten',
      verifyBtnClose: 'Abbrechen',
      reviewLoginRequired: 'Bitte mit Google anmelden, um eine echte Bewertung abzugeben.',
      reviewMinChars: (min) =>
        `Bitte schreiben Sie mindestens ${min} Zeichen über Ihre Erfahrung.`,
      reviewSuccess: 'Bewertung gespeichert. Danke für Ihren Beitrag.',
      reviewScoreLabel: 'Sicherheitsgefühl (1-5)',
      reviewScoreOpts: [
        '5 — Sehr sicher und einladend',
        '4 — Allgemein sicher',
        '3 — Verbesserungsbedürftig',
        '2 — Unsicher / keine Reaktion',
        '1 — Ernste Gefahrensituation',
      ],
      reviewAliasLabel: 'Öffentliches Pseudonym (optional)',
      reviewAliasPlaceholder: 'Verifizierte Tänzerin',
      reviewCheckProtocol: 'Schutzkonzept oder Ansprechperson vor Ort sichtbar',
      reviewCheckCabeceo: 'Ein „Nein“ wird ohne Druck oder Kommentare akzeptiert',
      reviewCheckStaff: 'Veranstalter reagieren aktiv bei Unbehagen',
      reviewCommentLabel: 'Ihre Bewertung *',
      reviewCommentPlaceholder: 'Kommentieren Sie Atmosphäre, Beleuchtung, Reaktion des Teams...',
      reviewSubmitting: 'Wird gespeichert...',
      reviewSubmitBtn: 'Bewertung veröffentlichen',
      reviewProtocolTag: 'Konzept sichtbar',
      reviewConsentTag: 'Konsens gewahrt',
      selectMarkerPrompt:
        'Wählen Sie eine Markierung auf der Karte aus, um Bewertungen anzuzeigen.',
      approvedDirectoryTitle: 'Offiziell vom Observatorium bestätigte Orte',
      filterAll: 'Alle',
      filterSpaces: 'Milongas & Schulen',
      filterProfessionals: 'Fachkräfte für Hilfe',
      legendProfessional: 'Petrol-Markierung: geprüfte Fachkraft',
      addProToggleOpen: 'Fachkraft hinzufügen',
      addProToggleClose: 'Formular schließen',
      proFormTitleAdmin: 'Geprüfte Fachkraft zur Karte hinzufügen',
      proFormTitleCommunity: 'Fachkraft für Betroffenenhilfe vorschlagen',
      proFormSubtitleAdmin:
        'Wird nach Adressprüfung über Google Maps direkt auf der Karte veröffentlicht.',
      proFormSubtitleCommunity:
        'Unser Team prüft Qualifikation und Zulassung vor der Veröffentlichung.',
      proNameLabel: 'Vollständiger Name oder Zentrum *',
      proNamePlaceholder: 'z. B. Dr. Laura Méndez · Traumazentrum',
      proSpecialtyLabel: 'Fachgebiet *',
      proFocusLabel: 'Hilfeschwerpunkt *',
      proModalityLabel: 'Format *',
      proCityLabel: 'Stadt *',
      proAddressLabel: 'Praxis- oder Referenzadresse *',
      proAddressPlaceholder: 'Straße, Hausnummer oder Bezirk',
      proLocateBtn: 'Auf Karte finden',
      proLocatingBtn: 'Suche läuft...',
      proLocatedOk: 'Standort über Google Maps bestätigt',
      proLocateNotFound: 'Adresse auf Google Maps nicht gefunden. Bitte Straße und Stadt angeben.',
      proCollegiateLabel: 'Kammer- / Zulassungsnummer *',
      proCollegiatePlaceholder: 'z. B. Approbation / Kammer-Nr.',
      proLanguagesLabel: 'Beratungssprachen *',
      proLanguagesPlaceholder: 'z. B. Deutsch, Spanisch, Englisch',
      proPhoneLabel: 'Telefon',
      proEmailLabel: 'Berufliche E-Mail',
      proWebLabel: 'Geprüfte Website oder Profil',
      proDescLabel: 'Unterstützungsansatz & Erfahrung (mind. 15 Zeichen) *',
      proDescPlaceholder:
        'Beschreiben Sie die Erfahrung in der Unterstützung bei physischen oder psychischen Übergriffen...',
      proErrMin: (min) => `Bitte beschreiben Sie den Ansatz mit mindestens ${min} Zeichen.`,
      proErrLocation:
        'Klicken Sie auf „Auf Karte finden“ oder geben Sie eine gültige Adresse ein.',
      proSuccessAdmin: 'Geprüfte Fachkraft hinzugefügt und auf der Karte veröffentlicht.',
      proSuccessCommunity: 'Vorschlag zur Prüfung der Qualifikation eingereicht.',
      proSubmitAdminBtn: 'Auf Karte veröffentlichen',
      proSubmitCommunityBtn: 'Zur Prüfung einreichen',
      infoProfessional: 'Geprüfte Fachkraft für Hilfe',
      selectedProfessionalVerified: 'Geprüfte Fachkraft · Hilfe für Betroffene',
      proDirectoryTitle: 'Geprüfte Fachkräfte für physische und psychische Hilfe',
      proDirectorySubtitle:
        'Traumapsychologie, Rechtsberatung und medizinische Krisenhilfe für Betroffene von Übergriffen.',
      proModalityLabelCard: 'Format:',
      proFocusLabelCard: 'Schwerpunkt:',
      proCredentialLabelCard: 'Zulassung:',
      proLanguagesLabelCard: 'Sprachen:',
      proContactLabelCard: 'Kontakt:',
    },
    protocols: {
      kicker: 'Community-Standard',
      heading: 'Handlungsprotokoll für gewaltfreie Milongas und Tangoschulen',
      description:
        'Vier überprüfbare Verpflichtungen, die jede Organisation erfüllen muss, um gemeinschaftliche Anerkennung und sicheres Tanzen zu gewährleisten.',
      urgentLabel: 'Soforthilfe rund um die Uhr',
      urgentHeading: 'Notrufnummern & psychologische Unterstützung',
      urgentBody:
        'Bei akuter Gefahr oder dringendem Beratungsbedarf wenden Sie sich direkt an die spezialisierten Hilfsdienste.',
      urgentPrompt:
        'Möchten Sie einen Vorfall in der Tangoszene anonym oder vertraulich dokumentieren?',
      goToReport: 'Zum Meldeformular',
    },
    report: {
      kicker: 'Vertraulicher Meldekanal',
      heading: 'Risikosituationen absolut vertraulich melden',
      description:
        'Über dieses Formular können Sie übergriffiges Verhalten, Belästigung oder mangelnde Sicherheit melden. Keine Meldung wird jemals ohne Prüfung und Zustimmung veröffentlicht.',
      bulletAnonTitle: '100% anonym ohne Registrierung',
      bulletAnonBody:
        'Im anonymen Modus werden weder E-Mail noch Name oder Konto-ID erfasst. Das verschlüsselte Postfach ist für die Öffentlichkeit vollständig unzugänglich.',
      bulletTrackedTitle: 'Optionale vertrauliche Nachverfolgung',
      bulletTrackedBody:
        'Wenn Sie den Bearbeitungsstatus einsehen oder Vermittlung wünschen, nutzen Sie den Modus mit Nachverfolgung – Ihr Name bleibt vor dem Veranstalter verborgen.',
      bulletClearTitle: 'Schnelle Bildschirmbereinigung',
      bulletClearBody:
        'Bei gemeinsam genutzten Geräten können Sie das Formular jederzeit mit einem Klick leeren und nach oben zurückkehren.',
      quickExitBtn: 'Schnell verlassen & leeren',
      privacyLevelLabel: 'Datenschutzstufe der Meldung wählen',
      modeAnonTitle: '100% Anonymer Briefkasten',
      modeAnonDesc: 'Ohne Anmeldung · Keine persönlichen Daten',
      modeTrackedTitle: 'Vertraulich mit Statusabfrage',
      modeTrackedDesc: 'Bearbeitungsstand im privaten Bereich verfolgen',
      receiptKicker: 'Vertrauliche Meldung abgeschlossen',
      receiptHeading: 'Ihre Meldung ist sicher eingegangen',
      receiptBodyAnon:
        'Es wurden keine Konto- oder Identitätsdaten gespeichert. Notieren Sie diesen Referenzcode für eventuelle Rückfragen:',
      receiptBodyTracked:
        'Ihre Meldung wurde in Ihrem privaten Bereich gespeichert. Nur Sie und das verifizierte Moderationsteam haben Zugriff.',
      receiptCodeLabel: 'Fall-Referenzcode',
      copyBtn: 'Code kopieren',
      copiedBtn: 'Kopiert',
      sendAnotherBtn: 'Weitere Meldung senden',
      viewMyReportsBtn: 'Meine Meldungen ansehen',
      fieldType: 'Art des Vorfalls *',
      fieldUrgency: 'Dringlichkeit *',
      fieldSpace: 'Ort oder Milonga *',
      fieldSpacePlaceholder: 'Name des Saals oder der Schule',
      fieldCity: 'Stadt *',
      fieldDate: 'Ungefähres Datum *',
      fieldDatePlaceholder: 'z. B. 29.11.2026',
      fieldDescription: 'Beschreibung (ohne eigene persönliche Daten) *',
      fieldDescriptionPlaceholder:
        'Schildern Sie den Vorfall, ob eine Ansprechperson vor Ort war und wie reagiert wurde...',
      fieldAction: 'Gewünschte Maßnahme',
      safeReturnCheck: 'Ankreuzen, falls der Vorfall beim Verlassen oder auf dem Heimweg geschah',
      hideIdentityCheck: 'Meinen Namen vor dem Vermittlungsteam verbergen',
      aliasPlaceholder: 'Kontaktname oder Pseudonym',
      errSpace: 'Bitte geben Sie den Namen der Milonga, Práctica oder Schule an.',
      errDate: 'Bitte geben Sie ein ungefähres Datum an.',
      errDesc: (min) => `Bitte beschreiben Sie die Situation mit mindestens ${min} Zeichen.`,
      errAuth:
        'Anmeldung abgebrochen. Wählen Sie „100% Anonymer Briefkasten“, um ohne Konto zu melden.',
      hintAnon: 'Anonyme Übermittlung ohne Benutzerkonto.',
      hintTrackedActive: (email) => `Angemeldet als: ${email}`,
      hintTrackedLogin: 'Für die Statusverfolgung ist eine Anmeldung erforderlich.',
      submittingBtn: 'Wird sicher übermittelt...',
      submitAnonBtn: 'Anonym absenden',
      submitTrackedBtn: 'Mit privatem Status senden',
    },
    drawer: {
      kicker: 'Privater Bereich & Moderation',
      heading: 'Meine Meldungen & Moderation',
      closeAria: 'Bereich schließen',
      verifiedUser: 'Verifizierte Nutzerin',
      moderationBadge: 'Moderation',
      signOut: 'Abmelden',
      signInPrompt: 'Melden Sie sich an, um den Status Ihrer Meldungen einzusehen.',
      signInBtn: 'Mit Google anmelden',
      tabMyReports: (c) => `Meine Meldungen (${c})`,
      tabAdminReports: (c) => `Eingangsfälle (${c})`,
      tabAdminSpaces: (c) => `Ortsvorschläge (${c})`,
      tabAdminPros: (c) => `Fachkräfte (${c})`,
      tabAdminArticles: 'Artikel',
      anonExplainerTitle: 'Anonyme Meldungen sind niemals öffentlich',
      anonExplainerBody:
        'Im Modus „100% Anonym“ wird kein Konto verknüpft. Wenn Sie die Nachverfolgung gewählt haben, melden Sie sich für Updates an.',
      noTrackedReports: 'Keine Meldungen mit Statusverfolgung für dieses Konto vorhanden.',
      statusPrefix: 'Status:',
      moderatorResponseLabel: 'Hinweis der Moderation:',
      noCases: 'Noch keine Fälle eingegangen.',
      channelAnon: 'Anonymer Briefkasten',
      channelTracked: 'Mit Status',
      dateLabel: 'Datum:',
      requestLabel: 'Anliegen:',
      savingBtn: 'Speichern...',
      updateCaseBtn: 'Fall aktualisieren',
      notePlaceholder: 'Interne Notiz oder Antwort...',
      noNominations: 'Keine offenen Ortsvorschläge.',
      approvePublishBtn: 'Freigeben & veröffentlichen',
      discardBtn: 'Verwerfen',
      publishArticleTitle: 'Neuen Artikel oder Nachricht veröffentlichen',
      artTitleLabel: 'Titel *',
      artSubtitleLabel: 'Untertitel *',
      artCategoryLabel: 'Kategorie',
      artAuthorLabel: 'Autorin',
      artQuoteLabel: 'Zitat',
      artBodyLabel: 'Artikeltext *',
      artBodyPlaceholder: 'Absätze durch Zeilenumbruch trennen...',
      artPublishingBtn: 'Wird veröffentlicht...',
      artPublishBtn: 'Artikel veröffentlichen',
      caseUpdatedMsg: (code) => `Fall ${code} aktualisiert.`,
      nomApprovedMsg: (name) => `Ort „${name}“ freigegeben und veröffentlicht.`,
      nomRejectedMsg: (name) => `Vorschlag „${name}“ verworfen.`,
      articlePublishedMsg: 'Artikel auf der Startseite veröffentlicht.',
      noProNominations: 'Keine offenen Fachkraft-Vorschläge.',
      proApprovedMsg: (name) => `„${name}“ geprüft und auf der Karte veröffentlicht.`,
      proRejectedMsg: (name) => `Vorschlag für „${name}“ verworfen.`,
      publishedProsHeading: (c) => `Veröffentlichte Fachkräfte (${c})`,
      deleteProBtn: 'Von Karte entfernen',
      proDeletedMsg: (name) => `„${name}“ aus dem Verzeichnis entfernt.`,
      editArticleTitle: 'Veröffentlichten Artikel bearbeiten',
      artUpdateBtn: 'Änderungen speichern',
      artCancelEditBtn: 'Bearbeitung abbrechen',
      artUpdatedMsg: 'Artikel erfolgreich aktualisiert.',
      artDeletedMsg: (title) => `Artikel „${title}“ gelöscht.`,
      publishedArticlesHeading: (c) => `Veröffentlichte Artikel (${c})`,
      noPublishedArticles:
        'Noch keine veröffentlichten Artikel vorhanden.',
      editBtn: 'Bearbeiten',
      deleteBtn: 'Löschen',
      artAuthorRoleLabel: 'Rolle oder Funktion',
      artRestoreBtn: 'Original wiederherstellen',
      artRestoredMsg: (title) => `Originalversion von „${title}“ wiederhergestellt.`,
      artImageLabel: 'Artikelbild (optional)',
      artImageUrlPlaceholder: 'Bild-URL einfügen (https://...) oder Datei hochladen',
      artUploadImageBtn: 'Bild hochladen',
      artRemoveImageBtn: 'Bild entfernen',
      artImagePresetsLabel: 'Oder ein Redaktionsbild wählen:',
      artImageCaptionLabel: 'Bildunterschrift (optional)',
      artImageCaptionPlaceholder: 'Kurze Bildbeschreibung',
      artNoImageHint: 'Kein Bild zugewiesen',
      artImageError: 'Bild konnte nicht verarbeitet werden. Bitte kleinere Datei oder Bild-URL verwenden.',
      artBodyRequiredMsg: 'Bitte schreiben Sie mindestens einen Absatz im Artikeltext.',
      artMarginNotesLabel: 'Randnotizen & Quellen (optional)',
      artMarginNotesPlaceholder: 'Eine Notiz oder Quelle pro Zeile (max. 8)',
      richText: {
        bold: 'Fett',
        italic: 'Kursiv',
        underline: 'Unterstrichen',
        strike: 'Durchgestrichen',
        highlight: 'Hervorheben',
        heading: 'Unterüberschrift',
        list: 'Aufzählungsliste',
        color: 'Textfarbe',
        clear: 'Formatierung löschen',
      },
    },
    footer: {
      tagline: 'Unabhängiges Observatorium für Frauensicherheit im Tango · © 2026',
      mapsTerms: 'Google Maps Nutzungsbedingungen',
      privacy: 'Datenschutz',
      trackingLink: 'Fallstatus & Moderation',
    },
    enums: {
      categories: {
        Investigació: 'Recherche',
        Notícies: 'Nachrichten',
        Protocols: 'Protokolle',
        Testimonis: 'Erfahrungsberichte',
        'Guia Pràctica': 'Praxisleitfaden',
      },
      spaceTypes: {
        Milonga: 'Milonga',
        Pràctica: 'Práctica',
        Escola: 'Tangoschule',
        Festival: 'Festival',
      },
      incidentTypes: {
        'Contacte físic no consentit': 'Unerwünschter Körperkontakt',
        'Assetjament verbal o sexista': 'Verbale oder sexistische Belästigung',
        'Abús de poder en classes': 'Machtmissbrauch im Unterricht',
        'Intimidació o seguiment': 'Einschüchterung oder Verfolgung',
        "Manca d'actuació organitzativa": 'Fehlendes Eingreifen der Leitung',
        'Altra situació de risc': 'Andere Risikosituation',
      },
      urgencies: {
        'Incident puntual': 'Einzelner Vorfall',
        'Situació recurrent': 'Wiederkehrende Situation',
        'Risc immediat': 'Akute Gefahr',
      },
      actions: {
        'Registre confidencial': 'Vertrauliche Dokumentation',
        "Mediació amb l'organització": 'Vermittlung mit Veranstaltenden',
        'Alerta comunitària interna': 'Interne Community-Warnung',
        'Orientació i suport': 'Beratung & Unterstützung',
      },
      statuses: {
        rebut: 'Eingegangen',
        en_revisio: 'In Prüfung',
        protocol_activat: 'Protokoll aktiviert',
        tancat: 'Abgeschlossen',
      },
      nomStatuses: {
        pendent: 'Ausstehend',
        aprovat: 'Freigegeben',
        rebutjat: 'Abgelehnt',
      },
      specialties: {
        'Psicologia del trauma': 'Traumapsychologie',
        'Assessoria jurídica': 'Rechtsberatung',
        'Atenció mèdica i crisi': 'Medizinische Krisenhilfe',
        'Treball social i acompanyament': 'Sozialarbeit & Begleitung',
        'Teràpia corporal i somàtica': 'Körper- & Somatiktherapie',
      },
      supportFocuses: {
        'Agressions físiques i psicològiques': 'Physische & psychische Übergriffe',
        'Agressions psicològiques i assetjament': 'Psychische Gewalt & Belästigung',
        'Agressions físiques i sexuals': 'Physische & sexualisierte Gewalt',
        'Suport integral a víctimes': 'Ganzheitliche Betroffenenhilfe',
      },
      modalities: {
        Presencial: 'Vor Ort',
        Online: 'Online',
        'Presencial i Online': 'Vor Ort & Online',
      },
    },
    pillars: [
      {
        index: '01.',
        title: 'Expliziter Konsens in der Umarmung',
        description:
          'Niemand ist verpflichtet, eine Tanda anzunehmen oder eine enge Umarmung beizubehalten. Nein zu sagen oder einen Tanz abzubrechen ist ein unantastbares Recht.',
      },
      {
        index: '02.',
        title: 'Sichtbare Sicherheits-Ansprechperson',
        description:
          'Jeder teilnehmende Ort benennt am Empfang oder DJ-Pult eine klar erkennbare Person, die vertraulich zuhört und sofort handelt.',
      },
      {
        index: '03.',
        title: 'Nulltoleranz & Hausrecht',
        description:
          'Bei Belästigung, ungewollten Berührungen oder wiederholter Einschüchterung greift die Leitung sofort ein und spricht Platzverweise aus.',
      },
      {
        index: '04.',
        title: 'Schutz ohne Täter-Opfer-Umkehr',
        description:
          'Betroffene müssen ihr Unbehagen niemals beweisen oder sich öffentlich rechtfertigen. Begleitung und ein sicherer Heimweg haben oberste Priorität.',
      },
    ],
    helplines: [
      {
        name: 'Hilfetelefon Gewalt gegen Frauen (Deutschland)',
        contact: '116 016',
        detail: 'Kostenlos, anonym & 24 Stunden in 18 Sprachen erreichbar',
      },
      {
        name: 'Staatliche Hotline (Spanien / Katalonien)',
        contact: '016 / 900 900 120',
        detail: '24 Stunden verfügbar · Kostenlos und vertraulich',
      },
      {
        name: 'Europäischer Notruf',
        contact: '112',
        detail: 'Sofortige Polizei- und medizinische Hilfe europaweit',
      },
    ],
  },
};
