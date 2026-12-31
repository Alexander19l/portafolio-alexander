"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  FileCheck2,
  Layers,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Package,
  Phone,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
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

type PlateKey = "C" | "M" | "Y" | "K";

type PaperId = "couche-mate" | "folkote" | "kraft" | "bond";

type StockId =
  | "couche-170"
  | "couche-300"
  | "folkote-14"
  | "kraft-natural"
  | "bond-90"
  | "bopp-adhesivo";

type FinishingId =
  | "ninguno"
  | "plastificado-mate"
  | "barniz-uv"
  | "troquelado"
  | "hot-stamping";

type ProofId = "pdf" | "impresa";

type ZoneId = "lima" | "provincias";

interface ProductionLine {
  id: ServiceId;
  code: string;
  shortName: string;
  title: string;
  headerBg: string;
  headerText: string;
  accentHex: string;
  badge?: string;
  description: string;
  minRunLabel: string;
  recommendedMin: number;
  leadTimeLabel: string;
  unitLabel: string;
  unitSingular: string;
  substrates: string;
  defaultStock: StockId;
  baseSetup: number;
  unitCostHigh: number;
  unitCostLow: number;
  baseDaysMin: number;
  baseDaysMax: number;
  icon: typeof Printer;
}

interface PlateMeta {
  key: PlateKey;
  label: string;
  shortName: string;
  color: string;
  angle: string;
  coverage: number;
  dxFactor: number;
  dyFactor: number;
}

interface PaperFinishMeta {
  id: PaperId;
  name: string;
  weight: string;
  bgHex: string;
  inkMultiply: string;
  dotGain: string;
  density: string;
  absorption: string;
  bestFor: string;
  textureOpacity: number;
}

interface StockOption {
  id: StockId;
  label: string;
  detail: string;
  multiplier: number;
}

interface FinishingOption {
  id: FinishingId;
  label: string;
  summary: string;
  multiplier: number;
  setupFee: number;
  extraDays: number;
}

interface FaqItem {
  id: string;
  q: string;
  a: string;
  code: string;
}

const CONTACT = {
  brand: "Imprenta Peruana",
  legalName: "Jagasher E.I.R.L.",
  ruc: "20550009057",
  plantNote: "Planta industrial en Breña (visitas previa cita)",
  adminOffice: "Of. administrativa: Jr. Joaquín Bernal, Lince",
  phone: "+51 987 927 188",
  phoneHref: "tel:+51987927188",
  whatsappNumber: "51987927188",
  email: "hola@imprentaperuana.com",
  hours: "Lun–Vie 08:00–18:00 · Sáb 08:00–14:00",
  heroVideo: "/videos/propuesta-imprenta.mp4",
  heroPhoto: "/images/propuestas/imprenta-peruana.webp",
} as const;

const CMYK = {
  C: "#00A8E8",
  M: "#E6007E",
  Y: "#FFD500",
  K: "#0B1220",
  paper: "#F4F5F7",
  rule: "#D0D7E2",
} as const;

const EASE_PRESS = [0.22, 1, 0.36, 1] as const;

const NAV_LINKS: ReadonlyArray<{ label: string; href: string; plate: string }> = [
  { label: "Líneas", href: "#lineas", plate: CMYK.C },
  { label: "Control CMYK", href: "#calibrador", plate: CMYK.M },
  { label: "Empaques", href: "#empaques", plate: CMYK.Y },
  { label: "Flota", href: "#flota", plate: "#FFFFFF" },
];

const TICKER_ITEMS: ReadonlyArray<string> = [
  "OFFSET INDUSTRIAL",
  "EMPAQUES",
  "ETIQUETAS EN ROLLO",
  "FLEXO",
  "LÁSER",
  "PDF PROOF",
  "FLOTA PROPIA",
];

const PLATES: ReadonlyArray<PlateMeta> = [
  {
    key: "C",
    label: "Cyan 100%",
    shortName: "Cyan",
    color: CMYK.C,
    angle: "15°",
    coverage: 68,
    dxFactor: -1.0,
    dyFactor: -0.55,
  },
  {
    key: "M",
    label: "Magenta 100%",
    shortName: "Magenta",
    color: CMYK.M,
    angle: "75°",
    coverage: 54,
    dxFactor: 0.9,
    dyFactor: -0.75,
  },
  {
    key: "Y",
    label: "Yellow 100%",
    shortName: "Yellow",
    color: CMYK.Y,
    angle: "0°",
    coverage: 42,
    dxFactor: 0.65,
    dyFactor: 0.95,
  },
  {
    key: "K",
    label: "Key Black",
    shortName: "Key",
    color: CMYK.K,
    angle: "45°",
    coverage: 31,
    dxFactor: -0.45,
    dyFactor: 0.7,
  },
];

const PAPER_FINISHES: ReadonlyArray<PaperFinishMeta> = [
  {
    id: "couche-mate",
    name: "Couche Mate 170g",
    weight: "170 g/m²",
    bgHex: "#FAFBFD",
    inkMultiply: "1.0",
    dotGain: "14% ± 2%",
    density: "C 1.40 · M 1.45 · Y 1.05 · K 1.75",
    absorption: "Baja (estucado)",
    bestFor: "Catálogos, brochures y papelería B2B",
    textureOpacity: 0.04,
  },
  {
    id: "folkote",
    name: "Folkote 14",
    weight: "300 g/m²",
    bgHex: "#F4F2EC",
    inkMultiply: "0.96",
    dotGain: "16% ± 2%",
    density: "C 1.38 · M 1.40 · Y 1.02 · K 1.70",
    absorption: "Controlada",
    bestFor: "Estuches plegadizos y empaques retail",
    textureOpacity: 0.07,
  },
  {
    id: "kraft",
    name: "Kraft Natural",
    weight: "250 g/m²",
    bgHex: "#DEC7A4",
    inkMultiply: "0.9",
    dotGain: "22% ± 3%",
    density: "Compensación +8% K / Pantone",
    absorption: "Alta (fibra cruda)",
    bestFor: "Bolsas corporativas y packaging eco",
    textureOpacity: 0.16,
  },
  {
    id: "bond",
    name: "Bond 90g",
    weight: "90 g/m²",
    bgHex: "#F2F4F8",
    inkMultiply: "0.94",
    dotGain: "20% ± 3%",
    density: "C 1.05 · M 1.08 · Y 0.88 · K 1.35",
    absorption: "Media-alta",
    bestFor: "Volantes, formatos internos y manuales",
    textureOpacity: 0.09,
  },
];

const PREPRESS_CHECKS: ReadonlyArray<{ id: string; label: string; spec: string }> = [
  { id: "curvas", label: "Fuentes convertidas a curvas", spec: "PDF/X-4" },
  { id: "sangrado", label: "Sangrado 3 mm + marcas de corte", spec: "Trim ±0.5 mm" },
  { id: "dpi", label: "Imágenes a 300 dpi en espacio CMYK", spec: "ISO Coated v2" },
  { id: "spot", label: "Troquel o Pantone en tinta plana", spec: "Sobreimpresión" },
];

const PRODUCTION_LINES: ReadonlyArray<ProductionLine> = [
  {
    id: "offset",
    code: "L-01",
    shortName: "Offset industrial",
    title: "Impresión offset industrial",
    headerBg: CMYK.C,
    headerText: CMYK.K,
    accentHex: CMYK.C,
    description:
      "Prensa plana de alto volumen para catálogos, memorias anuales, revistas y papelería corporativa con calibración ISO y estabilidad de lote.",
    minRunLabel: "Desde 1,000 und.",
    recommendedMin: 1000,
    leadTimeLabel: "4–6 días hábiles",
    unitLabel: "und.",
    unitSingular: "und.",
    substrates: "Couche 150–300 g · Bond 90–120 g",
    defaultStock: "couche-170",
    baseSetup: 320,
    unitCostHigh: 0.42,
    unitCostLow: 0.14,
    baseDaysMin: 4,
    baseDaysMax: 6,
    icon: Printer,
  },
  {
    id: "empaques",
    code: "L-02",
    shortName: "Empaques",
    title: "Ingeniería de empaques",
    headerBg: CMYK.M,
    headerText: "#FFFFFF",
    accentHex: CMYK.M,
    badge: "ESPECIALIDAD B2B",
    description:
      "Diseño estructural, cajas plegadizas, estuches y troqueles a medida para alimentos, retail, cosmética e industria, listos para ensamblar.",
    minRunLabel: "Desde 500 und.",
    recommendedMin: 500,
    leadTimeLabel: "7–10 días hábiles",
    unitLabel: "und.",
    unitSingular: "und.",
    substrates: "Folkote 14–16 · Dúplex · Kraft",
    defaultStock: "folkote-14",
    baseSetup: 780,
    unitCostHigh: 1.65,
    unitCostLow: 0.58,
    baseDaysMin: 7,
    baseDaysMax: 10,
    icon: Package,
  },
  {
    id: "etiquetas",
    code: "L-03",
    shortName: "Etiquetas en rollo",
    title: "Etiquetas en rollo",
    headerBg: CMYK.Y,
    headerText: CMYK.K,
    accentHex: CMYK.Y,
    description:
      "Producción flexo y digital en bobina lista para etiquetado manual o automático, con adhesivos resistentes a roce, frío y humedad.",
    minRunLabel: "Desde 1,000 und.",
    recommendedMin: 1000,
    leadTimeLabel: "4–6 días hábiles",
    unitLabel: "und.",
    unitSingular: "und.",
    substrates: "BOPP blanco/transparente · Adhesivo",
    defaultStock: "bopp-adhesivo",
    baseSetup: 260,
    unitCostHigh: 0.28,
    unitCostLow: 0.08,
    baseDaysMin: 4,
    baseDaysMax: 6,
    icon: Tag,
  },
  {
    id: "rotulacion",
    code: "L-04",
    shortName: "Rotulación y exteriores",
    title: "Rotulación y exteriores",
    headerBg: CMYK.K,
    headerText: "#FFFFFF",
    accentHex: CMYK.K,
    description:
      "Corte láser, gran formato, señalética industrial, vinilos poliméricos y piezas para puntos de venta, ferias y flotas comerciales.",
    minRunLabel: "Desde 100 pzs",
    recommendedMin: 100,
    leadTimeLabel: "5–7 días hábiles",
    unitLabel: "pzs",
    unitSingular: "pieza",
    substrates: "Vinilo UV · Lona frontlit · Acrílico",
    defaultStock: "couche-300",
    baseSetup: 460,
    unitCostHigh: 4.9,
    unitCostLow: 1.95,
    baseDaysMin: 5,
    baseDaysMax: 7,
    icon: Layers,
  },
  {
    id: "merchandising",
    code: "L-05",
    shortName: "Merchandising B2B",
    title: "Merchandising B2B",
    headerBg: CMYK.C,
    headerText: CMYK.K,
    accentHex: CMYK.C,
    description:
      "Bolsas impresas, carpetas, libretas, kits de bienvenida y material promocional alineado a la paleta corporativa de tu empresa.",
    minRunLabel: "Desde 250 und.",
    recommendedMin: 250,
    leadTimeLabel: "6–9 días hábiles",
    unitLabel: "und.",
    unitSingular: "und.",
    substrates: "Kraft 250 g · Cartulina · Rígidos",
    defaultStock: "kraft-natural",
    baseSetup: 410,
    unitCostHigh: 3.4,
    unitCostLow: 1.35,
    baseDaysMin: 6,
    baseDaysMax: 9,
    icon: Sparkles,
  },
  {
    id: "digital",
    code: "L-06",
    shortName: "Digital exprés",
    title: "Producción digital exprés",
    headerBg: CMYK.M,
    headerText: "#FFFFFF",
    accentHex: CMYK.M,
    description:
      "Tirajes cortos, reposiciones urgentes, credenciales y pruebas de color calibradas antes de aprobar la corrida principal en offset.",
    minRunLabel: "Desde 100 und.",
    recommendedMin: 100,
    leadTimeLabel: "1–2 días hábiles",
    unitLabel: "und.",
    unitSingular: "und.",
    substrates: "Couche 170–300 g · Bond 90 g",
    defaultStock: "couche-170",
    baseSetup: 110,
    unitCostHigh: 0.72,
    unitCostLow: 0.36,
    baseDaysMin: 1,
    baseDaysMax: 2,
    icon: Zap,
  },
];

const STOCK_OPTIONS: ReadonlyArray<StockOption> = [
  { id: "couche-170", label: "Couche Mate 170g", detail: "Estucado satinado", multiplier: 1.0 },
  { id: "couche-300", label: "Couche 300g", detail: "Alta rigidez", multiplier: 1.18 },
  { id: "folkote-14", label: "Folkote 14", detail: "Cartulina empaque", multiplier: 1.26 },
  { id: "kraft-natural", label: "Kraft Natural", detail: "Fibra ecológica", multiplier: 1.12 },
  { id: "bond-90", label: "Bond 90g", detail: "No estucado", multiplier: 0.92 },
  { id: "bopp-adhesivo", label: "BOPP Adhesivo", detail: "Bobina / humedad", multiplier: 1.2 },
];

const FINISHING_OPTIONS: ReadonlyArray<FinishingOption> = [
  {
    id: "ninguno",
    label: "Ninguno",
    summary: "Corte recto y empaque",
    multiplier: 1.0,
    setupFee: 0,
    extraDays: 0,
  },
  {
    id: "plastificado-mate",
    label: "Plastificado mate",
    summary: "Película protectora antirreflejo",
    multiplier: 1.12,
    setupFee: 90,
    extraDays: 1,
  },
  {
    id: "barniz-uv",
    label: "Barniz UV sectorizado",
    summary: "Reserva brillante selectiva",
    multiplier: 1.18,
    setupFee: 160,
    extraDays: 2,
  },
  {
    id: "troquelado",
    label: "Troquelado a medida",
    summary: "Matriz física + hendido",
    multiplier: 1.22,
    setupFee: 280,
    extraDays: 2,
  },
  {
    id: "hot-stamping",
    label: "Hot stamping",
    summary: "Foil metálico por calor",
    multiplier: 1.28,
    setupFee: 320,
    extraDays: 3,
  },
];

const QUANTITY_PRESETS: ReadonlyArray<number> = [250, 1000, 5000, 10000, 25000];

const FLOW_STAGES: ReadonlyArray<{
  step: string;
  tag: string;
  title: string;
  detail: string;
  accent: string;
  textOnAccent: string;
  icon: typeof FileCheck2;
}> = [
  {
    step: "01",
    tag: "PREPRENSA",
    title: "Recepción de arte PDF",
    detail:
      "Revisamos sangrados, curvas, resolución a 300 dpi y líneas de troquel. Emitimos PDF proof para aprobación formal.",
    accent: CMYK.C,
    textOnAccent: CMYK.K,
    icon: FileCheck2,
  },
  {
    step: "02",
    tag: "COLORIMETRÍA",
    title: "Calibración Pantone / ISO",
    detail:
      "Igualamos perfiles CMYK y tintas directas Pantone según la absorción del papel elegido antes de quemar placas.",
    accent: CMYK.M,
    textOnAccent: "#FFFFFF",
    icon: ShieldCheck,
  },
  {
    step: "03",
    tag: "PLANTA BREÑA",
    title: "Prensa & acabados",
    detail:
      "Impresión offset, flexo, digital o corte láser con plastificado, UV sectorizado y troquelado bajo control interno.",
    accent: CMYK.Y,
    textOnAccent: CMYK.K,
    icon: Printer,
  },
  {
    step: "04",
    tag: "LOGÍSTICA",
    title: "Despacho con flota propia",
    detail:
      "Conteo verificado por lote, embalaje protegido y entrega puntual en Lima Metropolitana o envíos a provincias.",
    accent: CMYK.K,
    textOnAccent: "#FFFFFF",
    icon: Truck,
  },
];

const FAQ_ITEMS: ReadonlyArray<FaqItem> = [
  {
    id: "formatos",
    code: "FAQ-01",
    q: "¿Qué formato de archivo debo enviar para iniciar preprensa?",
    a: "Recomendamos PDF/X-1a o PDF/X-4 en modo CMYK, con sangrado de 3 mm por lado, fuentes convertidas a curvas e imágenes en 300 dpi. Si manejas barniz UV, troquel o Pantone, sepáralos como tintas planas en una capa aparte.",
  },
  {
    id: "color",
    code: "FAQ-02",
    q: "¿Cómo aseguran que el color impreso coincida con mi marca?",
    a: "Trabajamos con calibración Pantone / ISO CMYK y enviamos un PDF proof obligatorio antes de entrar a prensa. Para tirajes críticos o nuevos empaques, puedes solicitar prueba de color impresa sobre el sustrato real.",
  },
  {
    id: "tirajes",
    code: "FAQ-03",
    q: "¿Cuál es la diferencia entre elegir offset o digital exprés?",
    a: "El offset industrial amortiza placas y reduce drásticamente el costo unitario a partir de 1,000 unidades. Digital exprés es ideal para tirajes de 100 a 500 unidades o entregas urgentes en 1–2 días hábiles.",
  },
  {
    id: "facturacion",
    code: "FAQ-04",
    q: "¿Emiten factura y atienden órdenes de compra corporativas?",
    a: "Sí. Operamos formalmente bajo Jagasher E.I.R.L. (RUC 20550009057), emitimos factura electrónica y coordinamos atención comercial, aprobación de artes y recepción de órdenes de compra desde nuestra oficina en Lince.",
  },
  {
    id: "visitas-envios",
    code: "FAQ-05",
    q: "¿Puedo visitar la planta en Breña o solicitar envíos a provincias?",
    a: "Coordinamos visitas técnicas a nuestra planta industrial en Breña previa cita para validar muestras y arranques en prensa. Despachamos con flota propia en Lima Metropolitana y embalamos lotes para envío seguro a provincias.",
  },
];

function roundToTen(val: number): number {
  return Math.round(val / 10) * 10;
}

function formatSoles(val: number): string {
  return `S/ ${Math.round(val).toLocaleString("en-US")}`;
}

function formatSolesUnit(val: number): string {
  return `S/ ${val.toFixed(2)}`;
}

function computeQuote(
  line: ProductionLine,
  qty: number,
  stock: StockOption,
  finishing: FinishingOption,
  proof: ProofId,
  zone: ZoneId
) {
  const safeQty = Math.min(25000, Math.max(100, qty));
  const t = Math.log10(safeQty / 100) / Math.log10(25000 / 100);
  const clampedT = Math.max(0, Math.min(1, t));
  const unitBase =
    line.unitCostHigh + (line.unitCostLow - line.unitCostHigh) * Math.pow(clampedT, 0.72);

  const proofFee = proof === "impresa" ? 140 : 0;
  const deliveryFee = zone === "provincias" ? 180 : 0;

  const midTotal =
    (line.baseSetup + finishing.setupFee) +
    safeQty * unitBase * stock.multiplier * finishing.multiplier +
    proofFee +
    deliveryFee;

  const minTotal = roundToTen(midTotal * 0.9);
  const maxTotal = roundToTen(midTotal * 1.14);

  const volumeDays = safeQty >= 15000 ? 3 : safeQty >= 6000 ? 2 : safeQty >= 2000 ? 1 : 0;
  const proofDays = proof === "impresa" ? 1 : 0;
  const zoneDaysMin = zone === "provincias" ? 1 : 0;
  const zoneDaysMax = zone === "provincias" ? 3 : 0;

  const daysMin = line.baseDaysMin + finishing.extraDays + volumeDays + proofDays + zoneDaysMin;
  const daysMax = line.baseDaysMax + finishing.extraDays + volumeDays + proofDays + zoneDaysMax;

  const qtyCode = String(safeQty).padStart(5, "0");
  const reqCode = `IP-2055-${line.code.replace("-", "")}-${qtyCode}`;

  return {
    minTotal,
    maxTotal,
    minUnit: minTotal / safeQty,
    maxUnit: maxTotal / safeQty,
    daysLabel: daysMin === daysMax ? `${daysMin} día hábil` : `${daysMin}–${daysMax} días hábiles`,
    reqCode,
  };
}

/** Crisp geometric brand registration mark (`IP` crosshair) */
function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="0.5" y="0.5" width="39" height="39" fill="#0B1220" stroke="#F4F5F7" strokeOpacity="0.28" />
      <rect x="0.5" y="0.5" width="9.5" height="3" fill={CMYK.C} />
      <rect x="10" y="0.5" width="10" height="3" fill={CMYK.M} />
      <rect x="20" y="0.5" width="10" height="3" fill={CMYK.Y} />
      <rect x="30" y="0.5" width="9.5" height="3" fill="#FFFFFF" />
      <circle cx="20" cy="21" r="11.5" stroke="#F4F5F7" strokeWidth="1.25" strokeOpacity="0.45" />
      <line x1="20" y1="6" x2="20" y2="11" stroke={CMYK.C} strokeWidth="1.5" />
      <line x1="20" y1="31" x2="20" y2="36" stroke={CMYK.Y} strokeWidth="1.5" />
      <line x1="5" y1="21" x2="10" y2="21" stroke={CMYK.M} strokeWidth="1.5" />
      <line x1="30" y1="21" x2="35" y2="21" stroke="#F4F5F7" strokeWidth="1.5" />
      <text
        x="20"
        y="25.5"
        textAnchor="middle"
        fill="#F4F5F7"
        fontSize="13"
        fontWeight="900"
        fontFamily="var(--font-archivo), sans-serif"
        letterSpacing="-0.04em"
      >
        IP
      </text>
    </svg>
  );
}

/** 60fps HTML5 canvas rendering crisp CMYK crosshairs, halftone dot sweep, and crop marks */
function PressCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawCrosshair = (x: number, y: number, r: number, color: string, alpha: number) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - r * 1.65, y);
      ctx.lineTo(x + r * 1.65, y);
      ctx.moveTo(x, y - r * 1.65);
      ctx.lineTo(x, y + r * 1.65);
      ctx.stroke();
      ctx.restore();
    };

    const drawFrame = (timeMs: number) => {
      const t = timeMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Subtle precision press grid
      const gridSize = 48;
      ctx.strokeStyle = "rgba(244, 245, 247, 0.045)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += gridSize) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += gridSize) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Halftone dot matrix sweep along a diagonal print-roller band
      const spacing = width < 640 ? 28 : 34;
      const bandPos = ((t * 0.14) % 1.6) - 0.3;
      const palette = [CMYK.C, CMYK.M, CMYK.Y, "#94A3B8"];
      for (let row = 0; row * spacing < height + spacing; row++) {
        for (let col = 0; col * spacing < width + spacing; col++) {
          const x = col * spacing;
          const y = row * spacing;
          const norm = (x / Math.max(1, width)) * 0.72 + (y / Math.max(1, height)) * 0.28;
          const dist = Math.abs(norm - bandPos);
          if (dist < 0.26) {
            const strength = 1 - dist / 0.26;
            const radius = 0.8 + strength * 2.1;
            const colorIdx = (col + row) % 4;
            ctx.fillStyle = palette[colorIdx];
            ctx.globalAlpha = colorIdx === 3 ? 0.18 * strength : 0.28 * strength;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;

      // Subtle sliding registration guide hairlines
      const guideX = ((Math.sin(t * 0.35) + 1) * 0.5) * (width * 0.72) + width * 0.14;
      const guideY = ((Math.cos(t * 0.28) + 1) * 0.5) * (height * 0.62) + height * 0.19;

      ctx.strokeStyle = "rgba(0, 168, 232, 0.22)";
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(guideX, 0);
      ctx.lineTo(guideX, height);
      ctx.stroke();

      ctx.strokeStyle = "rgba(230, 0, 126, 0.18)";
      ctx.beginPath();
      ctx.moveTo(0, guideY);
      ctx.lineTo(width, guideY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Sliding crisp registration crosshairs
      drawCrosshair(guideX, guideY, 12, "#FFD500", 0.48);
      drawCrosshair(
        width * 0.16 + Math.cos(t * 0.42) * 18,
        height * 0.22 + Math.sin(t * 0.36) * 14,
        10,
        CMYK.C,
        0.38
      );
      drawCrosshair(
        width * 0.86 + Math.sin(t * 0.33) * 16,
        height * 0.74 + Math.cos(t * 0.4) * 12,
        11,
        CMYK.M,
        0.36
      );

      // Edge crop/fold ticks (top & bottom sheet marks)
      ctx.strokeStyle = "rgba(244, 245, 247, 0.24)";
      ctx.lineWidth = 1;
      const tickStep = 96;
      for (let x = tickStep; x < width; x += tickStep) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, 10);
        ctx.moveTo(x + 0.5, height - 10);
        ctx.lineTo(x + 0.5, height);
        ctx.stroke();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    resize();
    drawFrame(prefersReduced ? 2400 : 0);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
            if (prefersReduced) drawFrame(2400);
          })
        : null;

    if (observer && canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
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

/** Top segmented 4-color CMYK registration strip */
function CmykStrip({ heightClass = "h-1" }: { heightClass?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`grid w-full grid-cols-4 ${heightClass}`}
    >
      <span style={{ backgroundColor: CMYK.C }} />
      <span style={{ backgroundColor: CMYK.M }} />
      <span style={{ backgroundColor: CMYK.Y }} />
      <span className="border-b border-white/10" style={{ backgroundColor: "#243247" }} />
    </div>
  );
}

export function ImprentaPeruanaProposal() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Section 3: Interactive CMYK / Pantone Explorer
  const [activePlates, setActivePlates] = useState<Record<PlateKey, boolean>>({
    C: true,
    M: true,
    Y: true,
    K: true,
  });
  const [paperId, setPaperId] = useState<PaperId>("couche-mate");
  // 0 = max misalignment (±2.4 mm), 100 = ISO exact registration (±0.00 mm)
  const [registration, setRegistration] = useState<number>(100);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    curvas: true,
    sangrado: true,
    dpi: true,
    spot: false,
  });

  // Section 5: B2B Quote Configurator
  const [serviceId, setServiceId] = useState<ServiceId>("empaques");
  const [quantity, setQuantity] = useState<number>(1000);
  const [stockId, setStockId] = useState<StockId>("folkote-14");
  const [finishingId, setFinishingId] = useState<FinishingId>("troquelado");
  const [proofId, setProofId] = useState<ProofId>("pdf");
  const [zoneId, setZoneId] = useState<ZoneId>("lima");
  const [clientRuc, setClientRuc] = useState<string>("");
  const [clientNote, setClientNote] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const copyTimeoutRef = useRef<number | null>(null);

  // Section 7: FAQ Accordion
  const [openFaqId, setOpenFaqId] = useState<string>("formatos");

  // Scroll-linked motion refs
  const linesSectionRef = useRef<HTMLElement | null>(null);
  const flowSectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: linesProgress } = useScroll({
    target: linesSectionRef,
    offset: ["start end", "end start"],
  });
  const rulerShiftX = useTransform(linesProgress, [0, 1], [-24, 24]);

  const { scrollYProgress: flowProgress } = useScroll({
    target: flowSectionRef,
    offset: ["start 0.78", "end 0.6"],
  });
  const smoothFlowProgress = useSpring(flowProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const selectedPaper =
    PAPER_FINISHES.find((p) => p.id === paperId) ?? PAPER_FINISHES[0];

  const offsetRatio = (100 - registration) / 100;
  const maxPxShift = 10 * offsetRatio;
  const mmError = (2.4 * offsetRatio).toFixed(2);
  const isIsoAligned = registration >= 96;
  const activePlateCount = PLATES.filter((p) => activePlates[p.key]).length;
  const totalTac = PLATES.reduce(
    (sum, plate) => sum + (activePlates[plate.key] ? plate.coverage : 0),
    0
  );
  const checkedCount = PREPRESS_CHECKS.filter((c) => checkedItems[c.id]).length;

  const selectedLine =
    PRODUCTION_LINES.find((l) => l.id === serviceId) ?? PRODUCTION_LINES[1];
  const selectedStock =
    STOCK_OPTIONS.find((s) => s.id === stockId) ?? STOCK_OPTIONS[0];
  const selectedFinishing =
    FINISHING_OPTIONS.find((f) => f.id === finishingId) ?? FINISHING_OPTIONS[0];

  const quote = useMemo(
    () =>
      computeQuote(
        selectedLine,
        quantity,
        selectedStock,
        selectedFinishing,
        proofId,
        zoneId
      ),
    [selectedLine, quantity, selectedStock, selectedFinishing, proofId, zoneId]
  );

  const requisitionText = useMemo(() => {
    const cleanRuc = clientRuc.trim();
    const cleanNote = clientNote.trim();
    return [
      `REQUERIMIENTO B2B — ${CONTACT.brand.toUpperCase()} (${CONTACT.legalName})`,
      `RUC Proveedor: ${CONTACT.ruc}`,
      `Ref. cotización: ${quote.reqCode}`,
      `----------------------------------------------`,
      ...(cleanRuc ? [`RUC / Razón social cliente: ${cleanRuc}`] : []),
      `Línea: ${selectedLine.code} · ${selectedLine.title}`,
      `Tiraje: ${quantity.toLocaleString("en-US")} ${selectedLine.unitLabel}`,
      `Sustrato: ${selectedStock.label} (${selectedStock.detail})`,
      `Acabado: ${selectedFinishing.label}`,
      `Prueba de color: ${proofId === "pdf" ? "PDF digital" : "Prueba de color impresa"}`,
      `Zona de entrega: ${zoneId === "lima" ? "Lima Metropolitana (flota propia)" : "Provincias (embalaje y despacho)"}`,
      `Plazo estimado: ${quote.daysLabel}`,
      `Rango estimado (sin IGV): ${formatSoles(quote.minTotal)} – ${formatSoles(quote.maxTotal)}`,
      `Costo unitario ref.: ${formatSolesUnit(quote.minUnit)} – ${formatSolesUnit(quote.maxUnit)} / ${selectedLine.unitSingular}`,
      ...(cleanNote ? [`Formato / notas: ${cleanNote}`] : []),
      `----------------------------------------------`,
      `Atención: ${CONTACT.email} | ${CONTACT.phone}`,
      `${CONTACT.plantNote}`,
      `${CONTACT.adminOffice}`,
    ].join("\n");
  }, [
    clientNote,
    clientRuc,
    proofId,
    quantity,
    quote,
    selectedFinishing.label,
    selectedLine,
    selectedStock,
    zoneId,
  ]);

  const mailtoHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
    `Cotización B2B ${quote.reqCode} — ${selectedLine.shortName} (${quantity.toLocaleString("en-US")} ${selectedLine.unitLabel})`
  )}&body=${encodeURIComponent(requisitionText)}`;

  const whatsappHref = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
    requisitionText
  )}`;

  function togglePlate(key: PlateKey) {
    setActivePlates((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.C && !next.M && !next.Y && !next.K) return prev;
      return next;
    });
  }

  function handleSelectLine(id: ServiceId, scrollToQuote: boolean) {
    const nextLine = PRODUCTION_LINES.find((l) => l.id === id);
    setServiceId(id);
    if (nextLine) {
      setStockId(nextLine.defaultStock);
      if (quantity < nextLine.recommendedMin) {
        setQuantity(nextLine.recommendedMin);
      }
    }
    setMobileMenuOpen(false);
    if (scrollToQuote) {
      const el = document.getElementById("cotizador");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleCopy() {
    const mark = () => {
      setCopied(true);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => setCopied(false), 2400);
    };

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(requisitionText)
        .then(mark)
        .catch(() => fallbackCopy(requisitionText, mark));
      return;
    }
    fallbackCopy(requisitionText, mark);
  }

  function fallbackCopy(text: string, onDone: () => void) {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    try {
      document.execCommand("copy");
      onDone();
    } finally {
      document.body.removeChild(el);
    }
  }

  const showSmallRunWarning = quantity < selectedLine.recommendedMin;
  const showOffsetTip = selectedLine.id === "digital" && quantity >= 2500;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full overflow-x-clip bg-[#F4F5F7] font-dm-sans text-[#0B1220] selection:bg-[#FFD500] selection:text-[#0B1220]">
        {/* 1. Industrial CMYK Registration Sticky Navbar */}
        <header className="sticky top-0 z-40 border-b border-white/15 bg-[#0B1220]/96 backdrop-blur-sm">
          <CmykStrip heightClass="h-[3px]" />
          <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <a
              href="#inicio"
              className="flex min-w-0 items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD500]"
            >
              <BrandMark size={36} />
              <div className="min-w-0 leading-none">
                <span className="block truncate font-space text-[14px] font-bold tracking-[0.06em] uppercase text-[#F4F5F7] sm:text-[15px]">
                  IMPRENTA PERUANA
                </span>
                <span className="mt-1 hidden font-mono text-[10px] tracking-[0.14em] uppercase text-[#9FB0C7] sm:block">
                  JAGASHER · RUC {CONTACT.ruc}
                </span>
              </div>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-6 md:flex lg:gap-8"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="group flex shrink-0 items-center gap-1.5 whitespace-nowrap font-space text-[13px] font-medium tracking-[0.01em] text-[#D7E0EC] transition-colors hover:text-[#FFFFFF]"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 transition-transform group-hover:scale-125"
                    style={{ backgroundColor: item.plate }}
                  />
                  <span>{item.label}</span>
                </a>
              ))}
              <a
                href="#cotizador"
                className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap border-2 border-[#FFD500] bg-[#FFD500] px-4 font-space text-[13px] font-bold tracking-[0.02em] text-[#0B1220] shadow-[3px_3px_0px_#00A8E8] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#00A8E8]"
              >
                <span>Cotizar tiraje</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="imprenta-mobile-menu"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-white/25 bg-[#121D33] text-[#F4F5F7] transition-colors hover:border-[#FFD500] hover:text-[#FFD500] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="imprenta-mobile-menu"
                aria-label="Menú móvil"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: EASE_PRESS }}
                className="overflow-hidden border-t border-white/15 bg-[#0B1220] md:hidden"
              >
                <div className="flex flex-col divide-y divide-white/10 px-4 py-3">
                  {NAV_LINKS.map((item, idx) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[46px] items-center justify-between font-space text-[14px] font-semibold text-[#F4F5F7]"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5"
                          style={{ backgroundColor: item.plate }}
                        />
                        {item.label}
                      </span>
                      <span className="font-mono text-[11px] text-[#9FB0C7]">
                        0{idx + 1}
                      </span>
                    </a>
                  ))}
                  <div className="pt-4 pb-2">
                    <a
                      href="#cotizador"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#FFD500] px-4 font-space text-[14px] font-bold text-[#0B1220] shadow-[3px_3px_0px_#00A8E8]"
                    >
                      <span>Cotizar tiraje</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                    <p className="mt-3 font-mono text-[11px] text-[#9FB0C7]">
                      {CONTACT.phone} · {CONTACT.email}
                    </p>
                  </div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        {/* 2. Kinetic Press-Sheet Video Hero */}
        <section
          id="inicio"
          className="relative overflow-hidden bg-[#0B1220] text-[#F4F5F7]"
        >
          <PressCanvas />

          <div className="relative z-10 mx-auto max-w-[1400px] px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8 lg:pb-20 lg:pt-16">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Hero Copy */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, ease: EASE_PRESS }}
                className="min-w-0 lg:col-span-6"
              >
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 border border-white/25 bg-[#121D33] px-3 py-1 font-mono text-[11px] font-medium tracking-[0.1em] uppercase text-[#F4F5F7]">
                    <span className="h-2 w-2 bg-[#00A8E8]" />
                    <span>RUC {CONTACT.ruc}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 border border-[#FFD500]/50 bg-[#FFD500]/15 px-3 py-1 font-mono text-[11px] font-medium tracking-[0.08em] uppercase text-[#FFD500]">
                    ISO 12647 · CMYK
                  </span>
                </div>

                <h1 className="font-archivo text-[clamp(2.15rem,4.7vw,4.15rem)] leading-[0.98] tracking-[-0.02em] text-[#FFFFFF]">
                  Impresión offset, empaques y tirajes B2B con{" "}
                  <span className="relative mt-1 inline-block max-w-full bg-[#00A8E8] px-2 pb-1 text-[#0B1220] shadow-[4px_4px_0px_#E6007E]">
                    calibración exacta.
                  </span>
                </h1>

                <p className="mt-6 max-w-[54ch] text-[15.5px] leading-[1.65] text-[#C8D3E3] sm:text-[16.5px]">
                  En <strong className="font-semibold text-white">{CONTACT.brand}</strong>{" "}
                  ({CONTACT.legalName}) combinamos control de color{" "}
                  <strong className="font-semibold text-white">Pantone/ISO</strong>, revisión{" "}
                  <strong className="font-semibold text-white">PDF proof</strong> previa a prensa y{" "}
                  <strong className="font-semibold text-white">flota propia</strong> para Lima y
                  provincias.
                </p>

                <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
                  <a
                    href="#cotizador"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2.5 border-2 border-[#FFD500] bg-[#FFD500] px-6 font-space text-[14.5px] font-bold text-[#0B1220] shadow-[4px_4px_0px_#00A8E8] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_#00A8E8]"
                  >
                    <span>Configurar cotización</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#calibrador"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2.5 border-2 border-[#F4F5F7]/70 bg-[#0B1220]/85 px-6 font-space text-[14.5px] font-semibold text-[#F4F5F7] transition-colors hover:border-[#E6007E] hover:bg-[#E6007E] hover:text-white"
                  >
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-[#00A8E8]" />
                      <span className="h-2 w-2 rounded-full bg-[#E6007E]" />
                      <span className="h-2 w-2 rounded-full bg-[#FFD500]" />
                    </span>
                    <span>Probar calibrador CMYK</span>
                  </a>
                </div>

                {/* Spec strip */}
                <div className="mt-9 grid grid-cols-3 gap-px border border-white/20 bg-white/20">
                  <div className="bg-[#0F192B] p-3.5 sm:p-4">
                    <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#00A8E8]">
                      Color
                    </p>
                    <p className="mt-1 font-space text-[14px] font-bold text-white sm:text-[16px]">
                      Pantone / ISO
                    </p>
                  </div>
                  <div className="bg-[#0F192B] p-3.5 sm:p-4">
                    <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#E6007E]">
                      Preprensa
                    </p>
                    <p className="mt-1 font-space text-[14px] font-bold text-white sm:text-[16px]">
                      PDF Proof
                    </p>
                  </div>
                  <div className="bg-[#0F192B] p-3.5 sm:p-4">
                    <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#FFD500]">
                      Despacho
                    </p>
                    <p className="mt-1 font-space text-[14px] font-bold text-white sm:text-[16px]">
                      Flota propia
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Right Widescreen Video Press-Sheet Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.97, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08, ease: EASE_PRESS }}
                className="relative min-w-0 lg:col-span-6"
              >
                <div className="relative p-3 sm:p-4">
                  {/* Animated Corner Crop Marks */}
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: [0, -2, 0], y: [0, -2, 0] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                    className="pointer-events-none absolute top-0 left-0 h-7 w-7 border-t-[3px] border-l-[3px] border-[#00A8E8]"
                  />
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: [0, 2, 0], y: [0, -2, 0] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                    className="pointer-events-none absolute top-0 right-0 h-7 w-7 border-t-[3px] border-r-[3px] border-[#E6007E]"
                  />
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: [0, -2, 0], y: [0, 2, 0] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
                    className="pointer-events-none absolute bottom-0 left-0 h-7 w-7 border-b-[3px] border-l-[3px] border-[#FFD500]"
                  />
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: [0, 2, 0], y: [0, 2, 0] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
                    className="pointer-events-none absolute bottom-0 right-0 h-7 w-7 border-b-[3px] border-r-[3px] border-[#F4F5F7]"
                  />

                  <div className="border-2 border-[#F4F5F7] bg-[#F4F5F7] p-2.5 text-[#0B1220] shadow-[8px_8px_0px_#00A8E8] sm:p-3">
                    {/* Sheet Top Registration Bar */}
                    <div className="mb-2 flex items-center justify-between gap-3 px-0.5 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[#0B1220]">
                      <span className="truncate">PRENSA OFFSET · BREÑA</span>
                      <span className="flex shrink-0 items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#E6007E]" />
                        <span>EN MARCHA</span>
                      </span>
                    </div>

                    {/* Video Viewport */}
                    <div className="relative aspect-video w-full overflow-hidden border border-[#0B1220] bg-[#0B1220]">
                      <video
                        src={CONTACT.heroVideo}
                        poster={CONTACT.heroPhoto}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        aria-label="Producción industrial offset y empaques en Imprenta Peruana"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {/* Color Calibration Strip on Press Sheet Margin */}
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-0.5">
                      <div className="flex items-center gap-1" aria-hidden="true">
                        {[
                          CMYK.C,
                          "#67CCF5",
                          CMYK.M,
                          "#F275B8",
                          CMYK.Y,
                          "#FFE873",
                          CMYK.K,
                          "#475569",
                        ].map((swatch, idx) => (
                          <span
                            key={idx}
                            className="h-3.5 w-3.5 border border-[#0B1220]/30 sm:h-4 sm:w-5"
                            style={{ backgroundColor: swatch }}
                          />
                        ))}
                      </div>
                      <span className="font-mono text-[10px] font-semibold tabular-nums text-[#3E4C63]">
                        ΔE ≤ 1.8 · 175 LPI · 20550009057
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Infinite Running Ticker Strip */}
          <div className="relative z-10 overflow-hidden border-y-2 border-[#0B1220] bg-[#FFD500] py-3 text-[#0B1220]">
            <motion.div
              className="flex w-max items-center"
              animate={{ x: ["0%", "-50%"] }}
              transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
            >
              {[0, 1].map((dup) => (
                <div
                  key={dup}
                  aria-hidden={dup === 1}
                  className="flex shrink-0 items-center"
                >
                  {TICKER_ITEMS.map((item, idx) => (
                    <span
                      key={`${dup}-${item}`}
                      className="flex items-center whitespace-nowrap font-archivo text-[13px] tracking-[0.06em] uppercase sm:text-[14px]"
                    >
                      <span className="px-5">{item}</span>
                      <span
                        className="h-2.5 w-2.5 rotate-45 border border-[#0B1220]"
                        style={{
                          backgroundColor:
                            idx % 3 === 0 ? CMYK.C : idx % 3 === 1 ? CMYK.M : CMYK.K,
                        }}
                      />
                    </span>
                  ))}
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* 3. Interactive CMYK / Pantone Registration Explorer */}
        <section
          id="calibrador"
          className="scroll-mt-16 border-b-2 border-[#0B1220] bg-[#F4F5F7] py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: EASE_PRESS }}
              className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end"
            >
              <div>
                <div className="mb-3 inline-flex items-center gap-2 border-2 border-[#0B1220] bg-white px-3 py-1 font-mono text-[11px] font-bold tracking-[0.12em] uppercase shadow-[3px_3px_0px_#E6007E]">
                  <span>01 / CONTROL CMYK</span>
                </div>
                <h2 className="font-archivo text-[clamp(1.8rem,3.6vw,3rem)] leading-[1.02] tracking-[-0.02em] text-[#0B1220]">
                  Explorador de registro y prueba de papel.
                </h2>
              </div>
              <p className="max-w-[44ch] text-[15px] leading-[1.6] text-[#3E4C63]">
                Enciende o apaga cada plancha, cambia el sustrato y desliza el registro entre{" "}
                <strong className="font-semibold text-[#0B1220]">desajuste</strong> y{" "}
                <strong className="font-semibold text-[#0B1220]">calibración ISO</strong>.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              {/* Left Live Proof Sheet Preview */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.48, ease: EASE_PRESS }}
                className="min-w-0 lg:col-span-7"
              >
                <div className="border-2 border-[#0B1220] bg-white shadow-[7px_7px_0px_#0B1220]">
                  {/* Sheet Status Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#0B1220] bg-[#0B1220] px-4 py-2.5 text-[#F4F5F7]">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.1em] uppercase">
                      HOJA DE PRUEBA · {selectedPaper.name.toUpperCase()}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] uppercase ${
                        isIsoAligned
                          ? "bg-[#FFD500] text-[#0B1220]"
                          : "bg-[#E6007E] text-white"
                      }`}
                    >
                      {isIsoAligned ? "CAL. ISO ±0.00 MM" : `DESAJUSTE ±${mmError} MM`}
                    </span>
                  </div>

                  {/* Dynamic Paper Substrate Surface */}
                  <div
                    className="relative overflow-hidden p-5 transition-colors duration-300 sm:p-8"
                    style={{ backgroundColor: selectedPaper.bgHex }}
                  >
                    {/* Crisp paper grain dot overlay (zero blur) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          "radial-gradient(#0B1220 0.75px, transparent 0.75px)",
                        backgroundSize: "10px 10px",
                        opacity: selectedPaper.textureOpacity,
                      }}
                    />

                    {/* Proof corner crop marks */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t-2 border-l-2 border-[#0B1220]/70"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t-2 border-r-2 border-[#0B1220]/70"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-[#0B1220]/70"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-[#0B1220]/70"
                    />

                    {/* Interactive Multi-Plate Registration Target (4 GPU-composited multiply layers) */}
                    <div
                      className="relative mx-auto aspect-[16/10] w-full max-w-[640px] overflow-hidden border border-[#0B1220]/20 bg-white/45"
                      role="img"
                      aria-label={`Vista previa de registro CMYK con ${activePlateCount} planchas activas sobre ${selectedPaper.name}`}
                    >
                      {/* Reference hairline grid */}
                      <svg
                        viewBox="0 0 640 400"
                        className="pointer-events-none absolute inset-0 h-full w-full"
                        aria-hidden="true"
                      >
                        <g stroke="#0B1220" strokeOpacity="0.1" strokeWidth="1">
                          <line x1="0" y1="200" x2="640" y2="200" />
                          <line x1="320" y1="0" x2="320" y2="400" />
                          <rect
                            x="34"
                            y="34"
                            width="572"
                            height="332"
                            fill="none"
                            strokeDasharray="6 6"
                          />
                        </g>
                      </svg>

                      {/* CYAN PLATE */}
                      <motion.svg
                        viewBox="0 0 640 400"
                        aria-hidden="true"
                        animate={{
                          opacity: activePlates.C ? Number(selectedPaper.inkMultiply) : 0,
                          x: maxPxShift * PLATES[0].dxFactor,
                          y: maxPxShift * PLATES[0].dyFactor,
                        }}
                        transition={{ type: "spring", stiffness: 260, damping: 24 }}
                        className="pointer-events-none absolute inset-0 h-full w-full mix-blend-multiply"
                      >
                        <circle cx="205" cy="195" r="108" fill={CMYK.C} fillOpacity="0.9" />
                        <rect x="64" y="62" width="110" height="34" fill={CMYK.C} />
                        <g transform="translate(540,86)" stroke={CMYK.C} strokeWidth="2.5" fill="none">
                          <circle cx="0" cy="0" r="18" />
                          <line x1="-26" y1="0" x2="26" y2="0" />
                          <line x1="0" y1="-26" x2="0" y2="26" />
                        </g>
                        <text
                          x="64"
                          y="344"
                          fill={CMYK.C}
                          fontSize="58"
                          fontWeight="900"
                          fontFamily="var(--font-archivo), sans-serif"
                          letterSpacing="-0.03em"
                        >
                          CMYK
                        </text>
                      </motion.svg>

                      {/* MAGENTA PLATE */}
                      <motion.svg
                        viewBox="0 0 640 400"
                        aria-hidden="true"
                        animate={{
                          opacity: activePlates.M ? Number(selectedPaper.inkMultiply) : 0,
                          x: maxPxShift * PLATES[1].dxFactor,
                          y: maxPxShift * PLATES[1].dyFactor,
                        }}
                        transition={{ type: "spring", stiffness: 260, damping: 24 }}
                        className="pointer-events-none absolute inset-0 h-full w-full mix-blend-multiply"
                      >
                        <circle cx="322" cy="162" r="108" fill={CMYK.M} fillOpacity="0.86" />
                        <rect x="430" y="294" width="146" height="44" fill={CMYK.M} />
                        <g transform="translate(540,86)" stroke={CMYK.M} strokeWidth="2" fill="none">
                          <circle cx="0" cy="0" r="18" />
                          <line x1="-26" y1="0" x2="26" y2="0" />
                          <line x1="0" y1="-26" x2="0" y2="26" />
                        </g>
                        <text
                          x="64"
                          y="344"
                          fill={CMYK.M}
                          fontSize="58"
                          fontWeight="900"
                          fontFamily="var(--font-archivo), sans-serif"
                          letterSpacing="-0.03em"
                        >
                          CMYK
                        </text>
                      </motion.svg>

                      {/* YELLOW PLATE */}
                      <motion.svg
                        viewBox="0 0 640 400"
                        aria-hidden="true"
                        animate={{
                          opacity: activePlates.Y ? Number(selectedPaper.inkMultiply) : 0,
                          x: maxPxShift * PLATES[2].dxFactor,
                          y: maxPxShift * PLATES[2].dyFactor,
                        }}
                        transition={{ type: "spring", stiffness: 260, damping: 24 }}
                        className="pointer-events-none absolute inset-0 h-full w-full mix-blend-multiply"
                      >
                        <circle cx="268" cy="245" r="102" fill={CMYK.Y} fillOpacity="0.94" />
                        <polygon points="462,140 572,140 517,246" fill={CMYK.Y} />
                        <g transform="translate(540,86)" stroke={CMYK.Y} strokeWidth="2" fill="none">
                          <circle cx="0" cy="0" r="18" />
                          <line x1="-26" y1="0" x2="26" y2="0" />
                          <line x1="0" y1="-26" x2="0" y2="26" />
                        </g>
                      </motion.svg>

                      {/* KEY BLACK PLATE */}
                      <motion.svg
                        viewBox="0 0 640 400"
                        aria-hidden="true"
                        animate={{
                          opacity: activePlates.K ? 0.96 : 0,
                          x: maxPxShift * PLATES[3].dxFactor,
                          y: maxPxShift * PLATES[3].dyFactor,
                        }}
                        transition={{ type: "spring", stiffness: 260, damping: 24 }}
                        className="pointer-events-none absolute inset-0 h-full w-full"
                      >
                        <text
                          x="64"
                          y="344"
                          fill={CMYK.K}
                          fontSize="58"
                          fontWeight="900"
                          fontFamily="var(--font-archivo), sans-serif"
                          letterSpacing="-0.03em"
                        >
                          CMYK
                        </text>
                        <text
                          x="72"
                          y="85"
                          fill="#FFFFFF"
                          fontSize="14"
                          fontWeight="700"
                          fontFamily="var(--font-mono), monospace"
                          letterSpacing="0.08em"
                        >
                          ISO 12647
                        </text>
                        <text
                          x="442"
                          y="322"
                          fill="#FFFFFF"
                          fontSize="14"
                          fontWeight="700"
                          fontFamily="var(--font-mono), monospace"
                          letterSpacing="0.06em"
                        >
                          RUC 20550009057
                        </text>
                        <g transform="translate(540,86)" stroke={CMYK.K} strokeWidth="1.5" fill="none">
                          <circle cx="0" cy="0" r="18" />
                          <line x1="-26" y1="0" x2="26" y2="0" />
                          <line x1="0" y1="-26" x2="0" y2="26" />
                          <circle cx="0" cy="0" r="4" fill={CMYK.K} />
                        </g>
                        <text
                          x="472"
                          y="268"
                          fill={CMYK.K}
                          fontSize="12"
                          fontWeight="700"
                          fontFamily="var(--font-mono), monospace"
                        >
                          IP · BREÑA
                        </text>
                      </motion.svg>
                    </div>
                  </div>

                  {/* Telemetry Bar */}
                  <div className="grid grid-cols-2 divide-y divide-[#D0D7E2] border-t-2 border-[#0B1220] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                    <div className="p-3.5">
                      <p className="font-mono text-[10px] font-semibold uppercase text-[#3E4C63]">
                        Planchas
                      </p>
                      <p className="mt-0.5 font-space text-[16px] font-bold tabular-nums text-[#0B1220]">
                        {activePlateCount} / 4 activas
                      </p>
                    </div>
                    <div className="p-3.5">
                      <p className="font-mono text-[10px] font-semibold uppercase text-[#3E4C63]">
                        Dot gain
                      </p>
                      <p className="mt-0.5 font-space text-[16px] font-bold tabular-nums text-[#0B1220]">
                        {selectedPaper.dotGain}
                      </p>
                    </div>
                    <div className="p-3.5">
                      <p className="font-mono text-[10px] font-semibold uppercase text-[#3E4C63]">
                        Cobertura TAC
                      </p>
                      <p className="mt-0.5 font-space text-[16px] font-bold tabular-nums text-[#0B1220]">
                        {totalTac}% máx.
                      </p>
                    </div>
                    <div className="p-3.5">
                      <p className="font-mono text-[10px] font-semibold uppercase text-[#3E4C63]">
                        Desviación
                      </p>
                      <p
                        className={`mt-0.5 font-space text-[16px] font-bold tabular-nums ${
                          isIsoAligned ? "text-[#0B1220]" : "text-[#E6007E]"
                        }`}
                      >
                        ±{mmError} mm
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Right Interactive Control Deck */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.48, delay: 0.08, ease: EASE_PRESS }}
                className="flex min-w-0 flex-col gap-5 lg:col-span-5"
              >
                {/* Plate Toggles */}
                <div className="border-2 border-[#0B1220] bg-white p-5 shadow-[5px_5px_0px_#00A8E8]">
                  <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#0B1220]">
                    1. Planchas de tinta (CMYK)
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {PLATES.map((plate) => {
                      const enabled = activePlates[plate.key];
                      const isYellow = plate.key === "Y";
                      return (
                        <button
                          key={plate.key}
                          type="button"
                          onClick={() => togglePlate(plate.key)}
                          aria-pressed={enabled}
                          className={`flex min-h-[54px] flex-col items-start justify-center border-2 p-2.5 text-left transition-all ${
                            enabled
                              ? "border-[#0B1220] bg-[#0B1220] text-white"
                              : "border-[#D0D7E2] bg-[#F4F5F7] text-[#3E4C63] opacity-75 hover:border-[#0B1220]"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="flex items-center gap-2 font-space text-[13px] font-bold">
                              <span
                                className="h-3.5 w-3.5 border"
                                style={{
                                  backgroundColor: enabled ? plate.color : "transparent",
                                  borderColor: enabled
                                    ? isYellow || plate.key === "K"
                                      ? "#FFFFFF"
                                      : "rgba(255,255,255,0.4)"
                                    : "#0B1220",
                                }}
                              />
                              {plate.label}
                            </span>
                            <span className="font-mono text-[10px]">
                              {enabled ? "ON" : "OFF"}
                            </span>
                          </div>
                          <span
                            className={`mt-1 font-mono text-[10px] ${
                              enabled ? "text-[#C8D3E3]" : "text-[#3E4C63]"
                            }`}
                          >
                            Trama {plate.angle} · {plate.coverage}%
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Registration Alignment Slider */}
                <div className="border-2 border-[#0B1220] bg-white p-5 shadow-[5px_5px_0px_#E6007E]">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="cmyk-reg-slider"
                      className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#0B1220]"
                    >
                      2. Registro de prensa
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setRegistration(18)}
                        className="border border-[#0B1220] bg-[#F4F5F7] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#0B1220] transition-colors hover:bg-[#E6007E] hover:text-white"
                      >
                        Simular desajuste
                      </button>
                      <button
                        type="button"
                        onClick={() => setRegistration(100)}
                        className="inline-flex items-center gap-1 border border-[#0B1220] bg-[#FFD500] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#0B1220] transition-colors hover:bg-[#00A8E8]"
                      >
                        <RotateCcw className="h-3 w-3" />
                        ISO
                      </button>
                    </div>
                  </div>
                  <input
                    id="cmyk-reg-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={registration}
                    onChange={(e) => setRegistration(Number(e.target.value))}
                    className="h-2.5 w-full cursor-pointer appearance-none border border-[#0B1220] bg-[#F4F5F7] accent-[#00A8E8]"
                  />
                  <div className="mt-2 flex items-center justify-between font-mono text-[11px] font-semibold text-[#3E4C63]">
                    <span className="text-[#E6007E]">Desajuste</span>
                    <span className="tabular-nums text-[#0B1220]">{registration}%</span>
                    <span className="text-[#0B1220]">Calibración ISO</span>
                  </div>
                </div>

                {/* Paper Finish Selector */}
                <div className="border-2 border-[#0B1220] bg-white p-5">
                  <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#0B1220]">
                    3. Sustrato / acabado de papel
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {PAPER_FINISHES.map((paper) => {
                      const active = paper.id === paperId;
                      return (
                        <button
                          key={paper.id}
                          type="button"
                          onClick={() => setPaperId(paper.id)}
                          aria-pressed={active}
                          className={`flex min-h-[46px] items-center gap-2.5 border-2 px-3 py-2 text-left transition-colors ${
                            active
                              ? "border-[#0B1220] bg-[#FFD500] text-[#0B1220]"
                              : "border-[#D0D7E2] bg-[#F4F5F7] text-[#0B1220] hover:border-[#0B1220]"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-5 w-5 shrink-0 border border-[#0B1220]"
                            style={{ backgroundColor: paper.bgHex }}
                          />
                          <span className="min-w-0 leading-tight">
                            <span className="block truncate font-space text-[12.5px] font-bold">
                              {paper.name}
                            </span>
                            <span className="block font-mono text-[10px] opacity-80">
                              {paper.weight}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 border-t border-[#D0D7E2] pt-3 font-mono text-[11px] leading-[1.5] text-[#3E4C63]">
                    <p>
                      <strong className="text-[#0B1220]">Densidad:</strong>{" "}
                      {selectedPaper.density}
                    </p>
                    <p>
                      <strong className="text-[#0B1220]">Absorción:</strong>{" "}
                      {selectedPaper.absorption} · {selectedPaper.bestFor}
                    </p>
                  </div>
                </div>

                {/* Pre-press PDF Proof Checklist */}
                <div className="border-2 border-[#0B1220] bg-[#0B1220] p-5 text-[#F4F5F7]">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#FFD500]">
                      Checklist PDF Proof
                    </p>
                    <span className="font-mono text-[11px] font-bold tabular-nums text-[#00A8E8]">
                      {checkedCount}/{PREPRESS_CHECKS.length} OK
                    </span>
                  </div>
                  <div className="mb-3 h-2 w-full bg-white/15">
                    <motion.div
                      className="h-full bg-[#00A8E8]"
                      animate={{
                        width: `${(checkedCount / PREPRESS_CHECKS.length) * 100}%`,
                      }}
                      transition={{ duration: 0.25 }}
                    />
                  </div>
                  <ul className="space-y-2">
                    {PREPRESS_CHECKS.map((item) => {
                      const done = !!checkedItems[item.id];
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() =>
                              setCheckedItems((prev) => ({
                                ...prev,
                                [item.id]: !prev[item.id],
                              }))
                            }
                            aria-pressed={done}
                            className="flex w-full items-center justify-between gap-3 border border-white/15 bg-[#121D33] px-3 py-2 text-left transition-colors hover:border-[#00A8E8]"
                          >
                            <span className="flex items-center gap-2.5 text-[13px] font-medium text-white">
                              <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center border ${
                                  done
                                    ? "border-[#FFD500] bg-[#FFD500] text-[#0B1220]"
                                    : "border-white/40 bg-transparent"
                                }`}
                              >
                                {done && <Check className="h-3 w-3 stroke-[3]" />}
                              </span>
                              {item.label}
                            </span>
                            <span className="hidden shrink-0 font-mono text-[10px] text-[#9FB0C7] sm:inline">
                              {item.spec}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 4. 6 Production Lines Matrix */}
        <section
          id="lineas"
          ref={linesSectionRef}
          className="scroll-mt-16 border-b-2 border-[#0B1220] bg-white py-16 sm:py-20 lg:py-24"
        >
          {/* Scroll-linked decorative press ruler */}
          <div className="mb-10 overflow-hidden border-y border-[#D0D7E2] bg-[#F4F5F7] py-2">
            <motion.div
              style={{ x: rulerShiftX }}
              className="mx-auto flex w-max items-center gap-8 px-6 font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[#3E4C63]"
            >
              {[
                "L-01 OFFSET",
                "L-02 EMPAQUES",
                "L-03 FLEXO / ROLLO",
                "L-04 LÁSER / GRAN FORMATO",
                "L-05 MERCHANDISING B2B",
                "L-06 DIGITAL EXPRÉS",
                "ISO 12647-2",
                "PLANTA BREÑA",
              ].map((tick) => (
                <span key={tick} className="flex shrink-0 items-center gap-2 whitespace-nowrap">
                  <span className="h-2.5 w-px bg-[#0B1220]" />
                  <span>{tick}</span>
                </span>
              ))}
            </motion.div>
          </div>

          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: EASE_PRESS }}
              className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end"
            >
              <div>
                <div className="mb-3 inline-flex items-center gap-2 border-2 border-[#0B1220] bg-[#FFD500] px-3 py-1 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#0B1220] shadow-[3px_3px_0px_#0B1220]">
                  <span>02 / LÍNEAS DE PRODUCCIÓN</span>
                </div>
                <h2 className="font-archivo text-[clamp(1.85rem,3.6vw,3.1rem)] leading-[1.02] tracking-[-0.02em] text-[#0B1220]">
                  Seis divisiones industriales bajo un mismo techo.
                </h2>
              </div>
              <p className="max-w-[42ch] text-[15px] leading-[1.6] text-[#3E4C63]">
                Selecciona una línea para precargar sus parámetros reales en el configurador B2B y
                obtener tu rango estimado al instante.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {PRODUCTION_LINES.map((line, index) => {
                const Icon = line.icon;
                const isSelected = serviceId === line.id;
                return (
                  <motion.article
                    key={line.id}
                    id={line.id === "empaques" ? "empaques" : undefined}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.42,
                      delay: (index % 3) * 0.06,
                      ease: EASE_PRESS,
                    }}
                    className={`scroll-mt-24 flex h-full flex-col border-2 border-[#0B1220] bg-white transition-transform hover:-translate-y-1 ${
                      isSelected
                        ? "shadow-[7px_7px_0px_#FFD500]"
                        : "shadow-[5px_5px_0px_#0B1220]"
                    }`}
                  >
                    {/* Bold DONÜTS/Swiss solid color header strip */}
                    <div
                      className="flex items-center justify-between gap-2 border-b-2 border-[#0B1220] px-4 py-3"
                      style={{
                        backgroundColor: line.headerBg,
                        color: line.headerText,
                      }}
                    >
                      <span className="font-mono text-[12px] font-bold tracking-[0.12em] uppercase">
                        {line.code} · {line.shortName}
                      </span>
                      <Icon className="h-5 w-5 shrink-0" />
                    </div>

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      {line.badge && (
                        <span className="mb-3 inline-flex w-fit border border-[#0B1220] bg-[#FFD500] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-[#0B1220]">
                          {line.badge}
                        </span>
                      )}

                      <h3 className="font-archivo text-[21px] leading-[1.1] tracking-[-0.015em] text-[#0B1220]">
                        {line.title}
                      </h3>

                      <p className="mt-3 flex-1 text-[14.5px] leading-[1.6] text-[#3E4C63]">
                        {line.description}
                      </p>

                      {/* Technical Metadata */}
                      <dl className="mt-5 grid grid-cols-2 gap-px border border-[#D0D7E2] bg-[#D0D7E2]">
                        <div className="bg-[#F4F5F7] p-2.5">
                          <dt className="font-mono text-[10px] font-semibold uppercase text-[#3E4C63]">
                            Tiraje mín.
                          </dt>
                          <dd className="mt-0.5 font-space text-[13px] font-bold text-[#0B1220]">
                            {line.minRunLabel}
                          </dd>
                        </div>
                        <div className="bg-[#F4F5F7] p-2.5">
                          <dt className="font-mono text-[10px] font-semibold uppercase text-[#3E4C63]">
                            Plazo típico
                          </dt>
                          <dd className="mt-0.5 font-space text-[13px] font-bold text-[#0B1220]">
                            {line.leadTimeLabel}
                          </dd>
                        </div>
                      </dl>

                      <p className="mt-3 font-mono text-[11px] text-[#3E4C63]">
                        {line.substrates}
                      </p>

                      <button
                        type="button"
                        onClick={() => handleSelectLine(line.id, true)}
                        className="mt-5 flex min-h-[46px] w-full items-center justify-between border-2 border-[#0B1220] bg-[#0B1220] px-4 font-space text-[13.5px] font-bold text-white transition-colors hover:bg-[#FFD500] hover:text-[#0B1220]"
                      >
                        <span>Cotizar esta línea</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Interactive B2B Print Quote Configurator */}
        <section
          id="cotizador"
          className="scroll-mt-16 border-b-2 border-[#0B1220] bg-[#0B1220] py-16 text-[#F4F5F7] sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: EASE_PRESS }}
              className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end"
            >
              <div>
                <div className="mb-3 inline-flex items-center gap-2 border-2 border-[#00A8E8] bg-[#121D33] px-3 py-1 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#00A8E8]">
                  <span>03 / COTIZADOR B2B</span>
                </div>
                <h2 className="font-archivo text-[clamp(1.85rem,3.6vw,3.1rem)] leading-[1.02] tracking-[-0.02em] text-white">
                  Configura tu tiraje y genera tu hoja de requerimiento.
                </h2>
              </div>
              <p className="max-w-[44ch] text-[15px] leading-[1.6] text-[#B8C5D8]">
                Estimado orientativo en soles (<span className="font-mono text-white">S/</span> sin
                IGV) sujeto a validación de arte PDF y medidas finales por prensa.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              {/* Left Technical Controls */}
              <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
                {/* 1. Production line */}
                <div className="border border-white/20 bg-[#111C30] p-5">
                  <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#00A8E8]">
                    01 · Línea de producción
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {PRODUCTION_LINES.map((line) => {
                      const active = line.id === serviceId;
                      return (
                        <button
                          key={line.id}
                          type="button"
                          onClick={() => handleSelectLine(line.id, false)}
                          aria-pressed={active}
                          className={`flex min-h-[54px] flex-col items-start justify-center border-2 px-3 py-2 text-left transition-all ${
                            active
                              ? "border-[#FFD500] bg-[#FFD500] text-[#0B1220]"
                              : "border-white/20 bg-[#0B1220] text-[#F4F5F7] hover:border-[#00A8E8]"
                          }`}
                        >
                          <span
                            className={`font-mono text-[10px] font-bold ${
                              active ? "text-[#0B1220]" : "text-[#9FB0C7]"
                            }`}
                          >
                            {line.code}
                          </span>
                          <span className="mt-0.5 font-space text-[13px] font-bold leading-tight">
                            {line.shortName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Quantity Slider */}
                <div className="border border-white/20 bg-[#111C30] p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="qty-slider"
                      className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#E6007E]"
                    >
                      02 · Cantidad ({selectedLine.unitLabel})
                    </label>
                    <span className="border border-[#FFD500] bg-[#0B1220] px-3 py-1 font-mono text-[16px] font-bold tabular-nums text-[#FFD500]">
                      {quantity.toLocaleString("en-US")} {selectedLine.unitLabel}
                    </span>
                  </div>

                  <input
                    id="qty-slider"
                    type="range"
                    min={100}
                    max={25000}
                    step={100}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="h-3 w-full cursor-pointer appearance-none border border-white/30 bg-[#0B1220] accent-[#FFD500]"
                  />

                  <div className="mt-3 flex flex-wrap gap-2">
                    {QUANTITY_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setQuantity(preset)}
                        className={`border px-3 py-1.5 font-mono text-[11px] font-bold tabular-nums transition-colors ${
                          quantity === preset
                            ? "border-[#00A8E8] bg-[#00A8E8] text-[#0B1220]"
                            : "border-white/20 bg-[#0B1220] text-[#D7E0EC] hover:border-white"
                        }`}
                      >
                        {preset.toLocaleString("en-US")}
                      </button>
                    ))}
                  </div>

                  {showSmallRunWarning && (
                    <p className="mt-3 border-l-2 border-[#FFD500] bg-[#0B1220] px-3 py-2 text-[12.5px] text-[#FFD500]">
                      Para lotes debajo de {selectedLine.recommendedMin.toLocaleString("en-US")}{" "}
                      {selectedLine.unitLabel}, te sugerimos evaluar{" "}
                      <button
                        type="button"
                        onClick={() => handleSelectLine("digital", false)}
                        className="underline underline-offset-2"
                      >
                        Digital exprés
                      </button>{" "}
                      para optimizar costo de arranque.
                    </p>
                  )}
                  {showOffsetTip && (
                    <p className="mt-3 border-l-2 border-[#00A8E8] bg-[#0B1220] px-3 py-2 text-[12.5px] text-[#8DD8F8]">
                      A partir de 2,500 unidades,{" "}
                      <button
                        type="button"
                        onClick={() => handleSelectLine("offset", false)}
                        className="underline underline-offset-2"
                      >
                        Offset industrial
                      </button>{" "}
                      suele reducir el costo unitario significativamente.
                    </p>
                  )}
                </div>

                {/* 3. Paper Stock */}
                <div className="border border-white/20 bg-[#111C30] p-5">
                  <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#FFD500]">
                    03 · Sustrato / papel
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {STOCK_OPTIONS.map((stock) => {
                      const active = stock.id === stockId;
                      return (
                        <button
                          key={stock.id}
                          type="button"
                          onClick={() => setStockId(stock.id)}
                          aria-pressed={active}
                          className={`min-h-[50px] border-2 px-3 py-2 text-left transition-colors ${
                            active
                              ? "border-[#00A8E8] bg-[#00A8E8] text-[#0B1220]"
                              : "border-white/20 bg-[#0B1220] text-[#F4F5F7] hover:border-white/60"
                          }`}
                        >
                          <span className="block font-space text-[13px] font-bold leading-tight">
                            {stock.label}
                          </span>
                          <span
                            className={`mt-0.5 block font-mono text-[10px] ${
                              active ? "text-[#0B1220]/85" : "text-[#9FB0C7]"
                            }`}
                          >
                            {stock.detail}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Finishing */}
                <div className="border border-white/20 bg-[#111C30] p-5">
                  <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#00A8E8]">
                    04 · Acabado especial
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {FINISHING_OPTIONS.map((fin) => {
                      const active = fin.id === finishingId;
                      return (
                        <button
                          key={fin.id}
                          type="button"
                          onClick={() => setFinishingId(fin.id)}
                          aria-pressed={active}
                          className={`min-h-[50px] border-2 px-3 py-2 text-left transition-colors ${
                            active
                              ? "border-[#E6007E] bg-[#E6007E] text-white"
                              : "border-white/20 bg-[#0B1220] text-[#F4F5F7] hover:border-white/60"
                          }`}
                        >
                          <span className="block font-space text-[13px] font-bold leading-tight">
                            {fin.label}
                          </span>
                          <span
                            className={`mt-0.5 block font-mono text-[10px] ${
                              active ? "text-white/90" : "text-[#9FB0C7]"
                            }`}
                          >
                            {fin.summary}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Color Proof & Delivery Zone */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="border border-white/20 bg-[#111C30] p-5">
                    <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#E6007E]">
                      05 · Prueba de color
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        {
                          id: "pdf" as ProofId,
                          title: "PDF digital",
                          sub: "Incluido · validación rápida",
                        },
                        {
                          id: "impresa" as ProofId,
                          title: "Prueba de color impresa",
                          sub: "Control físico previo a prensa",
                        },
                      ].map((opt) => {
                        const active = proofId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setProofId(opt.id)}
                            aria-pressed={active}
                            className={`min-h-[48px] border-2 px-3.5 py-2 text-left transition-colors ${
                              active
                                ? "border-[#FFD500] bg-[#FFD500] text-[#0B1220]"
                                : "border-white/20 bg-[#0B1220] text-[#F4F5F7] hover:border-white/60"
                            }`}
                          >
                            <span className="block font-space text-[13px] font-bold">
                              {opt.title}
                            </span>
                            <span
                              className={`block font-mono text-[10px] ${
                                active ? "text-[#0B1220]/80" : "text-[#9FB0C7]"
                              }`}
                            >
                              {opt.sub}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border border-white/20 bg-[#111C30] p-5">
                    <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#FFD500]">
                      06 · Zona de entrega
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        {
                          id: "lima" as ZoneId,
                          title: "Lima Metropolitana",
                          sub: "Flota propia · sin embalaje extra",
                        },
                        {
                          id: "provincias" as ZoneId,
                          title: "Provincias",
                          sub: "Cajas reforzadas + envío agencia",
                        },
                      ].map((opt) => {
                        const active = zoneId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setZoneId(opt.id)}
                            aria-pressed={active}
                            className={`min-h-[48px] border-2 px-3.5 py-2 text-left transition-colors ${
                              active
                                ? "border-[#00A8E8] bg-[#00A8E8] text-[#0B1220]"
                                : "border-white/20 bg-[#0B1220] text-[#F4F5F7] hover:border-white/60"
                            }`}
                          >
                            <span className="block font-space text-[13px] font-bold">
                              {opt.title}
                            </span>
                            <span
                              className={`block font-mono text-[10px] ${
                                active ? "text-[#0B1220]/80" : "text-[#9FB0C7]"
                              }`}
                            >
                              {opt.sub}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Optional buyer details */}
                <div className="grid grid-cols-1 gap-4 border border-white/20 bg-[#111C30] p-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="buyer-ruc"
                      className="mb-1.5 block font-mono text-[10.5px] font-bold uppercase text-[#C8D3E3]"
                    >
                      Tu RUC / Razón social (opcional)
                    </label>
                    <input
                      id="buyer-ruc"
                      type="text"
                      value={clientRuc}
                      onChange={(e) => setClientRuc(e.target.value)}
                      placeholder="Ej. 20XXXXXXXXX · Empresa S.A.C."
                      className="h-11 w-full border border-white/25 bg-[#0B1220] px-3 font-mono text-[12.5px] text-white placeholder:text-[#7E90AA] focus:border-[#FFD500] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="buyer-note"
                      className="mb-1.5 block font-mono text-[10.5px] font-bold uppercase text-[#C8D3E3]"
                    >
                      Medidas o notas de arte (opcional)
                    </label>
                    <input
                      id="buyer-note"
                      type="text"
                      value={clientNote}
                      onChange={(e) => setClientNote(e.target.value)}
                      placeholder="Ej. A4, 16 págs., Pantone 286C"
                      className="h-11 w-full border border-white/25 bg-[#0B1220] px-3 font-dm-sans text-[13px] text-white placeholder:text-[#7E90AA] focus:border-[#FFD500] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Right Sticky Requisition Sheet */}
              <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-5">
                <div className="border-2 border-[#0B1220] bg-[#F4F5F7] text-[#0B1220] shadow-[7px_7px_0px_#FFD500]">
                  <CmykStrip heightClass="h-2" />

                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0B1220] pb-3">
                      <span className="font-mono text-[11px] font-bold tracking-[0.1em] uppercase">
                        Requerimiento técnico
                      </span>
                      <span className="bg-[#0B1220] px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[#FFD500]">
                        {quote.reqCode}
                      </span>
                    </div>

                    {/* Estimate Range */}
                    <div className="mt-5 border-2 border-[#0B1220] bg-white p-4">
                      <p className="font-mono text-[10.5px] font-bold tracking-[0.1em] uppercase text-[#3E4C63]">
                        Rango estimado (sin IGV)
                      </p>
                      <p className="mt-1 font-archivo text-[clamp(1.65rem,3vw,2.2rem)] leading-tight tabular-nums text-[#0B1220]">
                        {formatSoles(quote.minTotal)} – {formatSoles(quote.maxTotal)}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#D0D7E2] pt-2.5 font-mono text-[11.5px] text-[#3E4C63]">
                        <span className="tabular-nums">
                          {formatSolesUnit(quote.minUnit)} – {formatSolesUnit(quote.maxUnit)} /{" "}
                          {selectedLine.unitSingular}
                        </span>
                        <span className="font-bold text-[#0B1220]">{quote.daysLabel}</span>
                      </div>
                    </div>

                    {/* Structured Spec Rows */}
                    <dl className="mt-4 divide-y divide-[#D0D7E2] border border-[#0B1220]/20 bg-white px-3.5 font-mono text-[11.5px]">
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-[#3E4C63]">RUC emisor</dt>
                        <dd className="font-bold tabular-nums text-[#0B1220]">{CONTACT.ruc}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-[#3E4C63]">Línea</dt>
                        <dd className="text-right font-bold text-[#0B1220]">
                          {selectedLine.shortName}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-[#3E4C63]">Tiraje</dt>
                        <dd className="font-bold tabular-nums text-[#0B1220]">
                          {quantity.toLocaleString("en-US")} {selectedLine.unitLabel}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-[#3E4C63]">Sustrato</dt>
                        <dd className="text-right font-bold text-[#0B1220]">
                          {selectedStock.label}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-[#3E4C63]">Acabado</dt>
                        <dd className="text-right font-bold text-[#0B1220]">
                          {selectedFinishing.label}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-[#3E4C63]">Prueba</dt>
                        <dd className="text-right font-bold text-[#0B1220]">
                          {proofId === "pdf" ? "PDF digital" : "Prueba impresa"}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-[#3E4C63]">Entrega</dt>
                        <dd className="text-right font-bold text-[#0B1220]">
                          {zoneId === "lima" ? "Lima Metropolitana" : "Provincias"}
                        </dd>
                      </div>
                    </dl>

                    {/* Copyable Structured B2B Requisition Text */}
                    <div className="mt-4">
                      <p className="mb-1.5 font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-[#3E4C63]">
                        Ficha lista para compras / RFQ
                      </p>
                      <pre className="max-h-36 overflow-y-auto border border-[#0B1220] bg-[#0B1220] p-3 font-mono text-[10.5px] leading-[1.5] whitespace-pre-wrap text-[#DCE6F3]">
                        {requisitionText}
                      </pre>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="flex min-h-[46px] items-center justify-center gap-2 border-2 border-[#0B1220] bg-[#FFD500] px-4 font-space text-[13.5px] font-bold text-[#0B1220] transition-colors hover:bg-[#00A8E8]"
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4" />
                            <span>¡Ficha copiada!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>Copiar ficha</span>
                          </>
                        )}
                      </button>

                      <a
                        href={mailtoHref}
                        className="flex min-h-[46px] items-center justify-center gap-2 border-2 border-[#0B1220] bg-[#0B1220] px-4 font-space text-[13.5px] font-bold text-white transition-colors hover:bg-[#E6007E] hover:border-[#E6007E]"
                      >
                        <Mail className="h-4 w-4" />
                        <span>Enviar por correo</span>
                      </a>

                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-[46px] items-center justify-center gap-2 border-2 border-[#0B1220] bg-white px-4 font-space text-[13.5px] font-bold text-[#0B1220] transition-colors hover:bg-[#0B1220] hover:text-[#FFD500] sm:col-span-2"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>Solicitar por WhatsApp ({CONTACT.phone})</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Pre-Press Quality Flow & Own-Fleet Coverage */}
        <section
          id="flota"
          ref={flowSectionRef}
          className="scroll-mt-16 border-b-2 border-[#0B1220] bg-[#F4F5F7] py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: EASE_PRESS }}
              className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end"
            >
              <div>
                <div className="mb-3 inline-flex items-center gap-2 border-2 border-[#0B1220] bg-white px-3 py-1 font-mono text-[11px] font-bold tracking-[0.12em] uppercase shadow-[3px_3px_0px_#00A8E8]">
                  <span>04 / FLUJO & FLOTA</span>
                </div>
                <h2 className="font-archivo text-[clamp(1.85rem,3.6vw,3.1rem)] leading-[1.02] tracking-[-0.02em] text-[#0B1220]">
                  De tu archivo PDF a tu almacén con flota propia.
                </h2>
              </div>
              <p className="max-w-[42ch] text-[15px] leading-[1.6] text-[#3E4C63]">
                Controlamos preprensa, calibración, acabados y entrega directa sin depender de
                intermediarios en Lima ni provincias.
              </p>
            </motion.div>

            {/* 4 Numbered Stages with Scroll-Linked Animated Progress Line */}
            <div className="relative">
              {/* Desktop horizontal progress rail */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[26px] right-0 left-0 hidden h-[6px] border border-[#0B1220] bg-white lg:block"
              >
                <motion.div
                  style={{ scaleX: smoothFlowProgress, transformOrigin: "0% 50%" }}
                  className="h-full w-full bg-[#00A8E8]"
                />
              </div>

              {/* Mobile vertical progress rail */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 left-[23px] w-[5px] border border-[#0B1220] bg-white lg:hidden"
              >
                <motion.div
                  style={{ scaleY: smoothFlowProgress, transformOrigin: "50% 0%" }}
                  className="h-full w-full bg-[#E6007E]"
                />
              </div>

              <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-4">
                {FLOW_STAGES.map((stage, idx) => {
                  const Icon = stage.icon;
                  return (
                    <motion.div
                      key={stage.step}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.42, delay: idx * 0.08, ease: EASE_PRESS }}
                      className="flex flex-row items-start gap-4 lg:flex-col lg:gap-5"
                    >
                      <div
                        className="flex h-[52px] w-[52px] shrink-0 items-center justify-center border-2 border-[#0B1220] font-archivo text-[17px] shadow-[3px_3px_0px_#0B1220]"
                        style={{
                          backgroundColor: stage.accent,
                          color: stage.textOnAccent,
                        }}
                      >
                        {stage.step}
                      </div>

                      <div className="flex-1 border-2 border-[#0B1220] bg-white p-5 shadow-[4px_4px_0px_#0B1220]">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="font-mono text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#3E4C63]">
                            {stage.tag}
                          </span>
                          <Icon className="h-4 w-4 shrink-0 text-[#0B1220]" />
                        </div>
                        <h3 className="font-space text-[18px] font-bold leading-[1.2] text-[#0B1220]">
                          {stage.title}
                        </h3>
                        <p className="mt-2 text-[14px] leading-[1.6] text-[#3E4C63]">
                          {stage.detail}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Real Studio Photo & Operational Locations Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.48, ease: EASE_PRESS }}
              className="mt-14 grid grid-cols-1 overflow-hidden border-2 border-[#0B1220] bg-white shadow-[8px_8px_0px_#0B1220] lg:grid-cols-12"
            >
              <div className="relative bg-[#0B1220] p-3 sm:p-4 lg:col-span-6">
                <div className="relative aspect-[16/10] w-full overflow-hidden border-2 border-[#F4F5F7]">
                  <img
                    src={CONTACT.heroPhoto}
                    alt="Prensa offset industrial y lotes de empaques troquelados en planta de Imprenta Peruana en Breña"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] font-semibold tracking-[0.08em] uppercase text-[#D7E0EC]">
                  <span>PLANTA BREÑA · VISITAS PREVIA CITA</span>
                  <span className="text-[#FFD500]">FLOTA PROPIA LIMA / PROVINCIAS</span>
                </div>
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                <div>
                  <span className="inline-block border border-[#0B1220] bg-[#FFD500] px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.1em] uppercase text-[#0B1220]">
                    {CONTACT.legalName} · RUC {CONTACT.ruc}
                  </span>
                  <h3 className="mt-4 font-archivo text-[clamp(1.45rem,2.4vw,2rem)] leading-[1.08] text-[#0B1220]">
                    Planta industrial en Breña y oficina comercial en Lince.
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.6] text-[#3E4C63]">
                    Separamos operación productiva y atención administrativa para agilizar
                    cotizaciones, emisión de facturas y entregas programadas.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="border-2 border-[#0B1220] bg-[#F4F5F7] p-4">
                    <MapPin className="h-4 w-4 text-[#E6007E]" />
                    <p className="mt-2 font-mono text-[10px] font-bold uppercase text-[#3E4C63]">
                      Producción
                    </p>
                    <p className="mt-1 font-space text-[14px] font-bold text-[#0B1220]">
                      {CONTACT.plantNote}
                    </p>
                  </div>
                  <div className="border-2 border-[#0B1220] bg-[#F4F5F7] p-4">
                    <MapPin className="h-4 w-4 text-[#00A8E8]" />
                    <p className="mt-2 font-mono text-[10px] font-bold uppercase text-[#3E4C63]">
                      Administración
                    </p>
                    <p className="mt-1 font-space text-[14px] font-bold text-[#0B1220]">
                      Jr. Joaquín Bernal, Lince
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t-2 border-[#0B1220] pt-4 font-mono text-[12px] font-semibold text-[#0B1220]">
                  <a
                    href={CONTACT.phoneHref}
                    className="inline-flex items-center gap-1.5 hover:text-[#E6007E]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {CONTACT.phone}
                  </a>
                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="inline-flex items-center gap-1.5 hover:text-[#00A8E8]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {CONTACT.email}
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 7. B2B Specs FAQ & Industrial Footer */}
        <section
          id="faq"
          className="scroll-mt-16 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: EASE_PRESS }}
              className="mb-10"
            >
              <div className="mb-3 inline-flex items-center gap-2 border-2 border-[#0B1220] bg-[#F4F5F7] px-3 py-1 font-mono text-[11px] font-bold tracking-[0.12em] uppercase shadow-[3px_3px_0px_#FFD500]">
                <span>05 / PREGUNTAS TÉCNICAS B2B</span>
              </div>
              <h2 className="font-archivo text-[clamp(1.75rem,3.2vw,2.6rem)] leading-[1.05] text-[#0B1220]">
                Especificaciones frecuentes antes de imprimir.
              </h2>
            </motion.div>

            <div className="divide-y-2 divide-[#0B1220] border-2 border-[#0B1220] bg-white shadow-[6px_6px_0px_#0B1220]">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? "" : item.id)}
                      aria-expanded={isOpen}
                      className={`flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors ${
                        isOpen ? "bg-[#F4F5F7]" : "bg-white hover:bg-[#F4F5F7]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="hidden shrink-0 border border-[#0B1220] bg-[#0B1220] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FFD500] sm:inline">
                          {item.code}
                        </span>
                        <span className="font-space text-[15.5px] font-bold leading-snug text-[#0B1220] sm:text-[16.5px]">
                          {item.q}
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#0B1220] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: EASE_PRESS }}
                          className="overflow-hidden border-t border-[#D0D7E2] bg-[#FAFBFD]"
                        >
                          <p className="px-5 py-4 text-[14.5px] leading-[1.65] text-[#3E4C63] sm:pl-[88px]">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Industrial Footer (pb-28 clearance for floating bar) */}
        <footer className="bg-[#0B1220] pb-28 text-[#F4F5F7]">
          <CmykStrip heightClass="h-1.5" />

          <div className="mx-auto max-w-[1400px] px-4 pt-12 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 pb-10 md:grid-cols-2 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="flex items-center gap-3">
                  <BrandMark size={40} />
                  <div>
                    <p className="font-archivo text-[18px] leading-tight text-white">
                      {CONTACT.brand}
                    </p>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#FFD500]">
                      {CONTACT.legalName}
                    </p>
                  </div>
                </div>
                <p className="mt-4 max-w-[38ch] text-[14px] leading-[1.6] text-[#B8C5D8]">
                  Calibración Pantone/ISO CMYK, revisión PDF proof previa a prensa y flota propia
                  de reparto en Lima Metropolitana y provincias.
                </p>
                <p className="mt-4 inline-block border border-white/25 bg-[#121D33] px-3 py-1 font-mono text-[11.5px] font-bold tabular-nums text-white">
                  RUC {CONTACT.ruc}
                </p>
              </div>

              <div className="lg:col-span-3">
                <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#00A8E8]">
                  Sedes
                </p>
                <ul className="space-y-3 text-[13.5px] leading-[1.55] text-[#D7E0EC]">
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E6007E]" />
                    <span>{CONTACT.plantNote}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD500]" />
                    <span>{CONTACT.adminOffice}</span>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-3">
                <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#E6007E]">
                  Contacto & Horario
                </p>
                <ul className="space-y-2.5 font-mono text-[12.5px] text-[#D7E0EC]">
                  <li className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#00A8E8]" />
                    <a href={CONTACT.phoneHref} className="hover:text-[#FFD500]">
                      {CONTACT.phone}
                    </a>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#FFD500]" />
                    <a
                      href={`mailto:${CONTACT.email}`}
                      className="break-all hover:text-[#00A8E8]"
                    >
                      {CONTACT.email}
                    </a>
                  </li>
                  <li className="flex items-start gap-2.5 pt-1 text-[11.5px] text-[#9FB0C7]">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#9FB0C7]" />
                    <span>{CONTACT.hours}</span>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-2">
                <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#FFD500]">
                  Secciones
                </p>
                <ul className="space-y-2 font-space text-[13.5px] font-medium text-[#D7E0EC]">
                  {NAV_LINKS.map((item) => (
                    <li key={item.href}>
                      <a href={item.href} className="hover:text-[#FFD500]">
                        {item.label}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href="#cotizador" className="hover:text-[#00A8E8]">
                      Cotizador B2B
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 font-mono text-[11px] text-[#9FB0C7] sm:flex-row sm:items-center">
              <p suppressHydrationWarning>
                © {new Date().getFullYear()} {CONTACT.brand} · {CONTACT.legalName} · RUC{" "}
                {CONTACT.ruc}
              </p>
              <div className="flex items-center gap-2" aria-label="Registro CMYK">
                <span className="h-2.5 w-2.5 bg-[#00A8E8]" />
                <span className="h-2.5 w-2.5 bg-[#E6007E]" />
                <span className="h-2.5 w-2.5 bg-[#FFD500]" />
                <span className="h-2.5 w-2.5 border border-white/40 bg-[#0B1220]" />
                <span className="ml-1 tracking-[0.1em] uppercase">ISO CMYK · LIMA, PERÚ</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
