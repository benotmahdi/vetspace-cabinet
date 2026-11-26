import type { Language } from '../utils/language';

export interface LocalizedText {
  en: string;
  fr: string;
  ar: string;
}

export type ServiceCategory = 'all' | 'surgery' | 'medicine' | 'diagnostics';

export interface VeterinaryService {
  id: string;
  number: string;
  category: Exclude<ServiceCategory, 'all'>;
  featured?: boolean;
  title: LocalizedText;
  subtitle: LocalizedText;
  summary: LocalizedText;
  procedures: { en: string[]; fr: string[]; ar: string[] };
  typicalDuration: LocalizedText;
}

export interface PreparationTab {
  id: 'before-visit' | 'surgery-prep' | 'emergency-signs';
  label: LocalizedText;
  heading: LocalizedText;
  intro: LocalizedText;
  points: { en: string[]; fr: string[]; ar: string[] };
}

export interface CareMilestone {
  age: LocalizedText;
  title: LocalizedText;
  detail: LocalizedText;
}

export const CLINIC_INFO = {
  brandShort: 'Vetspace',
  fullName: {
    en: 'Cabinet Vétérinaire Vetspace — Aïn Naâdja',
    fr: 'Cabinet Vétérinaire Vetspace — Aïn Naâdja',
    ar: 'العيادة البيطرية Vetspace — عين النعجة',
  },
  addressLine1: {
    en: 'Boulevard Ain Naadja',
    fr: 'Boulevard Aïn Naâdja',
    ar: 'شارع عين النعجة',
  },
  addressLine2: {
    en: 'Gué de Constantine 16065, Algiers',
    fr: 'Gué de Constantine 16065, Alger',
    ar: 'جسر قسنطينة 16065، الجزائر العاصمة',
  },
  fullAddress: 'Boulevard Ain Naadja, Gué de Constantine 16065, Algeria',
  plusCode: 'P34G+2J Gué de Constantine',
  coordinates: { lat: 36.7050526, lng: 3.07654 },
  coordinatesDisplay: '36.7051° N, 3.0765° E',
  phoneDisplay: '+213 797 53 31 62',
  phoneLocal: '0797 53 31 62',
  phoneHref: 'tel:+213797533162',
  googleMapsUrl: 'https://maps.app.goo.gl/dLkXs9qqGTWtWGVP6',
  googleRating: '4.8',
} as const;

export const SERVICES: VeterinaryService[] = [
  {
    id: 'osteosynthesis',
    number: '01',
    category: 'surgery',
    featured: true,
    title: {
      en: 'Orthopedic Surgery & Osteosynthesis',
      fr: 'Chirurgie Orthopédique & Ostéosynthèse',
      ar: 'جراحة العظام وتثبيت الكسور (Ostéosynthèse)',
    },
    subtitle: {
      en: 'Signature surgical specialty',
      fr: 'Spécialité chirurgicale du cabinet',
      ar: 'التخصص الجراحي للعيادة',
    },
    summary: {
      en: 'Internal fracture stabilization using orthopedic plates, intramedullary pins, and precision fixation protocols tailored to canine and feline bone anatomy, paired with structured post-operative mobility follow-up.',
      fr: 'Stabilisation interne des fractures par plaques orthopédiques, broches centromédullaires et protocoles de fixation adaptés à l’anatomie canine et féline, avec suivi post-opératoire complet.',
      ar: 'تثبيت داخلي للكسور باستخدام الصفائح العظمية والأسياخ النخاعية وفق بروتوكولات دقيقة تناسب بنية عظام الكلاب والقطط، مع متابعة منتظمة للتعافي والحركة بعد العملية.',
    },
    procedures: {
      en: [
        'Long-bone & pelvic fracture osteosynthesis',
        'Pre-operative radiographic alignment planning',
        'Aseptic orthopedic theater & pain management',
        'Follow-up bone consolidation & rehabilitation checks',
      ],
      fr: [
        'Ostéosynthèse des fractures osseuses et pelviennes',
        'Planification radiographique pré-opératoire',
        'Bloc aseptique et gestion multimodale de la douleur',
        'Contrôles de consolidation et rééducation guidée',
      ],
      ar: [
        'تثبيت كسور العظام الطويلة والحوض جراحياً',
        'تخطيط إشعاعي دقيق قبل العملية الجراحية',
        'غرفة عمليات معقمة وإدارة متكاملة للألم',
        'فحوصات متابعة التحام العظام واستعادة الحركة',
      ],
    },
    typicalDuration: {
      en: 'Assessment 30 min · Scheduled theater',
      fr: 'Bilan 30 min · Bloc programmé',
      ar: 'تقييم 30 دقيقة · عملية مبرمجة',
    },
  },
  {
    id: 'preventive-medicine',
    number: '02',
    category: 'medicine',
    featured: true,
    title: {
      en: 'General Medicine & Preventive Care',
      fr: 'Médecine Générale & Prévention',
      ar: 'الطب العام والرعاية الوقائية',
    },
    subtitle: {
      en: 'Annual wellness & vaccinations',
      fr: 'Bilans annuels & vaccinations',
      ar: 'الفحوصات السنوية والتلقيحات',
    },
    summary: {
      en: 'Comprehensive physical examinations, individualized vaccination schedules for puppies, kittens, and adult pets, internal and external parasite protection, and early detection of chronic metabolic or renal conditions.',
      fr: 'Examens cliniques complets, protocoles vaccinaux personnalisés pour chiots, chatons et adultes, protection antiparasitaire et dépistage précoce des affections chroniques.',
      ar: 'فحوصات سريرية شاملة، برامج تلقيح مخصصة للجراء والقطط الصغيرة والبالغة، الوقاية من الطفيليات الداخلية والخارجية، والكشف المبكر عن الأمراض المزمنة.',
    },
    procedures: {
      en: [
        'Core & rabies vaccinations with health passport',
        'Deworming & tick/flea preventive protocols',
        'Dermatology, ear & allergy workups',
        'Senior companion wellness & nutrition guidance',
      ],
      fr: [
        'Vaccinations essentielles et antirabiques avec carnet',
        'Protocoles vermifuges et antiparasitaires externes',
        'Consultations dermatologiques et otologiques',
        'Suivi gériatrique et conseils nutritionnels',
      ],
      ar: [
        'التلقيحات الأساسية وضد داء الكلب مع الدفتر الصحي',
        'بروتوكولات التخلص من الديدان والطفيليات الخارجية',
        'استشارات الأمراض الجلدية والأذن والحساسية',
        'متابعة الحيوانات المسنة وإرشادات التغذية الصحية',
      ],
    },
    typicalDuration: {
      en: '20 – 30 min consultation',
      fr: 'Consultation de 20 à 30 min',
      ar: 'استشارة من 20 إلى 30 دقيقة',
    },
  },
  {
    id: 'diagnostics-imaging',
    number: '03',
    category: 'diagnostics',
    title: {
      en: 'Diagnostics & Clinical Imaging',
      fr: 'Imagerie & Examens Diagnostiques',
      ar: 'التشخيص والتصوير الطبي',
    },
    subtitle: {
      en: 'Rapid on-site evaluation',
      fr: 'Évaluation rapide au cabinet',
      ar: 'تقييم سريع داخل العيادة',
    },
    summary: {
      en: 'Targeted diagnostic workups to identify skeletal trauma, abdominal complaints, and systemic infections promptly so treatment begins without guesswork.',
      fr: 'Bilans diagnostiques ciblés pour identifier rapidement traumatismes osseux, troubles abdominaux et infections systémiques sans perte de temps.',
      ar: 'فحوصات تشخيصية دقيقة لتحديد إصابات العظام واضطرابات البطن والعدوى بسرعة لبدء العلاج الصحيح دون تأخير.',
    },
    procedures: {
      en: [
        'Orthopedic & thoracic radiographic assessment',
        'Abdominal & pregnancy ultrasound checks',
        'Rapid infectious disease & blood panels',
      ],
      fr: [
        'Évaluation radiographique orthopédique et thoracique',
        'Échographie abdominale et suivi de gestation',
        'Tests rapides infectieux et bilans sanguins',
      ],
      ar: [
        'التصوير الإشعاعي للعظام والصدر',
        'الفحص بالموجات فوق الصوتية للبطن ومتابعة الحمل',
        'اختبارات سريعة للأمراض المعدية وتحاليل الدم',
      ],
    },
    typicalDuration: {
      en: '30 – 45 min workup',
      fr: 'Bilan de 30 à 45 min',
      ar: 'فحص من 30 إلى 45 دقيقة',
    },
  },
  {
    id: 'soft-tissue-surgery',
    number: '04',
    category: 'surgery',
    title: {
      en: 'Soft-Tissue Surgery & Sterilization',
      fr: 'Chirurgie Générale & Stérilisation',
      ar: 'الجراحة العامة والتعقيم',
    },
    subtitle: {
      en: 'Spay, neuter & wound repair',
      fr: 'Stérilisation & chirurgie viscérale',
      ar: 'التعقيم وجراحة الأنسجة الرخوة',
    },
    summary: {
      en: 'Routine neutering and spaying, mass removals, cesarean interventions, and laceration repairs performed with careful pre-anesthetic screening and monitored recovery.',
      fr: 'Stérilisations, exérèses de masses, césariennes et sutures de plaies réalisés avec examen pré-anesthésique attentif et réveil surveillé.',
      ar: 'عمليات التعقيم والإخصاء، استئصال الكتل الجلدية، الولادة القيصرية وخياطة الجروح مع فحص دقيق قبل التخدير ومراقبة الإفاقة.',
    },
    procedures: {
      en: [
        'Canine & feline spay / neuter procedures',
        'Tumor & cutaneous nodule excision',
        'Traumatic wound debridement & closure',
      ],
      fr: [
        'Stérilisation et castration chien et chat',
        'Exérèse de nodules cutanés et masses',
        'Parage et suture des plaies traumatiques',
      ],
      ar: [
        'تعقيم وإخصاء الكلاب والقطط',
        'استئصال الأورام والعقيدات الجلدية',
        'تنظيف وخياطة الجروح الناتجة عن الحوادث',
      ],
    },
    typicalDuration: {
      en: 'Morning admission · Same-day return',
      fr: 'Admission matin · Retour le jour même',
      ar: 'دخول صباحي · عودة في نفس اليوم',
    },
  },
  {
    id: 'dental-care',
    number: '05',
    category: 'medicine',
    title: {
      en: 'Oral Health & Dental Scaling',
      fr: 'Soins Dentaires & Détartrage',
      ar: 'صحة الفم وتنظيف الأسنان',
    },
    subtitle: {
      en: 'Periodontal prevention',
      fr: 'Prévention parodontale',
      ar: 'الوقاية من أمراض اللثة',
    },
    summary: {
      en: 'Ultrasonic tartar removal, gingivitis treatment, and targeted extractions to eliminate oral pain and protect long-term cardiac and renal health.',
      fr: 'Détartrage ultrasonique, traitement des gingivites et extractions ciblées pour soulager la douleur buccale et préserver la santé générale.',
      ar: 'إزالة الجير بالموجات فوق الصوتية، علاج التهاب اللثة والخلع العلاجي لتخفيف آلام الفم وحماية الصحة العامة للحيوان.',
    },
    procedures: {
      en: [
        'Ultrasonic scaling & enamel polishing',
        'Feline stomatitis & periodontal evaluation',
        'Targeted extractions with post-care analgesia',
      ],
      fr: [
        'Détartrage aux ultrasons et polissage',
        'Prise en charge des gingivo-stomatites félines',
        'Extractions ciblées sous analgésie adaptée',
      ],
      ar: [
        'تنظيف الأسنان بالموجات فوق الصوتية وتلميعها',
        'علاج التهابات اللثة والفم لدى القطط',
        'خلع الأسنان المتضررة مع تسكين مناسب للألم',
      ],
    },
    typicalDuration: {
      en: 'By phone appointment',
      fr: 'Sur rendez-vous téléphonique',
      ar: 'بموعد هاتفي مسبق',
    },
  },
  {
    id: 'urgent-care',
    number: '06',
    category: 'diagnostics',
    title: {
      en: 'Urgent Triage & Post-Op Monitoring',
      fr: 'Soins Urgents & Suivi Post-Opératoire',
      ar: 'الحالات المستعجلة ومتابعة ما بعد الجراحة',
    },
    subtitle: {
      en: 'Prompt stabilization during clinic hours',
      fr: 'Stabilisation rapide aux horaires d’ouverture',
      ar: 'تثبيت سريع للحالة خلال أوقات العمل',
    },
    summary: {
      en: 'Immediate clinical triage for road accidents, falls, acute vomiting, poisoning, or respiratory distress during opening hours. Call ahead so the room is prepared upon arrival.',
      fr: 'Prise en charge prioritaire des chutes, accidents, intoxications ou détresses aiguës aux heures d’ouverture. Appelez avant votre départ afin de préparer l’accueil.',
      ar: 'استقبال أولوي لحالات السقوط، حوادث السير، التسمم أو ضيق التنفس خلال ساعات العمل. يرجى الاتصال قبل التوجه للعيادة لتجهيز غرفة الفحص.',
    },
    procedures: {
      en: [
        'Trauma stabilization & intravenous fluid therapy',
        'Bandaging, splinting & wound dressing changes',
        'Structured suture removal & post-op checks',
      ],
      fr: [
        'Stabilisation traumatique et fluidothérapie IV',
        'Pansements, attelles et réfection de bandages',
        'Retrait des fils et contrôles post-opératoires',
      ],
      ar: [
        'استقرار حالات الصدمات والعلاج بالسوائل الوريدية',
        'وضع الجبائر وتغيير الضمادات والعناية بالجروح',
        'إزالة الخيوط الجراحية وفحوصات ما بعد العملية',
      ],
    },
    typicalDuration: {
      en: 'Priority triage · Call ahead',
      fr: 'Prioritaire · Appelez avant de venir',
      ar: 'أولوية قصوى · اتصل قبل المجيء',
    },
  },
];

export const OSTEOSYNTHESIS_STEPS = [
  {
    step: '01',
    title: {
      en: 'Radiographic & Clinical Assessment',
      fr: 'Bilan Clinique & Radiographique',
      ar: 'التقييم السريري والإشعاعي',
    },
    detail: {
      en: 'Immediate pain relief, limb stabilization, and orthogonal fracture mapping to select the exact implant geometry.',
      fr: 'Analgésie immédiate, stabilisation du membre et analyse radiographique précise pour choisir l’implant adapté.',
      ar: 'تسكين فوري للألم، تثبيت الطرف المصاب وتصوير إشعاعي دقيق لاختيار أسلوب التثبيت المناسب.',
    },
  },
  {
    step: '02',
    title: {
      en: 'Aseptic Internal Fixation',
      fr: 'Fixation Interne en Bloc Aseptique',
      ar: 'التثبيت الداخلي في غرفة معقمة',
    },
    detail: {
      en: 'Anatomical bone alignment using plates, screws, or intramedullary pins under closely monitored anesthesia.',
      fr: 'Réduction anatomique osseuse par plaques, vis ou broches centromédullaires sous anesthésie rigoureusement surveillée.',
      ar: 'إعادة اصطفاف العظام تشريحياً بالصفائح والبراغي أو الأسياخ النخاعية تحت تخدير مراقب بدقة.',
    },
  },
  {
    step: '03',
    title: {
      en: 'Guided Consolidation & Mobility',
      fr: 'Suivi de Consolidation & Mobilité',
      ar: 'متابعة الالتحام واستعادة الحركة',
    },
    detail: {
      en: 'Clear home-rest instructions, dressing checks, and follow-up radiographs confirming steady bone healing.',
      fr: 'Consignes strictes de repos, contrôle des pansements et radiographies de suivi confirmant la guérison osseuse.',
      ar: 'توجيهات واضحة للراحة المنزلية، مراقبة الضمادات وصور أشعة دورية للتأكد من التحام العظم بسلاسة.',
    },
  },
];

export const PREPARATION_TABS: PreparationTab[] = [
  {
    id: 'before-visit',
    label: {
      en: 'Before a Consultation',
      fr: 'Avant une Consultation',
      ar: 'قبل الاستشارة',
    },
    heading: {
      en: 'Arriving calmly on Boulevard Aïn Naâdja',
      fr: 'Arriver sereinement au Boulevard Aïn Naâdja',
      ar: 'الوصول بهدوء إلى شارع عين النعجة',
    },
    intro: {
      en: 'Small preparations help keep your companion relaxed and allow our veterinarian to evaluate subtle symptoms accurately.',
      fr: 'Quelques gestes simples réduisent le stress de votre compagnon et facilitent un examen clinique précis.',
      ar: 'بعض التحضيرات البسيطة تقلل من توتر حيوانك الأليف وتساعد الطبيب البيطري على فحص الأعراض بدقة.',
    },
    points: {
      en: [
        'Bring your pet’s vaccination booklet (carnet de santé) and any previous lab or X-ray results.',
        'Transport cats in a rigid, closed carrier lined with a familiar blanket; keep dogs on a short leash.',
        'Note the exact onset of symptoms, appetite changes, or any medication already administered.',
        'Step-free parking and entrance are available directly outside for senior pets or injured animals.',
      ],
      fr: [
        'Apportez le carnet de santé et les éventuels bilans ou radiographies précédents.',
        'Transportez les chats en caisse rigide fermée avec un linge familier ; tenez les chiens en laisse courte.',
        'Notez la date d’apparition des symptômes, les changements d’appétit ou les traitements déjà donnés.',
        'Le parking et l’entrée accessibles de plain-pied facilitent l’arrivée des animaux blessés ou âgés.',
      ],
      ar: [
        'أحضر الدفتر الصحي للتلقيحات وأي تحاليل أو صور أشعة سابقة.',
        'انقل القطط داخل قفص نقل صلب ومغلق ببطانية مألوفة، وأبقِ الكلاب مقيدة بسلسلة قصيرة.',
        'دوّن توقيت بداية الأعراض، تغيرات الشهية، أو أي أدوية تم إعطاؤها مسبقاً.',
        'يتوفر موقف سيارات ومدخل بدون درج لتسهيل وصول الحيوانات المصابة أو المسنة.',
      ],
    },
  },
  {
    id: 'surgery-prep',
    label: {
      en: 'Surgery Preparation',
      fr: 'Préparation Chirurgicale',
      ar: 'التحضير للجراحة',
    },
    heading: {
      en: 'Pre-anesthetic fasting and recovery readiness',
      fr: 'Jeûne pré-anesthésique et retour à la maison',
      ar: 'الصيام قبل التخدير والاستعداد للنقاهة',
    },
    intro: {
      en: 'Whether scheduled for sterilization or orthopedic osteosynthesis, following fasting instructions keeps anesthesia smooth and safe.',
      fr: 'Pour une stérilisation comme pour une ostéosynthèse, le respect du jeûne garantit une anesthésie sûre.',
      ar: 'سواء كانت العملية للتعقيم أو لتثبيت كسر، فإن الالتزام بتعليمات الصيام يضمن تخديراً آمناً وسلساً.',
    },
    points: {
      en: [
        'Withhold solid food 8 to 10 hours before scheduled surgery (puppies and kittens follow shorter tailored intervals — confirm by phone).',
        'Leave fresh water available until 2 hours before arrival unless instructed otherwise.',
        'Prepare a quiet, warm indoor recovery corner away from stairs and jumping surfaces for post-op rest.',
        'Keep your phone reachable on surgery day for immediate updates once your companion wakes comfortably.',
      ],
      fr: [
        'Retirez la nourriture solide 8 à 10 heures avant l’intervention (délai réduit pour les chiots et chatons : confirmez par téléphone).',
        'Laissez de l’eau fraîche disponible jusqu’à 2 heures avant l’admission sauf consigne contraire.',
        'Aménagez un espace calme, chaud et sans escaliers ni sauts pour le repos post-opératoire.',
        'Restez joignable par téléphone le jour de l’intervention dès le réveil de votre animal.',
      ],
      ar: [
        'امنع الطعام الصلب قبل 8 إلى 10 ساعات من موعد العملية (للجراء والقطط الصغيرة مدة أقصر — يرجى التأكيد هاتفياً).',
        'اترك الماء النظيف متاحاً حتى ساعتين قبل الوصول ما لم يُطلب خلاف ذلك.',
        'جهّز ركناً دافئاً وهادئاً داخل المنزل بعيداً عن السلالم والقفز لفترة النقاهة.',
        'أبقِ هاتفك متاحاً يوم العملية لتلقي التحديث فور استيقاظ حيوانك بأمان.',
      ],
    },
  },
  {
    id: 'emergency-signs',
    label: {
      en: 'When to Call Urgently',
      fr: 'Signes d’Urgence',
      ar: 'علامات الطوارئ',
    },
    heading: {
      en: 'Call +213 797 53 31 62 before traveling if you notice these signs',
      fr: 'Appelez le +213 797 53 31 62 avant de vous déplacer en cas de :',
      ar: 'اتصل بالرقم 62 31 53 797 213+ قبل التنقل عند ملاحظة:',
    },
    intro: {
      en: 'Calling ahead lets our team clear the examination table and prepare oxygen, analgesia, or imaging before you park.',
      fr: 'Un appel préalable permet à l’équipe de préparer la salle d’examen, l’analgésie ou l’imagerie avant votre arrivée.',
      ar: 'الاتصال المسبق يتيح للفريق تجهيز طاولة الفحص والأكسجين أو المسكنات والأشعة قبل وصولك.',
    },
    points: {
      en: [
        'Fall from a balcony, road traffic collision, or sudden inability to bear weight on a limb.',
        'Labored breathing, pale or bluish gums, collapse, or repeated unproductive retching.',
        'Suspected ingestion of toxic food, household chemicals, rat poison, or human medication.',
        'Uncontrolled bleeding, deep bite wounds, or sudden urinary blockage (especially in male cats).',
      ],
      fr: [
        'Chute d’un balcon, accident de la voie publique ou incapacité soudaine à poser un membre.',
        'Difficulté respiratoire, gencives pâles ou bleutées, malaise ou efforts de vomissement répétés.',
        'Ingestion suspectée de produit toxique, raticide, plante dangereuse ou médicament humain.',
        'Saignement abondant, morsure profonde ou impossibilité d’uriner (notamment chez le chat mâle).',
      ],
      ar: [
        'السقوط من شرفة، حادث سير، أو عدم القدرة المفاجئة على الوقوف على أحد الأطراف.',
        'صعوبة في التنفس، شحوب أو ازرقاق اللثة، إغماء، أو محاولات تقيؤ متكررة.',
        'الاشتباه في ابتلاع مادة سامة، مبيد قوارض، منظفات منزلية أو أدوية بشرية.',
        'نزيف مستمر، جروح عضّ عميقة، أو انحباس مفاجئ للبول (خاصة لدى القطط الذكور).',
      ],
    },
  },
];

export const SPECIES_CARE_GUIDES: Record<'dog' | 'cat', CareMilestone[]> = {
  dog: [
    {
      age: { en: '8 – 16 weeks', fr: '8 – 16 semaines', ar: '8 – 16 أسبوعاً' },
      title: {
        en: 'Primary Puppy Vaccination Series',
        fr: 'Primo-vaccination du Chiot',
        ar: 'سلسلة التلقيح الأولية للجراء',
      },
      detail: {
        en: 'Core multi-valent shots (CHPPiL), deworming every 4 weeks, growth & dental check, plus rabies immunization from 12 weeks.',
        fr: 'Vaccins essentiels (CHPPiL), vermifugation mensuelle, contrôle de croissance et vaccin antirabique dès 12 semaines.',
        ar: 'التلقيحات الأساسية متعددة التكافؤ (CHPPiL)، مضادات الديدان شهرياً، فحص النمو والأسنان، وتلقيح داء الكلب ابتداءً من 12 أسبوعاً.',
      },
    },
    {
      age: { en: '6 – 12 months', fr: '6 – 12 mois', ar: '6 – 12 شهراً' },
      title: {
        en: 'Adolescent Exam & Sterilization Planning',
        fr: 'Bilan Pubertaire & Stérilisation',
        ar: 'فحص النمو وتخطيط التعقيم',
      },
      detail: {
        en: 'Joint and weight assessment, tailored sterilization timing by breed size, and year-round tick/leishmaniasis prevention.',
        fr: 'Suivi articulaire et pondéral, discussion du moment idéal de stérilisation et prévention tiques/leishmaniose.',
        ar: 'تقييم المفاصل والوزن، تحديد التوقيت الأنسب للتعقيم حسب السلالة، والوقاية السنوية من القراد والليشمانيا.',
      },
    },
    {
      age: { en: 'Annual Adult & Senior', fr: 'Suivi Adulte & Senior', ar: 'المتابعة السنوية والشيخوخة' },
      title: {
        en: 'Yearly Boosters & Mobility Screening',
        fr: 'Rappels Annuels & Bilan Senior',
        ar: 'الجرعات التذكيرية وفحص المفاصل',
      },
      detail: {
        en: 'Annual vaccine boosters, cardiac auscultation, dental check, and orthopedic joint evaluation from age 7.',
        fr: 'Rappels vaccinaux annuels, auscultation cardiaque, contrôle dentaire et dépistage arthrosique dès 7 ans.',
        ar: 'التذكير السنوي بالتلقيحات، فحص القلب والأسنان، وتقييم صحة المفاصل والعظام ابتداءً من سن 7 سنوات.',
      },
    },
  ],
  cat: [
    {
      age: { en: '8 – 12 weeks', fr: '8 – 12 semaines', ar: '8 – 12 أسبوعاً' },
      title: {
        en: 'Kitten Protection & Parasite Control',
        fr: 'Protection du Chaton',
        ar: 'حماية القطط الصغيرة والوقاية من الطفيليات',
      },
      detail: {
        en: 'Core typhus & coryza (TCR) primary series, gentle deworming, ear mite screening, and indoor safety counseling (balcony protection).',
        fr: 'Primo-vaccination typhus-coryza (TCR), vermifugation douce, dépistage gale auriculaire et conseils sécurité balcon.',
        ar: 'التلقيح الأساسي (TCR)، التخلص من الديدان بلطف، فحص الأذن وإرشادات الأمان المنزلي لحماية الشرفات.',
      },
    },
    {
      age: { en: '6 months', fr: '6 mois', ar: '6 أشهر' },
      title: {
        en: 'Low-Stress Sterilization & Diet Shift',
        fr: 'Stérilisation Douce & Alimentation',
        ar: 'التعقيم الهادئ والتغذية المتوازنة',
      },
      detail: {
        en: 'Spay or neuter procedure with tailored analgesia, followed by urinary-safe nutrition to prevent weight gain and stones.',
        fr: 'Stérilisation ou castration sous analgésie adaptée, puis transition vers une alimentation prévenant les calculs urinaires.',
        ar: 'عملية التعقيم مع تسكين مخصص للألم، يليها نظام غذائي متوازن للوقاية من السمنة والحصى البولية.',
      },
    },
    {
      age: { en: 'Annual Adult & Senior', fr: 'Suivi Adulte & Senior', ar: 'المتابعة السنوية والشيخوخة' },
      title: {
        en: 'Renal, Oral & Booster Checkup',
        fr: 'Contrôle Rénal, Buccal & Rappels',
        ar: 'فحص الكلى والفم والتلقيحات السنوية',
      },
      detail: {
        en: 'Annual boosters, weight tracking, gum health exam, and early kidney/blood pressure checks for cats over 8 years.',
        fr: 'Rappels annuels, suivi du poids, examen des gencives et dépistage rénal précoce chez les chats de plus de 8 ans.',
        ar: 'التذكير السنوي بالتلقيحات، متابعة الوزن وصحة اللثة، والكشف المبكر عن صحة الكلى للقطط فوق 8 سنوات.',
      },
    },
  ],
};

export const UI_COPY = {
  nav: {
    services: { en: 'Services', fr: 'Services', ar: 'الخدمات' },
    orthopedics: { en: 'Orthopedics', fr: 'Orthopédie', ar: 'جراحة العظام' },
    clinic: { en: 'The Clinic', fr: 'Le Cabinet', ar: 'العيادة' },
    visit: { en: 'Visit & Hours', fr: 'Accès & Horaires', ar: 'الموقع والأوقات' },
    cta: { en: 'Call to Book', fr: 'Appeler pour RDV', ar: 'اتصل للحجز' },
  },
  theme: {
    switchToDark: {
      en: 'Switch to dark mode',
      fr: 'Passer en mode sombre',
      ar: 'تفعيل الوضع الداكن',
    },
    switchToLight: {
      en: 'Switch to light mode',
      fr: 'Passer en mode clair',
      ar: 'تفعيل الوضع الفاتح',
    },
    darkLabel: { en: 'Dark', fr: 'Sombre', ar: 'داكن' },
    lightLabel: { en: 'Light', fr: 'Clair', ar: 'فاتح' },
  },
  hero: {
    kicker: {
      en: 'Cabinet Vétérinaire Vetspace · Aïn Naâdja, Algiers',
      fr: 'Cabinet Vétérinaire Vetspace · Aïn Naâdja, Alger',
      ar: 'العيادة البيطرية Vetspace · عين النعجة، الجزائر',
    },
    headline: {
      en: 'Calm clinical care and orthopedic surgery for your companions.',
      fr: 'Soins vétérinaires rigoureux et chirurgie orthopédique à Aïn Naâdja.',
      ar: 'رعاية بيطرية دقيقة وجراحة العظام لحيواناتكم الأليفة في عين النعجة.',
    },
    subhead: {
      en: 'From annual preventive checkups and diagnostic imaging to specialized fracture osteosynthesis, our clinic on Boulevard Aïn Naâdja delivers attentive medicine for dogs and cats in Gué de Constantine.',
      fr: 'Des bilans préventifs et de l’imagerie diagnostique jusqu’à l’ostéosynthèse des fractures, notre cabinet sur le Boulevard Aïn Naâdja accompagne chiens et chats à Gué de Constantine.',
      ar: 'من الفحوصات الوقائية والتصوير التشخيصي إلى جراحة تثبيت الكسور (Ostéosynthèse)، تقدم عيادتنا في شارع عين النعجة رعاية طبية متكاملة للكلاب والقطط في جسر قسنطينة.',
    },
    primaryCta: {
      en: 'Request a Consultation',
      fr: 'Demander une Consultation',
      ar: 'اطلب استشارة',
    },
    secondaryCta: {
      en: 'View Hours & Directions',
      fr: 'Horaires & Itinéraire',
      ar: 'الأوقات والموقع',
    },
    languageLabel: { en: 'Language', fr: 'Langue', ar: 'اللغة' },
  },
  strip: {
    ratingLabel: {
      en: 'Google Maps Rating',
      fr: 'Note Google Maps',
      ar: 'تقييم خرائط غوغل',
    },
    ratingSub: {
      en: 'Verified client reviews',
      fr: 'Avis vérifiés des propriétaires',
      ar: 'تقييمات موثقة من الزبائن',
    },
    specialtyTitle: {
      en: 'Ostéosynthèse',
      fr: 'Ostéosynthèse',
      ar: 'جراحة العظام',
    },
    specialtySub: {
      en: 'Orthopedic fracture repair',
      fr: 'Chirurgie orthopédique osseuse',
      ar: 'تثبيت وعلاج الكسور',
    },
    specialtyNote: {
      en: 'Canine & feline bone fixation',
      fr: 'Fixation osseuse chien & chat',
      ar: 'تثبيت العظام للكلاب والقطط',
    },
    accessTitle: {
      en: 'Step-Free Access',
      fr: 'Accès PMR',
      ar: 'دخول سهل ومهيأ',
    },
    accessSub: {
      en: 'Accessible entrance & car park',
      fr: 'Entrée et parking accessibles',
      ar: 'مدخل وموقف سيارات بدون درج',
    },
    hoursNote: {
      en: 'Closed Mondays · Algiers time',
      fr: 'Fermé le lundi · Heure d’Alger',
      ar: 'مغلق يوم الإثنين · بتوقيت الجزائر',
    },
  },
  servicesSection: {
    kicker: {
      en: 'Clinical Capabilities',
      fr: 'Domaines d’Intervention',
      ar: 'الخدمات البيطرية',
    },
    heading: {
      en: 'Focused medicine, diagnostics, and surgery under one roof.',
      fr: 'Médecine, imagerie et chirurgie réunies au même cabinet.',
      ar: 'الطب البيطري والتشخيص والجراحة في عيادة واحدة.',
    },
    filters: {
      all: { en: 'All Care', fr: 'Tous les Soins', ar: 'جميع الخدمات' },
      surgery: {
        en: 'Surgery & Orthopedics',
        fr: 'Chirurgie & Orthopédie',
        ar: 'الجراحة والعظام',
      },
      medicine: {
        en: 'Medicine & Prevention',
        fr: 'Médecine & Prévention',
        ar: 'الطب والوقاية',
      },
      diagnostics: {
        en: 'Diagnostics & Triage',
        fr: 'Imagerie & Urgences',
        ar: 'التشخيص والطوارئ',
      },
    },
    callAction: {
      en: 'Call to book',
      fr: 'Appeler pour ce soin',
      ar: 'اتصل للحجز',
    },
  },
  orthoSection: {
    kicker: {
      en: 'Surgical Spotlight · Ostéosynthèse',
      fr: 'Focus Chirurgical · Ostéosynthèse',
      ar: 'تخصص جراحي · Ostéosynthèse',
    },
    heading: {
      en: 'Precision fracture repair when accidents happen.',
      fr: 'Chirurgie osseuse de précision face aux traumatismes.',
      ar: 'جراحة عظام دقيقة عند وقوع الحوادث.',
    },
    description: {
      en: 'Balcony falls and traffic injuries require swift stabilization and skilled orthopedic repair. Cabinet Vétérinaire Vetspace performs internal bone fixation (ostéosynthèse) with rigorous asepsis, structured pain control, and guided recovery checks.',
      fr: 'Chutes de balcon et accidents nécessitent une stabilisation rapide et un geste orthopédique maîtrisé. Le Cabinet Vétérinaire Vetspace pratique l’ostéosynthèse sous asepsie stricte, gestion de la douleur et suivi radiographique.',
      ar: 'حالات السقوط من الشرفات وحوادث السير تتطلب استقراراً سريعاً وتدخلاً جراحياً متقناً. تقوم العيادة البيطرية Vetspace بعمليات التثبيت الداخلي للكسور تحت تعقيم صارم وتسكين متكامل للألم ومتابعة إشعاعية منتظمة.',
    },
    cta: {
      en: 'Call for an Orthopedic Assessment',
      fr: 'Appeler pour un Bilan Orthopédique',
      ar: 'اتصل لتقييم حالة عظمية',
    },
    prepKicker: {
      en: 'Pet Owner Preparation Guide',
      fr: 'Guide Pratique Propriétaires',
      ar: 'دليل مربي الحيوانات الأليفة',
    },
    prepHeading: {
      en: 'Preparing for a visit, surgery, or urgent call',
      fr: 'Préparer votre visite ou une intervention',
      ar: 'الاستعداد للزيارة أو الجراحة أو الاتصال المستعجل',
    },
  },
  clinicSection: {
    kicker: {
      en: 'Environment & Companion Guide',
      fr: 'Le Cabinet & Prévention',
      ar: 'العيادة ودليل الوقاية',
    },
    heading: {
      en: 'Designed for gentle handling and effortless access.',
      fr: 'Pensé pour des soins sereins et un accès facilité.',
      ar: 'مصممة لراحة حيوانكم الأليف وسهولة الوصول.',
    },
    description: {
      en: 'Located directly on Boulevard Aïn Naâdja in Gué de Constantine, the clinic combines a calm, spotless consultation environment with step-free parking and entrance access for carriers, strollers, and injured pets.',
      fr: 'Situé sur le Boulevard Aïn Naâdja à Gué de Constantine, le cabinet allie calme clinique, hygiène rigoureuse et accès de plain-pied avec parking pour faciliter l’arrivée des animaux blessés ou en caisse.',
      ar: 'تقع العيادة مباشرة على شارع عين النعجة في جسر قسنطينة، وتجمع بين بيئة فحص هادئة ومعقمة ومدخل وموقف سيارات مهيأ بدون درج لتسهيل نقل الحيوانات المصابة أو أقفاص النقل.',
    },
    guideKicker: {
      en: 'Life-Stage Guide',
      fr: 'Suivi par Espèce',
      ar: 'دليل المراحل العمرية',
    },
    guideTitle: {
      en: 'Preventive Care Milestones',
      fr: 'Calendrier de Prévention',
      ar: 'جدول الرعاية الوقائية',
    },
    dogTab: { en: 'Dogs', fr: 'Chiens', ar: 'الكلاب' },
    catTab: { en: 'Cats', fr: 'Chats', ar: 'القطط' },
  },
  visitSection: {
    kicker: {
      en: 'Location, Hours & Direct Appointments',
      fr: 'Accès, Horaires & Rendez-vous par Téléphone',
      ar: 'الموقع، أوقات العمل وحجز المواعيد',
    },
    heading: {
      en: 'Visit Vetspace on Boulevard Aïn Naâdja.',
      fr: 'Rendez-vous au Boulevard Aïn Naâdja.',
      ar: 'زوروا عيادة Vetspace في شارع عين النعجة.',
    },
    hoursTitle: { en: 'Opening Hours', fr: 'Horaires d’Ouverture', ar: 'أوقات العمل' },
    todayTag: { en: 'Today', fr: 'Aujourd’hui', ar: 'اليوم' },
    hoursNote: {
      en: 'Closed Mondays. For urgent trauma or holiday hours, please call ahead.',
      fr: 'Fermé le lundi. Pour toute urgence ou jour férié, appelez avant de vous déplacer.',
      ar: 'مغلق يوم الإثنين. للحالات المستعجلة أو أيام العطل، يرجى الاتصال مسبقاً.',
    },
    copyAddress: { en: 'Copy Address', fr: 'Copier l’adresse', ar: 'نسخ العنوان' },
    copiedAddress: { en: 'Address Copied', fr: 'Adresse copiée', ar: 'تم نسخ العنوان' },
    openMaps: { en: 'Open in Google Maps', fr: 'Ouvrir dans Google Maps', ar: 'فتح في خرائط غوغل' },
    callPanel: {
      kicker: {
        en: 'Appointments by Phone',
        fr: 'Rendez-vous par Téléphone',
        ar: 'حجز المواعيد عبر الهاتف',
      },
      title: {
        en: 'Need an appointment? Call our clinic directly.',
        fr: 'Besoin d’un rendez-vous ? Appelez directement le cabinet.',
        ar: 'تحتاج إلى موعد؟ اتصل بالعيادة مباشرة.',
      },
      subtitle: {
        en: 'We schedule all consultations, vaccinations, imaging, and surgical assessments directly by phone so we can confirm the best slot and prepare for your pet immediately.',
        fr: 'Toutes les consultations, vaccinations, examens et bilans chirurgicaux se fixent directement par téléphone afin de vous proposer le créneau le plus adapté et préparer l’accueil de votre animal.',
        ar: 'يتم حجز جميع الاستشارات والتلقيحات والفحوصات والجراحات مباشرة عبر الهاتف لنؤكد لكم أنسب توقيت ونستعد لاستقبال حيوانكم الأليف فوراً.',
      },
      directLineLabel: {
        en: 'Direct Clinic Number',
        fr: 'Ligne Directe du Cabinet',
        ar: 'الرقم المباشر للعيادة',
      },
      callNowCta: {
        en: 'Call Now to Book',
        fr: 'Appeler Maintenant',
        ar: 'اتصل الآن للحجز',
      },
      copyPhone: { en: 'Copy Number', fr: 'Copier le numéro', ar: 'نسخ الرقم' },
      copiedPhone: { en: 'Number Copied', fr: 'Numéro copié', ar: 'تم نسخ الرقم' },
      helpfulTitle: {
        en: 'What to mention when you call',
        fr: 'Informations utiles lors de votre appel',
        ar: 'معلومات مفيدة عند الاتصال',
      },
      helpfulItems: {
        en: [
          'Your pet’s species (dog, cat, or other) and approximate age.',
          'The reason for your visit: vaccination, checkup, dental care, injury, or orthopedic follow-up.',
          'Any urgent symptoms (fall, bleeding, difficulty breathing) so we prepare the examination room before arrival.',
        ],
        fr: [
          'L’espèce de votre compagnon (chien, chat ou autre) et son âge approximatif.',
          'Le motif souhaité : vaccination, bilan, soins dentaires, traumatisme ou suivi orthopédique.',
          'Tout signe d’urgence (chute, saignement, gêne respiratoire) afin de préparer la salle avant votre arrivée.',
        ],
        ar: [
          'نوع حيوانكم الأليف (كلب، قط أو غيره) وعمره التقريبي.',
          'سبب الزيارة: تلقيح، فحص عام، تنظيف أسنان، إصابة أو متابعة جراحية.',
          'أي أعراض مستعجلة (سقوط، نزيف، صعوبة تنفس) لتجهيز غرفة الفحص قبل وصولكم.',
        ],
      },
    },
  },
  mobileUi: {
    tabs: {
      home: { en: 'Home', fr: 'Accueil', ar: 'الرئيسية' },
      services: { en: 'Services', fr: 'Soins', ar: 'الخدمات' },
      guide: { en: 'Care Guide', fr: 'Conseils', ar: 'الدليل' },
      visit: { en: 'Visit', fr: 'Accès', ar: 'الموقع' },
    },
    homeLocationShort: {
      en: 'Aïn Naâdja · Algiers',
      fr: 'Aïn Naâdja · Alger',
      ar: 'عين النعجة · الجزائر',
    },
    quickActions: {
      directions: { en: 'Directions', fr: 'Itinéraire', ar: 'الاتجاهات' },
      directionsSub: { en: 'Google Maps', fr: 'Google Maps', ar: 'خرائط غوغل' },
      hours: { en: 'Opening Hours', fr: 'Horaires', ar: 'أوقات العمل' },
      hoursSub: { en: 'Tue–Sun · Mon closed', fr: 'Mar–Dim · Lun fermé', ar: 'الثلاثاء–الأحد' },
    },
    featuredCareTitle: {
      en: 'Key Clinical Services',
      fr: 'Soins Principaux',
      ar: 'أهم الخدمات البيطرية',
    },
    seeAllServices: {
      en: 'All 6 services',
      fr: 'Les 6 soins',
      ar: 'كل الخدمات (6)',
    },
    sheet: {
      includedTitle: {
        en: 'Included in this consultation',
        fr: 'Inclus dans cette prise en charge',
        ar: 'ما يشمله هذا التخصص',
      },
      durationLabel: {
        en: 'Typical duration',
        fr: 'Durée indicative',
        ar: 'المدة التقريبية',
      },
      callToBook: {
        en: 'Call to Book Appointment',
        fr: 'Appeler pour Prendre RDV',
        ar: 'اتصل لحجز موعد',
      },
      closeLabel: {
        en: 'Close details',
        fr: 'Fermer les détails',
        ar: 'إغلاق التفاصيل',
      },
    },
    displayPrefs: {
      title: { en: 'Language & Display', fr: 'Langue & Affichage', ar: 'اللغة والمظهر' },
    },
  },
  footer: {
    rights: {
      en: 'Cabinet Vétérinaire Vetspace · Boulevard Ain Naadja, Gué de Constantine 16065, Algiers.',
      fr: 'Cabinet Vétérinaire Vetspace · Boulevard Ain Naadja, Gué de Constantine 16065, Alger.',
      ar: 'العيادة البيطرية Vetspace · شارع عين النعجة، جسر قسنطينة 16065، الجزائر العاصمة.',
    },
  },
} as const;

export function t(text: LocalizedText, lang: Language): string {
  return text[lang];
}
