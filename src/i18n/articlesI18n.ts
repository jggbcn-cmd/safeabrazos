import type { Article } from '../types';
import type { LanguageCode } from './translations';
import { EDITORIAL_IMAGES, INITIAL_ARTICLES } from '../data/editorialData';

type ArticleLocalization = Pick<
  Article,
  | 'title'
  | 'subtitle'
  | 'authorRole'
  | 'publishedDate'
  | 'imageCaption'
  | 'pullQuote'
  | 'bodyParagraphs'
  | 'marginNotes'
>;

const ARTICLE_TRANSLATIONS: Record<
  Exclude<LanguageCode, 'ca'>,
  Record<string, ArticleLocalization>
> = {
  es: {
    'art-codis-milonga-consentiment': {
      title: 'Cuando el código de la pista protege el silencio: radiografía de la seguridad en las milongas',
      subtitle:
        'Un estudio cualitativo con 140 bailarinas analiza cómo ciertos rituales tradicionales dificultan decir que no y qué medidas están transformando los espacios de baile en entornos seguros.',
      authorRole: 'Periodista cultural e investigadora en danza social',
      publishedDate: '18 nov. 2026',
      imageCaption:
        'Fig. 1 — Encuentro previo a la tanda de apertura en una milonga comunitaria con protocolo violeta visible en la entrada.',
      pullQuote:
        'El respeto en la pista no puede depender de la capacidad individual de esquivar un abrazo incómodo; debe ser una responsabilidad colectiva de la sala.',
      bodyParagraphs: [
        'Durante décadas, la literatura del tango social ha idealizado la milonga como un espacio regido por códigos sutiles y elegantes: la mirada, el cabeceo, la pausa respetuosa entre tandas. Pero para muchas mujeres que frecuentan salones en Europa y América Latina, estos mismos códigos operan a menudo como un muro de silencio cuando alguien traspasa los límites del consentimiento.',
        'Entre febrero y octubre de este año, el Observatorio Abrazo Seguro ha recogido testimonios en profundidad de bailarinas aficionadas y profesionales. El patrón se repite con precisión: comentarios no solicitados sobre el cuerpo durante la tanda, presión excesiva en la espalda para impedir la separación del abrazo o insistencia a la salida cuando una mujer declina bailar.',
        'El factor determinante para que una bailarina regrese o abandone una sala no es la ausencia absoluta de conflictos, sino la respuesta visible de la organización. Cuando una milonga cuenta con una persona referente identificada y un protocolo claro, la percepción de seguridad aumenta de inmediato y las conductas invasivas cesan antes de escalar.',
        'Las experiencias pioneras en Barcelona, Valencia y Buenos Aires demuestran que el equilibrio entre tradición y cuidados no solo es posible, sino que revitaliza las pistas: las prácticas con roles intercambiables y normas explícitas de consentimiento han visto crecer la asistencia de nuevas bailarinas sin miedo a exponerse a situaciones incómodas.',
      ],
      marginNotes: [
        'Nota 01: El 68% de las entrevistadas señala que abandonar la pista a mitad de tanda aún genera estigma social en salas sin protocolo.',
        'Nota 02: Las salas con referente de seguridad visible registran una caída drástica de incidentes repetidos.',
        'Fuente: Informe anual de convivencia en bailes sociales (2026), Observatorio Abrazo Seguro.',
      ],
    },
    'art-segell-violeta-2026': {
      title: 'Doce milongas adoptan el primer Sello de Espacio Seguro con formación obligatoria',
      subtitle:
        'Organizadoras, DJs y escuelas acuerdan criterios comunes de actuación inmediata ante conductas de acoso y publican un directorio verificado por la comunidad.',
      authorRole: 'Redacción de Cultura y Ciudad',
      publishedDate: '29 nov. 2026',
      imageCaption:
        'Fig. 2 — La mesa de recepción y la cabina musical centralizan la primera atención ante cualquier aviso durante el baile.',
      pullQuote:
        'Ninguna entrada pagada otorga derecho sobre el cuerpo de otra persona; la expulsión preventiva de un agresor protege a toda la comunidad.',
      bodyParagraphs: [
        'A partir de este diciembre, doce salas de baile regular y escuelas de tango incorporan de forma permanente el distintivo de Espacio Seguro Verificado. La iniciativa nace tras meses de trabajo conjunto entre colectivos de bailarinas y gestoras culturales.',
        'El compromiso exige tres pilares concretos: la presencia de al menos dos personas formadas en atención a violencias machistas en cada sesión, cartelería clara sobre el derecho a interrumpir una tanda en cualquier momento y un canal anónimo de retorno para evaluar el funcionamiento de la sala.',
        'A diferencia de otras declaraciones simbólicas, el sello prevé una revisión semestral basada en las reseñas y verificaciones reales de las asistentes. Si un espacio ignora reiteradamente los avisos de la comunidad, pierde la calificación pública en el mapa interactivo.',
      ],
      marginNotes: [
        'Documento: Texto íntegro del Acuerdo Marco para Milongas Libres de Violencias (Noviembre 2026).',
        'Cómo participar: Cualquier escuela o práctica puede solicitar la auditoría desde el mapa de espacios.',
      ],
    },
    'art-guia-dir-no-pista': {
      title: 'Guía práctica para poner límites en el abrazo sin tener que dar explicaciones',
      subtitle:
        'Herramientas físicas y verbales para detener una tanda incómoda, gestionar la presión en el torso y activar la red de apoyo de la sala.',
      authorRole: 'Docente de tango y facilitadora corporal',
      publishedDate: '12 nov. 2026',
      imageCaption:
        'Fig. 3 — La apertura voluntaria del marco permite recuperar distancia sin perder el equilibrio propio.',
      pullQuote:
        'Detener una tanda a la mitad no es una falta de educación tanguera: es un ejercicio legítimo de autonomía corporal.',
      bodyParagraphs: [
        'Muchas alumnas aprenden desde el primer día a seguir la propuesta de quien conduce hasta el punto de olvidar su propia comodidad física. Esta asimetría técnica se convierte con frecuencia en vulnerabilidad cuando un acompañante utiliza el contacto cercano para inmovilizar o invadir zonas íntimas.',
        'El primer recurso técnico es el uso consciente del antebrazo izquierdo y el eje propio: mantener una estructura elástica evita que el peso de un tercero nos arrastre. Si la presión aumenta o la mano derecha de la pareja desciende más allá del omóplato sin consentimiento, abrir el abrazo y dar un paso atrás marca un límite inmediato.',
        'En el plano verbal, frases cortas y neutras como «Prefiero dejarlo aquí» o «No me siento cómoda, gracias» no requieren justificación posterior. Recuerda que las organizadoras de los espacios seguros están comprometidas a acompañarte hasta tu mesa o gestionar el aviso sin exponerte.',
      ],
      marginNotes: [
        'Consejo técnico: Nunca entregues todo tu eje en un abrazo con alguien con quien no tengas confianza previa.',
        'Derecho de interrupción: Puedes bajar de la pista entre piezas de una misma tanda sin esperar a la cortina.',
      ],
    },
    'art-xarxa-practiques-feministes': {
      title: 'De la queja en voz baja a las prácticas autogestionadas: memoria de una transformación',
      subtitle:
        'Seis bailarinas explican cómo pasaron de los grupos privados de mensajería a construir espacios de aprendizaje horizontales y libres de juicios.',
      authorRole: 'Colectivo Tango en Red',
      publishedDate: '04 nov. 2026',
      imageCaption:
        'Fig. 4 — Círculo de valoración semanal al finalizar una práctica abierta con intercambio de roles.',
      pullQuote:
        'Cuando empezamos a compartir experiencias en voz alta, descubrimos que todas habíamos evitado los mismos tres rincones de la sala durante años.',
      bodyParagraphs: [
        'Hasta hace poco tiempo, la información sobre quién tenía comportamientos abusivos circulaba únicamente en conversaciones de vestuario o mensajes privados entre amigas. Ese boca a boca protegía al círculo cercano, pero dejaba completamente desatendidas a las mujeres que llegaban por primera vez a la ciudad.',
        'La creación de prácticas semanales con normas explícitas de respeto cambió la dinámica: cualquiera puede invitar a bailar, nadie corrige sin que se lo pidan y cualquier comentario sexista recibe respuesta inmediata de la asamblea organizadora.',
        'Hoy estas prácticas no pretenden aislarse del circuito general, sino elevar el estándar de toda la escena para que ninguna mujer tenga que elegir entre su pasión por el tango y su tranquilidad.',
      ],
      marginNotes: [
        'Testimonio: «Volver a bailar sin estar en alerta constante ha cambiado por completo mi relación con la música.»',
      ],
    },
    'art-abus-poder-classes': {
      title: 'El abuso de poder en las academias: cuando la jerarquía maestro-alumna difumina los límites',
      subtitle:
        'Análisis de los protocolos que separan la pedagogía de la danza del control emocional y las propuestas íntimas no deseadas en festivales y clases particulares.',
      authorRole: 'Jurista especializada en entornos culturales',
      publishedDate: '25 oct. 2026',
      imageCaption:
        'Fig. 5 — Las escuelas adheridas mantienen puertas abiertas y visibilidad completa durante las sesiones individuales.',
      pullQuote:
        'La legitimidad artística de un docente no lo sitúa jamás por encima de las normas básicas de respeto profesional.',
      bodyParagraphs: [
        'El prestigio internacional de ciertas figuras invitadas a festivales genera a menudo una asimetría intensa frente al alumnado. En este contexto, las invitaciones fuera de horario o los comentarios con doble sentido durante correcciones posturales resultan especialmente difíciles de señalar por miedo a perder oportunidades o ser desacreditadas.',
        'Los nuevos protocolos para escuelas y festivales establecen cláusulas claras en los contratos de profesorado: transparencia en las clases privadas, prohibición expresa del acoso como causa de rescisión inmediata y canales confidenciales independientes de la dirección académica.',
      ],
      marginNotes: [
        'Cláusula modelo: Se incluyen anexos contractuales adaptados para organizadores de festivales.',
      ],
    },
    'art-iluminacio-sortides-segures': {
      title: 'Arquitectura de la sala: por qué la iluminación y el entorno exterior también forman parte de la seguridad',
      subtitle:
        'Más allá de la pista, el regreso a casa, la distribución de las mesas y la visibilidad de los accesos marcan la diferencia en las milongas nocturnas.',
      authorRole: 'Área de Urbanismo y Espacios Culturales',
      publishedDate: '14 oct. 2026',
      imageCaption: 'Sin imagen fotográfica — Ficha técnica de evaluación arquitectónica.',
      pullQuote:
        'Una milonga segura no termina cuando suena La Cumparsita; continúa hasta que cada asistente llega tranquila a casa.',
      bodyParagraphs: [
        'La ambientación tradicional en penumbra puede generar rincones sin visibilidad donde resulta fácil acorralar a una persona o dificultar que el resto de la sala perciba un gesto de incomodidad. Recomendamos mantener puntos de luz cálida perimetrales que preserven la atmósfera íntima sin crear zonas ciegas.',
        'Igualmente importante es organizar grupos de acompañamiento hasta el transporte público al finalizar las sesiones de madrugada y disponer de un punto de espera interior iluminado mientras se espera un taxi o vehículo compartido.',
      ],
      marginNotes: [
        'Checklist de sala: 6 criterios físicos verificables en menos de 10 minutos antes de abrir puertas.',
      ],
    },
  },
  en: {
    'art-codis-milonga-consentiment': {
      title: 'When the floor code protects silence: mapping safety across tango milongas',
      subtitle:
        'A qualitative study with 140 dancers examines how traditional rituals make saying no harder and what measures are turning dance halls into safer spaces.',
      authorRole: 'Cultural journalist & social dance researcher',
      publishedDate: '18 Nov 2026',
      imageCaption:
        'Fig. 1 — Pre-tanda gathering in a community milonga with a visible safety protocol at the entrance.',
      pullQuote:
        'Respect on the dance floor cannot depend on an individual’s ability to dodge an uncomfortable embrace; it must be the collective responsibility of the hall.',
      bodyParagraphs: [
        'For decades, social tango literature has idealized the milonga as a space governed by subtle, elegant codes: the gaze, the cabeceo, the respectful pause between tandas. Yet for many women attending halls across Europe and Latin America, those same codes often function as a wall of silence when someone crosses consent boundaries.',
        'Between February and October this year, the Safe Embrace Observatory collected in-depth testimonies from amateur and professional dancers. The pattern repeats clearly: unsolicited remarks about a dancer’s body during a tanda, excessive pressure on the back preventing separation, or persistent following near the exit after declining a dance.',
        'The decisive factor determining whether a woman returns or leaves a venue is not the total absence of friction, but the visible response of organizers. When a milonga has an identified safety contact and a clear protocol, perceived safety rises immediately and invasive behavior stops before escalating.',
        'Pioneering initiatives in Barcelona, Valencia, and Buenos Aires show that balancing tradition and care revitalizes dance floors: role-exchange prácticas with explicit consent norms have seen rapid growth among newcomers without fear of exposure.',
      ],
      marginNotes: [
        'Note 01: 68% of interviewees report that leaving the floor mid-tanda still carries social stigma in halls without a protocol.',
        'Note 02: Venues with a visible safety contact experience a sharp drop in repeat incidents.',
        'Source: Annual Social Dance Coexistence Report (2026), Safe Embrace Observatory.',
      ],
    },
    'art-segell-violeta-2026': {
      title: 'Twelve milongas adopt the first Safe Space Seal with mandatory staff training',
      subtitle:
        'Organizers, DJs, and schools agree on shared immediate-action standards against harassment and launch a community-verified directory.',
      authorRole: 'Culture & City Desk',
      publishedDate: '29 Nov 2026',
      imageCaption:
        'Fig. 2 — The reception desk and DJ booth centralize first-line assistance during the evening.',
      pullQuote:
        'Buying a ticket grants no right over another person’s body; preventive removal of an aggressor protects the entire community.',
      bodyParagraphs: [
        'Starting this December, twelve regular dance halls and tango schools are permanently adopting the Verified Safe Space seal following months of joint work between women’s collectives and cultural organizers.',
        'The commitment rests on three concrete pillars: at least two trained safety leads present at every session, clear signage affirming the right to stop a tanda at any moment, and an anonymous feedback channel to evaluate hall compliance.',
        'Unlike purely symbolic pledges, the seal requires a six-month review based on real community reviews and verifications. Any venue that repeatedly ignores community reports loses its public verification on the interactive map.',
      ],
      marginNotes: [
        'Document: Full text of the Framework Agreement for Violence-Free Milongas (November 2026).',
        'How to join: Any school or práctica may request verification through the spaces map.',
      ],
    },
    'art-guia-dir-no-pista': {
      title: 'Practical guide to setting boundaries in the embrace without owing explanations',
      subtitle:
        'Physical and verbal tools to stop an uncomfortable tanda, manage torso pressure, and activate the venue’s support network.',
      authorRole: 'Tango teacher & movement facilitator',
      publishedDate: '12 Nov 2026',
      imageCaption:
        'Fig. 3 — Voluntarily opening the frame creates distance without losing your own balance.',
      pullQuote:
        'Stopping a tanda midway is not bad tango etiquette: it is a legitimate exercise of bodily autonomy.',
      bodyParagraphs: [
        'Many students are taught from day one to follow a leader’s proposal so closely that they override their own physical comfort. This technical asymmetry easily turns into vulnerability when a partner uses close embrace to restrict movement or cross intimate boundaries.',
        'The first technical tool is conscious use of your left forearm and own axis: maintaining an elastic frame keeps someone else’s weight from pulling you off balance. If pressure increases or a partner’s hand drops below the shoulder blade without consent, opening the embrace and stepping back sets an immediate boundary.',
        'Verbally, short neutral phrases like "I’d prefer to stop here" or "I’m not comfortable, thank you" need zero justification. Remember that organizers in verified safe spaces are committed to walking you back to your table or handling the situation discreetly.',
      ],
      marginNotes: [
        'Technical tip: Never surrender your entire axis in an embrace with someone you do not yet trust.',
        'Right to stop: You may leave the floor between songs in a tanda without waiting for the cortina.',
      ],
    },
    'art-xarxa-practiques-feministes': {
      title: 'From whispered warnings to self-managed prácticas: anatomy of a cultural shift',
      subtitle:
        'Six dancers explain how they moved beyond private chat groups to build horizontal, judgment-free learning spaces.',
      authorRole: 'Tango Network Collective',
      publishedDate: '04 Nov 2026',
      imageCaption:
        'Fig. 4 — Weekly reflection circle after an open role-exchange práctica.',
      pullQuote:
        'Once we started sharing experiences aloud, we realized we had all been avoiding the exact same three corners of the room for years.',
      bodyParagraphs: [
        'Until recently, warnings about abusive dancers circulated only in dressing-room whispers or private chats among friends. That word of mouth protected close circles, yet left newcomers arriving in the city completely unprotected.',
        'Launching weekly prácticas with explicit respect rules transformed the dynamic: anyone can invite anyone to dance, nobody offers unsolicited corrections, and sexist remarks receive immediate organizer response.',
        'Today these spaces do not seek isolation from the wider scene; they aim to raise standards everywhere so no woman must choose between her love of tango and her peace of mind.',
      ],
      marginNotes: [
        'Testimony: "Dancing again without staying on constant high alert completely restored my joy in the music."',
      ],
    },
    'art-abus-poder-classes': {
      title: 'Abuse of power in academies: when teacher-student hierarchy blurs boundaries',
      subtitle:
        'Examining protocols that separate dance pedagogy from emotional leverage and unwanted advances at festivals and private lessons.',
      authorRole: 'Legal scholar specializing in cultural spaces',
      publishedDate: '25 Oct 2026',
      imageCaption:
        'Fig. 5 — Participating schools keep doors open and full visibility during one-on-one lessons.',
      pullQuote:
        'A teacher’s artistic prestige never places them above basic standards of professional respect.',
      bodyParagraphs: [
        'The international prestige of visiting festival maestros often creates sharp power asymmetry with students. After-hours invitations or suggestive remarks during posture corrections become especially hard to call out for fear of losing opportunities or facing backlash.',
        'New academy and festival protocols introduce explicit clauses in guest-teacher contracts: full transparency for private classes, harassment listed as grounds for immediate termination, and independent confidential reporting channels.',
      ],
      marginNotes: [
        'Model clause: Downloadable contract addenda designed for festival organizers.',
      ],
    },
    'art-iluminacio-sortides-segures': {
      title: 'Room architecture: why lighting and safe exits are essential to venue safety',
      subtitle:
        'Beyond the dance floor, safe rides home, table layout, and clear entryways make all the difference in late-night milongas.',
      authorRole: 'Urbanism & Cultural Spaces Unit',
      publishedDate: '14 Oct 2026',
      imageCaption: 'Text brief — Architectural safety assessment sheet.',
      pullQuote:
        'A safe milonga does not end when La Cumparsita plays; it continues until every attendee arrives home safely.',
      bodyParagraphs: [
        'Overly dim traditional lighting can create blind corners where someone can easily be cornered or where onlookers miss signs of distress. Maintaining warm perimeter lighting preserves an intimate mood without creating blind spots.',
        'Equally vital is organizing walking groups to late-night transit after closing and providing a well-lit indoor waiting area while waiting for taxis or shared rides.',
      ],
      marginNotes: [
        'Venue checklist: 6 physical safety criteria verifiable in under 10 minutes before doors open.',
      ],
    },
  },
  fr: {
    'art-codis-milonga-consentiment': {
      title: 'Quand les codes de la piste protègent le silence : radiographie de la sécurité en milonga',
      subtitle:
        'Une étude qualitative auprès de 140 danseuses analyse comment certains rituels freinent le refus et comment les salles deviennent plus sûres.',
      authorRole: 'Journaliste culturelle et chercheuse en danse sociale',
      publishedDate: '18 nov. 2026',
      imageCaption:
        'Fig. 1 — Échange avant la tanda d’ouverture dans une milonga communautaire dotée d’un protocole visible.',
      pullQuote:
        'Le respect sur la piste ne peut dépendre de la capacité individuelle à esquiver une étreinte gênante ; c’est une responsabilité collective de la salle.',
      bodyParagraphs: [
        'Pendant des décennies, la littérature du tango social a idéalisé la milonga comme un espace régi par des codes subtils : le regard, le cabeceo, la pause entre tandas. Mais pour de nombreuses femmes, ces mêmes codes deviennent un mur de silence lorsque le consentement est bafoué.',
        'Entre février et octobre, l’Observatoire Étreinte Sûre a recueilli des témoignages détaillés de danseuses amatrices et professionnelles. Le schéma revient avec constance : remarques non sollicitées sur le corps, pression excessive empêchant d’ouvrir l’abrazo ou insistance à la sortie après un refus.',
        'Le facteur décisif qui incite une danseuse à revenir ou à partir est la réaction visible de l’organisation. Lorsqu’une milonga dispose d’une personne référente identifiée et d’un protocole clair, le sentiment de sécurité augmente aussitôt.',
        'Les expériences pionnières à Barcelone, Valence et Buenos Aires prouvent que tradition et bienveillance revitalisent les pistes : les prácticas à rôles interchangeables attirent de nouvelles danseuses sans crainte.',
      ],
      marginNotes: [
        'Note 01 : 68% des répondantes estiment que quitter la piste en milieu de tanda reste stigmatisé sans protocole.',
        'Note 02 : Les lieux avec référent·e visible voient chuter les incidents répétés.',
        'Source : Rapport annuel sur le vivre-ensemble en danse sociale (2026).',
      ],
    },
    'art-segell-violeta-2026': {
      title: 'Douze milongas adoptent le premier Label Lieu Sûr avec formation obligatoire',
      subtitle:
        'Organisatrices, DJs et écoles définissent des critères communs d’action immédiate face au harcèlement et publient un répertoire vérifié.',
      authorRole: 'Rédaction Culture et Ville',
      publishedDate: '29 nov. 2026',
      imageCaption:
        'Fig. 2 — L’accueil et la régie musicale centralisent la première écoute pendant le bal.',
      pullQuote:
        'Aucun billet d’entrée ne donne de droit sur le corps d’autrui ; l’exclusion préventive protège toute la communauté.',
      bodyParagraphs: [
        'Dès décembre, douze salles régulières et écoles de tango adoptent durablement le label Lieu Sûr Vérifié à l’issue d’un travail commun entre collectifs de danseuses et gestionnaires culturels.',
        'L’engagement repose sur trois piliers : deux personnes formées présentes à chaque bal, un affichage clair affirmant le droit d’interrompre une tanda et un canal anonyme d’évaluation.',
        'Contrairement aux chartes symboliques, le label prévoit une révision semestrielle fondée sur les avis réels de la communauté sur la carte interactive.',
      ],
      marginNotes: [
        'Document : Texte intégral de l’Accord Cadre pour des Milongas sans Violences (Novembre 2026).',
        'Participer : Toute école peut demander une vérification depuis la carte.',
      ],
    },
    'art-guia-dir-no-pista': {
      title: 'Guide pratique pour poser des limites dans l’abrazo sans avoir à se justifier',
      subtitle:
        'Outils corporels et verbaux pour interrompre une tanda inconfortable et activer le soutien de la salle.',
      authorRole: 'Enseignante de tango et facilitatrice corporelle',
      publishedDate: '12 nov. 2026',
      imageCaption:
        'Fig. 3 — Ouvrir volontairement le cadre permet de reprendre de la distance sans perdre son axe.',
      pullQuote:
        'Arrêter une tanda en cours n’est pas un manque de savoir-vivre tanguero : c’est un exercice légitime d’autonomie corporelle.',
      bodyParagraphs: [
        'Beaucoup d’élèves apprennent dès le début à suivre la proposition du guideur au détriment de leur propre confort physique. Cette asymétrie devient vulnérabilité si un partenaire utilise la proximité pour immobiliser.',
        'Le premier outil technique repose sur l’avant-bras gauche et votre propre axe : garder un cadre élastique évite d’être entraînée. Si la pression augmente ou si la main descend sous l’omoplate sans accord, ouvrez l’étreinte et reculez d’un pas.',
        'Verbalement, des phrases simples comme « Je préfère m’arrêter ici » suffisent sans justification. Dans les lieux sûrs, l’équipe s’engage à vous raccompagner à votre table.',
      ],
      marginNotes: [
        'Conseil technique : Ne livrez jamais tout votre axe dans une étreinte sans confiance préalable.',
        'Droit d’arrêt : Vous pouvez quitter la piste entre deux morceaux sans attendre la cortina.',
      ],
    },
    'art-xarxa-practiques-feministes': {
      title: 'Des murmures aux prácticas autogérées : récit d’une transformation collective',
      subtitle:
        'Six danseuses racontent comment elles sont passées des messageries privées à des espaces d’apprentissage horizontaux.',
      authorRole: 'Collectif Tango en Réseau',
      publishedDate: '04 nov. 2026',
      imageCaption:
        'Fig. 4 — Cercle d’échange hebdomadaire après une práctica ouverte à rôles multiples.',
      pullQuote:
        'Quand nous avons parlé à voix haute, nous avons découvert que nous évitions toutes les mêmes trois zones de la salle depuis des années.',
      bodyParagraphs: [
        'Longtemps, les avertissements sur les comportements abusifs circulaient uniquement en privé entre amies, laissant les nouvelles arrivantes sans repères.',
        'Créer des prácticas hebdomadaires avec des règles explicites de respect a tout changé : chacun peut inviter, personne ne corrige sans demande, et tout propos sexiste est sanctionné.',
        'Aujourd’hui, ces espaces visent à élever le niveau d’exigence de toute la scène tango.',
      ],
      marginNotes: [
        'Témoignage : « Danser sans rester en alerte permanente a transformé mon rapport à la musique. »',
      ],
    },
    'art-abus-poder-classes': {
      title: 'Abus de pouvoir en académie : quand la hiérarchie professeur-élève brouille les limites',
      subtitle:
        'Analyse des protocoles qui séparent pédagogie de la danse et emprise dans les festivals et cours particuliers.',
      authorRole: 'Juriste spécialisée en milieux culturels',
      publishedDate: '25 oct. 2026',
      imageCaption:
        'Fig. 5 — Les écoles adhérentes maintiennent portes ouvertes et visibilité durant les cours privés.',
      pullQuote:
        'Le prestige artistique d’un enseignant ne le place jamais au-dessus des règles élémentaires de respect professionnel.',
      bodyParagraphs: [
        'Le prestige international de certains maestros crée une forte asymétrie face aux élèves, rendant difficiles les signalements de remarques déplacées ou d’invitations tardives.',
        'Les nouveaux protocoles intègrent des clauses contractuelles claires : transparence des cours privés, interdiction du harcèlement sous peine de résiliation immédiate et canaux d’écoute indépendants.',
      ],
      marginNotes: [
        'Clause type : Annexes contractuelles prêtes pour les organisateurs de festivals.',
      ],
    },
    'art-iluminacio-sortides-segures': {
      title: 'Architecture de la salle : pourquoi l’éclairage et les sorties sûres comptent aussi',
      subtitle:
        'Au-delà de la piste, le retour chez soi, la disposition des tables et la visibilité des accès font la différence.',
      authorRole: 'Pôle Urbanisme et Espaces Culturels',
      publishedDate: '14 oct. 2026',
      imageCaption: 'Fiche technique — Évaluation architecturale des salles.',
      pullQuote:
        'Une milonga sûre ne s’achève pas à la fin de La Cumparsita ; elle continue jusqu’au retour serein de chacune.',
      bodyParagraphs: [
        'Une pénombre excessive crée des angles morts propices à l’isolement. Des points lumineux chauds en périphérie préservent l’ambiance tout en garantissant la visibilité.',
        'Il est tout aussi essentiel d’organiser des départs groupés vers les transports et de garder une zone d’attente intérieure éclairée.',
      ],
      marginNotes: [
        'Checklist salle : 6 critères vérifiables en 10 minutes avant l’ouverture des portes.',
      ],
    },
  },
  de: {
    'art-codis-milonga-consentiment': {
      title: 'Wenn der Tanzboden-Kodex Schweigen schützt: Sicherheitsanalyse der Milongas',
      subtitle:
        'Eine qualitative Studie mit 140 Tänzerinnen untersucht, warum alte Rituale ein Nein erschweren und wie sichere Tanzräume entstehen.',
      authorRole: 'Kulturjournalistin und Tanzforscherin',
      publishedDate: '18. Nov. 2026',
      imageCaption:
        'Abb. 1 — Begegnung vor der Eröffnungs-Tanda in einer Milonga mit sichtbarem Schutzkonzept.',
      pullQuote:
        'Respekt auf der Tanzfläche darf nicht davon abhängen, ob eine Einzelne einer unangenehmen Umarmung ausweichen kann – er ist Aufgabe des gesamten Raums.',
      bodyParagraphs: [
        'Jahrzehntelang idealisierte die Tangoliteratur die Milonga als Raum subtiler Codes: Blickkontakt, Cabeceo, höfliche Pausen. Für viele Frauen wirken diese Codes jedoch wie eine Mauer des Schweigens, wenn Grenzen überschritten werden.',
        'Zwischen Februar und Oktober sammelte das Observatorium ausführliche Berichte von Hobby- und Profitänzerinnen. Das Muster wiederholt sich: ungebetene Körperkommentare, zu starker Rückendruck gegen das Lösen der Umarmung oder Bedrängen am Ausgang.',
        'Entscheidend dafür, ob Frauen bleiben oder einen Saal meiden, ist die sichtbare Reaktion der Veranstaltenden. Wo eine klare Ansprechperson benannt ist, steigt das Sicherheitsgefühl sofort.',
        'Pionierprojekte in Barcelona, Valencia und Buenos Aires zeigen, dass Tradition und Fürsorge harmonieren: Prácticas mit Rollentausch und klaren Konsensregeln verzeichnen starken Zulauf.',
      ],
      marginNotes: [
        'Hinweis 01: 68% berichten, dass das Verlassen der Tanzfläche mitten in einer Tanda ohne Konzept stigmatisiert bleibt.',
        'Hinweis 02: Säle mit sichtbarer Ansprechperson melden deutlich weniger Wiederholungsfälle.',
        'Quelle: Jahresbericht zum Miteinander im Gesellschaftstanz (2026).',
      ],
    },
    'art-segell-violeta-2026': {
      title: 'Zwölf Milongas führen erstes Siegel „Sicherer Ort“ mit Pflichtschulung ein',
      subtitle:
        'Veranstaltende, DJs und Schulen vereinbaren verbindliche Schutzstandards gegen Belästigung und starten ein geprüftes Verzeichnis.',
      authorRole: 'Redaktion Kultur & Stadt',
      publishedDate: '29. Nov. 2026',
      imageCaption:
        'Abb. 2 — Empfang und DJ-Pult bilden die erste Anlaufstelle für vertrauliche Hinweise.',
      pullQuote:
        'Eine gekaufte Eintrittskarte gibt niemandem Rechte am Körper einer anderen Person; präventiver Ausschluss schützt die gesamte Gemeinschaft.',
      bodyParagraphs: [
        'Ab Dezember führen zwölf regelmäßige Tanzsäle und Tangoschulen dauerhaft das Siegel „Geprüfter Sicherer Ort“ ein – Ergebnis monatelanger Zusammenarbeit zwischen Tänzerinnen und Kulturleitungen.',
        'Das Bündnis beruht auf drei Säulen: mindestens zwei geschulte Ansprechpersonen pro Abend, klare Hinweise auf das Recht zum Tanda-Abbruch und ein anonymer Rückmeldekanal.',
        'Halbjährliche Überprüfungen anhand echter Community-Bewertungen stellen sicher, dass das Siegel auf der interaktiven Karte stets aktuell bleibt.',
      ],
      marginNotes: [
        'Dokument: Rahmenvereinbarung für gewaltfreie Milongas (November 2026).',
        'Mitmachen: Schulen können die Prüfung direkt über die Karte beantragen.',
      ],
    },
    'art-guia-dir-no-pista': {
      title: 'Praxisleitfaden: Grenzen in der Umarmung setzen ohne Rechtfertigung',
      subtitle:
        'Körperliche und verbale Werkzeuge, um eine unangenehme Tanda zu beenden und Hilfe im Saal zu aktivieren.',
      authorRole: 'Tangolehrerin & Bewegungspädagogin',
      publishedDate: '12. Nov. 2026',
      imageCaption:
        'Abb. 3 — Das bewusste Öffnen des Rahmens schafft Distanz bei voller eigener Balance.',
      pullQuote:
        'Eine Tanda vorzeitig zu beenden ist keine Unhöflichkeit, sondern gelebte körperliche Selbstbestimmung.',
      bodyParagraphs: [
        'Viele Lernende üben von Anfang an, Führungsimpulsen bedingungslos zu folgen. Dieses Ungleichgewicht macht verletzlich, wenn jemand die Nähe ausnutzt.',
        'Das erste technische Mittel ist der bewusste Einsatz des linken Unterarms und der eigenen Achse. Steigt der Druck oder wandert eine Hand ohne Einverständnis tiefer, schafft ein Schritt zurück sofort Klarheit.',
        'Kurze neutrale Sätze wie „Ich möchte hier aufhören, danke“ brauchen keine Erklärung. Geschulte Teams begleiten Sie diskret zurück an Ihren Platz.',
      ],
      marginNotes: [
        'Techniktipp: Geben Sie Ihre Achse niemals vollständig ab, wenn noch kein Vertrauen besteht.',
        'Abbruchrecht: Sie dürfen die Fläche jederzeit zwischen einzelnen Stücken verlassen.',
      ],
    },
    'art-xarxa-practiques-feministes': {
      title: 'Von geflüsterten Warnungen zu selbstorganisierten Prácticas',
      subtitle:
        'Sechs Tänzerinnen erzählen, wie aus privaten Chatgruppen offene, respektvolle Lernorte entstanden.',
      authorRole: 'Kollektiv Tango im Netz',
      publishedDate: '04. Nov. 2026',
      imageCaption:
        'Abb. 4 — Wöchentliche Reflexionsrunde nach einer offenen Práctica mit Rollentausch.',
      pullQuote:
        'Als wir begannen offen zu sprechen, merkten wir, dass wir alle jahrelang dieselben drei Saalecken gemieden hatten.',
      bodyParagraphs: [
        'Lange zirkulierten Warnungen über übergriffiges Verhalten nur unter Freundinnen, was neu zugezogene Tänzerinnen schutzlos ließ.',
        'Wöchentliche Prácticas mit klaren Respektregeln veränderten das Klima: Jede darf auffordern, niemand korrigiert ungefragt, und sexistische Kommentare werden sofort gestoppt.',
        'Heute wollen diese Räume den Standard der gesamten Tangoszene anheben.',
      ],
      marginNotes: [
        'Stimme: „Ohne ständige Wachsamkeit zu tanzen hat meine Freude an der Musik zurückgebracht.“',
      ],
    },
    'art-abus-poder-classes': {
      title: 'Machtmissbrauch in Akademien: Wenn Hierarchie Grenzen verwischt',
      subtitle:
        'Wie Schutzkonzepte Tanzpädagogik klar von emotionalem Druck in Privatstunden und Festivals trennen.',
      authorRole: 'Juristin für Kulturbetriebe',
      publishedDate: '25. Okt. 2026',
      imageCaption:
        'Abb. 5 — Teilnehmende Schulen halten Türen bei Einzelstunden offen und einsehbar.',
      pullQuote:
        'Künstlerisches Ansehen stellt niemanden über grundlegende Regeln beruflichen Respekts.',
      bodyParagraphs: [
        'Das internationale Prestige bekannter Gastlehrender erzeugt oft ein starkes Machtgefälle gegenüber Lernenden.',
        'Neue Vertragsklauseln für Festivals verpflichten zu Transparenz bei Privatstunden, sofortiger Kündigung bei Belästigung und unabhängigen Beschwerdestellen.',
      ],
      marginNotes: [
        'Musterklausel: Vertragsvorlagen für Festivalleitungen verfügbar.',
      ],
    },
    'art-iluminacio-sortides-segures': {
      title: 'Raumarchitektur: Warum Beleuchtung und sichere Heimwege zur Sicherheit gehören',
      subtitle:
        'Über die Tanzfläche hinaus entscheiden Tischordnung, Lichtführung und Begleitung am Ausgang.',
      authorRole: 'Fachbereich Kulturräume',
      publishedDate: '14. Okt. 2026',
      imageCaption: 'Technisches Merkblatt — Raumprüfung.',
      pullQuote:
        'Eine sichere Milonga endet nicht mit La Cumparsita, sondern erst, wenn alle sicher zu Hause ankommen.',
      bodyParagraphs: [
        'Zu dunkle Nischen erschweren gegenseitige Aufmerksamkeit. Warmes Randlicht erhält die Atmosphäre ohne blinde Ecken.',
        'Ebenso wichtig sind gemeinsame Wege zur Nachtbahn und ein beleuchteter Wartebereich im Inneren.',
      ],
      marginNotes: [
        'Raum-Checkliste: 6 Kriterien in unter 10 Minuten vor Einlass prüfbar.',
      ],
    },
  },
};

export function getLocalizedSeedArticles(lang: LanguageCode): Article[] {
  if (lang === 'ca') return INITIAL_ARTICLES;
  const dict = ARTICLE_TRANSLATIONS[lang];
  return INITIAL_ARTICLES.map((art) => {
    const loc = dict[art.id];
    if (!loc) return art;
    return {
      ...art,
      ...loc,
      imageUrl: art.imageUrl || EDITORIAL_IMAGES.spaceHall,
    };
  });
}
