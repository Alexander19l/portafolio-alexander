"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Copy,
  HeartHandshake,
  Home,
  Lock,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  Waves,
  X,
} from "lucide-react";

type ModalityId = "san-borja" | "virtual" | "mala";
type RecipientId = "mi" | "pareja" | "familia";
type ProgramId =
  | "adicciones"
  | "dbt"
  | "tca"
  | "ansiedad"
  | "pareja"
  | "familiar"
  | "adolescentes"
  | "talleres";
type FocusAreaId = ProgramId | "abierta";
type ScheduleId = "manana" | "tarde" | "noche" | "finde";
type WizardStepId = 1 | 2 | 3;

interface ModalityOption {
  id: ModalityId;
  tabLabel: string;
  label: string;
  badge: string;
  headline: string;
  description: string;
  schedule: string;
  environment: string;
  privacyNote: string;
  locationMeta: string;
  durationNote: string;
  idealFor: readonly string[];
  surfaceBg: string;
  borderAccent: string;
  accentBg: string;
  accentText: string;
  ctaBg: string;
  ctaHover: string;
  ctaInk: string;
  badgeBg: string;
  badgeText: string;
}

interface ProgramItem {
  id: ProgramId;
  index: string;
  title: string;
  shortTitle: string;
  symptomPrompt: string;
  tag: string;
  summary: string;
  clinicalApproach: readonly string[];
  whoCanAsk: string;
  modalities: readonly ModalityId[];
  accentHex: string;
  iconBg: string;
  iconText: string;
  icon: "waves" | "compass" | "sparkles" | "activity" | "heart" | "users" | "shield" | "calendar";
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  photo: string;
  alt: string;
  bio: string;
  tags: readonly string[];
  suggestedProgram: ProgramId;
  accentBar: string;
  tagBg: string;
  tagText: string;
}

interface ScheduleOption {
  id: ScheduleId;
  label: string;
  detail: string;
}

interface OrientationSummary {
  headline: string;
  nextStep: string;
  reassuranceNote: string;
  malaNote: string | null;
  subject: string;
  message: string;
  whatsappHref: string;
  mailtoHref: string;
}

const REFERENCE_CODE = "LIB-SB-401";
const PHONE_DISPLAY = "+51 948 600 525";
const PHONE_HREF = "tel:+51948600525";
const WHATSAPP_NUMBER = "51948600525";
const EMAIL_ADDRESS = "informes@libbera.com.pe";
const ADDRESS_SHORT = "Jr. Gozzoli Norte 654 - 101, San Borja";
const ADDRESS_FULL = "Jr. Gozzoli Norte 654 - 101, San Borja, Lima";
const ORIGINAL_SITE = "https://libbera.com.pe";
const CONTACT_PROPOSAL_EMAIL = "gatodurmiendo1342@gmail.com";

const MEDIA = {
  logo: "/images/propuestas/real/libbera-psicologia/logo.png",
  equipo: "/images/propuestas/real/libbera-psicologia/equipo.webp",
  ayrton: "/images/propuestas/real/libbera-psicologia/doc-ayrton.webp",
  andrea: "/images/propuestas/real/libbera-psicologia/doc-andrea.webp",
  claudia: "/images/propuestas/real/libbera-psicologia/doc-claudia.webp",
  erick: "/images/propuestas/real/libbera-psicologia/doc-erick.webp",
} as const;

const DISPLAY_FONT = {
  fontFamily: "var(--font-fraunces), Georgia, serif",
  fontVariationSettings: '"SOFT" 70, "WONK" 0',
} as const;

const BODY_FONT = {
  fontFamily: "var(--font-dm-sans), system-ui, sans-serif",
} as const;

const MONO_FONT = {
  fontFamily: "var(--font-mono), ui-monospace, monospace",
} as const;

const CALM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const NAV_LINKS = [
  { label: "Programas", href: "#programas" },
  { label: "Equipo", href: "#equipo" },
  { label: "Para familias", href: "#familias" },
  { label: "Admisión", href: "#admision" },
] as const;

const MOBILE_NAV_LINKS = [
  { label: "Programas", href: "#programas" },
  { label: "Para familias", href: "#familias" },
  { label: "Equipo", href: "#equipo" },
  { label: "Admisión", href: "#admision" },
  { label: "Consultas", href: "#orientacion" },
] as const;

const MODALITIES: readonly ModalityOption[] = [
  {
    id: "san-borja",
    tabLabel: "Presencial San Borja",
    label: "Presencial en San Borja",
    badge: "Consultorios reservados",
    headline: "Un espacio tranquilo, privado y cercano en Lima",
    description:
      "Atendemos en consultorios individuales y salas de orientación familiar en San Borja, diseñados para conversar sin interrupciones ni apuros. Ideal si valoras el encuentro cara a cara en un entorno sereno.",
    schedule: "Lunes a domingo, los 365 días del año · Con cita previa",
    environment: "Consultorios privados, iluminación cálida y acceso discreto en zona residencial.",
    privacyNote:
      "Ingreso y agenda confidencial: tus datos de consulta solo se usan para coordinar tu cita.",
    locationMeta: ADDRESS_FULL,
    durationNote: "Primera entrevista de orientación y evaluación diagnóstica",
    idealFor: [
      "Quienes desean un entorno presencial fuera de la rutina diaria.",
      "Evaluaciones iniciales para adolescentes, parejas o familias.",
      "Coordinación previa cuando se evalúa internamiento en sede Mala.",
    ],
    surfaceBg: "bg-[#F0F8FA]",
    borderAccent: "border-[#0E83A4]/25",
    accentBg: "bg-[#0E83A4]",
    accentText: "text-[#0B6B87]",
    ctaBg: "bg-[#0E83A4]",
    ctaHover: "hover:bg-[#0B6B87]",
    ctaInk: "text-[#FEFEFE]",
    badgeBg: "bg-[#D9EEF4]",
    badgeText: "text-[#0B6B87]",
  },
  {
    id: "virtual",
    tabLabel: "Sesión Virtual",
    label: "Sesión virtual confidencial",
    badge: "Desde cualquier lugar",
    headline: "Continuidad terapéutica sin traslados ni distancias",
    description:
      "Conéctate por videollamada privada desde casa, otra región del Perú o el exterior. Mantenemos el mismo estándar clínico, la cercanía humana y el seguimiento constante que en sede presencial.",
    schedule: "Disponibilidad los 365 días del año · Horarios flexibles",
    environment: "Sala de videollamada privada, estable y sin registros públicos.",
    privacyNote:
      "Te recomendamos un espacio donde puedas hablar con tranquilidad; no grabamos tus sesiones.",
    locationMeta: "Conexión en línea · Perú y exterior",
    durationNote: "Enlace privado enviado minutos antes de cada sesión",
    idealFor: [
      "Personas con agendas exigentes o dificultad para trasladarse a San Borja.",
      "Pacientes que residen en provincia o fuera del país.",
      "Primer acercamiento de baja fricción antes de pasar a presencial.",
    ],
    surfaceBg: "bg-[#F3F3FB]",
    borderAccent: "border-[#5A5CA6]/28",
    accentBg: "bg-[#5A5CA6]",
    accentText: "text-[#45478C]",
    ctaBg: "bg-[#5A5CA6]",
    ctaHover: "hover:bg-[#45478C]",
    ctaInk: "text-[#FEFEFE]",
    badgeBg: "bg-[#E2E3F5]",
    badgeText: "text-[#45478C]",
  },
  {
    id: "mala",
    tabLabel: "Evaluación Sede Mala",
    label: "Evaluación residencial en sede Mala",
    badge: "Internamiento · Adicciones",
    headline: "Contención residencial acompañada junto a la familia",
    description:
      "Cuando una conducta de dependencia requiere un entorno protegido lejos del estrés cotidiano, nuestro equipo de San Borja realiza una evaluación previa para definir si la sede Mala es el camino adecuado.",
    schedule: "Coordinación de admisión los 365 días vía San Borja o virtual",
    environment: "Sede residencial orientada a procesos de recuperación en adicciones.",
    privacyNote:
      "Tratamiento respetuoso, confidencial y con acompañamiento paralelo para el entorno familiar.",
    locationMeta: "Sede Mala · Previa evaluación vía San Borja",
    durationNote: "Paso inicial: conversación diagnóstica con la familia o el paciente",
    idealFor: [
      "Familias que buscan orientación ante consumo persistente o recaídas.",
      "Personas que requieren un entorno estructurado de contención terapéutica.",
      "Transición cuidada entre internamiento y seguimiento ambulatorio.",
    ],
    surfaceBg: "bg-[#E6EFC8]/70",
    borderAccent: "border-[#23264A]/20",
    accentBg: "bg-[#23264A]",
    accentText: "text-[#23264A]",
    ctaBg: "bg-[#23264A]",
    ctaHover: "hover:bg-[#191C3A]",
    ctaInk: "text-[#FEFEFE]",
    badgeBg: "bg-[#B8D25A]/45",
    badgeText: "text-[#23264A]",
  },
] as const;

const MODALITY_SHORT_LABELS: Record<ModalityId, string> = {
  "san-borja": "San Borja",
  virtual: "Virtual",
  mala: "Sede Mala",
};

const PROGRAMS: readonly ProgramItem[] = [
  {
    id: "adicciones",
    index: "01",
    title: "Adicciones",
    shortTitle: "Adicciones",
    symptomPrompt: "Siento que perdí el control sobre un consumo o me preocupa un ser querido.",
    tag: "Ambulatorio e internamiento",
    summary:
      "Acompañamiento respetuoso frente a dependencias con o sin sustancia. Evaluamos con serenidad si resulta más conveniente un seguimiento ambulatorio en San Borja o virtual, o una coordinación residencial en sede Mala.",
    clinicalApproach: [
      "Evaluación individual del nivel de riesgo y motivaciones de cambio.",
      "Plan ambulatorio o coordinación de internamiento en sede Mala según criterio clínico.",
      "Acompañamiento paralelo para orientar y sostener a la familia.",
    ],
    whoCanAsk: "Puede iniciar la persona directamente o un familiar en búsqueda de guía.",
    modalities: ["san-borja", "virtual", "mala"],
    accentHex: "#0E83A4",
    iconBg: "bg-[#D9EEF4]",
    iconText: "text-[#0B6B87]",
    icon: "waves",
  },
  {
    id: "dbt",
    index: "02",
    title: "Terapia DBT y TLP",
    shortTitle: "Terapia DBT y TLP",
    symptomPrompt: "Las emociones se sienten muy intensas y me cuesta recuperar la calma.",
    tag: "Regulación emocional · Borderline",
    summary:
      "Terapia dialéctico-conductual estructurada para fortalecer la regulación emocional, la tolerancia al malestar y el cuidado de los vínculos, especialmente útil en procesos relacionados con el trastorno límite de la personalidad (TLP).",
    clinicalApproach: [
      "Herramientas prácticas de atención plena y manejo de crisis emocionales.",
      "Estrategias de comunicación afectiva para disminuir conflictos en vínculos.",
      "Ritmo estructurado enfocado en estabilidad y autonomía progresiva.",
    ],
    whoCanAsk: "Jóvenes, adultos y familiares que desean comprender el proceso DBT.",
    modalities: ["san-borja", "virtual"],
    accentHex: "#5A5CA6",
    iconBg: "bg-[#E2E3F5]",
    iconText: "text-[#45478C]",
    icon: "compass",
  },
  {
    id: "tca",
    index: "03",
    title: "Anorexia y bulimia (TCA)",
    shortTitle: "Anorexia y bulimia",
    symptomPrompt: "La comida, la culpa o mi imagen corporal ocupan casi todo el día.",
    tag: "Trastornos alimentarios",
    summary:
      "Atención cuidadosa y libre de juicios para acompañar dificultades en la relación con la alimentación y la propia imagen, incluyendo procesos vinculados a anorexia y bulimia, integrando al entorno cuando aporta calma.",
    clinicalApproach: [
      "Exploración respetuosa de la función emocional detrás del vínculo con la comida.",
      "Trabajo coordinado para recuperar rutinas de autocuidado sin presión estética.",
      "Espacios de psicoeducación familiar para evitar dinámicas de culpa.",
    ],
    whoCanAsk: "Personas con malestar alimentario, adolescentes o madres y padres.",
    modalities: ["san-borja", "virtual"],
    accentHex: "#0E83A4",
    iconBg: "bg-[#D9EEF4]",
    iconText: "text-[#0B6B87]",
    icon: "sparkles",
  },
  {
    id: "ansiedad",
    index: "04",
    title: "Ansiedad, TOC y pánico",
    shortTitle: "Ansiedad, TOC y pánico",
    symptomPrompt: "Tengo pensamientos repetitivos, alerta constante o crisis de pánico.",
    tag: "Acompañamiento clínico",
    summary:
      "Sesiones tranquilas para comprender la ansiedad persistente, los rituales o pensamientos intrusivos del TOC y los ataques de pánico, construyendo herramientas cotidianas que devuelven descanso y seguridad.",
    clinicalApproach: [
      "Identificación de disparadores y mecanismos que mantienen el ciclo de alerta.",
      "Técnicas graduales para afrontar miedos, compulsiones y síntomas físicos.",
      "Acompañamiento cercano sin etiquetas rígidas ni apuros.",
    ],
    whoCanAsk: "Adultos y jóvenes que sienten saturación mental o episodios de miedo intenso.",
    modalities: ["san-borja", "virtual"],
    accentHex: "#5A5CA6",
    iconBg: "bg-[#E2E3F5]",
    iconText: "text-[#45478C]",
    icon: "activity",
  },
  {
    id: "pareja",
    index: "05",
    title: "Terapia de pareja",
    shortTitle: "Terapia de pareja",
    symptomPrompt: "Nos cuesta escucharnos sin discutir o queremos reconstruir la confianza.",
    tag: "Vínculos y comunicación",
    summary:
      "Un espacio neutral para ambos, pensado para mejorar la escucha, transitar momentos de crisis o distancia emocional y tomar decisiones conscientes con respeto mutuo.",
    clinicalApproach: [
      "Mediación calmada para identificar patrones repetitivos de discusión.",
      "Acuerdos realistas de convivencia, límites y cuidado afectivo.",
      "Enfoque imparcial que prioriza el bienestar emocional de ambas partes.",
    ],
    whoCanAsk: "Parejas en cualquier etapa que buscan fortalecer o redefinir su relación.",
    modalities: ["san-borja", "virtual"],
    accentHex: "#57BFDC",
    iconBg: "bg-[#DCF1F7]",
    iconText: "text-[#0B6B87]",
    icon: "heart",
  },
  {
    id: "familiar",
    index: "06",
    title: "Asesoría familiar",
    shortTitle: "Asesoría familiar",
    symptomPrompt: "No sabemos cómo poner límites ni cómo ayudar en casa sin lastimarnos.",
    tag: "Guía para seres queridos",
    summary:
      "Orientación específica para madres, padres, parejas y hermanos que atraviesan situaciones complejas con un ser querido, brindando contención, pautas claras y acuerdos saludables.",
    clinicalApproach: [
      "Orientación práctica incluso si el familiar aún no desea iniciar terapia.",
      "Revisión de límites afectivos y estrategias para prevenir el desgaste del cuidador.",
      "Red de comunicación clara con el equipo clínico durante todo el proceso.",
    ],
    whoCanAsk: "Cualquier integrante del hogar que necesite contención y herramientas.",
    modalities: ["san-borja", "virtual", "mala"],
    accentHex: "#7E9A2E",
    iconBg: "bg-[#E6EFC8]",
    iconText: "text-[#23264A]",
    icon: "users",
  },
  {
    id: "adolescentes",
    index: "07",
    title: "Psicología para adolescentes",
    shortTitle: "Adolescentes",
    symptomPrompt: "Noté cambios bruscos de ánimo, aislamiento o dificultades escolares.",
    tag: "Etapa adolescente",
    summary:
      "Acompañamiento cercano y libre de señalamientos para adolescentes que enfrentan presión social, inseguridad, desregulación emocional o cambios familiares, manteniendo una alianza respetuosa con sus padres.",
    clinicalApproach: [
      "Entorno seguro donde el adolescente se siente escuchado sin ser juzgado.",
      "Coordinación respetuosa de confidencialidad junto con madres o padres.",
      "Fomento de autoestima, toma de decisiones y hábitos saludables.",
    ],
    whoCanAsk: "Padres, tutores o adolescentes acompañados de un adulto responsable.",
    modalities: ["san-borja", "virtual"],
    accentHex: "#5A5CA6",
    iconBg: "bg-[#E2E3F5]",
    iconText: "text-[#45478C]",
    icon: "shield",
  },
  {
    id: "talleres",
    index: "08",
    title: "Talleres y grupos terapéuticos",
    shortTitle: "Talleres y grupos",
    symptomPrompt: "Me ayudaría aprender herramientas junto a otras personas en un entorno guiado.",
    tag: "Aprendizaje compartido",
    summary:
      "Espacios grupales facilitados por psicólogos clínicos para practicar regulación emocional, habilidades sociales y prevención de recaídas, compartiendo experiencias en un clima de respeto y confidencialidad.",
    clinicalApproach: [
      "Sesiones prácticas con foco en habilidades concretas para la vida diaria.",
      "Grupos reducidos con acompañamiento profesional continuo.",
      "Alternativa complementaria al proceso terapéutico individual o familiar.",
    ],
    whoCanAsk: "Pacientes activos o personas que desean consultar próximas fechas.",
    modalities: ["san-borja", "virtual"],
    accentHex: "#7E9A2E",
    iconBg: "bg-[#E6EFC8]",
    iconText: "text-[#23264A]",
    icon: "calendar",
  },
] as const;

const TEAM_MEMBERS: readonly TeamMember[] = [
  {
    id: "ayrton",
    name: "Ayrton Blas López",
    role: "Psicólogo clínico",
    photo: MEDIA.ayrton,
    alt: "Retrato de Ayrton Blas López, psicólogo clínico de Libbera Centro Psicológico",
    bio: "Acompañamiento sereno y estructurado orientado a comprender procesos emocionales complejos y sostener cambios reales en el día a día.",
    tags: ["Regulación emocional", "Adicciones"],
    suggestedProgram: "adicciones",
    accentBar: "bg-[#0E83A4]",
    tagBg: "bg-[#D9EEF4]",
    tagText: "text-[#0B6B87]",
  },
  {
    id: "andrea",
    name: "Andrea Coronel Carrasco",
    role: "Psicóloga clínica",
    photo: MEDIA.andrea,
    alt: "Retrato de Andrea Coronel Carrasco, psicóloga clínica de Libbera Centro Psicológico",
    bio: "Escucha empática y cercana para procesos vinculados al autocuidado, la ansiedad cotidiana y la construcción de hábitos afectivos saludables.",
    tags: ["Conducta alimentaria", "Ansiedad"],
    suggestedProgram: "tca",
    accentBar: "bg-[#5A5CA6]",
    tagBg: "bg-[#E2E3F5]",
    tagText: "text-[#45478C]",
  },
  {
    id: "claudia",
    name: "Claudia Díaz Ávila",
    role: "Psicóloga clínica",
    photo: MEDIA.claudia,
    alt: "Retrato de Claudia Díaz Ávila, psicóloga clínica de Libbera Centro Psicológico",
    bio: "Enfoque respetuoso centrado en fortalecer los vínculos familiares, la comunicación en pareja y la estabilidad emocional sin juicios.",
    tags: ["Familia y pareja", "Terapia DBT"],
    suggestedProgram: "familiar",
    accentBar: "bg-[#57BFDC]",
    tagBg: "bg-[#DCF1F7]",
    tagText: "text-[#0B6B87]",
  },
  {
    id: "erick",
    name: "Erick Lévano Yaranga",
    role: "Psicólogo clínico",
    photo: MEDIA.erick,
    alt: "Retrato de Erick Lévano Yaranga, psicólogo clínico de Libbera Centro Psicológico",
    bio: "Orientación clara y práctica para adolescentes y adultos que atraviesan estrés sostenido, pánico o etapas de transición personal.",
    tags: ["Adolescentes", "TOC y pánico"],
    suggestedProgram: "adolescentes",
    accentBar: "bg-[#B8D25A]",
    tagBg: "bg-[#E6EFC8]",
    tagText: "text-[#23264A]",
  },
] as const;

const RECIPIENTS: readonly {
  id: RecipientId;
  label: string;
  helper: string;
}[] = [
  {
    id: "mi",
    label: "Para mí",
    helper: "Busco un espacio privado para conversar a mi propio ritmo.",
  },
  {
    id: "pareja",
    label: "Para mi pareja",
    helper: "Queremos orientación para cuidar o reconstruir nuestro vínculo.",
  },
  {
    id: "familia",
    label: "Para mi familia o hijo",
    helper: "Necesito guía para acompañar a un hijo, adolescente o ser querido.",
  },
] as const;

const SCHEDULES: readonly ScheduleOption[] = [
  { id: "manana", label: "Por la mañana", detail: "Primera mitad del día" },
  { id: "tarde", label: "Por la tarde", detail: "Entre mediodía y 6 p. m." },
  { id: "noche", label: "Noche / Flexible", detail: "Después de la jornada" },
  { id: "finde", label: "Fin de semana o feriado", detail: "Atendemos los 365 días" },
] as const;

const ADMISSION_STEPS = [
  {
    number: "01",
    title: "Contacto confidencial",
    description:
      "Nos escribes por WhatsApp, correo o llamada. Escuchamos lo esencial de tu consulta sin formularios extensos ni presiones.",
    meta: "Mismo día · 365 días",
    color: "bg-[#0E83A4]",
  },
  {
    number: "02",
    title: "Evaluación diagnóstica",
    description:
      "Coordinamos una primera sesión en San Borja o virtual para comprender el contexto, las necesidades y la red de apoyo disponible.",
    meta: "Presencial o en línea",
    color: "bg-[#5A5CA6]",
  },
  {
    number: "03",
    title: "Plan terapéutico a medida",
    description:
      "Definimos contigo el enfoque, la frecuencia, el profesional indicado y si corresponde acompañamiento familiar o evaluación en sede Mala.",
    meta: "Ritmo respetuoso",
    color: "bg-[#23264A]",
  },
] as const;

function ProgramGlyph({
  kind,
  className,
}: {
  kind: ProgramItem["icon"];
  className?: string;
}) {
  switch (kind) {
    case "waves":
      return <Waves className={className} aria-hidden="true" />;
    case "compass":
      return <Compass className={className} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
    case "activity":
      return <Activity className={className} aria-hidden="true" />;
    case "heart":
      return <HeartHandshake className={className} aria-hidden="true" />;
    case "users":
      return <Users className={className} aria-hidden="true" />;
    case "shield":
      return <ShieldCheck className={className} aria-hidden="true" />;
    case "calendar":
      return <Calendar className={className} aria-hidden="true" />;
  }
}

function ModalityGlyph({
  id,
  className,
}: {
  id: ModalityId;
  className?: string;
}) {
  if (id === "san-borja") {
    return <MapPin className={className} aria-hidden="true" />;
  }
  if (id === "virtual") {
    return <Video className={className} aria-hidden="true" />;
  }
  return <Home className={className} aria-hidden="true" />;
}

/**
 * 60fps HTML5 <canvas> rendering crisp layered sine/oceanic breathing curves
 * in turquoise (#57BFDC), periwinkle (#5A5CA6), and lime (#B8D25A) alpha strokes.
 * Zero blurry glow orbs — pure vector curves with gentle pointer parallax.
 */
function BreathingWaveCanvas({
  pointerRef,
}: {
  pointerRef: MutableRefObject<{ x: number; y: number }>;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let startTime = performance.now();
    const smoothPointer = { x: 0, y: 0 };

    const waveConfigs = [
      {
        baseY: 0.72,
        amp: 26,
        freq: 0.0046,
        speed: 0.00042,
        phase: 0.2,
        color: "rgba(87, 191, 220, 0.26)",
        fill: "rgba(14, 131, 164, 0.07)",
        lineWidth: 1.5,
        parallax: 16,
      },
      {
        baseY: 0.64,
        amp: 20,
        freq: 0.0054,
        speed: -0.00032,
        phase: 1.8,
        color: "rgba(90, 92, 166, 0.34)",
        fill: "rgba(90, 92, 166, 0.06)",
        lineWidth: 1.3,
        parallax: 22,
      },
      {
        baseY: 0.79,
        amp: 30,
        freq: 0.0038,
        speed: 0.00028,
        phase: 3.1,
        color: "rgba(184, 210, 90, 0.26)",
        fill: "rgba(184, 210, 90, 0.035)",
        lineWidth: 1.35,
        parallax: 12,
      },
      {
        baseY: 0.54,
        amp: 16,
        freq: 0.0062,
        speed: 0.00024,
        phase: 4.5,
        color: "rgba(87, 191, 220, 0.14)",
        fill: null,
        lineWidth: 1,
        parallax: 28,
      },
      {
        baseY: 0.85,
        amp: 22,
        freq: 0.0051,
        speed: -0.00038,
        phase: 0.9,
        color: "rgba(87, 191, 220, 0.22)",
        fill: "rgba(87, 191, 220, 0.035)",
        lineWidth: 1.15,
        parallax: 9,
      },
      {
        baseY: 0.34,
        amp: 14,
        freq: 0.0041,
        speed: 0.0002,
        phase: 2.3,
        color: "rgba(90, 92, 166, 0.2)",
        fill: null,
        lineWidth: 0.95,
        parallax: 24,
      },
      {
        baseY: 0.44,
        amp: 18,
        freq: 0.0034,
        speed: -0.00018,
        phase: 5.2,
        color: "rgba(184, 210, 90, 0.13)",
        fill: null,
        lineWidth: 0.95,
        parallax: 20,
      },
      {
        baseY: 0.22,
        amp: 10,
        freq: 0.0049,
        speed: 0.00016,
        phase: 1.1,
        color: "rgba(87, 191, 220, 0.11)",
        fill: null,
        lineWidth: 0.85,
        parallax: 30,
      },
    ] as const;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (elapsed: number) => {
      ctx.clearRect(0, 0, width, height);

      // Gentle inhale/exhale amplitude cadence (~7.5s cycle)
      const breath = 0.82 + 0.18 * Math.sin(elapsed * 0.00084);
      const step = width < 640 ? 18 : 14;

      for (let w = 0; w < waveConfigs.length; w++) {
        const cfg = waveConfigs[w];
        const centerY =
          height * cfg.baseY + smoothPointer.y * cfg.parallax;
        const phaseOffset =
          elapsed * cfg.speed +
          cfg.phase +
          smoothPointer.x * (0.45 + w * 0.06);

        ctx.beginPath();
        for (let x = -step; x <= width + step; x += step) {
          const y =
            centerY +
            Math.sin(x * cfg.freq + phaseOffset) * cfg.amp * breath +
            Math.sin(x * cfg.freq * 1.9 - phaseOffset * 0.65) *
              (cfg.amp * 0.34) *
              breath;
          if (x === -step) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = cfg.lineWidth;
        ctx.stroke();

        if (cfg.fill) {
          ctx.lineTo(width + step, height + 10);
          ctx.lineTo(-step, height + 10);
          ctx.closePath();
          ctx.fillStyle = cfg.fill;
          ctx.fill();
        }
      }
    };

    const render = (now: number) => {
      const elapsed = now - startTime;
      smoothPointer.x += (pointerRef.current.x - smoothPointer.x) * 0.045;
      smoothPointer.y += (pointerRef.current.y - smoothPointer.y) * 0.045;
      drawFrame(elapsed);
      rafId = window.requestAnimationFrame(render);
    };

    resize();
    startTime = performance.now();

    if (prefersReduced) {
      drawFrame(0);
    } else {
      rafId = window.requestAnimationFrame(render);
    }

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
            if (prefersReduced) {
              drawFrame(0);
            }
          })
        : null;
    if (observer && canvas.parentElement) {
      observer.observe(canvas.parentElement);
    } else {
      window.addEventListener("resize", resize);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      if (observer) {
        observer.disconnect();
      } else {
        window.removeEventListener("resize", resize);
      }
    };
  }, [pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

function buildOrientationSummary(params: {
  recipient: RecipientId;
  modality: ModalityId;
  focusArea: FocusAreaId;
  schedule: ScheduleId;
  preferredSpecialist: string | null;
  contactName: string;
  optionalNote: string;
}): OrientationSummary {
  const {
    recipient,
    modality,
    focusArea,
    schedule,
    preferredSpecialist,
    contactName,
    optionalNote,
  } = params;

  const modalityObj =
    MODALITIES.find((m) => m.id === modality) ?? MODALITIES[0];
  const scheduleObj =
    SCHEDULES.find((s) => s.id === schedule) ?? SCHEDULES[0];
  const programObj =
    focusArea === "abierta"
      ? null
      : PROGRAMS.find((p) => p.id === focusArea) ?? null;

  const recipientPhrase =
    recipient === "mi"
      ? "para mí"
      : recipient === "pareja"
        ? "para mi pareja y yo"
        : "para mi familia o un hijo/familiar";

  const areaPhrase = programObj
    ? `el área de ${programObj.title}`
    : "una primera conversación de orientación general";

  const modalityPhrase =
    modality === "san-borja"
      ? "de forma presencial en San Borja"
      : modality === "virtual"
        ? "en sesión virtual"
        : "para evaluar la modalidad residencial en sede Mala";

  const nameClean = contactName.trim();
  const noteClean = optionalNote.trim();

  const intro = nameClean
    ? `Hola, equipo de Libbera. Soy ${nameClean}.`
    : "Hola, equipo de Libbera.";

  const specialistLine = preferredSpecialist
    ? ` Si hubiera disponibilidad, me gustaría consultar por orientación con ${preferredSpecialist}.`
    : "";

  const noteLine = noteClean ? ` Detalle breve: ${noteClean}.` : "";

  const message = `${intro} Quisiera solicitar orientación confidencial ${recipientPhrase}, ${modalityPhrase}, respecto a ${areaPhrase}. Prefiero conversar en horario: ${scheduleObj.label.toLowerCase()}.${specialistLine}${noteLine} Gracias por indicarme los próximos pasos. (Ref.: ${REFERENCE_CODE})`;

  const subject = `Orientación confidencial · ${modalityObj.tabLabel} (${REFERENCE_CODE})`;
  const mailtoHref = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(message)}`;
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    message
  )}`;

  const nextStep =
    modality === "mala"
      ? "El equipo de admisión en San Borja te propondrá una entrevista previa confidencial para resolver tus dudas y confirmar si el programa residencial en sede Mala responde a tu situación."
      : modality === "virtual"
        ? "Recibirás opciones de horario y un enlace privado para tu primera sesión en línea, sin necesidad de traslados ni trámites extensos."
        : "Coordinaremos contigo una primera cita reservada en Jr. Gozzoli Norte 654 - 101, San Borja, para escuchar tu consulta con calma.";

  const reassuranceNote =
    recipient === "familia"
      ? "No necesitas tener todas las respuestas ni convencer a nadie hoy: empezar por orientar a la familia ya es un paso muy valioso."
      : recipient === "pareja"
        ? "Si aún tienen dudas sobre cómo iniciar juntos, podemos resolver sus inquietudes en una breve orientación previa."
        : "Escribir para preguntar no te compromete a ningún tratamiento. El objetivo es que encuentres el ritmo y acompañamiento que necesitas.";

  const malaNote =
    modality === "mala" &&
    focusArea !== "adicciones" &&
    focusArea !== "familiar" &&
    focusArea !== "abierta"
      ? "Nota orientativa: el internamiento en sede Mala se enfoca en programas de adicciones. Para esta área, nuestro equipo suele recomendar iniciar de forma ambulatoria en San Borja o en modalidad virtual."
      : null;

  const headline =
    recipient === "mi"
      ? "Un primer paso diseñado a tu ritmo"
      : recipient === "pareja"
        ? "Guía inicial para cuidar su vínculo"
        : "Orientación serena para apoyar en familia";

  return {
    headline,
    nextStep,
    reassuranceNote,
    malaNote,
    subject,
    message,
    whatsappHref,
    mailtoHref,
  };
}

export function LibberaPsicologiaProposal() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeModalityTab, setActiveModalityTab] =
    useState<ModalityId>("san-borja");
  const [expandedProgram, setExpandedProgram] =
    useState<ProgramId>("adicciones");

  const [wizardStep, setWizardStep] = useState<WizardStepId>(1);
  const [recipient, setRecipient] = useState<RecipientId>("mi");
  const [focusArea, setFocusArea] = useState<FocusAreaId>("ansiedad");
  const [wizardModality, setWizardModality] =
    useState<ModalityId>("san-borja");
  const [schedule, setSchedule] = useState<ScheduleId>("tarde");
  const [preferredSpecialist, setPreferredSpecialist] = useState<string | null>(
    null
  );
  const [contactName, setContactName] = useState("");
  const [optionalNote, setOptionalNote] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle"
  );

  const copyTimerRef = useRef<number | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const teamFloatY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const teamScale = useTransform(scrollYProgress, [0, 1], [1, 1.03]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const currentModality =
    MODALITIES.find((m) => m.id === activeModalityTab) ?? MODALITIES[0];

  const orientation = useMemo(
    () =>
      buildOrientationSummary({
        recipient,
        modality: wizardModality,
        focusArea,
        schedule,
        preferredSpecialist,
        contactName,
        optionalNote,
      }),
    [
      recipient,
      wizardModality,
      focusArea,
      schedule,
      preferredSpecialist,
      contactName,
      optionalNote,
    ]
  );

  const wizardModalityObj =
    MODALITIES.find((m) => m.id === wizardModality) ?? MODALITIES[0];
  const wizardScheduleObj =
    SCHEDULES.find((s) => s.id === schedule) ?? SCHEDULES[0];
  const wizardProgramLabel =
    focusArea === "abierta"
      ? "Aún prefiero no definirlo"
      : PROGRAMS.find((p) => p.id === focusArea)?.shortTitle ?? "Orientación";

  function scrollToId(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleSelectModalityToWizard(id: ModalityId) {
    setWizardModality(id);
    setCopyState("idle");
    setWizardStep(2);
    scrollToId("orientacion");
  }

  function handleToggleProgram(id: ProgramId) {
    setExpandedProgram(id);
    setFocusArea(id);
    setCopyState("idle");
  }

  function handleSendProgramToWizard(id: ProgramId) {
    setFocusArea(id);
    if (id === "pareja") {
      setRecipient("pareja");
    } else if (id === "familiar" || id === "adolescentes") {
      setRecipient("familia");
    }
    setCopyState("idle");
    setWizardStep(2);
    scrollToId("orientacion");
  }

  function handleSelectSpecialist(member: TeamMember) {
    setPreferredSpecialist(member.name);
    setFocusArea(member.suggestedProgram);
    setCopyState("idle");
    setWizardStep(3);
    scrollToId("orientacion");
  }

  function handleHeroPointerMove(e: React.MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;
  }

  function handleHeroPointerLeave() {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  }

  function handleCopyMessage() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      navigator.clipboard
        .writeText(orientation.message)
        .then(() => {
          setCopyState("copied");
          copyTimerRef.current = window.setTimeout(() => {
            setCopyState("idle");
          }, 2600);
        })
        .catch(() => {
          setCopyState("error");
          copyTimerRef.current = window.setTimeout(() => {
            setCopyState("idle");
          }, 3200);
        });
      return;
    }

    setCopyState("error");
    copyTimerRef.current = window.setTimeout(() => {
      setCopyState("idle");
    }, 3200);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full overflow-x-clip bg-[#FEFEFE] text-[#1F2436] selection:bg-[#0E83A4] selection:text-[#FEFEFE]"
        style={BODY_FONT}
      >
        {/* 1. Top Utility Strip (#0E83A4) + Deep Navy Sticky Navbar (#23264A) */}
        <div className="w-full bg-[#0E83A4] text-[#FEFEFE]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-[12px] font-medium leading-snug sm:justify-between sm:px-8 sm:text-[12.5px]">
            <p className="inline-flex items-center gap-2">
              <span
                className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#B8D25A]"
                aria-hidden="true"
              />
              <span>Presencial en San Borja y virtual · Citas los 365 días</span>
            </p>
            <a
              href={PHONE_HREF}
              className="inline-flex items-center gap-1.5 underline decoration-[#FEFEFE]/55 underline-offset-4 transition-colors hover:text-[#E6EFC8]"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{PHONE_DISPLAY}</span>
            </a>
          </div>
        </div>

        <header
          className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
            scrolled
              ? "border-b border-[#57BFDC]/20 bg-[#23264A]/95 backdrop-blur-md shadow-sm shadow-[#151733]/25"
              : "border-b border-[#FEFEFE]/10 bg-[#23264A]"
          }`}
        >
          <div className="mx-auto flex h-[74px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
            <a
              href="#inicio"
              className="flex shrink-0 items-center rounded-md py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#57BFDC]"
              aria-label="Libbera Centro Psicológico — Inicio"
            >
              <img
                src={MEDIA.logo}
                alt="Libbera Centro Psicológico — Una nueva forma de vida"
                width={225}
                height={90}
                className="h-10 w-auto object-contain brightness-[1.12] sm:h-11"
              />
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-7 md:flex"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[14px] font-medium text-[#DDE3F4] transition-colors duration-200 hover:text-[#57BFDC] focus:outline-none focus-visible:underline underline-offset-8"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#orientacion"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#B8D25A] px-5 py-2 text-[13.5px] font-semibold text-[#23264A] transition-colors duration-200 hover:bg-[#C6DD6E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#57BFDC] focus-visible:ring-offset-2 focus-visible:ring-offset-[#23264A]"
              >
                <span>Te ayudamos a elegir</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#57BFDC]/35 bg-[#1B1E3D] text-[#FEFEFE] transition-colors hover:border-[#B8D25A] hover:text-[#B8D25A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#57BFDC] md:hidden"
              aria-expanded={mobileMenuOpen}
              aria-controls="libbera-mobile-nav"
              aria-label={
                mobileMenuOpen
                  ? "Cerrar menú de navegación"
                  : "Abrir menú de navegación"
              }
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
                id="libbera-mobile-nav"
                aria-label="Navegación móvil"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: CALM_EASE }}
                className="border-t border-[#57BFDC]/20 bg-[#1D2040] px-5 pb-6 pt-3 md:hidden"
              >
                <div className="flex flex-col divide-y divide-[#FEFEFE]/10">
                  {MOBILE_NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[48px] items-center justify-between py-2 text-[15.5px] font-medium text-[#FEFEFE] transition-colors hover:text-[#57BFDC]"
                    >
                      <span>{link.label}</span>
                      <ArrowRight
                        className="h-4 w-4 text-[#57BFDC]"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>

                <a
                  href="#orientacion"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#B8D25A] px-5 py-3 text-[14.5px] font-semibold text-[#23264A] transition-colors hover:bg-[#C6DD6E]"
                >
                  <span>Te ayudamos a elegir</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <p
                  className="mt-4 text-center text-[11px] uppercase tracking-[0.14em] text-[#B8C2DE]"
                  style={MONO_FONT}
                >
                  {ADDRESS_SHORT} · 365 días
                </p>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        {/* 2. Living Breathing-Wave Canvas Hero (#23264A) */}
        <section
          id="inicio"
          ref={heroRef}
          onMouseMove={handleHeroPointerMove}
          onMouseLeave={handleHeroPointerLeave}
          className="relative isolate overflow-x-clip bg-[#23264A] text-[#FEFEFE]"
        >
          <BreathingWaveCanvas pointerRef={pointerRef} />

          <div className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: CALM_EASE }}
                className="lg:col-span-6"
              >
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#57BFDC]/35 bg-[#1B1E3D]/75 px-3.5 py-1.5 backdrop-blur-sm">
                  <span
                    className="h-2 w-2 rounded-full bg-[#B8D25A]"
                    aria-hidden="true"
                  />
                  <span
                    className="text-[11px] uppercase tracking-[0.14em] text-[#D3F0F8]"
                    style={MONO_FONT}
                  >
                    Libbera Centro Psicológico · Lima
                  </span>
                </div>

                <h1
                  className="mt-6 text-[2.25rem] font-normal leading-[1.09] tracking-[-0.025em] text-[#FEFEFE] sm:text-[3.05rem] lg:text-[3.4rem]"
                  style={DISPLAY_FONT}
                >
                  Acompañamiento psicológico especializado,{" "}
                  <span className="italic text-[#57BFDC]">sin juicios</span> y
                  los 365 días.
                </h1>

                <p className="mt-5 max-w-[50ch] text-[15.5px] leading-[1.72] text-[#D4DBEE] sm:text-[16.5px]">
                  Un lugar sereno y confidencial para personas, parejas y
                  familias. Elige con tranquilidad entre atención presencial en
                  San Borja, sesiones virtuales o evaluación previa para
                  internamiento en sede Mala.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToId("programas")}
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#B8D25A] px-6 py-3 text-[14.5px] font-semibold text-[#23264A] transition-colors duration-200 hover:bg-[#C6DD6E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#57BFDC] focus-visible:ring-offset-2 focus-visible:ring-offset-[#23264A]"
                  >
                    <span>¿Qué te preocupa hoy?</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToId("equipo")}
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-[#57BFDC]/45 bg-[#1B1E3D]/55 px-6 py-3 text-[14.5px] font-medium text-[#FEFEFE] transition-colors duration-200 hover:border-[#57BFDC] hover:bg-[#2A2F5C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#57BFDC]"
                  >
                    <span>Conocer al equipo</span>
                  </button>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#FEFEFE]/12 pt-6 text-[13px] text-[#C8D0E7]">
                  <span className="inline-flex items-center gap-2">
                    <Lock
                      className="h-3.5 w-3.5 text-[#57BFDC]"
                      aria-hidden="true"
                    />
                    <span>Confidencialidad desde el primer paso</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Clock
                      className="h-3.5 w-3.5 text-[#B8D25A]"
                      aria-hidden="true"
                    />
                    <span>Atención todo el año</span>
                  </span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.78, delay: 0.1, ease: CALM_EASE }}
                style={{ y: teamFloatY }}
                className="lg:col-span-6"
              >
                <figure className="overflow-hidden rounded-[24px] border border-[#57BFDC]/28 bg-[#191C3A] p-2.5 shadow-2xl shadow-[#10122A]/45 sm:p-3">
                  <div className="aspect-[768/410] w-full overflow-hidden rounded-[16px] bg-[#2D3158]">
                    <motion.img
                      src={MEDIA.equipo}
                      alt="Equipo clínico de Libbera Centro Psicológico reunido en coordinación de casos"
                      loading="eager"
                      decoding="async"
                      style={{ scale: teamScale }}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <figcaption className="flex flex-col gap-3 px-2 pb-1 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[12.5px] leading-snug text-[#CFD6EA]">
                      Equipo clínico en coordinación de casos · Libbera
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className="inline-flex items-center rounded-full bg-[#0E83A4]/35 px-2.5 py-1 text-[10.5px] font-medium text-[#DFF5FB]"
                        style={MONO_FONT}
                      >
                        San Borja
                      </span>
                      <span
                        className="inline-flex items-center rounded-full bg-[#5A5CA6]/45 px-2.5 py-1 text-[10.5px] font-medium text-[#ECECFE]"
                        style={MONO_FONT}
                      >
                        Virtual
                      </span>
                      <span
                        className="inline-flex items-center rounded-full bg-[#B8D25A]/22 px-2.5 py-1 text-[10.5px] font-medium text-[#E6EFC8]"
                        style={MONO_FONT}
                      >
                        Sede Mala
                      </span>
                    </div>
                  </figcaption>
                </figure>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-[12.5px] text-[#C4CDE4]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin
                      className="h-3.5 w-3.5 text-[#57BFDC]"
                      aria-hidden="true"
                    />
                    <span>{ADDRESS_SHORT}</span>
                  </span>
                  <span style={MONO_FONT} className="text-[11px] uppercase tracking-[0.1em] text-[#B8D25A]">
                    Evaluación integral
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 3. Superlist-style Interactive Modality Switcher (#FEFEFE) */}
        <section
          id="modalidades"
          className="bg-[#FEFEFE] py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: CALM_EASE }}
              className="mx-auto max-w-2xl text-center"
            >
              <p
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#0B6B87]"
                style={MONO_FONT}
              >
                Modalidades de atención
              </p>
              <h2
                className="mt-3 text-[1.95rem] font-normal leading-[1.14] tracking-[-0.02em] text-[#23264A] sm:text-[2.5rem]"
                style={DISPLAY_FONT}
              >
                Elige cómo prefieres iniciar tu{" "}
                <span className="italic text-[#0E83A4]">acompañamiento</span>
              </h2>
              <p className="mt-3.5 text-[15.5px] leading-[1.68] text-[#465066]">
                Cada modalidad mantiene reserva profesional y un proceso claro.
                Alterna entre opciones para conocer horarios, entorno y para
                quién es ideal.
              </p>
            </motion.div>

            {/* Segmented Pill Switcher with layoutId */}
            <div className="mt-9 flex justify-center sm:mt-11">
              <div
                role="tablist"
                aria-label="Seleccionar modalidad de atención"
                className="inline-flex w-full max-w-[660px] flex-col gap-1.5 rounded-[22px] border border-[#23264A]/10 bg-[#F4F8FB] p-1.5 sm:w-auto sm:flex-row sm:rounded-full"
              >
                {MODALITIES.map((item) => {
                  const isActive = activeModalityTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveModalityTab(item.id)}
                      className={`relative inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13.5px] font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E83A4] ${
                        isActive
                          ? "text-[#FEFEFE]"
                          : "text-[#23264A] hover:text-[#0B6B87]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="libbera-modality-pill"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 34,
                          }}
                          className={`absolute inset-0 rounded-full ${item.accentBg}`}
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-2">
                        <ModalityGlyph
                          id={item.id}
                          className={`h-4 w-4 ${
                            isActive && item.id === "mala"
                              ? "text-[#B8D25A]"
                              : ""
                          }`}
                        />
                        <span>{item.tabLabel}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Modality detail panel */}
            <div className="mt-7 sm:mt-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentModality.id}
                  role="tabpanel"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: CALM_EASE }}
                  className={`grid grid-cols-1 gap-8 rounded-[26px] border p-6 sm:p-9 lg:grid-cols-12 lg:gap-10 lg:p-11 ${currentModality.surfaceBg} ${currentModality.borderAccent}`}
                >
                  <div className="lg:col-span-7">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-[0.1em] ${currentModality.badgeBg} ${currentModality.badgeText}`}
                      style={MONO_FONT}
                    >
                      {currentModality.badge}
                    </span>

                    <h3
                      className="mt-4 text-[1.65rem] font-normal leading-[1.2] tracking-[-0.015em] text-[#23264A] sm:text-[2rem]"
                      style={DISPLAY_FONT}
                    >
                      {currentModality.headline}
                    </h3>

                    <p className="mt-3.5 max-w-[56ch] text-[15.5px] leading-[1.72] text-[#353D54]">
                      {currentModality.description}
                    </p>

                    <div className="mt-6">
                      <p
                        className={`text-[11px] font-medium uppercase tracking-[0.14em] ${currentModality.accentText}`}
                        style={MONO_FONT}
                      >
                        Ideal para
                      </p>
                      <ul className="mt-3 space-y-2.5">
                        {currentModality.idealFor.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-[14.5px] leading-[1.6] text-[#2D354A]"
                          >
                            <span
                              className={`mt-1 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full ${currentModality.accentBg} text-[#FEFEFE]`}
                              aria-hidden="true"
                            >
                              <Check className="h-2.5 w-2.5" />
                            </span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleSelectModalityToWizard(currentModality.id)
                      }
                      className={`mt-8 inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 py-3 text-[14px] font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E83A4] focus-visible:ring-offset-2 ${currentModality.ctaBg} ${currentModality.ctaHover} ${currentModality.ctaInk}`}
                    >
                      <span>Elegir {currentModality.tabLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="h-full rounded-[20px] border border-[#23264A]/10 bg-[#FEFEFE] p-6 sm:p-7">
                      <p
                        className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#5C657D]"
                        style={MONO_FONT}
                      >
                        Ficha práctica
                      </p>

                      <dl className="mt-5 divide-y divide-[#23264A]/10 text-[14px]">
                        <div className="flex items-start gap-3 pb-4">
                          <Clock
                            className={`mt-0.5 h-4 w-4 shrink-0 ${currentModality.accentText}`}
                            aria-hidden="true"
                          />
                          <div>
                            <dt className="text-[12px] font-medium text-[#5C657D]">
                              Horario y citas
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#23264A]">
                              {currentModality.schedule}
                            </dd>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 py-4">
                          <MapPin
                            className={`mt-0.5 h-4 w-4 shrink-0 ${currentModality.accentText}`}
                            aria-hidden="true"
                          />
                          <div>
                            <dt className="text-[12px] font-medium text-[#5C657D]">
                              Ubicación o acceso
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#23264A]">
                              {currentModality.locationMeta}
                            </dd>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 py-4">
                          <Sparkles
                            className={`mt-0.5 h-4 w-4 shrink-0 ${currentModality.accentText}`}
                            aria-hidden="true"
                          />
                          <div>
                            <dt className="text-[12px] font-medium text-[#5C657D]">
                              Entorno
                            </dt>
                            <dd className="mt-0.5 text-[#353D54]">
                              {currentModality.environment}
                            </dd>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 pt-4">
                          <Lock
                            className={`mt-0.5 h-4 w-4 shrink-0 ${currentModality.accentText}`}
                            aria-hidden="true"
                          />
                          <div>
                            <dt className="text-[12px] font-medium text-[#5C657D]">
                              Privacidad
                            </dt>
                            <dd className="mt-0.5 text-[#353D54]">
                              {currentModality.privacyNote}
                            </dd>
                          </div>
                        </div>
                      </dl>

                      <p className="mt-5 rounded-[12px] bg-[#F4F8FB] px-4 py-3 text-[12.5px] leading-relaxed text-[#465066]">
                        {currentModality.durationNote}. La disponibilidad
                        definitiva se confirma por WhatsApp o teléfono.
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* 4. Interactive "¿Qué te preocupa en este momento?" Symptom & Program Grid (#F4F8FB) */}
        <section
          id="programas"
          className="border-y border-[#23264A]/8 bg-[#F4F8FB] py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: CALM_EASE }}
              className="flex flex-col justify-between gap-5 md:flex-row md:items-end"
            >
              <div className="max-w-2xl">
                <p
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#45478C]"
                  style={MONO_FONT}
                >
                  8 programas especializados
                </p>
                <h2
                  className="mt-3 text-[1.95rem] font-normal leading-[1.14] tracking-[-0.02em] text-[#23264A] sm:text-[2.5rem]"
                  style={DISPLAY_FONT}
                >
                  ¿Qué te preocupa en este{" "}
                  <span className="italic text-[#5A5CA6]">momento</span>?
                </h2>
              </div>
              <p className="max-w-md text-[15px] leading-[1.68] text-[#465066]">
                Toca el área que más se acerque a tu situación para leer cómo te
                acompañamos y pre-seleccionarla en la guía confidencial.
              </p>
            </motion.div>

            <div className="mt-10 grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:mt-12 lg:gap-5">
              {PROGRAMS.map((program) => {
                const isExpanded = expandedProgram === program.id;
                const isPreselected = focusArea === program.id;

                return (
                  <article
                    key={program.id}
                    className={`overflow-hidden rounded-[22px] border bg-[#FEFEFE] transition-all duration-200 ${
                      isExpanded
                        ? "border-[#0E83A4]/45 shadow-md shadow-[#23264A]/6"
                        : "border-[#23264A]/10 hover:border-[#0E83A4]/35"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleProgram(program.id)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-start justify-between gap-4 p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0E83A4] sm:p-6"
                    >
                      <div className="flex items-start gap-3.5 sm:gap-4">
                        <span
                          className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ${program.iconBg} ${program.iconText}`}
                        >
                          <ProgramGlyph
                            kind={program.icon}
                            className="h-5 w-5"
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="text-[10.5px] font-medium uppercase tracking-[0.13em] text-[#5C657D]"
                              style={MONO_FONT}
                            >
                              {program.index} · {program.tag}
                            </span>
                            {isPreselected && (
                              <span
                                className="inline-flex items-center gap-1 rounded-full bg-[#E6EFC8] px-2 py-0.5 text-[10px] font-medium text-[#23264A]"
                                style={MONO_FONT}
                              >
                                <Check className="h-2.5 w-2.5" aria-hidden="true" />
                                <span>En tu guía</span>
                              </span>
                            )}
                          </div>
                          <h3
                            className="mt-1.5 text-[1.35rem] font-normal leading-[1.22] tracking-[-0.015em] text-[#23264A] sm:text-[1.45rem]"
                            style={DISPLAY_FONT}
                          >
                            {program.title}
                          </h3>
                          <p className="mt-1.5 text-[14px] leading-[1.58] text-[#465066]">
                            “{program.symptomPrompt}”
                          </p>
                        </div>
                      </div>

                      <span
                        className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                          isExpanded
                            ? "rotate-180 border-[#0E83A4] bg-[#0E83A4] text-[#FEFEFE]"
                            : "border-[#23264A]/14 bg-[#F4F8FB] text-[#23264A]"
                        }`}
                        aria-hidden="true"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          key={`${program.id}-details`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.28, ease: CALM_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-[#23264A]/8 bg-[#FAFDFE] px-5 pb-6 pt-5 sm:px-6">
                            <p className="text-[14.5px] leading-[1.7] text-[#353D54]">
                              {program.summary}
                            </p>

                            <ul className="mt-4 space-y-2">
                              {program.clinicalApproach.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2.5 text-[13.5px] leading-[1.55] text-[#2D354A]"
                                >
                                  <span
                                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                                    style={{
                                      backgroundColor: program.accentHex,
                                    }}
                                    aria-hidden="true"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>

                            <p className="mt-4 text-[12.5px] leading-relaxed text-[#5C657D]">
                              <span className="font-medium text-[#23264A]">
                                Quién puede consultar:
                              </span>{" "}
                              {program.whoCanAsk}
                            </p>

                            <div className="mt-5 flex flex-col gap-3 border-t border-[#23264A]/8 pt-4 sm:flex-row sm:items-center sm:justify-between">
                              <div className="flex flex-wrap gap-1.5">
                                {program.modalities.map((modId) => (
                                  <span
                                    key={modId}
                                    className="rounded-full bg-[#EDF3F7] px-2.5 py-1 text-[10.5px] font-medium text-[#23264A]"
                                    style={MONO_FONT}
                                  >
                                    {MODALITY_SHORT_LABELS[modId]}
                                  </span>
                                ))}
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  handleSendProgramToWizard(program.id)
                                }
                                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#23264A] px-4 py-2 text-[13px] font-medium text-[#FEFEFE] transition-colors hover:bg-[#0E83A4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E83A4]"
                              >
                                <span>Ir a la guía confidencial</span>
                                <ArrowRight
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                );
              })}
            </div>

            <p className="mt-6 text-[12.5px] leading-[1.6] text-[#5C657D]">
              Esta sección tiene fines orientativos y no sustituye una
              evaluación clínica profesional ni constituye un diagnóstico. Si aún
              no sabes qué área elegir, en la guía inferior puedes marcar “Aún
              prefiero no definirlo”.
            </p>
          </div>
        </section>

        {/* 5. Real Clinical Team Gallery (#FEFEFE) */}
        <section id="equipo" className="bg-[#FEFEFE] py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: CALM_EASE }}
              className="flex flex-col justify-between gap-5 md:flex-row md:items-end"
            >
              <div className="max-w-2xl">
                <p
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#0B6B87]"
                  style={MONO_FONT}
                >
                  Equipo clínico
                </p>
                <h2
                  className="mt-3 text-[1.95rem] font-normal leading-[1.14] tracking-[-0.02em] text-[#23264A] sm:text-[2.5rem]"
                  style={DISPLAY_FONT}
                >
                  Personas reales que escuchan con{" "}
                  <span className="italic text-[#0E83A4]">calidez</span> y rigor
                </h2>
              </div>
              <p className="max-w-md text-[15px] leading-[1.68] text-[#465066]">
                Conoce a parte de nuestro equipo de psicólogos clínicos en
                Libbera. Puedes señalar una preferencia o dejar que admisión te
                oriente.
              </p>
            </motion.div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
              {TEAM_MEMBERS.map((member, index) => {
                const isSelected = preferredSpecialist === member.name;
                return (
                  <motion.article
                    key={member.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.55,
                      delay: index * 0.06,
                      ease: CALM_EASE,
                    }}
                    className={`group flex flex-col overflow-hidden rounded-[22px] border bg-[#FEFEFE] transition-all duration-200 ${
                      isSelected
                        ? "border-[#0E83A4] ring-2 ring-[#0E83A4]/20"
                        : "border-[#23264A]/10 hover:border-[#0E83A4]/35 hover:shadow-lg hover:shadow-[#23264A]/6"
                    }`}
                  >
                    <div className={`h-1.5 w-full ${member.accentBar}`} />

                    <div className="p-3.5 pb-0">
                      <div className="aspect-[4/5] w-full overflow-hidden rounded-[16px] border border-[#23264A]/8 bg-[#F4F8FB]">
                        <img
                          src={member.photo}
                          alt={member.alt}
                          width={480}
                          height={600}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <h3
                          className="text-[1.28rem] font-normal leading-[1.24] tracking-[-0.015em] text-[#23264A]"
                          style={DISPLAY_FONT}
                        >
                          {member.name}
                        </h3>
                        <p
                          className="mt-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#0B6B87]"
                          style={MONO_FONT}
                        >
                          {member.role}
                        </p>

                        <p className="mt-3 text-[13.5px] leading-[1.6] text-[#465066]">
                          {member.bio}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {member.tags.map((tag) => (
                            <span
                              key={tag}
                              className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${member.tagBg} ${member.tagText}`}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectSpecialist(member)}
                        className="mt-5 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-[#23264A]/14 bg-[#F4F8FB] px-4 py-2 text-[13px] font-medium text-[#23264A] transition-colors duration-200 hover:border-[#0E83A4] hover:bg-[#0E83A4] hover:text-[#FEFEFE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E83A4]"
                      >
                        <span>
                          {isSelected
                            ? "Preferencia añadida"
                            : "Agendar orientación"}
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            <p className="mt-6 text-center text-[12.5px] leading-[1.6] text-[#5C657D]">
              Las áreas de especialidad, afinidad clínica y horarios específicos
              de cada profesional se confirman durante la entrevista de
              admisión.
            </p>
          </div>
        </section>

        {/* 6. Confidential First-Step Orientation Wizard (#E6EFC8 soft botanical lime-wash) */}
        <section
          id="orientacion"
          className="border-y border-[#23264A]/10 bg-[#E6EFC8] py-16 text-[#23264A] sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: CALM_EASE }}
              className="max-w-2xl"
            >
              <p
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#23264A]/80"
                style={MONO_FONT}
              >
                Orientación confidencial · {REFERENCE_CODE}
              </p>
              <h2
                className="mt-3 text-[1.95rem] font-normal leading-[1.14] tracking-[-0.02em] text-[#23264A] sm:text-[2.5rem]"
                style={DISPLAY_FONT}
              >
                Da el primer paso{" "}
                <span className="italic text-[#0B6B87]">sin presión</span>
              </h2>
              <p className="mt-3.5 text-[15.5px] leading-[1.68] text-[#2E374C]">
                Prepara en tres pasos breves un mensaje claro y privado para
                WhatsApp o correo. Todo se arma localmente en tu dispositivo: no
                se guarda ni envía nada desde esta página.
              </p>
            </motion.div>

            <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-10">
              {/* Left 3-step interactive selector */}
              <div className="lg:col-span-7">
                {/* Step pills */}
                <div
                  role="tablist"
                  aria-label="Pasos de la guía de orientación"
                  className="grid grid-cols-3 gap-2 rounded-[18px] border border-[#23264A]/12 bg-[#FEFEFE]/75 p-1.5"
                >
                  {(
                    [
                      { id: 1, label: "1. Para quién" },
                      { id: 2, label: "2. Área y sede" },
                      { id: 3, label: "3. Horario" },
                    ] as const
                  ).map((step) => {
                    const active = wizardStep === step.id;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setWizardStep(step.id)}
                        className={`relative min-h-[44px] rounded-[13px] px-2.5 py-2 text-[12.5px] font-semibold transition-colors sm:text-[13.5px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#23264A] ${
                          active
                            ? "text-[#FEFEFE]"
                            : "text-[#23264A] hover:bg-[#E6EFC8]/60"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="libbera-wizard-step-pill"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 34,
                            }}
                            className="absolute inset-0 rounded-[13px] bg-[#23264A]"
                          />
                        )}
                        <span className="relative z-10">{step.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Step body */}
                <div className="mt-5 rounded-[24px] border border-[#23264A]/12 bg-[#FEFEFE]/92 p-5 sm:p-7">
                  <AnimatePresence mode="wait">
                    {wizardStep === 1 && (
                      <motion.fieldset
                        key="step-1"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.24, ease: CALM_EASE }}
                        className="space-y-4"
                      >
                        <legend
                          className="text-[1.35rem] font-normal text-[#23264A]"
                          style={DISPLAY_FONT}
                        >
                          ¿Para quién es la consulta?
                        </legend>
                        <p className="text-[14px] text-[#465066]">
                          Así podemos orientarte con el tono y los pasos más
                          útiles desde el primer contacto.
                        </p>

                        <div className="grid grid-cols-1 gap-3 pt-1">
                          {RECIPIENTS.map((item) => {
                            const active = recipient === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => {
                                  setRecipient(item.id);
                                  setCopyState("idle");
                                }}
                                className={`flex min-h-[72px] items-center justify-between gap-4 rounded-[16px] border px-5 py-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E83A4] ${
                                  active
                                    ? "border-[#0E83A4] bg-[#F0F8FA]"
                                    : "border-[#23264A]/12 bg-[#FEFEFE] hover:border-[#0E83A4]/45"
                                }`}
                              >
                                <div>
                                  <span className="block text-[15.5px] font-semibold text-[#23264A]">
                                    {item.label}
                                  </span>
                                  <span className="mt-1 block text-[13.5px] leading-snug text-[#465066]">
                                    {item.helper}
                                  </span>
                                </div>
                                <span
                                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                    active
                                      ? "border-[#0E83A4] bg-[#0E83A4] text-[#FEFEFE]"
                                      : "border-[#23264A]/25"
                                  }`}
                                  aria-hidden="true"
                                >
                                  {active && <Check className="h-3 w-3" />}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex justify-end pt-3">
                          <button
                            type="button"
                            onClick={() => setWizardStep(2)}
                            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#23264A] px-6 py-2.5 text-[14px] font-medium text-[#FEFEFE] transition-colors hover:bg-[#0E83A4]"
                          >
                            <span>Continuar: área y modalidad</span>
                            <ArrowRight
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </motion.fieldset>
                    )}

                    {wizardStep === 2 && (
                      <motion.div
                        key="step-2"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.24, ease: CALM_EASE }}
                        className="space-y-6"
                      >
                        <fieldset>
                          <legend
                            className="text-[1.35rem] font-normal text-[#23264A]"
                            style={DISPLAY_FONT}
                          >
                            ¿Qué área deseas abordar?
                          </legend>
                          <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {PROGRAMS.map((prog) => {
                              const active = focusArea === prog.id;
                              return (
                                <button
                                  key={prog.id}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => {
                                    setFocusArea(prog.id);
                                    setCopyState("idle");
                                  }}
                                  className={`flex min-h-[46px] items-center justify-between gap-2 rounded-[13px] border px-3.5 py-2.5 text-left text-[13.5px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E83A4] ${
                                    active
                                      ? "border-[#0E83A4] bg-[#F0F8FA] text-[#0B6B87]"
                                      : "border-[#23264A]/12 bg-[#FEFEFE] text-[#23264A] hover:border-[#0E83A4]/45"
                                  }`}
                                >
                                  <span className="truncate">
                                    {prog.shortTitle}
                                  </span>
                                  <span
                                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                                      active
                                        ? "bg-[#0E83A4]"
                                        : "bg-[#23264A]/16"
                                    }`}
                                    aria-hidden="true"
                                  />
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              aria-pressed={focusArea === "abierta"}
                              onClick={() => {
                                setFocusArea("abierta");
                                setCopyState("idle");
                              }}
                              className={`flex min-h-[46px] items-center justify-between gap-2 rounded-[13px] border px-3.5 py-2.5 text-left text-[13.5px] font-medium transition-colors sm:col-span-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A5CA6] ${
                                focusArea === "abierta"
                                  ? "border-[#5A5CA6] bg-[#F3F3FB] text-[#45478C]"
                                  : "border-dashed border-[#23264A]/22 bg-[#FAFDFE] text-[#465066] hover:border-[#5A5CA6]/50"
                              }`}
                            >
                              <span>
                                Aún prefiero no definirlo (orientación general)
                              </span>
                              <span
                                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                                  focusArea === "abierta"
                                    ? "bg-[#5A5CA6]"
                                    : "bg-[#23264A]/18"
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </fieldset>

                        <fieldset>
                          <legend className="text-[14px] font-semibold text-[#23264A]">
                            Modalidad preferida
                          </legend>
                          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {MODALITIES.map((mod) => {
                              const active = wizardModality === mod.id;
                              return (
                                <button
                                  key={mod.id}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => {
                                    setWizardModality(mod.id);
                                    setCopyState("idle");
                                  }}
                                  className={`flex min-h-[54px] flex-col items-start justify-center rounded-[13px] border px-3.5 py-2.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E83A4] ${
                                    active
                                      ? "border-[#23264A] bg-[#23264A] text-[#FEFEFE]"
                                      : "border-[#23264A]/14 bg-[#FEFEFE] text-[#23264A] hover:border-[#23264A]/45"
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                                    <ModalityGlyph
                                      id={mod.id}
                                      className={`h-3.5 w-3.5 ${
                                        active
                                          ? "text-[#B8D25A]"
                                          : "text-[#0B6B87]"
                                      }`}
                                    />
                                    <span>
                                      {MODALITY_SHORT_LABELS[mod.id]}
                                    </span>
                                  </span>
                                  <span
                                    className={`mt-0.5 text-[11px] ${
                                      active
                                        ? "text-[#D4DBEE]"
                                        : "text-[#5C657D]"
                                    }`}
                                  >
                                    {mod.id === "mala"
                                      ? "Internamiento"
                                      : mod.id === "virtual"
                                        ? "En línea"
                                        : "Presencial"}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setWizardStep(1)}
                            className="inline-flex min-h-[44px] items-center rounded-full border border-[#23264A]/18 px-5 py-2 text-[13.5px] font-medium text-[#23264A] hover:bg-[#F4F8FB]"
                          >
                            Volver
                          </button>
                          <button
                            type="button"
                            onClick={() => setWizardStep(3)}
                            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#23264A] px-6 py-2.5 text-[14px] font-medium text-[#FEFEFE] transition-colors hover:bg-[#0E83A4]"
                          >
                            <span>Continuar: horario</span>
                            <ArrowRight
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {wizardStep === 3 && (
                      <motion.div
                        key="step-3"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.24, ease: CALM_EASE }}
                        className="space-y-5"
                      >
                        <fieldset>
                          <legend
                            className="text-[1.35rem] font-normal text-[#23264A]"
                            style={DISPLAY_FONT}
                          >
                            Horario preferido y contacto opcional
                          </legend>
                          <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {SCHEDULES.map((item) => {
                              const active = schedule === item.id;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => {
                                    setSchedule(item.id);
                                    setCopyState("idle");
                                  }}
                                  className={`flex min-h-[60px] flex-col items-start justify-center rounded-[14px] border px-4 py-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E83A4] ${
                                    active
                                      ? "border-[#0E83A4] bg-[#F0F8FA]"
                                      : "border-[#23264A]/12 bg-[#FEFEFE] hover:border-[#0E83A4]/45"
                                  }`}
                                >
                                  <span className="text-[14px] font-semibold text-[#23264A]">
                                    {item.label}
                                  </span>
                                  <span className="text-[12px] text-[#5C657D]">
                                    {item.detail}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        <div className="grid grid-cols-1 gap-4 border-t border-[#23264A]/10 pt-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="libbera-contact-name"
                              className="block text-[12.5px] font-medium text-[#23264A]"
                            >
                              Tu nombre o alias (opcional)
                            </label>
                            <input
                              id="libbera-contact-name"
                              type="text"
                              value={contactName}
                              onChange={(e) => {
                                setContactName(e.target.value);
                                setCopyState("idle");
                              }}
                              placeholder="Ej. Camila o prefiero reservarlo"
                              className="mt-1.5 min-h-[44px] w-full rounded-[12px] border border-[#23264A]/18 bg-[#FEFEFE] px-3.5 text-[14px] text-[#1F2436] placeholder:text-[#737C91] focus:border-[#0E83A4] focus:outline-none focus:ring-2 focus:ring-[#0E83A4]/20"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="libbera-contact-note"
                              className="block text-[12.5px] font-medium text-[#23264A]"
                            >
                              Nota breve opcional
                            </label>
                            <input
                              id="libbera-contact-note"
                              type="text"
                              value={optionalNote}
                              onChange={(e) => {
                                setOptionalNote(e.target.value);
                                setCopyState("idle");
                              }}
                              placeholder="Ej. Solo quiero consultar disponibilidad"
                              className="mt-1.5 min-h-[44px] w-full rounded-[12px] border border-[#23264A]/18 bg-[#FEFEFE] px-3.5 text-[14px] text-[#1F2436] placeholder:text-[#737C91] focus:border-[#0E83A4] focus:outline-none focus:ring-2 focus:ring-[#0E83A4]/20"
                            />
                          </div>
                        </div>

                        {preferredSpecialist && (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[#5A5CA6]/25 bg-[#F3F3FB] px-3.5 py-2.5 text-[13px] text-[#23264A]">
                            <span>
                              Preferencia de profesional:{" "}
                              <strong>{preferredSpecialist}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => setPreferredSpecialist(null)}
                              className="text-[12px] font-medium text-[#45478C] underline underline-offset-4 hover:text-[#23264A]"
                            >
                              Quitar
                            </button>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => setWizardStep(2)}
                            className="inline-flex min-h-[44px] items-center rounded-full border border-[#23264A]/18 px-5 py-2 text-[13.5px] font-medium text-[#23264A] hover:bg-[#F4F8FB]"
                          >
                            Volver
                          </button>
                          <p
                            className="text-[11px] uppercase tracking-[0.12em] text-[#465066]"
                            style={MONO_FONT}
                          >
                            Resumen listo →
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Right sticky confidential summary card */}
              <div className="lg:sticky lg:top-24 lg:col-span-5">
                <div className="rounded-[24px] border border-[#23264A]/14 bg-[#FEFEFE] p-6 shadow-lg shadow-[#23264A]/8 sm:p-7">
                  <div className="flex items-center justify-between gap-2 border-b border-[#23264A]/10 pb-4">
                    <span className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#0B6B87]" style={MONO_FONT}>
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tu guía de admisión</span>
                    </span>
                    <span
                      className="rounded-full bg-[#E6EFC8] px-2.5 py-1 text-[10.5px] font-medium text-[#23264A]"
                      style={MONO_FONT}
                    >
                      {REFERENCE_CODE}
                    </span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${recipient}-${wizardModality}-${focusArea}-${schedule}-${preferredSpecialist ?? "any"}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.22, ease: CALM_EASE }}
                      className="mt-5"
                    >
                      <h3
                        className="text-[1.42rem] font-normal leading-[1.24] text-[#23264A]"
                        style={DISPLAY_FONT}
                      >
                        {orientation.headline}
                      </h3>

                      <dl className="mt-4 space-y-2 border-y border-[#23264A]/10 py-3.5 text-[13.5px]">
                        <div className="flex items-baseline justify-between gap-3">
                          <dt className="text-[#5C657D]">Consulta</dt>
                          <dd className="text-right font-semibold text-[#23264A]">
                            {recipient === "mi"
                              ? "Para mí"
                              : recipient === "pareja"
                                ? "Para mi pareja"
                                : "Familia o hijo"}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-3">
                          <dt className="text-[#5C657D]">Área</dt>
                          <dd className="text-right font-semibold text-[#23264A]">
                            {wizardProgramLabel}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-3">
                          <dt className="text-[#5C657D]">Modalidad</dt>
                          <dd className="text-right font-semibold text-[#23264A]">
                            {wizardModalityObj.tabLabel}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-3">
                          <dt className="text-[#5C657D]">Horario</dt>
                          <dd className="text-right font-semibold text-[#23264A]">
                            {wizardScheduleObj.label}
                          </dd>
                        </div>
                      </dl>

                      <p className="mt-4 text-[13.5px] leading-[1.62] text-[#353D54]">
                        {orientation.nextStep}
                      </p>

                      {orientation.malaNote && (
                        <div className="mt-3.5 rounded-[12px] border border-[#B8D25A] bg-[#E6EFC8]/65 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#23264A]">
                          {orientation.malaNote}
                        </div>
                      )}

                      <div className="mt-4">
                        <p
                          className="text-[10.5px] font-medium uppercase tracking-[0.13em] text-[#5C657D]"
                          style={MONO_FONT}
                        >
                          Mensaje confidencial sugerido
                        </p>
                        <div className="mt-2 rounded-[14px] border border-[#23264A]/10 bg-[#F4F8FB] p-3.5 text-[13px] leading-[1.62] text-[#1F2436]">
                          {orientation.message}
                        </div>
                      </div>

                      <p className="mt-3 text-[12.5px] italic leading-relaxed text-[#465066]">
                        {orientation.reassuranceNote}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-5 flex flex-col gap-2.5">
                    <a
                      href={orientation.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#23264A] px-5 py-3 text-[14px] font-semibold text-[#FEFEFE] transition-colors duration-200 hover:bg-[#0E83A4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E83A4]"
                    >
                      <MessageCircle
                        className="h-4 w-4 text-[#B8D25A]"
                        aria-hidden="true"
                      />
                      <span>WhatsApp · {PHONE_DISPLAY}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border px-4 py-2 text-[13.5px] font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E83A4] ${
                        copyState === "copied"
                          ? "border-[#0E83A4] bg-[#D9EEF4] text-[#0B6B87]"
                          : "border-[#23264A]/18 bg-[#FEFEFE] text-[#23264A] hover:border-[#0E83A4] hover:bg-[#F0F8FA]"
                      }`}
                    >
                      {copyState === "copied" ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>Resumen copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>Copiar resumen</span>
                        </>
                      )}
                    </button>

                    <a
                      href={orientation.mailtoHref}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#0E83A4]/35 bg-[#F0F8FA]/65 px-4 py-2 text-[13px] font-medium text-[#0B6B87] transition-colors duration-200 hover:border-[#0E83A4] hover:bg-[#D9EEF4]"
                    >
                      <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{EMAIL_ADDRESS}</span>
                    </a>
                  </div>

                  {copyState === "error" && (
                    <p
                      role="status"
                      className="mt-2.5 text-center text-[12px] text-[#45478C]"
                    >
                      No se pudo copiar automáticamente; puedes seleccionar el
                      mensaje de arriba.
                    </p>
                  )}

                  <p className="mt-3.5 text-center text-[11.5px] leading-relaxed text-[#5C657D]">
                    100% local en tu navegador. Solo compartes este mensaje si
                    tú decides enviarlo.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. For Families / Admission Process Timeline & Deep Navy Footer */}
        <section id="familias" className="bg-[#FEFEFE] pt-16 sm:pt-20 lg:pt-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            {/* For Families empathetic band */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: CALM_EASE }}
              className="grid grid-cols-1 gap-8 rounded-[26px] border border-[#5A5CA6]/22 bg-[#F4F8FB] p-7 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12"
            >
              <div className="lg:col-span-7">
                <span
                  className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.15em] text-[#45478C]"
                  style={MONO_FONT}
                >
                  <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                  <span>Para familias</span>
                </span>
                <h2
                  className="mt-3 text-[1.85rem] font-normal leading-[1.16] tracking-[-0.02em] text-[#23264A] sm:text-[2.25rem]"
                  style={DISPLAY_FONT}
                >
                  No tienes que atravesar esto{" "}
                  <span className="italic text-[#5A5CA6]">en soledad</span>
                </h2>
                <p className="mt-3.5 max-w-[58ch] text-[15px] leading-[1.72] text-[#353D54]">
                  Muchas veces el primer paso lo da una madre, un padre, una
                  pareja o un hermano que busca orientación ante adicciones,
                  conductas alimentarias, crisis emocionales o aislamiento en la
                  adolescencia. Te acompañamos con pautas claras aunque tu ser
                  querido aún no se sienta listo para asistir.
                </p>
              </div>
              <div className="lg:col-span-5">
                <div className="space-y-4 rounded-[20px] border border-[#23264A]/10 bg-[#FEFEFE] p-6">
                  <div className="flex items-start gap-3">
                    <ShieldCheck
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#0E83A4]"
                      aria-hidden="true"
                    />
                    <p className="text-[13.5px] leading-[1.6] text-[#353D54]">
                      <strong className="font-semibold text-[#23264A]">
                        Evaluación residencial en sede Mala:
                      </strong>{" "}
                      la coordinación previa se realiza siempre con el equipo de
                      San Borja o virtual para revisar cada caso con cuidado.
                    </p>
                  </div>
                  <div className="border-t border-[#23264A]/8 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setRecipient("familia");
                        setFocusArea("familiar");
                        setWizardStep(2);
                        scrollToId("orientacion");
                      }}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#5A5CA6] px-5 py-2.5 text-[14px] font-medium text-[#FEFEFE] transition-colors hover:bg-[#45478C]"
                    >
                      <span>Pedir orientación familiar</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-[12px] leading-relaxed text-[#5C657D]">
                    Ante una urgencia inmediata o riesgo para la integridad,
                    acude al centro de salud más cercano o llama a los servicios
                    de emergencia locales.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Admission 3-step timeline */}
            <div id="admision" className="py-16 sm:py-20">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, ease: CALM_EASE }}
                className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
              >
                <div>
                  <p
                    className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#0B6B87]"
                    style={MONO_FONT}
                  >
                    Proceso de admisión
                  </p>
                  <h2
                    className="mt-3 text-[1.9rem] font-normal leading-[1.15] tracking-[-0.02em] text-[#23264A] sm:text-[2.35rem]"
                    style={DISPLAY_FONT}
                  >
                    Tres pasos claros para empezar
                  </h2>
                </div>
                <p className="max-w-sm text-[14.5px] leading-relaxed text-[#465066]">
                  Sin trámites confusos ni decisiones apresuradas el primer día.
                </p>
              </motion.div>

              <div className="relative mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-10 right-10 top-6 hidden h-px bg-gradient-to-r from-[#0E83A4]/35 via-[#5A5CA6]/35 to-[#23264A]/25 md:block"
                />

                {ADMISSION_STEPS.map((step, idx) => (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.55,
                      delay: idx * 0.08,
                      ease: CALM_EASE,
                    }}
                    className="relative flex flex-col justify-between rounded-[22px] border border-[#23264A]/10 bg-[#FEFEFE] p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex h-12 w-12 items-center justify-center rounded-full text-[13px] font-semibold text-[#FEFEFE] ${step.color}`}
                          style={MONO_FONT}
                        >
                          {step.number}
                        </span>
                        <span
                          className="rounded-full bg-[#F4F8FB] px-2.5 py-1 text-[10.5px] font-medium text-[#465066]"
                          style={MONO_FONT}
                        >
                          {step.meta}
                        </span>
                      </div>

                      <h3
                        className="mt-5 text-[1.4rem] font-normal leading-[1.24] text-[#23264A]"
                        style={DISPLAY_FONT}
                      >
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-[14.5px] leading-[1.68] text-[#465066]">
                        {step.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Deep Navy Footer (#23264A) with pb-28 clearance for floating bar */}
        <footer className="bg-[#23264A] pb-28 pt-14 text-[#FEFEFE]">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid grid-cols-1 gap-10 border-b border-[#FEFEFE]/12 pb-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <a
                  href="#inicio"
                  aria-label="Libbera Centro Psicológico — Volver al inicio"
                  className="inline-block"
                >
                  <img
                    src={MEDIA.logo}
                    alt="Libbera Centro Psicológico — Una nueva forma de vida"
                    width={225}
                    height={90}
                    className="h-12 w-auto object-contain brightness-[1.12]"
                  />
                </a>
                <p className="mt-4 max-w-sm text-[14px] leading-[1.68] text-[#CFD6EA]">
                  Acompañamiento psicológico especializado para personas,
                  parejas y familias. Atención presencial en San Borja, sesiones
                  virtuales y evaluación para internamiento en sede Mala.
                </p>
              </div>

              <div className="md:col-span-3">
                <p
                  className="text-[11px] font-medium uppercase tracking-[0.15em] text-[#B8D25A]"
                  style={MONO_FONT}
                >
                  Navegación
                </p>
                <ul className="mt-4 space-y-2.5 text-[14px] text-[#DDE3F4]">
                  {MOBILE_NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className="transition-colors hover:text-[#57BFDC]"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-4">
                <p
                  className="text-[11px] font-medium uppercase tracking-[0.15em] text-[#B8D25A]"
                  style={MONO_FONT}
                >
                  Sede y contacto
                </p>
                <ul className="mt-4 space-y-3 text-[14px] text-[#DDE3F4]">
                  <li className="flex items-start gap-2.5">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#57BFDC]"
                      aria-hidden="true"
                    />
                    <span>
                      {ADDRESS_FULL}
                      <span className="mt-0.5 block text-[12.5px] text-[#B8C2DE]">
                        Sede Mala: internamiento en adicciones (previa
                        coordinación)
                      </span>
                    </span>
                  </li>
                  <li>
                    <a
                      href={PHONE_HREF}
                      className="inline-flex items-center gap-2.5 transition-colors hover:text-[#57BFDC]"
                    >
                      <Phone
                        className="h-4 w-4 shrink-0 text-[#57BFDC]"
                        aria-hidden="true"
                      />
                      <span>{PHONE_DISPLAY}</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={`mailto:${EMAIL_ADDRESS}`}
                      className="inline-flex items-center gap-2.5 break-all transition-colors hover:text-[#57BFDC]"
                    >
                      <Mail
                        className="h-4 w-4 shrink-0 text-[#57BFDC]"
                        aria-hidden="true"
                      />
                      <span>{EMAIL_ADDRESS}</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={ORIGINAL_SITE}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13.5px] text-[#CFD6EA] underline decoration-[#57BFDC]/45 underline-offset-4 transition-colors hover:text-[#FEFEFE]"
                    >
                      <span>libbera.com.pe</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2 text-[12.5px] leading-relaxed text-[#B8C2DE] sm:flex-row sm:items-center sm:justify-between">
              <p>
                Libbera Centro Psicológico · Citas presenciales y virtuales los
                365 días del año.
              </p>
              <p>
                Propuesta conceptual · Consultas de diseño:{" "}
                <a
                  href={`mailto:${CONTACT_PROPOSAL_EMAIL}`}
                  className="text-[#DDE3F4] underline decoration-[#B8D25A]/60 underline-offset-4 transition-colors hover:text-[#B8D25A]"
                >
                  {CONTACT_PROPOSAL_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
