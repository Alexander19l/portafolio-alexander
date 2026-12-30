"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarCheck2,
  Car,
  Check,
  Cog,
  Copy,
  Gauge,
  Mail,
  MapPin,
  Menu,
  Minus,
  Paintbrush,
  Phone,
  Plus,
  Snowflake,
  Wrench,
  X,
} from "lucide-react";

type ClientMode = "particular" | "flota";

type ServiceId =
  | "motor"
  | "mantenimiento"
  | "caja"
  | "aire"
  | "planchado"
  | "flotas"
  | "reserva";

type SystemId = "motor" | "mantenimiento" | "caja" | "aire" | "planchado";

type MileageId = "none" | "lt20" | "20to50" | "50to100" | "gt100";

interface WorkshopService {
  id: ServiceId;
  bayCode: string;
  title: string;
  shortLabel: string;
  description: string;
  durationLabel: string;
  minHours: number;
  maxHours: number;
  isSystem: boolean;
  iconKey: ServiceId;
}

interface MileageOption {
  id: MileageId;
  label: string;
  shortLabel: string;
}

const ORDER_CODE = "RST-SQ-704";

const CONTACT = {
  addressLine: "Av. Víctor Alzamora 256",
  addressArea: "Barrio Médico, Surquillo, Lima",
  fullAddress: "Av. Víctor Alzamora 256, Barrio Médico, Surquillo, Lima",
  phonePrimary: "956 580 080",
  phonePrimaryHref: "tel:+51956580080",
  phoneSecondary: "988 468 934",
  phoneSecondaryHref: "tel:+51988468934",
  emailPrimary: "rsilvat@rstautomotriz.pe",
  emailSecondary: "ramon.silva@rstautomotriz.pe",
  originalSite: "https://rstautomotriz.pe",
  originalSiteLabel: "rstautomotriz.pe",
} as const;

const WORKSHOP_SERVICES: readonly WorkshopService[] = [
  {
    id: "motor",
    bayCode: "B-01",
    title: "Diagnóstico y reparación de motor",
    shortLabel: "Motor y diagnóstico",
    description:
      "Evaluación electrónica y mecánica de compresión, fugas, encendido y fallas de rendimiento antes de desarmar.",
    durationLabel: "Est. 4 h – 2 días",
    minHours: 4,
    maxHours: 16,
    isSystem: true,
    iconKey: "motor",
  },
  {
    id: "mantenimiento",
    bayCode: "B-02",
    title: "Mantenimiento preventivo y correctivo",
    shortLabel: "Mantenimiento",
    description:
      "Cambio de fluidos y filtros, revisión de frenos, suspensión y ajustes por kilometraje para prevenir paradas imprevistas.",
    durationLabel: "Est. 2 – 4 h",
    minHours: 2,
    maxHours: 4,
    isSystem: true,
    iconKey: "mantenimiento",
  },
  {
    id: "caja",
    bayCode: "B-03",
    title: "Caja de cambios",
    shortLabel: "Caja de cambios",
    description:
      "Diagnóstico, servicio de transmisión mecánica o automática, embrague y corrección de vibraciones o tirones.",
    durationLabel: "Est. 1 – 2 días",
    minHours: 8,
    maxHours: 16,
    isSystem: true,
    iconKey: "caja",
  },
  {
    id: "aire",
    bayCode: "B-04",
    title: "Aire acondicionado automotriz",
    shortLabel: "Aire acondicionado",
    description:
      "Control de fugas, recarga de gas refrigerante, limpieza de ductos y revisión de compresor y condensador.",
    durationLabel: "Est. 2 – 3 h",
    minHours: 2,
    maxHours: 3,
    isSystem: true,
    iconKey: "aire",
  },
  {
    id: "planchado",
    bayCode: "B-05",
    title: "Planchado y pintura",
    shortLabel: "Planchado y pintura",
    description:
      "Enderezado de carrocería, igualación de tono y acabados de pintura para golpes leves, medianos o renovación exterior.",
    durationLabel: "Est. 2 – 4 días",
    minHours: 16,
    maxHours: 32,
    isSystem: true,
    iconKey: "planchado",
  },
  {
    id: "flotas",
    bayCode: "B-06",
    title: "Atención a flotas empresariales",
    shortLabel: "Flotas empresariales",
    description:
      "Programación escalonada por unidad, historial de intervenciones y coordinación directa para empresas con varios vehículos.",
    durationLabel: "Según unidades",
    minHours: 0,
    maxHours: 0,
    isSystem: false,
    iconKey: "flotas",
  },
  {
    id: "reserva",
    bayCode: "B-07",
    title: "Reserva de bahía de servicio",
    shortLabel: "Reserva de bahía",
    description:
      "Separación de espacio técnico en taller para recepción ordenada en Barrio Médico y reducción de tiempos de espera.",
    durationLabel: "Prioridad de ingreso",
    minHours: 0,
    maxHours: 0,
    isSystem: false,
    iconKey: "reserva",
  },
] as const;

const SYSTEM_OPTIONS: readonly WorkshopService[] = WORKSHOP_SERVICES.filter(
  (item) => item.isSystem
);

const MILEAGE_OPTIONS: readonly MileageOption[] = [
  { id: "none", label: "Por confirmar", shortLabel: "Por confirmar" },
  { id: "lt20", label: "Menos de 20 000 km", shortLabel: "< 20 000 km" },
  { id: "20to50", label: "20 000 – 50 000 km", shortLabel: "20–50 mil km" },
  { id: "50to100", label: "50 000 – 100 000 km", shortLabel: "50–100 mil km" },
  { id: "gt100", label: "Más de 100 000 km", shortLabel: "+100 000 km" },
] as const;

const FLEET_PRESETS: readonly number[] = [3, 5, 10, 20];

const NAV_LINKS = [
  { href: "#servicios", label: "Servicios" },
  { href: "#presupuesto", label: "Presupuesto" },
  { href: "#ubicacion", label: "Ubicación" },
] as const;

function ServiceIcon({
  iconKey,
  className,
}: {
  iconKey: ServiceId;
  className?: string;
}) {
  switch (iconKey) {
    case "motor":
      return <Gauge className={className} strokeWidth={1.65} />;
    case "mantenimiento":
      return <Wrench className={className} strokeWidth={1.65} />;
    case "caja":
      return <Cog className={className} strokeWidth={1.65} />;
    case "aire":
      return <Snowflake className={className} strokeWidth={1.65} />;
    case "planchado":
      return <Paintbrush className={className} strokeWidth={1.65} />;
    case "flotas":
      return <Building2 className={className} strokeWidth={1.65} />;
    case "reserva":
      return <CalendarCheck2 className={className} strokeWidth={1.65} />;
  }
}

function formatDurationRange(
  minHours: number,
  maxHours: number,
  mode: ClientMode,
  vehicleCount: number
): string {
  if (minHours === 0 && maxHours === 0) {
    return mode === "flota"
      ? "Evaluación inicial por lote"
      : "Revisión de ingreso (est. 1 – 2 h)";
  }

  // Workshops stagger multi-vehicle jobs across 3 active bays simultaneously.
  const effectiveUnits = mode === "flota" ? vehicleCount : 1;
  const bayFactor = mode === "flota" ? Math.ceil(effectiveUnits / 3) : 1;
  const totalMin = minHours * bayFactor;
  const totalMax = maxHours * bayFactor;

  if (totalMax <= 6) {
    return `${totalMin} – ${totalMax} h en bahía`;
  }

  const minDays = Math.max(1, Math.round(totalMin / 8));
  const maxDays = Math.max(minDays, Math.ceil(totalMax / 8));

  if (minDays === maxDays) {
    return `${minDays} ${minDays === 1 ? "día hábil" : "días hábiles"}`;
  }

  const base = `${minDays} – ${maxDays} días hábiles`;
  return mode === "flota" ? `${base} (escalonado)` : base;
}

function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => false);
  }
  if (typeof document === "undefined") {
    return Promise.resolve(false);
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "true");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return Promise.resolve(ok);
  } catch {
    return Promise.resolve(false);
  }
}

export function RstAutomotrizProposal() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clientMode, setClientMode] = useState<ClientMode>("particular");
  const [fleetCount, setFleetCount] = useState<number>(6);
  const [selectedSystems, setSelectedSystems] = useState<SystemId[]>([
    "mantenimiento",
  ]);
  const [bayReservation, setBayReservation] = useState<boolean>(false);
  const [mileage, setMileage] = useState<MileageId>("20to50");
  const [vehicleNote, setVehicleNote] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<"order" | "address" | null>(null);

  const vehicleCount = clientMode === "flota" ? fleetCount : 1;

  const isServiceSelected = (id: ServiceId): boolean => {
    if (id === "flotas") return clientMode === "flota";
    if (id === "reserva") return bayReservation;
    return selectedSystems.includes(id);
  };

  const toggleService = (id: ServiceId) => {
    if (id === "flotas") {
      setClientMode((prev) => (prev === "flota" ? "particular" : "flota"));
      return;
    }
    if (id === "reserva") {
      setBayReservation((prev) => !prev);
      return;
    }
    setSelectedSystems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const removeSystem = (id: SystemId) => {
    setSelectedSystems((prev) => prev.filter((item) => item !== id));
  };

  const activeOrderItemsCount =
    selectedSystems.length +
    (clientMode === "flota" ? 1 : 0) +
    (bayReservation ? 1 : 0);

  const selectedSystemObjects = useMemo(
    () =>
      SYSTEM_OPTIONS.filter((item) =>
        selectedSystems.includes(item.id as SystemId)
      ),
    [selectedSystems]
  );

  const totalHours = useMemo(() => {
    return selectedSystemObjects.reduce(
      (acc, item) => ({
        min: acc.min + item.minHours,
        max: acc.max + item.maxHours,
      }),
      { min: 0, max: 0 }
    );
  }, [selectedSystemObjects]);

  const turnaroundLabel = useMemo(
    () =>
      formatDurationRange(
        totalHours.min,
        totalHours.max,
        clientMode,
        vehicleCount
      ),
    [totalHours.max, totalHours.min, clientMode, vehicleCount]
  );

  const assignedBays = useMemo(() => {
    const codes: string[] = selectedSystemObjects.map((item) => item.bayCode);
    if (clientMode === "flota") codes.push("B-06");
    if (bayReservation) codes.push("B-07");
    if (codes.length === 0) return "B-02 (evaluación)";
    return codes.join(" · ");
  }, [bayReservation, clientMode, selectedSystemObjects]);

  const mileageObj =
    MILEAGE_OPTIONS.find((item) => item.id === mileage) ?? MILEAGE_OPTIONS[0];

  const requestSummaryText = useMemo(() => {
    const systemLines =
      selectedSystemObjects.length > 0
        ? selectedSystemObjects.map((item) => `- ${item.title}`).join("\n")
        : "- Evaluación general en taller";

    const lines = [
      `Solicitud de orden: ${ORDER_CODE}`,
      `Destinatario: RST Automotriz (${CONTACT.emailPrimary} / ${CONTACT.phonePrimary})`,
      `Sede: ${CONTACT.fullAddress}`,
      `Modalidad: ${clientMode === "flota" ? "Flota empresarial" : "Particular"}`,
      `Unidades: ${vehicleCount} ${vehicleCount === 1 ? "vehículo" : "vehículos"}`,
      `Kilometraje referencial: ${mileageObj.label}`,
      `Bahías sugeridas: ${assignedBays}`,
      `Tiempo estimado referencial: ${turnaroundLabel}`,
      "",
      "Sistemas solicitados:",
      systemLines,
    ];

    if (bayReservation) {
      lines.push("- Reserva prioritaria de bahía de servicio");
    }

    const trimmedNote = vehicleNote.trim();
    if (trimmedNote.length > 0) {
      lines.push("", `Detalle del vehículo / síntoma: ${trimmedNote}`);
    }

    lines.push(
      "",
      "Quedo atento a la confirmación de disponibilidad y presupuesto formal tras inspección."
    );

    return lines.join("\n");
  }, [
    assignedBays,
    bayReservation,
    clientMode,
    mileageObj.label,
    selectedSystemObjects,
    turnaroundLabel,
    vehicleCount,
    vehicleNote,
  ]);

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(
      `Solicitud ${ORDER_CODE} — ${
        clientMode === "flota" ? `Flota (${vehicleCount} unid.)` : "Particular"
      }`
    );
    const body = encodeURIComponent(requestSummaryText);
    return `mailto:${CONTACT.emailPrimary}?subject=${subject}&body=${body}`;
  }, [clientMode, requestSummaryText, vehicleCount]);

  const handleCopy = (value: string, key: "order" | "address") => {
    void copyTextSafe(value).then((ok) => {
      if (!ok) return;
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2200);
    });
  };

  const handleModeChange = (mode: ClientMode) => {
    setClientMode(mode);
  };

  const adjustFleetCount = (delta: number) => {
    setFleetCount((prev) => Math.min(30, Math.max(2, prev + delta)));
  };

  const displayFontStyle = { fontFamily: "var(--font-space), sans-serif" };
  const bodyFontStyle = { fontFamily: "var(--font-dm-sans), sans-serif" };
  const monoFontStyle = { fontFamily: "var(--font-mono), monospace" };

  return (
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#151618] text-[#E8E7E2] selection:bg-[#C23B2B] selection:text-white"
      style={bodyFontStyle}
    >
      {/* Single clean sticky navbar — replaces duplicated contact headers */}
      <header className="sticky top-0 z-50 h-16 w-full border-b border-[#2A2C30] bg-[#151618]/92 backdrop-blur-md">
        <div className="mx-auto flex h-full w-full max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
          <a
            href="#inicio"
            className="flex min-w-0 items-center gap-2.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C23B2B]"
            aria-label="RST Automotriz — Inicio"
          >
            <span
              className="h-5 w-[3px] shrink-0 bg-[#C23B2B]"
              aria-hidden="true"
            />
            <span
              className="truncate text-[15px] font-bold tracking-[0.06em] uppercase text-[#E8E7E2] sm:text-base"
              style={displayFontStyle}
            >
              RST{" "}
              <span className="font-normal text-[#B6B5AE]">Automotriz</span>
            </span>
            <span
              className="hidden border-l border-[#2A2C30] pl-2.5 text-[10px] tracking-[0.16em] uppercase text-[#9B9A94] lg:inline"
              style={monoFontStyle}
            >
              Surquillo
            </span>
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-8 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-medium tracking-[0.12em] uppercase text-[#B6B5AE] transition-colors hover:text-[#E8E7E2]"
                style={monoFontStyle}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <a
              href="#presupuesto"
              className="hidden items-center gap-2.5 bg-[#C23B2B] px-4 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase text-white transition-colors hover:bg-[#A83123] md:inline-flex"
              style={monoFontStyle}
            >
              <span>Mi orden</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center bg-[#151618]/35 px-1 text-[10px] tabular-nums text-white">
                {activeOrderItemsCount}
              </span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center border border-[#2A2C30] text-[#E8E7E2] transition-colors hover:border-[#E8E7E2]/40 md:hidden"
              aria-expanded={mobileMenuOpen}
              aria-controls="rst-mobile-drawer"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              id="rst-mobile-drawer"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="border-b border-[#2A2C30] bg-[#151618] px-5 pb-6 pt-3 shadow-2xl md:hidden"
            >
              <nav aria-label="Navegación móvil" className="divide-y divide-[#2A2C30]">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3.5 text-sm font-medium tracking-[0.1em] uppercase text-[#E8E7E2]"
                    style={monoFontStyle}
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#9B9A94]" />
                  </a>
                ))}
              </nav>

              <div className="mt-5 flex flex-col gap-3">
                <a
                  href="#presupuesto"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between bg-[#C23B2B] px-4 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-white"
                  style={monoFontStyle}
                >
                  <span>Revisar orden {ORDER_CODE}</span>
                  <span className="tabular-nums">({activeOrderItemsCount})</span>
                </a>
                <a
                  href={CONTACT.phonePrimaryHref}
                  className="flex items-center justify-between border border-[#2A2C30] px-4 py-3 text-xs tracking-[0.1em] text-[#B6B5AE]"
                  style={monoFontStyle}
                >
                  <span className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-[#C23B2B]" />
                    {CONTACT.phonePrimary}
                  </span>
                  <span className="text-[#E8E7E2]">Llamar</span>
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Dark editorial hero */}
      <section
        id="inicio"
        className="border-b border-[#2A2C30] bg-[#151618]"
      >
        <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-8 px-5 pb-12 pt-9 sm:px-8 sm:pb-14 sm:pt-12 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-16 lg:pt-14">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 lg:col-span-5 lg:pb-1"
          >
            <p
              className="flex items-center gap-2.5 text-[11px] font-medium tracking-[0.18em] uppercase text-[#9B9A94]"
              style={monoFontStyle}
            >
              <span
                className="inline-block h-1.5 w-1.5 bg-[#C23B2B]"
                aria-hidden="true"
              />
              Barrio Médico · Surquillo, Lima
            </p>

            <h1
              className="mt-5 text-[2.15rem] font-semibold leading-[1.06] tracking-[-0.03em] text-[#E8E7E2] sm:text-5xl lg:text-[3.1rem]"
              style={displayFontStyle}
            >
              Diagnóstico preciso y mantenimiento integral en Barrio Médico
            </h1>

            <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-[#B6B5AE] sm:text-base">
              Taller automotriz en Av. Víctor Alzamora 256 especializado en
              motor, caja de cambios, aire acondicionado, planchado y atención
              programada para flotas empresariales.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#presupuesto"
                className="inline-flex items-center justify-center gap-2.5 bg-[#C23B2B] px-5 py-3.5 text-xs font-semibold tracking-[0.12em] uppercase text-white transition-colors hover:bg-[#A83123]"
                style={monoFontStyle}
              >
                <span>Armar orden de servicio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="#servicios"
                className="inline-flex items-center justify-center gap-2 border border-[#2A2C30] px-5 py-3.5 text-xs font-medium tracking-[0.12em] uppercase text-[#E8E7E2] transition-colors hover:border-[#E8E7E2]/45 hover:bg-[#1C1D20]"
                style={monoFontStyle}
              >
                <span>Ver 7 servicios</span>
              </a>
            </div>

            <div className="mt-9 grid grid-cols-2 gap-4 border-t border-[#2A2C30] pt-5">
              <div className="min-w-0">
                <p
                  className="text-[10px] tracking-[0.16em] uppercase text-[#9B9A94]"
                  style={monoFontStyle}
                >
                  Central de taller
                </p>
                <a
                  href={CONTACT.phonePrimaryHref}
                  className="mt-1.5 block text-sm font-medium text-[#E8E7E2] transition-colors hover:text-white"
                  style={monoFontStyle}
                >
                  {CONTACT.phonePrimary}
                </a>
              </div>
              <div className="min-w-0 border-l border-[#2A2C30] pl-4">
                <p
                  className="text-[10px] tracking-[0.16em] uppercase text-[#9B9A94]"
                  style={monoFontStyle}
                >
                  Cobertura
                </p>
                <p className="mt-1.5 text-sm text-[#E8E7E2]">
                  Particulares y flotas
                </p>
              </div>
            </div>
          </motion.div>

          <motion.figure
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="min-w-0 lg:col-span-7"
          >
            <div className="relative overflow-hidden border border-[#2A2C30] bg-[#1C1D20]">
              <img
                src="/images/propuestas/rst-automotriz.webp"
                alt="Bahía de diagnóstico técnico en RST Automotriz con vehículo elevado en plataforma hidráulica"
                className="aspect-[16/10] w-full object-cover object-[48%_56%] brightness-[0.94] contrast-[1.05]"
                loading="eager"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#151618]/85 via-[#151618]/35 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t border-white/10 bg-[#151618]/78 px-4 py-2.5 backdrop-blur-sm">
                <span
                  className="truncate text-[10px] tracking-[0.15em] uppercase text-[#E8E7E2]"
                  style={monoFontStyle}
                >
                  Bahía técnica · Av. Víctor Alzamora 256
                </span>
                <span
                  className="hidden shrink-0 text-[10px] tracking-[0.15em] uppercase text-[#B6B5AE] sm:inline"
                  style={monoFontStyle}
                >
                  {ORDER_CODE}
                </span>
              </div>
            </div>
            <figcaption
              className="mt-2.5 flex items-center justify-between gap-3 text-[10px] tracking-[0.14em] uppercase text-[#9B9A94]"
              style={monoFontStyle}
            >
              <span>Inspección mecánica y electrónica multimarca</span>
              <span className="hidden sm:inline">Surquillo · Lima</span>
            </figcaption>
          </motion.figure>
        </div>
      </section>

      {/* Technical Services Grid — all 7 real services */}
      <section
        id="servicios"
        className="border-b border-[#2A2C30] bg-[#151618]"
      >
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
          <div className="flex flex-col justify-between gap-5 border-b border-[#2A2C30] pb-7 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p
                className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#9B9A94]"
                style={monoFontStyle}
              >
                01 / Servicios de taller
              </p>
              <h2
                className="mt-2.5 text-3xl font-semibold leading-tight tracking-[-0.025em] text-[#E8E7E2] sm:text-4xl"
                style={displayFontStyle}
              >
                Especialidades técnicas y atención a flotas
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <span
                className="text-xs tracking-[0.1em] uppercase text-[#9B9A94]"
                style={monoFontStyle}
              >
                <span className="font-semibold tabular-nums text-[#E8E7E2]">
                  {activeOrderItemsCount}
                </span>{" "}
                {activeOrderItemsCount === 1 ? "ítem en orden" : "ítems en orden"}
              </span>
              <a
                href="#presupuesto"
                className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] uppercase text-[#E8E7E2] underline decoration-[#C23B2B] underline-offset-4 transition-colors hover:text-white"
                style={monoFontStyle}
              >
                Ir a presupuesto
                <ArrowRight className="h-3.5 w-3.5 text-[#C23B2B]" />
              </a>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-px border border-[#2A2C30] bg-[#2A2C30] sm:grid-cols-2 lg:grid-cols-3">
            {WORKSHOP_SERVICES.map((service, index) => {
              const selected = isServiceSelected(service.id);
              const isLastWide = service.id === "reserva";

              return (
                <motion.article
                  key={service.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.36,
                    delay: Math.min(index * 0.04, 0.24),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`group relative flex flex-col justify-between bg-[#1C1D20] p-6 transition-colors hover:bg-[#202226] sm:p-7 ${
                    isLastWide ? "sm:col-span-2 lg:col-span-3" : ""
                  }`}
                >
                  {selected && (
                    <span
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[#C23B2B]"
                      aria-hidden="true"
                    />
                  )}

                  <div
                    className={
                      isLastWide
                        ? "flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between"
                        : "flex flex-1 flex-col"
                    }
                  >
                    <div className={isLastWide ? "max-w-2xl" : "flex-1"}>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#9B9A94]"
                          style={monoFontStyle}
                        >
                          {service.bayCode}
                        </span>
                        <ServiceIcon
                          iconKey={service.iconKey}
                          className={`h-4 w-4 transition-colors ${
                            selected
                              ? "text-[#C23B2B]"
                              : "text-[#9B9A94] group-hover:text-[#E8E7E2]"
                          }`}
                        />
                      </div>

                      <h3
                        className="mt-4 text-xl font-semibold leading-snug tracking-[-0.015em] text-[#E8E7E2]"
                        style={displayFontStyle}
                      >
                        {service.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#B6B5AE]">
                        {service.description}
                      </p>
                    </div>

                    <div
                      className={`flex flex-wrap items-center justify-between gap-3 ${
                        isLastWide
                          ? "border-t border-[#2A2C30] pt-5 lg:shrink-0 lg:flex-col lg:items-end lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
                          : "mt-6 border-t border-[#2A2C30] pt-4"
                      }`}
                    >
                      <span
                        className="text-[11px] tracking-[0.1em] uppercase text-[#9B9A94]"
                        style={monoFontStyle}
                      >
                        {service.durationLabel}
                      </span>

                      <div className="flex items-center gap-3">
                        {isLastWide && (
                          <a
                            href="#presupuesto"
                            className="hidden text-[11px] tracking-[0.12em] uppercase text-[#9B9A94] transition-colors hover:text-[#E8E7E2] sm:inline"
                            style={monoFontStyle}
                          >
                            Ver orden →
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleService(service.id)}
                          aria-pressed={selected}
                          className={`inline-flex items-center gap-1.5 border px-3 py-2 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors ${
                            selected
                              ? "border-[#C23B2B] bg-[#C23B2B] text-white hover:bg-[#A83123]"
                              : "border-[#2A2C30] bg-[#151618] text-[#E8E7E2] hover:border-[#E8E7E2]/50"
                          }`}
                          style={monoFontStyle}
                        >
                          {selected ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              En orden
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              Agregar a orden
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Service & Fleet Estimator */}
      <section
        id="presupuesto"
        className="border-b border-[#2A2C30] bg-[#151618]"
      >
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
          <div className="max-w-2xl border-b border-[#2A2C30] pb-7">
            <p
              className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#9B9A94]"
              style={monoFontStyle}
            >
              02 / Estimador y solicitud
            </p>
            <h2
              className="mt-2.5 text-3xl font-semibold leading-tight tracking-[-0.025em] text-[#E8E7E2] sm:text-4xl"
              style={displayFontStyle}
            >
              Prepara tu orden para particular o flota
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B6B5AE] sm:text-[15px]">
              Configura la modalidad, el número de unidades y los sistemas a
              revisar. El presupuesto final en soles se confirma tras la
              inspección técnica en bahía.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
            {/* Left configurator panel */}
            <div className="min-w-0 border border-[#2A2C30] bg-[#1C1D20] lg:col-span-7">
              {/* Step 1: Client type */}
              <div className="border-b border-[#2A2C30] p-5 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <p
                    className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#9B9A94]"
                    style={monoFontStyle}
                  >
                    1. Tipo de atención
                  </p>
                  <span
                    className="text-[11px] tabular-nums text-[#E8E7E2]"
                    style={monoFontStyle}
                  >
                    {vehicleCount} {vehicleCount === 1 ? "unidad" : "unidades"}
                  </span>
                </div>

                <div
                  role="tablist"
                  aria-label="Tipo de atención"
                  className="mt-4 grid grid-cols-2 border border-[#2A2C30] bg-[#151618] p-1"
                >
                  {(
                    [
                      {
                        id: "particular" as const,
                        label: "Particular",
                        hint: "1 vehículo",
                        Icon: Car,
                      },
                      {
                        id: "flota" as const,
                        label: "Flota empresarial",
                        hint: "2 a 30 unidades",
                        Icon: Building2,
                      },
                    ] as const
                  ).map((option) => {
                    const active = clientMode === option.id;
                    const Icon = option.Icon;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleModeChange(option.id)}
                        className={`relative flex items-center justify-center gap-2 px-3 py-3 text-left transition-colors ${
                          active
                            ? "text-white"
                            : "text-[#9B9A94] hover:text-[#E8E7E2]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="rst-mode-pill"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 34,
                            }}
                            className="absolute inset-0 bg-[#C23B2B]"
                            aria-hidden="true"
                          />
                        )}
                        <Icon className="relative z-10 h-4 w-4 shrink-0" />
                        <span className="relative z-10 flex flex-col">
                          <span
                            className="text-[11px] font-semibold leading-tight tracking-[0.06em] uppercase sm:text-xs"
                            style={monoFontStyle}
                          >
                            {option.label}
                          </span>
                          <span
                            className={`hidden text-[11px] sm:inline ${
                              active ? "text-white/85" : "text-[#9B9A94]"
                            }`}
                          >
                            {option.hint}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Fleet slider (only in fleet mode) */}
                <AnimatePresence initial={false}>
                  {clientMode === "flota" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="mt-6 border border-[#2A2C30] bg-[#151618] p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <label
                            htmlFor="rst-fleet-range"
                            className="text-xs font-medium text-[#E8E7E2]"
                          >
                            Cantidad de vehículos en flota
                          </label>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => adjustFleetCount(-1)}
                              disabled={fleetCount <= 2}
                              aria-label="Reducir cantidad de vehículos"
                              className="inline-flex h-8 w-8 items-center justify-center border border-[#2A2C30] text-[#E8E7E2] transition-colors hover:border-[#E8E7E2]/50 disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span
                              className="min-w-12 text-center text-lg font-semibold tabular-nums text-[#E8E7E2]"
                              style={monoFontStyle}
                            >
                              {fleetCount}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustFleetCount(1)}
                              disabled={fleetCount >= 30}
                              aria-label="Aumentar cantidad de vehículos"
                              className="inline-flex h-8 w-8 items-center justify-center border border-[#2A2C30] text-[#E8E7E2] transition-colors hover:border-[#E8E7E2]/50 disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="mt-4 py-2">
                          <input
                            id="rst-fleet-range"
                            type="range"
                            min={2}
                            max={30}
                            step={1}
                            value={fleetCount}
                            onChange={(event) =>
                              setFleetCount(Number(event.target.value))
                            }
                            style={{
                              background: `linear-gradient(to right, #C23B2B ${
                                ((fleetCount - 2) / 28) * 100
                              }%, #2A2C30 ${((fleetCount - 2) / 28) * 100}%)`,
                            }}
                            className="h-1.5 w-full cursor-pointer appearance-none focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C23B2B] [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-[#E8E7E2] [&::-moz-range-thumb]:bg-[#C23B2B] [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-[#E8E7E2] [&::-webkit-slider-thumb]:bg-[#C23B2B]"
                          />
                          <div
                            className="mt-2 flex items-center justify-between text-[10px] tracking-[0.1em] text-[#9B9A94]"
                            style={monoFontStyle}
                          >
                            <span>2 unid.</span>
                            <span>15 unid.</span>
                            <span>30 unid.</span>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          {FLEET_PRESETS.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setFleetCount(preset)}
                              className={`border px-2.5 py-1 text-[11px] tabular-nums transition-colors ${
                                fleetCount === preset
                                  ? "border-[#C23B2B] bg-[#C23B2B]/15 text-white"
                                  : "border-[#2A2C30] text-[#9B9A94] hover:text-[#E8E7E2]"
                              }`}
                              style={monoFontStyle}
                            >
                              {preset} unid.
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Step 2: Vehicle systems */}
              <div className="border-b border-[#2A2C30] p-5 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <p
                    className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#9B9A94]"
                    style={monoFontStyle}
                  >
                    2. Sistemas del vehículo
                  </p>
                  <span
                    className="text-[11px] tabular-nums text-[#9B9A94]"
                    style={monoFontStyle}
                  >
                    {selectedSystems.length} / {SYSTEM_OPTIONS.length}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {SYSTEM_OPTIONS.map((sys) => {
                    const active = selectedSystems.includes(sys.id as SystemId);
                    return (
                      <button
                        key={sys.id}
                        type="button"
                        onClick={() => toggleService(sys.id)}
                        aria-pressed={active}
                        className={`flex items-start justify-between gap-3 border p-3.5 text-left transition-colors ${
                          active
                            ? "border-[#C23B2B] bg-[#C23B2B]/10 text-[#E8E7E2]"
                            : "border-[#2A2C30] bg-[#151618] text-[#B6B5AE] hover:border-[#E8E7E2]/35 hover:text-[#E8E7E2]"
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-2.5">
                          <ServiceIcon
                            iconKey={sys.iconKey}
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              active ? "text-[#C23B2B]" : "text-[#9B9A94]"
                            }`}
                          />
                          <div className="min-w-0">
                            <span className="block text-[13px] font-medium leading-snug text-[#E8E7E2]">
                              {sys.shortLabel}
                            </span>
                            <span
                              className="mt-0.5 block text-[10px] tracking-[0.1em] uppercase text-[#9B9A94]"
                              style={monoFontStyle}
                            >
                              {sys.bayCode} · {sys.durationLabel}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center border ${
                            active
                              ? "border-[#C23B2B] bg-[#C23B2B] text-white"
                              : "border-[#2A2C30]"
                          }`}
                          aria-hidden="true"
                        >
                          {active && <Check className="h-3 w-3" />}
                        </span>
                      </button>
                    );
                  })}

                  {/* Synced bay reservation option */}
                  <button
                    type="button"
                    onClick={() => setBayReservation((prev) => !prev)}
                    aria-pressed={bayReservation}
                    className={`flex items-start justify-between gap-3 border p-3.5 text-left transition-colors ${
                      bayReservation
                        ? "border-[#C23B2B] bg-[#C23B2B]/10 text-[#E8E7E2]"
                        : "border-dashed border-[#2A2C30] bg-[#151618] text-[#B6B5AE] hover:border-[#E8E7E2]/35 hover:text-[#E8E7E2]"
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <CalendarCheck2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          bayReservation ? "text-[#C23B2B]" : "text-[#9B9A94]"
                        }`}
                      />
                      <div className="min-w-0">
                        <span className="block text-[13px] font-medium leading-snug text-[#E8E7E2]">
                          Reserva de bahía
                        </span>
                        <span
                          className="mt-0.5 block text-[10px] tracking-[0.1em] uppercase text-[#9B9A94]"
                          style={monoFontStyle}
                        >
                          B-07 · Prioridad de ingreso
                        </span>
                      </div>
                    </div>
                    <span
                      className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center border ${
                        bayReservation
                          ? "border-[#C23B2B] bg-[#C23B2B] text-white"
                          : "border-[#2A2C30]"
                      }`}
                      aria-hidden="true"
                    >
                      {bayReservation && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                </div>
              </div>

              {/* Step 3: Mileage bracket & note */}
              <div className="p-5 sm:p-7">
                <p
                  className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#9B9A94]"
                  style={monoFontStyle}
                >
                  3. Kilometraje referencial{" "}
                  <span className="text-[#9B9A94]/75">(opcional)</span>
                </p>

                <div className="mt-3.5 flex flex-wrap gap-2">
                  {MILEAGE_OPTIONS.map((option) => {
                    const active = mileage === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setMileage(option.id)}
                        aria-pressed={active}
                        className={`border px-3 py-2 text-[11px] tracking-[0.06em] transition-colors ${
                          active
                            ? "border-[#E8E7E2] bg-[#E8E7E2] font-semibold text-[#151618]"
                            : "border-[#2A2C30] bg-[#151618] text-[#B6B5AE] hover:border-[#E8E7E2]/45 hover:text-[#E8E7E2]"
                        }`}
                        style={monoFontStyle}
                      >
                        {option.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6">
                  <label
                    htmlFor="rst-vehicle-note"
                    className="block text-[11px] font-medium tracking-[0.16em] uppercase text-[#9B9A94]"
                    style={monoFontStyle}
                  >
                    Modelo o síntoma{" "}
                    <span className="text-[#9B9A94]/75">(opcional)</span>
                  </label>
                  <input
                    id="rst-vehicle-note"
                    type="text"
                    value={vehicleNote}
                    onChange={(event) => setVehicleNote(event.target.value)}
                    placeholder="Ej. Toyota Corolla 2019, revisión por kilometraje o falla en A/C"
                    maxLength={140}
                    className="mt-2.5 w-full border border-[#2A2C30] bg-[#151618] px-3.5 py-2.5 text-sm text-[#E8E7E2] placeholder:text-[#9B9A94]/65 focus:border-[#C23B2B] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right shop-order summary ticket */}
            <aside
              aria-label="Resumen de orden de servicio"
              className="min-w-0 border border-[#2A2C30] border-t-2 border-t-[#C23B2B] bg-[#111214] lg:sticky lg:top-24 lg:col-span-5"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#2A2C30] p-5 sm:p-6">
                <div>
                  <p
                    className="text-[10px] tracking-[0.18em] uppercase text-[#9B9A94]"
                    style={monoFontStyle}
                  >
                    Orden de referencia
                  </p>
                  <p
                    className="mt-1 text-2xl font-bold tracking-[0.04em] text-[#E8E7E2]"
                    style={monoFontStyle}
                  >
                    {ORDER_CODE}
                  </p>
                </div>
                <span
                  className="shrink-0 border border-[#C23B2B]/60 bg-[#C23B2B]/15 px-2.5 py-1 text-[10px] font-medium tracking-[0.12em] uppercase text-[#E8E7E2]"
                  style={monoFontStyle}
                >
                  {clientMode === "flota"
                    ? `Flota · ${vehicleCount}`
                    : "Particular"}
                </span>
              </div>

              <dl className="divide-y divide-[#2A2C30] px-5 sm:px-6">
                <div className="flex items-center justify-between gap-3 py-3.5">
                  <dt
                    className="text-[11px] tracking-[0.12em] uppercase text-[#9B9A94]"
                    style={monoFontStyle}
                  >
                    Unidades
                  </dt>
                  <dd
                    className="text-right text-xs font-medium tabular-nums text-[#E8E7E2]"
                    style={monoFontStyle}
                  >
                    {vehicleCount}{" "}
                    {vehicleCount === 1 ? "vehículo" : "vehículos"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-3.5">
                  <dt
                    className="text-[11px] tracking-[0.12em] uppercase text-[#9B9A94]"
                    style={monoFontStyle}
                  >
                    Bahías sugeridas
                  </dt>
                  <dd
                    className="text-right text-xs font-medium text-[#E8E7E2]"
                    style={monoFontStyle}
                  >
                    {assignedBays}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-3.5">
                  <dt
                    className="text-[11px] tracking-[0.12em] uppercase text-[#9B9A94]"
                    style={monoFontStyle}
                  >
                    Kilometraje
                  </dt>
                  <dd
                    className="text-right text-xs text-[#E8E7E2]"
                    style={monoFontStyle}
                  >
                    {mileageObj.shortLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-3.5">
                  <dt
                    className="text-[11px] tracking-[0.12em] uppercase text-[#9B9A94]"
                    style={monoFontStyle}
                  >
                    Plazo estimado
                  </dt>
                  <dd
                    className="text-right text-xs font-semibold text-[#E8E7E2]"
                    style={monoFontStyle}
                  >
                    {turnaroundLabel}
                  </dd>
                </div>
              </dl>

              <div className="border-t border-[#2A2C30] px-5 py-4 sm:px-6">
                <p
                  className="text-[10px] tracking-[0.16em] uppercase text-[#9B9A94]"
                  style={monoFontStyle}
                >
                  Sistemas incluidos
                </p>
                {selectedSystemObjects.length > 0 || bayReservation ? (
                  <ul className="mt-3 space-y-2">
                    {selectedSystemObjects.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-xs text-[#E8E7E2]"
                      >
                        <span className="truncate">{item.title}</span>
                        <button
                          type="button"
                          onClick={() => removeSystem(item.id as SystemId)}
                          aria-label={`Quitar ${item.title}`}
                          className="shrink-0 p-1 text-[#9B9A94] transition-colors hover:text-[#C23B2B]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                    {bayReservation && (
                      <li className="flex items-center justify-between gap-2 text-xs text-[#E8E7E2]">
                        <span className="truncate">
                          Reserva de bahía de servicio
                        </span>
                        <button
                          type="button"
                          onClick={() => setBayReservation(false)}
                          aria-label="Quitar Reserva de bahía de servicio"
                          className="shrink-0 p-1 text-[#9B9A94] transition-colors hover:text-[#C23B2B]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    )}
                  </ul>
                ) : (
                  <p className="mt-2.5 text-xs text-[#9B9A94]">
                    Ningún sistema marcado: se solicitará revisión general en
                    taller.
                  </p>
                )}
              </div>

              <div className="border-t border-[#2A2C30] px-5 py-4 sm:px-6">
                <p
                  className="text-[10px] tracking-[0.16em] uppercase text-[#9B9A94]"
                  style={monoFontStyle}
                >
                  Texto listo para enviar
                </p>
                <pre
                  className="mt-2.5 max-h-40 overflow-y-auto whitespace-pre-wrap border border-[#2A2C30] bg-[#151618] p-3 text-[11px] leading-relaxed text-[#B6B5AE]"
                  style={monoFontStyle}
                >
                  {requestSummaryText}
                </pre>

                <div className="mt-4 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(requestSummaryText, "order")}
                    className="inline-flex w-full items-center justify-center gap-2 bg-[#C23B2B] px-4 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-white transition-colors hover:bg-[#A83123]"
                    style={monoFontStyle}
                  >
                    {copiedKey === "order" ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Solicitud copiada
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copiar solicitud {ORDER_CODE}
                      </>
                    )}
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center justify-center gap-1.5 border border-[#2A2C30] bg-[#151618] px-3 py-2.5 text-[11px] font-medium tracking-[0.08em] uppercase text-[#E8E7E2] transition-colors hover:border-[#E8E7E2]/45"
                      style={monoFontStyle}
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#C23B2B]" />
                      <span>Correo</span>
                    </a>
                    <a
                      href={CONTACT.phonePrimaryHref}
                      className="inline-flex items-center justify-center gap-1.5 border border-[#2A2C30] bg-[#151618] px-3 py-2.5 text-[11px] font-medium tracking-[0.08em] uppercase text-[#E8E7E2] transition-colors hover:border-[#E8E7E2]/45"
                      style={monoFontStyle}
                    >
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#C23B2B]" />
                      <span>Llamar</span>
                    </a>
                  </div>
                </div>

                <p className="mt-3 text-[11px] leading-relaxed text-[#9B9A94]">
                  Envía este detalle a{" "}
                  <span className="text-[#E8E7E2]">{CONTACT.emailPrimary}</span>{" "}
                  o coordina directo al{" "}
                  <span className="text-[#E8E7E2]">{CONTACT.phonePrimary}</span>.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Location & direct bay contact strip */}
      <section
        id="ubicacion"
        className="border-b border-[#2A2C30] bg-[#151618]"
      >
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-col justify-between gap-4 border-b border-[#2A2C30] pb-7 sm:flex-row sm:items-end">
            <div>
              <p
                className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#9B9A94]"
                style={monoFontStyle}
              >
                03 / Ubicación y contacto directo
              </p>
              <h2
                className="mt-2.5 text-3xl font-semibold leading-tight tracking-[-0.025em] text-[#E8E7E2] sm:text-4xl"
                style={displayFontStyle}
              >
                Taller en Barrio Médico, Surquillo
              </h2>
            </div>
            <p
              className="text-[11px] tracking-[0.14em] uppercase text-[#9B9A94]"
              style={monoFontStyle}
            >
              Atención particular y flotas
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-px border border-[#2A2C30] bg-[#2A2C30] md:grid-cols-3">
            <div className="flex flex-col justify-between bg-[#1C1D20] p-6 sm:p-7">
              <div>
                <div className="flex items-center gap-2 text-[#9B9A94]">
                  <MapPin className="h-4 w-4 text-[#C23B2B]" />
                  <span
                    className="text-[11px] tracking-[0.16em] uppercase"
                    style={monoFontStyle}
                  >
                    Dirección
                  </span>
                </div>
                <p
                  className="mt-4 text-lg font-semibold text-[#E8E7E2]"
                  style={displayFontStyle}
                >
                  {CONTACT.addressLine}
                </p>
                <p className="mt-1 text-sm text-[#B6B5AE]">
                  {CONTACT.addressArea}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(CONTACT.fullAddress, "address")}
                className="mt-6 inline-flex w-fit items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#E8E7E2] underline decoration-[#2A2C30] underline-offset-4 transition-colors hover:decoration-[#C23B2B]"
                style={monoFontStyle}
              >
                {copiedKey === "address" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#C23B2B]" />
                    Dirección copiada
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#9B9A94]" />
                    Copiar dirección
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-col justify-between bg-[#1C1D20] p-6 sm:p-7">
              <div>
                <div className="flex items-center gap-2 text-[#9B9A94]">
                  <Phone className="h-4 w-4 text-[#C23B2B]" />
                  <span
                    className="text-[11px] tracking-[0.16em] uppercase"
                    style={monoFontStyle}
                  >
                    Teléfonos de bahía
                  </span>
                </div>
                <div className="mt-4 space-y-2">
                  <a
                    href={CONTACT.phonePrimaryHref}
                    className="block text-lg font-semibold tabular-nums text-[#E8E7E2] transition-colors hover:text-white"
                    style={monoFontStyle}
                  >
                    {CONTACT.phonePrimary}
                  </a>
                  <a
                    href={CONTACT.phoneSecondaryHref}
                    className="block text-sm tabular-nums text-[#B6B5AE] transition-colors hover:text-[#E8E7E2]"
                    style={monoFontStyle}
                  >
                    {CONTACT.phoneSecondary}
                  </a>
                </div>
              </div>
              <p className="mt-6 text-xs text-[#9B9A94]">
                Coordinación directa de citas y flotas empresariales.
              </p>
            </div>

            <div className="flex flex-col justify-between bg-[#1C1D20] p-6 sm:p-7">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[#9B9A94]">
                  <Mail className="h-4 w-4 text-[#C23B2B]" />
                  <span
                    className="text-[11px] tracking-[0.16em] uppercase"
                    style={monoFontStyle}
                  >
                    Correos de taller
                  </span>
                </div>
                <a
                  href={`mailto:${CONTACT.emailPrimary}`}
                  className="mt-4 block break-all text-sm font-medium text-[#E8E7E2] transition-colors hover:text-white"
                  style={monoFontStyle}
                >
                  {CONTACT.emailPrimary}
                </a>
                <a
                  href={`mailto:${CONTACT.emailSecondary}`}
                  className="mt-2 block break-all text-xs text-[#B6B5AE] transition-colors hover:text-[#E8E7E2]"
                  style={monoFontStyle}
                >
                  {CONTACT.emailSecondary}
                </a>
              </div>
              <a
                href={CONTACT.originalSite}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-fit items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#9B9A94] transition-colors hover:text-[#E8E7E2]"
                style={monoFontStyle}
              >
                <span>{CONTACT.originalSiteLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer with pb-24 clearance for floating bar */}
      <footer className="bg-[#111214] pb-24 pt-10">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#2A2C30] pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <span
                className="h-4 w-[2px] bg-[#C23B2B]"
                aria-hidden="true"
              />
              <span
                className="text-sm font-semibold tracking-[0.06em] uppercase text-[#E8E7E2]"
                style={displayFontStyle}
              >
                RST Automotriz
              </span>
              <span
                className="text-[11px] text-[#9B9A94]"
                style={monoFontStyle}
              >
                · Surquillo
              </span>
            </div>

            <div
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] tracking-[0.1em] uppercase text-[#9B9A94]"
              style={monoFontStyle}
            >
              <a href="#servicios" className="hover:text-[#E8E7E2]">
                Servicios
              </a>
              <a href="#presupuesto" className="hover:text-[#E8E7E2]">
                Presupuesto
              </a>
              <a href="#ubicacion" className="hover:text-[#E8E7E2]">
                Ubicación
              </a>
            </div>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-[#9B9A94]">
            Muestra web inicial preparada para RST Automotriz (Surquillo) ·
            ¿Deseas la versión completa con mayor diseño, animaciones e impacto?
            Escribe a{" "}
            <a
              href="mailto:gatodurmiendo1342@gmail.com"
              className="text-[#E8E7E2] underline decoration-[#2A2C30] underline-offset-4 transition-colors hover:decoration-[#C23B2B]"
            >
              gatodurmiendo1342@gmail.com
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
