"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type Transition,
} from "framer-motion";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Baby,
  Building2,
  Calendar,
  Check,
  Clock,
  Component as ComponentIcon,
  Copy,
  Crown,
  Droplets,
  HeartPulse,
  Layers,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Printer,
  RotateCcw,
  ScanLine,
  Search,
  ShieldCheck,
  ShieldPlus,
  Smile,
  Sparkles,
  Stethoscope,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";

type SpecialtyTabId =
  | "rehabilitacion"
  | "estetica"
  | "prevencion"
  | "odontopediatria"
  | "ortodoncia";

type FilterCategory = "Todas" | SpecialtyTabId;
type PatientProfile = "Adulto" | "Niño";
type DayOption =
  | "Lunes"
  | "Martes"
  | "Miércoles"
  | "Jueves"
  | "Viernes"
  | "Sábado";
type SlotId = "manana" | "tarde";

interface SpecialtyTab {
  readonly id: SpecialtyTabId;
  readonly index: string;
  readonly navLabel: string;
  readonly label: string;
  readonly kicker: string;
  readonly headline: string;
  readonly accentWord: string;
  readonly image: string;
  readonly imageAlt: string;
  readonly imagePosition: string;
  readonly code: string;
  readonly caption: string;
  readonly summary: string;
  readonly duration: string;
  readonly indication: string;
  readonly steps: readonly {
    readonly num: string;
    readonly title: string;
    readonly detail: string;
  }[];
  readonly included: readonly string[];
  readonly defaultTreatmentId: string;
}

interface TreatmentItem {
  readonly id: string;
  readonly index: string;
  readonly name: string;
  readonly primaryCategory: SpecialtyTabId;
  readonly categories: readonly SpecialtyTabId[];
  readonly categoryLabel: string;
  readonly duration: string;
  readonly description: string;
  readonly icon: LucideIcon;
}

interface SlotMeta {
  readonly id: SlotId;
  readonly label: string;
  readonly hours: string;
  readonly note: string;
}

interface BookingTreatmentOption {
  readonly id: string;
  readonly name: string;
  readonly category: SpecialtyTabId;
  readonly duration: string;
}

interface AppointmentConfirmation {
  readonly code: string;
  readonly patientProfile: PatientProfile;
  readonly categoryId: SpecialtyTabId;
  readonly categoryLabel: string;
  readonly treatmentName: string;
  readonly duration: string;
  readonly day: DayOption;
  readonly slotLabel: string;
  readonly slotHours: string;
  readonly patientName: string;
  readonly phone: string;
  readonly notes: string;
}

const CLINIC = {
  name: "Climedent",
  tagline: "Clínica Dental en Lince",
  addressShort: "Jr. Francisco Lazo 1885, Lince",
  addressFull: "Jr. Francisco Lazo 1885, Lince, Lima",
  phones: [
    { display: "992 843 591", href: "tel:+51992843591", raw: "51992843591" },
    { display: "992 842 591", href: "tel:+51992842591", raw: "51992842591" },
  ],
  email: "citasclimedent@gmail.com",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Jr.+Francisco+Lazo+1885,+Lince,+Lima",
  logo: "/images/propuestas/real/climedent/logo.png",
  heroVideo: "/videos/propuesta-climedent.mp4",
  heroPoster: "/images/propuestas/real/climedent/atencion.webp",
} as const;

const EASE_PRECISION = [0.22, 1, 0.36, 1] as const;

const REVEAL_VIEWPORT = { once: true, amount: 0.15 } as const;

const REVEAL_TRANSITION: Transition = {
  duration: 0.62,
  ease: EASE_PRECISION,
};

const FONT_DISPLAY = {
  fontFamily: "var(--font-jakarta), ui-sans-serif, system-ui, sans-serif",
} as const;

const FONT_SERIF = {
  fontFamily: "var(--font-instrument), Georgia, serif",
} as const;

const FONT_BODY = {
  fontFamily: "var(--font-dm-sans), ui-sans-serif, system-ui, sans-serif",
} as const;

const FONT_MONO = {
  fontFamily: "var(--font-mono), ui-monospace, SFMono-Regular, monospace",
} as const;

const SPECIALTY_TABS: readonly SpecialtyTab[] = [
  {
    id: "rehabilitacion",
    index: "01",
    navLabel: "Rehabilitación",
    label: "Rehabilitación Oral",
    kicker: "FUNCIÓN & ESTRUCTURA",
    headline: "Recupera una mordida",
    accentWord: "estable y natural",
    image: "/images/propuestas/real/climedent/coronas.webp",
    imageAlt:
      "Corona dental cerámica sobre modelo clínico de rehabilitación oral en Climedent",
    imagePosition: "object-center",
    code: "CLM-01 // CORONAS & IMPLANTES",
    caption: "Coronas dentales, prótesis e implantes planificados por etapas.",
    summary:
      "Evaluación integral para devolver estabilidad al masticar, reemplazar piezas ausentes y proteger la armonía funcional de tu sonrisa.",
    duration: "45 – 60 min por sesión",
    indication: "Desgaste severo, fracturas, coronas o piezas ausentes",
    steps: [
      {
        num: "01",
        title: "Diagnóstico oclusal y radiográfico",
        detail:
          "Revisamos soporte óseo, encías y puntos de contacto para definir la ruta exacta.",
      },
      {
        num: "02",
        title: "Diseño y prueba funcional",
        detail:
          "Ajustamos forma, altura y color en maqueta o provisional antes de la pieza definitiva.",
      },
      {
        num: "03",
        title: "Instalación y control periódico",
        detail:
          "Fijación precisa con seguimiento de mordida e higiene para prolongar su duración.",
      },
    ],
    included: [
      "Rehabilitación oral",
      "Coronas dentales",
      "Prótesis dentales",
      "Implantes dentales",
    ],
    defaultTreatmentId: "rehabilitacion-oral",
  },
  {
    id: "estetica",
    index: "02",
    navLabel: "Estética",
    label: "Estética Dental",
    kicker: "PROPORCIÓN & LUMINOSIDAD",
    headline: "Armonía dental sin",
    accentWord: "perder naturalidad",
    image: "/images/propuestas/real/climedent/carillas.webp",
    imageAlt:
      "Sonrisa con carillas de porcelana de acabado translúcido y natural",
    imagePosition: "object-center",
    code: "CLM-02 // CARILLAS & BLANQUEAMIENTO",
    caption: "Carillas de porcelana, resinas estéticas y aclarado controlado.",
    summary:
      "Tratamientos conservadores orientados a equilibrar el color, los bordes y las proporciones respetando la textura real de tu esmalte.",
    duration: "30 – 60 min por sesión",
    indication: "Pigmentaciones, bordes desgastados o pequeños espacios",
    steps: [
      {
        num: "01",
        title: "Evaluación de esmalte y tono",
        detail:
          "Verificamos encías sanas y seleccionamos el nivel de luminosidad acorde a tu rostro.",
      },
      {
        num: "02",
        title: "Preparación conservadora",
        detail:
          "Intervenimos lo mínimo necesario con resinas directas, porcelana o aclarado supervisado.",
      },
      {
        num: "03",
        title: "Pulido y guía de cuidado",
        detail:
          "Indicaciones claras para conservar el brillo y evitar sensibilidad posterior.",
      },
    ],
    included: [
      "Carillas de porcelana",
      "Blanqueamiento dental",
      "Resinas estéticas",
    ],
    defaultTreatmentId: "carillas-porcelana",
  },
  {
    id: "prevencion",
    index: "03",
    navLabel: "Prevención",
    label: "Prevención Oral",
    kicker: "SALUD & CONSERVACIÓN",
    headline: "Cuidado oportuno para",
    accentWord: "conservar cada pieza",
    image: "/images/propuestas/real/climedent/extracciones.webp",
    imageAlt:
      "Paciente en sillón dental acompañada por especialista durante control preventivo",
    imagePosition: "object-[50%_22%]",
    code: "CLM-03 // PROFILAXIS & ENDODONCIA",
    caption: "Atención tranquila desde la profilaxis hasta endodoncia y periodoncia.",
    summary:
      "Controles preventivos y atención resolutiva para detener caries, inflamación de encías o dolor agudo con explicación clara en cada paso.",
    duration: "30 – 60 min según caso",
    indication: "Limpiezas semestrales, sangrado gingival o sensibilidad",
    steps: [
      {
        num: "01",
        title: "Revisión clínica sin apuros",
        detail:
          "Identificamos placa, sarro, bolsas periodontales o lesiones iniciales antes de que avancen.",
      },
      {
        num: "02",
        title: "Procedimiento suave y controlado",
        detail:
          "Profilaxis ultrasónica, endodoncia, periodoncia o extracción con anestesia cuidadosa.",
      },
      {
        num: "03",
        title: "Plan de mantenimiento",
        detail:
          "Calendario de controles para evitar urgencias y mantener encías firmes.",
      },
    ],
    included: [
      "Profilaxis dental",
      "Endodoncia",
      "Extracciones dentales",
      "Periodoncia",
    ],
    defaultTreatmentId: "profilaxis-dental",
  },
  {
    id: "odontopediatria",
    index: "04",
    navLabel: "Odontopediatría",
    label: "Odontopediatría",
    kicker: "ATENCIÓN INFANTIL",
    headline: "Primeras consultas en",
    accentWord: "calma y confianza",
    image: "/images/propuestas/real/climedent/atencion.webp",
    imageAlt:
      "Odontóloga de Climedent atendiendo a un paciente joven con bioseguridad completa en Lince",
    imagePosition: "object-[50%_20%]",
    code: "CLM-04 // ATENCIÓN INFANTIL EN LINCE",
    caption: "Acompañamiento cercano para niñas, niños y adolescentes.",
    summary:
      "Consultas pensadas para generar hábitos saludables desde temprano, explicando cada instrumento con paciencia para niñas, niños y padres.",
    duration: "30 – 45 min",
    indication: "Controles escolares, prevención de caries y erupción dental",
    steps: [
      {
        num: "01",
        title: "Adaptación amigable",
        detail:
          "Presentamos el entorno dental a su ritmo para reducir temores desde la primera visita.",
      },
      {
        num: "02",
        title: "Prevención y resguardo",
        detail:
          "Profilaxis suave, aplicación de flúor, sellantes y revisión del recambio dental.",
      },
      {
        num: "03",
        title: "Guía práctica para casa",
        detail:
          "Recomendaciones de cepillado, alimentación y frecuencia de control junto a la familia.",
      },
    ],
    included: ["Odontopediatría", "Control preventivo", "Seguimiento de erupción"],
    defaultTreatmentId: "odontopediatria-ortodoncia",
  },
  {
    id: "ortodoncia",
    index: "05",
    navLabel: "Ortodoncia",
    label: "Ortodoncia",
    kicker: "ALINEACIÓN & MORDIDA",
    headline: "Alineación progresiva con",
    accentWord: "control preciso",
    image: "/images/propuestas/real/climedent/ortodoncia.webp",
    imageAlt:
      "Ajuste clínico de ortodoncia y brackets metálicos con instrumental de precisión",
    imagePosition: "object-center",
    code: "CLM-05 // ORTODONCIA Y BRACKETS",
    caption: "Seguimiento mensual de alineación dental y función mandibular.",
    summary:
      "Corrección ordenada de apiñamiento, espacios y mordida mediante brackets y controles periódicos adaptados a adolescentes y adultos.",
    duration: "45 min en instalación / 25 min control",
    indication: "Apiñamiento dental, espacios o mordida cruzada",
    steps: [
      {
        num: "01",
        title: "Estudio de arcadas y perfil",
        detail:
          "Analizamos posición dental y espacio disponible para trazar la duración estimada.",
      },
      {
        num: "02",
        title: "Colocación de brackets",
        detail:
          "Cementado cuidadoso y explicación completa de higiene y alimentación inicial.",
      },
      {
        num: "03",
        title: "Ajustes y contención final",
        detail:
          "Controles mensuales hasta consolidar el resultado con retenedores personalizados.",
      },
    ],
    included: ["Ortodoncia y brackets", "Controles mensuales", "Retención"],
    defaultTreatmentId: "ortodoncia-brackets",
  },
];

const TREATMENTS: readonly TreatmentItem[] = [
  {
    id: "rehabilitacion-oral",
    index: "01",
    name: "Rehabilitación oral",
    primaryCategory: "rehabilitacion",
    categories: ["rehabilitacion"],
    categoryLabel: "Rehabilitación Oral",
    duration: "60 min",
    description:
      "Plan integral para recuperar mordida, soporte y comodidad en tratamientos por etapas.",
    icon: Layers,
  },
  {
    id: "coronas-dentales",
    index: "02",
    name: "Coronas dentales",
    primaryCategory: "rehabilitacion",
    categories: ["rehabilitacion"],
    categoryLabel: "Rehabilitación Oral",
    duration: "45–60 min",
    description:
      "Restauraciones fijas de alta resistencia para proteger piezas debilitadas o fracturadas.",
    icon: Crown,
  },
  {
    id: "carillas-porcelana",
    index: "03",
    name: "Carillas de porcelana",
    primaryCategory: "estetica",
    categories: ["estetica"],
    categoryLabel: "Estética Dental",
    duration: "60 min",
    description:
      "Láminas delgadas diseñadas para mejorar forma, proporción y brillo natural del frente dental.",
    icon: Sparkles,
  },
  {
    id: "protesis-dentales",
    index: "04",
    name: "Prótesis dentales",
    primaryCategory: "rehabilitacion",
    categories: ["rehabilitacion"],
    categoryLabel: "Rehabilitación Oral",
    duration: "45–60 min",
    description:
      "Opciones fijas o removibles calibradas para hablar y masticar con firmeza diaria.",
    icon: ComponentIcon,
  },
  {
    id: "blanqueamiento-dental",
    index: "05",
    name: "Blanqueamiento dental",
    primaryCategory: "estetica",
    categories: ["estetica"],
    categoryLabel: "Estética Dental",
    duration: "45–60 min",
    description:
      "Aclarado supervisado del tono dental con evaluación previa para cuidar el esmalte.",
    icon: Sun,
  },
  {
    id: "resinas-esteticas",
    index: "06",
    name: "Resinas estéticas",
    primaryCategory: "estetica",
    categories: ["estetica"],
    categoryLabel: "Estética Dental",
    duration: "30–45 min",
    description:
      "Restauraciones discretas del color exacto del diente para caries o pequeños bordes.",
    icon: ScanLine,
  },
  {
    id: "implantes-dentales",
    index: "07",
    name: "Implantes dentales",
    primaryCategory: "rehabilitacion",
    categories: ["rehabilitacion"],
    categoryLabel: "Rehabilitación Oral",
    duration: "60 min",
    description:
      "Reemplazo fijo de piezas ausentes mediante planificación clínica y control continuo.",
    icon: ShieldPlus,
  },
  {
    id: "profilaxis-dental",
    index: "08",
    name: "Profilaxis dental",
    primaryCategory: "prevencion",
    categories: ["prevencion"],
    categoryLabel: "Prevención Oral",
    duration: "30–45 min",
    description:
      "Higiene profesional suave para retirar sarro, placa y prevenir inflamación gingival.",
    icon: Droplets,
  },
  {
    id: "endodoncia",
    index: "09",
    name: "Endodoncia",
    primaryCategory: "prevencion",
    categories: ["prevencion"],
    categoryLabel: "Prevención Oral",
    duration: "60 min",
    description:
      "Tratamiento preciso del conducto orientado a aliviar el dolor y conservar tu pieza natural.",
    icon: Activity,
  },
  {
    id: "extracciones-dentales",
    index: "10",
    name: "Extracciones dentales",
    primaryCategory: "prevencion",
    categories: ["prevencion"],
    categoryLabel: "Prevención Oral",
    duration: "30–45 min",
    description:
      "Procedimientos realizados con calma, evaluación previa e indicaciones de recuperación clara.",
    icon: Stethoscope,
  },
  {
    id: "periodoncia",
    index: "11",
    name: "Periodoncia",
    primaryCategory: "prevencion",
    categories: ["prevencion"],
    categoryLabel: "Prevención Oral",
    duration: "45 min",
    description:
      "Cuidado especializado de encías y hueso de soporte para frenar sangrado o movilidad.",
    icon: HeartPulse,
  },
  {
    id: "odontopediatria-ortodoncia",
    index: "12",
    name: "Odontopediatría / Ortodoncia y brackets",
    primaryCategory: "odontopediatria",
    categories: ["odontopediatria", "ortodoncia"],
    categoryLabel: "Infantil & Ortodoncia",
    duration: "30–45 min",
    description:
      "Controles cercanos para niños y alineación progresiva con brackets en adolescentes y adultos.",
    icon: Baby,
  },
];

const BOOKING_TREATMENT_OPTIONS: readonly BookingTreatmentOption[] = [
  {
    id: "rehabilitacion-oral",
    name: "Rehabilitación oral",
    category: "rehabilitacion",
    duration: "60 min",
  },
  {
    id: "coronas-dentales",
    name: "Coronas dentales",
    category: "rehabilitacion",
    duration: "45–60 min",
  },
  {
    id: "protesis-dentales",
    name: "Prótesis dentales",
    category: "rehabilitacion",
    duration: "45–60 min",
  },
  {
    id: "implantes-dentales",
    name: "Implantes dentales",
    category: "rehabilitacion",
    duration: "60 min",
  },
  {
    id: "carillas-porcelana",
    name: "Carillas de porcelana",
    category: "estetica",
    duration: "60 min",
  },
  {
    id: "blanqueamiento-dental",
    name: "Blanqueamiento dental",
    category: "estetica",
    duration: "45–60 min",
  },
  {
    id: "resinas-esteticas",
    name: "Resinas estéticas",
    category: "estetica",
    duration: "30–45 min",
  },
  {
    id: "profilaxis-dental",
    name: "Profilaxis dental",
    category: "prevencion",
    duration: "30–45 min",
  },
  {
    id: "endodoncia",
    name: "Endodoncia",
    category: "prevencion",
    duration: "60 min",
  },
  {
    id: "extracciones-dentales",
    name: "Extracciones dentales",
    category: "prevencion",
    duration: "30–45 min",
  },
  {
    id: "periodoncia",
    name: "Periodoncia",
    category: "prevencion",
    duration: "45 min",
  },
  {
    id: "odontopediatria",
    name: "Odontopediatría",
    category: "odontopediatria",
    duration: "30–45 min",
  },
  {
    id: "ortodoncia-brackets",
    name: "Ortodoncia y brackets",
    category: "ortodoncia",
    duration: "45 min",
  },
];

const TICKER_ITEMS: readonly string[] = [
  "REHABILITACIÓN ORAL",
  "CORONAS DENTALES",
  "CARILLAS DE PORCELANA",
  "PRÓTESIS DENTALES",
  "BLANQUEAMIENTO DENTAL",
  "RESINAS ESTÉTICAS",
  "IMPLANTES DENTALES",
  "PROFILAXIS DENTAL",
  "ENDODONCIA",
  "EXTRACCIONES DENTALES",
  "PERIODONCIA",
  "ODONTOPEDIATRÍA",
  "ORTODONCIA Y BRACKETS",
];

const DAYS: readonly DayOption[] = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

const SLOTS: readonly SlotMeta[] = [
  {
    id: "manana",
    label: "Mañana",
    hours: "09:00–13:00",
    note: "Ideal para evaluación, profilaxis y controles",
  },
  {
    id: "tarde",
    label: "Tarde",
    hours: "15:00–19:30",
    note: "Disponible de lunes a viernes previa cita",
  },
];

const TRUST_PILLARS: readonly {
  readonly index: string;
  readonly title: string;
  readonly description: string;
  readonly icon: LucideIcon;
}[] = [
  {
    index: "01",
    title: "Bioseguridad certificada",
    description:
      "Protocolos estrictos de esterilización, barreras descartables y orden clínico en cada atención.",
    icon: ShieldCheck,
  },
  {
    index: "02",
    title: "Diagnóstico digital",
    description:
      "Evaluación clara y explicación visual antes de cada procedimiento para decidir con tranquilidad.",
    icon: ScanLine,
  },
  {
    index: "03",
    title: "Atención infantil y familiar",
    description:
      "Paciencia y cercanía para acompañar tanto primeras visitas infantiles como rehabilitaciones complejas.",
    icon: Smile,
  },
  {
    index: "04",
    title: "Ubicación céntrica en Lince",
    description:
      "Acceso rápido en Jr. Francisco Lazo 1885, a pocos minutos de Av. Arenales, Petit Thouars y Parque Ramón Castilla.",
    icon: Building2,
  },
];

function computeConfirmationCode(
  profile: PatientProfile,
  treatment: string,
  day: DayOption,
  slot: SlotId,
  name: string
): string {
  const seed = `${profile}|${treatment}|${day}|${slot}|${name
    .trim()
    .toLowerCase()}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const num = Math.abs(hash) % 9000;
  return `CLM-${String(1000 + num)}`;
}

function buildConfirmationText(data: AppointmentConfirmation): string {
  const lines = [
    `Solicitud de cita — ${CLINIC.name} (${CLINIC.tagline})`,
    `Código de referencia: ${data.code}`,
    `Tipo de paciente: ${data.patientProfile}`,
    `Paciente: ${data.patientName}`,
    `Teléfono: ${data.phone}`,
    `Especialidad: ${data.categoryLabel}`,
    `Tratamiento: ${data.treatmentName} (${data.duration})`,
    `Día y turno preferido: ${data.day} · ${data.slotLabel} (${data.slotHours})`,
    `Sede: ${CLINIC.addressFull}`,
  ];
  if (data.notes) {
    lines.push(`Motivo / nota: ${data.notes}`);
  }
  lines.push(
    "",
    `Por favor confirmar disponibilidad al ${CLINIC.phones[0].display} / ${CLINIC.phones[1].display} o ${CLINIC.email}.`
  );
  return lines.join("\n");
}

function fallbackCopy(text: string): boolean {
  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

function AnimatedCounter({
  target,
  prefix = "",
  suffix = "",
  label,
  detail,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  label: string;
  detail: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReduced) {
      setDisplayValue(target);
      return;
    }

    const duration = target > 100 ? 1150 : 750;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [inView, target, prefersReduced]);

  return (
    <div
      ref={ref}
      className="border-t border-white/15 pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0 md:first:border-l-0 md:first:pl-0"
    >
      <p
        className="text-[clamp(2.4rem,4.5vw,3.85rem)] font-bold leading-none tracking-[-0.03em] text-white"
        style={FONT_DISPLAY}
      >
        {prefix && (
          <span
            className="mr-2 text-[0.42em] font-medium uppercase tracking-[0.1em] text-[#1DC1DD]"
            style={FONT_MONO}
          >
            {prefix}
          </span>
        )}
        <span className="tabular-nums">{displayValue}</span>
        {suffix && <span className="text-[#1DC1DD]">{suffix}</span>}
      </p>
      <p
        className="mt-3 text-[12px] font-medium uppercase tracking-[0.14em] text-[#1DC1DD]"
        style={FONT_MONO}
      >
        {label}
      </p>
      <p className="mt-2 max-w-xs text-[14px] leading-[1.6] text-white/70">
        {detail}
      </p>
    </div>
  );
}

function PrecisionDentalCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let time = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural coordinate grid
      const gridStep = width < 640 ? 52 : 76;
      ctx.strokeStyle = "rgba(29, 193, 221, 0.055)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = gridStep; x < width; x += gridStep) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = gridStep; y < height; y += gridStep) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Fine enamel contour curves with subtle pointer shift
      const rows = width < 640 ? 9 : 13;
      const pointerOffsetY = (pointerRef.current.y - 0.5) * 28;
      const pointerOffsetX = (pointerRef.current.x - 0.5) * 1.4;

      for (let r = 0; r < rows; r += 1) {
        const baseY = (height / (rows + 1)) * (r + 1);
        const alpha = 0.08 + (r % 3 === 0 ? 0.1 : 0.02);
        ctx.strokeStyle =
          r % 3 === 0
            ? `rgba(29, 193, 221, ${alpha})`
            : `rgba(1, 100, 179, ${alpha + 0.14})`;
        ctx.lineWidth = r % 3 === 0 ? 1.15 : 0.9;
        ctx.beginPath();

        const step = 18;
        for (let x = 0; x <= width + step; x += step) {
          const normX = x / Math.max(width, 1);
          const arch =
            Math.sin(normX * Math.PI * 2.2 + time * 0.65 + r * 0.42 + pointerOffsetX) *
            (14 + r * 0.9);
          const secondary =
            Math.cos(normX * Math.PI * 4.5 - time * 0.35 + r * 0.25) * 4.5;
          const y = baseY + arch + secondary + pointerOffsetY * (0.25 + r / rows);
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      // Precision tick crosshairs at grid intersections
      ctx.strokeStyle = "rgba(29, 193, 221, 0.16)";
      ctx.lineWidth = 1;
      for (let x = gridStep; x < width; x += gridStep * 2) {
        for (let y = gridStep; y < height; y += gridStep * 2) {
          ctx.beginPath();
          ctx.moveTo(x - 3, y);
          ctx.lineTo(x + 3, y);
          ctx.moveTo(x, y - 3);
          ctx.lineTo(x, y + 3);
          ctx.stroke();
        }
      }
    };

    const loop = () => {
      time += 0.012;
      drawFrame();
      rafId = window.requestAnimationFrame(loop);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current.x = (event.clientX - rect.left) / rect.width;
      pointerRef.current.y = (event.clientY - rect.top) / rect.height;
    };

    const handleMotionChange = () => {
      reduceMotion = motionQuery.matches;
      window.cancelAnimationFrame(rafId);
      if (reduceMotion) {
        drawFrame();
      } else {
        loop();
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    motionQuery.addEventListener("change", handleMotionChange);

    if (reduceMotion) {
      drawFrame();
    } else {
      loop();
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

function LinceMapCard() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden border border-white/15 bg-[#041B33]">
      <div className="flex items-center justify-between border-b border-white/12 px-5 py-3.5">
        <span
          className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#1DC1DD]"
          style={FONT_MONO}
        >
          <span className="h-1.5 w-1.5 bg-[#1DC1DD]" />
          PLANO REFERENCIAL · LINCE
        </span>
        <span
          className="text-[11px] uppercase tracking-[0.14em] text-white/55"
          style={FONT_MONO}
        >
          12.08° S · 77.03° W
        </span>
      </div>

      <div className="relative flex-1 p-4 sm:p-5">
        <svg
          viewBox="0 0 600 380"
          role="img"
          aria-label="Mapa estilizado de Jr. Francisco Lazo 1885 en Lince, entre Av. Arenales, Av. Petit Thouars y cerca del Parque Ramón Castilla"
          className="h-full min-h-[240px] w-full bg-[#062444]"
        >
          {/* Subtle district block grid */}
          <g fill="#0A335C" stroke="#124778" strokeWidth="1">
            <rect x="28" y="34" width="90" height="62" />
            <rect x="148" y="34" width="110" height="62" />
            <rect x="286" y="34" width="122" height="62" />
            <rect x="444" y="34" width="126" height="62" />

            <rect x="28" y="114" width="90" height="66" />
            <rect x="148" y="114" width="110" height="66" />
            <rect x="286" y="114" width="122" height="66" />
            <rect x="444" y="114" width="126" height="66" />

            <rect x="28" y="212" width="90" height="68" />
            <rect x="148" y="212" width="110" height="68" />
            {/* Parque Ramón Castilla highlight */}
            <rect
              x="286"
              y="212"
              width="122"
              height="128"
              fill="#0D424E"
              stroke="#1DC1DD"
              strokeOpacity="0.45"
            />
            <rect x="444" y="212" width="126" height="68" />

            <rect x="28" y="298" width="90" height="44" />
            <rect x="148" y="298" width="110" height="44" />
            <rect x="444" y="298" width="126" height="44" />
          </g>

          {/* Secondary street lines */}
          <g stroke="#0D3A66" strokeWidth="10">
            <line x1="272" y1="0" x2="272" y2="380" />
            <line x1="0" y1="105" x2="600" y2="105" />
            <line x1="0" y1="289" x2="272" y2="289" />
            <line x1="426" y1="289" x2="600" y2="289" />
          </g>

          {/* Main avenues */}
          <g stroke="#14548D" strokeWidth="18">
            <line x1="133" y1="0" x2="133" y2="380" />
            <line x1="426" y1="0" x2="426" y2="380" />
          </g>

          {/* Featured street: Jr. Francisco Lazo */}
          <line
            x1="0"
            y1="196"
            x2="600"
            y2="196"
            stroke="#0164B3"
            strokeWidth="16"
          />
          <line
            x1="0"
            y1="196"
            x2="600"
            y2="196"
            stroke="#1DC1DD"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />

          {/* Labels for avenues */}
          <text
            x="133"
            y="22"
            textAnchor="middle"
            fill="#9FC2DF"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="1.2"
          >
            AV. ARENALES
          </text>
          <text
            x="426"
            y="22"
            textAnchor="middle"
            fill="#9FC2DF"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="1.2"
          >
            AV. PETIT THOUARS
          </text>
          <rect
            x="438"
            y="166"
            width="136"
            height="18"
            fill="#041B33"
            fillOpacity="0.92"
          />
          <text
            x="506"
            y="178"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.5"
            fontFamily="var(--font-mono), monospace"
            fontWeight="600"
            letterSpacing="0.7"
          >
            JR. FRANCISCO LAZO
          </text>
          <text
            x="347"
            y="272"
            textAnchor="middle"
            fill="#7CE4F3"
            fontSize="9.5"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.9"
          >
            PARQUE
          </text>
          <text
            x="347"
            y="286"
            textAnchor="middle"
            fill="#7CE4F3"
            fontSize="9.5"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.9"
          >
            RAMÓN CASTILLA
          </text>
          <text
            x="203"
            y="366"
            textAnchor="middle"
            fill="#7DA2C2"
            fontSize="9"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="1"
          >
            REF. AV. RISSO / PARDO DE ZELA
          </text>

          {/* Compass badge */}
          <g transform="translate(556, 336)">
            <circle
              cx="0"
              cy="0"
              r="18"
              fill="#062B52"
              stroke="#1DC1DD"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            <polygon points="0,-11 3.5,2 -3.5,2" fill="#1DC1DD" />
            <text
              x="0"
              y="12"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="7"
              fontFamily="var(--font-mono), monospace"
            >
              N
            </text>
          </g>

          {/* Pulsing clinic pin at 1885 */}
          <g transform="translate(272, 196)">
            <circle
              cx="0"
              cy="0"
              r="22"
              fill="#1DC1DD"
              fillOpacity="0.18"
              className="climedent-pin-ring"
            />
            <circle cx="0" cy="0" r="10" fill="#1DC1DD" />
            <circle cx="0" cy="0" r="4.5" fill="#041B33" />
            <rect
              x="16"
              y="-36"
              width="126"
              height="32"
              fill="#041B33"
              stroke="#1DC1DD"
              strokeWidth="1.2"
            />
            <text
              x="25"
              y="-22"
              fill="#1DC1DD"
              fontSize="8.8"
              fontFamily="var(--font-mono), monospace"
              fontWeight="700"
              letterSpacing="0.7"
            >
              CLIMEDENT · 1885
            </text>
            <text
              x="25"
              y="-10"
              fill="#FFFFFF"
              fontSize="8"
              fontFamily="var(--font-mono), monospace"
            >
              JR. F. LAZO, LINCE
            </text>
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 px-5 py-3.5">
        <span className="text-[13px] text-white/75">
          A media cuadra de zonas de fácil acceso en Lince.
        </span>
        <a
          href={CLINIC.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-[#1DC1DD] transition-colors hover:text-white"
          style={FONT_MONO}
        >
          <span>Abrir en Maps</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}

export function ClimedentProposal() {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const videoY = useTransform(heroScrollProgress, [0, 1], ["0%", "14%"]);
  const videoScale = useTransform(heroScrollProgress, [0, 1], [1, 1.07]);
  const heroContentY = useTransform(heroScrollProgress, [0, 1], [0, 36]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTabId, setActiveTabId] =
    useState<SpecialtyTabId>("rehabilitacion");
  const [filterCategory, setFilterCategory] = useState<FilterCategory>("Todas");
  const [searchQuery, setSearchQuery] = useState("");

  // Guided appointment triage state
  const [patientProfile, setPatientProfile] =
    useState<PatientProfile>("Adulto");
  const [bookingCategory, setBookingCategory] =
    useState<SpecialtyTabId>("rehabilitacion");
  const [bookingTreatmentId, setBookingTreatmentId] = useState<string>(
    "rehabilitacion-oral"
  );
  const [selectedDay, setSelectedDay] = useState<DayOption>("Martes");
  const [selectedSlot, setSelectedSlot] = useState<SlotId>("manana");
  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmation, setConfirmation] =
    useState<AppointmentConfirmation | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const activeTab = useMemo(
    () =>
      SPECIALTY_TABS.find((tab) => tab.id === activeTabId) ?? SPECIALTY_TABS[0],
    [activeTabId]
  );

  const filteredTreatments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return TREATMENTS.filter((item) => {
      const matchesCategory =
        filterCategory === "Todas" || item.categories.includes(filterCategory);
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.categoryLabel.toLowerCase().includes(query)
      );
    });
  }, [filterCategory, searchQuery]);

  const bookingTreatments = useMemo(
    () =>
      BOOKING_TREATMENT_OPTIONS.filter(
        (item) => item.category === bookingCategory
      ),
    [bookingCategory]
  );

  const selectedBookingCategoryMeta = useMemo(
    () =>
      SPECIALTY_TABS.find((tab) => tab.id === bookingCategory) ??
      SPECIALTY_TABS[0],
    [bookingCategory]
  );

  const selectedBookingTreatment = useMemo(
    () =>
      BOOKING_TREATMENT_OPTIONS.find(
        (item) => item.id === bookingTreatmentId
      ) ??
      bookingTreatments[0] ??
      BOOKING_TREATMENT_OPTIONS[0],
    [bookingTreatmentId, bookingTreatments]
  );

  const effectiveSlot: SlotId =
    selectedDay === "Sábado" ? "manana" : selectedSlot;

  const effectiveSlotMeta = useMemo(
    () => SLOTS.find((slot) => slot.id === effectiveSlot) ?? SLOTS[0],
    [effectiveSlot]
  );

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleNavSpecialty = (tabId: SpecialtyTabId) => {
    setActiveTabId(tabId);
    scrollToSection("especialidades");
  };

  const handleCategoryBookingChange = (tabId: SpecialtyTabId) => {
    setBookingCategory(tabId);
    const first = BOOKING_TREATMENT_OPTIONS.find(
      (item) => item.category === tabId
    );
    if (first) setBookingTreatmentId(first.id);
    setConfirmation(null);
    setFormError(null);
  };

  const handleReserveFromSpotlight = (tab: SpecialtyTab) => {
    setBookingCategory(tab.id);
    setBookingTreatmentId(tab.defaultTreatmentId);
    if (tab.id === "odontopediatria") {
      setPatientProfile("Niño");
    }
    setConfirmation(null);
    setFormError(null);
    scrollToSection("agendar");
  };

  const handleSelectTreatmentCard = (item: TreatmentItem) => {
    const targetCategory = item.primaryCategory;
    setBookingCategory(targetCategory);
    const exactMatch = BOOKING_TREATMENT_OPTIONS.find(
      (option) => option.id === item.id
    );
    if (exactMatch) {
      setBookingTreatmentId(exactMatch.id);
    } else if (item.id === "odontopediatria-ortodoncia") {
      setBookingTreatmentId("odontopediatria");
      setPatientProfile("Niño");
    }
    setConfirmation(null);
    setFormError(null);
    scrollToSection("agendar");
  };

  const handleProfileChange = (next: PatientProfile) => {
    setPatientProfile(next);
    if (next === "Niño" && bookingCategory !== "odontopediatria" && bookingCategory !== "ortodoncia") {
      setBookingCategory("odontopediatria");
      setBookingTreatmentId("odontopediatria");
    }
    setConfirmation(null);
  };

  const handleDayChange = (day: DayOption) => {
    setSelectedDay(day);
    if (day === "Sábado") {
      setSelectedSlot("manana");
    }
    setConfirmation(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = patientName.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setFormError("Ingresa el nombre del paciente para generar la ficha.");
      return;
    }
    if (trimmedPhone.length < 7) {
      setFormError("Ingresa un número telefónico o WhatsApp válido.");
      return;
    }

    setFormError(null);
    setCopied(false);
    setCopyError(false);

    const code = computeConfirmationCode(
      patientProfile,
      selectedBookingTreatment.name,
      selectedDay,
      effectiveSlot,
      trimmedName
    );

    setConfirmation({
      code,
      patientProfile,
      categoryId: bookingCategory,
      categoryLabel: selectedBookingCategoryMeta.label,
      treatmentName: selectedBookingTreatment.name,
      duration: selectedBookingTreatment.duration,
      day: selectedDay,
      slotLabel: effectiveSlotMeta.label,
      slotHours: effectiveSlotMeta.hours,
      patientName: trimmedName,
      phone: trimmedPhone,
      notes: notes.trim(),
    });
  };

  const handleCopyConfirmation = async () => {
    if (!confirmation) return;
    const text = buildConfirmationText(confirmation);
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        ok = true;
      } else {
        ok = fallbackCopy(text);
      }
    } catch {
      ok = fallbackCopy(text);
    }

    if (ok) {
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 2500);
    } else {
      setCopyError(true);
    }
  };

  const confirmationText = confirmation
    ? buildConfirmationText(confirmation)
    : "";
  const whatsappHref = confirmation
    ? `https://wa.me/${CLINIC.phones[0].raw}?text=${encodeURIComponent(
        confirmationText
      )}`
    : `https://wa.me/${CLINIC.phones[0].raw}`;
  const mailtoHref = confirmation
    ? `mailto:${CLINIC.email}?subject=${encodeURIComponent(
        `Solicitud de cita ${confirmation.code} — ${confirmation.treatmentName}`
      )}&body=${encodeURIComponent(confirmationText)}`
    : `mailto:${CLINIC.email}`;

  return (
    <MotionConfig reducedMotion="user">
      <style>{`
        @keyframes climedent-marquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .climedent-marquee-track {
          display: flex;
          width: max-content;
          animation: climedent-marquee 34s linear infinite;
        }
        .climedent-marquee-track:hover {
          animation-play-state: paused;
        }
        @keyframes climedent-pin-pulse {
          0%, 100% { transform: scale(1); opacity: 0.45; }
          50% { transform: scale(1.38); opacity: 0.1; }
        }
        .climedent-pin-ring {
          transform-box: fill-box;
          transform-origin: center;
          animation: climedent-pin-pulse 2.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .climedent-marquee-track,
          .climedent-pin-ring {
            animation: none;
          }
        }
      `}</style>

      <div
        className="min-h-screen w-full overflow-x-clip bg-white text-[#062B52] selection:bg-[#1DC1DD] selection:text-[#041B33]"
        style={FONT_BODY}
      >
        {/* 1. Sticky Cobalt Navbar */}
        <header className="sticky top-0 z-40 w-full border-b border-white/12 bg-[#062B52]/95 backdrop-blur-md">
          <div className="mx-auto flex h-[72px] max-w-[1380px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
            <a
              href="#inicio"
              onClick={(event) => {
                event.preventDefault();
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex shrink-0 items-center gap-3 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1DC1DD]"
            >
              <img
                src={CLINIC.logo}
                alt="Climedent — Clínica Dental en Lince"
                width={176}
                height={87}
                className="h-9 w-auto object-contain sm:h-10"
              />
              <span className="hidden h-5 w-px bg-white/20 sm:block" />
              <span
                className="hidden text-[10px] uppercase tracking-[0.2em] text-[#1DC1DD] sm:inline"
                style={FONT_MONO}
              >
                Lince
              </span>
            </a>

            <nav
              aria-label="Especialidades de Climedent"
              className="hidden items-center gap-6 lg:flex xl:gap-8"
            >
              {SPECIALTY_TABS.map((tab) => {
                const isActive = activeTabId === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleNavSpecialty(tab.id)}
                    className={`relative whitespace-nowrap py-1 text-[13px] font-medium tracking-[0.01em] transition-colors ${
                      isActive ? "text-white" : "text-white/75 hover:text-white"
                    }`}
                  >
                    {tab.navLabel}
                    {isActive && (
                      <motion.span
                        layoutId="climedent-nav-dot"
                        className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-[#1DC1DD]"
                        transition={{ duration: 0.25, ease: EASE_PRECISION }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollToSection("agendar")}
                className="hidden items-center gap-2 whitespace-nowrap rounded-[2px] bg-[#1DC1DD] px-4 py-2.5 text-[13px] font-semibold text-[#041B33] transition-colors hover:bg-[#3AD0E8] sm:inline-flex lg:px-5"
              >
                <span>Agendar cita</span>
                <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={2.2} />
              </button>

              <button
                type="button"
                aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/25 text-white transition-colors hover:border-[#1DC1DD] hover:text-[#1DC1DD] lg:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-4.5 w-4.5" strokeWidth={1.75} />
                ) : (
                  <Menu className="h-4.5 w-4.5" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.26, ease: EASE_PRECISION }}
                className="overflow-hidden border-t border-white/12 bg-[#041B33] lg:hidden"
              >
                <div className="space-y-1 px-5 py-5">
                  {SPECIALTY_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleNavSpecialty(tab.id)}
                      className="flex w-full items-center justify-between border-b border-white/10 py-3 text-left text-[15px] font-medium text-white/90 transition-colors hover:text-[#1DC1DD]"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="text-[11px] text-[#1DC1DD]"
                          style={FONT_MONO}
                        >
                          {tab.index}
                        </span>
                        <span>{tab.navLabel}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#1DC1DD]" />
                    </button>
                  ))}

                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={() => scrollToSection("agendar")}
                      className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#1DC1DD] px-5 py-3 text-[14px] font-semibold text-[#041B33]"
                    >
                      <span>Agendar cita</span>
                      <ArrowDownRight className="h-4 w-4" strokeWidth={2.2} />
                    </button>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-white/75">
                      <a
                        href={CLINIC.phones[0].href}
                        className="inline-flex items-center gap-1.5 hover:text-[#1DC1DD]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#1DC1DD]" />
                        {CLINIC.phones[0].display}
                      </a>
                      <span style={FONT_MONO} className="text-[10px]">
                        JR. F. LAZO 1885
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* 2. VOUS Church-style Cinematic Video Hero */}
        <section
          id="inicio"
          ref={heroRef}
          className="relative flex min-h-[88vh] w-full flex-col justify-between overflow-hidden bg-[#062B52]"
        >
          {/* Full-bleed video background with parallax */}
          <motion.div
            aria-hidden="true"
            style={prefersReduced ? undefined : { y: videoY, scale: videoScale }}
            className="absolute inset-0 will-change-transform"
          >
            <video
              src={CLINIC.heroVideo}
              poster={CLINIC.heroPoster}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="h-full w-full object-cover object-center"
            />
          </motion.div>

          {/* Flat dark cobalt scrim + crisp readability gradient */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#062B52]/72"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#041B33]/60 via-transparent to-[#041B33]/85"
          />

          {/* Main hero content */}
          <motion.div
            style={prefersReduced ? undefined : { y: heroContentY }}
            className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-between px-5 pb-10 pt-8 sm:px-8 sm:pt-12 lg:px-10 lg:pb-14 lg:pt-14"
          >
            {/* Top cyan mono hairline */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_PRECISION }}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-white/20 pb-4"
            >
              <p
                className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#1DC1DD]"
                style={FONT_MONO}
              >
                <span className="h-[1px] w-7 bg-[#1DC1DD]" />
                LINCE · JR. FRANCISCO LAZO 1885
              </p>
              <div
                className="flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-[0.16em] text-white/80"
                style={FONT_MONO}
              >
                <a
                  href={CLINIC.phones[0].href}
                  className="transition-colors hover:text-[#1DC1DD]"
                >
                  {CLINIC.phones[0].display}
                </a>
                <span aria-hidden="true" className="text-white/30">
                  /
                </span>
                <span>Previa cita</span>
              </div>
            </motion.div>

            {/* Center headline block */}
            <div className="my-12 max-w-5xl lg:my-16">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease: EASE_PRECISION }}
                className="mb-5 text-[12px] uppercase tracking-[0.22em] text-white/75"
                style={FONT_MONO}
              >
                Climedent · Clínica Dental Especializada
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.12, ease: EASE_PRECISION }}
                className="text-[clamp(2.55rem,6.4vw,5.65rem)] font-bold leading-[0.98] tracking-[-0.03em] text-white"
                style={FONT_DISPLAY}
              >
                Odontología{" "}
                <span
                  className="font-normal italic tracking-[-0.01em] text-[#1DC1DD]"
                  style={FONT_SERIF}
                >
                  precisa y cercana
                </span>{" "}
                en el corazón de Lince
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.68, delay: 0.22, ease: EASE_PRECISION }}
                className="mt-8 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between"
              >
                <p className="max-w-xl text-[16px] leading-[1.68] text-white/82 sm:text-[17px]">
                  Diagnóstico claro, bioseguridad estricta y 12 especialidades
                  odontológicas para adultos, niñas y niños en un solo lugar.
                </p>

                <div className="flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => scrollToSection("agendar")}
                    className="inline-flex items-center gap-2.5 rounded-[2px] bg-[#1DC1DD] px-6 py-3.5 text-[14px] font-semibold text-[#041B33] transition-colors hover:bg-[#3AD0E8]"
                  >
                    <span>Agendar evaluación</span>
                    <ArrowDownRight className="h-4 w-4" strokeWidth={2.2} />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection("tratamientos")}
                    className="inline-flex items-center gap-2 rounded-[2px] border border-white/35 bg-[#062B52]/40 px-6 py-3.5 text-[14px] font-medium text-white transition-colors hover:border-[#1DC1DD] hover:text-[#1DC1DD]"
                  >
                    <span>Explorar 12 tratamientos</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
              </motion.div>
            </div>

            {/* Bottom structural facts strip inside hero */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3, ease: EASE_PRECISION }}
              className="grid grid-cols-1 gap-px border border-white/15 bg-white/15 sm:grid-cols-3"
            >
              <div className="bg-[#062B52]/82 px-5 py-4">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[#1DC1DD]"
                  style={FONT_MONO}
                >
                  Especialidades
                </p>
                <p className="mt-1 text-[14px] font-medium text-white">
                  12 tratamientos en 5 áreas clínicas
                </p>
              </div>
              <div className="bg-[#062B52]/82 px-5 py-4">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[#1DC1DD]"
                  style={FONT_MONO}
                >
                  Líneas directas
                </p>
                <p className="mt-1 text-[14px] font-medium text-white">
                  {CLINIC.phones[0].display} · {CLINIC.phones[1].display}
                </p>
              </div>
              <div className="bg-[#062B52]/82 px-5 py-4">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[#1DC1DD]"
                  style={FONT_MONO}
                >
                  Sede Lince
                </p>
                <p className="mt-1 text-[14px] font-medium text-white">
                  {CLINIC.addressShort}
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Bottom live-scroll specialty ticker marquee (Cobalt #0164B3) */}
          <div
            aria-label="Especialidades dentales de Climedent"
            className="relative z-10 w-full overflow-hidden border-y border-white/15 bg-[#0164B3] py-3.5"
          >
            <div className="climedent-marquee-track items-center gap-10">
              {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
                <div
                  key={`${item}-${idx}`}
                  className="flex shrink-0 items-center gap-10"
                >
                  <span
                    className="whitespace-nowrap text-[11px] font-semibold tracking-[0.2em] text-white"
                    style={FONT_MONO}
                  >
                    {item}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rotate-45 bg-[#1DC1DD]"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Interactive Specialty Spotlight Switcher (Moon UltraLight precision rail) */}
        <section
          id="especialidades"
          className="w-full border-b border-[#D6E2EC] bg-white py-20 lg:py-28"
        >
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={REVEAL_TRANSITION}
              className="flex flex-col gap-5 border-b border-[#D6E2EC] pb-8 lg:flex-row lg:items-end lg:justify-between"
            >
              <div>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0164B3]"
                  style={FONT_MONO}
                >
                  01 / Especialidades clínicas
                </p>
                <h2
                  className="mt-3 text-[clamp(2rem,4vw,3.35rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#062B52]"
                  style={FONT_DISPLAY}
                >
                  Cada etapa dental,{" "}
                  <span
                    className="font-normal italic text-[#0164B3]"
                    style={FONT_SERIF}
                  >
                    con protocolo propio
                  </span>
                </h2>
              </div>
              <p className="max-w-md text-[15px] leading-[1.65] text-[#556270]">
                Selecciona una especialidad para revisar el enfoque clínico, la
                duración estimada y reservar directamente con esa área.
              </p>
            </motion.div>

            {/* Moon UltraLight Horizontal Precision Rail */}
            <div
              role="tablist"
              aria-label="Categorías de especialidades"
              className="mt-6 flex overflow-x-auto border-b border-[#D6E2EC] pb-px"
            >
              {SPECIALTY_TABS.map((tab) => {
                const isActive = tab.id === activeTabId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTabId(tab.id)}
                    className={`relative flex shrink-0 items-center gap-2.5 whitespace-nowrap px-4 py-4 text-left transition-colors sm:px-6 ${
                      isActive
                        ? "bg-[#F4F7FA] text-[#062B52]"
                        : "text-[#556270] hover:bg-[#F8FAFC] hover:text-[#062B52]"
                    }`}
                  >
                    <span
                      className={`text-[11px] font-semibold ${
                        isActive ? "text-[#0164B3]" : "text-[#8A99A8]"
                      }`}
                      style={FONT_MONO}
                    >
                      {tab.index}
                    </span>
                    <span className="text-[13.5px] font-semibold tracking-[-0.01em] sm:text-[14px]">
                      {tab.label}
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="climedent-spotlight-indicator"
                        transition={{ duration: 0.3, ease: EASE_PRECISION }}
                        className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#0164B3]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Spotlight Panel */}
            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Left: Real Treatment Photo + All 5 Clinical Thumbnails */}
              <div className="min-w-0 lg:col-span-6">
                <div className="relative overflow-hidden border border-[#D6E2EC] bg-[#F4F7FA]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#062B52]">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeTab.id}
                        src={activeTab.image}
                        alt={activeTab.imageAlt}
                        initial={{ opacity: 0.25, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.2, scale: 0.99 }}
                        transition={{ duration: 0.38, ease: EASE_PRECISION }}
                        className={`h-full w-full object-cover ${activeTab.imagePosition}`}
                      />
                    </AnimatePresence>

                    <div className="absolute left-3 top-3 border border-white/20 bg-[#062B52]/90 px-3 py-1.5">
                      <span
                        className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#1DC1DD]"
                        style={FONT_MONO}
                      >
                        {activeTab.code}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D6E2EC] bg-[#F4F7FA] px-4 py-3 sm:px-5">
                    <p className="text-[13px] text-[#556270]">
                      {activeTab.caption}
                    </p>
                    <span
                      className="text-[10px] uppercase tracking-[0.14em] text-[#0164B3]"
                      style={FONT_MONO}
                    >
                      Fotografía clínica
                    </span>
                  </div>
                </div>

                {/* Precision contact strip with all 5 verified real photos */}
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {SPECIALTY_TABS.map((thumb) => {
                    const isActive = thumb.id === activeTabId;
                    return (
                      <button
                        key={thumb.id}
                        type="button"
                        onClick={() => setActiveTabId(thumb.id)}
                        aria-label={`Ver ${thumb.label}`}
                        className={`group relative overflow-hidden border transition-colors ${
                          isActive
                            ? "border-[#0164B3] ring-1 ring-[#0164B3]"
                            : "border-[#D6E2EC] opacity-75 hover:opacity-100"
                        }`}
                      >
                        <div className="aspect-[3/2] w-full overflow-hidden bg-[#062B52]">
                          <img
                            src={thumb.image}
                            alt={thumb.label}
                            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${thumb.imagePosition}`}
                          />
                        </div>
                        <span
                          className={`absolute bottom-0 left-0 px-1.5 py-0.5 text-[9px] font-semibold ${
                            isActive
                              ? "bg-[#1DC1DD] text-[#041B33]"
                              : "bg-[#062B52]/85 text-white"
                          }`}
                          style={FONT_MONO}
                        >
                          {thumb.index}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Animated Protocol Details */}
              <div className="flex min-w-0 flex-col justify-between lg:col-span-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.34, ease: EASE_PRECISION }}
                  >
                    <p
                      className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0164B3]"
                      style={FONT_MONO}
                    >
                      {activeTab.index} · {activeTab.kicker}
                    </p>

                    <h3
                      className="mt-3 text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#062B52]"
                      style={FONT_DISPLAY}
                    >
                      {activeTab.headline}{" "}
                      <span
                        className="font-normal italic text-[#0164B3]"
                        style={FONT_SERIF}
                      >
                        {activeTab.accentWord}
                      </span>
                    </h3>

                    <p className="mt-4 text-[15.5px] leading-[1.7] text-[#556270]">
                      {activeTab.summary}
                    </p>

                    {/* Precision meta cells */}
                    <div className="mt-6 grid grid-cols-1 gap-px border border-[#D6E2EC] bg-[#D6E2EC] sm:grid-cols-2">
                      <div className="bg-[#F4F7FA] p-4">
                        <p
                          className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0164B3]"
                          style={FONT_MONO}
                        >
                          <Clock className="h-3.5 w-3.5" />
                          Duración estimada
                        </p>
                        <p className="mt-1.5 text-[14px] font-semibold text-[#062B52]">
                          {activeTab.duration}
                        </p>
                      </div>
                      <div className="bg-[#F4F7FA] p-4">
                        <p
                          className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0164B3]"
                          style={FONT_MONO}
                        >
                          <Stethoscope className="h-3.5 w-3.5" />
                          Indicación principal
                        </p>
                        <p className="mt-1.5 text-[14px] font-semibold text-[#062B52]">
                          {activeTab.indication}
                        </p>
                      </div>
                    </div>

                    {/* Step-by-step protocol */}
                    <div className="mt-6 divide-y divide-[#D6E2EC] border-y border-[#D6E2EC]">
                      {activeTab.steps.map((step) => (
                        <div
                          key={step.num}
                          className="grid grid-cols-[36px_1fr] gap-3 py-3.5"
                        >
                          <span
                            className="pt-0.5 text-[11px] font-semibold text-[#0164B3]"
                            style={FONT_MONO}
                          >
                            {step.num}
                          </span>
                          <div>
                            <p className="text-[14px] font-semibold text-[#062B52]">
                              {step.title}
                            </p>
                            <p className="mt-0.5 text-[13.5px] leading-[1.55] text-[#556270]">
                              {step.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Included badges + CTA */}
                    <div className="mt-6 flex flex-wrap gap-2">
                      {activeTab.included.map((badge) => (
                        <span
                          key={badge}
                          className="border border-[#D6E2EC] bg-[#F4F7FA] px-3 py-1 text-[11px] font-medium text-[#062B52]"
                          style={FONT_MONO}
                        >
                          {badge}
                        </span>
                      ))}
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => handleReserveFromSpotlight(activeTab)}
                        className="inline-flex items-center gap-2.5 rounded-[2px] bg-[#0164B3] px-6 py-3.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#062B52]"
                      >
                        <span>Reservar esta especialidad</span>
                        <ArrowRight className="h-4 w-4" strokeWidth={2} />
                      </button>

                      <a
                        href={CLINIC.phones[0].href}
                        className="inline-flex items-center gap-2 text-[13px] font-medium text-[#062B52] underline-offset-4 transition-colors hover:text-[#0164B3] hover:underline"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#0164B3]" />
                        <span>Consultar al {CLINIC.phones[0].display}</span>
                      </a>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Full 12-Treatment Matrix */}
        <section
          id="tratamientos"
          className="w-full border-b border-[#D6E2EC] bg-[#F4F7FA] py-20 lg:py-28"
        >
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={REVEAL_TRANSITION}
              className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
            >
              <div>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0164B3]"
                  style={FONT_MONO}
                >
                  02 / Matriz de tratamientos
                </p>
                <h2
                  className="mt-3 text-[clamp(2rem,4vw,3.35rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#062B52]"
                  style={FONT_DISPLAY}
                >
                  12 especialidades en{" "}
                  <span
                    className="font-normal italic text-[#0164B3]"
                    style={FONT_SERIF}
                  >
                    una sola sede
                  </span>
                </h2>
              </div>

              <div className="flex items-center gap-3 border border-[#D6E2EC] bg-white px-4 py-2.5">
                <span className="h-2 w-2 bg-[#1DC1DD]" />
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#062B52]"
                  style={FONT_MONO}
                >
                  {filteredTreatments.length} de {TREATMENTS.length} visibles
                </span>
              </div>
            </motion.div>

            {/* Filter Chips + Search Bar */}
            <div className="mt-8 flex flex-col gap-4 border-y border-[#D6E2EC] py-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "Todas" as const, label: "Todas" },
                    ...SPECIALTY_TABS.map((tab) => ({
                      id: tab.id,
                      label: tab.label,
                    })),
                  ] as const
                ).map((chip) => {
                  const isActive = filterCategory === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setFilterCategory(chip.id)}
                      className={`relative border px-3.5 py-2 text-[12px] font-medium transition-colors ${
                        isActive
                          ? "border-[#062B52] text-white"
                          : "border-[#D6E2EC] bg-white text-[#556270] hover:border-[#0164B3] hover:text-[#062B52]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="climedent-filter-chip"
                          transition={{ duration: 0.25, ease: EASE_PRECISION }}
                          className="absolute inset-0 bg-[#062B52]"
                        />
                      )}
                      <span className="relative z-10">{chip.label}</span>
                    </button>
                  );
                })}
              </div>

              <label className="relative flex w-full items-center xl:w-[320px]">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#556270]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Buscar: carillas, implantes, niños..."
                  aria-label="Buscar tratamiento dental"
                  className="w-full border border-[#D6E2EC] bg-white py-2.5 pl-10 pr-9 text-[13.5px] text-[#062B52] placeholder:text-[#7E8C9B] focus:border-[#0164B3] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Limpiar búsqueda"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 text-[#556270] hover:text-[#062B52]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </label>
            </div>

            {/* Razor-sharp 1px grid matrix */}
            {filteredTreatments.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-px border border-[#D6E2EC] bg-[#D6E2EC] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredTreatments.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.article
                      layout
                      key={item.id}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={REVEAL_VIEWPORT}
                      transition={{ duration: 0.4, ease: EASE_PRECISION }}
                      className="group relative flex flex-col justify-between bg-white p-6 transition-colors hover:bg-[#F8FBFD]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 top-0 h-[2px] scale-x-0 bg-[#1DC1DD] transition-transform duration-300 group-hover:scale-x-100"
                      />

                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <span
                            className="text-[11px] font-semibold tracking-[0.14em] text-[#0164B3]"
                            style={FONT_MONO}
                          >
                            {item.index}
                          </span>
                          <div className="flex h-9 w-9 items-center justify-center border border-[#D6E2EC] bg-[#F4F7FA] text-[#0164B3] transition-colors group-hover:border-[#0164B3] group-hover:bg-[#0164B3] group-hover:text-white">
                            <Icon className="h-4 w-4" strokeWidth={1.8} />
                          </div>
                        </div>

                        <p
                          className="mt-4 text-[10px] font-medium uppercase tracking-[0.15em] text-[#556270]"
                          style={FONT_MONO}
                        >
                          {item.categoryLabel}
                        </p>
                        <h3
                          className="mt-1.5 text-[18px] font-bold leading-[1.2] tracking-[-0.02em] text-[#062B52]"
                          style={FONT_DISPLAY}
                        >
                          {item.name}
                        </h3>
                        <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#556270]">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-2 border-t border-[#E6EEF5] pt-4">
                        <span
                          className="text-[11px] text-[#556270]"
                          style={FONT_MONO}
                        >
                          {item.duration}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSelectTreatmentCard(item)}
                          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0164B3] transition-colors hover:text-[#062B52]"
                        >
                          <span>Agendar</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-8 border border-[#D6E2EC] bg-white px-6 py-14 text-center">
                <p
                  className="text-[18px] font-bold text-[#062B52]"
                  style={FONT_DISPLAY}
                >
                  No encontramos coincidencias para “{searchQuery}”
                </p>
                <p className="mt-2 text-[14px] text-[#556270]">
                  Prueba buscando otro término como profilaxis, coronas o brackets.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilterCategory("Todas");
                    setSearchQuery("");
                  }}
                  className="mt-5 inline-flex items-center gap-2 border border-[#0164B3] px-5 py-2.5 text-[13px] font-semibold text-[#0164B3] transition-colors hover:bg-[#0164B3] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Mostrar las 12 especialidades</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 5. Interactive Dental Canvas + Trust Architecture */}
        <section
          id="enfoque"
          className="relative w-full overflow-hidden bg-[#062B52] py-20 text-white lg:py-28"
        >
          <PrecisionDentalCanvas />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#062B52]/65 via-[#062B52]/30 to-[#062B52]/80"
          />

          <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={REVEAL_TRANSITION}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-7">
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1DC1DD]"
                  style={FONT_MONO}
                >
                  03 / Arquitectura de confianza
                </p>
                <h2
                  className="mt-3 text-[clamp(2rem,4.2vw,3.55rem)] font-bold leading-[1.03] tracking-[-0.03em] text-white"
                  style={FONT_DISPLAY}
                >
                  Precisión clínica pensada para{" "}
                  <span
                    className="font-normal italic text-[#1DC1DD]"
                    style={FONT_SERIF}
                  >
                    generar calma
                  </span>
                </h2>
              </div>
              <p className="text-[15.5px] leading-[1.7] text-white/75 lg:col-span-5">
                Más que ejecutar procedimientos, explicamos el porqué de cada
                diagnóstico y coordinamos tus controles con cercanía en Lince.
              </p>
            </motion.div>

            {/* Animated Stat Counters */}
            <div className="mt-14 grid grid-cols-1 gap-8 border-y border-white/15 py-10 md:grid-cols-3 md:gap-0">
              <AnimatedCounter
                target={12}
                label="Especialidades"
                detail="Rehabilitación, estética, prevención, odontopediatría y ortodoncia en una sola clínica."
              />
              <AnimatedCounter
                target={2}
                label="Líneas directas"
                detail="Comunicación ágil al 992 843 591 y 992 842 591 para agendar o reprogramar."
              />
              <AnimatedCounter
                target={1885}
                prefix="Jr. Lazo"
                label="Lince, Lima"
                detail="Ubicación céntrica de fácil llegada desde Av. Arenales y Av. Petit Thouars."
              />
            </div>

            {/* 4 Pillars */}
            <div className="mt-12 grid grid-cols-1 gap-px border border-white/15 bg-white/15 md:grid-cols-2 lg:grid-cols-4">
              {TRUST_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <motion.div
                    key={pillar.index}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={REVEAL_VIEWPORT}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.06,
                      ease: EASE_PRECISION,
                    }}
                    className="flex flex-col justify-between bg-[#062B52]/92 p-6 sm:p-7"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[11px] font-semibold tracking-[0.16em] text-[#1DC1DD]"
                          style={FONT_MONO}
                        >
                          {pillar.index}
                        </span>
                        <Icon
                          className="h-5 w-5 text-[#1DC1DD]"
                          strokeWidth={1.65}
                        />
                      </div>
                      <h3
                        className="mt-6 text-[19px] font-bold leading-[1.2] tracking-[-0.02em] text-white"
                        style={FONT_DISPLAY}
                      >
                        {pillar.title}
                      </h3>
                      <p className="mt-3 text-[14px] leading-[1.65] text-white/74">
                        {pillar.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. Guided Appointment Triage & Scheduler */}
        <section
          id="agendar"
          className="w-full border-b border-[#D6E2EC] bg-white py-20 lg:py-28"
        >
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={REVEAL_TRANSITION}
              className="flex flex-col gap-4 border-b border-[#D6E2EC] pb-8 lg:flex-row lg:items-end lg:justify-between"
            >
              <div>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0164B3]"
                  style={FONT_MONO}
                >
                  04 / Agenda guiada
                </p>
                <h2
                  className="mt-3 text-[clamp(2rem,4vw,3.35rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#062B52]"
                  style={FONT_DISPLAY}
                >
                  Prepara tu cita en{" "}
                  <span
                    className="font-normal italic text-[#0164B3]"
                    style={FONT_SERIF}
                  >
                    menos de un minuto
                  </span>
                </h2>
              </div>
              <p className="max-w-md text-[14.5px] leading-[1.65] text-[#556270]">
                Elige paciente, tratamiento y horario preferido. Generamos tu
                código de referencia listo para copiar, imprimir o enviar por
                WhatsApp o correo.
              </p>
            </motion.div>

            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left live summary rail */}
              <aside className="min-w-0 lg:col-span-5">
                <div className="border border-[#D6E2EC] bg-[#F4F7FA] lg:sticky lg:top-24">
                  <div className="flex items-center justify-between border-b border-[#D6E2EC] bg-[#062B52] px-6 py-4 text-white">
                    <span
                      className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1DC1DD]"
                      style={FONT_MONO}
                    >
                      RESUMEN DE PRE-CITA
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-[0.14em] text-white/65"
                      style={FONT_MONO}
                    >
                      LINCE
                    </span>
                  </div>

                  <dl className="divide-y divide-[#D6E2EC] px-6 py-2">
                    <div className="flex items-center justify-between gap-4 py-3.5">
                      <dt
                        className="text-[11px] uppercase tracking-[0.14em] text-[#556270]"
                        style={FONT_MONO}
                      >
                        Paciente
                      </dt>
                      <dd className="text-[14px] font-semibold text-[#062B52]">
                        {patientProfile}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3.5">
                      <dt
                        className="text-[11px] uppercase tracking-[0.14em] text-[#556270]"
                        style={FONT_MONO}
                      >
                        Área
                      </dt>
                      <dd className="text-right text-[14px] font-semibold text-[#062B52]">
                        {selectedBookingCategoryMeta.label}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-4 py-3.5">
                      <dt
                        className="text-[11px] uppercase tracking-[0.14em] text-[#556270]"
                        style={FONT_MONO}
                      >
                        Tratamiento
                      </dt>
                      <dd className="text-right text-[14px] font-semibold text-[#0164B3]">
                        {selectedBookingTreatment.name}
                        <span
                          className="mt-0.5 block text-[11px] font-normal text-[#556270]"
                          style={FONT_MONO}
                        >
                          {selectedBookingTreatment.duration}
                        </span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3.5">
                      <dt
                        className="text-[11px] uppercase tracking-[0.14em] text-[#556270]"
                        style={FONT_MONO}
                      >
                        Horario
                      </dt>
                      <dd className="text-right text-[14px] font-semibold text-[#062B52]">
                        {selectedDay} · {effectiveSlotMeta.label}
                        <span
                          className="block text-[11px] font-normal text-[#556270]"
                          style={FONT_MONO}
                        >
                          {effectiveSlotMeta.hours}
                        </span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3.5">
                      <dt
                        className="text-[11px] uppercase tracking-[0.14em] text-[#556270]"
                        style={FONT_MONO}
                      >
                        Sede
                      </dt>
                      <dd className="text-right text-[13.5px] font-medium text-[#062B52]">
                        {CLINIC.addressShort}
                      </dd>
                    </div>
                  </dl>

                  <div className="border-t border-[#D6E2EC] bg-white px-6 py-5">
                    <p
                      className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#556270]"
                      style={FONT_MONO}
                    >
                      Coordinación directa
                    </p>
                    <div className="mt-3 space-y-2 text-[13.5px]">
                      <a
                        href={CLINIC.phones[0].href}
                        className="flex items-center gap-2 font-medium text-[#062B52] hover:text-[#0164B3]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#0164B3]" />
                        <span>
                          {CLINIC.phones[0].display} / {CLINIC.phones[1].display}
                        </span>
                      </a>
                      <a
                        href={`mailto:${CLINIC.email}`}
                        className="flex items-center gap-2 font-medium text-[#062B52] hover:text-[#0164B3]"
                      >
                        <Mail className="h-3.5 w-3.5 text-[#0164B3]" />
                        <span>{CLINIC.email}</span>
                      </a>
                    </div>
                    <p className="mt-4 border-t border-[#E6EEF5] pt-3 text-[12px] leading-[1.55] text-[#556270]">
                      La solicitud queda sujeta a confirmación telefónica o por
                      WhatsApp según disponibilidad de agenda.
                    </p>
                  </div>
                </div>
              </aside>

              {/* Right interactive form OR confirmation ticket */}
              <div className="min-w-0 lg:col-span-7">
                <AnimatePresence mode="wait">
                  {!confirmation ? (
                    <motion.form
                      key="booking-form"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3, ease: EASE_PRECISION }}
                      onSubmit={handleSubmit}
                      className="space-y-8 border border-[#D6E2EC] bg-white p-5 sm:p-8"
                      noValidate
                    >
                      {/* Step 1: Patient type */}
                      <div>
                        <p
                          className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0164B3]"
                          style={FONT_MONO}
                        >
                          01 · Tipo de paciente
                        </p>
                        <div className="grid grid-cols-2 border border-[#D6E2EC] bg-[#F4F7FA] p-1">
                          {(["Adulto", "Niño"] as const).map((profile) => {
                            const isActive = patientProfile === profile;
                            return (
                              <button
                                key={profile}
                                type="button"
                                onClick={() => handleProfileChange(profile)}
                                className={`relative py-2.5 text-[14px] font-semibold transition-colors ${
                                  isActive
                                    ? "text-white"
                                    : "text-[#556270] hover:text-[#062B52]"
                                }`}
                              >
                                {isActive && (
                                  <motion.span
                                    layoutId="climedent-profile-pill"
                                    transition={{
                                      duration: 0.25,
                                      ease: EASE_PRECISION,
                                    }}
                                    className="absolute inset-0 bg-[#0164B3]"
                                  />
                                )}
                                <span className="relative z-10">{profile}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Step 2: Specialty category */}
                      <div>
                        <p
                          className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0164B3]"
                          style={FONT_MONO}
                        >
                          02 · Especialidad
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {SPECIALTY_TABS.map((tab) => {
                            const isActive = bookingCategory === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() =>
                                  handleCategoryBookingChange(tab.id)
                                }
                                className={`border px-3.5 py-2 text-[13px] font-medium transition-colors ${
                                  isActive
                                    ? "border-[#062B52] bg-[#062B52] text-white"
                                    : "border-[#D6E2EC] bg-white text-[#556270] hover:border-[#0164B3] hover:text-[#062B52]"
                                }`}
                              >
                                {tab.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Step 3: Specific treatment */}
                      <div>
                        <p
                          className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0164B3]"
                          style={FONT_MONO}
                        >
                          03 · Tratamiento específico
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {bookingTreatments.map((option) => {
                            const isActive =
                              selectedBookingTreatment.id === option.id;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                onClick={() =>
                                  setBookingTreatmentId(option.id)
                                }
                                className={`flex items-center justify-between border px-4 py-3 text-left transition-colors ${
                                  isActive
                                    ? "border-[#0164B3] bg-[#F4F7FA] text-[#062B52]"
                                    : "border-[#D6E2EC] bg-white text-[#556270] hover:border-[#0164B3]/60"
                                }`}
                              >
                                <span className="text-[13.5px] font-semibold">
                                  {option.name}
                                </span>
                                <span
                                  className={`shrink-0 text-[10.5px] ${
                                    isActive
                                      ? "font-semibold text-[#0164B3]"
                                      : "text-[#7E8C9B]"
                                  }`}
                                  style={FONT_MONO}
                                >
                                  {option.duration}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Step 4: Day & slot */}
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                          <p
                            className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0164B3]"
                            style={FONT_MONO}
                          >
                            <Calendar className="h-3.5 w-3.5" />
                            04 · Día preferido
                          </p>
                          <div className="grid grid-cols-3 gap-2">
                            {DAYS.map((day) => {
                              const isActive = selectedDay === day;
                              return (
                                <button
                                  key={day}
                                  type="button"
                                  onClick={() => handleDayChange(day)}
                                  className={`border py-2.5 text-[12.5px] font-medium transition-colors ${
                                    isActive
                                      ? "border-[#062B52] bg-[#062B52] text-white"
                                      : "border-[#D6E2EC] bg-white text-[#556270] hover:border-[#0164B3]"
                                  }`}
                                >
                                  {day.slice(0, 3)}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <p
                            className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0164B3]"
                            style={FONT_MONO}
                          >
                            <Clock className="h-3.5 w-3.5" />
                            Turno referencial
                          </p>
                          <div className="grid grid-cols-1 gap-2">
                            {SLOTS.map((slot) => {
                              const disabled =
                                selectedDay === "Sábado" && slot.id === "tarde";
                              const isActive = effectiveSlot === slot.id;
                              return (
                                <button
                                  key={slot.id}
                                  type="button"
                                  disabled={disabled}
                                  onClick={() => setSelectedSlot(slot.id)}
                                  className={`flex items-center justify-between border px-3.5 py-2.5 text-left transition-colors ${
                                    disabled
                                      ? "cursor-not-allowed border-[#E6EEF5] bg-[#F8FAFC] text-[#9AA8B6]"
                                      : isActive
                                        ? "border-[#0164B3] bg-[#F4F7FA] text-[#062B52]"
                                        : "border-[#D6E2EC] bg-white text-[#556270] hover:border-[#0164B3]"
                                  }`}
                                >
                                  <span className="text-[13px] font-semibold">
                                    {slot.label}
                                  </span>
                                  <span
                                    className="text-[11px]"
                                    style={FONT_MONO}
                                  >
                                    {disabled ? "Solo mañana" : slot.hours}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Step 5: Contact fields */}
                      <div>
                        <p
                          className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0164B3]"
                          style={FONT_MONO}
                        >
                          05 · Datos del paciente
                        </p>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <label className="block">
                            <span className="mb-1.5 block text-[12.5px] font-medium text-[#062B52]">
                              Nombre completo *
                            </span>
                            <input
                              type="text"
                              value={patientName}
                              onChange={(event) => {
                                setPatientName(event.target.value);
                                setFormError(null);
                              }}
                              placeholder="Ej. Valeria Paredes"
                              className="w-full border border-[#D6E2EC] bg-white px-3.5 py-2.5 text-[14px] text-[#062B52] placeholder:text-[#8E9CA9] focus:border-[#0164B3] focus:outline-none"
                            />
                          </label>
                          <label className="block">
                            <span className="mb-1.5 block text-[12.5px] font-medium text-[#062B52]">
                              Celular / WhatsApp *
                            </span>
                            <input
                              type="tel"
                              value={phone}
                              onChange={(event) => {
                                setPhone(event.target.value);
                                setFormError(null);
                              }}
                              placeholder="Ej. 999 123 456"
                              className="w-full border border-[#D6E2EC] bg-white px-3.5 py-2.5 text-[14px] text-[#062B52] placeholder:text-[#8E9CA9] focus:border-[#0164B3] focus:outline-none"
                            />
                          </label>
                        </div>

                        <label className="mt-4 block">
                          <span className="mb-1.5 block text-[12.5px] font-medium text-[#062B52]">
                            Motivo o comentario (opcional)
                          </span>
                          <textarea
                            rows={2}
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                            placeholder="Ej. sensibilidad al frío, evaluación para brackets, primera consulta infantil..."
                            className="w-full resize-none border border-[#D6E2EC] bg-white px-3.5 py-2.5 text-[14px] text-[#062B52] placeholder:text-[#8E9CA9] focus:border-[#0164B3] focus:outline-none"
                          />
                        </label>
                      </div>

                      {formError && (
                        <p
                          role="alert"
                          className="border-l-2 border-[#C2410C] bg-[#FFF7ED] px-4 py-2.5 text-[13px] font-medium text-[#9A3412]"
                        >
                          {formError}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D6E2EC] pt-6">
                        <p className="text-[12.5px] text-[#556270]">
                          Sin cobros en línea · Confirmación directa con recepción.
                        </p>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2.5 rounded-[2px] bg-[#0164B3] px-6 py-3.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#062B52]"
                        >
                          <span>Generar ficha de cita</span>
                          <ArrowRight className="h-4 w-4" strokeWidth={2} />
                        </button>
                      </div>
                    </motion.form>
                  ) : (
                    <motion.div
                      key="booking-confirmation"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.32, ease: EASE_PRECISION }}
                      className="overflow-hidden border border-[#062B52] bg-white"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#062B52] px-6 py-5 text-white">
                        <div className="flex items-center gap-4">
                          <img
                            src={CLINIC.logo}
                            alt="Climedent"
                            className="h-8 w-auto object-contain"
                          />
                          <div className="border-l border-white/20 pl-4">
                            <p
                              className="text-[10px] uppercase tracking-[0.18em] text-[#1DC1DD]"
                              style={FONT_MONO}
                            >
                              Ficha generada
                            </p>
                            <p
                              className="text-[20px] font-bold tracking-[0.04em] text-white"
                              style={FONT_MONO}
                            >
                              {confirmation.code}
                            </p>
                          </div>
                        </div>

                        <span
                          className="inline-flex items-center gap-1.5 bg-[#1DC1DD] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#041B33]"
                          style={FONT_MONO}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                          Lista para enviar
                        </span>
                      </div>

                      <div className="p-6 sm:p-8">
                        <h3
                          className="text-[22px] font-bold tracking-[-0.02em] text-[#062B52]"
                          style={FONT_DISPLAY}
                        >
                          Solicitud de evaluación preparada
                        </h3>
                        <p className="mt-1.5 text-[14px] text-[#556270]">
                          Envía esta ficha por WhatsApp o correo para confirmar tu
                          cupo en {CLINIC.addressShort}.
                        </p>

                        <dl className="mt-6 grid grid-cols-1 gap-px border border-[#D6E2EC] bg-[#D6E2EC] sm:grid-cols-2">
                          <div className="bg-[#F4F7FA] p-4">
                            <dt
                              className="text-[10px] uppercase tracking-[0.16em] text-[#556270]"
                              style={FONT_MONO}
                            >
                              Paciente
                            </dt>
                            <dd className="mt-1 text-[14.5px] font-semibold text-[#062B52]">
                              {confirmation.patientName} ({confirmation.patientProfile})
                            </dd>
                          </div>
                          <div className="bg-[#F4F7FA] p-4">
                            <dt
                              className="text-[10px] uppercase tracking-[0.16em] text-[#556270]"
                              style={FONT_MONO}
                            >
                              Teléfono / WhatsApp
                            </dt>
                            <dd className="mt-1 text-[14.5px] font-semibold text-[#062B52]">
                              {confirmation.phone}
                            </dd>
                          </div>
                          <div className="bg-white p-4">
                            <dt
                              className="text-[10px] uppercase tracking-[0.16em] text-[#556270]"
                              style={FONT_MONO}
                            >
                              Especialidad y tratamiento
                            </dt>
                            <dd className="mt-1 text-[14.5px] font-semibold text-[#0164B3]">
                              {confirmation.treatmentName}
                            </dd>
                            <span
                              className="text-[11px] text-[#556270]"
                              style={FONT_MONO}
                            >
                              {confirmation.categoryLabel} · {confirmation.duration}
                            </span>
                          </div>
                          <div className="bg-white p-4">
                            <dt
                              className="text-[10px] uppercase tracking-[0.16em] text-[#556270]"
                              style={FONT_MONO}
                            >
                              Día y turno preferido
                            </dt>
                            <dd className="mt-1 text-[14.5px] font-semibold text-[#062B52]">
                              {confirmation.day} · {confirmation.slotLabel}
                            </dd>
                            <span
                              className="text-[11px] text-[#556270]"
                              style={FONT_MONO}
                            >
                              {confirmation.slotHours}
                            </span>
                          </div>
                          {confirmation.notes && (
                            <div className="bg-white p-4 sm:col-span-2">
                              <dt
                                className="text-[10px] uppercase tracking-[0.16em] text-[#556270]"
                                style={FONT_MONO}
                              >
                                Nota clínica
                              </dt>
                              <dd className="mt-1 text-[14px] text-[#062B52]">
                                {confirmation.notes}
                              </dd>
                            </div>
                          )}
                        </dl>

                        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#0164B3] px-5 py-3 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#062B52]"
                          >
                            <MessageCircle className="h-4 w-4" />
                            <span>Enviar por WhatsApp</span>
                          </a>

                          <a
                            href={mailtoHref}
                            className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#1DC1DD] px-5 py-3 text-[13.5px] font-semibold text-[#041B33] transition-colors hover:bg-[#3AD0E8]"
                          >
                            <Mail className="h-4 w-4" />
                            <span>Enviar por correo</span>
                          </a>

                          <button
                            type="button"
                            onClick={handleCopyConfirmation}
                            className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#D6E2EC] bg-[#F4F7FA] px-5 py-3 text-[13.5px] font-semibold text-[#062B52] transition-colors hover:border-[#0164B3]"
                          >
                            {copied ? (
                              <>
                                <Check className="h-4 w-4 text-[#0164B3]" />
                                <span>Resumen copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-4 w-4 text-[#0164B3]" />
                                <span>Copiar resumen</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#D6E2EC] bg-white px-5 py-3 text-[13.5px] font-semibold text-[#062B52] transition-colors hover:border-[#0164B3]"
                          >
                            <Printer className="h-4 w-4 text-[#0164B3]" />
                            <span>Imprimir ficha</span>
                          </button>
                        </div>

                        {copyError && (
                          <p className="mt-3 text-[12.5px] text-[#9A3412]">
                            No se pudo copiar automáticamente. Usa WhatsApp o correo
                            para enviar tu ficha.
                          </p>
                        )}

                        <div className="mt-6 flex items-center justify-between border-t border-[#D6E2EC] pt-5">
                          <span className="text-[12px] text-[#556270]">
                            Código: {confirmation.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmation(null);
                              setCopied(false);
                              setCopyError(false);
                            }}
                            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0164B3] hover:text-[#062B52]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Editar solicitud</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Location, Hours & Cobalt Footer (pb-28 clearance for floating bar) */}
        <footer
          id="ubicacion"
          className="w-full bg-[#062B52] pb-28 pt-20 text-white lg:pt-24"
        >
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1DC1DD]"
                    style={FONT_MONO}
                  >
                    05 / Ubicación y horarios
                  </p>
                  <h2
                    className="mt-3 text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white"
                    style={FONT_DISPLAY}
                  >
                    Te esperamos en{" "}
                    <span
                      className="font-normal italic text-[#1DC1DD]"
                      style={FONT_SERIF}
                    >
                      el corazón de Lince
                    </span>
                  </h2>

                  <div className="mt-8 space-y-5 border-t border-white/15 pt-7">
                    <div className="flex items-start gap-3.5">
                      <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1DC1DD]" />
                      <div>
                        <p
                          className="text-[10.5px] uppercase tracking-[0.16em] text-white/60"
                          style={FONT_MONO}
                        >
                          Dirección
                        </p>
                        <p className="mt-1 text-[16px] font-semibold text-white">
                          {CLINIC.addressFull}
                        </p>
                        <p className="mt-0.5 text-[13.5px] text-white/70">
                          Referencia: entre Av. Arenales y Av. Petit Thouars,
                          cerca del Parque Ramón Castilla.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#1DC1DD]" />
                      <div>
                        <p
                          className="text-[10.5px] uppercase tracking-[0.16em] text-white/60"
                          style={FONT_MONO}
                        >
                          Teléfonos de citas
                        </p>
                        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[16px] font-semibold">
                          <a
                            href={CLINIC.phones[0].href}
                            className="transition-colors hover:text-[#1DC1DD]"
                          >
                            {CLINIC.phones[0].display}
                          </a>
                          <span className="text-white/30">/</span>
                          <a
                            href={CLINIC.phones[1].href}
                            className="transition-colors hover:text-[#1DC1DD]"
                          >
                            {CLINIC.phones[1].display}
                          </a>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#1DC1DD]" />
                      <div>
                        <p
                          className="text-[10.5px] uppercase tracking-[0.16em] text-white/60"
                          style={FONT_MONO}
                        >
                          Correo electrónico
                        </p>
                        <a
                          href={`mailto:${CLINIC.email}`}
                          className="mt-1 inline-block text-[15.5px] font-semibold transition-colors hover:text-[#1DC1DD]"
                        >
                          {CLINIC.email}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hours table */}
                <div className="mt-8 border border-white/15 bg-[#041B33]">
                  <div className="flex items-center justify-between border-b border-white/12 px-5 py-3">
                    <span
                      className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#1DC1DD]"
                      style={FONT_MONO}
                    >
                      Horarios referenciales
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-[0.14em] text-white/55"
                      style={FONT_MONO}
                    >
                      Previa cita
                    </span>
                  </div>
                  <div className="divide-y divide-white/10 px-5 text-[13.5px]">
                    <div className="flex items-center justify-between py-3">
                      <span className="text-white/75">Lunes a Viernes · Mañana</span>
                      <span className="font-medium text-white" style={FONT_MONO}>
                        09:00 – 13:00
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <span className="text-white/75">Lunes a Viernes · Tarde</span>
                      <span className="font-medium text-white" style={FONT_MONO}>
                        15:00 – 19:30
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <span className="text-white/75">Sábados</span>
                      <span className="font-medium text-[#1DC1DD]" style={FONT_MONO}>
                        09:00 – 13:00
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-7">
                <LinceMapCard />
              </div>
            </div>

            {/* Cobalt Brand Lockup Footer Bar */}
            <div className="mt-14 border border-white/15 bg-[#0164B3] px-6 py-7 sm:px-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-4">
                  <img
                    src={CLINIC.logo}
                    alt="Climedent — Clínica Dental en Lince"
                    width={176}
                    height={87}
                    className="h-10 w-auto object-contain"
                  />
                  <div className="border-l border-white/25 pl-4">
                    <p className="text-[14px] font-semibold text-white">
                      {CLINIC.name} · {CLINIC.tagline}
                    </p>
                    <p className="text-[12.5px] text-white/80">
                      {CLINIC.addressFull}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] font-medium text-white">
                  {SPECIALTY_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleNavSpecialty(tab.id)}
                      className="transition-colors hover:text-[#1DC1DD]"
                    >
                      {tab.navLabel}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2 text-[12px] text-white/55 sm:flex-row sm:items-center sm:justify-between">
              <p>
                © {new Date().getFullYear()} Climedent — Clínica Dental en Lince.
              </p>
              <p style={FONT_MONO} className="text-[10.5px] uppercase tracking-[0.14em]">
                {CLINIC.phones[0].display} · {CLINIC.email}
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
