"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Clock,
  Copy,
  Droplets,
  Factory,
  Layers,
  Mail,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
  X,
} from "lucide-react";

type ServiceId = "seguridad" | "limpieza" | "saneamiento" | "personal";
type ShiftId = "diurno" | "continuo" | "frecuencia";
type FacilityId = "oficina" | "planta" | "condominio";

interface ServiceLine {
  id: ServiceId;
  index: string;
  title: string;
  shortTitle: string;
  summary: string;
  deliverables: readonly string[];
  unitLabel: string;
  slaTag: string;
  icon: LucideIcon;
}

interface ShiftOption {
  id: ShiftId;
  label: string;
  shortLabel: string;
  detail: string;
  slaNote: string;
}

interface FacilityOption {
  id: FacilityId;
  label: string;
  detail: string;
  multiplier: number;
  protocolNote: string;
  icon: LucideIcon;
}

interface LineEstimate {
  id: ServiceId;
  index: string;
  title: string;
  shortTitle: string;
  minPositions: number;
  maxPositions: number;
  cadence: string;
  isBrigade: boolean;
}

interface CoveragePlan {
  lines: LineEstimate[];
  totalMinPositions: number;
  totalMaxPositions: number;
  brigadeLinesCount: number;
  coordinationTier: string;
  coordinationDetail: string;
  supervisionVisits: string;
  slaHighlights: string[];
  rfpBrief: string;
  mailtoHref: string;
}

const REFERENCE_CODE = "GPS-LM-905";
const CONTACT_EMAIL = "contacto@gpsgroup.pe";
const CONTACT_PHONE_DISPLAY = "+51 983 705 248";
const CONTACT_PHONE_HREF = "tel:+51983705248";
const CONTACT_ADDRESS = "Av. Flora Tristán 364, La Molina, Lima";
const OFFICIAL_SITE_URL = "https://gpsgroup.pe";
const PORTFOLIO_CONTACT_EMAIL = "gatodurmiendo1342@gmail.com";
const HERO_IMAGE = "/images/propuestas/gps-group.webp";

const SWISS_EASE = [0.22, 1, 0.36, 1] as const;

const DISPLAY_FONT_STYLE = {
  fontFamily: "var(--font-space), sans-serif",
} as const;

const BODY_FONT_STYLE = {
  fontFamily: "var(--font-dm-sans), sans-serif",
} as const;

const MONO_FONT_STYLE = {
  fontFamily: "var(--font-mono), monospace",
} as const;

const SERVICE_LINES: readonly ServiceLine[] = [
  {
    id: "seguridad",
    index: "01",
    title: "Seguridad privada integral",
    shortTitle: "Seguridad privada",
    summary:
      "Control de accesos, resguardo perimetral y registro estructurado de incidentes para sedes corporativas e industriales.",
    deliverables: [
      "Control de ingresos peatonales, vehiculares y proveedores",
      "Rondas programadas con reporte escrito de novedades",
      "Registro ordenado de visitas, contratistas y paquetería",
      "Protocolos de escalamiento y respuesta ante incidencias",
    ],
    unitLabel: "agentes",
    slaTag: "Bitácora por relevo",
    icon: ShieldCheck,
  },
  {
    id: "limpieza",
    index: "02",
    title: "Limpieza corporativa e industrial",
    shortTitle: "Limpieza corporativa",
    summary:
      "Rutinas técnicas y mantenimiento continuo de oficinas, áreas comunes, almacenes y plantas de producción.",
    deliverables: [
      "Aseo diario de oficinas, recepciones, servicios y zonas comunes",
      "Limpieza técnica de naves, almacenes y pisos de alto tránsito",
      "Programación de vidrios, fachadas interiores y desmanchado",
      "Control de insumos, equipos y lista de verificación por área",
    ],
    unitLabel: "operarios",
    slaTag: "Check-list por zona",
    icon: Sparkles,
  },
  {
    id: "saneamiento",
    index: "03",
    title: "Saneamiento ambiental",
    shortTitle: "Saneamiento ambiental",
    summary:
      "Intervenciones sanitarias planificadas para cuidar la salubridad, continuidad y conformidad operativa de cada sede.",
    deliverables: [
      "Desinfección programada de ambientes y superficies críticas",
      "Control integrado de plagas (desinsectación y desratización)",
      "Limpieza y desinfección de cisternas y reservorios de agua",
      "Calendario preventivo con registro de cada intervención",
    ],
    unitLabel: "cuadrillas",
    slaTag: "Calendario sanitario",
    icon: Droplets,
  },
  {
    id: "personal",
    index: "04",
    title: "Gestión y dotación de personal",
    shortTitle: "Gestión de personal",
    summary:
      "Provisión, coordinación administrativa y continuidad operativa de personal para soporte de instalaciones.",
    deliverables: [
      "Selección y validación documental de perfiles operativos",
      "Cobertura de relevos por descansos, licencias o vacaciones",
      "Inducción alineada a reglamentos internos de la sede",
      "Consolidado de asistencia y contacto único con supervisión",
    ],
    unitLabel: "recursos",
    slaTag: "Control de asistencia",
    icon: Users,
  },
] as const;

const SHIFT_OPTIONS: readonly ShiftOption[] = [
  {
    id: "diurno",
    label: "Diurno 12 h",
    shortLabel: "Diurno 12 h",
    detail: "Cobertura en horario administrativo y operativo extendido.",
    slaNote: "Supervisión en ruta y parte de cierre al finalizar la jornada.",
  },
  {
    id: "continuo",
    label: "24/7 continuo",
    shortLabel: "24/7 continuo",
    detail: "Rotación permanente con relevos programados día y noche.",
    slaNote: "Actas de relevo documentadas y comunicación directa de turnos.",
  },
  {
    id: "frecuencia",
    label: "Mantenimiento por frecuencia",
    shortLabel: "Por frecuencia",
    detail: "Visitas técnicas semanales, quincenales o mensuales por sede.",
    slaNote: "Programación anticipada de ingresos y acta al término de visita.",
  },
] as const;

const FACILITY_OPTIONS: readonly FacilityOption[] = [
  {
    id: "oficina",
    label: "Oficina / Torre",
    detail: "Recepción ejecutiva, pisos corporativos y áreas compartidas.",
    multiplier: 1.0,
    protocolNote: "Protocolo de atención a visitas y horarios silenciosos.",
    icon: Building2,
  },
  {
    id: "planta",
    label: "Planta / Almacén",
    detail: "Accesos logísticos, patios de maniobra y operación industrial.",
    multiplier: 1.35,
    protocolNote: "Énfasis en control de carga, EPP y lineamientos SST.",
    icon: Factory,
  },
  {
    id: "condominio",
    label: "Condominio / Centro comercial",
    detail: "Alto tránsito peatonal, zonas comunes y franjas horarias pico.",
    multiplier: 1.25,
    protocolNote: "Flujos diferenciados para residentes, público y proveedores.",
    icon: Store,
  },
] as const;

const SITE_MARKS = [1, 3, 6, 9, 12] as const;

function padTwo(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

function calculateLineEstimate(
  line: ServiceLine,
  sites: number,
  shift: ShiftId,
  facility: FacilityOption
): LineEstimate {
  if (line.id === "saneamiento") {
    const brigadeBase =
      sites <= 2 ? 1 : sites <= 6 ? 2 : Math.ceil(sites / 4);
    const maxBrigades =
      shift === "continuo" ? brigadeBase + 1 : Math.max(brigadeBase, Math.ceil(sites / 3));
    const cadence =
      shift === "continuo"
        ? "Ciclo quincenal / reforzado"
        : shift === "diurno"
          ? "Programa mensual preventivo"
          : "Intervención según calendario";

    return {
      id: line.id,
      index: line.index,
      title: line.title,
      shortTitle: line.shortTitle,
      minPositions: brigadeBase,
      maxPositions: maxBrigades,
      cadence,
      isBrigade: true,
    };
  }

  let basePerSite = 1;
  if (line.id === "seguridad") {
    basePerSite = shift === "continuo" ? 2.6 : shift === "diurno" ? 1.15 : 0.75;
  } else if (line.id === "limpieza") {
    basePerSite = shift === "continuo" ? 1.9 : shift === "diurno" ? 1.2 : 0.7;
  } else {
    basePerSite = shift === "continuo" ? 1.5 : shift === "diurno" ? 1.0 : 0.6;
  }

  const raw = sites * basePerSite * facility.multiplier;
  const minPositions = Math.max(1, Math.round(raw * 0.9));
  const maxPositions = Math.max(minPositions + 1, Math.round(raw * 1.18));

  const cadence =
    shift === "continuo"
      ? "Relevos rotativos 24/7"
      : shift === "diurno"
        ? "Turno diurno 12 h"
        : "Cuadrilla por frecuencia";

  return {
    id: line.id,
    index: line.index,
    title: line.title,
    shortTitle: line.shortTitle,
    minPositions,
    maxPositions,
    cadence,
    isBrigade: false,
  };
}

function buildCoveragePlan(
  selectedIds: ServiceId[],
  sites: number,
  shiftId: ShiftId,
  facilityId: FacilityId,
  companyName: string,
  targetDistrict: string
): CoveragePlan {
  const shiftOption =
    SHIFT_OPTIONS.find((item) => item.id === shiftId) ?? SHIFT_OPTIONS[0];
  const facilityOption =
    FACILITY_OPTIONS.find((item) => item.id === facilityId) ??
    FACILITY_OPTIONS[0];

  const orderedSelected = SERVICE_LINES.filter((line) =>
    selectedIds.includes(line.id)
  );
  const lines = orderedSelected.map((line) =>
    calculateLineEstimate(line, sites, shiftId, facilityOption)
  );

  let totalMinPositions = 0;
  let totalMaxPositions = 0;
  let brigadeLinesCount = 0;

  for (const estimate of lines) {
    if (estimate.isBrigade) {
      brigadeLinesCount += 1;
    } else {
      totalMinPositions += estimate.minPositions;
      totalMaxPositions += estimate.maxPositions;
    }
  }

  let coordinationTier = "Supervisor asignado";
  let coordinationDetail =
    "Un punto de contacto directo para seguimiento semanal de la sede.";
  let supervisionVisits = "Revisión semanal en sitio";

  if (sites >= 9) {
    coordinationTier = "Coordinación regional";
    coordinationDetail =
      "Jefe de cuenta dedicado con supervisores zonales y consolidado multi-sede.";
    supervisionVisits = "Auditoría escalonada multi-sede";
  } else if (sites >= 5) {
    coordinationTier = "Supervisión zonal";
    coordinationDetail =
      "Ejecutivo de cuenta B2B más rutas de supervisión programadas por distrito.";
    supervisionVisits = "Rondas interdiarias por sector";
  } else if (sites >= 2) {
    coordinationTier = "Supervisor de ruta";
    coordinationDetail =
      "Interlocutor único para consolidar reportes, relevos y cronogramas de las sedes.";
    supervisionVisits = "Supervisión periódica por sede";
  }

  if (shiftId === "continuo") {
    supervisionVisits =
      sites >= 5
        ? "Control de relevos 24/7 + rutas zonales"
        : "Seguimiento de relevos día y noche";
  }

  const slaHighlights: string[] = [
    shiftOption.slaNote,
    facilityOption.protocolNote,
    "Visita técnica previa al inicio para validar metraje y puestos.",
  ];

  if (orderedSelected.some((line) => line.id === "personal")) {
    slaHighlights.push("Plan de reemplazos coordinado para continuidad operativa.");
  } else {
    slaHighlights.push("Reporte consolidado mensual por línea de servicio.");
  }

  const cleanCompany = companyName.trim() || "[Indicar razón social]";
  const cleanDistrict = targetDistrict.trim() || "[Indicar distrito(s) en Lima]";
  const siteWord = sites === 1 ? "sede" : "sedes";

  const linesText = lines
    .map((line) => {
      if (line.isBrigade) {
        return `- [${line.index}] ${line.title}: ${line.minPositions}–${line.maxPositions} cuadrilla(s) programada(s) (${line.cadence})`;
      }
      return `- [${line.index}] ${line.title}: ${line.minPositions}–${line.maxPositions} posiciones ref. (${line.cadence})`;
    })
    .join("\n");

  const headcountSummary =
    totalMaxPositions > 0
      ? `${totalMinPositions}–${totalMaxPositions} posiciones operativas ref.${brigadeLinesCount > 0 ? " + cuadrilla(s) de saneamiento" : ""}`
      : "Programación por cuadrillas sanitarias según calendario";

  const rfpBrief = [
    `SOLICITUD DE COTIZACIÓN B2B — REF: ${REFERENCE_CODE}`,
    `Para: GPS Group (${CONTACT_EMAIL})`,
    `Asunto: Requerimiento de cobertura (${sites} ${siteWord} · ${shiftOption.shortLabel})`,
    "",
    `Empresa / Entidad: ${cleanCompany}`,
    `Ubicación / Distrito(s): ${cleanDistrict}`,
    `Tipo de instalación: ${facilityOption.label}`,
    `Régimen requerido: ${shiftOption.label}`,
    `Cantidad de sedes: ${padTwo(sites)} ${siteWord}`,
    "",
    "Líneas solicitadas:",
    linesText,
    "",
    `Dotación referencial: ${headcountSummary}`,
    `Estructura de mando: ${coordinationTier} (${supervisionVisits})`,
    "",
    "Por favor, confirmar disponibilidad para visita técnica de levantamiento y envío de propuesta económica formal.",
  ].join("\n");

  const subject = `Solicitud RFP ${REFERENCE_CODE} — ${sites} ${siteWord} (${shiftOption.shortLabel})`;
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(rfpBrief)}`;

  return {
    lines,
    totalMinPositions,
    totalMaxPositions,
    brigadeLinesCount,
    coordinationTier,
    coordinationDetail,
    supervisionVisits,
    slaHighlights,
    rfpBrief,
    mailtoHref,
  };
}

function ArchitecturalMark({ inverse = false }: { inverse?: boolean }) {
  const darkTile = inverse ? "bg-[#F0F1EF]" : "bg-[#14262E]";
  const accentTile = inverse ? "bg-[#7BA898]" : "bg-[#3B6659]";
  const mutedTile = inverse ? "bg-[#F0F1EF]/30" : "bg-[#14262E]/25";

  return (
    <span
      aria-hidden="true"
      className="grid h-7 w-7 shrink-0 grid-cols-2 grid-rows-2 gap-[2px]"
    >
      <span className={darkTile} />
      <span className={accentTile} />
      <span className={mutedTile} />
      <span className={darkTile} />
    </span>
  );
}

export function GpsGroupProposal() {
  const [selectedServices, setSelectedServices] = useState<ServiceId[]>([
    "seguridad",
    "limpieza",
  ]);
  const [siteCount, setSiteCount] = useState<number>(2);
  const [shiftId, setShiftId] = useState<ShiftId>("diurno");
  const [facilityId, setFacilityId] = useState<FacilityId>("oficina");
  const [companyName, setCompanyName] = useState<string>("");
  const [targetDistrict, setTargetDistrict] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [copiedTarget, setCopiedTarget] = useState<"brief" | "email" | null>(
    null
  );
  const [minServiceNotice, setMinServiceNotice] = useState<boolean>(false);

  const plan = useMemo(
    () =>
      buildCoveragePlan(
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
          setMinServiceNotice(true);
          window.setTimeout(() => setMinServiceNotice(false), 2400);
          return current;
        }
        setMinServiceNotice(false);
        return current.filter((item) => item !== id);
      }
      setMinServiceNotice(false);
      return [...current, id];
    });
  }

  function handleMatrixToggle(id: ServiceId) {
    const isSelected = selectedServices.includes(id);
    if (!isSelected) {
      setSelectedServices((current) => [...current, id]);
      setMinServiceNotice(false);
    } else if (selectedServices.length > 1) {
      setSelectedServices((current) => current.filter((item) => item !== id));
    } else {
      setMinServiceNotice(true);
      window.setTimeout(() => setMinServiceNotice(false), 2400);
    }
  }

  function copyText(value: string, target: "brief" | "email") {
    const markCopied = () => {
      setCopiedTarget(target);
      window.setTimeout(() => setCopiedTarget(null), 2000);
    };

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(value)
        .then(markCopied)
        .catch(() => fallbackCopy(value, markCopied));
    } else {
      fallbackCopy(value, markCopied);
    }
  }

  function fallbackCopy(value: string, onDone: () => void) {
    if (typeof document === "undefined") return;
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
      document.execCommand("copy");
      onDone();
    } finally {
      document.body.removeChild(textarea);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full overflow-x-clip bg-[#F0F1EF] text-[#14262E] selection:bg-[#14262E] selection:text-[#F0F1EF]"
        style={BODY_FONT_STYLE}
      >
        {/* Sticky architectural navbar */}
        <header className="sticky top-0 z-40 border-b border-[#14262E]/15 bg-[#F0F1EF]/95 backdrop-blur-md">
          <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
            <a
              href="#inicio"
              className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B6659]"
              aria-label="GPS Group — Inicio"
            >
              <ArchitecturalMark />
              <div className="flex items-baseline gap-2.5">
                <span
                  className="text-[18px] font-bold tracking-[-0.03em] text-[#14262E]"
                  style={DISPLAY_FONT_STYLE}
                >
                  GPS Group
                </span>
                <span
                  className="hidden border-l border-[#14262E]/20 pl-2.5 text-[10px] font-medium tracking-[0.16em] text-[#5A6266] uppercase sm:inline"
                  style={MONO_FONT_STYLE}
                >
                  La Molina · Lima
                </span>
              </div>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-8 md:flex"
            >
              <a
                href="#lineas"
                className="text-[13px] font-medium tracking-[0.02em] text-[#14262E]/80 transition-colors hover:text-[#3B6659] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B6659]"
              >
                Líneas
              </a>
              <a
                href="#cobertura"
                className="text-[13px] font-medium tracking-[0.02em] text-[#14262E]/80 transition-colors hover:text-[#3B6659] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B6659]"
              >
                Cobertura
              </a>
              <a
                href="#contacto"
                className="text-[13px] font-medium tracking-[0.02em] text-[#14262E]/80 transition-colors hover:text-[#3B6659] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B6659]"
              >
                Contacto
              </a>
              <a
                href="#cobertura"
                className="inline-flex h-10 items-center gap-2 bg-[#14262E] px-4 text-[12px] font-medium tracking-[0.06em] text-[#F0F1EF] uppercase transition-colors hover:bg-[#3B6659] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6659]"
                style={MONO_FONT_STYLE}
              >
                <span>Dimensionar</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 items-center justify-center border border-[#14262E]/20 text-[#14262E] transition-colors hover:bg-[#14262E] hover:text-[#F0F1EF] md:hidden"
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

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: SWISS_EASE }}
                className="overflow-hidden border-t border-[#14262E]/15 bg-[#F7F8F6] md:hidden"
              >
                <nav
                  aria-label="Navegación móvil"
                  className="flex flex-col divide-y divide-[#14262E]/12 px-5"
                >
                  {[
                    { href: "#lineas", label: "Líneas operativas", index: "01" },
                    {
                      href: "#cobertura",
                      label: "Calculadora de cobertura",
                      index: "02",
                    },
                    {
                      href: "#contacto",
                      label: "Sede y contacto B2B",
                      index: "03",
                    },
                  ].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[52px] items-center justify-between text-[15px] font-medium text-[#14262E]"
                    >
                      <span>{item.label}</span>
                      <span
                        className="text-[11px] tracking-[0.14em] text-[#3B6659]"
                        style={MONO_FONT_STYLE}
                      >
                        {item.index}
                      </span>
                    </a>
                  ))}
                  <div className="flex flex-col gap-3 py-5">
                    <a
                      href="#cobertura"
                      onClick={() => setMobileMenuOpen(false)}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#14262E] px-5 text-[12px] font-medium tracking-[0.1em] text-[#F0F1EF] uppercase"
                      style={MONO_FONT_STYLE}
                    >
                      <span>Configurar cobertura</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                    <div
                      className="flex flex-col gap-1 pt-1 text-[12px] text-[#5A6266]"
                      style={MONO_FONT_STYLE}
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
          {/* Crisp sunlit corporate hero — Swiss Grid split */}
          <section className="border-b border-[#14262E]/15 bg-[#F0F1EF]">
            <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:min-h-[620px] lg:grid-cols-12">
              <div className="flex flex-col justify-between px-5 py-10 sm:px-8 sm:py-14 lg:col-span-6 lg:border-r lg:border-[#14262E]/15 lg:px-12 lg:py-16">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: SWISS_EASE }}
                >
                  <div
                    className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#14262E]/15 pb-4 text-[11px] font-medium tracking-[0.14em] text-[#5A6266] uppercase"
                    style={MONO_FONT_STYLE}
                  >
                    <span className="inline-flex items-center gap-2 text-[#3B6659]">
                      <span className="h-1.5 w-1.5 bg-[#3B6659]" />
                      Facilities &amp; Seguridad B2B
                    </span>
                    <span aria-hidden="true" className="text-[#14262E]/25">
                      /
                    </span>
                    <span>Ref. {REFERENCE_CODE}</span>
                  </div>

                  <h1
                    className="text-[clamp(2rem,4.1vw,3.45rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-[#14262E]"
                    style={DISPLAY_FONT_STYLE}
                  >
                    Seguridad, limpieza y gestión de personal para sedes
                    corporativas
                  </h1>

                  <p className="mt-6 max-w-[54ch] text-[16px] leading-[1.6] text-[#5A6266] sm:text-[17px]">
                    Desde La Molina coordinamos cuatro frentes operativos bajo
                    una sola supervisión para empresas, edificios corporativos,
                    plantas industriales e instituciones en Lima.
                  </p>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                    <a
                      href="#cobertura"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-[#14262E] px-6 text-[13px] font-medium tracking-[0.06em] text-[#F0F1EF] uppercase transition-colors hover:bg-[#3B6659] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6659]"
                      style={MONO_FONT_STYLE}
                    >
                      <span>Calcular cobertura</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                    <a
                      href="#lineas"
                      className="inline-flex min-h-[48px] items-center justify-center border border-[#14262E]/25 px-6 text-[13px] font-medium text-[#14262E] transition-colors hover:border-[#14262E] hover:bg-[#F7F8F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6659]"
                    >
                      Explorar las 4 líneas
                    </a>
                  </div>
                </motion.div>

                <motion.dl
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.12, ease: SWISS_EASE }}
                  className="mt-10 grid grid-cols-3 border-t border-[#14262E]/15 pt-6 sm:mt-12"
                >
                  <div className="pr-3 sm:pr-5">
                    <dt
                      className="text-[10px] font-medium tracking-[0.12em] text-[#5A6266] uppercase"
                      style={MONO_FONT_STYLE}
                    >
                      Líneas
                    </dt>
                    <dd
                      className="mt-1.5 text-[24px] font-semibold tracking-[-0.03em] text-[#14262E] sm:text-[28px]"
                      style={DISPLAY_FONT_STYLE}
                    >
                      04
                    </dd>
                  </div>
                  <div className="border-l border-[#14262E]/15 px-3 sm:px-5">
                    <dt
                      className="text-[10px] font-medium tracking-[0.12em] text-[#5A6266] uppercase"
                      style={MONO_FONT_STYLE}
                    >
                      Modelador
                    </dt>
                    <dd
                      className="mt-1.5 text-[24px] font-semibold tracking-[-0.03em] text-[#14262E] sm:text-[28px]"
                      style={DISPLAY_FONT_STYLE}
                    >
                      1–12
                    </dd>
                  </div>
                  <div className="border-l border-[#14262E]/15 pl-3 sm:pl-5">
                    <dt
                      className="text-[10px] font-medium tracking-[0.12em] text-[#5A6266] uppercase"
                      style={MONO_FONT_STYLE}
                    >
                      Enfoque
                    </dt>
                    <dd
                      className="mt-1.5 text-[24px] font-semibold tracking-[-0.03em] text-[#3B6659] sm:text-[28px]"
                      style={DISPLAY_FONT_STYLE}
                    >
                      B2B
                    </dd>
                  </div>
                </motion.dl>
              </div>

              <div className="flex flex-col bg-[#E7E9E6] lg:col-span-6">
                <div className="relative aspect-[16/10] w-full flex-1 overflow-hidden lg:aspect-auto">
                  <motion.img
                    src={HERO_IMAGE}
                    alt="Lobby corporativo de concreto arquitectónico y luz natural representando operación de facilities y seguridad para sedes empresariales"
                    initial={{ scale: 1.03, opacity: 0.92 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.75, ease: SWISS_EASE }}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <div
                  className="flex flex-wrap items-center justify-between gap-2 border-t border-[#14262E]/15 bg-[#14262E] px-5 py-3.5 text-[11px] tracking-[0.1em] text-[#F0F1EF] uppercase sm:px-8"
                  style={MONO_FONT_STYLE}
                >
                  <span className="truncate">{CONTACT_ADDRESS}</span>
                  <span className="text-[#9AC2B4]">Control centralizado</span>
                </div>
              </div>
            </div>
          </section>

          {/* Architectural index ribbon */}
          <div className="border-b border-[#14262E] bg-[#14262E] text-[#F0F1EF]">
            <div
              className="mx-auto grid max-w-[1440px] grid-cols-2 gap-px bg-[#F0F1EF]/12 text-[11px] tracking-[0.12em] uppercase sm:grid-cols-4"
              style={MONO_FONT_STYLE}
            >
              {SERVICE_LINES.map((line) => (
                <a
                  key={line.id}
                  href="#lineas"
                  className="flex items-center gap-2.5 bg-[#14262E] px-5 py-3.5 text-[#D8E0DF] transition-colors hover:bg-[#1D3540] hover:text-[#F0F1EF] sm:px-6 lg:px-8"
                >
                  <span className="text-[#9AC2B4]">{line.index}</span>
                  <span className="truncate">{line.shortTitle}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Modular 4-Line Operations Matrix */}
          <section
            id="lineas"
            className="border-b border-[#14262E]/15 bg-[#F0F1EF]"
          >
            <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
              <div className="grid grid-cols-1 gap-6 border-b border-[#14262E]/15 pb-10 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-6">
                  <p
                    className="text-[11px] font-medium tracking-[0.16em] text-[#3B6659] uppercase"
                    style={MONO_FONT_STYLE}
                  >
                    01 / Matriz de operaciones
                  </p>
                  <h2
                    className="mt-3 text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[#14262E]"
                    style={DISPLAY_FONT_STYLE}
                  >
                    Cuatro líneas de servicio en una sola estructura de control
                  </h2>
                </div>
                <p className="max-w-[56ch] text-[15px] leading-[1.65] text-[#5A6266] lg:col-span-6 lg:justify-self-end">
                  Cada frente opera con entregables definidos, supervisión en
                  sitio y reportes claros para gerencias de administración,
                  operaciones y compras. Seleccione las líneas que requiere para
                  cargarlas directamente en el estimador.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-px border border-[#14262E]/15 bg-[#14262E]/15 md:grid-cols-2">
                {SERVICE_LINES.map((line, idx) => {
                  const Icon = line.icon;
                  const isActive = selectedServices.includes(line.id);

                  return (
                    <motion.article
                      key={line.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.05,
                        ease: SWISS_EASE,
                      }}
                      className={`group flex flex-col justify-between p-6 transition-colors sm:p-8 lg:p-10 ${
                        isActive
                          ? "bg-[#FFFFFF]"
                          : "bg-[#F7F8F6] hover:bg-[#FFFFFF]"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4 border-b border-[#14262E]/12 pb-5">
                          <div className="flex items-center gap-3">
                            <span
                              className="text-[12px] font-semibold tracking-[0.14em] text-[#3B6659]"
                              style={MONO_FONT_STYLE}
                            >
                              {line.index}
                            </span>
                            <span
                              aria-hidden="true"
                              className="h-3 w-px bg-[#14262E]/20"
                            />
                            <span
                              className="text-[10px] font-medium tracking-[0.12em] text-[#5A6266] uppercase"
                              style={MONO_FONT_STYLE}
                            >
                              {line.slaTag}
                            </span>
                          </div>
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center border transition-colors ${
                              isActive
                                ? "border-[#14262E] bg-[#14262E] text-[#F0F1EF]"
                                : "border-[#14262E]/15 bg-[#F0F1EF] text-[#14262E] group-hover:border-[#3B6659] group-hover:text-[#3B6659]"
                            }`}
                          >
                            <Icon className="h-4 w-4" strokeWidth={1.75} />
                          </div>
                        </div>

                        <h3
                          className="mt-6 text-[22px] leading-[1.15] font-semibold tracking-[-0.025em] text-[#14262E] sm:text-[24px]"
                          style={DISPLAY_FONT_STYLE}
                        >
                          {line.title}
                        </h3>

                        <p className="mt-3 text-[15px] leading-[1.6] text-[#5A6266]">
                          {line.summary}
                        </p>

                        <ul className="mt-6 space-y-2.5 border-t border-[#14262E]/10 pt-5">
                          {line.deliverables.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-3 text-[14px] leading-[1.5] text-[#14262E]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-[#3B6659]"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#14262E]/12 pt-5">
                        <button
                          type="button"
                          onClick={() => handleMatrixToggle(line.id)}
                          aria-pressed={isActive}
                          className={`inline-flex min-h-[42px] items-center gap-2 border px-4 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6659] ${
                            isActive
                              ? "border-[#3B6659] bg-[#3B6659] text-[#F0F1EF] hover:bg-[#2F5247]"
                              : "border-[#14262E]/25 bg-transparent text-[#14262E] hover:border-[#14262E] hover:bg-[#14262E] hover:text-[#F0F1EF]"
                          }`}
                          style={MONO_FONT_STYLE}
                        >
                          {isActive ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>En calculadora</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              <span>Incluir línea</span>
                            </>
                          )}
                        </button>

                        <a
                          href="#cobertura"
                          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#5A6266] transition-colors hover:text-[#14262E]"
                        >
                          <span>Ajustar alcance</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Interactive Corporate Coverage Calculator */}
          <section
            id="cobertura"
            className="border-b border-[#14262E]/15 bg-[#E8EAE7]"
          >
            <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
              <div className="flex flex-col justify-between gap-6 border-b border-[#14262E]/15 pb-10 lg:flex-row lg:items-end">
                <div className="max-w-[680px]">
                  <p
                    className="text-[11px] font-medium tracking-[0.16em] text-[#3B6659] uppercase"
                    style={MONO_FONT_STYLE}
                  >
                    02 / Calculadora de cobertura corporativa
                  </p>
                  <h2
                    className="mt-3 text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[#14262E]"
                    style={DISPLAY_FONT_STYLE}
                  >
                    Dimensione su requerimiento por sedes, líneas y turnos
                  </h2>
                </div>
                <div
                  className="inline-flex items-center gap-2.5 border border-[#14262E]/20 bg-[#F7F8F6] px-4 py-2.5 text-[11px] font-medium tracking-[0.12em] text-[#14262E] uppercase"
                  style={MONO_FONT_STYLE}
                >
                  <Layers className="h-3.5 w-3.5 text-[#3B6659]" />
                  <span>Código: {REFERENCE_CODE}</span>
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
                {/* Left configuration controls */}
                <div className="border border-[#14262E]/15 bg-[#F7F8F6] lg:col-span-7">
                  {/* Step 01: Services */}
                  <div className="border-b border-[#14262E]/15 p-5 sm:p-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3
                        className="text-[13px] font-semibold tracking-[0.1em] text-[#14262E] uppercase"
                        style={MONO_FONT_STYLE}
                      >
                        01. Líneas de servicio
                      </h3>
                      <span
                        className="text-[11px] tracking-[0.08em] text-[#5A6266]"
                        style={MONO_FONT_STYLE}
                      >
                        {padTwo(selectedServices.length)} / 04 activas
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {SERVICE_LINES.map((line) => {
                        const Icon = line.icon;
                        const active = selectedServices.includes(line.id);

                        return (
                          <button
                            key={line.id}
                            type="button"
                            onClick={() => toggleService(line.id)}
                            aria-pressed={active}
                            className={`flex min-h-[58px] items-center justify-between gap-3 border px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6659] ${
                              active
                                ? "border-[#14262E] bg-[#14262E] text-[#F0F1EF]"
                                : "border-[#14262E]/20 bg-[#FFFFFF] text-[#14262E] hover:border-[#3B6659]"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Icon
                                className={`h-4 w-4 shrink-0 ${
                                  active ? "text-[#9AC2B4]" : "text-[#3B6659]"
                                }`}
                                strokeWidth={1.75}
                              />
                              <span className="truncate text-[14px] font-medium">
                                {line.shortTitle}
                              </span>
                            </div>
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center border ${
                                active
                                  ? "border-[#7BA898] bg-[#3B6659] text-[#F0F1EF]"
                                  : "border-[#14262E]/25"
                              }`}
                            >
                              {active && <Check className="h-3 w-3" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {minServiceNotice && (
                      <p
                        role="status"
                        className="mt-3 text-[12px] font-medium text-[#3B6659]"
                      >
                        Mantenga al menos una línea seleccionada para calcular el
                        alcance operativo.
                      </p>
                    )}
                  </div>

                  {/* Step 02: Site count slider */}
                  <div className="border-b border-[#14262E]/15 p-5 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <label
                          htmlFor="gps-site-count"
                          className="block text-[13px] font-semibold tracking-[0.1em] text-[#14262E] uppercase"
                          style={MONO_FONT_STYLE}
                        >
                          02. Cantidad de sedes
                        </label>
                        <p className="mt-1 text-[13px] text-[#5A6266]">
                          Edificios, oficinas, almacenes o locales bajo el mismo
                          contrato.
                        </p>
                      </div>

                      <div className="flex items-center border border-[#14262E]/25 bg-[#FFFFFF]">
                        <button
                          type="button"
                          onClick={() =>
                            setSiteCount((prev) => Math.max(1, prev - 1))
                          }
                          disabled={siteCount <= 1}
                          aria-label="Disminuir cantidad de sedes"
                          className="flex h-11 w-11 items-center justify-center border-r border-[#14262E]/15 text-[#14262E] transition-colors hover:bg-[#14262E] hover:text-[#F0F1EF] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-[#14262E]"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span
                          className="min-w-[88px] px-3 text-center text-[15px] font-semibold tracking-[0.04em] text-[#14262E]"
                          style={MONO_FONT_STYLE}
                        >
                          {padTwo(siteCount)} {siteCount === 1 ? "sede" : "sedes"}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSiteCount((prev) => Math.min(12, prev + 1))
                          }
                          disabled={siteCount >= 12}
                          aria-label="Aumentar cantidad de sedes"
                          className="flex h-11 w-11 items-center justify-center border-l border-[#14262E]/15 text-[#14262E] transition-colors hover:bg-[#14262E] hover:text-[#F0F1EF] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-[#14262E]"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-6">
                      <input
                        id="gps-site-count"
                        type="range"
                        min={1}
                        max={12}
                        step={1}
                        value={siteCount}
                        onChange={(event) =>
                          setSiteCount(Number(event.target.value))
                        }
                        aria-label="Cantidad de sedes entre 1 y 12"
                        className="h-[3px] w-full cursor-pointer appearance-none bg-[#14262E]/20 accent-[#3B6659] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B6659] [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#14262E] [&::-webkit-slider-thumb]:bg-[#3B6659] [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#14262E] [&::-moz-range-thumb]:bg-[#3B6659]"
                      />
                      <div
                        className="mt-3 flex items-center justify-between text-[11px] text-[#5A6266]"
                        style={MONO_FONT_STYLE}
                      >
                        {SITE_MARKS.map((mark) => (
                          <button
                            key={mark}
                            type="button"
                            onClick={() => setSiteCount(mark)}
                            className={`px-1 py-0.5 transition-colors ${
                              siteCount === mark
                                ? "font-semibold text-[#3B6659] underline underline-offset-4"
                                : "hover:text-[#14262E]"
                            }`}
                          >
                            {padTwo(mark)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Step 03: Shift regime */}
                  <div className="border-b border-[#14262E]/15 p-5 sm:p-8">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#3B6659]" />
                      <h3
                        className="text-[13px] font-semibold tracking-[0.1em] text-[#14262E] uppercase"
                        style={MONO_FONT_STYLE}
                      >
                        03. Régimen de turnos
                      </h3>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {SHIFT_OPTIONS.map((option) => {
                        const active = shiftId === option.id;

                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setShiftId(option.id)}
                            aria-pressed={active}
                            className={`flex min-h-[96px] flex-col justify-between border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6659] ${
                              active
                                ? "border-[#14262E] bg-[#14262E] text-[#F0F1EF]"
                                : "border-[#14262E]/20 bg-[#FFFFFF] text-[#14262E] hover:border-[#3B6659]"
                            }`}
                          >
                            <span
                              className="text-[12px] font-semibold tracking-[0.04em]"
                              style={MONO_FONT_STYLE}
                            >
                              {option.label}
                            </span>
                            <span
                              className={`mt-2 text-[12px] leading-[1.45] ${
                                active ? "text-[#C7D3D5]" : "text-[#5A6266]"
                              }`}
                            >
                              {option.detail}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 04: Facility type */}
                  <div className="border-b border-[#14262E]/15 p-5 sm:p-8">
                    <h3
                      className="text-[13px] font-semibold tracking-[0.1em] text-[#14262E] uppercase"
                      style={MONO_FONT_STYLE}
                    >
                      04. Tipo de instalación
                    </h3>

                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {FACILITY_OPTIONS.map((option) => {
                        const Icon = option.icon;
                        const active = facilityId === option.id;

                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setFacilityId(option.id)}
                            aria-pressed={active}
                            className={`flex min-h-[98px] flex-col justify-between border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6659] ${
                              active
                                ? "border-[#3B6659] bg-[#3B6659] text-[#F0F1EF]"
                                : "border-[#14262E]/20 bg-[#FFFFFF] text-[#14262E] hover:border-[#3B6659]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <Icon
                                className={`h-4 w-4 shrink-0 ${
                                  active ? "text-[#F0F1EF]" : "text-[#3B6659]"
                                }`}
                                strokeWidth={1.75}
                              />
                              <span
                                className={`text-[10px] tracking-[0.1em] uppercase ${
                                  active ? "text-[#E1ECE8]" : "text-[#5A6266]"
                                }`}
                                style={MONO_FONT_STYLE}
                              >
                                ×{option.multiplier.toFixed(2)}
                              </span>
                            </div>
                            <div className="mt-3">
                              <p className="text-[14px] font-semibold leading-[1.25]">
                                {option.label}
                              </p>
                              <p
                                className={`mt-1 text-[12px] leading-[1.4] ${
                                  active ? "text-[#E1ECE8]" : "text-[#5A6266]"
                                }`}
                              >
                                {option.detail}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional RFP context */}
                  <div className="p-5 sm:p-8">
                    <p
                      className="text-[11px] font-medium tracking-[0.12em] text-[#5A6266] uppercase"
                      style={MONO_FONT_STYLE}
                    >
                      Datos opcionales para personalizar el brief RFP
                    </p>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="gps-company-name"
                          className="mb-1.5 block text-[12px] font-medium text-[#14262E]"
                        >
                          Empresa o razón social
                        </label>
                        <input
                          id="gps-company-name"
                          type="text"
                          value={companyName}
                          onChange={(event) =>
                            setCompanyName(event.target.value)
                          }
                          placeholder="Ej. Corporación Horizonte S.A.C."
                          className="h-11 w-full border border-[#14262E]/25 bg-[#FFFFFF] px-3.5 text-[14px] text-[#14262E] placeholder:text-[#5A6266]/65 focus:border-[#3B6659] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="gps-district"
                          className="mb-1.5 block text-[12px] font-medium text-[#14262E]"
                        >
                          Distrito(s) de operación
                        </label>
                        <input
                          id="gps-district"
                          type="text"
                          value={targetDistrict}
                          onChange={(event) =>
                            setTargetDistrict(event.target.value)
                          }
                          placeholder="Ej. La Molina, Surco, Ate"
                          className="h-11 w-full border border-[#14262E]/25 bg-[#FFFFFF] px-3.5 text-[14px] text-[#14262E] placeholder:text-[#5A6266]/65 focus:border-[#3B6659] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right live operational specification sheet */}
                <aside
                  aria-live="polite"
                  className="bg-[#14262E] text-[#F0F1EF] lg:sticky lg:top-[88px] lg:col-span-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F1EF]/15 px-5 py-4 sm:px-7">
                    <span
                      className="text-[11px] font-medium tracking-[0.14em] text-[#9AC2B4] uppercase"
                      style={MONO_FONT_STYLE}
                    >
                      Resumen operativo
                    </span>
                    <span
                      className="border border-[#F0F1EF]/25 px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] text-[#F0F1EF]"
                      style={MONO_FONT_STYLE}
                    >
                      {REFERENCE_CODE}
                    </span>
                  </div>

                  {/* Key metrics grid */}
                  <div className="grid grid-cols-2 border-b border-[#F0F1EF]/15">
                    <div className="border-r border-[#F0F1EF]/15 p-5 sm:px-7">
                      <p
                        className="text-[10px] tracking-[0.12em] text-[#B7C4C7] uppercase"
                        style={MONO_FONT_STYLE}
                      >
                        Dotación ref.
                      </p>
                      <p
                        className="mt-1.5 text-[22px] font-semibold tracking-[-0.02em] text-[#F0F1EF] sm:text-[26px]"
                        style={DISPLAY_FONT_STYLE}
                      >
                        {plan.totalMaxPositions > 0
                          ? `${plan.totalMinPositions}–${plan.totalMaxPositions}`
                          : "Por visita"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#B7C4C7]">
                        {plan.totalMaxPositions > 0
                          ? plan.brigadeLinesCount > 0
                            ? "posiciones + cuadrillas"
                            : "posiciones estimadas"
                          : "cuadrilla sanitaria"}
                      </p>
                    </div>
                    <div className="p-5 sm:px-7">
                      <p
                        className="text-[10px] tracking-[0.12em] text-[#B7C4C7] uppercase"
                        style={MONO_FONT_STYLE}
                      >
                        Cobertura
                      </p>
                      <p
                        className="mt-1.5 text-[22px] font-semibold tracking-[-0.02em] text-[#F0F1EF] sm:text-[26px]"
                        style={DISPLAY_FONT_STYLE}
                      >
                        {padTwo(siteCount)} {siteCount === 1 ? "sede" : "sedes"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#B7C4C7]">
                        {padTwo(plan.lines.length)} / 04 líneas integradas
                      </p>
                    </div>
                    <div className="col-span-2 border-t border-[#F0F1EF]/15 p-5 sm:px-7">
                      <p
                        className="text-[10px] tracking-[0.12em] text-[#B7C4C7] uppercase"
                        style={MONO_FONT_STYLE}
                      >
                        Estructura de mando sugerida
                      </p>
                      <p
                        className="mt-1.5 text-[17px] font-semibold text-[#F0F1EF]"
                        style={DISPLAY_FONT_STYLE}
                      >
                        {plan.coordinationTier}
                      </p>
                      <p className="mt-1 text-[13px] leading-[1.5] text-[#C7D3D5]">
                        {plan.coordinationDetail}
                      </p>
                    </div>
                  </div>

                  {/* Per-line operational breakdown */}
                  <div className="border-b border-[#F0F1EF]/15 p-5 sm:px-7">
                    <p
                      className="text-[10px] font-medium tracking-[0.14em] text-[#9AC2B4] uppercase"
                      style={MONO_FONT_STYLE}
                    >
                      Desglose por línea activa
                    </p>
                    <ul className="mt-3 divide-y divide-[#F0F1EF]/12">
                      {plan.lines.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start justify-between gap-4 py-3"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-medium text-[#F0F1EF]">
                              <span
                                className="mr-2 text-[11px] text-[#9AC2B4]"
                                style={MONO_FONT_STYLE}
                              >
                                {item.index}
                              </span>
                              {item.shortTitle}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#B7C4C7]">
                              {item.cadence}
                            </p>
                          </div>
                          <span
                            className="shrink-0 text-[12px] font-medium text-[#F0F1EF]"
                            style={MONO_FONT_STYLE}
                          >
                            {item.minPositions}–{item.maxPositions}{" "}
                            {item.isBrigade ? "cuad." : "pos."}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* SLA highlights */}
                  <div className="border-b border-[#F0F1EF]/15 p-5 sm:px-7">
                    <p
                      className="text-[10px] font-medium tracking-[0.14em] text-[#9AC2B4] uppercase"
                      style={MONO_FONT_STYLE}
                    >
                      SLA y controles incluidos
                    </p>
                    <ul className="mt-3 space-y-2">
                      {plan.slaHighlights.map((note) => (
                        <li
                          key={note}
                          className="flex items-start gap-2.5 text-[13px] leading-[1.5] text-[#DCE4E3]"
                        >
                          <Check className="mt-[3px] h-3.5 w-3.5 shrink-0 text-[#9AC2B4]" />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Copyable RFP brief */}
                  <div className="p-5 sm:px-7">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className="text-[10px] font-medium tracking-[0.14em] text-[#9AC2B4] uppercase"
                        style={MONO_FONT_STYLE}
                      >
                        Brief RFP listo para {CONTACT_EMAIL}
                      </p>
                    </div>
                    <pre
                      className="mt-3 max-h-[190px] overflow-auto border border-[#F0F1EF]/15 bg-[#0D1B21] p-3.5 text-[11px] leading-[1.6] whitespace-pre-wrap text-[#D8E0DF]"
                      style={MONO_FONT_STYLE}
                    >
                      {plan.rfpBrief}
                    </pre>

                    <div className="mt-4 flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={() => copyText(plan.rfpBrief, "brief")}
                        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#3B6659] px-5 text-[12px] font-medium tracking-[0.08em] text-[#F0F1EF] uppercase transition-colors hover:bg-[#487A6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9AC2B4]"
                        style={MONO_FONT_STYLE}
                      >
                        {copiedTarget === "brief" ? (
                          <>
                            <Check className="h-4 w-4" />
                            <span>Brief copiado al portapapeles</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>Copiar brief para RFP</span>
                          </>
                        )}
                      </button>

                      <a
                        href={plan.mailtoHref}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#F0F1EF]/25 px-5 text-[12px] font-medium tracking-[0.06em] text-[#F0F1EF] uppercase transition-colors hover:border-[#F0F1EF] hover:bg-[#F0F1EF]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9AC2B4]"
                        style={MONO_FONT_STYLE}
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>Enviar a {CONTACT_EMAIL}</span>
                      </a>
                    </div>

                    <p className="mt-4 text-[11px] leading-[1.5] text-[#B7C4C7]">
                      Estimación referencial de planificación. El metraje final,
                      requerimientos SST y propuesta económica se confirman tras
                      visita técnica.
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          </section>

          {/* Headquarters & B2B Contact Strip */}
          <section id="contacto" className="bg-[#F0F1EF]">
            <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <p
                      className="text-[11px] font-medium tracking-[0.16em] text-[#3B6659] uppercase"
                      style={MONO_FONT_STYLE}
                    >
                      03 / Sede y contacto corporativo
                    </p>
                    <h2
                      className="mt-3 text-[clamp(1.75rem,2.9vw,2.5rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[#14262E]"
                      style={DISPLAY_FONT_STYLE}
                    >
                      Atención directa desde La Molina para empresas e
                      instituciones
                    </h2>
                    <p className="mt-4 max-w-[46ch] text-[15px] leading-[1.65] text-[#5A6266]">
                      Coordinamos visitas técnicas, homologación de proveedores
                      y solicitudes de cotización formal para oficinas, plantas
                      industriales, almacenes y complejos residenciales o
                      comerciales.
                    </p>
                  </div>

                  <div className="mt-8 border border-[#14262E]/15 bg-[#FFFFFF] p-5">
                    <div
                      className="flex items-center justify-between text-[10px] font-medium tracking-[0.14em] text-[#5A6266] uppercase"
                      style={MONO_FONT_STYLE}
                    >
                      <span>Ubicación registrada</span>
                      <span className="text-[#3B6659]">{REFERENCE_CODE}</span>
                    </div>
                    <p
                      className="mt-2.5 text-[18px] font-semibold tracking-[-0.02em] text-[#14262E]"
                      style={DISPLAY_FONT_STYLE}
                    >
                      Av. Flora Tristán 364
                    </p>
                    <p className="mt-0.5 text-[14px] text-[#5A6266]">
                      La Molina · Lima, Perú
                    </p>
                  </div>
                </div>

                <div className="border border-[#14262E]/15 bg-[#F7F8F6] lg:col-span-7">
                  <div className="divide-y divide-[#14262E]/15">
                    <div className="grid grid-cols-1 gap-2 p-5 sm:grid-cols-12 sm:items-center sm:p-7">
                      <span
                        className="flex items-center gap-2 text-[11px] font-medium tracking-[0.12em] text-[#5A6266] uppercase sm:col-span-4"
                        style={MONO_FONT_STYLE}
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#3B6659]" />
                        Dirección
                      </span>
                      <p className="text-[15px] font-medium text-[#14262E] sm:col-span-8">
                        {CONTACT_ADDRESS}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2 p-5 sm:grid-cols-12 sm:items-center sm:p-7">
                      <span
                        className="flex items-center gap-2 text-[11px] font-medium tracking-[0.12em] text-[#5A6266] uppercase sm:col-span-4"
                        style={MONO_FONT_STYLE}
                      >
                        <Phone className="h-3.5 w-3.5 text-[#3B6659]" />
                        Teléfono
                      </span>
                      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-8">
                        <a
                          href={CONTACT_PHONE_HREF}
                          className="text-[16px] font-semibold text-[#14262E] underline-offset-4 hover:text-[#3B6659] hover:underline"
                          style={MONO_FONT_STYLE}
                        >
                          {CONTACT_PHONE_DISPLAY}
                        </a>
                        <a
                          href={CONTACT_PHONE_HREF}
                          className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#14262E]/20 bg-[#FFFFFF] px-3 text-[11px] font-medium tracking-[0.08em] text-[#14262E] uppercase transition-colors hover:border-[#14262E] hover:bg-[#14262E] hover:text-[#F0F1EF]"
                          style={MONO_FONT_STYLE}
                        >
                          <span>Llamar</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 p-5 sm:grid-cols-12 sm:items-center sm:p-7">
                      <span
                        className="flex items-center gap-2 text-[11px] font-medium tracking-[0.12em] text-[#5A6266] uppercase sm:col-span-4"
                        style={MONO_FONT_STYLE}
                      >
                        <Mail className="h-3.5 w-3.5 text-[#3B6659]" />
                        Correo B2B
                      </span>
                      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-8">
                        <a
                          href={`mailto:${CONTACT_EMAIL}`}
                          className="break-all text-[15px] font-semibold text-[#14262E] underline-offset-4 hover:text-[#3B6659] hover:underline"
                          style={MONO_FONT_STYLE}
                        >
                          {CONTACT_EMAIL}
                        </a>
                        <button
                          type="button"
                          onClick={() => copyText(CONTACT_EMAIL, "email")}
                          className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#14262E]/20 bg-[#FFFFFF] px-3 text-[11px] font-medium tracking-[0.08em] text-[#14262E] uppercase transition-colors hover:border-[#14262E] hover:bg-[#14262E] hover:text-[#F0F1EF]"
                          style={MONO_FONT_STYLE}
                        >
                          {copiedTarget === "email" ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#3B6659]" />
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

                    <div className="grid grid-cols-1 gap-2 p-5 sm:grid-cols-12 sm:items-center sm:p-7">
                      <span
                        className="flex items-center gap-2 text-[11px] font-medium tracking-[0.12em] text-[#5A6266] uppercase sm:col-span-4"
                        style={MONO_FONT_STYLE}
                      >
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#3B6659]" />
                        Web oficial
                      </span>
                      <div className="sm:col-span-8">
                        <a
                          href={OFFICIAL_SITE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#14262E] underline decoration-[#14262E]/30 underline-offset-4 transition-colors hover:text-[#3B6659] hover:decoration-[#3B6659]"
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

        {/* Footer clearing fixed floating bar */}
        <footer className="border-t border-[#14262E] bg-[#14262E] pt-12 pb-24 text-[#F0F1EF]">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-6 border-b border-[#F0F1EF]/15 pb-8 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <ArchitecturalMark inverse />
                <div>
                  <p
                    className="text-[17px] font-bold tracking-[-0.02em] text-[#F0F1EF]"
                    style={DISPLAY_FONT_STYLE}
                  >
                    GPS Group
                  </p>
                  <p
                    className="text-[11px] tracking-[0.1em] text-[#B7C4C7] uppercase"
                    style={MONO_FONT_STYLE}
                  >
                    Facilities &amp; Seguridad · La Molina
                  </p>
                </div>
              </div>

              <div
                className="flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-[#DCE4E3]"
                style={MONO_FONT_STYLE}
              >
                <a
                  href="#lineas"
                  className="transition-colors hover:text-[#9AC2B4]"
                >
                  Líneas
                </a>
                <a
                  href="#cobertura"
                  className="transition-colors hover:text-[#9AC2B4]"
                >
                  Cobertura
                </a>
                <a
                  href="#contacto"
                  className="transition-colors hover:text-[#9AC2B4]"
                >
                  Contacto
                </a>
                <a
                  href={OFFICIAL_SITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#9AC2B4]"
                >
                  <span>gpsgroup.pe</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 text-[12px] leading-[1.6] text-[#B7C4C7] sm:flex-row sm:items-center sm:justify-between">
              <p>
                {CONTACT_ADDRESS} · {CONTACT_PHONE_DISPLAY} · {CONTACT_EMAIL}
              </p>
              <p
                className="text-[11px] tracking-[0.06em] text-[#9AC2B4]"
                style={MONO_FONT_STYLE}
              >
                {REFERENCE_CODE}
              </p>
            </div>

            <p className="mt-6 border-t border-[#F0F1EF]/12 pt-5 text-[12px] leading-[1.6] text-[#C7D3D5]">
              Muestra web inicial preparada para GPS Group (La Molina) · ¿Deseas
              la versión completa con mayor diseño, animaciones e impacto?
              Escribe a{" "}
              <a
                href={`mailto:${PORTFOLIO_CONTACT_EMAIL}`}
                className="text-[#F0F1EF] underline decoration-[#9AC2B4] underline-offset-4 transition-colors hover:text-[#9AC2B4]"
              >
                {PORTFOLIO_CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
