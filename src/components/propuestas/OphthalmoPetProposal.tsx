'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck2,
  Cat,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Crosshair,
  Dog,
  Droplets,
  Eye,
  EyeOff,
  FileText,
  Gauge,
  Globe,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Microscope,
  Phone,
  ScanEye,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type SpeciesId = 'perro' | 'gato';
type SignId =
  | 'ojo_rojo'
  | 'lagrimeo'
  | 'opacidad'
  | 'ojo_cerrado'
  | 'golpe'
  | 'choca';
type OnsetId = 'hoy' | 'dos_cinco_dias' | 'mas_semana';
type UrgencyTier = 'alta' | 'media' | 'control';
type LensId = 'hendidura' | 'tonometria' | 'fluoresceina' | 'microcirugia';
type TimeSlot = 'Mañana' | 'Tarde';

interface NavLinkItem {
  href: string;
  label: string;
}

interface LensItem {
  id: LensId;
  code: string;
  label: string;
  shortLabel: string;
  headline: string;
  summary: string;
  accentHex: string;
  duration: string;
  species: string;
  anesthesia: string;
  examines: string;
  prepTips: readonly string[];
  icon: LucideIcon;
}

interface ServiceSummaryItem {
  number: string;
  title: string;
  detail: string;
  icon: LucideIcon;
}

interface SignOption {
  id: SignId;
  label: string;
  hint: string;
  icon: LucideIcon;
}

interface OnsetOption {
  id: OnsetId;
  label: string;
  shortLabel: string;
}

interface TierConfig {
  badge: string;
  windowLabel: string;
  headline: string;
  accentHex: string;
  badgeBgClass: string;
  borderClass: string;
  dotClass: string;
}

interface SpeciesCareProfile {
  id: SpeciesId;
  label: string;
  headline: string;
  summary: string;
  handlingTitle: string;
  handlingPoints: readonly string[];
  conditionsTitle: string;
  conditions: readonly { name: string; note: string }[];
  cadenceTitle: string;
  cadencePoints: readonly string[];
  quickSpecs: readonly { label: string; value: string }[];
  icon: LucideIcon;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface DiagnosticStep {
  number: string;
  title: string;
  description: string;
  meta: string;
}

const CONTACT = {
  brand: 'Ophthalmo Pet',
  specialty: 'Oftalmología Veterinaria Especializada',
  addressShort: 'Av. Juan de Aliaga 733',
  district: 'Magdalena del Mar',
  fullAddress: 'Av. Juan de Aliaga 733, Magdalena del Mar',
  phoneDisplay: '+51 998 708 811',
  phoneHref: 'tel:+51998708811',
  whatsappBase: 'https://wa.me/51998708811',
  emailPrimary: 'informes@ophthalmopetperu.com',
  emailAlt: 'citas@ophthalmopetperu.com',
  websiteDisplay: 'www.ophthalmopetperu.com',
  websiteHref: 'https://www.ophthalmopetperu.com',
  logoSrc: '/images/propuestas/real/ophthalmo-pet/logo.png',
  heroVideoSrc: '/videos/propuesta-ophthalmo.mp4',
  clinicImageSrc: '/images/propuestas/ophthalmo-pet.webp',
} as const;

const FONT_DISPLAY = {
  fontFamily: 'var(--font-jakarta), ui-sans-serif, system-ui, sans-serif',
};
const FONT_SERIF = {
  fontFamily: 'var(--font-newsreader), Georgia, serif',
};
const FONT_BODY = {
  fontFamily: 'var(--font-dm-sans), ui-sans-serif, system-ui, sans-serif',
};
const FONT_MONO = {
  fontFamily: 'var(--font-mono), ui-monospace, SFMono-Regular, monospace',
};

const EASE_OPTICAL: readonly [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

const DESKTOP_NAV_LINKS: readonly NavLinkItem[] = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#servicios', label: 'Servicios' },
  { href: '#nosotros', label: 'Nosotros' },
  { href: '#contacto', label: 'Contacto' },
];

const MOBILE_NAV_LINKS: readonly NavLinkItem[] = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#nosotros', label: 'Nosotros' },
  { href: '#servicios', label: 'Servicios' },
  { href: '#triaje', label: 'Triaje ocular' },
  { href: '#contacto', label: 'Contacto' },
];

const TICKER_ITEMS: readonly string[] = [
  'OFTALMOLOGÍA VETERINARIA ESPECIALIZADA',
  'LÁMPARA DE HENDIDURA',
  'CÓRNEA Y ÚLCERAS',
  'PRESIÓN INTRAOCULAR',
  'RETINA Y CATARATAS',
  'PERROS Y GATOS',
  'AV. JUAN DE ALIAGA 733 · MAGDALENA DEL MAR',
  '+51 998 708 811',
];

const DIAGNOSTIC_LENSES: readonly LensItem[] = [
  {
    id: 'hendidura',
    code: 'OPT-01',
    label: 'Lámpara de hendidura',
    shortLabel: 'Hendidura',
    headline: 'Biomicroscopía dirigida para detectar cambios invisibles a simple vista',
    summary:
      'Mediante un haz estrecho de luz y aumento óptico calibrado, observamos cada capa anterior del ojo en un ambiente de luz tenue y sin contacto invasivo.',
    accentHex: '#B7C72C',
    duration: '15–20 min aprox.',
    species: 'Perros y gatos',
    anesthesia: 'No requiere anestesia general',
    examines: 'Párpados, conjuntiva, córnea, cámara anterior y cristalino',
    prepTips: [
      'Evita aplicar gotas o pomadas antes de la cita para no alterar el aspecto real.',
      'En gatos, utiliza transportadora rígida cubierta con una manta ligera.',
      'Trae fotos previas con luz natural si el signo cambia a lo largo del día.',
    ],
    icon: Microscope,
  },
  {
    id: 'tonometria',
    code: 'OPT-02',
    label: 'Tonometría ocular',
    shortLabel: 'Tonometría',
    headline: 'Medición precisa de la presión intraocular para prevenir daño silencioso',
    summary:
      'Evaluamos la presión dentro del globo ocular con lecturas rápidas y suaves, fundamentales para vigilar glaucoma, inflamación interna y controles preventivos en pacientes sénior.',
    accentHex: '#68CCD1',
    duration: '5–10 min en consulta',
    species: 'Perros y gatos',
    anesthesia: 'Mínima molestia; gotas anestésicas tópicas solo si el caso lo pide',
    examines: 'Presión intraocular bilateral y simetría entre ambos ojos',
    prepTips: [
      'Mantén el collar relajado para evitar presión sobre el cuello durante la toma.',
      'Si tu mascota toma medicación ocular, anota el horario de la última aplicación.',
      'Llega unos minutos antes para que se tranquilice en el consultorio.',
    ],
    icon: Gauge,
  },
  {
    id: 'fluoresceina',
    code: 'OPT-03',
    label: 'Test de fluoresceína / córnea',
    shortLabel: 'Córnea',
    headline: 'Identificación inmediata de úlceras corneales, rasguños y erosiones',
    summary:
      'Una tinción estéril inocua se fija únicamente donde falta el epitelio protector de la córnea, permitiendo definir extensión, profundidad y un plan seguro de cicatrización.',
    accentHex: '#C55292',
    duration: '10 min dentro del examen',
    species: 'Perros y gatos',
    anesthesia: 'No requiere sedación ni anestesia',
    examines: 'Integridad corneal, erosiones superficiales, úlceras y drenaje lagrimal',
    prepTips: [
      'No frotes ni limpies en exceso el globo ocular antes de llegar.',
      'Si el ojo está muy cerrado o dolorido, usa collar isabelino rígido en el traslado.',
      'Lleva todos los frascos de colirios aplicados recientemente, incluso días atrás.',
    ],
    icon: Droplets,
  },
  {
    id: 'microcirugia',
    code: 'OPT-04',
    label: 'Microcirugía y control',
    shortLabel: 'Control',
    headline: 'Planificación diagnóstica y seguimiento cercano en retina, cataratas y córnea',
    summary:
      'Cuando el ojo requiere evaluación de fondo de ojo, control evolutivo de cataratas o seguimiento post-tratamiento, estructuramos revisiones periódicas claras y medibles.',
    accentHex: '#B7C72C',
    duration: '20–30 min según evaluación',
    species: 'Perros y gatos',
    anesthesia: 'Según evaluación médica específica del paciente',
    examines: 'Cristalino, retina, evolución de tratamientos y cicatrización corneal',
    prepTips: [
      'Reúne informes, análisis previos o recetas veterinarias anteriores.',
      'Anota si notas cambios al caminar en penumbra, escaleras o espacios nuevos.',
      'Coordina con anticipación si necesitas recomendaciones específicas de transporte.',
    ],
    icon: Crosshair,
  },
];

const CORE_SERVICES: readonly ServiceSummaryItem[] = [
  {
    number: '01',
    title: 'Oftalmología veterinaria especializada',
    detail: 'Atención dedicada exclusivamente a la salud visual de perros y gatos.',
    icon: Stethoscope,
  },
  {
    number: '02',
    title: 'Evaluación con lámpara de hendidura',
    detail: 'Biomicroscopía detallada para distinguir alteraciones superficiales e internas.',
    icon: ScanEye,
  },
  {
    number: '03',
    title: 'Diagnóstico y tratamiento ocular',
    detail: 'Córnea, úlceras, presión intraocular, retina y cataratas con criterio médico.',
    icon: Eye,
  },
  {
    number: '04',
    title: 'Control y seguimiento',
    detail: 'Acompañamiento planificado para perros y gatos en cada etapa de recuperación.',
    icon: CalendarCheck2,
  },
];

const SPECIES_OPTIONS: readonly {
  id: SpeciesId;
  label: string;
  article: string;
  transportDo: string;
  icon: LucideIcon;
}[] = [
  {
    id: 'perro',
    label: 'Perro',
    article: 'mi perro',
    transportDo:
      'Si intenta frotarse el ojo con las patas o contra muebles, protégelo con un collar isabelino rígido durante el traslado.',
    icon: Dog,
  },
  {
    id: 'gato',
    label: 'Gato',
    article: 'mi gato',
    transportDo:
      'Trasládalo en transportadora rígida cubierta con una manta ligera para bajar el estrés y evitar la luz directa.',
    icon: Cat,
  },
];

const SIGN_OPTIONS: readonly SignOption[] = [
  {
    id: 'ojo_rojo',
    label: 'Ojo rojo / inflamación',
    hint: 'Vasos marcados, párpado hinchado o sensibilidad a la luz',
    icon: AlertTriangle,
  },
  {
    id: 'lagrimeo',
    label: 'Lagrimeo o secreción espesa',
    hint: 'Legañas amarillentas/verdosas o humedad persistente',
    icon: Droplets,
  },
  {
    id: 'opacidad',
    label: 'Opacidad azulada o nube',
    hint: 'Velo azulado, blanco o pérdida de transparencia',
    icon: EyeOff,
  },
  {
    id: 'ojo_cerrado',
    label: 'Ojo cerrado / parpadeo fuerte',
    hint: 'Mantiene el párpado entrecerrado o evita abrirlo',
    icon: ShieldAlert,
  },
  {
    id: 'golpe',
    label: 'Golpe o rasguño',
    hint: 'Traumatismo, juego brusco, cuerpo extraño o arañazo',
    icon: ShieldAlert,
  },
  {
    id: 'choca',
    label: 'Choca con objetos',
    hint: 'Desorientación, inseguridad en escaleras o poca luz',
    icon: Crosshair,
  },
];

const ONSET_OPTIONS: readonly OnsetOption[] = [
  { id: 'hoy', label: 'Hoy mismo', shortLabel: 'Hoy mismo' },
  { id: 'dos_cinco_dias', label: '2–5 días', shortLabel: '2–5 días' },
  {
    id: 'mas_semana',
    label: 'Más de una semana',
    shortLabel: 'Más de una semana',
  },
];

const TIER_CONFIG: Record<UrgencyTier, TierConfig> = {
  alta: {
    badge: 'PRIORIDAD ALTA · Mismo día',
    windowLabel: 'Mismo día',
    headline: 'Conviene coordinar una revisión ocular prioritaria hoy mismo',
    accentHex: '#C55292',
    badgeBgClass: 'bg-[#C55292] text-[#FFFFFF]',
    borderClass: 'border-[#C55292]',
    dotClass: 'bg-[#C55292]',
  },
  media: {
    badge: 'PRIORIDAD MEDIA · 24–48 h',
    windowLabel: '24–48 h',
    headline: 'Recomendamos agendar evaluación con lámpara de hendidura en 24–48 h',
    accentHex: '#B7C72C',
    badgeBgClass: 'bg-[#B7C72C] text-[#141416]',
    borderClass: 'border-[#B7C72C]',
    dotClass: 'bg-[#B7C72C]',
  },
  control: {
    badge: 'CONTROL PROGRAMADO',
    windowLabel: 'Programado',
    headline: 'Ideal para una consulta especializada planificada y seguimiento',
    accentHex: '#68CCD1',
    badgeBgClass: 'bg-[#68CCD1] text-[#141416]',
    borderClass: 'border-[#68CCD1]',
    dotClass: 'bg-[#68CCD1]',
  },
};

const SPECIES_CODE_OFFSET: Record<SpeciesId, number> = {
  perro: 10,
  gato: 40,
};
const SIGN_CODE_OFFSET: Record<SignId, number> = {
  ojo_rojo: 1,
  lagrimeo: 5,
  opacidad: 9,
  ojo_cerrado: 13,
  golpe: 17,
  choca: 21,
};
const ONSET_CODE_OFFSET: Record<OnsetId, number> = {
  hoy: 1,
  dos_cinco_dias: 2,
  mas_semana: 3,
};

function getTriageEvaluation(
  species: SpeciesId,
  sign: SignId,
  onset: OnsetId,
): {
  tier: UrgencyTier;
  code: string;
  explanation: string;
  doBefore: readonly string[];
  avoidList: readonly string[];
} {
  const speciesObj =
    SPECIES_OPTIONS.find((item) => item.id === species) ?? SPECIES_OPTIONS[0];
  const codeNum =
    700 +
    SPECIES_CODE_OFFSET[species] +
    SIGN_CODE_OFFSET[sign] +
    ONSET_CODE_OFFSET[onset];
  const code = `OPH-MM-${codeNum}`;

  let tier: UrgencyTier = 'media';
  let explanation = '';

  if (sign === 'golpe' || sign === 'ojo_cerrado' || sign === 'choca') {
    tier = 'alta';
    if (sign === 'golpe') {
      explanation =
        'Un golpe o rasguño ocular puede comprometer la córnea o generar inflamación interna en pocas horas. Revisarlo el mismo día protege la visión.';
    } else if (sign === 'ojo_cerrado') {
      explanation =
        'Mantener el ojo cerrado o parpadear con fuerza suele indicar dolor corneal agudo o lesión superficial que requiere valoración oportuna.';
    } else {
      explanation =
        'Chocar con objetos o desorientarse sugiere una pérdida visual o molestia severa que conviene revisar cuanto antes para descartar causas agudas de retina o presión ocular.';
    }
  } else if (sign === 'opacidad') {
    if (onset === 'hoy') {
      tier = 'alta';
      explanation =
        'Una opacidad azulada o nube que aparece de manera súbita requiere revisión prioritaria para descartar edema corneal, úlcera o aumento agudo de presión intraocular.';
    } else if (onset === 'dos_cinco_dias') {
      tier = 'media';
      explanation =
        'Una pérdida de transparencia reciente debe revisarse con lámpara de hendidura en las próximas 24–48 h para determinar si involucra la córnea o el cristalino.';
    } else {
      tier = 'control';
      explanation =
        'Una opacidad progresiva de más de una semana permite una consulta oftalmológica planificada para evaluar cristalino, retina y presión intraocular con calma.';
    }
  } else if (sign === 'ojo_rojo') {
    if (onset === 'hoy') {
      tier = 'alta';
      explanation =
        'Un ojo rojo o inflamado de aparición brusca merece evaluación prioritaria para diferenciar irritación superficial, úlcera corneal o inflamación intraocular.';
    } else if (onset === 'dos_cinco_dias') {
      tier = 'media';
      explanation =
        'Cuando el enrojecimiento persiste varios días, conviene realizar un examen especializado en 24–48 h antes de aplicar cualquier colirio.';
    } else {
      tier = 'media';
      explanation =
        'Un enrojecimiento prolongado necesita diagnóstico preciso para tratar la causa de fondo y prevenir daño crónico en la superficie ocular.';
    }
  } else {
    // lagrimeo
    if (onset === 'mas_semana') {
      tier = 'control';
      explanation =
        'El lagrimeo o secreción persistente suele vincularse a irritación crónica, alteración de la película lagrimal o posición palpebral. Una cita programada permite evaluarlo a fondo.';
    } else {
      tier = 'media';
      explanation =
        'Una secreción espesa o lagrimeo reciente conviene evaluarlo en 24–48 h para descartar úlcera corneal, conjuntivitis infecciosa u obstrucción lagrimal.';
    }
  }

  const doBefore: string[] = [
    speciesObj.transportDo,
    'Lleva los envases o fotos de cualquier gota o medicamento usado recientemente.',
    'Toma una foto con luz natural (sin flash) si notas que el signo varía durante el día.',
  ];

  if (tier === 'alta') {
    doBefore.unshift(
      'Mantén a tu mascota en una habitación tranquila y con iluminación tenue mientras coordinas la atención.',
    );
  } else if (sign === 'lagrimeo') {
    doBefore.push(
      'Si limpias el exterior del párpado, usa solo gasa estéril con suero fisiológico sin tocar el ojo.',
    );
  }

  const avoidList: string[] = [
    'Evita aplicar colirios humanos, gotas guardadas o remedios caseros sin evaluación.',
    'No permitas que se frote o rasque el rostro contra alfombras, manos o muebles.',
  ];

  if (sign === 'golpe' || sign === 'ojo_cerrado') {
    avoidList.push(
      'No fuerces la apertura de los párpados ni intentes retirar cuerpos extraños por tu cuenta.',
    );
  } else if (sign === 'opacidad' || sign === 'choca') {
    avoidList.push(
      'Evita alumbrar el ojo repetidamente con linterna o el flash del celular.',
    );
  } else {
    avoidList.push(
      'Evita baños de rostro, perfumes o aerosoles cerca de la cabeza hasta la revisión.',
    );
  }

  return { tier, code, explanation, doBefore, avoidList };
}

const SPECIES_PROFILES: Record<SpeciesId, SpeciesCareProfile> = {
  perro: {
    id: 'perro',
    label: 'Perros',
    headline: 'Evaluación activa para ojos expuestos al juego, paseo y edad',
    summary:
      'Adaptamos el examen según la conformación facial, el tamaño del hocico y el nivel de energía del paciente, cuidando que la lámpara de hendidura y la tonometría resulten cómodas.',
    handlingTitle: 'Manejo de bajo estrés',
    handlingPoints: [
      'Aproximación frontal pausada con iluminación graduable para no sobresaltar al paciente.',
      'Revisión con apoyo firme pero suave sobre mesa antideslizante; sin sujeciones bruscas.',
      'Pausas breves y refuerzo tranquilo durante la tonometría y tinción corneal.',
    ],
    conditionsTitle: 'Afecciones frecuentes por raza o edad',
    conditions: [
      {
        name: 'Úlceras y resequedad corneal',
        note: 'Frecuentes en razas braquicefálicas o tras paseos en zonas con viento y polvo.',
      },
      {
        name: 'Cataratas y cambios del cristalino',
        note: 'Pérdida gradual de transparencia observable en perros adultos y sénior.',
      },
      {
        name: 'Alteración de presión intraocular',
        note: 'El control periódico ayuda a vigilar glaucoma y proteger el nervio óptico.',
      },
    ],
    cadenceTitle: 'Cadencia de seguimiento',
    cadencePoints: [
      'Control preventivo anual desde adulto joven, especialmente en razas predispuestas.',
      'Revisión semestral sugerida en perros mayores de 7 años o con antecedente ocular.',
      'Reevaluación puntual tras úlceras o ajustes de colirio según evolución clínica.',
    ],
    quickSpecs: [
      { label: 'Traslado', value: 'Collar isabelino rígido si se frota' },
      { label: 'Ambiente', value: 'Iluminación tenue y calma' },
      { label: 'Alerta sutil', value: 'Entrecerrar ojo tras el paseo' },
    ],
    icon: Dog,
  },
  gato: {
    id: 'gato',
    label: 'Gatos',
    headline: 'Silencio, luz tenue y ritmo felino en cada etapa del examen',
    summary:
      'En felinos, las molestias oculares suelen ser discretas. Reducimos estímulos sonoros y lumínicos para explorar la córnea, el iris y la retina respetando su espacio.',
    handlingTitle: 'Manejo de bajo estrés',
    handlingPoints: [
      'Permiso para salir voluntariamente de la transportadora o permanecer sobre una manta tibia.',
      'Consultorio silencioso, luz indirecta y contacto gradual antes de acercar el haz óptico.',
      'Exploración ágil por tramos cortos para evitar estrés innecesario y lecturas alteradas.',
    ],
    conditionsTitle: 'Afecciones frecuentes en felinos',
    conditions: [
      {
        name: 'Irritación y conjuntivitis recurrente',
        note: 'Asociadas con frecuencia a cuadros respiratorios o sensibilidad corneal felina.',
      },
      {
        name: 'Lesiones corneales y secuestros',
        note: 'Pueden iniciar como un ligero parpadeo o cambio sutil de color en la superficie.',
      },
      {
        name: 'Inflamación interna y retina',
        note: 'El seguimiento oftalmológico es clave en gatos adultos y sénior.',
      },
    ],
    cadenceTitle: 'Cadencia de seguimiento',
    cadencePoints: [
      'Evaluación inicial si aparecen lagrimeo repetido, estornudos o cambios en el iris.',
      'Control preventivo semestral o anual recomendado en gatos sénior.',
      'Seguimiento cercano cuando existe lesión corneal o tratamiento con colirios.',
    ],
    quickSpecs: [
      { label: 'Traslado', value: 'Transportadora rígida cubierta' },
      { label: 'Ambiente', value: 'Silencio y manta propia' },
      { label: 'Alerta sutil', value: 'Buscar rincones oscuros o parpadear' },
    ],
    icon: Cat,
  },
};

const DIAGNOSTIC_STEPS: readonly DiagnosticStep[] = [
  {
    number: '01',
    title: 'Evaluación',
    description:
      'Escuchamos cuándo comenzó el signo, revisamos antecedentes y examinamos ambos ojos con lámpara de hendidura en un entorno tranquilo.',
    meta: 'Historia clínica + biomicroscopía',
  },
  {
    number: '02',
    title: 'Diagnóstico en consulta',
    description:
      'Te explicamos con lenguaje claro qué encontramos en la córnea, presión intraocular o estructuras internas, y cuál es el tratamiento indicado.',
    meta: 'Explicación clara antes de medicar',
  },
  {
    number: '03',
    title: 'Seguimiento visual',
    description:
      'Coordinamos controles oportunos para confirmar la respuesta al tratamiento, ajustar gotas si es necesario y cuidar la salud visual a largo plazo.',
    meta: 'Evolución guiada para perros y gatos',
  },
];

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'gotas',
    question: '¿Puedo aplicar gotas humanas o de una consulta anterior antes de ir?',
    answer:
      'No es recomendable. Algunos colirios contienen corticoides u otros componentes que pueden agravar rápidamente una úlcera corneal o enmascarar los signos. Si tienes dudas, contáctanos por WhatsApp al +51 998 708 811 antes de aplicar cualquier producto.',
  },
  {
    id: 'lampara',
    question: '¿Qué permite ver la evaluación con lámpara de hendidura?',
    answer:
      'Es un microscopio óptico con un haz de luz calibrado que permite examinar párpados, conjuntiva, córnea, iris y cristalino con gran aumento y sin provocar dolor. Así se distinguen lesiones sutiles que no se aprecian a simple vista.',
  },
  {
    id: 'sedacion',
    question: '¿Mi perro o gato necesita ayuno o sedación para revisar sus ojos?',
    answer:
      'En la gran mayoría de las evaluaciones oftalmológicas de rutina no se requiere sedación ni anestesia general. Trabajamos con manejo pausado y luz tenue para reducir el estrés; si un caso puntual requiriera preparación especial, te lo indicamos al coordinar la cita.',
  },
  {
    id: 'traslado',
    question: '¿Cómo debo trasladar a mi mascota si tiene el ojo cerrado o un golpe?',
    answer:
      'Evita que se rasque o golpee la zona: usa collar isabelino rígido en perros o una transportadora rígida cubierta con manta ligera en gatos. Mantén luz tenue y no intentes abrir el párpado por la fuerza.',
  },
  {
    id: 'diferencia',
    question: '¿Cuál es la diferencia entre una consulta general y la oftalmología especializada?',
    answer:
      'La oftalmología veterinaria se enfoca exclusivamente en el sistema visual con instrumental dedicado —como lámpara de hendidura, tinción corneal y tonometría— para diagnosticar con precisión afecciones de córnea, presión intraocular, retina y cataratas.',
  },
];

/* -------------------------------------------------------------------------- */
/* 60fps HTML5 Canvas Slit-Lamp Iris Reticle                                  */
/* -------------------------------------------------------------------------- */
function SlitLampReticleCanvas({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const pointerCurrent = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let startTime = performance.now();

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      // Smooth damped pointer parallax
      pointerCurrent.current.x +=
        (pointerTarget.current.x - pointerCurrent.current.x) * 0.06;
      pointerCurrent.current.y +=
        (pointerTarget.current.y - pointerCurrent.current.y) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const isDesktop = width >= 1024;
      const baseCx = isDesktop ? width * 0.72 : width * 0.5;
      const baseCy = isDesktop ? height * 0.48 : height * 0.44;
      const cx = baseCx + pointerCurrent.current.x * (isDesktop ? 22 : 10);
      const cy = baseCy + pointerCurrent.current.y * (isDesktop ? 16 : 8);
      const baseRadius = isDesktop
        ? Math.min(width * 0.25, height * 0.37, 290)
        : Math.min(width * 0.42, height * 0.3, 185);

      const slowRot = reducedMotion ? 0.35 : elapsed * 0.14;
      const fastRot = reducedMotion ? -0.8 : -elapsed * 0.28;

      ctx.save();
      ctx.translate(cx, cy);

      // Subtle outer calibrated ring
      ctx.strokeStyle = 'rgba(244, 244, 242, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Inner aperture rings
      ctx.strokeStyle = 'rgba(244, 244, 242, 0.1)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = 'rgba(104, 204, 209, 0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius * 0.54, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(183, 199, 44, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius * 0.26, 0, Math.PI * 2);
      ctx.stroke();

      // Precision degree ticks around bezel
      const tickCount = 72;
      for (let i = 0; i < tickCount; i += 1) {
        const angle = (i / tickCount) * Math.PI * 2 + slowRot * 0.18;
        const isMajor = i % 6 === 0;
        const isCardinal = i % 18 === 0;
        const rInner = isCardinal
          ? baseRadius - 14
          : isMajor
            ? baseRadius - 9
            : baseRadius - 5;
        ctx.strokeStyle = isCardinal
          ? 'rgba(183, 199, 44, 0.72)'
          : isMajor
            ? 'rgba(244, 244, 242, 0.36)'
            : 'rgba(244, 244, 242, 0.14)';
        ctx.lineWidth = isCardinal ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * rInner, Math.sin(angle) * rInner);
        ctx.lineTo(Math.cos(angle) * baseRadius, Math.sin(angle) * baseRadius);
        ctx.stroke();
      }

      // Rotating lime scanning arc (outer)
      ctx.save();
      ctx.rotate(slowRot);
      ctx.strokeStyle = '#B7C72C';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius * 0.9, -0.42, 0.58);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius * 0.9, Math.PI - 0.28, Math.PI + 0.28);
      ctx.stroke();
      ctx.restore();

      // Counter-rotating iris cyan scanning arc (mid)
      ctx.save();
      ctx.rotate(fastRot);
      ctx.strokeStyle = '#68CCD1';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius * 0.68, -1.1, 0.18);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(197, 82, 146, 0.82)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius * 0.68, 2.05, 2.52);
      ctx.stroke();
      ctx.restore();

      // Crisp slit-lamp angled meridian line
      const slitAngle = reducedMotion ? -0.42 : -0.42 + Math.sin(elapsed * 0.38) * 0.14;
      ctx.save();
      ctx.rotate(slitAngle);
      ctx.strokeStyle = 'rgba(183, 199, 44, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-baseRadius * 1.12, 0);
      ctx.lineTo(-baseRadius * 0.14, 0);
      ctx.moveTo(baseRadius * 0.14, 0);
      ctx.lineTo(baseRadius * 1.12, 0);
      ctx.stroke();
      // Narrow crisp optical slit wedge
      ctx.strokeStyle = 'rgba(104, 204, 209, 0.52)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-baseRadius * 0.08, -baseRadius * 0.24);
      ctx.lineTo(-baseRadius * 0.08, baseRadius * 0.24);
      ctx.stroke();
      ctx.restore();

      // Orthogonal vernier crosshair with open iris center
      const gap = baseRadius * 0.1;
      const reach = baseRadius * 1.08;
      ctx.strokeStyle = 'rgba(244, 244, 242, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-reach, 0);
      ctx.lineTo(-gap, 0);
      ctx.moveTo(gap, 0);
      ctx.lineTo(reach, 0);
      ctx.moveTo(0, -reach);
      ctx.lineTo(0, -gap);
      ctx.moveTo(0, gap);
      ctx.lineTo(0, reach);
      ctx.stroke();

      // Center optical dot
      ctx.fillStyle = '#B7C72C';
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Crisp cardinal axis labels (desktop & tablet)
      if (baseRadius > 140) {
        ctx.font = '500 10px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = 'rgba(244, 244, 242, 0.48)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('090°', 0, -baseRadius - 16);
        ctx.fillText('270°', 0, baseRadius + 16);
        ctx.textAlign = 'left';
        ctx.fillText('000°', baseRadius + 12, 0);
        ctx.textAlign = 'right';
        ctx.fillText('180°', -baseRadius - 12, 0);
        ctx.fillStyle = 'rgba(104, 204, 209, 0.72)';
        ctx.textAlign = 'left';
        ctx.fillText('SL-12.0', baseRadius * 0.56, -baseRadius * 0.56);
      }

      ctx.restore();
    };

    const loop = (now: number) => {
      drawFrame(now);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      pointerTarget.current.x = Math.max(-1, Math.min(1, nx));
      pointerTarget.current.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerTarget.current.x = 0;
      pointerTarget.current.y = 0;
    };

    resize();
    startTime = performance.now();
    drawFrame(startTime);
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    }

    const observer = new ResizeObserver(() => {
      resize();
      if (reducedMotion) {
        drawFrame(performance.now());
      }
    });
    observer.observe(container);
    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      observer.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Precision Optical Schematic SVG (per diagnostic lens)                      */
/* -------------------------------------------------------------------------- */
function LensOpticalSchematic({ lens }: { lens: LensItem }) {
  return (
    <div className="relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden border border-white/12 bg-[#141416] p-5 sm:p-6">
      {/* Top calibration bar */}
      <div className="flex items-center justify-between gap-2 text-[0.65rem] uppercase tracking-[0.18em] text-[#F4F4F2]/65" style={FONT_MONO}>
        <span className="flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: lens.accentHex }}
          />
          {lens.code} · ÓPTICA
        </span>
        <span>{lens.shortLabel}</span>
      </div>

      {/* Crisp geometric optical diagram */}
      <div className="my-auto flex items-center justify-center py-4">
        <svg
          viewBox="0 0 320 180"
          className="h-auto w-full max-w-[300px]"
          role="img"
          aria-label={`Diagrama óptico esquemático de ${lens.label}`}
        >
          {/* Baseline grid hairlines */}
          <line x1="12" y1="90" x2="308" y2="90" stroke="rgba(244,244,242,0.16)" strokeDasharray="3 5" />
          <line x1="160" y1="16" x2="160" y2="164" stroke="rgba(244,244,242,0.14)" strokeDasharray="3 5" />

          {lens.id === 'hendidura' && (
            <>
              <circle cx="160" cy="90" r="62" fill="none" stroke="rgba(244,244,242,0.28)" strokeWidth="1" />
              <circle cx="160" cy="90" r="40" fill="none" stroke="#68CCD1" strokeWidth="1.2" strokeDasharray="6 4" />
              <circle cx="160" cy="90" r="18" fill="none" stroke="#B7C72C" strokeWidth="1.8" />
              <line x1="58" y1="30" x2="262" y2="150" stroke="#B7C72C" strokeWidth="1.6" />
              <line x1="66" y1="24" x2="270" y2="144" stroke="rgba(183,199,44,0.4)" strokeWidth="1" />
              <rect x="155" y="42" width="10" height="96" fill="none" stroke="#F4F4F2" strokeOpacity="0.6" strokeWidth="1" />
              <circle cx="160" cy="90" r="3" fill="#B7C72C" />
            </>
          )}

          {lens.id === 'tonometria' && (
            <>
              <path d="M 60 120 Q 160 22 260 120" fill="none" stroke="rgba(244,244,242,0.4)" strokeWidth="1.4" />
              <path d="M 92 124 Q 160 58 228 124" fill="none" stroke="#68CCD1" strokeWidth="1.6" />
              <line x1="160" y1="20" x2="160" y2="70" stroke="#B7C72C" strokeWidth="2.2" />
              <rect x="142" y="16" width="36" height="10" fill="#1F1F1F" stroke="#B7C72C" strokeWidth="1.2" />
              <circle cx="160" cy="70" r="10" fill="none" stroke="#68CCD1" strokeWidth="1.5" />
              <line x1="118" y1="146" x2="202" y2="146" stroke="#68CCD1" strokeWidth="1.2" />
              <rect x="118" y="140" width="48" height="6" fill="#68CCD1" />
              <rect x="166" y="140" width="16" height="6" fill="#B7C72C" />
            </>
          )}

          {lens.id === 'fluoresceina' && (
            <>
              <path d="M 48 90 Q 160 18 272 90 Q 160 162 48 90 Z" fill="none" stroke="rgba(244,244,242,0.42)" strokeWidth="1.3" />
              <circle cx="160" cy="90" r="46" fill="none" stroke="#68CCD1" strokeWidth="1.2" />
              <circle cx="160" cy="90" r="24" fill="none" stroke="rgba(244,244,242,0.3)" strokeWidth="1" strokeDasharray="4 4" />
              <ellipse cx="182" cy="82" rx="16" ry="11" fill="none" stroke="#C55292" strokeWidth="2" />
              <circle cx="182" cy="82" r="4" fill="#B7C72C" />
              <line x1="182" y1="82" x2="246" y2="42" stroke="#C55292" strokeWidth="1" />
              <circle cx="246" cy="42" r="2.5" fill="#C55292" />
            </>
          )}

          {lens.id === 'microcirugia' && (
            <>
              <circle cx="160" cy="90" r="64" fill="none" stroke="rgba(244,244,242,0.22)" strokeWidth="1" />
              <path d="M 110 90 A 50 50 0 0 1 210 90" fill="none" stroke="#B7C72C" strokeWidth="1.8" />
              <path d="M 122 90 A 38 38 0 0 0 198 90" fill="none" stroke="#68CCD1" strokeWidth="1.4" />
              <line x1="40" y1="76" x2="152" y2="90" stroke="rgba(183,199,44,0.6)" strokeWidth="1" />
              <line x1="40" y1="104" x2="152" y2="90" stroke="rgba(183,199,44,0.6)" strokeWidth="1" />
              <line x1="168" y1="90" x2="280" y2="62" stroke="#68CCD1" strokeWidth="1" strokeDasharray="4 3" />
              <line x1="168" y1="90" x2="280" y2="118" stroke="#68CCD1" strokeWidth="1" strokeDasharray="4 3" />
              <circle cx="160" cy="90" r="14" fill="none" stroke="#F4F4F2" strokeWidth="1.2" />
              <circle cx="160" cy="90" r="3" fill="#B7C72C" />
            </>
          )}
        </svg>
      </div>

      {/* Bottom readout strip */}
      <div className="flex items-center justify-between gap-2 border-t border-white/12 pt-3 text-[0.65rem] uppercase tracking-[0.16em] text-[#F4F4F2]/60" style={FONT_MONO}>
        <span>Calibración clínica</span>
        <span style={{ color: lens.accentHex }}>{lens.duration}</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Stylized Vector Map Block (Magdalena del Mar)                              */
/* -------------------------------------------------------------------------- */
function MagdalenaVectorMap() {
  return (
    <div className="relative overflow-hidden border border-[#DCDCD6] bg-[#141416]">
      <div className="flex items-center justify-between border-b border-white/12 px-5 py-3 text-[0.65rem] uppercase tracking-[0.18em] text-[#F4F4F2]/75" style={FONT_MONO}>
        <span className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 text-[#B7C72C]" aria-hidden="true" />
          Mapa esquemático · Magdalena del Mar
        </span>
        <span className="text-[#68CCD1]">Lima, Perú</span>
      </div>

      <div className="relative aspect-[16/10] w-full">
        <svg
          viewBox="0 0 600 375"
          className="h-full w-full"
          role="img"
          aria-label="Plano esquemático referencial de Av. Juan de Aliaga 733 en Magdalena del Mar"
        >
          {/* Base architectural block grid */}
          <rect width="600" height="375" fill="#18181B" />

          {/* Subtle city blocks */}
          <g fill="#222226" stroke="#2F2F34" strokeWidth="1">
            <rect x="24" y="28" width="96" height="62" />
            <rect x="142" y="28" width="112" height="62" />
            <rect x="278" y="28" width="118" height="62" />
            <rect x="418" y="28" width="156" height="62" />

            <rect x="24" y="114" width="96" height="72" />
            <rect x="142" y="114" width="112" height="72" />
            <rect x="278" y="114" width="118" height="72" />
            <rect x="418" y="114" width="156" height="72" />

            <rect x="24" y="210" width="96" height="64" />
            <rect x="142" y="210" width="112" height="64" />
            <rect x="278" y="210" width="118" height="64" />
            <rect x="418" y="210" width="156" height="64" />

            <rect x="24" y="298" width="96" height="52" />
            <rect x="142" y="298" width="112" height="52" />
            <rect x="278" y="298" width="118" height="52" />
            <rect x="418" y="298" width="156" height="52" />
          </g>

          {/* Secondary roads */}
          <g stroke="#3A3A40" strokeWidth="10" fill="none">
            <line x1="0" y1="102" x2="600" y2="102" />
            <line x1="0" y1="286" x2="600" y2="286" />
            <line x1="131" y1="0" x2="131" y2="375" />
            <line x1="407" y1="0" x2="407" y2="375" />
          </g>

          {/* Primary avenue: Av. Juan de Aliaga */}
          <line x1="266" y1="0" x2="266" y2="375" stroke="#B7C72C" strokeWidth="14" strokeOpacity="0.24" />
          <line x1="266" y1="0" x2="266" y2="375" stroke="#B7C72C" strokeWidth="2.5" strokeDasharray="8 6" />

          {/* Cross arterial */}
          <line x1="0" y1="198" x2="600" y2="198" stroke="#68CCD1" strokeWidth="12" strokeOpacity="0.16" />
          <line x1="0" y1="198" x2="600" y2="198" stroke="#68CCD1" strokeWidth="1.5" />

          {/* Optical target rings at pin */}
          <circle cx="266" cy="176" r="46" fill="none" stroke="rgba(183,199,44,0.28)" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx="266" cy="176" r="24" fill="none" stroke="#C55292" strokeWidth="1.5" />
          <circle cx="266" cy="176" r="8" fill="#B7C72C" stroke="#141416" strokeWidth="2.5" />

          {/* Street labels */}
          <g fill="rgba(244,244,242,0.72)" fontFamily="JetBrains Mono, ui-monospace, monospace" fontSize="10" letterSpacing="1.2">
            <text x="18" y="191">AV. JAVIER PRADO OESTE (REF.)</text>
            <text x="278" y="346" fill="#B7C72C">AV. JUAN DE ALIAGA</text>
            <text x="424" y="294">MAGDALENA DEL MAR</text>
          </g>

          {/* Clean floating callout plaque */}
          <rect x="296" y="132" width="218" height="58" fill="#141416" stroke="#B7C72C" strokeWidth="1.4" />
          <text x="310" y="155" fill="#B7C72C" fontFamily="JetBrains Mono, ui-monospace, monospace" fontSize="10" fontWeight="600" letterSpacing="1.4">
            OPHTHALMO PET
          </text>
          <text x="310" y="175" fill="#FFFFFF" fontFamily="DM Sans, sans-serif" fontSize="12.5" fontWeight="500">
            Av. Juan de Aliaga 733
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/12 px-5 py-3 text-[0.75rem] text-[#F4F4F2]/75">
        <span>Referencia ilustrativa · Verifica la ruta exacta en tu app de mapas.</span>
        <span className="font-medium text-[#B7C72C]" style={FONT_MONO}>
          Magdalena del Mar
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Component Export                                                      */
/* -------------------------------------------------------------------------- */
export function OphthalmoPetProposal() {
  const heroRef = useRef<HTMLElement | null>(null);
  const bookingFormRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tickerPaused, setTickerPaused] = useState(false);
  const [activeLensId, setActiveLensId] = useState<LensId>('hendidura');

  // Triage state
  const [species, setSpecies] = useState<SpeciesId>('perro');
  const [sign, setSign] = useState<SignId>('ojo_rojo');
  const [onset, setOnset] = useState<OnsetId>('hoy');
  const [petName, setPetName] = useState('');

  // Inline pre-filled booking form inside Triage band
  const [bookingOpen, setBookingOpen] = useState(false);
  const [ownerName, setOwnerName] = useState('');
  const [ownerContact, setOwnerContact] = useState('');
  const [preferredSlot, setPreferredSlot] = useState<TimeSlot>('Mañana');
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  // Comparison switcher state
  const [compareSpecies, setCompareSpecies] = useState<SpeciesId>('perro');

  // FAQ accordion state
  const [openFaqId, setOpenFaqId] = useState<string>('gotas');

  // Clipboard copy feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeLens =
    DIAGNOSTIC_LENSES.find((item) => item.id === activeLensId) ??
    DIAGNOSTIC_LENSES[0];
  const compareProfile = SPECIES_PROFILES[compareSpecies];
  const speciesOption =
    SPECIES_OPTIONS.find((item) => item.id === species) ?? SPECIES_OPTIONS[0];
  const signOption =
    SIGN_OPTIONS.find((item) => item.id === sign) ?? SIGN_OPTIONS[0];
  const onsetOption =
    ONSET_OPTIONS.find((item) => item.id === onset) ?? ONSET_OPTIONS[0];

  const triage = useMemo(
    () => getTriageEvaluation(species, sign, onset),
    [species, sign, onset],
  );
  const tierConfig = TIER_CONFIG[triage.tier];

  const prefilledSummary = useMemo(() => {
    const cleanPet = petName.trim();
    const cleanOwner = ownerName.trim();
    const cleanContact = ownerContact.trim();
    const patientLine = cleanPet
      ? `${speciesOption.article} (${cleanPet})`
      : speciesOption.article;

    const lines = [
      `Hola, equipo de ${CONTACT.brand} (Magdalena del Mar).`,
      `Quisiera solicitar una evaluación ocular para ${patientLine}.`,
      `Signo principal: ${signOption.label}.`,
      `Duración: ${onsetOption.label}.`,
      `Orientación inicial: ${tierConfig.badge}.`,
      `Código de referencia: ${triage.code}.`,
    ];

    if (cleanOwner) {
      lines.push(`Responsable: ${cleanOwner}.`);
    }
    if (cleanContact) {
      lines.push(`Contacto: ${cleanContact}.`);
    }
    if (bookingOpen) {
      lines.push(`Horario preferido: ${preferredSlot}.`);
    }
    lines.push('Gracias por confirmarme disponibilidad de cita.');
    return lines.join('\n');
  }, [
    petName,
    ownerName,
    ownerContact,
    speciesOption.article,
    signOption.label,
    onsetOption.label,
    tierConfig.badge,
    triage.code,
    bookingOpen,
    preferredSlot,
  ]);

  const whatsappHref = useMemo(
    () => `${CONTACT.whatsappBase}?text=${encodeURIComponent(prefilledSummary)}`,
    [prefilledSummary],
  );

  const mailtoTriageHref = useMemo(() => {
    const subject = encodeURIComponent(
      `Solicitud de evaluación ocular · ${triage.code} (${speciesOption.label})`,
    );
    const body = encodeURIComponent(prefilledSummary);
    return `mailto:${CONTACT.emailPrimary}?subject=${subject}&body=${body}`;
  }, [triage.code, speciesOption.label, prefilledSummary]);

  function scrollToSection(href: string) {
    setMobileMenuOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleOpenBooking() {
    setBookingOpen(true);
    setBookingSubmitted(false);
    window.setTimeout(() => {
      bookingFormRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 80);
  }

  function handleBookingSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBookingSubmitted(true);
  }

  async function handleCopy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', 'true');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 2200);
  }

  const repeatedTicker = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen overflow-x-clip bg-[#F4F4F2] text-[#141416] selection:bg-[#B7C72C] selection:text-[#141416]"
        style={FONT_BODY}
      >
        {/* ------------------------------------------------------------------ */}
        {/* 1. Dark Optical Navbar (#141416/95)                                */}
        {/* ------------------------------------------------------------------ */}
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#141416]/95 backdrop-blur-md">
          <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
            <a
              href="#inicio"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection('#inicio');
              }}
              aria-label="Ophthalmo Pet — Volver al inicio"
              className="flex shrink-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B7C72C]"
            >
              {/* Crisp white optical plate so the dark eyelid arc, cyan iris and lime wordmark all render sharply */}
              <span className="inline-flex h-11 items-center rounded-[4px] border border-white/20 bg-[#FFFFFF] px-2.5 py-1">
                <img
                  src={CONTACT.logoSrc}
                  alt="Ophthalmo Pet"
                  width={251}
                  height={115}
                  className="h-8 w-auto object-contain"
                />
              </span>
              <span
                className="hidden border-l border-white/15 pl-3 text-[0.65rem] uppercase leading-tight tracking-[0.16em] text-[#F4F4F2]/70 lg:block"
                style={FONT_MONO}
              >
                Magdalena
                <br />
                del Mar
              </span>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-6 md:flex lg:gap-8"
            >
              {DESKTOP_NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToSection(link.href);
                  }}
                  className="whitespace-nowrap border-b-2 border-transparent py-1 text-sm font-medium text-[#F4F4F2]/82 transition-colors hover:border-[#B7C72C] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B7C72C]"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => scrollToSection('#triaje')}
                className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap bg-[#B7C72C] px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] text-[#141416] transition-colors hover:bg-[#c8d838] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7C72C]"
                style={FONT_DISPLAY}
              >
                <ScanEye className="h-4 w-4" aria-hidden="true" />
                <span>Triaje urgente</span>
              </button>
            </nav>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              aria-controls="ophthalmo-mobile-menu"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-white/20 bg-[#1F1F1F] text-[#FFFFFF] transition-colors hover:border-[#B7C72C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7C72C] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="ophthalmo-mobile-menu"
                aria-label="Menú móvil"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: EASE_OPTICAL }}
                className="overflow-hidden border-t border-white/10 bg-[#141416] md:hidden"
              >
                <div className="flex flex-col divide-y divide-white/10 px-5 py-2">
                  {MOBILE_NAV_LINKS.map((link) => (
                    <button
                      key={link.href}
                      type="button"
                      onClick={() => scrollToSection(link.href)}
                      className="flex min-h-[50px] w-full cursor-pointer items-center justify-between py-3 text-left text-[0.95rem] font-medium text-[#F4F4F2]"
                    >
                      <span>{link.label}</span>
                      <ArrowRight
                        className="h-4 w-4 text-[#B7C72C]"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                  <div className="flex flex-col gap-2.5 py-4">
                    <button
                      type="button"
                      onClick={() => scrollToSection('#triaje')}
                      className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 bg-[#B7C72C] px-4 py-3 text-xs font-bold uppercase tracking-[0.1em] text-[#141416]"
                    >
                      <ScanEye className="h-4 w-4" aria-hidden="true" />
                      <span>Triaje urgente</span>
                    </button>
                    <a
                      href={CONTACT.phoneHref}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 border border-white/20 px-4 py-2.5 text-sm font-medium text-[#F4F4F2]"
                    >
                      <Phone className="h-4 w-4 text-[#68CCD1]" aria-hidden="true" />
                      <span>{CONTACT.phoneDisplay}</span>
                    </a>
                  </div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* ---------------------------------------------------------------- */}
          {/* 2. Moon UltraLight Dark Macro Video Hero + Canvas Iris Reticle   */}
          {/* ---------------------------------------------------------------- */}
          <section
            id="inicio"
            ref={heroRef}
            className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden bg-[#141416] text-[#F4F4F2]"
          >
            {/* Full-bleed looping macro video */}
            <video
              src={CONTACT.heroVideoSrc}
              poster={CONTACT.clinicImageSrc}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-70"
            />

            {/* Flat dark charcoal scrim for razor contrast */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#141416]/68"
            />

            {/* 60fps HTML5 Canvas slit-lamp iris reticle */}
            <SlitLampReticleCanvas containerRef={heroRef} />

            {/* Subtle top hairline frame ticks */}
            <div
              aria-hidden="true"
              className="pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 pt-6 text-[0.65rem] uppercase tracking-[0.18em] text-[#F4F4F2]/55 sm:px-8"
              style={FONT_MONO}
            >
              <span className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-[#68CCD1]" />
                {CONTACT.specialty}
              </span>
              <span className="hidden sm:inline">{CONTACT.district} · LIMA</span>
            </div>

            {/* Hero editorial composition */}
            <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-end gap-10 px-4 py-12 sm:px-8 lg:grid-cols-12 lg:py-16">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: EASE_OPTICAL }}
                className="lg:col-span-8"
              >
                <p
                  className="inline-flex items-center gap-2.5 border border-white/20 bg-[#141416]/75 px-3 py-1.5 text-[0.68rem] uppercase tracking-[0.16em] text-[#B7C72C]"
                  style={FONT_MONO}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Evaluación con lámpara de hendidura</span>
                </p>

                <h1
                  className="mt-6 text-[2.45rem] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#FFFFFF] sm:text-[3.5rem] lg:text-[4.6rem]"
                  style={FONT_DISPLAY}
                >
                  Precisión óptica{' '}
                  <span
                    className="block font-normal italic tracking-[-0.015em] text-[#B7C72C] sm:inline"
                    style={FONT_SERIF}
                  >
                    para cuidar la mirada
                  </span>{' '}
                  de tu perro o gato.
                </h1>

                <p className="mt-6 max-w-xl text-[1.02rem] leading-[1.65] text-[#F4F4F2]/85 sm:text-[1.1rem]">
                  Atención oftalmológica veterinaria en Magdalena del Mar.
                  Diagnosticamos córnea, úlceras, presión intraocular, retina y
                  cataratas con trato sereno y seguimiento cercano.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => scrollToSection('#triaje')}
                    className="inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2.5 bg-[#B7C72C] px-7 py-3.5 text-sm font-bold uppercase tracking-[0.08em] text-[#141416] transition-colors hover:bg-[#c8d838] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7C72C]"
                    style={FONT_DISPLAY}
                  >
                    <span>Iniciar triaje ocular</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('#servicios')}
                    className="inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2 border border-white/35 bg-[#141416]/60 px-7 py-3.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:border-[#68CCD1] hover:text-[#68CCD1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#68CCD1]"
                  >
                    <span>Conocer diagnósticos</span>
                  </button>
                </div>
              </motion.div>

              {/* Sharp optical readout column */}
              <motion.aside
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.14, ease: EASE_OPTICAL }}
                aria-label="Datos rápidos de atención"
                className="border border-white/15 bg-[#141416]/82 p-5 lg:col-span-4"
              >
                <div className="flex items-center justify-between border-b border-white/12 pb-3 text-[0.65rem] uppercase tracking-[0.18em] text-[#68CCD1]" style={FONT_MONO}>
                  <span>Ficha de sede</span>
                  <span>{CONTACT.district}</span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
                  <div>
                    <dt
                      className="text-[0.62rem] uppercase tracking-[0.16em] text-[#F4F4F2]/55"
                      style={FONT_MONO}
                    >
                      Pacientes
                    </dt>
                    <dd className="mt-1 font-medium text-[#FFFFFF]">
                      Perros y gatos
                    </dd>
                  </div>
                  <div>
                    <dt
                      className="text-[0.62rem] uppercase tracking-[0.16em] text-[#F4F4F2]/55"
                      style={FONT_MONO}
                    >
                      Instrumental
                    </dt>
                    <dd className="mt-1 font-medium text-[#FFFFFF]">
                      Hendidura · IOP
                    </dd>
                  </div>
                  <div className="col-span-2 border-t border-white/10 pt-3">
                    <dt
                      className="text-[0.62rem] uppercase tracking-[0.16em] text-[#F4F4F2]/55"
                      style={FONT_MONO}
                    >
                      Dirección
                    </dt>
                    <dd className="mt-1 font-medium text-[#FFFFFF]">
                      {CONTACT.fullAddress}
                    </dd>
                  </div>
                  <div className="col-span-2 border-t border-white/10 pt-3">
                    <dt
                      className="text-[0.62rem] uppercase tracking-[0.16em] text-[#F4F4F2]/55"
                      style={FONT_MONO}
                    >
                      Línea directa
                    </dt>
                    <dd className="mt-1 flex items-center justify-between gap-2">
                      <a
                        href={CONTACT.phoneHref}
                        className="font-semibold text-[#B7C72C] underline decoration-[#B7C72C]/50 underline-offset-4 hover:text-[#FFFFFF]"
                        style={FONT_MONO}
                      >
                        {CONTACT.phoneDisplay}
                      </a>
                      <a
                        href={CONTACT.whatsappBase}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[0.68rem] uppercase tracking-[0.12em] text-[#68CCD1] hover:underline"
                        style={FONT_MONO}
                      >
                        WhatsApp
                      </a>
                    </dd>
                  </div>
                </dl>
              </motion.aside>
            </div>

            {/* Bottom Magenta #C55292 Precision Ticker */}
            <div
              onMouseEnter={() => setTickerPaused(true)}
              onMouseLeave={() => setTickerPaused(false)}
              className="relative z-10 w-full overflow-hidden border-t border-white/15 bg-[#C55292] py-3 text-[#FFFFFF]"
              aria-label="Especialidades de Ophthalmo Pet"
            >
              {prefersReducedMotion ? (
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 text-[0.68rem] font-semibold uppercase tracking-[0.16em]" style={FONT_MONO}>
                  {TICKER_ITEMS.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              ) : (
                <motion.div
                  className="flex w-max items-center whitespace-nowrap"
                  animate={tickerPaused ? undefined : { x: ['0%', '-50%'] }}
                  transition={{
                    duration: 30,
                    ease: 'linear',
                    repeat: Infinity,
                  }}
                >
                  {repeatedTicker.map((item, idx) => (
                    <span
                      key={`${item}-${idx}`}
                      className="inline-flex items-center gap-6 px-4 text-[0.7rem] font-semibold uppercase tracking-[0.18em]"
                      style={FONT_MONO}
                    >
                      <span>{item}</span>
                      <span
                        className="inline-block h-1.5 w-1.5 rounded-full bg-[#141416]"
                        aria-hidden="true"
                      />
                    </span>
                  ))}
                </motion.div>
              )}
            </div>
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* 3. Interactive Optical Inspection Rail (#F4F4F2)                 */}
          {/* ---------------------------------------------------------------- */}
          <section
            id="servicios"
            className="scroll-mt-20 border-b border-[#DCDCD6] bg-[#F4F4F2] px-4 py-16 sm:px-8 md:py-24"
          >
            <div className="mx-auto max-w-7xl">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.52, ease: EASE_OPTICAL }}
                className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
              >
                <div className="max-w-3xl">
                  <p
                    className="text-[0.72rem] uppercase tracking-[0.18em] text-[#4F5710]"
                    style={FONT_MONO}
                  >
                    01 / Servicios e inspección óptica
                  </p>
                  <h2
                    className="mt-3 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#141416] sm:text-[2.75rem]"
                    style={FONT_DISPLAY}
                  >
                    Cada capa del ojo,{' '}
                    <span
                      className="font-normal italic tracking-[-0.01em] text-[#A13873]"
                      style={FONT_SERIF}
                    >
                      examinada con calma.
                    </span>
                  </h2>
                </div>
                <p className="max-w-md text-[0.96rem] leading-[1.65] text-[#3F4043]">
                  Explora las cuatro herramientas diagnósticas que orientan
                  nuestra consulta oftalmológica para perros y gatos en
                  Magdalena del Mar.
                </p>
              </motion.div>

              {/* Diagnostic Lens Rail with framer-motion layoutId underline */}
              <div
                role="tablist"
                aria-label="Lentes diagnósticas"
                className="mt-10 flex gap-1 overflow-x-auto border-b border-[#DCDCD6] pb-px"
              >
                {DIAGNOSTIC_LENSES.map((lens) => {
                  const isActive = lens.id === activeLensId;
                  const LensIcon = lens.icon;
                  return (
                    <button
                      key={lens.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      aria-controls={`lens-panel-${lens.id}`}
                      onClick={() => setActiveLensId(lens.id)}
                      className={`relative flex min-h-[54px] shrink-0 cursor-pointer items-center gap-2.5 px-4 py-3 text-left text-sm font-semibold transition-colors sm:px-5 ${
                        isActive
                          ? 'text-[#141416]'
                          : 'text-[#55565A] hover:text-[#141416]'
                      }`}
                      style={FONT_DISPLAY}
                    >
                      <LensIcon
                        className="h-4 w-4 shrink-0"
                        style={{
                          color: isActive ? '#141416' : '#6A6B70',
                        }}
                        aria-hidden="true"
                      />
                      <span className="whitespace-nowrap">{lens.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId="ophthalmo-lens-indicator"
                          transition={{
                            type: 'spring',
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute inset-x-0 bottom-0 h-[3px] bg-[#B7C72C]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Wayside Studio Alternating Showcase Panel */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeLens.id}
                  id={`lens-panel-${activeLens.id}`}
                  role="tabpanel"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: EASE_OPTICAL }}
                  className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
                >
                  <div className="lg:col-span-5">
                    <LensOpticalSchematic lens={activeLens} />
                  </div>

                  <div className="flex flex-col justify-between border border-[#DCDCD6] bg-[#FFFFFF] p-6 sm:p-8 lg:col-span-7">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-2 bg-[#141416] px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.16em] text-[#B7C72C]"
                          style={FONT_MONO}
                        >
                          {activeLens.code}
                        </span>
                        <span
                          className="text-[0.68rem] uppercase tracking-[0.15em] text-[#55565A]"
                          style={FONT_MONO}
                        >
                          {activeLens.species}
                        </span>
                      </div>

                      <h3
                        className="mt-4 text-[1.45rem] font-bold leading-[1.2] tracking-[-0.02em] text-[#141416] sm:text-[1.75rem]"
                        style={FONT_DISPLAY}
                      >
                        {activeLens.headline}
                      </h3>

                      <p className="mt-3 text-[0.98rem] leading-[1.68] text-[#3F4043]">
                        {activeLens.summary}
                      </p>

                      {/* Crisp clinical spec grid */}
                      <dl className="mt-6 grid grid-cols-1 gap-px border border-[#DCDCD6] bg-[#DCDCD6] sm:grid-cols-2">
                        <div className="bg-[#F4F4F2] p-4">
                          <dt
                            className="text-[0.62rem] uppercase tracking-[0.16em] text-[#55565A]"
                            style={FONT_MONO}
                          >
                            Duración estimada
                          </dt>
                          <dd className="mt-1 text-sm font-semibold text-[#141416]">
                            {activeLens.duration}
                          </dd>
                        </div>
                        <div className="bg-[#F4F4F2] p-4">
                          <dt
                            className="text-[0.62rem] uppercase tracking-[0.16em] text-[#55565A]"
                            style={FONT_MONO}
                          >
                            Especies aptas
                          </dt>
                          <dd className="mt-1 text-sm font-semibold text-[#141416]">
                            {activeLens.species}
                          </dd>
                        </div>
                        <div className="bg-[#F4F4F2] p-4">
                          <dt
                            className="text-[0.62rem] uppercase tracking-[0.16em] text-[#55565A]"
                            style={FONT_MONO}
                          >
                            Anestesia / manejo
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-[#141416]">
                            {activeLens.anesthesia}
                          </dd>
                        </div>
                        <div className="bg-[#F4F4F2] p-4">
                          <dt
                            className="text-[0.62rem] uppercase tracking-[0.16em] text-[#55565A]"
                            style={FONT_MONO}
                          >
                            Estructuras evaluadas
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-[#141416]">
                            {activeLens.examines}
                          </dd>
                        </div>
                      </dl>

                      {/* Preparation notes */}
                      <div className="mt-6">
                        <p
                          className="text-[0.66rem] uppercase tracking-[0.16em] text-[#4F5710]"
                          style={FONT_MONO}
                        >
                          Recomendaciones previas
                        </p>
                        <ul className="mt-3 space-y-2">
                          {activeLens.prepTips.map((tip) => (
                            <li
                              key={tip}
                              className="flex items-start gap-2.5 text-[0.9rem] leading-[1.55] text-[#2B2C2F]"
                            >
                              <Check
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#4F5710]"
                                aria-hidden="true"
                              />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-7 flex flex-col gap-3 border-t border-[#DCDCD6] pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        type="button"
                        onClick={() => scrollToSection('#triaje')}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 bg-[#141416] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#B7C72C] transition-colors hover:bg-[#27272B]"
                        style={FONT_DISPLAY}
                      >
                        <span>Evaluar un signo ahora</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <a
                        href={CONTACT.phoneHref}
                        className="inline-flex items-center justify-center gap-2 text-sm font-medium text-[#141416] underline decoration-[#C55292] underline-offset-4 hover:text-[#A13873]"
                        style={FONT_MONO}
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{CONTACT.phoneDisplay}</span>
                      </a>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Core 4-service editorial strip */}
              <div className="mt-12 grid grid-cols-1 gap-px border border-[#DCDCD6] bg-[#DCDCD6] sm:grid-cols-2 lg:grid-cols-4">
                {CORE_SERVICES.map((service, index) => {
                  const Icon = service.icon;
                  return (
                    <motion.article
                      key={service.number}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.45,
                        delay: index * 0.06,
                        ease: EASE_OPTICAL,
                      }}
                      className="flex flex-col justify-between bg-[#FFFFFF] p-6"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[0.68rem] uppercase tracking-[0.18em] text-[#55565A]"
                          style={FONT_MONO}
                        >
                          {service.number}
                        </span>
                        <Icon
                          className="h-5 w-5 text-[#141416]"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="mt-5">
                        <h3
                          className="text-[1.05rem] font-bold leading-[1.28] text-[#141416]"
                          style={FONT_DISPLAY}
                        >
                          {service.title}
                        </h3>
                        <p className="mt-2 text-[0.88rem] leading-[1.58] text-[#4A4B4F]">
                          {service.detail}
                        </p>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* 4. Interactive Visual Ocular Triage Assistant (#1F1F1F)          */}
          {/* ---------------------------------------------------------------- */}
          <section
            id="triaje"
            className="scroll-mt-20 bg-[#1F1F1F] px-4 py-16 text-[#F4F4F2] sm:px-8 md:py-24"
          >
            <div className="mx-auto max-w-7xl">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.52, ease: EASE_OPTICAL }}
                className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
              >
                <div className="max-w-3xl">
                  <p
                    className="text-[0.72rem] uppercase tracking-[0.18em] text-[#68CCD1]"
                    style={FONT_MONO}
                  >
                    02 / Triaje ocular interactivo
                  </p>
                  <h2
                    className="mt-3 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#FFFFFF] sm:text-[2.75rem]"
                    style={FONT_DISPLAY}
                  >
                    ¿Qué observas en su ojo?{' '}
                    <span
                      className="font-normal italic text-[#B7C72C]"
                      style={FONT_SERIF}
                    >
                      Oriéntate en segundos.
                    </span>
                  </h2>
                </div>
                <p className="max-w-md text-[0.95rem] leading-[1.65] text-[#F4F4F2]/75">
                  Elige la especie, el signo principal y cuánto tiempo lleva
                  para recibir pautas claras antes de venir y un mensaje listo
                  para WhatsApp o correo.
                </p>
              </motion.div>

              <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                {/* Left step selector stack */}
                <div className="space-y-6 lg:col-span-7">
                  {/* Step 1: Species */}
                  <div className="border border-white/12 bg-[#141416] p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F4F4F2]/70"
                        style={FONT_MONO}
                      >
                        Paso 01 · Especie
                      </h3>
                      <span
                        className="text-[0.65rem] text-[#B7C72C]"
                        style={FONT_MONO}
                      >
                        Requerido
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {SPECIES_OPTIONS.map((item) => {
                        const active = item.id === species;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSpecies(item.id)}
                            aria-pressed={active}
                            className={`relative flex min-h-[64px] cursor-pointer items-center gap-3 border px-4 py-3 text-left transition-colors ${
                              active
                                ? 'border-[#B7C72C] bg-[#1F1F1F] text-[#FFFFFF]'
                                : 'border-white/12 bg-transparent text-[#F4F4F2]/75 hover:border-white/30 hover:text-[#FFFFFF]'
                            }`}
                          >
                            <Icon
                              className="h-5 w-5 shrink-0"
                              style={{ color: active ? '#B7C72C' : '#9A9BA0' }}
                              aria-hidden="true"
                            />
                            <span
                              className="text-base font-bold"
                              style={FONT_DISPLAY}
                            >
                              {item.label}
                            </span>
                            {active && (
                              <motion.span
                                layoutId="triage-species-ring"
                                className="absolute right-3 top-3 h-2 w-2 rounded-full bg-[#B7C72C]"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Primary sign */}
                  <div className="border border-white/12 bg-[#141416] p-5 sm:p-6">
                    <h3
                      className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F4F4F2]/70"
                      style={FONT_MONO}
                    >
                      Paso 02 · Signo principal observado
                    </h3>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {SIGN_OPTIONS.map((item) => {
                        const active = item.id === sign;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSign(item.id)}
                            aria-pressed={active}
                            className={`flex min-h-[82px] cursor-pointer flex-col items-start justify-between border p-4 text-left transition-colors ${
                              active
                                ? 'border-[#68CCD1] bg-[#1F1F1F] text-[#FFFFFF]'
                                : 'border-white/12 bg-transparent text-[#F4F4F2]/80 hover:border-white/30'
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <Icon
                                className="h-4 w-4 shrink-0"
                                style={{
                                  color: active ? '#68CCD1' : '#A0A2A7',
                                }}
                                aria-hidden="true"
                              />
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  active ? 'bg-[#68CCD1]' : 'bg-white/15'
                                }`}
                                aria-hidden="true"
                              />
                            </div>
                            <div className="mt-3">
                              <p
                                className="text-[0.94rem] font-bold leading-snug text-[#FFFFFF]"
                                style={FONT_DISPLAY}
                              >
                                {item.label}
                              </p>
                              <p className="mt-1 text-[0.78rem] leading-[1.45] text-[#F4F4F2]/65">
                                {item.hint}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 3: Duration + optional pet name */}
                  <div className="border border-white/12 bg-[#141416] p-5 sm:p-6">
                    <h3
                      className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F4F4F2]/70"
                      style={FONT_MONO}
                    >
                      Paso 03 · Duración aproximada
                    </h3>

                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {ONSET_OPTIONS.map((item) => {
                        const active = item.id === onset;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setOnset(item.id)}
                            aria-pressed={active}
                            className={`relative flex min-h-[48px] cursor-pointer items-center justify-center gap-2 border px-3 py-2.5 text-center text-sm font-semibold transition-colors ${
                              active
                                ? 'border-[#B7C72C] bg-[#B7C72C] text-[#141416]'
                                : 'border-white/15 bg-transparent text-[#F4F4F2]/80 hover:border-white/35 hover:text-[#FFFFFF]'
                            }`}
                          >
                            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-5 border-t border-white/10 pt-4">
                      <label
                        htmlFor="ophthalmo-pet-name"
                        className="block text-[0.68rem] uppercase tracking-[0.16em] text-[#F4F4F2]/68"
                        style={FONT_MONO}
                      >
                        Nombre de tu mascota (opcional)
                      </label>
                      <input
                        id="ophthalmo-pet-name"
                        type="text"
                        value={petName}
                        onChange={(event) => setPetName(event.target.value)}
                        placeholder="Ej. Misha, Bruno o Luna"
                        className="mt-2 min-h-[46px] w-full border border-white/20 bg-[#1F1F1F] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#F4F4F2]/40 focus:border-[#B7C72C] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Right sticky triage result panel */}
                <div className="lg:sticky lg:top-24 lg:col-span-5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${triage.code}-${triage.tier}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.24, ease: EASE_OPTICAL }}
                      className={`border ${tierConfig.borderClass} bg-[#141416]`}
                    >
                      {/* Top color-coded bar */}
                      <div
                        className="h-1.5 w-full"
                        style={{ backgroundColor: tierConfig.accentHex }}
                      />

                      <div className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-2 px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.14em] ${tierConfig.badgeBgClass}`}
                            style={FONT_MONO}
                          >
                            {tierConfig.badge}
                          </span>
                          <span
                            className="text-[0.68rem] tabular-nums text-[#F4F4F2]/65"
                            style={FONT_MONO}
                          >
                            {triage.code}
                          </span>
                        </div>

                        <h3
                          className="mt-4 text-[1.28rem] font-bold leading-[1.28] text-[#FFFFFF]"
                          style={FONT_DISPLAY}
                        >
                          {tierConfig.headline}
                        </h3>
                        <p className="mt-2.5 text-[0.9rem] leading-[1.6] text-[#F4F4F2]/80">
                          {triage.explanation}
                        </p>

                        {/* Qué hacer antes de venir */}
                        <div className="mt-5 border-t border-white/12 pt-4">
                          <p
                            className="text-[0.68rem] uppercase tracking-[0.16em] text-[#B7C72C]"
                            style={FONT_MONO}
                          >
                            Qué hacer antes de venir
                          </p>
                          <ul className="mt-2.5 space-y-2">
                            {triage.doBefore.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-[0.86rem] leading-[1.52] text-[#F4F4F2]/88"
                              >
                                <Check
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B7C72C]"
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Qué evitar */}
                        <div className="mt-5 border-t border-white/12 pt-4">
                          <p
                            className="text-[0.68rem] uppercase tracking-[0.16em] text-[#E684BA]"
                            style={FONT_MONO}
                          >
                            Qué evitar
                          </p>
                          <ul className="mt-2.5 space-y-2">
                            {triage.avoidList.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-[0.86rem] leading-[1.52] text-[#F4F4F2]/82"
                              >
                                <X
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C55292]"
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Direct action buttons */}
                        <div className="mt-6 flex flex-col gap-2.5 border-t border-white/12 pt-5">
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#B7C72C] px-4 py-3 text-xs font-bold uppercase tracking-[0.1em] text-[#141416] transition-colors hover:bg-[#c8d838]"
                            style={FONT_DISPLAY}
                          >
                            <MessageCircle className="h-4 w-4" aria-hidden="true" />
                            <span>Enviar por WhatsApp {CONTACT.phoneDisplay}</span>
                          </a>

                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <button
                              type="button"
                              onClick={handleOpenBooking}
                              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border border-[#68CCD1] px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#68CCD1] transition-colors hover:bg-[#68CCD1] hover:text-[#141416]"
                              style={FONT_DISPLAY}
                            >
                              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Pre-llenar cita</span>
                            </button>
                            <a
                              href={mailtoTriageHref}
                              className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-white/25 px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#FFFFFF] transition-colors hover:border-white/60"
                              style={FONT_DISPLAY}
                            >
                              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Enviar correo</span>
                            </a>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopy(prefilledSummary, 'triage')}
                            className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 border border-white/12 px-3 py-2 text-[0.72rem] uppercase tracking-[0.12em] text-[#F4F4F2]/75 transition-colors hover:border-white/30 hover:text-[#FFFFFF]"
                            style={FONT_MONO}
                          >
                            {copiedKey === 'triage' ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#B7C72C]" aria-hidden="true" />
                                <span className="text-[#B7C72C]">Resumen copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Copiar resumen de triaje</span>
                              </>
                            )}
                          </button>
                        </div>

                        <p className="mt-4 text-[0.74rem] leading-[1.48] text-[#F4F4F2]/55">
                          Esta guía es orientativa y no reemplaza la evaluación
                          presencial por un médico veterinario oftalmólogo.
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Inline Pre-filled Booking Form */}
                  <div ref={bookingFormRef}>
                    <AnimatePresence>
                      {bookingOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.28, ease: EASE_OPTICAL }}
                          className="overflow-hidden"
                        >
                          <div className="mt-4 border border-[#68CCD1]/55 bg-[#141416] p-5 sm:p-6">
                            <div className="flex items-center justify-between gap-2 border-b border-white/12 pb-3">
                              <span
                                className="text-[0.68rem] uppercase tracking-[0.16em] text-[#68CCD1]"
                                style={FONT_MONO}
                              >
                                Solicitud pre-llenada · {triage.code}
                              </span>
                              <button
                                type="button"
                                aria-label="Cerrar formulario de cita"
                                onClick={() => setBookingOpen(false)}
                                className="cursor-pointer p-1 text-[#F4F4F2]/60 hover:text-[#FFFFFF]"
                              >
                                <X className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>

                            {bookingSubmitted ? (
                              <div className="mt-4 space-y-4">
                                <div className="flex items-start gap-3 border border-[#B7C72C]/50 bg-[#1F1F1F] p-4">
                                  <ShieldCheck
                                    className="mt-0.5 h-5 w-5 shrink-0 text-[#B7C72C]"
                                    aria-hidden="true"
                                  />
                                  <div className="text-sm leading-relaxed text-[#F4F4F2]/90">
                                    <p className="font-bold text-[#FFFFFF]">
                                      Resumen preparado para envío directo
                                    </p>
                                    <p className="mt-1 text-[0.84rem] text-[#F4F4F2]/75">
                                      Elige WhatsApp o correo para remitir tu
                                      solicitud a Ophthalmo Pet con el código{' '}
                                      <span
                                        className="text-[#B7C72C]"
                                        style={FONT_MONO}
                                      >
                                        {triage.code}
                                      </span>
                                      .
                                    </p>
                                  </div>
                                </div>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  <a
                                    href={whatsappHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#B7C72C] px-3 py-2 text-xs font-bold uppercase tracking-[0.08em] text-[#141416]"
                                  >
                                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                                    <span>Abrir WhatsApp</span>
                                  </a>
                                  <a
                                    href={mailtoTriageHref}
                                    className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-white/25 px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#FFFFFF]"
                                  >
                                    <Mail className="h-4 w-4" aria-hidden="true" />
                                    <span>Abrir correo</span>
                                  </a>
                                </div>
                              </div>
                            ) : (
                              <form
                                onSubmit={handleBookingSubmit}
                                className="mt-4 space-y-3.5"
                              >
                                <div className="bg-[#1F1F1F] p-3 text-[0.8rem] text-[#F4F4F2]/80">
                                  <span className="font-semibold text-[#FFFFFF]">
                                    {speciesOption.label}
                                    {petName.trim() ? ` · ${petName.trim()}` : ''}
                                  </span>{' '}
                                  — {signOption.label} ({onsetOption.label})
                                </div>

                                <div>
                                  <label
                                    htmlFor="ophthalmo-owner-name"
                                    className="block text-[0.65rem] uppercase tracking-[0.15em] text-[#F4F4F2]/70"
                                    style={FONT_MONO}
                                  >
                                    Tu nombre
                                  </label>
                                  <input
                                    id="ophthalmo-owner-name"
                                    type="text"
                                    required
                                    value={ownerName}
                                    onChange={(e) => setOwnerName(e.target.value)}
                                    placeholder="Nombre y apellido"
                                    className="mt-1.5 min-h-[44px] w-full border border-white/20 bg-[#1F1F1F] px-3 py-2 text-sm text-[#FFFFFF] placeholder:text-[#F4F4F2]/40 focus:border-[#68CCD1] focus:outline-none"
                                  />
                                </div>

                                <div>
                                  <label
                                    htmlFor="ophthalmo-owner-contact"
                                    className="block text-[0.65rem] uppercase tracking-[0.15em] text-[#F4F4F2]/70"
                                    style={FONT_MONO}
                                  >
                                    Teléfono o correo
                                  </label>
                                  <input
                                    id="ophthalmo-owner-contact"
                                    type="text"
                                    required
                                    value={ownerContact}
                                    onChange={(e) =>
                                      setOwnerContact(e.target.value)
                                    }
                                    placeholder="+51 999 000 000 o correo@ejemplo.com"
                                    className="mt-1.5 min-h-[44px] w-full border border-white/20 bg-[#1F1F1F] px-3 py-2 text-sm text-[#FFFFFF] placeholder:text-[#F4F4F2]/40 focus:border-[#68CCD1] focus:outline-none"
                                  />
                                </div>

                                <div>
                                  <span
                                    className="block text-[0.65rem] uppercase tracking-[0.15em] text-[#F4F4F2]/70"
                                    style={FONT_MONO}
                                  >
                                    Turno preferido
                                  </span>
                                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                                    {(['Mañana', 'Tarde'] as const).map(
                                      (slot) => (
                                        <button
                                          key={slot}
                                          type="button"
                                          onClick={() => setPreferredSlot(slot)}
                                          aria-pressed={preferredSlot === slot}
                                          className={`min-h-[42px] cursor-pointer border text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                                            preferredSlot === slot
                                              ? 'border-[#68CCD1] bg-[#68CCD1] text-[#141416]'
                                              : 'border-white/20 text-[#F4F4F2]/75 hover:border-white/40'
                                          }`}
                                        >
                                          {slot}
                                        </button>
                                      ),
                                    )}
                                  </div>
                                </div>

                                <button
                                  type="submit"
                                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 bg-[#FFFFFF] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#141416] transition-colors hover:bg-[#B7C72C]"
                                  style={FONT_DISPLAY}
                                >
                                  <span>Generar solicitud de cita</span>
                                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </form>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* 5. Canine vs Feline Care Comparison Switcher (#FFFFFF)           */}
          {/* ---------------------------------------------------------------- */}
          <section className="border-b border-[#DCDCD6] bg-[#FFFFFF] px-4 py-16 sm:px-8 md:py-24">
            <div className="mx-auto max-w-7xl">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.52, ease: EASE_OPTICAL }}
                className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end"
              >
                <div className="max-w-2xl">
                  <p
                    className="text-[0.72rem] uppercase tracking-[0.18em] text-[#A13873]"
                    style={FONT_MONO}
                  >
                    03 / Protocolo por especie
                  </p>
                  <h2
                    className="mt-3 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#141416] sm:text-[2.6rem]"
                    style={FONT_DISPLAY}
                  >
                    No se revisa igual a{' '}
                    <span
                      className="font-normal italic"
                      style={FONT_SERIF}
                    >
                      un perro que a un gato.
                    </span>
                  </h2>
                </div>

                {/* Superlist-style segmented switch */}
                <div
                  role="tablist"
                  aria-label="Comparativa de atención por especie"
                  className="inline-flex border border-[#DCDCD6] bg-[#F4F4F2] p-1"
                >
                  {(['perro', 'gato'] as const).map((key) => {
                    const active = compareSpecies === key;
                    const Icon = key === 'perro' ? Dog : Cat;
                    return (
                      <button
                        key={key}
                        role="tab"
                        type="button"
                        aria-selected={active}
                        onClick={() => setCompareSpecies(key)}
                        className={`relative flex min-h-[44px] min-w-[126px] cursor-pointer items-center justify-center gap-2 px-5 py-2 text-sm font-bold transition-colors ${
                          active ? 'text-[#FFFFFF]' : 'text-[#4A4B4F] hover:text-[#141416]'
                        }`}
                        style={FONT_DISPLAY}
                      >
                        {active && (
                          <motion.span
                            layoutId="ophthalmo-species-switch"
                            transition={{
                              type: 'spring',
                              stiffness: 420,
                              damping: 34,
                            }}
                            className="absolute inset-0 bg-[#141416]"
                          />
                        )}
                        <Icon
                          className={`relative z-10 h-4 w-4 ${
                            active ? 'text-[#B7C72C]' : 'text-[#55565A]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="relative z-10">
                          {SPECIES_PROFILES[key].label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={compareProfile.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.26, ease: EASE_OPTICAL }}
                  className="mt-10"
                >
                  {/* Summary header bar */}
                  <div className="flex flex-col justify-between gap-4 border border-[#DCDCD6] bg-[#F4F4F2] p-6 lg:flex-row lg:items-center">
                    <div className="max-w-2xl">
                      <h3
                        className="text-[1.35rem] font-bold leading-snug text-[#141416] sm:text-[1.55rem]"
                        style={FONT_DISPLAY}
                      >
                        {compareProfile.headline}
                      </h3>
                      <p className="mt-2 text-[0.94rem] leading-[1.6] text-[#3F4043]">
                        {compareProfile.summary}
                      </p>
                    </div>
                    <dl className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-3 lg:w-[430px]">
                      {compareProfile.quickSpecs.map((spec) => (
                        <div
                          key={spec.label}
                          className="border border-[#DCDCD6] bg-[#FFFFFF] px-3.5 py-2.5"
                        >
                          <dt
                            className="text-[0.6rem] uppercase tracking-[0.14em] text-[#55565A]"
                            style={FONT_MONO}
                          >
                            {spec.label}
                          </dt>
                          <dd className="mt-1 text-[0.8rem] font-semibold leading-snug text-[#141416]">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {/* 3 comparison columns */}
                  <div className="mt-6 grid grid-cols-1 gap-px border border-[#DCDCD6] bg-[#DCDCD6] lg:grid-cols-3">
                    {/* Handling */}
                    <div className="bg-[#FFFFFF] p-6 sm:p-7">
                      <p
                        className="text-[0.66rem] uppercase tracking-[0.16em] text-[#4F5710]"
                        style={FONT_MONO}
                      >
                        01 · Consulta
                      </p>
                      <h4
                        className="mt-2 text-lg font-bold text-[#141416]"
                        style={FONT_DISPLAY}
                      >
                        {compareProfile.handlingTitle}
                      </h4>
                      <ul className="mt-4 space-y-3">
                        {compareProfile.handlingPoints.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-[0.9rem] leading-[1.58] text-[#35363A]"
                          >
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#4F5710]"
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Conditions */}
                    <div className="bg-[#FFFFFF] p-6 sm:p-7">
                      <p
                        className="text-[0.66rem] uppercase tracking-[0.16em] text-[#A13873]"
                        style={FONT_MONO}
                      >
                        02 · Vigilancia clínica
                      </p>
                      <h4
                        className="mt-2 text-lg font-bold text-[#141416]"
                        style={FONT_DISPLAY}
                      >
                        {compareProfile.conditionsTitle}
                      </h4>
                      <ul className="mt-4 space-y-3.5">
                        {compareProfile.conditions.map((cond) => (
                          <li
                            key={cond.name}
                            className="border-l-2 border-[#C55292] pl-3.5"
                          >
                            <p className="text-[0.92rem] font-bold text-[#141416]">
                              {cond.name}
                            </p>
                            <p className="mt-0.5 text-[0.84rem] leading-[1.52] text-[#4A4B4F]">
                              {cond.note}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Cadence */}
                    <div className="bg-[#FFFFFF] p-6 sm:p-7">
                      <p
                        className="text-[0.66rem] uppercase tracking-[0.16em] text-[#1D7378]"
                        style={FONT_MONO}
                      >
                        03 · Seguimiento
                      </p>
                      <h4
                        className="mt-2 text-lg font-bold text-[#141416]"
                        style={FONT_DISPLAY}
                      >
                        {compareProfile.cadenceTitle}
                      </h4>
                      <ul className="mt-4 space-y-3">
                        {compareProfile.cadencePoints.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-[0.9rem] leading-[1.58] text-[#35363A]"
                          >
                            <CalendarCheck2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#1D7378]"
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* 6. About the Specialty & Magdalena del Mar Guide (#F4F4F2)       */}
          {/* ---------------------------------------------------------------- */}
          <section
            id="nosotros"
            className="scroll-mt-20 border-b border-[#DCDCD6] bg-[#F4F4F2] px-4 py-16 sm:px-8 md:py-24"
          >
            <div className="mx-auto max-w-7xl">
              <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Real photography */}
                <motion.figure
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55, ease: EASE_OPTICAL }}
                  className="lg:col-span-6"
                >
                  <div className="border border-[#DCDCD6] bg-[#FFFFFF] p-2.5 sm:p-3">
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#DCDCD6]">
                      <img
                        src={CONTACT.clinicImageSrc}
                        alt="Gato atigrado tranquilo sobre mesa clínica junto a una lámpara de hendidura en el consultorio de Ophthalmo Pet"
                        className="h-full w-full object-cover object-[48%_38%]"
                      />
                    </div>
                    <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-t border-[#DCDCD6] px-1 pt-2.5">
                      <span
                        className="text-[0.95rem] italic text-[#141416]"
                        style={FONT_SERIF}
                      >
                        Exploración tranquila con lámpara de hendidura
                      </span>
                      <span
                        className="text-[0.62rem] uppercase tracking-[0.16em] text-[#55565A]"
                        style={FONT_MONO}
                      >
                        Consultorio · Magdalena del Mar
                      </span>
                    </figcaption>
                  </div>

                  <blockquote className="mt-6 border-l-2 border-[#B7C72C] pl-5">
                    <p
                      className="text-[1.18rem] italic leading-[1.52] text-[#141416]"
                      style={FONT_SERIF}
                    >
                      “Una buena consulta ocular empieza por observar con
                      paciencia, explicar sin tecnicismos y evitar cualquier
                      medicación apresurada.”
                    </p>
                    <footer
                      className="mt-2 text-[0.66rem] uppercase tracking-[0.16em] text-[#55565A]"
                      style={FONT_MONO}
                    >
                      Ophthalmo Pet · Oftalmología Veterinaria
                    </footer>
                  </blockquote>
                </motion.figure>

                {/* Specialty copy + 3 diagnostic steps */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_OPTICAL }}
                  className="lg:col-span-6"
                >
                  <p
                    className="text-[0.72rem] uppercase tracking-[0.18em] text-[#4F5710]"
                    style={FONT_MONO}
                  >
                    04 / Nosotros y guía de consulta
                  </p>
                  <h2
                    className="mt-3 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#141416] sm:text-[2.55rem]"
                    style={FONT_DISPLAY}
                  >
                    Cómo te acompañamos en{' '}
                    <span
                      className="font-normal italic text-[#1D7378]"
                      style={FONT_SERIF}
                    >
                      Magdalena del Mar.
                    </span>
                  </h2>
                  <p className="mt-4 text-[0.98rem] leading-[1.68] text-[#3F4043]">
                    En Ophthalmo Pet dedicamos la consulta por completo a la
                    salud visual de perros y gatos. Atendemos en{' '}
                    <strong className="font-semibold text-[#141416]">
                      {CONTACT.fullAddress}
                    </strong>{' '}
                    para que cada familia salga con claridad sobre el
                    diagnóstico y los pasos siguientes.
                  </p>

                  {/* 3 key diagnostic steps */}
                  <ol className="mt-8 space-y-0 border-l border-[#DCDCD6]">
                    {DIAGNOSTIC_STEPS.map((step) => (
                      <li
                        key={step.number}
                        className="relative pb-7 pl-7 last:pb-0"
                      >
                        <span
                          className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[#F4F4F2] bg-[#141416]"
                          aria-hidden="true"
                        />
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3
                            className="text-[1.1rem] font-bold text-[#141416]"
                            style={FONT_DISPLAY}
                          >
                            <span
                              className="mr-2 text-[0.72rem] text-[#A13873]"
                              style={FONT_MONO}
                            >
                              {step.number}
                            </span>
                            {step.title}
                          </h3>
                          <span
                            className="text-[0.65rem] uppercase tracking-[0.14em] text-[#55565A]"
                            style={FONT_MONO}
                          >
                            {step.meta}
                          </span>
                        </div>
                        <p className="mt-2 text-[0.92rem] leading-[1.6] text-[#45464A]">
                          {step.description}
                        </p>
                      </li>
                    ))}
                  </ol>
                </motion.div>
              </div>

              {/* Clean FAQ Accordion */}
              <div className="mt-16 border-t border-[#DCDCD6] pt-12">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <p
                      className="text-[0.7rem] uppercase tracking-[0.18em] text-[#A13873]"
                      style={FONT_MONO}
                    >
                      Preguntas frecuentes
                    </p>
                    <h3
                      className="mt-2.5 text-[1.65rem] font-extrabold leading-[1.14] tracking-[-0.025em] text-[#141416]"
                      style={FONT_DISPLAY}
                    >
                      Dudas habituales antes de venir a consulta
                    </h3>
                    <p className="mt-3 text-[0.92rem] leading-[1.6] text-[#4A4B4F]">
                      Si tienes un caso distinto o necesitas orientación rápida,
                      escríbenos a{' '}
                      <a
                        href={`mailto:${CONTACT.emailPrimary}`}
                        className="font-medium text-[#141416] underline decoration-[#C55292] underline-offset-4"
                      >
                        {CONTACT.emailPrimary}
                      </a>
                      .
                    </p>
                  </div>

                  <div className="divide-y divide-[#DCDCD6] border-y border-[#DCDCD6] bg-[#FFFFFF] lg:col-span-8">
                    {FAQ_ITEMS.map((faq) => {
                      const isOpen = openFaqId === faq.id;
                      return (
                        <div key={faq.id}>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenFaqId((current) =>
                                current === faq.id ? '' : faq.id,
                              )
                            }
                            aria-expanded={isOpen}
                            className="flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F4F4F2]/60 sm:px-6"
                          >
                            <span
                              className="text-[0.98rem] font-bold leading-snug text-[#141416]"
                              style={FONT_DISPLAY}
                            >
                              {faq.question}
                            </span>
                            <ChevronDown
                              className={`h-5 w-5 shrink-0 text-[#141416] transition-transform duration-200 ${
                                isOpen ? 'rotate-180 text-[#A13873]' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{
                                  duration: 0.24,
                                  ease: EASE_OPTICAL,
                                }}
                                className="overflow-hidden"
                              >
                                <p className="border-t border-[#ECECE7] px-5 pt-3 pb-5 text-[0.92rem] leading-[1.66] text-[#3F4043] sm:px-6">
                                  {faq.answer}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* 7. Location & Direct Contact (#FFFFFF)                           */}
          {/* ---------------------------------------------------------------- */}
          <section
            id="contacto"
            className="scroll-mt-20 bg-[#FFFFFF] px-4 py-16 sm:px-8 md:py-24"
          >
            <div className="mx-auto max-w-7xl">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.52, ease: EASE_OPTICAL }}
                className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
              >
                <div>
                  <p
                    className="text-[0.72rem] uppercase tracking-[0.18em] text-[#1D7378]"
                    style={FONT_MONO}
                  >
                    05 / Ubicación y contacto directo
                  </p>
                  <h2
                    className="mt-3 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#141416] sm:text-[2.6rem]"
                    style={FONT_DISPLAY}
                  >
                    Visítanos en{' '}
                    <span
                      className="font-normal italic text-[#A13873]"
                      style={FONT_SERIF}
                    >
                      Magdalena del Mar.
                    </span>
                  </h2>
                </div>
                <p className="max-w-md text-[0.95rem] leading-[1.6] text-[#4A4B4F]">
                  Coordina tu consulta ocular por teléfono, WhatsApp o correo
                  electrónico con atención directa de Ophthalmo Pet.
                </p>
              </motion.div>

              <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <MagdalenaVectorMap />
                </div>

                <div className="flex flex-col justify-between border border-[#DCDCD6] bg-[#F4F4F2] lg:col-span-6">
                  <div className="divide-y divide-[#DCDCD6]">
                    {/* Address */}
                    <div className="flex items-start justify-between gap-4 p-5 sm:p-6">
                      <div className="min-w-0">
                        <p
                          className="text-[0.65rem] uppercase tracking-[0.16em] text-[#55565A]"
                          style={FONT_MONO}
                        >
                          Dirección
                        </p>
                        <p
                          className="mt-1 text-[1.08rem] font-bold text-[#141416]"
                          style={FONT_DISPLAY}
                        >
                          {CONTACT.fullAddress}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(CONTACT.fullAddress, 'address')}
                        className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 border border-[#DCDCD6] bg-[#FFFFFF] px-3 text-[0.68rem] uppercase tracking-[0.12em] text-[#141416] hover:border-[#141416]"
                        style={FONT_MONO}
                      >
                        {copiedKey === 'address' ? (
                          <Check className="h-3.5 w-3.5 text-[#4F5710]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{copiedKey === 'address' ? 'Copiado' : 'Copiar'}</span>
                      </button>
                    </div>

                    {/* Phone */}
                    <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
                      <div>
                        <p
                          className="text-[0.65rem] uppercase tracking-[0.16em] text-[#55565A]"
                          style={FONT_MONO}
                        >
                          Teléfono / WhatsApp
                        </p>
                        <a
                          href={CONTACT.phoneHref}
                          className="mt-1 block text-[1.18rem] font-bold text-[#141416] underline decoration-[#B7C72C] decoration-2 underline-offset-4 hover:text-[#4F5710]"
                          style={FONT_MONO}
                        >
                          {CONTACT.phoneDisplay}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={CONTACT.whatsappBase}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 bg-[#141416] px-3.5 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-[#B7C72C] hover:bg-[#2A2A2F]"
                          style={FONT_MONO}
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          aria-label="Copiar teléfono"
                          onClick={() => handleCopy(CONTACT.phoneDisplay, 'phone')}
                          className="inline-flex h-[40px] w-[40px] cursor-pointer items-center justify-center border border-[#DCDCD6] bg-[#FFFFFF] text-[#141416] hover:border-[#141416]"
                        >
                          {copiedKey === 'phone' ? (
                            <Check className="h-4 w-4 text-[#4F5710]" aria-hidden="true" />
                          ) : (
                            <Copy className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Primary Email */}
                    <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
                      <div className="min-w-0">
                        <p
                          className="text-[0.65rem] uppercase tracking-[0.16em] text-[#55565A]"
                          style={FONT_MONO}
                        >
                          Correo de informes
                        </p>
                        <a
                          href={`mailto:${CONTACT.emailPrimary}`}
                          className="mt-1 block break-all text-[0.98rem] font-semibold text-[#141416] hover:text-[#A13873]"
                        >
                          {CONTACT.emailPrimary}
                        </a>
                      </div>
                      <button
                        type="button"
                        aria-label="Copiar correo de informes"
                        onClick={() =>
                          handleCopy(CONTACT.emailPrimary, 'email-primary')
                        }
                        className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 border border-[#DCDCD6] bg-[#FFFFFF] px-3 text-[0.68rem] uppercase tracking-[0.12em] text-[#141416] hover:border-[#141416]"
                        style={FONT_MONO}
                      >
                        {copiedKey === 'email-primary' ? (
                          <Check className="h-3.5 w-3.5 text-[#4F5710]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {copiedKey === 'email-primary' ? 'Copiado' : 'Copiar'}
                        </span>
                      </button>
                    </div>

                    {/* Alt Email */}
                    <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
                      <div className="min-w-0">
                        <p
                          className="text-[0.65rem] uppercase tracking-[0.16em] text-[#55565A]"
                          style={FONT_MONO}
                        >
                          Correo alternativo de citas
                        </p>
                        <a
                          href={`mailto:${CONTACT.emailAlt}`}
                          className="mt-1 block break-all text-[0.98rem] font-semibold text-[#141416] hover:text-[#A13873]"
                        >
                          {CONTACT.emailAlt}
                        </a>
                      </div>
                      <button
                        type="button"
                        aria-label="Copiar correo alternativo de citas"
                        onClick={() => handleCopy(CONTACT.emailAlt, 'email-alt')}
                        className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 border border-[#DCDCD6] bg-[#FFFFFF] px-3 text-[0.68rem] uppercase tracking-[0.12em] text-[#141416] hover:border-[#141416]"
                        style={FONT_MONO}
                      >
                        {copiedKey === 'email-alt' ? (
                          <Check className="h-3.5 w-3.5 text-[#4F5710]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {copiedKey === 'email-alt' ? 'Copiado' : 'Copiar'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Website footer strip inside contact card */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-[#141416] px-5 py-4 text-xs text-[#F4F4F2]/80 sm:px-6">
                    <span className="inline-flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5 text-[#68CCD1]" aria-hidden="true" />
                      <a
                        href={CONTACT.websiteHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#B7C72C]"
                        style={FONT_MONO}
                      >
                        {CONTACT.websiteDisplay}
                      </a>
                    </span>
                    <button
                      type="button"
                      onClick={() => scrollToSection('#triaje')}
                      className="cursor-pointer font-semibold text-[#B7C72C] underline decoration-[#B7C72C]/40 underline-offset-4 hover:text-[#FFFFFF]"
                      style={FONT_MONO}
                    >
                      Ir al triaje ocular
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* ------------------------------------------------------------------ */}
        {/* Dark Optical Footer (pb-28 clearance for floating bar)             */}
        {/* ------------------------------------------------------------------ */}
        <footer className="border-t border-white/10 bg-[#141416] px-4 pt-14 pb-28 text-[#F4F4F2] sm:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 gap-10 border-b border-white/12 pb-12 md:grid-cols-12">
              <div className="md:col-span-5">
                <span className="inline-flex items-center rounded-[4px] border border-white/20 bg-[#FFFFFF] px-3 py-1.5">
                  <img
                    src={CONTACT.logoSrc}
                    alt="Ophthalmo Pet"
                    width={251}
                    height={115}
                    className="h-10 w-auto object-contain"
                  />
                </span>
                <p className="mt-4 max-w-sm text-[0.9rem] leading-[1.65] text-[#F4F4F2]/72">
                  {CONTACT.specialty} para perros y gatos en Magdalena del Mar.
                  Evaluación serena con lámpara de hendidura, diagnóstico claro
                  y seguimiento cercano.
                </p>
              </div>

              <div className="md:col-span-3">
                <h2
                  className="text-[0.68rem] uppercase tracking-[0.18em] text-[#B7C72C]"
                  style={FONT_MONO}
                >
                  Secciones
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {MOBILE_NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={(event) => {
                          event.preventDefault();
                          scrollToSection(link.href);
                        }}
                        className="text-[#F4F4F2]/78 transition-colors hover:text-[#FFFFFF]"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-4">
                <h2
                  className="text-[0.68rem] uppercase tracking-[0.18em] text-[#68CCD1]"
                  style={FONT_MONO}
                >
                  Contacto directo
                </h2>
                <address className="mt-4 space-y-2.5 text-sm not-italic text-[#F4F4F2]/80">
                  <p>{CONTACT.fullAddress}</p>
                  <p>
                    <a
                      href={CONTACT.phoneHref}
                      className="text-[#B7C72C] hover:underline"
                      style={FONT_MONO}
                    >
                      {CONTACT.phoneDisplay}
                    </a>
                  </p>
                  <p>
                    <a
                      href={`mailto:${CONTACT.emailPrimary}`}
                      className="break-all hover:text-[#FFFFFF]"
                    >
                      {CONTACT.emailPrimary}
                    </a>
                  </p>
                  <p>
                    <a
                      href={`mailto:${CONTACT.emailAlt}`}
                      className="break-all hover:text-[#FFFFFF]"
                    >
                      {CONTACT.emailAlt}
                    </a>
                  </p>
                </address>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2 text-[0.72rem] text-[#F4F4F2]/55 sm:flex-row sm:items-center sm:justify-between">
              <p>© {CONTACT.brand} — {CONTACT.specialty}.</p>
              <p style={FONT_MONO}>{CONTACT.district}, Lima</p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
