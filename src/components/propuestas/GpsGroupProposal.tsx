"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useScroll,
  useSpring,
} from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  ClipboardCheck,
  Clock,
  Copy,
  Droplets,
  Factory,
  FileCheck2,
  Hospital,
  Leaf,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Minus,
  Phone,
  Plus,
  Radar,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";

type ServiceId = "seguridad" | "limpieza" | "saneamiento" | "personal";
type ShiftId = "8h" | "12h" | "24_7";
type FacilityId = "oficina" | "planta" | "edificio" | "clinica";

interface ServiceLine {
  id: ServiceId;
  index: string;
  title: string;
  tabLabel: string;
  summary: string;
  deliverables: readonly string[];
  unitLabel: string;
  slaTag: string;
  supervisionCadence: string;
  protocolSummary: string;
  image: string;
  imageAlt: string;
  imagePosition: string;
  imageFilterClass: string;
  captionCode: string;
  captionText: string;
  icon: LucideIcon;
  highlights: readonly string[];
}

interface ShiftOption {
  id: ShiftId;
  label: string;
  detail: string;
  slaWindow: string;
  headcountFactor: Record<Exclude<ServiceId, "saneamiento">, number>;
  monthlyPerUnitMin: Record<Exclude<ServiceId, "saneamiento">, number>;
  monthlyPerUnitMax: Record<Exclude<ServiceId, "saneamiento">, number>;
}

interface FacilityOption {
  id: FacilityId;
  label: string;
  detail: string;
  multiplier: number;
  protocolNote: string;
  icon: LucideIcon;
}

interface ClientLogo {
  id: string;
  name: string;
  sector: string;
  src: string;
}

interface RadarSector {
  id: string;
  code: string;
  name: string;
  coords: string;
  angleDeg: number;
  radius: number;
  isHq?: boolean;
  lines: string;
  responseNote: string;
}

interface ComplianceModule {
  index: string;
  title: string;
  subtitle: string;
  summary: string;
  points: readonly string[];
  icon: LucideIcon;
}

interface LineEstimate {
  id: ServiceId;
  index: string;
  title: string;
  tabLabel: string;
  minCount: number;
  maxCount: number;
  unitLabel: string;
  monthlyMin: number;
  monthlyMax: number;
  isBrigade: boolean;
}

interface CoveragePlan {
  code: string;
  lines: LineEstimate[];
  totalMinPositions: number;
  totalMaxPositions: number;
  hasBrigade: boolean;
  brigadeMin: number;
  brigadeMax: number;
  monthlyMin: number;
  monthlyMax: number;
  supervisionTier: string;
  supervisionDetail: string;
  slaWindow: string;
  protocolNote: string;
  rfpBrief: string;
  mailtoHref: string;
  whatsappHref: string;
}

const CONTACT_EMAIL = "contacto@gpsgroup.pe";
const CONTACT_PHONE_DISPLAY = "+51 983 705 248";
const CONTACT_PHONE_HREF = "tel:+51983705248";
const WHATSAPP_NUMBER = "51983705248";
const CONTACT_ADDRESS = "Av. Flora Tristán 364, La Molina";
const OFFICIAL_SITE_URL = "https://gpsgroup.pe";

const LOGO_SRC = "/images/propuestas/real/gps-group/logo.png";
const OPS_PHOTO_SRC = "/images/propuestas/real/gps-group/seccion1.webp";
const LOBBY_PHOTO_SRC = "/images/propuestas/gps-group.webp";
const HERO_VIDEO_SRC = "/videos/propuesta-gps.mp4";

const TACTICAL_EASE = [0.22, 1, 0.36, 1] as const;

const DISPLAY_FONT = {
  fontFamily: "var(--font-space), sans-serif",
} as const;

const BODY_FONT = {
  fontFamily: "var(--font-dm-sans), sans-serif",
} as const;

const MONO_FONT = {
  fontFamily: "var(--font-mono), monospace",
} as const;

const CLIENT_LOGOS: readonly ClientLogo[] = [
  {
    id: "ychicawa",
    name: "Ychicawa",
    sector: "Sector Automotriz",
    src: "/images/propuestas/real/gps-group/cl-ychicawa.webp",
  },
  {
    id: "country",
    name: "Country Club",
    sector: "Hospitalidad",
    src: "/images/propuestas/real/gps-group/cl-country.webp",
  },
  {
    id: "ramsey",
    name: "Ramsey",
    sector: "Energía e Industria",
    src: "/images/propuestas/real/gps-group/cl-ramsey.webp",
  },
  {
    id: "sissa",
    name: "SISSA",
    sector: "Operaciones y Servicios",
    src: "/images/propuestas/real/gps-group/cl-sissa.webp",
  },
  {
    id: "adex",
    name: "ADEX",
    sector: "Comercio Exterior",
    src: "/images/propuestas/real/gps-group/cl-adex.webp",
  },
  {
    id: "jockey",
    name: "Jockey Salud",
    sector: "Salud Corporativa",
    src: "/images/propuestas/real/gps-group/cl-jockey.webp",
  },
  {
    id: "promperu",
    name: "PromPerú",
    sector: "Institución Pública",
    src: "/images/propuestas/real/gps-group/cl-promperu.webp",
  },
  {
    id: "sunass",
    name: "SUNASS",
    sector: "Regulación Nacional",
    src: "/images/propuestas/real/gps-group/cl-sunass.webp",
  },
] as const;

const RADAR_SECTORS: readonly RadarSector[] = [
  {
    id: "la-molina",
    code: "LM-01",
    name: "La Molina",
    coords: "12°04'S · 76°57'W",
    angleDeg: 0,
    radius: 0,
    isHq: true,
    lines: "Base Central · Coordinación 24/7",
    responseNote: "Av. Flora Tristán 364 — Centro operativo",
  },
  {
    id: "ate",
    code: "AT-02",
    name: "Ate",
    coords: "12°02'S · 76°55'W",
    angleDeg: -38,
    radius: 0.34,
    lines: "Seguridad · Limpieza Industrial",
    responseNote: "Corredor industrial y almacenes",
  },
  {
    id: "surco",
    code: "SR-03",
    name: "Surco",
    coords: "12°08'S · 76°59'W",
    angleDeg: 142,
    radius: 0.44,
    lines: "Seguridad · Gestión de Personal",
    responseNote: "Torre corporativa y centros empresariales",
  },
  {
    id: "san-isidro",
    code: "SI-04",
    name: "San Isidro",
    coords: "12°06'S · 77°02'W",
    angleDeg: 190,
    radius: 0.58,
    lines: "Seguridad · Limpieza Corporativa",
    responseNote: "Eje financiero e institucional",
  },
  {
    id: "miraflores",
    code: "MF-05",
    name: "Miraflores",
    coords: "12°07'S · 77°02'W",
    angleDeg: 164,
    radius: 0.69,
    lines: "Limpieza · Saneamiento Ambiental",
    responseNote: "Oficinas, clínicas y retail corporativo",
  },
  {
    id: "lurin",
    code: "LR-06",
    name: "Lurín",
    coords: "12°16'S · 76°52'W",
    angleDeg: 108,
    radius: 0.81,
    lines: "Seguridad · Saneamiento · Personal",
    responseNote: "Parques logísticos y plantas sur",
  },
  {
    id: "callao",
    code: "CA-07",
    name: "Callao",
    coords: "12°03'S · 77°08'W",
    angleDeg: 245,
    radius: 0.78,
    lines: "Seguridad · Limpieza Industrial",
    responseNote: "Operaciones logísticas y portuarias",
  },
] as const;

const SERVICE_LINES: readonly ServiceLine[] = [
  {
    id: "seguridad",
    index: "01",
    title: "Seguridad Privada",
    tabLabel: "Seguridad Privada",
    summary:
      "Control preventivo de accesos, rondas verificables y resguardo patrimonial con agentes identificados y coordinación permanente desde nuestra central en La Molina.",
    deliverables: [
      "Control peatonal, vehicular, contratistas y registro de visitas",
      "Rondas programadas con bitácora escrita y reporte por relevo",
      "Protocolos de prevención, evacuación y escalamiento de incidencias",
      "Supervisión operativa en campo con actas firmadas por turno",
    ],
    unitLabel: "puestos",
    slaTag: "Bitácora por relevo",
    supervisionCadence: "Rondas inopinadas y reporte diario",
    protocolSummary: "Reglamento interno, control de accesos e inducción SST",
    image: OPS_PHOTO_SRC,
    imageAlt:
      "Agente de seguridad privada de GPS Group con uniforme identificado en operación de campo",
    imagePosition: "object-top",
    imageFilterClass: "contrast-[1.03]",
    captionCode: "OP-01 · CAMPO",
    captionText: "Agentes identificados · Relevos documentados",
    icon: ShieldCheck,
    highlights: ["Control de accesos", "Bitácora digital", "Relevos 24/7"],
  },
  {
    id: "limpieza",
    index: "02",
    title: "Limpieza Corporativa e Industrial",
    tabLabel: "Limpieza",
    summary:
      "Rutinas técnicas y mantenimiento continuo de oficinas ejecutivas, áreas comunes, almacenes y plantas industriales con listas de verificación por ambiente.",
    deliverables: [
      "Aseo diario de recepciones, oficinas, salas y servicios higiénicos",
      "Limpieza técnica de pisos de alto tránsito, almacenes y naves",
      "Programación de vidrios, fachadas interiores y desmanchado",
      "Control de insumos, dosificación segura y equipamiento asignado",
    ],
    unitLabel: "operarios",
    slaTag: "Check-list por zona",
    supervisionCadence: "Verificación semanal y cierre mensual",
    protocolSummary: "Estándar de higiene corporativa y hojas técnicas de insumos",
    image: LOBBY_PHOTO_SRC,
    imageAlt:
      "Lobby corporativo arquitectónico limpio con pisos pulidos y ventanales amplios",
    imagePosition: "object-center",
    imageFilterClass: "contrast-[1.02]",
    captionCode: "OP-02 · FACILITIES",
    captionText: "Áreas corporativas · Plantas de alto tránsito",
    icon: Sparkles,
    highlights: ["Check-list diario", "Insumos certificados", "Alto tránsito"],
  },
  {
    id: "saneamiento",
    index: "03",
    title: "Saneamiento Ambiental",
    tabLabel: "Saneamiento Ambiental",
    summary:
      "Intervenciones sanitarias preventivas y correctivas ejecutadas por cuadrillas especializadas para asegurar la salubridad y continuidad normativa de cada sede.",
    deliverables: [
      "Desinfección programada de oficinas, almacenes y áreas críticas",
      "Control integrado de plagas: desinsectación y desratización",
      "Limpieza y desinfección de cisternas y reservorios de agua",
      "Cronograma preventivo anual con constancia de cada intervención",
    ],
    unitLabel: "cuadrillas",
    slaTag: "Calendario sanitario",
    supervisionCadence: "Intervención programada con acta técnica",
    protocolSummary: "Fichas de seguridad, trazabilidad y control ambiental",
    image: LOBBY_PHOTO_SRC,
    imageAlt:
      "Instalaciones corporativas preparadas bajo protocolos de saneamiento ambiental y desinfección",
    imagePosition: "object-right",
    imageFilterClass: "grayscale-[35%] contrast-[1.06] brightness-[0.94]",
    captionCode: "OP-03 · SANIDAD",
    captionText: "Desinfección · Control de plagas · Cisternas",
    icon: Droplets,
    highlights: ["Desinfección", "Control de plagas", "Cisternas"],
  },
  {
    id: "personal",
    index: "04",
    title: "Gestión y Dotación de Personal",
    tabLabel: "Gestión de Personal",
    summary:
      "Reclutamiento, validación documental y administración integral de personal operativo para cubrir picos de demanda, reemplazos y continuidad multi-sede.",
    deliverables: [
      "Selección con filtro de antecedentes, referencias y perfil técnico",
      "Cobertura ágil de descansos médicos, licencias y vacaciones",
      "Inducción alineada a las políticas y horarios de cada cliente",
      "Control consolidado de asistencia con interlocutor único B2B",
    ],
    unitLabel: "recursos",
    slaTag: "Control de asistencia",
    supervisionCadence: "Consolidado quincenal y monitoreo diario",
    protocolSummary: "File documental auditado y respaldo administrativo continuo",
    image: OPS_PHOTO_SRC,
    imageAlt:
      "Supervisión y dotación de personal operativo identificado para sedes empresariales",
    imagePosition: "object-center",
    imageFilterClass: "grayscale-[25%] contrast-[1.05] brightness-[0.96]",
    captionCode: "OP-04 · DOTACIÓN",
    captionText: "Selección · Inducción · Reemplazos continuos",
    icon: Users,
    highlights: ["Filtro previo", "Reemplazos ágiles", "Control de asistencia"],
  },
] as const;

const SHIFT_OPTIONS: readonly ShiftOption[] = [
  {
    id: "8h",
    label: "8h Día",
    detail: "Jornada administrativa o turno operativo diurno.",
    slaWindow: "< 4 h coordinación de relevo",
    headcountFactor: {
      seguridad: 1.0,
      limpieza: 1.0,
      personal: 1.0,
    },
    monthlyPerUnitMin: {
      seguridad: 2600,
      limpieza: 2100,
      personal: 2400,
    },
    monthlyPerUnitMax: {
      seguridad: 3200,
      limpieza: 2700,
      personal: 3100,
    },
  },
  {
    id: "12h",
    label: "12h Mixto",
    detail: "Cobertura extendida de apertura, operación y cierre.",
    slaWindow: "< 2 h respuesta operativa",
    headcountFactor: {
      seguridad: 1.35,
      limpieza: 1.25,
      personal: 1.2,
    },
    monthlyPerUnitMin: {
      seguridad: 3600,
      limpieza: 3000,
      personal: 3300,
    },
    monthlyPerUnitMax: {
      seguridad: 4400,
      limpieza: 3800,
      personal: 4200,
    },
  },
  {
    id: "24_7",
    label: "24/7 Rotativo",
    detail: "Continuidad permanente día y noche con relevos.",
    slaWindow: "< 45 min incidente · < 90 min relevo",
    headcountFactor: {
      seguridad: 2.65,
      limpieza: 1.9,
      personal: 1.65,
    },
    monthlyPerUnitMin: {
      seguridad: 7800,
      limpieza: 5600,
      personal: 6200,
    },
    monthlyPerUnitMax: {
      seguridad: 9600,
      limpieza: 7000,
      personal: 7800,
    },
  },
] as const;

const FACILITY_OPTIONS: readonly FacilityOption[] = [
  {
    id: "oficina",
    label: "Oficina",
    detail: "Pisos corporativos, recepción y zonas comunes.",
    multiplier: 1.0,
    protocolNote: "Protocolo ejecutivo de recepción y horarios silenciosos.",
    icon: Building2,
  },
  {
    id: "planta",
    label: "Planta / Almacén",
    detail: "Accesos logísticos, maniobras y operación industrial.",
    multiplier: 1.35,
    protocolNote: "Control de carga, EPP obligatorio y lineamientos SST.",
    icon: Factory,
  },
  {
    id: "edificio",
    label: "Edificio / Condominio",
    detail: "Alto tránsito peatonal y franjas horarias pico.",
    multiplier: 1.2,
    protocolNote: "Flujos separados para residentes, visitas y proveedores.",
    icon: ShieldCheck,
  },
  {
    id: "clinica",
    label: "Clínica / Institución",
    detail: "Exigencia sanitaria y continuidad de atención pública.",
    multiplier: 1.4,
    protocolNote: "Estándares estrictos de desinfección y atención regulada.",
    icon: Hospital,
  },
] as const;

const COMPLIANCE_MODULES: readonly ComplianceModule[] = [
  {
    index: "01",
    title: "Selección y filtro de personal",
    subtitle: "Ingreso verificado",
    summary:
      "Cada colaborador asignado atraviesa evaluación documental, validación de referencias e inducción previa al inicio en tu sede.",
    points: [
      "Verificación de antecedentes y experiencia comprobable",
      "Alineamiento con reglamento interno y perfil de riesgo",
      "Uniforme completo e identificación visible desde el día 1",
    ],
    icon: UserCheck,
  },
  {
    index: "02",
    title: "Supervisión en campo",
    subtitle: "Control en ruta",
    summary:
      "Equipo de supervisores con rutas programadas e inopinadas para auditar puntualidad, presentación, rondas y cumplimiento de tareas.",
    points: [
      "Visitas físicas verificadas con acta de conformidad",
      "Canal directo para alertas y relevos de contingencia",
      "Seguimiento continuo desde nuestra base en La Molina",
    ],
    icon: ClipboardCheck,
  },
  {
    index: "03",
    title: "Control documental",
    subtitle: "Respaldo auditable",
    summary:
      "Expedientes ordenados, registro consolidado de asistencia y trazabilidad administrativa lista para revisiones internas o licitaciones.",
    points: [
      "File digital e impreso actualizado por colaborador",
      "Reportes consolidados de asistencia y cobertura mensual",
      "Cronograma de reemplazos por descansos y vacaciones",
    ],
    icon: FileCheck2,
  },
  {
    index: "04",
    title: "Protocolos ambientales",
    subtitle: "Operación segura",
    summary:
      "Uso responsable de insumos, dosificación estandarizada y programación preventiva de saneamiento para proteger personas e instalaciones.",
    points: [
      "Fichas técnicas de seguridad en cada sede operativa",
      "Calendario preventivo de desinfección y control de plagas",
      "Cuidado de áreas críticas, cisternas y zonas de alto tránsito",
    ],
    icon: Leaf,
  },
] as const;

const SITE_MARKS = [1, 3, 6, 9, 12] as const;

function padTwo(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function roundToHundred(n: number): number {
  return Math.round(n / 100) * 100;
}

function formatPen(amount: number): string {
  return `S/ ${new Intl.NumberFormat("es-PE", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

function buildProcurementCode(
  services: ServiceId[],
  sites: number,
  shiftId: ShiftId,
  facilityId: FacilityId
): string {
  const serviceBits =
    (services.includes("seguridad") ? 1 : 0) +
    (services.includes("limpieza") ? 2 : 0) +
    (services.includes("saneamiento") ? 4 : 0) +
    (services.includes("personal") ? 8 : 0);
  const shiftCode = shiftId === "8h" ? 1 : shiftId === "12h" ? 2 : 3;
  const facilityCode =
    facilityId === "oficina"
      ? 1
      : facilityId === "planta"
        ? 2
        : facilityId === "edificio"
          ? 3
          : 4;
  const hash =
    ((serviceBits * 373 + sites * 197 + shiftCode * 89 + facilityCode * 43) %
      8900) +
    1000;
  return `GPS-${hash}`;
}

function computeCoveragePlan(
  selectedServices: ServiceId[],
  sites: number,
  shiftId: ShiftId,
  facilityId: FacilityId,
  companyName: string,
  targetDistrict: string
): CoveragePlan {
  const shift =
    SHIFT_OPTIONS.find((item) => item.id === shiftId) ?? SHIFT_OPTIONS[0];
  const facility =
    FACILITY_OPTIONS.find((item) => item.id === facilityId) ??
    FACILITY_OPTIONS[0];

  const ordered = SERVICE_LINES.filter((line) =>
    selectedServices.includes(line.id)
  );

  let totalMinPositions = 0;
  let totalMaxPositions = 0;
  let brigadeMin = 0;
  let brigadeMax = 0;
  let hasBrigade = false;
  let monthlyMin = 0;
  let monthlyMax = 0;

  const lines: LineEstimate[] = ordered.map((line) => {
    if (line.id === "saneamiento") {
      hasBrigade = true;
      const bMin = sites <= 2 ? 1 : sites <= 6 ? 2 : Math.ceil(sites / 4);
      const bMax = Math.max(
        bMin,
        shiftId === "24_7" ? bMin + 1 : Math.ceil(sites / 3)
      );
      const lineMin = roundToHundred(sites * 680 * facility.multiplier);
      const lineMax = roundToHundred(sites * 1180 * facility.multiplier);
      brigadeMin = bMin;
      brigadeMax = bMax;
      monthlyMin += lineMin;
      monthlyMax += lineMax;
      return {
        id: line.id,
        index: line.index,
        title: line.title,
        tabLabel: line.tabLabel,
        minCount: bMin,
        maxCount: bMax,
        unitLabel: bMax === 1 ? "cuadrilla" : "cuadrillas",
        monthlyMin: lineMin,
        monthlyMax: lineMax,
        isBrigade: true,
      };
    }

    const serviceKey = line.id;
    const rawUnits = sites * shift.headcountFactor[serviceKey] * facility.multiplier;
    const minCount = Math.max(1, Math.round(rawUnits * 0.92));
    const maxCount = Math.max(minCount + 1, Math.round(rawUnits * 1.15));

    const lineMin = roundToHundred(
      sites * shift.monthlyPerUnitMin[serviceKey] * facility.multiplier
    );
    const lineMax = roundToHundred(
      sites * shift.monthlyPerUnitMax[serviceKey] * facility.multiplier
    );

    totalMinPositions += minCount;
    totalMaxPositions += maxCount;
    monthlyMin += lineMin;
    monthlyMax += lineMax;

    return {
      id: line.id,
      index: line.index,
      title: line.title,
      tabLabel: line.tabLabel,
      minCount,
      maxCount,
      unitLabel: line.unitLabel,
      monthlyMin: lineMin,
      monthlyMax: lineMax,
      isBrigade: false,
    };
  });

  let supervisionTier = "Supervisor asignado";
  let supervisionDetail =
    "Punto de contacto directo con visitas de verificación semanales.";

  if (sites >= 9) {
    supervisionTier = "Coordinación regional";
    supervisionDetail =
      "Jefe de cuenta dedicado, supervisores zonales y auditoría multi-sede.";
  } else if (sites >= 5) {
    supervisionTier = "Supervisión zonal";
    supervisionDetail =
      "Ejecutivo de cuenta B2B con rondas programadas por distrito.";
  } else if (sites >= 2) {
    supervisionTier = "Supervisor de ruta";
    supervisionDetail =
      "Interlocutor único para consolidar relevos, asistencia y reportes.";
  }

  const code = buildProcurementCode(
    selectedServices,
    sites,
    shiftId,
    facilityId
  );

  const siteWord = sites === 1 ? "sede" : "sedes";
  const cleanCompany = companyName.trim() || "[Indicar empresa / entidad]";
  const cleanDistrict = targetDistrict.trim() || "[Indicar distrito(s) en Lima]";

  const linesSummary = lines
    .map(
      (line) =>
        `- [${line.index}] ${line.title}: ${line.minCount}–${line.maxCount} ${line.unitLabel} (${formatPen(line.monthlyMin)} – ${formatPen(line.monthlyMax)} ref.)`
    )
    .join("\n");

  const dotacionLine =
    totalMaxPositions > 0
      ? `${totalMinPositions}–${totalMaxPositions} posiciones operativas${hasBrigade ? ` + ${brigadeMin}–${brigadeMax} cuadrilla(s) de saneamiento` : ""}`
      : `${brigadeMin}–${brigadeMax} cuadrilla(s) sanitaria(s) según calendario`;

  const rfpBrief = [
    `REQUERIMIENTO TÉCNICO B2B — ${code}`,
    `Destinatario: GPS Group (${CONTACT_EMAIL})`,
    `Sede central: ${CONTACT_ADDRESS}`,
    "",
    `Empresa / Entidad: ${cleanCompany}`,
    `Distrito(s): ${cleanDistrict}`,
    `Instalación: ${facility.label}`,
    `Régimen horario: ${shift.label}`,
    `Cantidad de sedes: ${padTwo(sites)} ${siteWord}`,
    "",
    "Líneas seleccionadas:",
    linesSummary,
    "",
    `Dotación estimada: ${dotacionLine}`,
    `Nivel de supervisión: ${supervisionTier}`,
    `Ventana SLA: ${shift.slaWindow}`,
    `Rango mensual referencial: ${formatPen(monthlyMin)} – ${formatPen(monthlyMax)} / mes`,
    "",
    "Solicito coordinar visita técnica para validación de metraje, puestos y emisión de propuesta económica formal.",
  ].join("\n");

  const subject = `Cotización ${code} — ${sites} ${siteWord} · ${shift.label}`;
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(rfpBrief)}`;
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(rfpBrief)}`;

  return {
    code,
    lines,
    totalMinPositions,
    totalMaxPositions,
    hasBrigade,
    brigadeMin,
    brigadeMax,
    monthlyMin,
    monthlyMax,
    supervisionTier,
    supervisionDetail,
    slaWindow: shift.slaWindow,
    protocolNote: facility.protocolNote,
    rfpBrief,
    mailtoHref,
    whatsappHref,
  };
}

function GpsBrandEmblem({
  variant = "header",
}: {
  variant?: "header" | "footer";
}) {
  if (variant === "footer") {
    return (
      <div className="relative flex h-[86px] w-[102px] shrink-0 items-center justify-center overflow-hidden bg-[#082032]">
        <img
          src={LOGO_SRC}
          alt="GPS Group — Seguridad Privada y Limpieza Corporativa"
          className="h-[116px] w-auto max-w-none translate-x-[2px] object-contain"
        />
      </div>
    );
  }

  return (
    <div className="relative flex h-[48px] w-[56px] shrink-0 items-center justify-center overflow-hidden">
      <img
        src={LOGO_SRC}
        alt="GPS Group"
        className="h-[64px] w-auto max-w-none translate-x-[1px] object-contain"
      />
    </div>
  );
}

function AnimatedCounter({
  value,
  suffix = "",
  prefix = "",
}: {
  value: number;
  suffix?: string;
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const [display, setDisplay] = useState<number>(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!inView || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    const duration = 950;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    setDisplay(0);
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, value]);

  return (
    <span ref={ref}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

function LimaRadarCanvas({ activeSectorId }: { activeSectorId: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeSectorRef = useRef<string>(activeSectorId);

  useEffect(() => {
    activeSectorRef.current = activeSectorId;
  }, [activeSectorId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();
    let sweepAngle = -0.68;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);

      const isDesktop = width >= 1024;
      const cx = isDesktop ? width * 0.72 : width * 0.5;
      const cy = isDesktop ? height * 0.49 : height * 0.58;
      const maxR = Math.min(width, height) * (isDesktop ? 0.43 : 0.45);
      const gridAlpha = isDesktop ? 1 : 0.55;

      // Subtle architectural Cartesian grid
      const step = isDesktop ? 72 : 56;
      ctx.strokeStyle = `rgba(201, 178, 107, ${0.045 * gridAlpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = cx % step; x < width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = cy % step; y < height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // 4 concentric polar range rings
      const rings = [
        { frac: 0.25, label: "3 KM" },
        { frac: 0.5, label: "7 KM" },
        { frac: 0.75, label: "12 KM" },
        { frac: 1.0, label: "18 KM" },
      ];

      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.font = '500 10px "JetBrains Mono", monospace';

      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i];
        const r = maxR * ring.frac;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle =
          i === rings.length - 1
            ? `rgba(201, 178, 107, ${0.28 * gridAlpha})`
            : `rgba(201, 178, 107, ${0.14 * gridAlpha})`;
        ctx.lineWidth = i === rings.length - 1 ? 1.15 : 1;
        if (i === 1 || i === 2) {
          ctx.setLineDash([4, 6]);
        } else {
          ctx.setLineDash([]);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        if (isDesktop) {
          ctx.fillStyle = `rgba(201, 178, 107, ${0.42 * gridAlpha})`;
          ctx.fillText(ring.label, cx + 6, cy - r + 11);
        }
      }

      // Degree ticks along outer perimeter
      ctx.strokeStyle = `rgba(201, 178, 107, ${0.22 * gridAlpha})`;
      ctx.lineWidth = 1;
      for (let deg = 0; deg < 360; deg += 10) {
        const rad = (deg * Math.PI) / 180;
        const inner = maxR - (deg % 30 === 0 ? 9 : 4);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner);
        ctx.lineTo(cx + Math.cos(rad) * maxR, cy + Math.sin(rad) * maxR);
        ctx.stroke();
      }

      // 12 radial spokes
      ctx.strokeStyle = `rgba(201, 178, 107, ${0.09 * gridAlpha})`;
      ctx.lineWidth = 1;
      for (let deg = 0; deg < 360; deg += 30) {
        const rad = (deg * Math.PI) / 180;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(rad) * maxR, cy + Math.sin(rad) * maxR);
        ctx.stroke();
      }

      // Cardinal axis labels (desktop only)
      if (isDesktop) {
        const cardinals = [
          { label: "N 000°", rad: -Math.PI / 2, dx: -16, dy: -14 },
          { label: "E 090°", rad: 0, dx: 10, dy: 0 },
          { label: "S 180°", rad: Math.PI / 2, dx: -16, dy: 14 },
          { label: "O 270°", rad: Math.PI, dx: -44, dy: 0 },
        ];
        ctx.fillStyle = "rgba(213, 220, 228, 0.36)";
        for (const c of cardinals) {
          const x = cx + Math.cos(c.rad) * maxR + c.dx;
          const y = cy + Math.sin(c.rad) * maxR + c.dy;
          ctx.fillText(c.label, x, y);
        }
      }

      // Crisp rotating gold sector sweep (layered translucent arcs)
      const trailArc = 0.72;
      const slices = 24;
      for (let s = 0; s < slices; s++) {
        const t0 = s / slices;
        const t1 = (s + 1) / slices;
        const a0 = sweepAngle - trailArc * (1 - t0);
        const a1 = sweepAngle - trailArc * (1 - t1);
        const alpha = Math.pow(t1, 2.2) * 0.16 * gridAlpha;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, maxR, a0, a1);
        ctx.closePath();
        ctx.fillStyle = `rgba(201, 178, 107, ${alpha})`;
        ctx.fill();
      }

      // Leading razor sweep vector
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(
        cx + Math.cos(sweepAngle) * maxR,
        cy + Math.sin(sweepAngle) * maxR
      );
      ctx.strokeStyle = `rgba(201, 178, 107, ${0.68 * gridAlpha})`;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Active vector link from La Molina HQ to selected sector
      const normAngle = (a: number) => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const currentSweep = normAngle(sweepAngle);
      const selectedId = activeSectorRef.current;

      for (const sector of RADAR_SECTORS) {
        const rad = (sector.angleDeg * Math.PI) / 180;
        const nx = cx + Math.cos(rad) * maxR * sector.radius;
        const ny = cy + Math.sin(rad) * maxR * sector.radius;

        if (!sector.isHq && sector.id === selectedId) {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(nx, ny);
          ctx.strokeStyle = `rgba(201, 178, 107, ${0.46 * gridAlpha})`;
          ctx.setLineDash([3, 4]);
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Pulsing Lima district nodes
      const pulsePhase = (timeMs * 0.001) % 1;

      for (const sector of RADAR_SECTORS) {
        const rad = (sector.angleDeg * Math.PI) / 180;
        const nx = cx + Math.cos(rad) * maxR * sector.radius;
        const ny = cy + Math.sin(rad) * maxR * sector.radius;
        const isSelected = sector.id === selectedId;

        if (sector.isHq) {
          // Surgical signal red HQ beacon (La Molina)
          const hqPulseR = 10 + pulsePhase * 24;
          ctx.beginPath();
          ctx.arc(nx, ny, hqPulseR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(202, 32, 23, ${(1 - pulsePhase) * 0.65 * gridAlpha})`;
          ctx.lineWidth = 1.25;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(nx, ny, 9, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(201, 178, 107, ${0.65 * gridAlpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Sharp diamond center
          ctx.beginPath();
          ctx.moveTo(nx, ny - 5);
          ctx.lineTo(nx + 5, ny);
          ctx.lineTo(nx, ny + 5);
          ctx.lineTo(nx - 5, ny);
          ctx.closePath();
          ctx.fillStyle = "#CA2017";
          ctx.fill();

          if (width >= 640) {
            ctx.font = '600 11px "JetBrains Mono", monospace';
            ctx.fillStyle = `rgba(255, 255, 255, ${0.92 * gridAlpha})`;
            ctx.fillText("LA MOLINA · HQ", nx + 14, ny - 4);
            ctx.font = '400 9px "JetBrains Mono", monospace';
            ctx.fillStyle = `rgba(201, 178, 107, ${0.78 * gridAlpha})`;
            ctx.fillText("FLORA TRISTÁN 364", nx + 14, ny + 9);
          }
          continue;
        }

        // Sweep wake excitation
        const nodeAngle = normAngle(rad);
        const delta = normAngle(currentSweep - nodeAngle);
        const sweepHit = delta < 1.35 ? 1 - delta / 1.35 : 0;

        if (sweepHit > 0.05 || isSelected) {
          const pingRadius = isSelected ? 8 + pulsePhase * 14 : 6 + (1 - sweepHit) * 20;
          const pingAlpha = isSelected
            ? (1 - pulsePhase) * 0.5
            : sweepHit * 0.55;
          ctx.beginPath();
          ctx.arc(nx, ny, pingRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(201, 178, 107, ${pingAlpha * gridAlpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        const dotRadius = isSelected ? 4.2 : 3.0;
        ctx.beginPath();
        ctx.arc(nx, ny, dotRadius, 0, Math.PI * 2);
        ctx.fillStyle = isSelected
          ? "#C9B26B"
          : `rgba(201, 178, 107, ${(0.45 + sweepHit * 0.55) * gridAlpha})`;
        ctx.fill();

        // Crisp crosshair tick on active node
        if (isSelected) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(nx - 9, ny);
          ctx.lineTo(nx - 5, ny);
          ctx.moveTo(nx + 5, ny);
          ctx.lineTo(nx + 9, ny);
          ctx.moveTo(nx, ny - 9);
          ctx.lineTo(nx, ny - 5);
          ctx.moveTo(nx, ny + 5);
          ctx.lineTo(nx, ny + 9);
          ctx.stroke();
        }

        if (width >= 640) {
          const labelOffsetX = Math.cos(rad) < -0.25 ? -10 : 10;
          ctx.textAlign = Math.cos(rad) < -0.25 ? "right" : "left";
          ctx.font = isSelected
            ? '600 10.5px "JetBrains Mono", monospace'
            : '500 10px "JetBrains Mono", monospace';
          ctx.fillStyle = isSelected
            ? `rgba(255, 255, 255, ${0.95 * gridAlpha})`
            : `rgba(213, 220, 228, ${(0.48 + sweepHit * 0.42) * gridAlpha})`;
          ctx.fillText(sector.name.toUpperCase(), nx + labelOffsetX, ny - 2);
          ctx.textAlign = "left";
        }
      }
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (prefersReduced) {
        drawFrame(0);
      }
    });
    ro.observe(canvas);

    if (prefersReduced) {
      drawFrame(0);
      return () => ro.disconnect();
    }

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      sweepAngle += dt * 0.44;
      drawFrame(now);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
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

function LaMolinaDistrictMap() {
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden border-b border-[#D5DCE4] bg-[#F3F5F8] lg:border-r lg:border-b-0">
      <div className="relative flex-1 min-h-[320px] sm:min-h-[380px]">
        <svg
          viewBox="0 0 600 420"
          role="img"
          aria-label="Mapa vectorial esquemático de la sede central de GPS Group en Av. Flora Tristán 364, La Molina, Lima"
          className="h-full w-full object-cover"
        >
          <rect width="600" height="420" fill="#EDF1F5" />

          {/* Architectural block grid */}
          <g stroke="#D5DCE4" strokeWidth="1">
            <line x1="60" y1="0" x2="60" y2="420" />
            <line x1="120" y1="0" x2="120" y2="420" />
            <line x1="180" y1="0" x2="180" y2="420" />
            <line x1="240" y1="0" x2="240" y2="420" />
            <line x1="300" y1="0" x2="300" y2="420" />
            <line x1="360" y1="0" x2="360" y2="420" />
            <line x1="420" y1="0" x2="420" y2="420" />
            <line x1="480" y1="0" x2="480" y2="420" />
            <line x1="540" y1="0" x2="540" y2="420" />
            <line x1="0" y1="60" x2="600" y2="60" />
            <line x1="0" y1="120" x2="600" y2="120" />
            <line x1="0" y1="180" x2="600" y2="180" />
            <line x1="0" y1="240" x2="600" y2="240" />
            <line x1="0" y1="300" x2="600" y2="300" />
            <line x1="0" y1="360" x2="600" y2="360" />
          </g>

          {/* Stylized city blocks */}
          <g fill="#E2E8EF">
            <rect x="74" y="72" width="90" height="58" />
            <rect x="196" y="72" width="84" height="58" />
            <rect x="334" y="72" width="112" height="62" />
            <rect x="468" y="84" width="96" height="50" />
            <rect x="74" y="256" width="102" height="72" />
            <rect x="336" y="246" width="100" height="64" />
            <rect x="468" y="248" width="90" height="84" />
          </g>

          {/* Coverage polar rings around HQ */}
          <circle
            cx="306"
            cy="204"
            r="68"
            fill="rgba(201,178,107,0.08)"
            stroke="#C9B26B"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <circle
            cx="306"
            cy="204"
            r="138"
            fill="none"
            stroke="#082032"
            strokeOpacity="0.16"
            strokeWidth="1"
          />

          {/* Major avenues */}
          {/* Av. Javier Prado Este */}
          <path
            d="M 0 162 L 262 162 L 600 144"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="11"
          />
          <path
            d="M 0 162 L 262 162 L 600 144"
            fill="none"
            stroke="#B6C3D0"
            strokeWidth="1"
            strokeDasharray="6 6"
          />

          {/* Av. La Molina */}
          <path
            d="M 278 0 L 296 420"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="9"
          />
          <path
            d="M 278 0 L 296 420"
            fill="none"
            stroke="#B6C3D0"
            strokeWidth="1"
          />

          {/* Av. Flora Tristán */}
          <path
            d="M 110 208 L 540 200"
            fill="none"
            stroke="#082032"
            strokeWidth="6"
          />
          <path
            d="M 110 208 L 540 200"
            fill="none"
            stroke="#C9B26B"
            strokeWidth="1.2"
          />

          {/* Secondary connector */}
          <path
            d="M 150 420 L 220 206 L 448 0"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="5"
          />

          {/* Street labels */}
          <g
            fill="#475A6E"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9.5"
            fontWeight="600"
            letterSpacing="0.06em"
          >
            <text x="48" y="148">
              AV. JAVIER PRADO ESTE
            </text>
            <text x="394" y="131">
              ÓVALO HUAROCHIRÍ →
            </text>
            <text x="200" y="34">
              ← ATE
            </text>
            <text x="22" y="182">
              ← SAN ISIDRO
            </text>
            <text x="22" y="368">
              ← SURCO / MIRAFLORES
            </text>
            <text x="488" y="392">
              LURÍN ↓
            </text>
            <text
              x="298"
              y="330"
              transform="rotate(-90 298 330)"
            >
              AV. LA MOLINA
            </text>
          </g>

          {/* HQ Pin Marker: Av. Flora Tristán 364 */}
          <g transform="translate(306, 204)">
            <circle
              r="22"
              fill="rgba(202,32,23,0.14)"
              stroke="#CA2017"
              strokeWidth="1"
            />
            <circle r="11" fill="#082032" stroke="#C9B26B" strokeWidth="2" />
            <circle r="4" fill="#CA2017" />
          </g>

          {/* Sharp HQ Callout Card */}
          <g transform="translate(332, 168)">
            <rect
              width="198"
              height="52"
              fill="#082032"
              stroke="#C9B26B"
              strokeWidth="1"
            />
            <rect width="4" height="52" fill="#CA2017" />
            <text
              x="14"
              y="21"
              fill="#C9B26B"
              fontFamily="JetBrains Mono, monospace"
              fontSize="9.5"
              fontWeight="600"
              letterSpacing="0.08em"
            >
              GPS GROUP · BASE CENTRAL
            </text>
            <text
              x="14"
              y="38"
              fill="#FFFFFF"
              fontFamily="DM Sans, sans-serif"
              fontSize="12"
              fontWeight="600"
            >
              Av. Flora Tristán 364, La Molina
            </text>
          </g>

          {/* Compass rose */}
          <g transform="translate(546, 54)">
            <circle
              r="20"
              fill="#FFFFFF"
              stroke="#D5DCE4"
              strokeWidth="1"
            />
            <path d="M 0 -13 L 3.5 0 L 0 13 L -3.5 0 Z" fill="#082032" />
            <path d="M 0 -13 L 3.5 0 L 0 -2 L -3.5 0 Z" fill="#CA2017" />
            <text
              x="0"
              y="-24"
              textAnchor="middle"
              fill="#082032"
              fontFamily="JetBrains Mono, monospace"
              fontSize="9"
              fontWeight="700"
            >
              N
            </text>
          </g>
        </svg>
      </div>

      {/* Coordinates datum bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 bg-[#082032] px-5 py-3.5 text-[10.5px] tracking-[0.12em] text-[#D5DCE4] uppercase sm:px-7"
        style={MONO_FONT}
      >
        <span className="inline-flex items-center gap-2 text-[#FFFFFF]">
          <span className="h-2 w-2 bg-[#CA2017]" />
          12°04&apos;32&quot;S · 76°56&apos;52&quot;W
        </span>
        <span className="text-[#C9B26B]">La Molina · Lima Metropolitana</span>
      </div>
    </div>
  );
}

export function GpsGroupProposal() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeServiceTab, setActiveServiceTab] = useState<ServiceId>("seguridad");
  const [activeSectorIndex, setActiveSectorIndex] = useState<number>(0);

  // Calculator state
  const [selectedServices, setSelectedServices] = useState<ServiceId[]>([
    "seguridad",
    "limpieza",
  ]);
  const [siteCount, setSiteCount] = useState<number>(3);
  const [shiftId, setShiftId] = useState<ShiftId>("12h");
  const [facilityId, setFacilityId] = useState<FacilityId>("oficina");
  const [companyName, setCompanyName] = useState<string>("");
  const [targetDistrict, setTargetDistrict] = useState<string>("");
  const [minServiceWarning, setMinServiceWarning] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<"brief" | "email" | null>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  // Cycle active radar sector smoothly every 3.4s
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveSectorIndex((prev) => (prev + 1) % RADAR_SECTORS.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, []);

  const activeSector = RADAR_SECTORS[activeSectorIndex] ?? RADAR_SECTORS[0];
  const activeService =
    SERVICE_LINES.find((item) => item.id === activeServiceTab) ??
    SERVICE_LINES[0];

  const plan = useMemo(
    () =>
      computeCoveragePlan(
        selectedServices,
        siteCount,
        shiftId,
        facilityId,
        companyName,
        targetDistrict
      ),
    [selectedServices, siteCount, shiftId, facilityId, companyName, targetDistrict]
  );

  function toggleService(id: ServiceId) {
    setSelectedServices((current) => {
      if (current.includes(id)) {
        if (current.length === 1) {
          setMinServiceWarning(true);
          window.setTimeout(() => setMinServiceWarning(false), 2600);
          return current;
        }
        setMinServiceWarning(false);
        return current.filter((item) => item !== id);
      }
      setMinServiceWarning(false);
      return [...current, id];
    });
  }

  function addServiceAndScroll(id: ServiceId) {
    setSelectedServices((current) =>
      current.includes(id) ? current : [...current, id]
    );
    setMinServiceWarning(false);
    const target = document.getElementById("cobertura");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function copyValue(text: string, key: "brief" | "email") {
    const confirm = () => {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2200);
    };
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(confirm)
        .catch(() => fallbackCopy(text, confirm));
    } else {
      fallbackCopy(text, confirm);
    }
  }

  function fallbackCopy(text: string, onDone: () => void) {
    if (typeof document === "undefined") return;
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    try {
      document.execCommand("copy");
      onDone();
    } finally {
      document.body.removeChild(area);
    }
  }

  const sliderPercent = ((siteCount - 1) / 11) * 100;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full overflow-x-clip bg-[#FFFFFF] text-[#082032] selection:bg-[#C9B26B] selection:text-[#082032]"
        style={BODY_FONT}
      >
        <style>{`
          @keyframes gpsMarqueeLeft {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(-50%, 0, 0); }
          }
          @keyframes gpsMarqueeRight {
            0% { transform: translate3d(-50%, 0, 0); }
            100% { transform: translate3d(0, 0, 0); }
          }
          .gps-marquee-left {
            animation: gpsMarqueeLeft 34s linear infinite;
          }
          .gps-marquee-right {
            animation: gpsMarqueeRight 38s linear infinite;
          }
          .gps-marquee-wrap:hover .gps-marquee-left,
          .gps-marquee-wrap:hover .gps-marquee-right {
            animation-play-state: paused;
          }
          @media (prefers-reduced-motion: reduce) {
            .gps-marquee-left,
            .gps-marquee-right {
              animation: none !important;
            }
          }
          .gps-range::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 22px;
            height: 22px;
            background: #C9B26B;
            border: 3px solid #082032;
            border-radius: 0;
            cursor: pointer;
          }
          .gps-range::-moz-range-thumb {
            width: 22px;
            height: 22px;
            background: #C9B26B;
            border: 3px solid #082032;
            border-radius: 0;
            cursor: pointer;
          }
        `}</style>

        {/* SECTION 1: Midnight Operations Sticky Header */}
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#082032]/95 backdrop-blur-md">
          {/* Thin gold top datum bar */}
          <div className="flex h-[3px] w-full bg-[#C9B26B]">
            <span className="h-full w-16 bg-[#CA2017]" />
          </div>

          <div className="mx-auto flex h-[70px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
            <a
              href="#inicio"
              className="flex shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9B26B]"
              aria-label="GPS Group — Inicio"
            >
              <GpsBrandEmblem variant="header" />
              <div className="flex flex-col leading-none">
                <span
                  className="text-[17px] font-bold tracking-[-0.025em] whitespace-nowrap text-white sm:text-[18px]"
                  style={DISPLAY_FONT}
                >
                  GPS Group
                </span>
                <span
                  className="mt-1 hidden text-[9.5px] font-medium tracking-[0.14em] whitespace-nowrap text-[#C9B26B] uppercase lg:block"
                  style={MONO_FONT}
                >
                  Gestión de Personal
                </span>
              </div>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center md:flex md:gap-5 lg:gap-8"
            >
              {[
                { href: "#nosotros", label: "Nosotros" },
                { href: "#servicios", label: "Servicios" },
                { href: "#clientes", label: "Clientes" },
                { href: "#contacto", label: "Contacto" },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="whitespace-nowrap shrink-0 text-[13px] font-medium tracking-[0.02em] text-[#D5DCE4] transition-colors hover:text-[#C9B26B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9B26B]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#cobertura"
                className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap bg-[#C9B26B] px-4 text-[11.5px] font-semibold tracking-[0.08em] text-[#082032] uppercase transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9B26B] lg:px-5"
                style={MONO_FONT}
              >
                <span className="h-1.5 w-1.5 bg-[#CA2017]" />
                <span>Cotizar cobertura</span>
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-white/20 text-white transition-colors hover:border-[#C9B26B] hover:text-[#C9B26B] md:hidden"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Scroll-progress gold rule */}
          <motion.div
            aria-hidden="true"
            className="h-[2px] origin-left bg-[#C9B26B]"
            style={{ scaleX: smoothProgress }}
          />

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: TACTICAL_EASE }}
                className="overflow-hidden border-t border-white/10 bg-[#082032] md:hidden"
              >
                <nav
                  aria-label="Navegación móvil"
                  className="flex flex-col divide-y divide-white/10 px-4"
                >
                  {[
                    { href: "#nosotros", label: "Nosotros", index: "01" },
                    { href: "#servicios", label: "Servicios", index: "02" },
                    { href: "#clientes", label: "Clientes", index: "03" },
                    { href: "#cobertura", label: "Cobertura", index: "04" },
                    { href: "#contacto", label: "Contacto", index: "05" },
                  ].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[52px] items-center justify-between text-[15px] font-medium text-white"
                    >
                      <span>{item.label}</span>
                      <span
                        className="text-[11px] tracking-[0.14em] text-[#C9B26B]"
                        style={MONO_FONT}
                      >
                        {item.index}
                      </span>
                    </a>
                  ))}
                  <div className="flex flex-col gap-3 py-5">
                    <a
                      href="#cobertura"
                      onClick={() => setMobileMenuOpen(false)}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#C9B26B] px-5 text-[12px] font-semibold tracking-[0.1em] text-[#082032] uppercase"
                      style={MONO_FONT}
                    >
                      <span>Cotizar cobertura</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11.5px] text-[#D5DCE4]"
                      style={MONO_FONT}
                    >
                      <a href={CONTACT_PHONE_HREF}>{CONTACT_PHONE_DISPLAY}</a>
                      <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                    </div>
                  </div>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main id="inicio">
          {/* SECTION 2: Tactical Radar Canvas + Architectural Video Hero */}
          <section className="relative flex min-h-[88vh] w-full flex-col justify-between overflow-hidden bg-[#082032] text-white">
            {/* Background layer 1: subtle architectural looping video */}
            <video
              src={HERO_VIDEO_SRC}
              poster={LOBBY_PHOTO_SRC}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
            />

            {/* Background layer 2: clean architectural scrim for guaranteed contrast */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#082032] via-[#082032]/85 to-[#082032]/45"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#082032] via-transparent to-[#082032]/40"
            />

            {/* Background layer 3: 60fps HTML5 Canvas Lima Operational Radar */}
            <LimaRadarCanvas activeSectorId={activeSector.id} />

            {/* Hero content grid */}
            <div className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-10 px-4 pt-14 pb-12 sm:px-8 sm:pt-18 lg:grid-cols-12 lg:gap-8 lg:px-12 lg:py-20">
              <div className="lg:col-span-7">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: TACTICAL_EASE }}
                  className="inline-flex items-center gap-2.5 border border-[#C9B26B]/45 bg-[#082032]/80 px-3.5 py-2 text-[10.5px] font-medium tracking-[0.14em] text-[#C9B26B] uppercase sm:text-[11px]"
                  style={MONO_FONT}
                >
                  <span className="h-2 w-2 shrink-0 bg-[#CA2017]" />
                  <span>La Molina · Av. Flora Tristán 364</span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: TACTICAL_EASE }}
                  className="mt-6 max-w-[17ch] text-[clamp(2.05rem,4.6vw,4.15rem)] leading-[1.03] font-bold tracking-[-0.035em] text-white"
                  style={DISPLAY_FONT}
                >
                  Seguridad privada, limpieza y saneamiento{" "}
                  <span className="text-[#C9B26B]">integrados</span> para tu
                  operación.
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.16, ease: TACTICAL_EASE }}
                  className="mt-6 max-w-[54ch] text-[15.5px] leading-[1.65] text-[#D5DCE4] sm:text-[17px]"
                >
                  Gestión de Personal a su Servicio en Lima Metropolitana.
                  Cuatro frentes operativos coordinados bajo supervisión en
                  campo, control documental y continuidad para empresas e
                  instituciones.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.24, ease: TACTICAL_EASE }}
                  className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
                >
                  <a
                    href="#cobertura"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2.5 bg-[#C9B26B] px-6 text-[12px] font-semibold tracking-[0.09em] text-[#082032] uppercase transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9B26B]"
                    style={MONO_FONT}
                  >
                    <span>Dimensionar cobertura</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#clientes"
                    className="inline-flex min-h-[50px] items-center justify-center border border-white/30 bg-[#082032]/55 px-6 text-[13px] font-medium text-white transition-colors hover:border-[#C9B26B] hover:text-[#C9B26B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9B26B]"
                  >
                    Ver clientes corporativos
                  </a>
                </motion.div>

                {/* Inline executive datum bar */}
                <motion.dl
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.34, ease: TACTICAL_EASE }}
                  className="mt-10 grid max-w-[600px] grid-cols-3 border-t border-white/15 pt-6 sm:mt-12"
                >
                  <div className="pr-3">
                    <dt
                      className="text-[10px] tracking-[0.12em] text-[#C9B26B] uppercase"
                      style={MONO_FONT}
                    >
                      Operación
                    </dt>
                    <dd
                      className="mt-1 text-[15px] font-semibold text-white sm:text-[18px]"
                      style={DISPLAY_FONT}
                    >
                      24/7
                    </dd>
                  </div>
                  <div className="border-l border-white/15 px-3 sm:px-5">
                    <dt
                      className="text-[10px] tracking-[0.12em] text-[#C9B26B] uppercase"
                      style={MONO_FONT}
                    >
                      Frentes
                    </dt>
                    <dd
                      className="mt-1 text-[15px] font-semibold text-white sm:text-[18px]"
                      style={DISPLAY_FONT}
                    >
                      04 líneas
                    </dd>
                  </div>
                  <div className="border-l border-white/15 pl-3 sm:pl-5">
                    <dt
                      className="text-[10px] tracking-[0.12em] text-[#C9B26B] uppercase"
                      style={MONO_FONT}
                    >
                      Central
                    </dt>
                    <dd
                      className="mt-1 truncate text-[14px] font-semibold text-white sm:text-[16px]"
                      style={DISPLAY_FONT}
                    >
                      La Molina
                    </dd>
                  </div>
                </motion.dl>
              </div>

              {/* Right interactive tactical sector telemetry readout */}
              <div className="flex flex-col justify-end lg:col-span-5 lg:items-end lg:self-end">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.3, ease: TACTICAL_EASE }}
                  className="w-full max-w-[380px] border border-[#C9B26B]/35 bg-[#082032]/82 backdrop-blur-sm"
                >
                  <div
                    className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[10px] tracking-[0.14em] text-[#C9B26B] uppercase"
                    style={MONO_FONT}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Radar className="h-3.5 w-3.5" />
                      Radar operativo · Lima
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-white">
                      <span className="h-1.5 w-1.5 bg-[#CA2017]" />
                      Activo
                    </span>
                  </div>

                  <div className="p-4">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeSector.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.25, ease: TACTICAL_EASE }}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            className="text-[19px] font-bold tracking-[-0.02em] text-white"
                            style={DISPLAY_FONT}
                          >
                            {activeSector.name}
                          </span>
                          <span
                            className="text-[10.5px] font-semibold tracking-[0.1em] text-[#C9B26B]"
                            style={MONO_FONT}
                          >
                            {activeSector.code}
                          </span>
                        </div>
                        <p
                          className="mt-1 text-[10.5px] tracking-[0.06em] text-[#D5DCE4]/75"
                          style={MONO_FONT}
                        >
                          {activeSector.coords}
                        </p>
                        <p className="mt-2.5 text-[13px] font-medium text-[#FFFFFF]">
                          {activeSector.lines}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#D5DCE4]/80">
                          {activeSector.responseNote}
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    {/* Sector selector pills */}
                    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
                      {RADAR_SECTORS.map((sector, idx) => {
                        const isActive = idx === activeSectorIndex;
                        return (
                          <button
                            key={sector.id}
                            type="button"
                            onClick={() => setActiveSectorIndex(idx)}
                            className={`border px-2 py-1 text-[9.5px] font-medium tracking-[0.08em] uppercase transition-colors ${
                              isActive
                                ? "border-[#C9B26B] bg-[#C9B26B] text-[#082032]"
                                : "border-white/15 bg-transparent text-[#D5DCE4] hover:border-[#C9B26B]/60 hover:text-white"
                            }`}
                            style={MONO_FONT}
                          >
                            {sector.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Crisp bottom hero coordinate bar */}
            <div
              className="relative z-10 border-t border-[#C9B26B]/25 bg-[#082032]/90"
              style={MONO_FONT}
            >
              <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-3 text-[10px] tracking-[0.14em] text-[#D5DCE4]/80 uppercase sm:px-8 lg:px-12">
                <span>GPS Group · Gestión de Personal a su Servicio</span>
                <a
                  href={CONTACT_PHONE_HREF}
                  className="text-[#C9B26B] transition-colors hover:text-white"
                >
                  {CONTACT_PHONE_DISPLAY} · {CONTACT_EMAIL}
                </a>
              </div>
            </div>
          </section>

          {/* SECTION 3: Institutional Client Trust Wall + Dual Marquee */}
          <section
            id="clientes"
            className="border-b border-[#D5DCE4] bg-[#FFFFFF] py-16 sm:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 gap-6 pb-10 lg:grid-cols-12 lg:items-end lg:pb-12">
                <div className="lg:col-span-7">
                  <p
                    className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#17284F] uppercase"
                    style={MONO_FONT}
                  >
                    <span className="h-2 w-2 bg-[#CA2017]" />
                    01 · Respaldo institucional
                  </p>
                  <h2
                    className="mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.08] font-bold tracking-[-0.03em] text-[#082032]"
                    style={DISPLAY_FONT}
                  >
                    Empresas e instituciones que confían su continuidad
                    operativa
                  </h2>
                </div>
                <p className="max-w-[46ch] text-[15px] leading-[1.65] text-[#45566B] lg:col-span-5 lg:justify-self-end">
                  Experiencia atendiendo organizaciones del sector público,
                  comercio exterior, salud corporativa, hospitalidad e industria
                  en Lima Metropolitana.
                </p>
              </div>

              {/* Scroll-triggered KPI counters bar */}
              <div className="grid grid-cols-2 border border-[#D5DCE4] bg-[#D5DCE4] gap-px lg:grid-cols-4">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, ease: TACTICAL_EASE }}
                  className="bg-[#FFFFFF] p-5 sm:p-7"
                >
                  <p
                    className="text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-bold tracking-[-0.03em] text-[#082032]"
                    style={DISPLAY_FONT}
                  >
                    <AnimatedCounter value={4} />
                  </p>
                  <p
                    className="mt-2.5 text-[11px] font-medium tracking-[0.12em] text-[#45566B] uppercase"
                    style={MONO_FONT}
                  >
                    Líneas integradas
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: 0.06, ease: TACTICAL_EASE }}
                  className="bg-[#FFFFFF] p-5 sm:p-7"
                >
                  <p
                    className="text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-bold tracking-[-0.03em] text-[#082032]"
                    style={DISPLAY_FONT}
                  >
                    <AnimatedCounter value={24} suffix="/7" />
                  </p>
                  <p
                    className="mt-2.5 text-[11px] font-medium tracking-[0.12em] text-[#45566B] uppercase"
                    style={MONO_FONT}
                  >
                    Continuidad operativa
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: 0.12, ease: TACTICAL_EASE }}
                  className="bg-[#FFFFFF] p-5 sm:p-7"
                >
                  <p
                    className="text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-bold tracking-[-0.03em] text-[#17284F]"
                    style={DISPLAY_FONT}
                  >
                    <AnimatedCounter value={8} suffix="+" />
                  </p>
                  <p
                    className="mt-2.5 text-[11px] font-medium tracking-[0.12em] text-[#45566B] uppercase"
                    style={MONO_FONT}
                  >
                    Sectores atendidos
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: 0.18, ease: TACTICAL_EASE }}
                  className="bg-[#082032] p-5 text-white sm:p-7"
                >
                  <p
                    className="text-[clamp(1.6rem,2.6vw,2.2rem)] leading-none font-bold tracking-[-0.025em] text-[#C9B26B]"
                    style={DISPLAY_FONT}
                  >
                    La Molina
                  </p>
                  <p
                    className="mt-2.5 text-[11px] font-medium tracking-[0.12em] text-[#D5DCE4] uppercase"
                    style={MONO_FONT}
                  >
                    Base central Lima
                  </p>
                </motion.div>
              </div>

              {/* Uniform crisp white 8-logo architectural proof wall */}
              <div className="mt-10 grid grid-cols-2 gap-px border border-[#D5DCE4] bg-[#D5DCE4] sm:grid-cols-4">
                {CLIENT_LOGOS.map((client, idx) => (
                  <motion.div
                    key={client.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.4,
                      delay: idx * 0.04,
                      ease: TACTICAL_EASE,
                    }}
                    className="group flex flex-col justify-between bg-[#FFFFFF] p-4 transition-colors hover:bg-[#F3F5F8] sm:p-6"
                  >
                    <div className="flex aspect-[3/2] w-full items-center justify-center p-2">
                      <img
                        src={client.src}
                        alt={`Logo de ${client.name}`}
                        className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#D5DCE4]/70 pt-2.5">
                      <span className="truncate text-[12px] font-semibold text-[#082032]">
                        {client.name}
                      </span>
                      <span
                        className="hidden truncate text-[9.5px] tracking-[0.08em] text-[#5B6B7D] uppercase xl:inline"
                        style={MONO_FONT}
                      >
                        {client.sector}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Dual infinite corporate marquee */}
            <div className="gps-marquee-wrap mt-10 w-full overflow-hidden border-y border-[#D5DCE4] bg-[#F3F5F8] py-4">
              {/* Row 1: left scroll */}
              <div className="gps-marquee-left flex w-max items-center gap-3 pr-3">
                {[...CLIENT_LOGOS, ...CLIENT_LOGOS].map((client, idx) => (
                  <div
                    key={`m1-${client.id}-${idx}`}
                    className="flex h-[68px] w-[170px] shrink-0 items-center justify-center border border-[#D5DCE4] bg-[#FFFFFF] px-4 py-2 sm:w-[196px]"
                  >
                    <img
                      src={client.src}
                      alt={idx < CLIENT_LOGOS.length ? client.name : ""}
                      aria-hidden={idx >= CLIENT_LOGOS.length}
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </div>
                ))}
              </div>

              {/* Row 2: right scroll */}
              <div className="gps-marquee-right mt-3 flex w-max items-center gap-3 pr-3">
                {[...[...CLIENT_LOGOS].reverse(), ...[...CLIENT_LOGOS].reverse()].map(
                  (client, idx) => (
                    <div
                      key={`m2-${client.id}-${idx}`}
                      className="flex h-[52px] shrink-0 items-center gap-3 border border-[#D5DCE4] bg-[#FFFFFF] px-4"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 bg-[#C9B26B]" />
                      <span
                        className="text-[11px] font-semibold tracking-[0.1em] whitespace-nowrap text-[#082032] uppercase"
                        style={MONO_FONT}
                      >
                        {client.name}
                      </span>
                      <span
                        className="border-l border-[#D5DCE4] pl-3 text-[10px] tracking-[0.08em] whitespace-nowrap text-[#5B6B7D] uppercase"
                        style={MONO_FONT}
                      >
                        {client.sector}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          </section>

          {/* SECTION 4: 4 Service Lines Interactive Command Tabs */}
          <section
            id="servicios"
            className="border-b border-[#D5DCE4] bg-[#F3F5F8] py-16 sm:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
              <div className="flex flex-col justify-between gap-4 pb-10 lg:flex-row lg:items-end lg:pb-12">
                <div>
                  <p
                    className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#17284F] uppercase"
                    style={MONO_FONT}
                  >
                    <span className="h-2 w-2 bg-[#CA2017]" />
                    02 · Portafolio operativo
                  </p>
                  <h2
                    className="mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.08] font-bold tracking-[-0.03em] text-[#082032]"
                    style={DISPLAY_FONT}
                  >
                    Cuatro líneas de servicio bajo un mando unificado
                  </h2>
                </div>
                <p className="max-w-[42ch] text-[15px] leading-[1.6] text-[#45566B]">
                  Selecciona una línea operativa para revisar entregables,
                  protocolos de control y frecuencia de supervisión.
                </p>
              </div>

              {/* Command Tab Bar with Framer Motion layoutId gold bar */}
              <div
                role="tablist"
                aria-label="Líneas de servicio de GPS Group"
                className="grid grid-cols-2 border border-[#D5DCE4] bg-[#FFFFFF] lg:grid-cols-4"
              >
                {SERVICE_LINES.map((service) => {
                  const isActive = service.id === activeServiceTab;
                  const Icon = service.icon;
                  return (
                    <button
                      key={service.id}
                      role="tab"
                      type="button"
                      id={`tab-${service.id}`}
                      aria-selected={isActive}
                      aria-controls={`panel-${service.id}`}
                      onClick={() => setActiveServiceTab(service.id)}
                      className={`relative flex min-h-[76px] flex-col justify-between border-b border-[#D5DCE4] odd:border-r px-4 py-4 text-left transition-colors sm:px-6 lg:border-r lg:border-b-0 lg:last:border-r-0 ${
                        isActive
                          ? "bg-[#082032] text-white"
                          : "bg-[#FFFFFF] text-[#082032] hover:bg-[#F3F5F8]"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span
                          className={`text-[10.5px] font-semibold tracking-[0.14em] ${
                            isActive ? "text-[#C9B26B]" : "text-[#5B6B7D]"
                          }`}
                          style={MONO_FONT}
                        >
                          {service.index}
                        </span>
                        <Icon
                          className={`h-4 w-4 ${
                            isActive ? "text-[#C9B26B]" : "text-[#17284F]"
                          }`}
                        />
                      </div>
                      <span
                        className="mt-3 text-[13.5px] leading-tight font-semibold sm:text-[15px]"
                        style={DISPLAY_FONT}
                      >
                        {service.tabLabel}
                      </span>

                      {isActive && (
                        <motion.span
                          layoutId="gps-active-service-bar"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute right-0 bottom-0 left-0 h-[4px] bg-[#C9B26B]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Detail Panel */}
              <div className="mt-px border border-t-0 border-[#D5DCE4] bg-[#FFFFFF]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeService.id}
                    role="tabpanel"
                    id={`panel-${activeService.id}`}
                    aria-labelledby={`tab-${activeService.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: TACTICAL_EASE }}
                    className="grid grid-cols-1 lg:grid-cols-12"
                  >
                    {/* Left info & deliverables */}
                    <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-[#D5DCE4] lg:p-11">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <span
                            className="inline-flex items-center gap-1.5 bg-[#082032] px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.12em] text-[#C9B26B] uppercase"
                            style={MONO_FONT}
                          >
                            Línea {activeService.index}
                          </span>
                          <span
                            className="inline-flex items-center gap-1.5 border border-[#D5DCE4] bg-[#F3F5F8] px-2.5 py-1 text-[10.5px] font-medium tracking-[0.08em] text-[#17284F] uppercase"
                            style={MONO_FONT}
                          >
                            <span className="h-1.5 w-1.5 bg-[#CA2017]" />
                            {activeService.slaTag}
                          </span>
                        </div>

                        <h3
                          className="mt-5 text-[clamp(1.6rem,2.6vw,2.25rem)] leading-[1.1] font-bold tracking-[-0.025em] text-[#082032]"
                          style={DISPLAY_FONT}
                        >
                          {activeService.title}
                        </h3>

                        <p className="mt-4 max-w-[58ch] text-[15.5px] leading-[1.65] text-[#45566B]">
                          {activeService.summary}
                        </p>

                        <div className="mt-7 border-t border-[#D5DCE4] pt-6">
                          <p
                            className="text-[10.5px] font-semibold tracking-[0.14em] text-[#17284F] uppercase"
                            style={MONO_FONT}
                          >
                            Alcance operativo incluido
                          </p>
                          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {activeService.deliverables.map((item, idx) => (
                              <motion.li
                                key={item}
                                initial={{ opacity: 0, x: -6 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                  duration: 0.25,
                                  delay: idx * 0.05,
                                  ease: TACTICAL_EASE,
                                }}
                                className="flex items-start gap-2.5 border border-[#D5DCE4]/80 bg-[#F3F5F8]/60 p-3.5 text-[13.5px] leading-[1.5] text-[#082032]"
                              >
                                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#17284F]" />
                                <span>{item}</span>
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="mt-8 flex flex-col gap-5 border-t border-[#D5DCE4] pt-6 sm:flex-row sm:items-end sm:justify-between">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                          <div>
                            <p
                              className="text-[10px] tracking-[0.12em] text-[#5B6B7D] uppercase"
                              style={MONO_FONT}
                            >
                              Supervisión
                            </p>
                            <p className="mt-1 text-[13.5px] font-semibold text-[#082032]">
                              {activeService.supervisionCadence}
                            </p>
                          </div>
                          <div>
                            <p
                              className="text-[10px] tracking-[0.12em] text-[#5B6B7D] uppercase"
                              style={MONO_FONT}
                            >
                              Cumplimiento
                            </p>
                            <p className="mt-1 text-[13.5px] font-semibold text-[#082032]">
                              {activeService.protocolSummary}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => addServiceAndScroll(activeService.id)}
                          className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 bg-[#082032] px-5 text-[11.5px] font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-[#17284F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9B26B]"
                          style={MONO_FONT}
                        >
                          <span>Dimensionar esta línea</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#C9B26B]" />
                        </button>
                      </div>
                    </div>

                    {/* Right photographic frame with tactical corner ticks */}
                    <div className="flex flex-col bg-[#082032] lg:col-span-5">
                      <div className="relative aspect-[16/10] w-full flex-1 overflow-hidden lg:aspect-auto">
                        <img
                          src={activeService.image}
                          alt={activeService.imageAlt}
                          className={`h-full w-full object-cover ${activeService.imagePosition} ${activeService.imageFilterClass}`}
                        />
                        {/* Tactical subtle gradient for badge legibility */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#082032]/85 via-transparent to-[#082032]/25"
                        />

                        {/* Corner L-brackets */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-4 left-4 h-5 w-5 border-t-2 border-l-2 border-[#C9B26B]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-4 right-4 h-5 w-5 border-t-2 border-r-2 border-[#C9B26B]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-4 left-4 h-5 w-5 border-b-2 border-l-2 border-[#C9B26B]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute right-4 bottom-4 h-5 w-5 border-r-2 border-b-2 border-[#C9B26B]"
                        />

                        <div className="absolute top-6 left-6 right-6 flex items-center justify-between gap-2">
                          <span
                            className="bg-[#082032]/85 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#C9B26B] uppercase"
                            style={MONO_FONT}
                          >
                            {activeService.captionCode}
                          </span>
                        </div>

                        <div className="absolute right-6 bottom-6 left-6 flex flex-wrap gap-1.5">
                          {activeService.highlights.map((chip) => (
                            <span
                              key={chip}
                              className="border border-white/25 bg-[#082032]/80 px-2.5 py-1 text-[10px] tracking-[0.08em] text-white uppercase"
                              style={MONO_FONT}
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div
                        className="flex items-center justify-between gap-3 border-t border-[#C9B26B]/30 bg-[#082032] px-5 py-3.5 text-[10.5px] tracking-[0.1em] text-[#D5DCE4] uppercase"
                        style={MONO_FONT}
                      >
                        <span>{activeService.captionText}</span>
                        <span className="text-[#C9B26B]">
                          GPS · {activeService.index}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </section>

          {/* SECTION 5: Interactive B2B Coverage & Staffing Calculator */}
          <section
            id="cobertura"
            className="relative border-b border-[#082032] bg-[#17284F] py-16 text-white sm:py-24"
          >
            {/* Architectural drafting grid backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
                backgroundSize: "64px 64px",
              }}
            />

            <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 gap-5 pb-10 lg:grid-cols-12 lg:items-end lg:pb-12">
                <div className="lg:col-span-7">
                  <p
                    className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#C9B26B] uppercase"
                    style={MONO_FONT}
                  >
                    <span className="h-2 w-2 bg-[#CA2017]" />
                    03 · Dimensionamiento B2B
                  </p>
                  <h2
                    className="mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.08] font-bold tracking-[-0.03em] text-white"
                    style={DISPLAY_FONT}
                  >
                    Calcula tu dotación y genera tu requerimiento técnico
                  </h2>
                </div>
                <p className="max-w-[44ch] text-[15px] leading-[1.6] text-[#D5DCE4] lg:col-span-5 lg:justify-self-end">
                  Combina cualquiera de las 4 líneas operativas, ajusta el
                  número de sedes y obtén un estimado referencial en soles con
                  código de solicitud listo para envío.
                </p>
              </div>

              <div className="grid grid-cols-1 border border-white/15 lg:grid-cols-12">
                {/* Left controls */}
                <div className="flex flex-col gap-8 bg-[#17284F]/95 p-5 sm:p-8 lg:col-span-7 lg:border-r lg:border-white/15 lg:p-10">
                  {/* Step 1: Services toggle */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className="text-[11px] font-semibold tracking-[0.14em] text-[#C9B26B] uppercase"
                        style={MONO_FONT}
                      >
                        01 / Líneas requeridas
                      </p>
                      <span
                        className="text-[10.5px] tracking-[0.08em] text-[#D5DCE4]"
                        style={MONO_FONT}
                      >
                        {selectedServices.length} de 4 activas
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {SERVICE_LINES.map((service) => {
                        const checked = selectedServices.includes(service.id);
                        const Icon = service.icon;
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => toggleService(service.id)}
                            aria-pressed={checked}
                            className={`flex min-h-[68px] items-start justify-between gap-3 border p-4 text-left transition-colors ${
                              checked
                                ? "border-[#C9B26B] bg-[#082032] text-white"
                                : "border-white/20 bg-white/[0.04] text-[#D5DCE4] hover:border-white/45 hover:bg-white/[0.08]"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <Icon
                                className={`mt-0.5 h-4 w-4 shrink-0 ${
                                  checked ? "text-[#C9B26B]" : "text-[#D5DCE4]"
                                }`}
                              />
                              <div>
                                <p
                                  className="text-[14px] leading-snug font-semibold"
                                  style={DISPLAY_FONT}
                                >
                                  {service.tabLabel}
                                </p>
                                <p
                                  className="mt-0.5 text-[10px] tracking-[0.08em] text-[#D5DCE4]/75 uppercase"
                                  style={MONO_FONT}
                                >
                                  {service.slaTag}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border ${
                                checked
                                  ? "border-[#C9B26B] bg-[#C9B26B] text-[#082032]"
                                  : "border-white/30"
                              }`}
                            >
                              {checked && <Check className="h-3.5 w-3.5" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <AnimatePresence>
                      {minServiceWarning && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          role="alert"
                          className="mt-3 inline-flex items-center gap-2 border-l-2 border-[#CA2017] bg-[#082032] px-3 py-2 text-[12px] text-white"
                        >
                          <span className="h-1.5 w-1.5 bg-[#CA2017]" />
                          Mantén al menos una línea operativa seleccionada.
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Step 2: Sites slider */}
                  <div className="border-t border-white/15 pt-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label
                        htmlFor="gps-sites-slider"
                        className="text-[11px] font-semibold tracking-[0.14em] text-[#C9B26B] uppercase"
                        style={MONO_FONT}
                      >
                        02 / Cantidad de sedes (1–12)
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSiteCount((prev) => Math.max(1, prev - 1))
                          }
                          disabled={siteCount <= 1}
                          aria-label="Reducir sedes"
                          className="inline-flex h-9 w-9 items-center justify-center border border-white/25 text-white transition-colors hover:border-[#C9B26B] hover:text-[#C9B26B] disabled:opacity-35"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span
                          className="min-w-[82px] border border-[#C9B26B]/60 bg-[#082032] px-3 py-1.5 text-center text-[15px] font-bold text-[#C9B26B]"
                          style={MONO_FONT}
                        >
                          {padTwo(siteCount)} {siteCount === 1 ? "sede" : "sedes"}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSiteCount((prev) => Math.min(12, prev + 1))
                          }
                          disabled={siteCount >= 12}
                          aria-label="Aumentar sedes"
                          className="inline-flex h-9 w-9 items-center justify-center border border-white/25 text-white transition-colors hover:border-[#C9B26B] hover:text-[#C9B26B] disabled:opacity-35"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-5">
                      <input
                        id="gps-sites-slider"
                        type="range"
                        min={1}
                        max={12}
                        step={1}
                        value={siteCount}
                        onChange={(e) => setSiteCount(Number(e.target.value))}
                        className="gps-range h-2 w-full cursor-pointer appearance-none"
                        style={{
                          background: `linear-gradient(to right, #C9B26B ${sliderPercent}%, rgba(255,255,255,0.18) ${sliderPercent}%)`,
                        }}
                      />
                      <div className="mt-3 flex items-center justify-between">
                        {SITE_MARKS.map((mark) => (
                          <button
                            key={mark}
                            type="button"
                            onClick={() => setSiteCount(mark)}
                            className={`text-[11px] tracking-[0.08em] transition-colors ${
                              siteCount === mark
                                ? "font-bold text-[#C9B26B]"
                                : "text-[#D5DCE4]/70 hover:text-white"
                            }`}
                            style={MONO_FONT}
                          >
                            {padTwo(mark)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Step 3: Shift schedule */}
                  <div className="border-t border-white/15 pt-7">
                    <p
                      className="text-[11px] font-semibold tracking-[0.14em] text-[#C9B26B] uppercase"
                      style={MONO_FONT}
                    >
                      03 / Régimen horario
                    </p>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {SHIFT_OPTIONS.map((option) => {
                        const active = shiftId === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setShiftId(option.id)}
                            aria-pressed={active}
                            className={`flex flex-col border p-4 text-left transition-colors ${
                              active
                                ? "border-[#C9B26B] bg-[#082032] text-white"
                                : "border-white/20 bg-white/[0.04] text-[#D5DCE4] hover:border-white/45"
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span
                                className="text-[14px] font-bold"
                                style={DISPLAY_FONT}
                              >
                                {option.label}
                              </span>
                              <Clock
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  active ? "text-[#C9B26B]" : "text-[#D5DCE4]/70"
                                }`}
                              />
                            </div>
                            <span className="mt-2 text-[12px] leading-[1.45] text-[#D5DCE4]/80">
                              {option.detail}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 4: Facility size / type */}
                  <div className="border-t border-white/15 pt-7">
                    <p
                      className="text-[11px] font-semibold tracking-[0.14em] text-[#C9B26B] uppercase"
                      style={MONO_FONT}
                    >
                      04 / Tipo de instalación
                    </p>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {FACILITY_OPTIONS.map((option) => {
                        const active = facilityId === option.id;
                        const Icon = option.icon;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setFacilityId(option.id)}
                            aria-pressed={active}
                            className={`flex items-start gap-3 border p-4 text-left transition-colors ${
                              active
                                ? "border-[#C9B26B] bg-[#082032] text-white"
                                : "border-white/20 bg-white/[0.04] text-[#D5DCE4] hover:border-white/45"
                            }`}
                          >
                            <Icon
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                active ? "text-[#C9B26B]" : "text-[#D5DCE4]/80"
                              }`}
                            />
                            <div>
                              <p
                                className="text-[14px] font-semibold"
                                style={DISPLAY_FONT}
                              >
                                {option.label}
                              </p>
                              <p className="mt-0.5 text-[12px] leading-[1.4] text-[#D5DCE4]/80">
                                {option.detail}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional procurement context */}
                  <div className="grid grid-cols-1 gap-4 border-t border-white/15 pt-7 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="gps-company"
                        className="block text-[10.5px] font-medium tracking-[0.12em] text-[#D5DCE4] uppercase"
                        style={MONO_FONT}
                      >
                        Empresa / Entidad (opcional)
                      </label>
                      <input
                        id="gps-company"
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Ej. Inversiones San Borja S.A.C."
                        className="mt-2 min-h-[44px] w-full border border-white/25 bg-[#082032] px-3.5 text-[14px] text-white placeholder:text-[#D5DCE4]/40 focus:border-[#C9B26B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="gps-district"
                        className="block text-[10.5px] font-medium tracking-[0.12em] text-[#D5DCE4] uppercase"
                        style={MONO_FONT}
                      >
                        Distrito(s) objetivo (opcional)
                      </label>
                      <input
                        id="gps-district"
                        type="text"
                        value={targetDistrict}
                        onChange={(e) => setTargetDistrict(e.target.value)}
                        placeholder="Ej. La Molina, San Isidro"
                        className="mt-2 min-h-[44px] w-full border border-white/25 bg-[#082032] px-3.5 text-[14px] text-white placeholder:text-[#D5DCE4]/40 focus:border-[#C9B26B] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Right recessed output console */}
                <div className="flex flex-col justify-between bg-[#082032] p-5 sm:p-8 lg:col-span-5 lg:p-9">
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-[#C9B26B]/35 pb-4">
                      <span
                        className="text-[10.5px] font-semibold tracking-[0.14em] text-[#C9B26B] uppercase"
                        style={MONO_FONT}
                      >
                        Resumen ejecutivo
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5 border border-[#C9B26B]/45 px-2.5 py-1 text-[11px] font-bold tracking-[0.08em] text-white"
                        style={MONO_FONT}
                      >
                        <span className="h-1.5 w-1.5 bg-[#CA2017]" />
                        {plan.code}
                      </span>
                    </div>

                    {/* Headline monthly bracket */}
                    <div className="mt-5 border-b border-white/10 pb-5">
                      <p
                        className="text-[10px] tracking-[0.12em] text-[#D5DCE4]/75 uppercase"
                        style={MONO_FONT}
                      >
                        Inversión mensual estimada (referencial)
                      </p>
                      <p
                        className="mt-1.5 text-[clamp(1.5rem,2.4vw,2rem)] leading-tight font-bold tracking-[-0.025em] text-[#C9B26B]"
                        style={DISPLAY_FONT}
                      >
                        {formatPen(plan.monthlyMin)} –{" "}
                        {formatPen(plan.monthlyMax)}
                      </p>
                      <p className="mt-1 text-[11.5px] text-[#D5DCE4]/70">
                        Valores orientativos en soles. Propuesta final sujeta a
                        visita técnica de levantamiento.
                      </p>
                    </div>

                    {/* Key operational metrics */}
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="border border-white/12 bg-white/[0.03] p-3.5">
                        <p
                          className="text-[9.5px] tracking-[0.12em] text-[#D5DCE4]/70 uppercase"
                          style={MONO_FONT}
                        >
                          Dotación estimada
                        </p>
                        <p
                          className="mt-1 text-[16px] font-bold text-white"
                          style={DISPLAY_FONT}
                        >
                          {plan.totalMaxPositions > 0
                            ? `${plan.totalMinPositions}–${plan.totalMaxPositions} puestos`
                            : `${plan.brigadeMin}–${plan.brigadeMax} cuadrillas`}
                        </p>
                        {plan.totalMaxPositions > 0 && plan.hasBrigade && (
                          <p className="mt-0.5 text-[11px] text-[#C9B26B]">
                            + {plan.brigadeMin}–{plan.brigadeMax} cuadrilla(s)
                            saneamiento
                          </p>
                        )}
                      </div>

                      <div className="border border-white/12 bg-white/[0.03] p-3.5">
                        <p
                          className="text-[9.5px] tracking-[0.12em] text-[#D5DCE4]/70 uppercase"
                          style={MONO_FONT}
                        >
                          Nivel de supervisión
                        </p>
                        <p
                          className="mt-1 text-[15px] font-bold text-white"
                          style={DISPLAY_FONT}
                        >
                          {plan.supervisionTier}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#D5DCE4]/70">
                          {plan.slaWindow}
                        </p>
                      </div>
                    </div>

                    {/* Breakdown lines */}
                    <div className="mt-5 border-t border-white/10 pt-4">
                      <p
                        className="text-[10px] tracking-[0.12em] text-[#D5DCE4]/75 uppercase"
                        style={MONO_FONT}
                      >
                        Desglose por frente activo
                      </p>
                      <div className="mt-2.5 flex flex-col divide-y divide-white/10 border border-white/10">
                        {plan.lines.map((line) => (
                          <div
                            key={line.id}
                            className="flex items-center justify-between gap-2 px-3 py-2.5 text-[12.5px]"
                          >
                            <div className="min-w-0">
                              <span
                                className="mr-2 text-[10px] text-[#C9B26B]"
                                style={MONO_FONT}
                              >
                                {line.index}
                              </span>
                              <span className="font-medium text-white">
                                {line.tabLabel}
                              </span>
                            </div>
                            <span
                              className="shrink-0 text-[11px] text-[#D5DCE4]"
                              style={MONO_FONT}
                            >
                              {line.minCount}–{line.maxCount} {line.unitLabel}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Formal brief preview */}
                    <div className="mt-5">
                      <p
                        className="text-[10px] tracking-[0.12em] text-[#D5DCE4]/75 uppercase"
                        style={MONO_FONT}
                      >
                        Brief de solicitud ({plan.code})
                      </p>
                      <pre
                        className="thin-scroll-dark mt-2 max-h-[190px] overflow-auto border border-white/15 bg-[#051623] p-3.5 text-[11px] leading-[1.55] whitespace-pre-wrap break-words text-[#D5DCE4]"
                        style={MONO_FONT}
                      >
                        {plan.rfpBrief}
                      </pre>
                    </div>
                  </div>

                  {/* Direct actions */}
                  <div className="mt-6 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => copyValue(plan.rfpBrief, "brief")}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#C9B26B] px-5 text-[11.5px] font-semibold tracking-[0.09em] text-[#082032] uppercase transition-colors hover:bg-white"
                      style={MONO_FONT}
                    >
                      {copiedKey === "brief" ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>Brief {plan.code} copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          <span>Copiar requerimiento</span>
                        </>
                      )}
                    </button>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <a
                        href={plan.mailtoHref}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-white/25 bg-transparent px-4 text-[11px] font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:border-[#C9B26B] hover:text-[#C9B26B]"
                        style={MONO_FONT}
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>Enviar correo</span>
                      </a>
                      <a
                        href={plan.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#C9B26B]/60 bg-white/[0.06] px-4 text-[11px] font-semibold tracking-[0.08em] text-[#C9B26B] uppercase transition-colors hover:bg-[#C9B26B] hover:text-[#082032]"
                        style={MONO_FONT}
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 6: Operational Compliance & Quality Supervision Grid (Nosotros) */}
          <section
            id="nosotros"
            className="border-b border-[#D5DCE4] bg-[#FFFFFF] py-16 sm:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 gap-6 pb-12 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <p
                    className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#17284F] uppercase"
                    style={MONO_FONT}
                  >
                    <span className="h-2 w-2 bg-[#CA2017]" />
                    04 · Nosotros y cumplimiento
                  </p>
                  <h2
                    className="mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.08] font-bold tracking-[-0.03em] text-[#082032]"
                    style={DISPLAY_FONT}
                  >
                    Disciplina operativa en cada relevo, sede y auditoría
                  </h2>
                </div>
                <p className="max-w-[46ch] text-[15px] leading-[1.65] text-[#45566B] lg:col-span-5 lg:justify-self-end">
                  En GPS Group — Gestión de Personal a su Servicio — operamos
                  bajo una estructura clara de selección, supervisión física y
                  respaldo documental desde nuestra sede central en La Molina.
                </p>
              </div>

              {/* 4 architectural modules with animated vertical step rules */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                {COMPLIANCE_MODULES.map((mod, idx) => {
                  const Icon = mod.icon;
                  return (
                    <motion.article
                      key={mod.index}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.08,
                        ease: TACTICAL_EASE,
                      }}
                      className="relative flex flex-col justify-between border border-[#D5DCE4] bg-[#FFFFFF] p-6 pl-7 transition-colors hover:bg-[#F3F5F8]"
                    >
                      {/* Animated vertical step rule */}
                      <motion.span
                        aria-hidden="true"
                        initial={{ scaleY: 0 }}
                        whileInView={{ scaleY: 1 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{
                          duration: 0.6,
                          delay: 0.1 + idx * 0.08,
                          ease: TACTICAL_EASE,
                        }}
                        className="absolute top-0 bottom-0 left-0 w-[3px] origin-top bg-[#082032]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-0 left-0 h-8 w-[3px] bg-[#C9B26B]"
                      />

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-[11px] font-bold tracking-[0.14em] text-[#C9B26B]"
                            style={MONO_FONT}
                          >
                            {mod.index}
                          </span>
                          <span className="inline-flex h-9 w-9 items-center justify-center border border-[#D5DCE4] bg-[#F3F5F8] text-[#082032]">
                            <Icon className="h-4 w-4" />
                          </span>
                        </div>

                        <p
                          className="mt-5 text-[10px] font-semibold tracking-[0.12em] text-[#17284F] uppercase"
                          style={MONO_FONT}
                        >
                          {mod.subtitle}
                        </p>
                        <h3
                          className="mt-1.5 text-[20px] leading-[1.2] font-bold tracking-[-0.02em] text-[#082032]"
                          style={DISPLAY_FONT}
                        >
                          {mod.title}
                        </h3>
                        <p className="mt-3 text-[14px] leading-[1.6] text-[#45566B]">
                          {mod.summary}
                        </p>
                      </div>

                      <ul className="mt-6 space-y-2 border-t border-[#D5DCE4] pt-4">
                        {mod.points.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2 text-[12.5px] leading-[1.45] text-[#082032]"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#C9B26B]" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.article>
                  );
                })}
              </div>

              {/* Crisp horizontal operating principles strip */}
              <div className="mt-10 grid grid-cols-1 divide-y divide-[#D5DCE4] border border-[#D5DCE4] bg-[#F3F5F8] md:grid-cols-3 md:divide-x md:divide-y-0">
                {[
                  {
                    label: "Trazabilidad continua",
                    text: "Actas de relevo, asistencia consolidada y reportes mensuales claros.",
                  },
                  {
                    label: "Interlocutor único B2B",
                    text: "Coordinación directa para seguridad, limpieza, saneamiento y personal.",
                  },
                  {
                    label: "Cobertura de contingencias",
                    text: "Reemplazos planificados frente a licencias, descansos o turnos pico.",
                  },
                ].map((item) => (
                  <div key={item.label} className="p-5 sm:p-6">
                    <p
                      className="text-[12px] font-bold tracking-[0.06em] text-[#082032] uppercase"
                      style={MONO_FONT}
                    >
                      {item.label}
                    </p>
                    <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#45566B]">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 7: La Molina HQ & Contact Block */}
          <section id="contacto" className="bg-[#FFFFFF] py-16 sm:py-24">
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 border border-[#D5DCE4] lg:grid-cols-12">
                {/* Stylized La Molina district grid */}
                <div className="lg:col-span-6">
                  <LaMolinaDistrictMap />
                </div>

                {/* Executive contact sheet */}
                <div className="flex flex-col justify-between bg-[#FFFFFF] lg:col-span-6">
                  <div className="border-b border-[#D5DCE4] p-6 sm:p-9">
                    <p
                      className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#17284F] uppercase"
                      style={MONO_FONT}
                    >
                      <span className="h-2 w-2 bg-[#CA2017]" />
                      05 · Sede central y contacto
                    </p>
                    <h2
                      className="mt-3 text-[clamp(1.65rem,2.8vw,2.4rem)] leading-[1.1] font-bold tracking-[-0.03em] text-[#082032]"
                      style={DISPLAY_FONT}
                    >
                      Coordina una visita técnica en tu sede
                    </h2>
                    <p className="mt-3 max-w-[46ch] text-[15px] leading-[1.6] text-[#45566B]">
                      Atendemos solicitudes corporativas, licitaciones y
                      requerimientos multi-sede en toda Lima Metropolitana desde
                      nuestra oficina en La Molina.
                    </p>
                  </div>

                  <div className="divide-y divide-[#D5DCE4]">
                    {/* Address */}
                    <div className="grid grid-cols-1 gap-2 p-5 sm:grid-cols-12 sm:items-center sm:px-9 sm:py-6">
                      <span
                        className="flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.12em] text-[#5B6B7D] uppercase sm:col-span-4"
                        style={MONO_FONT}
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#CA2017]" />
                        Dirección
                      </span>
                      <div className="sm:col-span-8">
                        <p className="text-[15px] font-semibold text-[#082032]">
                          {CONTACT_ADDRESS}
                        </p>
                        <p className="mt-0.5 text-[12.5px] text-[#5B6B7D]">
                          Lima, Perú
                        </p>
                      </div>
                    </div>

                    {/* Phone / WhatsApp */}
                    <div className="grid grid-cols-1 gap-2 p-5 sm:grid-cols-12 sm:items-center sm:px-9 sm:py-6">
                      <span
                        className="flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.12em] text-[#5B6B7D] uppercase sm:col-span-4"
                        style={MONO_FONT}
                      >
                        <Phone className="h-3.5 w-3.5 text-[#17284F]" />
                        Teléfono
                      </span>
                      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-8">
                        <a
                          href={CONTACT_PHONE_HREF}
                          className="text-[15.5px] font-semibold text-[#082032] transition-colors hover:text-[#17284F]"
                          style={MONO_FONT}
                        >
                          {CONTACT_PHONE_DISPLAY}
                        </a>
                        <a
                          href={`https://wa.me/${WHATSAPP_NUMBER}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#082032] bg-[#082032] px-3.5 text-[10.5px] font-semibold tracking-[0.08em] text-[#C9B26B] uppercase transition-colors hover:bg-[#17284F]"
                          style={MONO_FONT}
                        >
                          <span>WhatsApp</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="grid grid-cols-1 gap-2 p-5 sm:grid-cols-12 sm:items-center sm:px-9 sm:py-6">
                      <span
                        className="flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.12em] text-[#5B6B7D] uppercase sm:col-span-4"
                        style={MONO_FONT}
                      >
                        <Mail className="h-3.5 w-3.5 text-[#17284F]" />
                        Correo
                      </span>
                      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-8">
                        <a
                          href={`mailto:${CONTACT_EMAIL}`}
                          className="break-all text-[15px] font-semibold text-[#082032] underline-offset-4 hover:text-[#17284F] hover:underline"
                          style={MONO_FONT}
                        >
                          {CONTACT_EMAIL}
                        </a>
                        <button
                          type="button"
                          onClick={() => copyValue(CONTACT_EMAIL, "email")}
                          className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#D5DCE4] bg-[#F3F5F8] px-3.5 text-[10.5px] font-semibold tracking-[0.08em] text-[#082032] uppercase transition-colors hover:border-[#082032] hover:bg-[#082032] hover:text-white"
                          style={MONO_FONT}
                        >
                          {copiedKey === "email" ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#C9B26B]" />
                              <span>Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Web */}
                    <div className="grid grid-cols-1 gap-2 p-5 sm:grid-cols-12 sm:items-center sm:px-9 sm:py-6">
                      <span
                        className="flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.12em] text-[#5B6B7D] uppercase sm:col-span-4"
                        style={MONO_FONT}
                      >
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#17284F]" />
                        Sitio web
                      </span>
                      <div className="sm:col-span-8">
                        <a
                          href={OFFICIAL_SITE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#082032] underline decoration-[#C9B26B] underline-offset-4 transition-colors hover:text-[#17284F]"
                        >
                          <span>gpsgroup.pe</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Midnight Footer (pb-28 clearance for floating bar) */}
        <footer className="border-t-2 border-[#C9B26B] bg-[#082032] pt-14 pb-28 text-white">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-10 border-b border-white/12 pb-10 md:grid-cols-12">
              {/* Brand */}
              <div className="md:col-span-5">
                <div className="flex items-center gap-4">
                  <GpsBrandEmblem variant="footer" />
                  <div>
                    <p
                      className="text-[22px] font-bold tracking-[-0.025em] text-white"
                      style={DISPLAY_FONT}
                    >
                      GPS Group
                    </p>
                    <p
                      className="mt-1 text-[10.5px] font-medium tracking-[0.14em] text-[#C9B26B] uppercase"
                      style={MONO_FONT}
                    >
                      Gestión de Personal a su Servicio
                    </p>
                  </div>
                </div>
                <p className="mt-5 max-w-[40ch] text-[13.5px] leading-[1.65] text-[#D5DCE4]/80">
                  Soluciones integradas de seguridad privada, limpieza
                  corporativa e industrial, saneamiento ambiental y dotación de
                  personal en Lima Metropolitana.
                </p>
              </div>

              {/* Navigation */}
              <div className="md:col-span-3">
                <p
                  className="text-[10.5px] font-semibold tracking-[0.14em] text-[#C9B26B] uppercase"
                  style={MONO_FONT}
                >
                  Navegación
                </p>
                <ul className="mt-4 space-y-2.5 text-[14px] text-[#D5DCE4]">
                  {[
                    { href: "#nosotros", label: "Nosotros" },
                    { href: "#servicios", label: "Servicios" },
                    { href: "#clientes", label: "Clientes" },
                    { href: "#cobertura", label: "Cobertura" },
                    { href: "#contacto", label: "Contacto" },
                  ].map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className="transition-colors hover:text-[#C9B26B]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact info */}
              <div className="md:col-span-4">
                <p
                  className="text-[10.5px] font-semibold tracking-[0.14em] text-[#C9B26B] uppercase"
                  style={MONO_FONT}
                >
                  Contacto directo
                </p>
                <div className="mt-4 space-y-3 text-[13.5px] text-[#D5DCE4]">
                  <p>{CONTACT_ADDRESS}</p>
                  <p>
                    <a
                      href={CONTACT_PHONE_HREF}
                      className="transition-colors hover:text-[#C9B26B]"
                      style={MONO_FONT}
                    >
                      {CONTACT_PHONE_DISPLAY}
                    </a>
                  </p>
                  <p>
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="break-all transition-colors hover:text-[#C9B26B]"
                      style={MONO_FONT}
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2 text-[12px] text-[#D5DCE4]/70 sm:flex-row sm:items-center sm:justify-between">
              <p>
                © {new Date().getFullYear()} GPS Group — Gestión de Personal a
                su Servicio. Todos los derechos reservados.
              </p>
              <p
                className="text-[10.5px] tracking-[0.12em] text-[#C9B26B] uppercase"
                style={MONO_FONT}
              >
                La Molina · Lima, Perú
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
