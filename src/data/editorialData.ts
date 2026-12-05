import type { Article } from '../types';

export const EDITORIAL_IMAGES = {
  heroMilonga: '/src/assets/images/hero_milonga_safe_1796493627691.jpg',
  danceBoundaries: '/src/assets/images/article_dance_boundaries_1796493628308.jpg',
  communityCircle: '/src/assets/images/article_community_circle_1796493628057.jpg',
  organizerDj: '/src/assets/images/article_organizer_dj_1796493629403.jpg',
  spaceHall: '/src/assets/images/space_hall_interior_1796493629646.jpg',
} as const;

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art-codis-milonga-consentiment',
    title: 'Quan el codi de la pista protegeix el silenci: radiografia de la seguretat a les milongues',
    subtitle:
      "Un estudi qualitatiu amb 140 ballarines analitza com certs rituals tradicionals dificulten dir que no i quines mesures estan transformant els espais de ball en entorns segurs.",
    category: 'Investigació',
    authorName: 'Marta Puigdomènech',
    authorRole: 'Periodista cultural i investigadora en dansa social',
    publishedDate: '18 nov. 2026',
    readMinutes: 7,
    imageUrl: EDITORIAL_IMAGES.heroMilonga,
    imageCaption:
      'Fig. 1 — Trobada prèvia a la tanda d’obertura en una milonga comunitària amb protocol violeta visible a l’entrada.',
    pullQuote:
      'El respecte a la pista no pot dependre de la capacitat individual d’esquivar una abraçada incòmoda; ha de ser una responsabilitat col·lectiva de la sala.',
    bodyParagraphs: [
      'Durant dècades, la literatura del tango social ha idealitzat la milonga com un espai regit per codis subtils i elegants: la mirada, el cabeceo, la pausa respectuosa entre tandes. Però per a moltes dones que freqüenten sales de ball arreu d’Europa i Amèrica Llatina, aquests mateixos codis sovint operen com un mur de silenci quan algú traspassa els límits del consentiment.',
      'Entre el febrer i l’octubre d’enguany, l’Observatori Abraçada Segura ha recollit testimonis en profunditat de ballarines amateurs i professionals. El patró es repeteix amb precisió: comentaris no sol·licitats sobre el cos durant la tanda, pressió excessiva a l’esquena per impedir la separació de l’abraçada, o insistència a la sortida quan una dona declina ballar.',
      'El factor determinant perquè una ballarina torni o abandoni una sala no és l’absència absoluta de conflictes, sinó la resposta visible de l’organització. Quan una milonga compta amb una persona referent identificada i un protocol clar, la percepció de seguretat augmenta de manera immediata i els comportaments invasius cessen abans d’escalar.',
      'Les experiències pioneres a Barcelona, València i Buenos Aires demostren que l’equilibri entre tradició i cures no només és possible, sinó que revitalitza les pistes: les pràctiques amb rols intercanviables i normes explícites de consentiment han vist créixer l’assistència de dones novelles sense por d’exposar-se a situacions incòmodes.',
    ],
    marginNotes: [
      'Nota 01: El 68% de les entrevistades assenyala que abandonar la pista a mitja tanda encara genera estigma social en sales sense protocol.',
      'Nota 02: Les sales amb referent de seguretat visible registren una caiguda dràstica dels incidents repetits.',
      'Font: Informe anual de convivència en balls socials (2026), Observatori Abraçada Segura.',
    ],
    featured: true,
    isEditorialSeed: true,
  },
  {
    id: 'art-segell-violeta-2026',
    title: 'Dotze milongues catalanes adopten el primer Segell d’Espai Segur amb formació obligatòria',
    subtitle:
      "Organitzadores, DJs i escoles acorden criteris comuns d’actuació immediata davant conductes d’assetjament i publiquen un directori verificat per la comunitat.",
    category: 'Notícies',
    authorName: 'Laia Serra i Valls',
    authorRole: 'Redacció de Cultura i Ciutat',
    publishedDate: '29 nov. 2026',
    readMinutes: 5,
    imageUrl: EDITORIAL_IMAGES.organizerDj,
    imageCaption:
      'Fig. 2 — La taula de recepció i cabina musical centralitzen la primera atenció en cas d’avís durant el ball.',
    pullQuote:
      'Cap entrada pagada no dona dret sobre el cos d’una altra persona; l’expulsió preventiva d’un agressor protegeix tota la comunitat.',
    bodyParagraphs: [
      'A partir d’aquest desembre, dotze sales de ball regular i escoles de tango de Barcelona, Girona, Tarragona i Sabadell incorporen de manera permanent el distintiu d’Espai Segur Verificat. La iniciativa neix després de mesos de treball conjunt entre col·lectius de ballarines i gestores culturals.',
      'El compromís exigeix tres pilars concrets: la presència d’almenys dues persones formades en atenció a violències masclistes en cada sessió, cartelleria clara sobre el dret a interrompre una tanda en qualsevol moment i un canal anònim de retorn per avaluar el funcionament de la sala.',
      'A diferència d’altres declaracions simbòliques, el segell preveu una revisió semestral basada en les ressenyes i verificacions reals de les assistents. Si un espai ignora reiteradament els avisos de la comunitat, perd la qualificació pública al mapa interactiu.',
    ],
    marginNotes: [
      'Document: Text íntegre de l’Acord Marc per a Milongues Lliures de Violències (Novembre 2026).',
      'Com participar: Qualsevol escola o pràctica pot sol·licitar l’auditoria des del mapa d’espais.',
    ],
    featured: false,
    isEditorialSeed: true,
  },
  {
    id: 'art-guia-dir-no-pista',
    title: 'Guia pràctica per posar límits a l’abraçada sense haver de donar explicacions',
    subtitle:
      "Eines físiques i verbals per aturar una tanda incòmoda, gestionar la pressió al tronc i activar la xarxa de suport de la sala.",
    category: 'Guia Pràctica',
    authorName: 'Clara Mendoza',
    authorRole: 'Docent de tango i facilitadora corporal',
    publishedDate: '12 nov. 2026',
    readMinutes: 6,
    imageUrl: EDITORIAL_IMAGES.danceBoundaries,
    imageCaption:
      'Fig. 3 — L’obertura voluntària del marc permet recuperar distància sense perdre l’equilibri propi.',
    pullQuote:
      'Aturar una tanda a la meitat no és una falta d’educació tanguera: és un exercici legítim d’autonomia corporal.',
    bodyParagraphs: [
      'Moltes alumnes aprenen des del primer dia a seguir la proposta del qui condueix fins al punt d’oblidar la seva pròpia comoditat física. Aquesta asimetria tècnica es converteix sovint en vulnerabilitat quan un company utilitza el contacte proper per immobilitzar o envair espais íntims.',
      'El primer recurs tècnic és l’ús conscient de l’avantbraç esquerre i l’eix propi: mantenir una estructura elàstica evita que el pes d’un tercer ens arrossegui. Si la pressió augmenta o la mà dreta de la parella baixa més enllà de l’omòplat sense consentiment, obrir l’abraçada i fer un pas enrere marca un límit immediat.',
      'En el pla verbal, frases curtes i neutres com "Prefereixo deixar-ho aquí" o "No em sento còmoda, gràcies" no requereixen justificació posterior. Recorda que les organitzadores dels espais segurs estan compromeses a acompanyar-te fins a la teva taula o gestionar l’avís sense exposar-te.',
    ],
    marginNotes: [
      'Consell tècnic: Mai no entreguis tot el teu eix en una abraçada amb algú amb qui no tinguis confiança prèvia.',
      'Dret d’interrupció: Pots baixar de la pista entre peces d’una mateixa tanda sense esperar a la cortina.',
    ],
    featured: false,
    isEditorialSeed: true,
  },
  {
    id: 'art-xarxa-practiques-feministes',
    title: 'De la queixa en veu baixa a les pràctiques autogestionades: memòria d’una transformació',
    subtitle:
      "Sis ballarines expliquen com van passar dels grups privats de missatgeria a construir espais d’aprenentatge horitzontals i lliures de judici.",
    category: 'Testimonis',
    authorName: 'Núria Batlle i Soler',
    authorRole: 'Col·lectiu Tango en Xarxa',
    publishedDate: '04 nov. 2026',
    readMinutes: 8,
    imageUrl: EDITORIAL_IMAGES.communityCircle,
    imageCaption:
      'Fig. 4 — Cercle de valoració setmanal al finalitzar una pràctica oberta amb intercanvi de rols.',
    pullQuote:
      'Quan vam començar a compartir experiències en veu alta, vam descobrir que totes havíem evitat els mateixos tres racons de la sala durant anys.',
    bodyParagraphs: [
      'Fins fa poc temps, la informació sobre qui tenia comportaments abusius circulava únicament en converses de vestidor o missatges privats entre amigues. Aquell boca-orella protegia el cercle proper, però deixava completament desateses les dones que arribaven per primera vegada a la ciutat.',
      'La creació de pràctiques setmanals amb normes explícites de respecte va canviar la dinàmica: tothom pot convidar a ballar, ningú no corregeix sense que li ho demanin i qualsevol comentari sexista té resposta immediata de l’assemblea organitzadora.',
      'Avui aquestes pràctiques no pretenen aïllar-se del circuit general, sinó elevar l’estàndard de tota l’escena perquè cap dona hagi de triar entre la seva passió pel tango i la seva tranquil·litat.',
    ],
    marginNotes: [
      'Testimoni: "Tornar a ballar sense estar en alerta constant ha canviat completament la meva relació amb la música."',
    ],
    featured: false,
    isEditorialSeed: true,
  },
  {
    id: 'art-abus-poder-classes',
    title: 'L’abús de poder a les acadèmies: quan la jerarquia mestre-alumna difumina els límits',
    subtitle:
      "Anàlisi dels protocols que separen la pedagogia de la dansa del control emocional i les propostes íntimes no desitjades en festivals i classes particulars.",
    category: 'Protocols',
    authorName: 'Dra. Helena Rius',
    authorRole: 'Jurista especialitzada en entorns culturals',
    publishedDate: '25 oct. 2026',
    readMinutes: 6,
    imageUrl: EDITORIAL_IMAGES.spaceHall,
    imageCaption:
      'Fig. 5 — Les escoles adherides mantenen portes obertes i visibilitat completa durant les sessions individuals.',
    pullQuote:
      'La legitimitat artística d’un docent no el situa mai per sobre de les normes bàsiques de respecte professional.',
    bodyParagraphs: [
      'El prestigi internacional de certes figures convidades a festivals sovint genera una asimetria intensa davant l’alumnat. En aquest context, les invitacions fora d’horari o els comentaris amb doble sentit durant correccions posturals resulten especialment difícils d’assenyalar per por de perdre oportunitats o ser desacreditades.',
      'Els nous protocols per a escoles i festivals estableixen clàusules clares als contractes de professorat: transparència en les classes privades, prohibició expressa d’assetjament com a causa de rescissió immediata i canals confidencials independents de la direcció acadèmica.',
    ],
    marginNotes: [
      'Clàusula model: Inclosos annexos contractuals descarregables per a organitzadors de festivals.',
    ],
    featured: false,
    isEditorialSeed: true,
  },
  {
    id: 'art-iluminacio-sortides-segures',
    title: 'Arquitectura de la sala: per què la il·luminació i l’entorn exterior també formen part de la seguretat',
    subtitle:
      "Més enllà de la pista, el retorn a casa, la distribució de les taules i la visibilitat dels accessos marquen la diferència en les milongues nocturnes.",
    category: 'Protocols',
    authorName: 'Equip Tècnic Abraçada Segura',
    authorRole: 'Àrea d’Urbanisme i Espais Culturals',
    publishedDate: '14 oct. 2026',
    readMinutes: 4,
    imageUrl: '',
    imageCaption: 'Sense imatge fotogràfica — Fitxa tècnica d’avaluació arquitectònica.',
    pullQuote:
      'Una milonga segura no s’acaba quan sona La Cumparsita; continua fins que cada assistent arriba tranquil·la a casa.',
    bodyParagraphs: [
      'L’ambientació tradicional en penombra pot generar racons sense visibilitat on resulta fàcil acorralar una persona o dificultar que la resta de la sala percebi un gest d’incomoditat. Recomanem mantenir punts de llum càlida perimetrals que preservin l’atmosfera íntima sense crear zones cegues.',
      'Igualment important és organitzar grups d’acompanyament fins al transport públic en finalitzar les sessions de matinada i disposar d’un punt d’espera interior il·luminat mentre s’espera un taxi o vehicle compartit.',
    ],
    marginNotes: [
      'Checklist de sala: 6 criteris físics verificables en menys de 10 minuts abans d’obrir portes.',
    ],
    featured: false,
    isEditorialSeed: true,
  },
];

export const PROTOCOL_PILLARS = [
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
];

export const EMERGENCY_HELPLINES = [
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
];

export const MAP_CITIES = [
  { id: 'Barcelona', label: 'Barcelona', center: { lat: 41.3874, lng: 2.1686 }, zoom: 13 },
  { id: 'Girona', label: 'Girona', center: { lat: 41.9794, lng: 2.8214 }, zoom: 13 },
  { id: 'València', label: 'València', center: { lat: 39.4699, lng: -0.3763 }, zoom: 13 },
  { id: 'Madrid', label: 'Madrid', center: { lat: 40.4168, lng: -3.7038 }, zoom: 13 },
  { id: 'Buenos Aires', label: 'Buenos Aires', center: { lat: -34.6037, lng: -58.3816 }, zoom: 13 },
] as const;
