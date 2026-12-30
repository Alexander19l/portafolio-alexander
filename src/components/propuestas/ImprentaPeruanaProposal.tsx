"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  FileCheck2,
  Layers,
  Mail,
  MapPin,
  Menu,
  Package,
  Phone,
  Printer,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
  Zap,
} from "lucide-react";

type ServiceId =
  | "offset"
  | "empaques"
  | "etiquetas"
  | "rotulacion"
  | "merchandising"
  | "digital";

type QuantityTier = "250" | "1000" | "5000" | "10000+";

type FinishId = "mate" | "brillo-uv" | "troquelado";

type UrgencyId = "estandar" | "prioritario";

interface ServiceSpec {
  id: ServiceId;
  code: string;
  shortName: string;
  name: string;
  description: string;
  minRunLabel: string;
  recommendedMinQty: number;
  unitLabel: string;
  unitSingular: string;
  substrate: string;
  categoryTag: string;
  scaleLevel: number;
  baseDaysMin: number;
  baseDaysMax: number;
  baseLots: Record<QuantityTier, [number, number]>;
  finishSubstrateNote: Record<FinishId, string>;
  icon: typeof Printer;
}

interface QuantityOption {
  id: QuantityTier;
  label: string;
  shortCode: string;
  divisor: number;
  caption: string;
}

interface FinishOption {
  id: FinishId;
  shortCode: string;
  label: string;
  summary: string;
  multiplier: number;
  extraDays: number;
}

interface UrgencyOption {
  id: UrgencyId;
  label: string;
  summary: string;
  multiplier: number;
}

const CONTACT = {
  brand: "Imprenta Peruana",
  legalOperator: "Jagasher Operador Gráfico",
  ruc: "20550009057",
  address: "Jr. Joaquín Bernal, Breña, Lima",
  addressShort: "Jr. Joaquín Bernal, Breña",
  phone: "+51 987 927 188",
  phoneHref: "tel:+51987927188",
  email: "hola@imprentaperuana.com",
  schedule: "Lun–Vie 08:00–18:00 · Sáb 08:00–14:00",
  scheduleCompact: "Lun–Vie 8–18 h · Sáb 8–14 h",
  websiteUrl: "https://imprentaperuana.com",
  heroImage: "/images/propuestas/imprenta-peruana.webp",
  specBaseCode: "IMP-BR-509",
  authorEmail: "gatodurmiendo1342@gmail.com",
} as const;

const CMYK_DOTS: ReadonlyArray<{ label: string; color: string }> = [
  { label: "C", color: "#009FE3" },
  { label: "M", color: "#E6007E" },
  { label: "Y", color: "#F2C500" },
  { label: "K", color: "#141414" },
];

const SERVICES: ReadonlyArray<ServiceSpec> = [
  {
    id: "offset",
    code: "L-01",
    shortName: "Offset",
    name: "Impresión offset industrial",
    description:
      "Tirajes medianos y altos para catálogos corporativos, folletería, memorias anuales y papelería institucional con registro exacto y estabilidad de color.",
    minRunLabel: "Desde 1,000 und.",
    recommendedMinQty: 1000,
    unitLabel: "und.",
    unitSingular: "und.",
    substrate: "Couché 150–300 g · Bond 90–120 g",
    categoryTag: "Prensa plana",
    scaleLevel: 4,
    baseDaysMin: 4,
    baseDaysMax: 6,
    baseLots: {
      "250": [420, 620],
      "1000": [580, 890],
      "5000": [1650, 2450],
      "10000+": [2850, 4100],
    },
    finishSubstrateNote: {
      mate: "Couché mate 150–300 g con barniz acrílico antirreflejo",
      "brillo-uv": "Couché 250–300 g con reserva o cobertura UV de alto brillo",
      troquelado: "Cartulina o couché 300 g con hendido y troquel plano a medida",
    },
    icon: Printer,
  },
  {
    id: "empaques",
    code: "L-02",
    shortName: "Empaques",
    name: "Ingeniería de empaques",
    description:
      "Cajas plegadizas, estuches y envases troquelados desarrollados para retail, alimentos, cosmética e industria, listos para armado y despacho.",
    minRunLabel: "Desde 1,000 und.",
    recommendedMinQty: 1000,
    unitLabel: "und.",
    unitSingular: "und.",
    substrate: "Cartulina dúplex 280–350 g · Microcorrugado",
    categoryTag: "Estructural",
    scaleLevel: 5,
    baseDaysMin: 7,
    baseDaysMax: 10,
    baseLots: {
      "250": [1150, 1680],
      "1000": [2100, 2950],
      "5000": [6900, 9500],
      "10000+": [11800, 16200],
    },
    finishSubstrateNote: {
      mate: "Cartulina dúplex o foldcote 300–350 g con laminado mate",
      "brillo-uv": "Foldcote 300 g con barniz UV sectorizado para anaquel",
      troquelado: "Dúplex 320 g / microcorrugado E con matriz y relieve seco",
    },
    icon: Package,
  },
  {
    id: "etiquetas",
    code: "L-03",
    shortName: "Etiquetas en rollo",
    name: "Etiquetas en rollo",
    description:
      "Etiquetas autoadhesivas en bobina preparadas para etiquetado manual o automático, con troquel limpio y adhesivos resistentes al roce y humedad.",
    minRunLabel: "Desde 1,000 und.",
    recommendedMinQty: 1000,
    unitLabel: "und.",
    unitSingular: "und.",
    substrate: "BOPP blanco/transparente · Adhesivo couché",
    categoryTag: "Bobina",
    scaleLevel: 4,
    baseDaysMin: 4,
    baseDaysMax: 6,
    baseLots: {
      "250": [290, 440],
      "1000": [420, 640],
      "5000": [1150, 1680],
      "10000+": [1950, 2850],
    },
    finishSubstrateNote: {
      mate: "BOPP o couché autoadhesivo en bobina con laminado mate",
      "brillo-uv": "BOPP blanco brillante con barniz UV resistente a manipulación",
      troquelado: "BOPP / papel texturado con semicorte perimetral y relieve",
    },
    icon: Tag,
  },
  {
    id: "rotulacion",
    code: "L-04",
    shortName: "Rotulación",
    name: "Rotulación y exteriores",
    description:
      "Señalética corporativa, vinilos adhesivos, gigantografías y gráficos para puntos de venta, ferias, fachadas y flotas comerciales.",
    minRunLabel: "Desde 250 piezas / lote",
    recommendedMinQty: 250,
    unitLabel: "piezas",
    unitSingular: "pieza",
    substrate: "Vinilo polimérico · Lona frontlit · Foam",
    categoryTag: "Gran formato",
    scaleLevel: 3,
    baseDaysMin: 5,
    baseDaysMax: 7,
    baseLots: {
      "250": [1450, 2350],
      "1000": [4400, 6800],
      "5000": [17500, 25500],
      "10000+": [31000, 45000],
    },
    finishSubstrateNote: {
      mate: "Vinilo polimérico mate o rígido con protección antirreflejo",
      "brillo-uv": "Vinilo/lona con tinta y barniz UV apto para intemperie",
      troquelado: "Corte electrónico de contorno sobre vinilo o placa rígida",
    },
    icon: Layers,
  },
  {
    id: "merchandising",
    code: "L-05",
    shortName: "Merchandising B2B",
    name: "Merchandising B2B",
    description:
      "Bolsas impresas, carpetas, libretas, kits de bienvenida y artículos promocionales alineados a la identidad visual de tu empresa.",
    minRunLabel: "Desde 250 und.",
    recommendedMinQty: 250,
    unitLabel: "und.",
    unitSingular: "und.",
    substrate: "Kraft 200–250 g · Cartulina · Soportes rígidos",
    categoryTag: "Corporativo",
    scaleLevel: 3,
    baseDaysMin: 6,
    baseDaysMax: 9,
    baseLots: {
      "250": [1100, 1650],
      "1000": [3200, 4600],
      "5000": [12800, 17900],
      "10000+": [22500, 31500],
    },
    finishSubstrateNote: {
      mate: "Kraft 220 g o cartulina con laminado mate al tacto",
      "brillo-uv": "Couché laminado con reserva UV en logotipo institucional",
      troquelado: "Soporte rígido o kraft reforzado con troquel y repujado",
    },
    icon: Sparkles,
  },
  {
    id: "digital",
    code: "L-06",
    shortName: "Digital exprés",
    name: "Producción digital exprés",
    description:
      "Tirajes cortos, pruebas de color previas a prensa, manuales, credenciales y reposiciones urgentes con nitidez y tiempos ágiles.",
    minRunLabel: "Desde 250 und.",
    recommendedMinQty: 250,
    unitLabel: "und.",
    unitSingular: "und.",
    substrate: "Opalina 250–300 g · Couché 150–300 g",
    categoryTag: "Tiro corto",
    scaleLevel: 1,
    baseDaysMin: 1,
    baseDaysMax: 2,
    baseLots: {
      "250": [240, 370],
      "1000": [680, 990],
      "5000": [2650, 3850],
      "10000+": [4800, 6900],
    },
    finishSubstrateNote: {
      mate: "Couché u opalina 250–300 g con laminado mate liso",
      "brillo-uv": "Couché 250–300 g con acabado brillante de secado rápido",
      troquelado: "Opalina o couché 300 g con corte digital de precisión",
    },
    icon: Zap,
  },
];

const QUANTITY_OPTIONS: ReadonlyArray<QuantityOption> = [
  {
    id: "250",
    label: "250",
    shortCode: "250",
    divisor: 250,
    caption: "Tiro corto / prueba",
  },
  {
    id: "1000",
    label: "1,000",
    shortCode: "1K",
    divisor: 1000,
    caption: "Lote comercial",
  },
  {
    id: "5000",
    label: "5,000",
    shortCode: "5K",
    divisor: 5000,
    caption: "Escala industrial",
  },
  {
    id: "10000+",
    label: "10,000+",
    shortCode: "10K+",
    divisor: 10000,
    caption: "Contrato / alto tiro",
  },
];

const FINISH_OPTIONS: ReadonlyArray<FinishOption> = [
  {
    id: "mate",
    shortCode: "MT",
    label: "Mate",
    summary: "Barniz o laminado mate antirreflejo",
    multiplier: 1.0,
    extraDays: 0,
  },
  {
    id: "brillo-uv",
    shortCode: "UV",
    label: "Brillo UV",
    summary: "Reserva o cobertura UV de alto contraste",
    multiplier: 1.12,
    extraDays: 1,
  },
  {
    id: "troquelado",
    shortCode: "TR",
    label: "Troquelado / Relieve",
    summary: "Matriz de corte, hendido o relieve seco",
    multiplier: 1.24,
    extraDays: 2,
  },
];

const URGENCY_OPTIONS: ReadonlyArray<UrgencyOption> = [
  {
    id: "estandar",
    label: "Estándar",
    summary: "Programación regular en prensa",
    multiplier: 1.0,
  },
  {
    id: "prioritario",
    label: "Prioritario",
    summary: "Turno preferencial de preprensa y salida",
    multiplier: 1.18,
  },
];

const WORKFLOW_STEPS: ReadonlyArray<{
  index: string;
  title: string;
  detail: string;
}> = [
  {
    index: "01",
    title: "Revisión de arte",
    detail:
      "Validamos sangrados, fuentes convertidas a curvas, resolución y perfil CMYK antes de pasar a placas.",
  },
  {
    index: "02",
    title: "Prueba y sustrato",
    detail:
      "Confirmamos gramaje, sentido de fibra, líneas de troquel y tono cromático de referencia.",
  },
  {
    index: "03",
    title: "Producción en Breña",
    detail:
      "Impresión, laminado, troquelado o embobinado ejecutados bajo control interno en una sola planta.",
  },
  {
    index: "04",
    title: "Empaque y despacho",
    detail:
      "Conteo verificado por lote, embalaje protegido y coordinación de entrega para Lima Metropolitana.",
  },
];

const EASE_SWISS = [0.22, 1, 0.36, 1] as const;

function roundToTen(value: number): number {
  return Math.round(value / 10) * 10;
}

function formatSolesLot(value: number): string {
  return `S/ ${value.toLocaleString("en-US")}`;
}

function formatSolesUnit(value: number): string {
  return `S/ ${value.toFixed(2)}`;
}

function calculateEstimate(
  service: ServiceSpec,
  quantity: QuantityOption,
  finish: FinishOption,
  urgency: UrgencyOption
) {
  const [baseMin, baseMax] = service.baseLots[quantity.id];
  const combinedMultiplier = finish.multiplier * urgency.multiplier;
  const lotMin = roundToTen(baseMin * combinedMultiplier);
  const lotMax = roundToTen(baseMax * combinedMultiplier);
  const unitMin = lotMin / quantity.divisor;
  const unitMax = lotMax / quantity.divisor;

  const volumeExtraDays =
    quantity.id === "10000+" ? 2 : quantity.id === "5000" ? 1 : 0;
  const rawMin = service.baseDaysMin + finish.extraDays + volumeExtraDays;
  const rawMax = service.baseDaysMax + finish.extraDays + volumeExtraDays;

  const daysMin =
    urgency.id === "prioritario"
      ? Math.max(1, Math.floor(rawMin * 0.65))
      : rawMin;
  const daysMax =
    urgency.id === "prioritario"
      ? Math.max(daysMin + 1, Math.ceil(rawMax * 0.68))
      : rawMax;

  const turnaroundLabel =
    daysMin === daysMax
      ? `${daysMin} día hábil`
      : `${daysMin}–${daysMax} días hábiles`;

  const specCode = `${CONTACT.specBaseCode} · ${service.code.replace("-", "")}-${quantity.shortCode}-${finish.shortCode}${urgency.id === "prioritario" ? "-P" : ""}`;

  return {
    lotMin,
    lotMax,
    unitMin,
    unitMax,
    turnaroundLabel,
    specCode,
    substrate: service.finishSubstrateNote[finish.id],
    readinessScore: Math.min(
      5,
      Math.max(
        1,
        service.scaleLevel +
          (quantity.id === "10000+" || quantity.id === "5000" ? 1 : 0) -
          (quantity.id === "250" && service.recommendedMinQty >= 1000 ? 1 : 0)
      )
    ),
  };
}

function RegistrationMarks() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 -left-2 h-4 w-4 border-t border-l border-[#141414]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 -right-2 h-4 w-4 border-t border-r border-[#141414]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 -left-2 h-4 w-4 border-b border-l border-[#141414]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 -right-2 h-4 w-4 border-b border-r border-[#141414]"
      />
    </>
  );
}

function CmykDots({
  compact = false,
  darkSurface = false,
}: {
  compact?: boolean;
  darkSurface?: boolean;
}) {
  return (
    <div
      className="inline-flex items-center gap-1.5"
      aria-label="Indicador cromático CMYK"
    >
      {CMYK_DOTS.map((dot) => (
        <span key={dot.label} className="inline-flex items-center gap-1">
          <span
            className="inline-block h-2 w-2 rounded-full border"
            style={{
              backgroundColor:
                darkSurface && dot.label === "K" ? "#F2F1EC" : dot.color,
              borderColor: darkSurface
                ? "rgba(242,241,236,0.35)"
                : "rgba(20,20,20,0.22)",
            }}
          />
          {!compact && (
            <span
              className={`font-mono text-[10px] tracking-[0.08em] ${
                darkSurface ? "text-[#F2F1EC]/70" : "text-[#4D5A66]"
              }`}
            >
              {dot.label}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

export function ImprentaPeruanaProposal() {
  const [selectedServiceId, setSelectedServiceId] =
    useState<ServiceId>("empaques");
  const [selectedQtyId, setSelectedQtyId] = useState<QuantityTier>("1000");
  const [selectedFinishId, setSelectedFinishId] =
    useState<FinishId>("troquelado");
  const [selectedUrgencyId, setSelectedUrgencyId] =
    useState<UrgencyId>("estandar");
  const [projectNote, setProjectNote] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [showRfqPreview, setShowRfqPreview] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const selectedService =
    SERVICES.find((item) => item.id === selectedServiceId) ?? SERVICES[1];
  const selectedQty =
    QUANTITY_OPTIONS.find((item) => item.id === selectedQtyId) ??
    QUANTITY_OPTIONS[1];
  const selectedFinish =
    FINISH_OPTIONS.find((item) => item.id === selectedFinishId) ??
    FINISH_OPTIONS[2];
  const selectedUrgency =
    URGENCY_OPTIONS.find((item) => item.id === selectedUrgencyId) ??
    URGENCY_OPTIONS[0];

  const estimate = calculateEstimate(
    selectedService,
    selectedQty,
    selectedFinish,
    selectedUrgency
  );

  const showSmallRunHint =
    selectedQty.divisor < selectedService.recommendedMinQty;
  const showOffsetUpgradeHint =
    selectedService.id === "digital" && selectedQty.divisor >= 5000;

  const trimmedNote = projectNote.trim();
  const rfqText = [
    `SOLICITUD DE COTIZACIÓN B2B — ${CONTACT.brand.toUpperCase()} (${CONTACT.legalOperator})`,
    `Referencia técnica: ${estimate.specCode}`,
    `Destinatario: ${CONTACT.email} | Planta: ${CONTACT.addressShort}`,
    `--------------------------------------------------`,
    `Línea: ${selectedService.code} · ${selectedService.name}`,
    `Volumen estimado: ${selectedQty.label} ${selectedService.unitLabel}`,
    `Acabado: ${selectedFinish.label} (${selectedFinish.summary})`,
    `Prioridad: ${selectedUrgency.label}`,
    `Sustrato sugerido: ${estimate.substrate}`,
    `Plazo referencial: ${estimate.turnaroundLabel}`,
    `Rango orientativo lote: ${formatSolesLot(estimate.lotMin)} – ${formatSolesLot(estimate.lotMax)} (sin IGV)`,
    `Referencia unitaria: ${formatSolesUnit(estimate.unitMin)} – ${formatSolesUnit(estimate.unitMax)} / ${selectedService.unitSingular}`,
    ...(trimmedNote.length > 0 ? [`Detalle / medidas: ${trimmedNote}`] : []),
    `--------------------------------------------------`,
    `Por favor confirmar disponibilidad de prensa, ajuste de arte y cotización formal.`,
    `Adjuntaré archivo de arte (PDF/X o curvas) en respuesta.`,
  ].join("\n");

  const mailtoHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
    `Solicitud RFQ ${estimate.specCode} — ${selectedService.shortName} (${selectedQty.label} ${selectedService.unitLabel})`
  )}&body=${encodeURIComponent(rfqText)}`;

  function handleSelectLineAndScroll(serviceId: ServiceId) {
    setSelectedServiceId(serviceId);
    setMobileMenuOpen(false);
    const target = document.getElementById("cotizador");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function markCopied() {
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2400);
  }

  function handleCopyRfq() {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(rfqText)
        .then(markCopied)
        .catch(() => {
          fallbackCopyText(rfqText);
        });
      return;
    }
    fallbackCopyText(rfqText);
  }

  function fallbackCopyText(text: string) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
      markCopied();
    } finally {
      document.body.removeChild(textarea);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full overflow-x-clip bg-[#F2F1EC] font-dm-sans text-[#141414] selection:bg-[#D65028] selection:text-[#F2F1EC]">
        {/* 1. Sticky Industrial Navbar */}
        <header className="sticky top-0 z-40 border-b border-[#141414] bg-[#F2F1EC]/95 backdrop-blur-sm">
          <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
            <a
              href="#inicio"
              className="flex min-w-0 items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D65028]"
            >
              <span
                aria-hidden="true"
                className="relative flex h-7 w-7 shrink-0 items-center justify-center border border-[#141414] bg-[#141414]"
              >
                <span className="h-2.5 w-2.5 bg-[#D65028]" />
                <span className="absolute -right-[3px] -bottom-[3px] h-1.5 w-1.5 border border-[#141414] bg-[#F2F1EC]" />
              </span>
              <span className="flex min-w-0 flex-col leading-none">
                <span className="truncate font-space text-[15px] font-bold tracking-[-0.02em] text-[#141414]">
                  Imprenta Peruana
                </span>
                <span className="hidden font-mono text-[10px] tracking-[0.12em] uppercase text-[#4D5A66] sm:block">
                  Jagasher · Breña
                </span>
              </span>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-7 md:flex"
            >
              <a
                href="#lineas"
                className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-[#141414] transition-colors hover:text-[#D65028]"
              >
                Líneas
              </a>
              <a
                href="#cotizador"
                className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-[#141414] transition-colors hover:text-[#D65028]"
              >
                Cotizador B2B
              </a>
              <a
                href="#planta"
                className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-[#141414] transition-colors hover:text-[#D65028]"
              >
                Planta
              </a>
              <a
                href="#cotizador"
                className="inline-flex h-9 items-center gap-2 border border-[#141414] bg-[#141414] px-4 font-mono text-[11px] font-medium tracking-[0.1em] uppercase text-[#F2F1EC] transition-colors hover:border-[#D65028] hover:bg-[#D65028]"
              >
                <span>Cotizar tiraje</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#141414] bg-[#F2F1EC] text-[#141414] transition-colors hover:bg-[#141414] hover:text-[#F2F1EC] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="mobile-nav-drawer"
                aria-label="Menú móvil"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: EASE_SWISS }}
                className="overflow-hidden border-t border-[#141414] bg-[#F2F1EC] md:hidden"
              >
                <div className="flex flex-col divide-y divide-[#141414]/15 px-4 py-2">
                  <a
                    href="#lineas"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] items-center justify-between font-mono text-[12px] tracking-[0.12em] uppercase text-[#141414]"
                  >
                    <span>Líneas</span>
                    <span className="text-[#4D5A66]">01</span>
                  </a>
                  <a
                    href="#cotizador"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] items-center justify-between font-mono text-[12px] tracking-[0.12em] uppercase text-[#141414]"
                  >
                    <span>Cotizador B2B</span>
                    <span className="text-[#4D5A66]">02</span>
                  </a>
                  <a
                    href="#planta"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] items-center justify-between font-mono text-[12px] tracking-[0.12em] uppercase text-[#141414]"
                  >
                    <span>Planta</span>
                    <span className="text-[#4D5A66]">03</span>
                  </a>
                  <div className="py-3">
                    <a
                      href="#cotizador"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#D65028] px-4 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase text-[#F2F1EC]"
                    >
                      <span>Configurar tiraje B2B</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                    <p className="mt-2.5 font-mono text-[10px] tracking-[0.06em] text-[#4D5A66]">
                      {CONTACT.addressShort} · {CONTACT.phone}
                    </p>
                  </div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        {/* 2. Swiss-Grid Industrial Hero */}
        <section id="inicio" className="border-b border-[#141414]">
          {/* Registration Hairline Bar */}
          <div className="border-b border-[#141414]/20 bg-[#EAE8E1]">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2 sm:px-8">
              <div className="flex items-center gap-3">
                <span className="inline-block h-1.5 w-1.5 bg-[#D65028]" />
                <span className="font-mono text-[10px] font-medium tracking-[0.14em] uppercase text-[#141414]">
                  Ficha técnica · {CONTACT.specBaseCode}
                </span>
              </div>
              <CmykDots />
              <span className="hidden font-mono text-[10px] tracking-[0.12em] uppercase text-[#4D5A66] sm:inline">
                RUC {CONTACT.ruc} · {CONTACT.addressShort}
              </span>
            </div>
          </div>

          {/* Main Asymmetric Grid */}
          <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:py-12">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left Spec Headline Cell */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_SWISS }}
                className="flex min-w-0 flex-col justify-between gap-8 lg:col-span-5"
              >
                <div>
                  <p className="mb-4 inline-flex items-center gap-2 border-l-2 border-[#D65028] pl-3 font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-[#4D5A66]">
                    <span>Artes gráficas B2B</span>
                    <span aria-hidden="true">/</span>
                    <span>Lima</span>
                  </p>

                  <h1 className="font-space text-[clamp(2.05rem,3.6vw,3.35rem)] font-bold leading-[0.98] tracking-[-0.035em] text-[#141414]">
                    Producción gráfica industrial para marcas que exigen
                    precisión
                  </h1>

                  <p className="mt-5 max-w-[46ch] text-[15px] leading-[1.6] text-[#4D5A66] sm:text-[16px]">
                    Impresión offset, ingeniería de empaques, etiquetas en rollo
                    y producción digital exprés desde nuestra planta en Breña.
                    Especificaciones claras y pre-cotización directa para áreas
                    de compras y marketing.
                  </p>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <a
                      href="#cotizador"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-[#D65028] px-6 font-mono text-[12px] font-semibold tracking-[0.1em] uppercase text-[#F2F1EC] transition-colors hover:bg-[#141414]"
                    >
                      <span>Cotizar tiraje B2B</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                    <a
                      href="#lineas"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-[#141414] bg-transparent px-6 font-mono text-[12px] font-medium tracking-[0.1em] uppercase text-[#141414] transition-colors hover:bg-[#141414] hover:text-[#F2F1EC]"
                    >
                      <span>Ver las 6 líneas</span>
                    </a>
                  </div>
                </div>

                <dl className="grid grid-cols-1 divide-y divide-[#141414]/15 border-t border-b border-[#141414]/25 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  <div className="py-3 sm:pr-4">
                    <dt className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#4D5A66]">
                      Planta operativa
                    </dt>
                    <dd className="mt-1 font-space text-[14px] font-semibold text-[#141414]">
                      {CONTACT.addressShort}
                    </dd>
                  </div>
                  <div className="py-3 sm:pl-4">
                    <dt className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#4D5A66]">
                      Horario comercial
                    </dt>
                    <dd className="mt-1 font-mono text-[12px] font-medium tabular-nums text-[#141414]">
                      {CONTACT.scheduleCompact}
                    </dd>
                  </div>
                </dl>
              </motion.div>

              {/* Right Uncropped 16:9 Industrial Press Photo */}
              <motion.figure
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: EASE_SWISS }}
                className="relative flex min-w-0 flex-col justify-center lg:col-span-7"
              >
                <div className="relative border border-[#141414] bg-[#141414] p-0">
                  <RegistrationMarks />
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#4D5A66]">
                    <img
                      src={CONTACT.heroImage}
                      alt="Planta de Imprenta Peruana en Breña con prensa offset industrial de cuatro rodillos y lotes de empaques troquelados"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[#141414] bg-[#EAE8E1] px-3.5 py-2.5">
                    <span className="font-mono text-[10px] font-medium tracking-[0.1em] uppercase text-[#141414]">
                      FIG. 01 — Prensa offset y línea de empaques troquelados
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#4D5A66]">
                      Breña · Lima
                    </span>
                  </figcaption>
                </div>
              </motion.figure>
            </div>
          </div>

          {/* Swiss Technical Metadata Rail */}
          <div className="border-t border-[#141414] bg-[#EAE8E1]/60">
            <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-[#141414]/20 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
              <div className="px-4 py-3.5 sm:px-6 lg:border-b-0">
                <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#4D5A66]">
                  01 / Operador
                </p>
                <p className="mt-1 font-space text-[14px] font-semibold text-[#141414]">
                  {CONTACT.legalOperator}
                </p>
              </div>
              <div className="px-4 py-3.5 sm:px-6">
                <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#4D5A66]">
                  02 / RUC verificado
                </p>
                <p className="mt-1 font-mono text-[13px] font-medium tabular-nums text-[#141414]">
                  {CONTACT.ruc}
                </p>
              </div>
              <div className="px-4 py-3.5 sm:px-6">
                <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#4D5A66]">
                  03 / Línea directa
                </p>
                <a
                  href={CONTACT.phoneHref}
                  className="mt-1 inline-block font-mono text-[13px] font-medium tabular-nums text-[#141414] transition-colors hover:text-[#D65028]"
                >
                  {CONTACT.phone}
                </a>
              </div>
              <div className="px-4 py-3.5 sm:px-6">
                <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#4D5A66]">
                  04 / Especialidades
                </p>
                <p className="mt-1 font-space text-[14px] font-semibold text-[#141414]">
                  06 líneas de producción B2B
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Technical 6-Line Service Catalog */}
        <section id="lineas" className="border-b border-[#141414]">
          <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 sm:py-20">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: EASE_SWISS }}
              className="mb-10 grid grid-cols-1 items-end gap-6 border-b border-[#141414] pb-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <p className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-[#D65028]">
                  01 / Catálogo técnico
                </p>
                <h2 className="mt-2 font-space text-[clamp(1.75rem,3vw,2.65rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#141414]">
                  Seis líneas integradas en una sola planta
                </h2>
              </div>
              <p className="text-[15px] leading-[1.55] text-[#4D5A66] lg:col-span-5">
                Selecciona cualquier especialidad para cargar automáticamente su
                sustrato base, tiraje sugerido y rango referencial dentro del
                cotizador B2B.
              </p>
            </motion.div>

            {/* Hairline border-px grid */}
            <div className="grid grid-cols-1 gap-px border border-[#141414] bg-[#141414] md:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((service, idx) => {
                const Icon = service.icon;
                const isSelected = service.id === selectedServiceId;

                return (
                  <motion.article
                    key={service.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.04,
                      ease: EASE_SWISS,
                    }}
                    className={`group relative flex min-w-0 flex-col justify-between p-6 transition-colors sm:p-7 ${
                      isSelected
                        ? "bg-[#FAF9F5]"
                        : "bg-[#F2F1EC] hover:bg-[#FAF9F5]"
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[3px] bg-[#D65028]"
                      />
                    )}

                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#141414]">
                            {service.code}
                          </span>
                          <span className="h-3 w-px bg-[#141414]/25" />
                          <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#4D5A66]">
                            {service.categoryTag}
                          </span>
                        </div>
                        <span
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center border transition-colors ${
                            isSelected
                              ? "border-[#D65028] bg-[#D65028] text-[#F2F1EC]"
                              : "border-[#141414]/25 text-[#141414] group-hover:border-[#141414]"
                          }`}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                      </div>

                      <h3 className="mt-5 font-space text-[20px] font-bold leading-[1.15] tracking-[-0.02em] text-[#141414]">
                        {service.name}
                      </h3>

                      <p className="mt-3 text-[14px] leading-[1.58] text-[#4D5A66]">
                        {service.description}
                      </p>
                    </div>

                    <div className="mt-6">
                      <dl className="divide-y divide-[#141414]/15 border-t border-b border-[#141414]/20">
                        <div className="flex items-baseline justify-between gap-3 py-2.5">
                          <dt className="shrink-0 font-mono text-[10px] tracking-[0.1em] uppercase text-[#4D5A66]">
                            Tiraje ref.
                          </dt>
                          <dd className="text-right font-mono text-[11px] font-medium tabular-nums text-[#141414]">
                            {service.minRunLabel}
                          </dd>
                        </div>
                        <div className="py-2.5">
                          <dt className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#4D5A66]">
                            Sustrato ideal
                          </dt>
                          <dd className="mt-0.5 text-[12px] font-medium leading-[1.4] text-[#141414]">
                            {service.substrate}
                          </dd>
                        </div>
                      </dl>

                      <button
                        type="button"
                        onClick={() => handleSelectLineAndScroll(service.id)}
                        className={`mt-4 flex min-h-[44px] w-full items-center justify-between border px-4 font-mono text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors ${
                          isSelected
                            ? "border-[#141414] bg-[#141414] text-[#F2F1EC] hover:border-[#D65028] hover:bg-[#D65028]"
                            : "border-[#141414] bg-transparent text-[#141414] hover:bg-[#D65028] hover:border-[#D65028] hover:text-[#F2F1EC]"
                        }`}
                      >
                        <span>
                          {isSelected
                            ? "Cargada · Ir al cotizador"
                            : "Cotizar esta línea"}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Interactive B2B Print Run Estimator */}
        <section
          id="cotizador"
          className="scroll-mt-14 border-b border-[#141414] bg-[#EAE8E1]/55"
        >
          <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 sm:py-20">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: EASE_SWISS }}
              className="mb-10 grid grid-cols-1 items-end gap-6 border-b border-[#141414] pb-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <p className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-[#D65028]">
                  02 / Cotizador B2B
                </p>
                <h2 className="mt-2 font-space text-[clamp(1.75rem,3vw,2.65rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#141414]">
                  Configurador técnico de tiraje
                </h2>
              </div>
              <p className="text-[14px] leading-[1.55] text-[#4D5A66] lg:col-span-5">
                Obtén una hoja de especificación con plazo y banda referencial
                en soles (S/). Copia el texto RFQ listo para enviar a{" "}
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="font-medium text-[#141414] underline decoration-[#D65028] underline-offset-4 transition-colors hover:text-[#D65028]"
                >
                  {CONTACT.email}
                </a>
                .
              </p>
            </motion.div>

            <div className="grid grid-cols-1 border border-[#141414] bg-[#F2F1EC] lg:grid-cols-12">
              {/* Left Controls */}
              <div className="min-w-0 divide-y divide-[#141414]/20 border-b border-[#141414] lg:col-span-7 lg:border-r lg:border-b-0">
                {/* Step 01: Line */}
                <fieldset className="p-5 sm:p-7">
                  <legend className="mb-4 flex w-full items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.12em] uppercase text-[#141414]">
                      01 / Línea de producción
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#4D5A66]">
                      {selectedService.code}
                    </span>
                  </legend>
                  <div className="grid grid-cols-1 gap-px border border-[#141414]/25 bg-[#141414]/25 sm:grid-cols-2 xl:grid-cols-3">
                    {SERVICES.map((service) => {
                      const active = service.id === selectedServiceId;
                      return (
                        <button
                          key={service.id}
                          type="button"
                          onClick={() => setSelectedServiceId(service.id)}
                          aria-pressed={active}
                          className={`flex min-h-[58px] flex-col items-start justify-between p-3.5 text-left transition-colors ${
                            active
                              ? "bg-[#141414] text-[#F2F1EC]"
                              : "bg-[#F2F1EC] text-[#141414] hover:bg-[#EAE8E1]"
                          }`}
                        >
                          <span
                            className={`font-mono text-[10px] tracking-[0.12em] uppercase ${
                              active ? "text-[#D65028]" : "text-[#4D5A66]"
                            }`}
                          >
                            {service.code} · {service.categoryTag}
                          </span>
                          <span className="mt-1 font-space text-[14px] font-semibold leading-[1.2]">
                            {service.shortName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 02: Quantity */}
                <fieldset className="p-5 sm:p-7">
                  <legend className="mb-4 flex w-full items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.12em] uppercase text-[#141414]">
                      02 / Volumen del tiraje
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#4D5A66]">
                      Unidad: {selectedService.unitLabel}
                    </span>
                  </legend>
                  <div className="grid grid-cols-2 gap-px border border-[#141414]/25 bg-[#141414]/25 sm:grid-cols-4">
                    {QUANTITY_OPTIONS.map((qty) => {
                      const active = qty.id === selectedQtyId;
                      return (
                        <button
                          key={qty.id}
                          type="button"
                          onClick={() => setSelectedQtyId(qty.id)}
                          aria-pressed={active}
                          className={`flex min-h-[68px] flex-col items-start justify-between p-3.5 text-left transition-colors ${
                            active
                              ? "bg-[#D65028] text-[#F2F1EC]"
                              : "bg-[#F2F1EC] text-[#141414] hover:bg-[#EAE8E1]"
                          }`}
                        >
                          <span className="font-mono text-[18px] font-bold leading-none tabular-nums">
                            {qty.label}
                          </span>
                          <span
                            className={`mt-2 font-mono text-[10px] leading-[1.25] tracking-[0.04em] ${
                              active ? "text-[#F2F1EC]/90" : "text-[#4D5A66]"
                            }`}
                          >
                            {qty.caption}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence initial={false}>
                    {showSmallRunHint && (
                      <motion.div
                        key="small-run-hint"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: EASE_SWISS }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 flex flex-col gap-3 border-l-2 border-[#D65028] bg-[#FAF9F5] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-[12.5px] leading-[1.45] text-[#141414]">
                            En{" "}
                            <span className="font-semibold">
                              {selectedService.shortName}
                            </span>{" "}
                            la preparación de prensa rinde mejor desde{" "}
                            <span className="font-mono font-semibold tabular-nums">
                              1,000 {selectedService.unitLabel}
                            </span>
                            . Para 250 unidades suele convenir tiro digital.
                          </p>
                          <button
                            type="button"
                            onClick={() => setSelectedServiceId("digital")}
                            className="inline-flex min-h-[36px] shrink-0 items-center justify-center border border-[#141414] px-3 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[#141414] transition-colors hover:bg-[#141414] hover:text-[#F2F1EC]"
                          >
                            Pasar a Digital
                          </button>
                        </div>
                      </motion.div>
                    )}
                    {showOffsetUpgradeHint && (
                      <motion.div
                        key="offset-hint"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: EASE_SWISS }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 flex flex-col gap-3 border-l-2 border-[#4D5A66] bg-[#FAF9F5] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-[12.5px] leading-[1.45] text-[#141414]">
                            Para lotes de{" "}
                            <span className="font-mono font-semibold tabular-nums">
                              {selectedQty.label} und.
                            </span>{" "}
                            solemos reducir el costo por unidad migrando a{" "}
                            <span className="font-semibold">
                              Offset industrial
                            </span>
                            .
                          </p>
                          <button
                            type="button"
                            onClick={() => setSelectedServiceId("offset")}
                            className="inline-flex min-h-[36px] shrink-0 items-center justify-center border border-[#141414] px-3 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[#141414] transition-colors hover:bg-[#141414] hover:text-[#F2F1EC]"
                          >
                            Ver en Offset
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </fieldset>

                {/* Step 03: Finish */}
                <fieldset className="p-5 sm:p-7">
                  <legend className="mb-4 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase text-[#141414]">
                    03 / Acabado y terminación
                  </legend>
                  <div className="grid grid-cols-1 gap-px border border-[#141414]/25 bg-[#141414]/25 sm:grid-cols-3">
                    {FINISH_OPTIONS.map((finish) => {
                      const active = finish.id === selectedFinishId;
                      return (
                        <button
                          key={finish.id}
                          type="button"
                          onClick={() => setSelectedFinishId(finish.id)}
                          aria-pressed={active}
                          className={`flex min-h-[78px] flex-col items-start justify-between p-3.5 text-left transition-colors ${
                            active
                              ? "bg-[#141414] text-[#F2F1EC]"
                              : "bg-[#F2F1EC] text-[#141414] hover:bg-[#EAE8E1]"
                          }`}
                        >
                          <span className="flex w-full items-center justify-between gap-2">
                            <span className="font-space text-[14px] font-semibold leading-tight">
                              {finish.label}
                            </span>
                            <span
                              className={`font-mono text-[10px] tracking-[0.1em] ${
                                active ? "text-[#D65028]" : "text-[#4D5A66]"
                              }`}
                            >
                              {finish.shortCode}
                            </span>
                          </span>
                          <span
                            className={`mt-2 text-[12px] leading-[1.35] ${
                              active ? "text-[#F2F1EC]/75" : "text-[#4D5A66]"
                            }`}
                          >
                            {finish.summary}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 04: Urgency + Optional Specs Note */}
                <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2 sm:p-7">
                  <fieldset>
                    <legend className="mb-3 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase text-[#141414]">
                      04 / Prioridad de entrega
                    </legend>
                    <div className="grid grid-cols-2 gap-px border border-[#141414]/25 bg-[#141414]/25">
                      {URGENCY_OPTIONS.map((urgency) => {
                        const active = urgency.id === selectedUrgencyId;
                        return (
                          <button
                            key={urgency.id}
                            type="button"
                            onClick={() => setSelectedUrgencyId(urgency.id)}
                            aria-pressed={active}
                            className={`min-h-[48px] px-3 py-2.5 text-left transition-colors ${
                              active
                                ? "bg-[#141414] text-[#F2F1EC]"
                                : "bg-[#F2F1EC] text-[#141414] hover:bg-[#EAE8E1]"
                            }`}
                          >
                            <span className="block font-mono text-[11px] font-semibold tracking-[0.08em] uppercase">
                              {urgency.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-[12px] leading-[1.4] text-[#4D5A66]">
                      {selectedUrgency.summary}.
                    </p>
                  </fieldset>

                  <div>
                    <label
                      htmlFor="imprenta-nota-rfq"
                      className="mb-3 block font-mono text-[11px] font-semibold tracking-[0.12em] uppercase text-[#141414]"
                    >
                      Nota técnica (opcional)
                    </label>
                    <input
                      id="imprenta-nota-rfq"
                      type="text"
                      value={projectNote}
                      onChange={(e) => setProjectNote(e.target.value)}
                      placeholder="Ej. Caja 18×12×8 cm, 4x0 tintas"
                      maxLength={140}
                      className="min-h-[48px] w-full rounded-none border border-[#141414]/30 bg-[#FAF9F5] px-3.5 text-[13px] text-[#141414] placeholder:text-[#4D5A66]/65 focus:border-[#D65028] focus:outline-none"
                    />
                    <p className="mt-2 text-[12px] leading-[1.4] text-[#4D5A66]">
                      Se incluye en el correo RFQ listo para copiar.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Printed Specification Sheet */}
              <div className="flex min-w-0 flex-col justify-between bg-[#FAF9F5] lg:col-span-5">
                <div>
                  {/* Ticket Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141414] bg-[#141414] px-5 py-4 text-[#F2F1EC] sm:px-7">
                    <div className="flex items-center gap-2.5">
                      <FileCheck2 className="h-4 w-4 text-[#D65028]" />
                      <span className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase">
                        Hoja de especificación
                      </span>
                    </div>
                    <CmykDots compact darkSurface />
                  </div>

                  {/* Spec Code Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141414]/20 bg-[#EAE8E1]/50 px-5 py-3 sm:px-7">
                    <div>
                      <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#4D5A66]">
                        Código de ficha
                      </p>
                      <p className="font-mono text-[13px] font-bold tracking-[0.06em] tabular-nums text-[#141414]">
                        {estimate.specCode}
                      </p>
                    </div>
                    <span className="border border-[#D65028] px-2 py-0.5 font-mono text-[9.5px] font-semibold tracking-[0.12em] uppercase text-[#D65028]">
                      Orientativo
                    </span>
                  </div>

                  {/* Ledger Rows */}
                  <dl className="divide-y divide-[#141414]/15 px-5 sm:px-7">
                    <div className="flex items-baseline justify-between gap-4 py-3.5">
                      <dt className="shrink-0 font-mono text-[10.5px] tracking-[0.1em] uppercase text-[#4D5A66]">
                        Línea
                      </dt>
                      <dd className="text-right font-space text-[14px] font-bold text-[#141414]">
                        {selectedService.name}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-3.5">
                      <dt className="shrink-0 font-mono text-[10.5px] tracking-[0.1em] uppercase text-[#4D5A66]">
                        Tiraje
                      </dt>
                      <dd className="text-right font-mono text-[13px] font-semibold tabular-nums text-[#141414]">
                        {selectedQty.label} {selectedService.unitLabel}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-3.5">
                      <dt className="shrink-0 font-mono text-[10.5px] tracking-[0.1em] uppercase text-[#4D5A66]">
                        Acabado
                      </dt>
                      <dd className="text-right text-[13px] font-semibold text-[#141414]">
                        {selectedFinish.label}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-3.5">
                      <dt className="shrink-0 font-mono text-[10.5px] tracking-[0.1em] uppercase text-[#4D5A66]">
                        Plazo ref.
                      </dt>
                      <dd className="text-right font-mono text-[13px] font-semibold tabular-nums text-[#141414]">
                        {estimate.turnaroundLabel}
                      </dd>
                    </div>
                    <div className="py-3.5">
                      <dt className="font-mono text-[10.5px] tracking-[0.1em] uppercase text-[#4D5A66]">
                        Sustrato recomendado
                      </dt>
                      <dd className="mt-1 text-[13px] font-medium leading-[1.45] text-[#141414]">
                        {estimate.substrate}
                      </dd>
                    </div>
                    <div className="py-3.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#4D5A66]">
                          Escala industrial
                        </span>
                        <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-[#141414]">
                          {selectedUrgency.label}
                        </span>
                      </div>
                      <div
                        className="mt-2 grid grid-cols-5 gap-1"
                        aria-hidden="true"
                      >
                        {[1, 2, 3, 4, 5].map((bar) => (
                          <span
                            key={bar}
                            className={`h-1.5 transition-colors ${
                              bar <= estimate.readinessScore
                                ? "bg-[#141414]"
                                : "bg-[#141414]/15"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </dl>

                  {/* Pricing Band */}
                  <div className="mx-5 mt-2 border border-[#141414] bg-[#F2F1EC] p-4 sm:mx-7 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[#4D5A66]">
                        Banda orientativa por lote (S/)
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-[#D65028]">
                        Sin IGV
                      </span>
                    </div>
                    <p
                      aria-live="polite"
                      className="mt-1.5 font-mono text-[clamp(1.45rem,2.4vw,1.95rem)] font-bold leading-none tracking-[-0.02em] tabular-nums text-[#141414]"
                    >
                      {formatSolesLot(estimate.lotMin)} –{" "}
                      {formatSolesLot(estimate.lotMax)}
                    </p>
                    <p className="mt-2 font-mono text-[11.5px] tabular-nums text-[#4D5A66]">
                      Aprox. {formatSolesUnit(estimate.unitMin)} –{" "}
                      {formatSolesUnit(estimate.unitMax)} /{" "}
                      {selectedService.unitSingular}
                      {selectedQty.id === "10000+"
                        ? " (base 10,000)"
                        : ""}
                    </p>
                    <p className="mt-3 border-t border-[#141414]/15 pt-2.5 text-[11.5px] leading-[1.45] text-[#4D5A66]">
                      Valores únicamente orientativos sujetos a medidas finales,
                      tintas CMYK/Pantone, troquel y revisión de archivo de
                      arte.
                    </p>
                  </div>
                </div>

                {/* Copy & Email Actions */}
                <div className="mt-6 space-y-2.5 border-t border-[#141414]/20 p-5 sm:px-7 sm:pb-6">
                  <button
                    type="button"
                    onClick={handleCopyRfq}
                    className={`flex min-h-[48px] w-full items-center justify-center gap-2.5 px-5 font-mono text-[12px] font-semibold tracking-[0.1em] uppercase transition-colors ${
                      copied
                        ? "bg-[#141414] text-[#F2F1EC]"
                        : "bg-[#D65028] text-[#F2F1EC] hover:bg-[#141414]"
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-[#D65028]" />
                        <span>RFQ copiado al portapapeles</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Copiar solicitud RFQ</span>
                      </>
                    )}
                  </button>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <a
                      href={mailtoHref}
                      className="flex min-h-[44px] items-center justify-center gap-2 border border-[#141414] bg-transparent px-3 font-mono text-[10.5px] font-semibold tracking-[0.08em] uppercase text-[#141414] transition-colors hover:bg-[#141414] hover:text-[#F2F1EC]"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span>Enviar por correo</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setShowRfqPreview((prev) => !prev)}
                      aria-expanded={showRfqPreview}
                      className="flex min-h-[44px] items-center justify-center gap-2 border border-[#141414]/35 bg-transparent px-3 font-mono text-[10.5px] font-medium tracking-[0.08em] uppercase text-[#4D5A66] transition-colors hover:border-[#141414] hover:text-[#141414]"
                    >
                      <span>
                        {showRfqPreview ? "Ocultar RFQ" : "Ver texto RFQ"}
                      </span>
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {showRfqPreview && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: EASE_SWISS }}
                        className="overflow-hidden"
                      >
                        <pre className="mt-2 max-h-56 overflow-auto border border-[#141414]/25 bg-[#F2F1EC] p-3 font-mono text-[10.5px] leading-[1.55] whitespace-pre-wrap break-words text-[#141414]">
                          {rfqText}
                        </pre>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <p className="pt-1 text-center font-mono text-[10px] tracking-[0.06em] text-[#4D5A66]">
                    Destino: {CONTACT.email}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Prepress Workflow Strip */}
        <section className="border-b border-[#141414] bg-[#F2F1EC]">
          <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#141414]/25 pb-4">
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-[#4D5A66]">
                03 / Flujo de planta
              </p>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.1em] uppercase text-[#141414]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#D65028]" />
                <span>Control integral en Breña</span>
              </span>
            </div>

            <div className="grid grid-cols-1 divide-y divide-[#141414]/20 sm:grid-cols-2 sm:divide-y-0 sm:gap-x-8 sm:gap-y-8 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#141414]/20">
              {WORKFLOW_STEPS.map((step, idx) => (
                <div
                  key={step.index}
                  className={`py-5 sm:py-0 ${
                    idx === 0
                      ? "lg:pr-7"
                      : idx === WORKFLOW_STEPS.length - 1
                        ? "lg:pl-7"
                        : "lg:px-7"
                  }`}
                >
                  <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#D65028]">
                    {step.index}
                  </span>
                  <h3 className="mt-2 font-space text-[18px] font-bold tracking-[-0.02em] text-[#141414]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.55] text-[#4D5A66]">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Plant Info & Hours Strip */}
        <section
          id="planta"
          className="scroll-mt-14 bg-[#141414] text-[#F2F1EC]"
        >
          <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 sm:py-18">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <div className="flex items-center gap-3">
                  <CmykDots compact darkSurface />
                  <span className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#F2F1EC]/70">
                    Planta y atención comercial
                  </span>
                </div>
                <h2 className="mt-4 font-space text-[clamp(1.7rem,2.8vw,2.4rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F2F1EC]">
                  {CONTACT.brand}
                </h2>
                <p className="mt-2 font-mono text-[12px] tracking-[0.08em] uppercase text-[#D65028]">
                  {CONTACT.legalOperator} · RUC {CONTACT.ruc}
                </p>
                <p className="mt-4 max-w-[42ch] text-[14.5px] leading-[1.6] text-[#F2F1EC]/75">
                  Atención directa para cotizaciones corporativas, revisión de
                  troqueles y coordinación de despacho desde Breña hacia todo
                  Lima Metropolitana.
                </p>
                <a
                  href={CONTACT.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex min-h-[42px] items-center gap-2 border border-[#F2F1EC]/30 px-4 font-mono text-[11px] tracking-[0.1em] uppercase text-[#F2F1EC] transition-colors hover:border-[#D65028] hover:bg-[#D65028]"
                >
                  <span>Sitio oficial</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 gap-px border border-[#F2F1EC]/20 bg-[#F2F1EC]/20 sm:grid-cols-2 lg:col-span-7">
                <div className="bg-[#141414] p-5 sm:p-6">
                  <MapPin className="h-4 w-4 text-[#D65028]" />
                  <p className="mt-3 font-mono text-[10px] tracking-[0.12em] uppercase text-[#F2F1EC]/60">
                    Dirección de planta
                  </p>
                  <p className="mt-1.5 font-space text-[16px] font-semibold text-[#F2F1EC]">
                    {CONTACT.address}
                  </p>
                  <p className="mt-1 font-mono text-[11.5px] tabular-nums text-[#F2F1EC]/65">
                    RUC {CONTACT.ruc}
                  </p>
                </div>

                <div className="bg-[#141414] p-5 sm:p-6">
                  <Clock className="h-4 w-4 text-[#D65028]" />
                  <p className="mt-3 font-mono text-[10px] tracking-[0.12em] uppercase text-[#F2F1EC]/60">
                    Horario de atención
                  </p>
                  <p className="mt-1.5 font-mono text-[13.5px] font-medium leading-[1.5] tabular-nums text-[#F2F1EC]">
                    Lun–Vie 08:00–18:00
                    <br />
                    Sáb 08:00–14:00
                  </p>
                </div>

                <div className="bg-[#141414] p-5 sm:p-6">
                  <Phone className="h-4 w-4 text-[#D65028]" />
                  <p className="mt-3 font-mono text-[10px] tracking-[0.12em] uppercase text-[#F2F1EC]/60">
                    Teléfono comercial
                  </p>
                  <a
                    href={CONTACT.phoneHref}
                    className="mt-1.5 inline-block font-mono text-[16px] font-semibold tabular-nums text-[#F2F1EC] transition-colors hover:text-[#D65028]"
                  >
                    {CONTACT.phone}
                  </a>
                </div>

                <div className="bg-[#141414] p-5 sm:p-6">
                  <Mail className="h-4 w-4 text-[#D65028]" />
                  <p className="mt-3 font-mono text-[10px] tracking-[0.12em] uppercase text-[#F2F1EC]/60">
                    Correo para compras / RFQ
                  </p>
                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="mt-1.5 inline-block break-all font-mono text-[14px] font-semibold text-[#F2F1EC] transition-colors hover:text-[#D65028]"
                  >
                    {CONTACT.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Footer with required pb-24 clearance */}
          <footer className="border-t border-[#F2F1EC]/15 bg-[#141414] pb-24 pt-7">
            <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-8">
              <div className="flex items-center gap-3">
                <CmykDots compact darkSurface />
                <span className="font-mono text-[10.5px] tracking-[0.1em] uppercase text-[#F2F1EC]/60">
                  {CONTACT.specBaseCode} · {CONTACT.addressShort}
                </span>
              </div>
              <p className="max-w-[66ch] text-[12px] leading-[1.55] text-[#F2F1EC]/60 sm:text-right">
                Muestra web inicial preparada para Imprenta Peruana (Breña) ·
                ¿Deseas la versión completa con mayor diseño, animaciones e
                impacto? Escribe a{" "}
                <a
                  href={`mailto:${CONTACT.authorEmail}`}
                  className="text-[#F2F1EC]/85 underline decoration-[#D65028] underline-offset-4 transition-colors hover:text-[#D65028]"
                >
                  {CONTACT.authorEmail}
                </a>
              </p>
            </div>
          </footer>
        </section>
      </div>
    </MotionConfig>
  );
}
