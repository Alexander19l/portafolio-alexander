'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  Clock,
  Coffee,
  Copy,
  MapPin,
  Menu,
  Minus,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  Data & Types                                                              */
/* -------------------------------------------------------------------------- */

type RegionId = 'piura' | 'amazonas' | 'cusco' | 'san-martin';

interface SensoryProfile {
  frutalidad: number;
  acidez: number;
  tostado: number;
  cuerpo: number;
  persistencia: number;
}

interface CacaoRegion {
  id: RegionId;
  plateNumber: string;
  label: string;
  shortName: string;
  valley: string;
  department: string;
  botanicalNote: string;
  altitudeLabel: string;
  altitudeMin: number;
  altitudeMax: number;
  cacaoPercent: number;
  geneticVariety: string;
  roastProfile: string;
  roastCurve: string;
  fermentation: string;
  harvestWindow: string;
  coordinatesLabel: string;
  svgX: number;
  svgY: number;
  labelAnchor: 'start' | 'end';
  labelDx: number;
  labelDy: number;
  tastingNotes: readonly string[];
  summary: string;
  sensory: SensoryProfile;
  flagshipBarId: string;
}

interface ChocolateBar {
  id: string;
  code: string;
  name: string;
  regionId: RegionId;
  originLabel: string;
  percent: number;
  weightGrams: number;
  price: number;
  inclusion: string | null;
  profileTag: 'floral' | 'equilibrado' | 'intenso';
  notes: readonly string[];
  description: string;
}

interface PairingInfo {
  beverage: string;
  temperature: string;
  preparation: string;
  rationale: string;
  recommendedFormat: TastingFormatId;
}

type TastingFormatId = 'cata-4' | 'maridaje' | 'mesa-libre';

interface TastingFormat {
  id: TastingFormatId;
  name: string;
  duration: string;
  pricePerGuest: number;
  description: string;
}

interface VoucherData {
  folio: string;
  format: TastingFormat;
  guests: number;
  date: string;
  time: string;
  guestName: string;
  totalSoles: number;
  attachedBars: readonly ChocolateBar[];
  pairing: PairingInfo | null;
}

const REGIONS: readonly CacaoRegion[] = [
  {
    id: 'piura',
    plateNumber: 'LÁM. 02-A',
    label: 'Piura · Blanco de Chulucanas',
    shortName: 'Piura',
    valley: 'Valle del Alto Piura',
    department: 'Piura',
    botanicalNote: 'Theobroma cacao L. · Ecotipo blanco nativo',
    altitudeLabel: '240–360 msnm',
    altitudeMin: 240,
    altitudeMax: 360,
    cacaoPercent: 70,
    geneticVariety: 'Criollo Blanco de Piura',
    roastProfile: 'Bajo y luminoso',
    roastCurve: '114 °C · 14 min',
    fermentation: '5 días en cajón de laurel',
    harvestWindow: 'Mayo – Agosto',
    coordinatesLabel: '05°06′ S · 80°10′ O',
    svgX: 61,
    svgY: 127,
    labelAnchor: 'end',
    labelDx: -14,
    labelDy: -8,
    tastingNotes: ['Flor de azahar', 'Pomelo blanco', 'Panela tibia', 'Nuez fresca'],
    summary:
      'Semillas despigmentadas de color marfil cosechadas bajo bosque seco ecuatorial. Su baja astringencia permite tuestes breves que preservan perfumes cítricos y florales.',
    sensory: {
      frutalidad: 9,
      acidez: 8,
      tostado: 4,
      cuerpo: 6,
      persistencia: 7,
    },
    flagshipBarId: 'chulucanas-65',
  },
  {
    id: 'amazonas',
    plateNumber: 'LÁM. 02-B',
    label: 'Amazonas · Bagua Grande',
    shortName: 'Amazonas',
    valley: 'Cuenca del Utcubamba',
    department: 'Amazonas',
    botanicalNote: 'Theobroma cacao L. · Nativo fino de aroma',
    altitudeLabel: '480–650 msnm',
    altitudeMin: 480,
    altitudeMax: 650,
    cacaoPercent: 75,
    geneticVariety: 'Nativo Amazónico · Marañón',
    roastProfile: 'Medio ascendente',
    roastCurve: '120 °C · 16 min',
    fermentation: '6 días con volteo diario',
    harvestWindow: 'Abril – Julio',
    coordinatesLabel: '05°45′ S · 78°26′ O',
    svgX: 98,
    svgY: 139,
    labelAnchor: 'start',
    labelDx: 11,
    labelDy: -8,
    tastingNotes: ['Higo negro', 'Té oolong', 'Miel de monte', 'Cacao limpio'],
    summary:
      'Cultivado en chacras familiares de la ceja de selva norte. Entrega una estructura sedosa de acidez contenida, donde la fruta oscura se integra con un dulzor natural de miel.',
    sensory: {
      frutalidad: 7,
      acidez: 6,
      tostado: 7,
      cuerpo: 8,
      persistencia: 8,
    },
    flagshipBarId: 'bagua-72',
  },
  {
    id: 'cusco',
    plateNumber: 'LÁM. 02-C',
    label: 'Cusco · Chuncho',
    shortName: 'Cusco',
    valley: 'La Convención · Quillabamba',
    department: 'Cusco',
    botanicalNote: 'Theobroma cacao L. · Linaje ancestral Chuncho',
    altitudeLabel: '720–980 msnm',
    altitudeMin: 720,
    altitudeMax: 980,
    cacaoPercent: 72,
    geneticVariety: 'Chuncho Nativo de Echarati',
    roastProfile: 'Suave de conservación floral',
    roastCurve: '116 °C · 15 min',
    fermentation: '5.5 días en hoja de plátano',
    harvestWindow: 'Junio – Septiembre',
    coordinatesLabel: '12°52′ S · 72°41′ O',
    svgX: 223,
    svgY: 277,
    labelAnchor: 'end',
    labelDx: -11,
    labelDy: 3,
    tastingNotes: ['Maracuyá maduro', 'Jazmín silvestre', 'Caramelo oscuro', 'Cedro dulce'],
    summary:
      'Mazorcas pequeñas y aromáticas adaptadas a laderas altas cercanas al río Urubamba. El grano Chuncho destaca por su enorme riqueza aromática y acidez vibrante.',
    sensory: {
      frutalidad: 9,
      acidez: 8,
      tostado: 5,
      cuerpo: 7,
      persistencia: 9,
    },
    flagshipBarId: 'chuncho-aguaymanto-70',
  },
  {
    id: 'san-martin',
    plateNumber: 'LÁM. 02-D',
    label: 'San Martín · Juanjuí',
    shortName: 'San Martín',
    valley: 'Huallaga Central',
    department: 'San Martín',
    botanicalNote: 'Theobroma cacao L. · Selección de valle cálido',
    altitudeLabel: '340–460 msnm',
    altitudeMin: 340,
    altitudeMax: 460,
    cacaoPercent: 80,
    geneticVariety: 'Trinitario fino · Huallaga',
    roastProfile: 'Medio-alto de enfriamiento rápido',
    roastCurve: '126 °C · 18 min',
    fermentation: '6 días en madera tropical',
    harvestWindow: 'Mayo – Octubre',
    coordinatesLabel: '07°11′ S · 76°44′ O',
    svgX: 135,
    svgY: 167,
    labelAnchor: 'start',
    labelDx: 12,
    labelDy: 2,
    tastingNotes: ['Ciruela pasa', 'Avellana tostada', 'Pimienta rosa', 'Tabaco dulce'],
    summary:
      'Origen de suelos aluviales y noches húmedas del Huallaga. Desarrolla un carácter hondo y envolvente que soporta altos porcentajes de cacao sin perder fineza.',
    sensory: {
      frutalidad: 6,
      acidez: 5,
      tostado: 9,
      cuerpo: 9,
      persistencia: 9,
    },
    flagshipBarId: 'juanjui-sal-75',
  },
];

const SENSORY_LABELS: readonly { key: keyof SensoryProfile; label: string }[] = [
  { key: 'frutalidad', label: 'Frutalidad' },
  { key: 'acidez', label: 'Acidez' },
  { key: 'tostado', label: 'Tostado' },
  { key: 'cuerpo', label: 'Cuerpo' },
  { key: 'persistencia', label: 'Persistencia' },
];

const BARS: readonly ChocolateBar[] = [
  {
    id: 'chulucanas-65',
    code: 'EC-01',
    name: 'Blanco de Chulucanas',
    regionId: 'piura',
    originLabel: 'Piura',
    percent: 65,
    weightGrams: 50,
    price: 24,
    inclusion: null,
    profileTag: 'floral',
    notes: ['Durazno blanco', 'Flor de cacao', 'Panela'],
    description: 'Chocolate oscuro suave de grano blanco con final sedoso y perfume floral limpio.',
  },
  {
    id: 'chuncho-aguaymanto-70',
    code: 'EC-02',
    name: 'Chuncho & Aguaymanto',
    regionId: 'cusco',
    originLabel: 'Cusco',
    percent: 70,
    weightGrams: 50,
    price: 26,
    inclusion: 'Aguaymanto',
    profileTag: 'floral',
    notes: ['Cítrico vivo', 'Jazmín', 'Aguaymanto'],
    description: 'Cacao de Echarati con trozos finos de aguaymanto deshidratado de altura.',
  },
  {
    id: 'bagua-72',
    code: 'EC-03',
    name: 'Bagua Grande Nativo',
    regionId: 'amazonas',
    originLabel: 'Amazonas',
    percent: 72,
    weightGrams: 50,
    price: 25,
    inclusion: null,
    profileTag: 'equilibrado',
    notes: ['Higo negro', 'Té oolong', 'Miel de monte'],
    description: 'Equilibrio clásico de fruta madura, textura cremosa y dulzor contenido.',
  },
  {
    id: 'juanjui-sal-75',
    code: 'EC-04',
    name: 'Huallaga & Sal de Maras',
    regionId: 'san-martin',
    originLabel: 'San Martín',
    percent: 75,
    weightGrams: 50,
    price: 27,
    inclusion: 'Sal de Maras',
    profileTag: 'equilibrado',
    notes: ['Caramelo oscuro', 'Pecana', 'Mineralidad'],
    description: 'Tableta de Juanjuí terminada con cristales finos de Sal de Maras, Cusco.',
  },
  {
    id: 'chuncho-reserva-80',
    code: 'EC-05',
    name: 'Chuncho Reserva Echarati',
    regionId: 'cusco',
    originLabel: 'Cusco',
    percent: 80,
    weightGrams: 50,
    price: 28,
    inclusion: null,
    profileTag: 'intenso',
    notes: ['Ciruela negra', 'Especias dulces', 'Cedro'],
    description: 'Alta concentración sin perder la elegancia aromática del linaje cusqueño.',
  },
  {
    id: 'juanjui-intenso-85',
    code: 'EC-06',
    name: 'Juanjuí Intenso',
    regionId: 'san-martin',
    originLabel: 'San Martín',
    percent: 85,
    weightGrams: 50,
    price: 30,
    inclusion: null,
    profileTag: 'intenso',
    notes: ['Cacao tostado', 'Expreso', 'Pimienta negra'],
    description: 'Seco, profundo y prolongado. Pensado para el cierre de una cata comparativa.',
  },
];

const TASTING_FORMATS: readonly TastingFormat[] = [
  {
    id: 'cata-4',
    name: 'Cata guiada de 4 orígenes',
    duration: '75 min',
    pricePerGuest: 75,
    description: 'Recorrido comentado por Piura, Amazonas, Cusco y San Martín desde el grano hasta la barra.',
  },
  {
    id: 'maridaje',
    name: 'Maridaje cacao & café',
    duration: '60 min',
    pricePerGuest: 65,
    description: 'Tres barras finas de aroma maridadas con filtrado V60, expreso o infusión de cascarilla.',
  },
  {
    id: 'mesa-libre',
    name: 'Mesa libre en barra',
    duration: '45 min',
    pricePerGuest: 45,
    description: 'Vuelo servido en mesa con ficha sensorial impresa y agua mineral para catar a tu ritmo.',
  },
];

const TIME_SLOTS = ['11:00', '15:00', '17:00', '18:30'] as const;

const GUEST_OPTIONS = [1, 2, 3, 4, 5, 6] as const;

const SPANISH_MONTHS: readonly string[] = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const ROMAN_NUMERALS = ['I', 'II', 'III'] as const;

const MAX_FLIGHT_BARS = 3;

const PERU_OUTLINE_PATH =
  'M 57 96 L 36 119 L 42 141 L 65 159 L 85 185 L 95 204 L 116 243 L 126 261 L 145 296 L 170 325 L 238 357 L 252 369 L 273 383 L 292 367 L 305 340 L 311 270 L 291 240 L 269 211 L 223 220 L 196 172 L 282 110 L 266 77 L 210 40 L 167 30 L 145 73 L 114 84 L 96 109 L 73 116 Z';

const ANDES_AXIS_PATH =
  'M 86 122 C 102 162, 128 205, 160 256 C 192 302, 232 332, 282 362';

/* -------------------------------------------------------------------------- */
/*  Pure Helpers (Zero Date / Zero Math.random)                               */
/* -------------------------------------------------------------------------- */

function getPairingForFlight(selectedBars: readonly ChocolateBar[]): PairingInfo {
  if (selectedBars.length === 0) {
    return {
      beverage: 'Infusión de cascarilla',
      temperature: '92 °C · 4 min',
      preparation: 'Prensa de vidrio con cáscara tostada de Piura',
      rationale:
        'Acompañamiento sugerido para abrir el paladar con dulzor suave antes de iniciar tu vuelo.',
      recommendedFormat: 'maridaje',
    };
  }

  const avgPercent =
    selectedBars.reduce((sum, bar) => sum + bar.percent, 0) / selectedBars.length;
  const floralCount = selectedBars.filter((bar) => bar.profileTag === 'floral').length;
  const intenseCount = selectedBars.filter((bar) => bar.profileTag === 'intenso').length;

  if (avgPercent < 71 || (floralCount >= 2 && intenseCount === 0)) {
    return {
      beverage: 'Infusión de cascarilla',
      temperature: '92 °C · 4 min',
      preparation: 'Cáscara de cacao blanco de Piura servida tibia o fría',
      rationale:
        'Su cuerpo ligero y aroma a cacao seco respeta las notas cítricas, florales y de aguaymanto sin cubrir la acidez fina.',
      recommendedFormat: 'cata-4',
    };
  }

  if (avgPercent <= 77) {
    return {
      beverage: 'Filtrado de origen (V60)',
      temperature: '93 °C · Ratio 1:16',
      preparation: 'Café lavado de altura de Villa Rica o La Convención',
      rationale:
        'Equilibra tabletas de 70%–75% y resalta el contraste mineral de la Sal de Maras junto con la fruta negra de Amazonas.',
      recommendedFormat: 'maridaje',
    };
  }

  return {
    beverage: 'Expreso corto de origen',
    temperature: '93 °C · 26 s',
    preparation: 'Extracción doble ristretto de tueste medio',
    rationale:
      'Sostiene la densidad de los cacaos 80%–85% y extiende el retrogusto de avellana tostada, especias y cacao puro.',
    recommendedFormat: 'maridaje',
  };
}

function formatIsoDateEs(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const monthName = SPANISH_MONTHS[monthIdx];
  if (!monthName || Number.isNaN(day) || day < 1 || day > 31) return iso;
  return `${day} de ${monthName} de ${year}`;
}

function buildDeterministicFolio(
  date: string,
  time: string,
  guests: number,
  formatId: TastingFormatId,
  guestName: string
): string {
  const compactDate = date.replaceAll('-', '').slice(2, 8) || '000000';
  const compactTime = time.replace(':', '');
  const formatCode = formatId === 'cata-4' ? 'C4' : formatId === 'maridaje' ? 'MC' : 'ML';
  const trimmed = guestName.trim().toUpperCase();
  const initials = trimmed
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] ?? '')
    .join('')
    .replace(/[^A-Z]/g, '');

  let checksum = 0;
  const seed = `${date}|${time}|${guests}|${formatId}|${trimmed}`;
  for (let i = 0; i < seed.length; i += 1) {
    checksum = (checksum * 31 + seed.charCodeAt(i)) % 97;
  }
  const suffix = `${String(checksum).padStart(2, '0')}`;
  return `EC-${compactDate}-${compactTime}-${formatCode}${guests}-${initials || 'CL'}${suffix}`;
}

/* -------------------------------------------------------------------------- */
/*  Subcomponents (Pure SVG Marks)                                            */
/* -------------------------------------------------------------------------- */

function CacaoEmblem({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      width="24"
      height="24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M14 2.5C19.2 6 22 10.1 22 14C22 17.9 19.2 22 14 25.5C8.8 22 6 17.9 6 14C6 10.1 8.8 6 14 2.5Z"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path d="M14 2.5V25.5" stroke="currentColor" strokeWidth="1" strokeOpacity="0.6" />
      <circle cx="11.2" cy="10.5" r="1.1" fill="currentColor" />
      <circle cx="11.2" cy="14" r="1.1" fill="currentColor" />
      <circle cx="11.2" cy="17.5" r="1.1" fill="currentColor" />
      <circle cx="16.8" cy="10.5" r="1.1" fill="currentColor" />
      <circle cx="16.8" cy="14" r="1.1" fill="currentColor" />
      <circle cx="16.8" cy="17.5" r="1.1" fill="currentColor" />
    </svg>
  );
}

const MONO_EASE = [0.22, 1, 0.36, 1] as const;

const TOPO_PEAKS = [
  { label: 'PIURA 340m', cx: 0.19, cy: 0.28, rx: 0.2, ry: 0.26, rings: 5, phase: 0.2, depth: 1.0 },
  { label: 'AMAZONAS 720m', cx: 0.52, cy: 0.22, rx: 0.24, ry: 0.28, rings: 5, phase: 1.7, depth: 0.75 },
  { label: 'SAN MARTÍN 410m', cx: 0.82, cy: 0.72, rx: 0.22, ry: 0.3, rings: 6, phase: 3.1, depth: 1.15 },
  { label: 'CUSCO 980m', cx: 0.34, cy: 0.84, rx: 0.26, ry: 0.28, rings: 6, phase: 4.5, depth: 0.85 },
] as const;

function TopographicContourCanvas({
  className,
  showLabels = true,
  density = 'full',
}: {
  className?: string;
  showLabels?: boolean;
  density?: 'full' | 'compact';
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = motionQuery.matches;
    let isVisible = true;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let startTime = performance.now();

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const computedMono = getComputedStyle(canvas).getPropertyValue('--font-mono').trim();
    const labelFont = `500 9.5px ${computedMono || 'ui-monospace, SFMono-Regular, Menlo, monospace'}`;

    const drawContours = (elapsedSec: number) => {
      if (width <= 0 || height <= 0) return;

      ctx.clearRect(0, 0, width, height);

      const px = pointerCurrent.x;
      const py = pointerCurrent.y;
      const lineCount = density === 'full' ? 14 : 10;
      const xStep = density === 'full' ? 18 : 14;
      const bandTop = -height * 0.06;
      const bandBottom = height * 1.06;
      const bandSpan = bandBottom - bandTop;

      // 1. Flowing Andean elevation isolines across the full dark cacao ground
      for (let i = 0; i < lineCount; i += 1) {
        const t = i / (lineCount - 1);
        const baseY = bandTop + t * bandSpan;
        const isMajor = i % 3 === 0;
        const depth = 0.35 + (i % 4) * 0.16;

        ctx.beginPath();
        ctx.strokeStyle = isMajor
          ? 'rgba(194, 155, 72, 0.18)'
          : 'rgba(239, 231, 217, 0.08)';
        ctx.lineWidth = isMajor ? 1 : 0.7;

        for (let x = -24; x <= width + 24; x += xStep) {
          const nx = x / Math.max(width, 1);
          const wave1 = Math.sin(nx * Math.PI * 2.1 + elapsedSec * 0.18 + i * 0.42) * 18;
          const wave2 = Math.cos(nx * Math.PI * 4.3 - elapsedSec * 0.11 + i * 0.65) * 8;
          const ridge =
            Math.sin((nx - 0.15) * Math.PI * 1.2) * (t - 0.5) * 26 +
            Math.exp(-Math.pow((nx - 0.28) / 0.22, 2)) * (t - 0.4) * -28 +
            Math.exp(-Math.pow((nx - 0.78) / 0.25, 2)) * (t - 0.55) * 24;
          const y = baseY + wave1 + wave2 + ridge + py * 12 * depth + Math.sin(nx * Math.PI) * px * 5 * depth;

          if (x === -24) {
            ctx.moveTo(x + px * 8 * depth, y);
          } else {
            ctx.lineTo(x + px * 8 * depth, y);
          }
        }
        ctx.stroke();
      }

      // 2. Concentric closed isoline rings around Peruvian cacao highland massifs
      const peaksToDraw = density === 'full' ? TOPO_PEAKS : TOPO_PEAKS.slice(0, 2);
      const ringSegments = 64;

      for (let pIdx = 0; pIdx < peaksToDraw.length; pIdx += 1) {
        const peak = peaksToDraw[pIdx];
        const centerX =
          peak.cx * width +
          Math.sin(elapsedSec * 0.14 + peak.phase) * 8 +
          px * 16 * peak.depth;
        const centerY =
          peak.cy * height +
          Math.cos(elapsedSec * 0.12 + peak.phase) * 6 +
          py * 12 * peak.depth;
        const maxRx = peak.rx * width;
        const maxRy = peak.ry * height;

        for (let r = 1; r <= peak.rings; r += 1) {
          const scale = r / peak.rings;
          const isMajorRing = r === 2 || r === peak.rings;
          ctx.beginPath();
          ctx.strokeStyle = isMajorRing
            ? 'rgba(194, 155, 72, 0.18)'
            : 'rgba(239, 231, 217, 0.08)';
          ctx.lineWidth = isMajorRing ? 0.95 : 0.65;

          for (let s = 0; s <= ringSegments; s += 1) {
            const angle = (s / ringSegments) * Math.PI * 2;
            const warp =
              1 +
              0.14 * Math.sin(angle * 3 + peak.phase + elapsedSec * 0.15 + r * 0.35) +
              0.08 * Math.cos(angle * 2 - peak.phase * 0.7 - elapsedSec * 0.11);
            const rx = maxRx * scale * warp;
            const ry = maxRy * scale * warp;
            const x = centerX + Math.cos(angle) * rx;
            const y = centerY + Math.sin(angle) * ry;
            if (s === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.closePath();
          ctx.stroke();
        }
      }

      // 3. Engraved elevation benchmark crosshairs & Peruvian origin coordinates
      if (showLabels) {
        const isNarrow = width < 640;
        const padX = isNarrow ? 16 : Math.max(24, (width - 1280) / 2 + 40);
        const midX = width * 0.545;

        const labelSpecs: readonly {
          text: string;
          x: number;
          y: number;
          align: CanvasTextAlign;
          depth: number;
        }[] = isNarrow
          ? [
              { text: 'PIURA 340m', x: padX, y: 20, align: 'left', depth: 0.6 },
              { text: 'AMAZONAS 720m', x: width - padX, y: 20, align: 'right', depth: 0.6 },
              { text: 'CUSCO 980m', x: padX, y: height - 18, align: 'left', depth: 0.6 },
              { text: 'SAN MARTÍN 410m', x: width - padX, y: height - 18, align: 'right', depth: 0.6 },
            ]
          : [
              { text: 'PIURA 340m', x: padX, y: Math.max(82, height * 0.145), align: 'left', depth: 0.7 },
              { text: 'AMAZONAS 720m', x: midX, y: Math.max(82, height * 0.145), align: 'right', depth: 0.9 },
              { text: 'CUSCO 980m', x: padX, y: Math.min(height - 20, height * 0.915), align: 'left', depth: 0.8 },
              { text: 'SAN MARTÍN 410m', x: midX, y: Math.min(height - 20, height * 0.915), align: 'right', depth: 0.65 },
            ];

        ctx.font = labelFont;
        ctx.textBaseline = 'middle';

        for (let i = 0; i < labelSpecs.length; i += 1) {
          const item = labelSpecs[i];
          const x = item.x + px * 7 * item.depth;
          const y = item.y + py * 5 * item.depth;
          const tickDir = item.align === 'left' ? 1 : -1;

          // Benchmark crosshair tick in muted harvest gold
          ctx.strokeStyle = 'rgba(194, 155, 72, 0.34)';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(x - 3.5, y);
          ctx.lineTo(x + 3.5, y);
          ctx.moveTo(x, y - 3.5);
          ctx.lineTo(x, y + 3.5);
          ctx.stroke();

          ctx.fillStyle = 'rgba(239, 231, 217, 0.30)';
          ctx.textAlign = item.align;
          ctx.fillText(item.text, x + tickDir * 10, y + 0.5);
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawContours(prefersReduced ? 0 : (performance.now() - startTime) / 1000);
    };

    const tick = (now: number) => {
      if (prefersReduced || !isVisible) {
        rafId = 0;
        return;
      }
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.045;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.045;
      drawContours((now - startTime) / 1000);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReduced || !isVisible || rafId !== 0) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (prefersReduced) return;
      const nx = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      pointerTarget.x = Math.max(-1, Math.min(1, nx));
      pointerTarget.y = Math.max(-1, Math.min(1, ny));
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReduced = event.matches;
      if (prefersReduced) {
        stopLoop();
        pointerCurrent.x = 0;
        pointerCurrent.y = 0;
        pointerTarget.x = 0;
        pointerTarget.y = 0;
        drawContours(0);
      } else {
        startTime = performance.now();
        startLoop();
      }
    };

    resize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(canvas);

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              isVisible = entry ? entry.isIntersecting : true;
              if (isVisible) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0 }
          )
        : null;
    intersectionObserver?.observe(canvas);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    motionQuery.addEventListener('change', handleMotionChange);
    startLoop();

    return () => {
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [density, showLabels]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className ?? ''}`}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Main Component                                                            */
/* -------------------------------------------------------------------------- */

export function ElCacaotalSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeRegionId, setActiveRegionId] = useState<RegionId>('piura');
  const [selectedBarIds, setSelectedBarIds] = useState<string[]>([
    'chulucanas-65',
    'juanjui-sal-75',
  ]);
  const [flightNotice, setFlightNotice] = useState<string | null>(null);

  const [formatId, setFormatId] = useState<TastingFormatId>('cata-4');
  const [guests, setGuests] = useState<number>(2);
  const [date, setDate] = useState<string>('2027-01-08');
  const [time, setTime] = useState<string>('17:00');
  const [guestName, setGuestName] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [voucher, setVoucher] = useState<VoucherData | null>(null);
  const [copiedFolio, setCopiedFolio] = useState(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress: pageScrollProgress } = useScroll();
  const smoothScrollScale = useSpring(pageScrollProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroMediaY = useTransform(heroScrollProgress, [0, 1], ['-4%', '7%']);
  const heroMediaScale = useTransform(heroScrollProgress, [0, 1], [1.08, 1.14]);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    if (shouldReduceMotion) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }, [shouldReduceMotion]);

  const activeRegion = useMemo(
    () => REGIONS.find((r) => r.id === activeRegionId) ?? REGIONS[0],
    [activeRegionId]
  );

  const flightBars = useMemo(() => {
    const selected = BARS.filter((bar) => selectedBarIds.includes(bar.id));
    return [...selected].sort((a, b) => a.percent - b.percent || a.price - b.price);
  }, [selectedBarIds]);

  const flightTotal = useMemo(
    () => flightBars.reduce((sum, bar) => sum + bar.price, 0),
    [flightBars]
  );

  const pairing = useMemo(() => getPairingForFlight(flightBars), [flightBars]);

  const selectedFormat = useMemo(
    () => TASTING_FORMATS.find((fmt) => fmt.id === formatId) ?? TASTING_FORMATS[0],
    [formatId]
  );

  const estimatedTastingTotal = selectedFormat.pricePerGuest * guests;

  function scrollToSection(id: string) {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleToggleBar(barId: string) {
    if (selectedBarIds.includes(barId)) {
      setFlightNotice(null);
      setSelectedBarIds((prev) => prev.filter((id) => id !== barId));
      return;
    }
    if (selectedBarIds.length >= MAX_FLIGHT_BARS) {
      setFlightNotice('Tu vuelo ya tiene 3 barras. Quita una para reemplazarla.');
      return;
    }
    setFlightNotice(null);
    setSelectedBarIds((prev) => [...prev, barId]);
  }

  function handleApplyPreset(preset: 'floral' | 'intenso') {
    setFlightNotice(null);
    if (preset === 'floral') {
      setSelectedBarIds(['chulucanas-65', 'chuncho-aguaymanto-70', 'bagua-72']);
    } else {
      setSelectedBarIds(['juanjui-sal-75', 'chuncho-reserva-80', 'juanjui-intenso-85']);
    }
  }

  function handleAddRegionBarToFlight(region: CacaoRegion) {
    setFlightNotice(null);
    setSelectedBarIds((prev) => {
      if (prev.includes(region.flagshipBarId)) {
        return prev;
      }
      if (prev.length >= MAX_FLIGHT_BARS) {
        return [...prev.slice(1), region.flagshipBarId];
      }
      return [...prev, region.flagshipBarId];
    });
    scrollToSection('vuelo');
  }

  function handleBookWithFlight() {
    setFormatId(pairing.recommendedFormat);
    setVoucher(null);
    scrollToSection('cata');
  }

  function handleSubmitBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedName = guestName.trim();
    if (cleanedName.length < 2) {
      setFormError('Escribe tu nombre para emitir el vale de cata.');
      return;
    }
    if (!date) {
      setFormError('Selecciona una fecha disponible en sala.');
      return;
    }
    setFormError(null);
    setCopiedFolio(false);
    setVoucher({
      folio: buildDeterministicFolio(date, time, guests, selectedFormat.id, cleanedName),
      format: selectedFormat,
      guests,
      date,
      time,
      guestName: cleanedName,
      totalSoles: selectedFormat.pricePerGuest * guests,
      attachedBars: flightBars,
      pairing: flightBars.length > 0 ? pairing : null,
    });
  }

  function handleCopyFolio() {
    if (!voucher) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(voucher.folio).catch(() => {});
    }
    setCopiedFolio(true);
  }

  const navItems: readonly { id: string; label: string }[] = [
    { id: 'terroir', label: 'Orígenes' },
    { id: 'vuelo', label: 'Vuelo' },
    { id: 'cata', label: 'Cata' },
    { id: 'casa', label: 'Casa' },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full overflow-x-clip bg-[#EFE7D9] text-[#201511] selection:bg-[#C29B48] selection:text-[#201511]"
        style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
      >
        {/* ------------------------------------------------------------------ */}
        {/*  1. Monograph Header                                               */}
        {/* ------------------------------------------------------------------ */}
        <header className="sticky top-0 z-40 border-b border-[#EFE7D9]/15 bg-[#201511]/95 text-[#EFE7D9] backdrop-blur-sm">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-10">
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('inicio');
              }}
              className="flex min-w-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C29B48]"
            >
              <CacaoEmblem className="h-6 w-6 shrink-0 text-[#C29B48]" />
              <div className="min-w-0 leading-none">
                <span
                  className="block truncate text-sm font-medium tracking-[0.22em] uppercase sm:text-base"
                  style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                >
                  EL CACAOTAL
                </span>
                <span
                  className="mt-1 block truncate text-[10px] tracking-[0.2em] text-[#C9BCAE] uppercase"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  JR. COLINA 111
                </span>
              </div>
            </a>

            <nav aria-label="Navegación principal" className="hidden items-center gap-8 md:flex">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className="text-xs tracking-[0.18em] text-[#EFE7D9]/80 uppercase transition-colors hover:text-[#C29B48] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C29B48]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('cata')}
                className="hidden cursor-pointer items-center gap-2 border border-[#C29B48] bg-[#C29B48] px-4 py-2 text-xs font-medium tracking-[0.14em] text-[#201511] uppercase transition-colors hover:border-[#EFE7D9] hover:bg-[#EFE7D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29B48] sm:inline-flex"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <span>Reservar cata</span>
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#EFE7D9]/25 text-[#EFE7D9] transition-colors hover:border-[#C29B48] hover:text-[#C29B48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29B48] md:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Delicate harvest-gold scroll-progress hairline */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1.5px] origin-left bg-[#C29B48]"
            style={{ scaleX: smoothScrollScale }}
          />

          <AnimatePresence initial={false}>
            {mobileMenuOpen && (
              <motion.div
                id="mobile-nav-drawer"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: MONO_EASE }}
                className="overflow-hidden border-t border-[#EFE7D9]/15 bg-[#19100D] md:hidden"
              >
                <div className="px-4 py-5">
                  <nav aria-label="Navegación móvil" className="flex flex-col divide-y divide-[#EFE7D9]/10">
                    {navItems.map((item, idx) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection(item.id);
                        }}
                        className="flex items-center justify-between py-3.5 text-xs tracking-[0.2em] text-[#EFE7D9] uppercase transition-colors hover:text-[#C29B48]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        <span>{item.label}</span>
                        <span className="text-[#C29B48]">0{idx + 1}</span>
                      </a>
                    ))}
                  </nav>
                  <button
                    type="button"
                    onClick={() => scrollToSection('cata')}
                    className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 bg-[#C29B48] px-4 py-3 text-xs font-medium tracking-[0.16em] text-[#201511] uppercase transition-colors hover:bg-[#EFE7D9]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>Reservar cata</span>
                    <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* ---------------------------------------------------------------- */}
          {/*  2. Full-Bleed Dark Editorial Hero                               */}
          {/* ---------------------------------------------------------------- */}
          <section
            ref={heroRef}
            id="inicio"
            className="relative flex min-h-[600px] w-full flex-col justify-between overflow-hidden bg-[#201511] text-[#EFE7D9] lg:min-h-[700px]"
          >
            {/* Upper hero canvas area with live Peruvian topographic isolines */}
            <div className="relative flex flex-1 flex-col justify-between">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
                <TopographicContourCanvas showLabels density="full" />
              </div>

              {/* Subtle botanical monograph frame header */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: MONO_EASE }}
                className="pointer-events-none relative z-10 mx-auto hidden w-full max-w-7xl px-6 pt-7 lg:block lg:px-10"
              >
                <div className="flex items-center justify-between border-t border-[#C29B48]/35 pt-3 text-[10px] tracking-[0.22em] text-[#C9BCAE] uppercase">
                  <span style={{ fontFamily: 'var(--font-mono), monospace' }}>
                    MONOGRAFÍA BOTÁNICA · THEOBROMA CACAO L.
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono), monospace' }}>
                    12°08′56″ S · 77°01′22″ O
                  </span>
                </div>
              </motion.div>

              <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-stretch gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-16">
                <div className="flex flex-col justify-center lg:col-span-7">
                  <motion.p
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, ease: MONO_EASE }}
                    className="mb-5 flex items-center gap-3 text-[11px] tracking-[0.22em] text-[#C29B48] uppercase"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span className="inline-block h-px w-8 bg-[#C29B48]" aria-hidden="true" />
                    <span>Barranco · Lima — Barra bean-to-bar</span>
                  </motion.p>

                  <motion.h1
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.08, ease: MONO_EASE }}
                    className="text-[2.6rem] leading-[1.03] font-normal tracking-[-0.02em] text-[#EFE7D9] sm:text-6xl lg:text-[4.25rem] xl:text-[4.85rem]"
                    style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                  >
                    Del grano nativo
                    <br />
                    <em className="font-normal text-[#C29B48] italic">a la barra</em>
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.16, ease: MONO_EASE }}
                    className="mt-6 max-w-xl text-base leading-relaxed text-[#EFE7D9]/85 sm:text-lg"
                  >
                    El Perú resguarda una biodiversidad única de cacao fino de aroma. Trabajamos por
                    cosecha directa junto a productores de Piura, Amazonas, Cusco y San Martín para
                    tostar, refinar y catar cada origen sin atajos.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.24, ease: MONO_EASE }}
                    className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
                  >
                    <button
                      type="button"
                      onClick={() => scrollToSection('terroir')}
                      className="inline-flex cursor-pointer items-center justify-center gap-2.5 bg-[#C29B48] px-6 py-3.5 text-xs font-medium tracking-[0.16em] text-[#201511] uppercase transition-colors hover:bg-[#EFE7D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29B48]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <span>Explorar terroir</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('vuelo')}
                      className="inline-flex cursor-pointer items-center justify-center gap-2.5 border border-[#EFE7D9]/45 bg-[#201511]/85 px-6 py-3.5 text-xs font-medium tracking-[0.16em] text-[#EFE7D9] uppercase transition-colors hover:border-[#C29B48] hover:text-[#C29B48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29B48]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <span>Armar vuelo de 3 barras</span>
                    </button>
                  </motion.div>
                </div>

                {/* High-contrast botanical specimen film plate with subtle scroll parallax */}
                <motion.figure
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.14, ease: MONO_EASE }}
                  className="flex flex-col border border-[#C29B48]/35 bg-[#19100D] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)] lg:col-span-5"
                >
                  <figcaption
                    className="flex items-center justify-between gap-2 border-b border-[#EFE7D9]/15 px-4 py-2.5 text-[10px] tracking-[0.18em] text-[#C9BCAE] uppercase"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span className="text-[#C29B48]">Lám. 01 · Filme</span>
                    <span>Cacao fino de aroma · Perú</span>
                  </figcaption>
                  <div className="relative flex-1 overflow-hidden bg-[#19100D]">
                    <motion.div
                      className="h-full w-full will-change-transform"
                      style={
                        shouldReduceMotion
                          ? undefined
                          : { y: heroMediaY, scale: heroMediaScale }
                      }
                    >
                      <video
                        ref={heroVideoRef}
                        src="/videos/demo-cacaotal.mp4"
                        poster="/images/projects/el-cacaotal.webp"
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        aria-label="Mazorca abierta de cacao fino de aroma peruano, granos tostados y tabletas de chocolate negro en movimiento"
                        className="aspect-[16/10] h-full w-full object-cover object-center lg:aspect-auto"
                      />
                    </motion.div>

                    {/* Delicate monograph framing corner registration ticks */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 border-t border-l border-[#C29B48]/75"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 border-t border-r border-[#C29B48]/75"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-[#C29B48]/75"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-2.5 bottom-2.5 h-3 w-3 border-r border-b border-[#C29B48]/75"
                    />
                  </div>
                  <div
                    className="flex items-center justify-between gap-2 border-t border-[#EFE7D9]/15 px-4 py-2 text-[10px] tracking-[0.16em] text-[#C9BCAE] uppercase"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span className="truncate">05°–13° S · Bosques nativos</span>
                    <span className="shrink-0 text-[#C29B48] tabular-nums">Loop · 06s</span>
                  </div>
                </motion.figure>
              </div>
            </div>

            {/* Specimen specification ledger anchored at hero base */}
            <div className="relative z-10 border-t border-[#EFE7D9]/18 bg-[#19100D]">
            <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-[#EFE7D9]/12 sm:divide-y-0 lg:grid-cols-4">
              <div className="px-4 py-4 sm:px-6 lg:px-8">
                <p
                  className="text-[10px] tracking-[0.18em] text-[#C9BCAE] uppercase"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Regiones activas
                </p>
                <p
                  className="mt-1 text-lg text-[#EFE7D9] tabular-nums"
                  style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                >
                  04 valles nativos
                </p>
              </div>
              <div className="px-4 py-4 sm:px-6 lg:px-8">
                <p
                  className="text-[10px] tracking-[0.18em] text-[#C9BCAE] uppercase"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Curva en barra
                </p>
                <p
                  className="mt-1 text-lg text-[#EFE7D9] tabular-nums"
                  style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                >
                  65% – 85% cacao
                </p>
              </div>
              <div className="px-4 py-4 sm:px-6 lg:px-8">
                <p
                  className="text-[10px] tracking-[0.18em] text-[#C9BCAE] uppercase"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Origen de cosecha
                </p>
                <p
                  className="mt-1 text-lg text-[#EFE7D9]"
                  style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                >
                  Trazabilidad directa
                </p>
              </div>
              <div className="px-4 py-4 sm:px-6 lg:px-8">
                <p
                  className="text-[10px] tracking-[0.18em] text-[#C9BCAE] uppercase"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Sala de cata
                </p>
                <p
                  className="mt-1 text-lg text-[#EFE7D9]"
                  style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                >
                  Jr. Colina 111
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  3. Interactive Peruvian Cacao Terroir Explorer                  */}
        {/* ---------------------------------------------------------------- */}
        <section id="terroir" className="scroll-mt-16 border-b border-[#201511]/15 bg-[#EFE7D9] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: MONO_EASE }}
              className="flex flex-col justify-between gap-6 border-b border-[#201511]/20 pb-8 lg:flex-row lg:items-end"
            >
              <div>
                <p
                  className="text-[11px] tracking-[0.22em] text-[#7A5B1A] uppercase"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Lámina 02 · Explorador de terroir peruano
                </p>
                <h2
                  className="mt-3 text-3xl leading-[1.1] font-normal tracking-[-0.02em] text-[#201511] sm:text-4xl lg:text-5xl"
                  style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                >
                  Cuatro valles, cuatro genéticas
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#4F3D34] sm:text-base">
                Selecciona una región o un pin sobre la lámina cartográfica para consultar su
                altitud, linaje genético, perfil de tueste y lectura sensorial.
              </p>
            </motion.div>

            {/* Region selector ledger tabs */}
            <div
              role="tablist"
              aria-label="Regiones cacaoteras del Perú"
              className="mt-8 grid grid-cols-1 border border-[#201511]/25 sm:grid-cols-2 lg:grid-cols-4"
            >
              {REGIONS.map((region, idx) => {
                const isActive = region.id === activeRegion.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    role="tab"
                    id={`tab-${region.id}`}
                    aria-selected={isActive}
                    aria-controls={`panel-${region.id}`}
                    onClick={() => setActiveRegionId(region.id)}
                    className={`relative cursor-pointer border-b border-[#201511]/15 px-4 py-4 text-left transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#C29B48] sm:border-r lg:border-b-0 lg:last:border-r-0 ${
                      isActive
                        ? 'bg-[#201511] text-[#EFE7D9]'
                        : 'bg-[#F5EFE4] text-[#201511] hover:bg-[#E6DCCB]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="terroir-active-tab-bar"
                        aria-hidden="true"
                        transition={{ duration: 0.35, ease: MONO_EASE }}
                        className="absolute top-0 right-0 left-0 h-[3px] bg-[#C29B48]"
                      />
                    )}
                    <div
                      className={`flex items-center justify-between text-[10px] tracking-[0.18em] uppercase ${
                        isActive ? 'text-[#C29B48]' : 'text-[#6B3826]'
                      }`}
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <span>0{idx + 1} · {region.department}</span>
                      <span className="tabular-nums">{region.cacaoPercent}%</span>
                    </div>
                    <p
                      className="mt-2 text-base font-medium leading-snug"
                      style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                    >
                      {region.label}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active botanical plate */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: MONO_EASE }}
              id={`panel-${activeRegion.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${activeRegion.id}`}
              className="mt-8 grid grid-cols-1 border border-[#201511]/25 bg-[#F5EFE4] lg:grid-cols-12"
            >
              {/* Left: Custom Peru elevation & region pin SVG schematic over live contours */}
              <div className="relative flex flex-col justify-between overflow-hidden border-b border-[#201511]/20 bg-[#201511] p-5 text-[#EFE7D9] sm:p-7 lg:col-span-5 lg:border-r lg:border-b-0">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 opacity-75">
                  <TopographicContourCanvas showLabels={false} density="compact" />
                </div>

                <div
                  className="relative z-10 flex items-center justify-between gap-2 border-b border-[#EFE7D9]/15 pb-3 text-[10px] tracking-[0.2em] text-[#C9BCAE] uppercase"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activeRegion.plateNumber}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.22, ease: MONO_EASE }}
                    >
                      {activeRegion.plateNumber}
                    </motion.span>
                  </AnimatePresence>
                  <span>ESQUEMA ALTITUDINAL · PERÚ</span>
                </div>

                <div className="relative z-10 my-4 w-full">
                  <svg
                    viewBox="0 0 360 448"
                    className="mx-auto block h-auto w-full max-w-[360px]"
                    role="img"
                    aria-label={`Mapa esquemático del Perú destacando ${activeRegion.label} a ${activeRegion.altitudeLabel}`}
                  >
                    {/* Latitude & longitude graticule */}
                    <g stroke="#EFE7D9" strokeOpacity="0.08" strokeWidth="0.75">
                      <line x1="34" y1="88" x2="326" y2="88" />
                      <line x1="34" y1="168" x2="326" y2="168" />
                      <line x1="34" y1="248" x2="326" y2="248" />
                      <line x1="34" y1="328" x2="326" y2="328" />
                      <line x1="100" y1="24" x2="100" y2="386" />
                      <line x1="180" y1="24" x2="180" y2="386" />
                      <line x1="260" y1="24" x2="260" y2="386" />
                    </g>

                    {/* Ocean label */}
                    <text
                      x="40"
                      y="290"
                      fill="#C9BCAE"
                      fillOpacity="0.45"
                      fontSize="8.5"
                      letterSpacing="2.2"
                      fontFamily="var(--font-mono), monospace"
                    >
                      OCÉANO
                    </text>
                    <text
                      x="40"
                      y="302"
                      fill="#C9BCAE"
                      fillOpacity="0.45"
                      fontSize="8.5"
                      letterSpacing="2.2"
                      fontFamily="var(--font-mono), monospace"
                    >
                      PACÍFICO
                    </text>

                    {/* Basin subtle note */}
                    <text
                      x="228"
                      y="165"
                      fill="#C9BCAE"
                      fillOpacity="0.38"
                      fontSize="8"
                      letterSpacing="1.8"
                      fontFamily="var(--font-mono), monospace"
                    >
                      AMAZONÍA
                    </text>

                    {/* Peru stylized botanical silhouette */}
                    <path
                      d={PERU_OUTLINE_PATH}
                      fill="#2D1E18"
                      fillOpacity="0.92"
                      stroke="#C29B48"
                      strokeOpacity="0.62"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />

                    {/* Andean ridge axis */}
                    <path
                      d={ANDES_AXIS_PATH}
                      fill="none"
                      stroke="#EFE7D9"
                      strokeOpacity="0.22"
                      strokeWidth="1"
                      strokeDasharray="3 4"
                    />

                    {/* Subtle Barranco / Lima reference marker */}
                    <g>
                      <rect
                        x="123"
                        y="258"
                        width="5"
                        height="5"
                        fill="none"
                        stroke="#EFE7D9"
                        strokeOpacity="0.55"
                        strokeWidth="1"
                      />
                      <text
                        x="115"
                        y="264"
                        textAnchor="end"
                        fill="#C9BCAE"
                        fillOpacity="0.7"
                        fontSize="7.5"
                        letterSpacing="1.2"
                        fontFamily="var(--font-mono), monospace"
                      >
                        LIMA
                      </text>
                    </g>

                    {/* Gliding crosshair reticle locked on active cacao origin */}
                    <motion.g
                      animate={{ x: activeRegion.svgX, y: activeRegion.svgY }}
                      transition={{ duration: 0.45, ease: MONO_EASE }}
                      className="pointer-events-none"
                    >
                      <circle
                        cx={0}
                        cy={0}
                        r="14"
                        fill="#C29B48"
                        fillOpacity="0.14"
                        stroke="#C29B48"
                        strokeOpacity="0.75"
                        strokeWidth="0.9"
                      />
                      <line x1={-18} y1={0} x2={-9} y2={0} stroke="#C29B48" strokeWidth="0.85" />
                      <line x1={9} y1={0} x2={18} y2={0} stroke="#C29B48" strokeWidth="0.85" />
                      <line x1={0} y1={-18} x2={0} y2={-9} stroke="#C29B48" strokeWidth="0.85" />
                      <line x1={0} y1={9} x2={0} y2={18} stroke="#C29B48" strokeWidth="0.85" />
                    </motion.g>

                    {/* All 4 cacao origin pins (clickable & keyboard focusable) */}
                    {REGIONS.map((region) => {
                      const isActive = region.id === activeRegion.id;
                      return (
                        <g
                          key={region.id}
                          role="button"
                          tabIndex={0}
                          aria-label={`Seleccionar región ${region.label}`}
                          onClick={() => setActiveRegionId(region.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setActiveRegionId(region.id);
                            }
                          }}
                          className="cursor-pointer outline-none"
                        >
                          <circle
                            cx={region.svgX}
                            cy={region.svgY}
                            r={isActive ? 5.2 : 3.6}
                            fill={isActive ? '#C29B48' : '#6B3826'}
                            stroke="#EFE7D9"
                            strokeWidth={isActive ? 1.4 : 1}
                          />
                          <text
                            x={region.svgX + region.labelDx}
                            y={region.svgY + region.labelDy}
                            textAnchor={region.labelAnchor}
                            fill={isActive ? '#EFE7D9' : '#C9BCAE'}
                            fillOpacity={isActive ? 1 : 0.72}
                            fontSize={isActive ? '9.5' : '8'}
                            fontWeight={isActive ? '600' : '400'}
                            letterSpacing="1"
                            fontFamily="var(--font-mono), monospace"
                          >
                            {region.shortName.toUpperCase()}
                          </text>
                        </g>
                      );
                    })}

                    {/* Elevation profile bar (0 - 1200 msnm) */}
                    <g transform="translate(0, 396)">
                      <line x1="34" y1="0" x2="326" y2="0" stroke="#EFE7D9" strokeOpacity="0.16" />
                      <text
                        x="34"
                        y="14"
                        fill="#C9BCAE"
                        fontSize="7.5"
                        letterSpacing="1.5"
                        fontFamily="var(--font-mono), monospace"
                      >
                        RANGO DE ALTITUD (MSNM)
                      </text>
                      <text
                        x="326"
                        y="14"
                        textAnchor="end"
                        fill="#C29B48"
                        fontSize="8"
                        fontWeight="600"
                        fontFamily="var(--font-mono), monospace"
                      >
                        {activeRegion.altitudeLabel}
                      </text>

                      {/* Baseline scale */}
                      <rect x="34" y="24" width="292" height="5" fill="#EFE7D9" fillOpacity="0.12" />
                      {REGIONS.map((region) => {
                        const xStart = 34 + (region.altitudeMin / 1200) * 292;
                        const xEnd = 34 + (region.altitudeMax / 1200) * 292;
                        return (
                          <rect
                            key={`elev-${region.id}`}
                            x={xStart}
                            y={24}
                            width={Math.max(xEnd - xStart, 10)}
                            height={5}
                            fill="#6B3826"
                            fillOpacity={0.65}
                          />
                        );
                      })}
                      {/* Smoothly gliding gold highlight window for active altitude band */}
                      <motion.rect
                        y={21}
                        height={11}
                        fill="#C29B48"
                        initial={false}
                        animate={{
                          x: 34 + (activeRegion.altitudeMin / 1200) * 292,
                          width: Math.max(
                            ((activeRegion.altitudeMax - activeRegion.altitudeMin) / 1200) * 292,
                            10
                          ),
                        }}
                        transition={{ duration: 0.45, ease: MONO_EASE }}
                      />
                      <g
                        fill="#C9BCAE"
                        fillOpacity="0.7"
                        fontSize="7.5"
                        fontFamily="var(--font-mono), monospace"
                      >
                        <text x="34" y="46">
                          0 m
                        </text>
                        <text x="180" y="46" textAnchor="middle">
                          600 m
                        </text>
                        <text x="326" y="46" textAnchor="end">
                          1 200 m
                        </text>
                      </g>
                    </g>
                  </svg>
                </div>

                <div
                  className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE7D9]/15 pt-3 text-[10px] tracking-[0.16em] text-[#C9BCAE] uppercase"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activeRegion.coordinatesLabel}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      transition={{ duration: 0.2, ease: MONO_EASE }}
                      className="tabular-nums"
                    >
                      {activeRegion.coordinatesLabel}
                    </motion.span>
                  </AnimatePresence>
                  <span>{activeRegion.valley}</span>
                </div>
              </div>

              {/* Right: High-contrast monograph specimen sheet & animated sensory bars */}
              <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-7 lg:p-10">
                <div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeRegion.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.26, ease: MONO_EASE }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#201511]/15 pb-5">
                        <div>
                          <p
                            className="text-[10px] tracking-[0.2em] text-[#7A5B1A] uppercase"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {activeRegion.valley}
                          </p>
                          <h3
                            className="mt-1.5 text-2xl font-normal text-[#201511] sm:text-3xl"
                            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                          >
                            {activeRegion.label}
                          </h3>
                          <p
                            className="mt-1 text-sm text-[#6B3826] italic"
                            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                          >
                            {activeRegion.botanicalNote}
                          </p>
                        </div>
                        <div className="border border-[#201511]/25 bg-[#EFE7D9] px-3.5 py-2 text-right">
                          <span
                            className="block text-[9px] tracking-[0.18em] text-[#5C473C] uppercase"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Cacao de referencia
                          </span>
                          <span
                            className="block text-2xl font-medium text-[#201511] tabular-nums"
                            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                          >
                            {activeRegion.cacaoPercent}%
                          </span>
                        </div>
                      </div>

                      <p className="mt-5 text-sm leading-relaxed text-[#3B2B23] sm:text-base">
                        {activeRegion.summary}
                      </p>

                      {/* Editorial specification table */}
                      <dl className="mt-6 grid grid-cols-1 border-t border-l border-[#201511]/18 sm:grid-cols-2">
                        <div className="border-r border-b border-[#201511]/18 p-3.5">
                          <dt
                            className="text-[10px] tracking-[0.18em] text-[#7A5B1A] uppercase"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Altitud
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-[#201511] tabular-nums">
                            {activeRegion.altitudeLabel}
                          </dd>
                        </div>
                        <div className="border-r border-b border-[#201511]/18 p-3.5">
                          <dt
                            className="text-[10px] tracking-[0.18em] text-[#7A5B1A] uppercase"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Variedad genética
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-[#201511]">
                            {activeRegion.geneticVariety}
                          </dd>
                        </div>
                        <div className="border-r border-b border-[#201511]/18 p-3.5">
                          <dt
                            className="text-[10px] tracking-[0.18em] text-[#7A5B1A] uppercase"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Perfil de tueste
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-[#201511]">
                            {activeRegion.roastProfile}{' '}
                            <span
                              className="text-xs font-normal text-[#5C473C] tabular-nums"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              ({activeRegion.roastCurve})
                            </span>
                          </dd>
                        </div>
                        <div className="border-r border-b border-[#201511]/18 p-3.5">
                          <dt
                            className="text-[10px] tracking-[0.18em] text-[#7A5B1A] uppercase"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Beneficio & cosecha
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-[#201511]">
                            {activeRegion.fermentation} · {activeRegion.harvestWindow}
                          </dd>
                        </div>
                      </dl>

                      {/* Tasting notes */}
                      <div className="mt-6">
                        <p
                          className="text-[10px] tracking-[0.2em] text-[#7A5B1A] uppercase"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Notas de cata percibidas
                        </p>
                        <ul className="mt-2.5 flex flex-wrap gap-2">
                          {activeRegion.tastingNotes.map((note, idx) => (
                            <motion.li
                              key={note}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.25, delay: idx * 0.04, ease: MONO_EASE }}
                              className="border border-[#6B3826]/40 bg-[#EFE7D9] px-3 py-1 text-xs font-medium text-[#201511]"
                            >
                              {note}
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Sensory meter bars — persistently mounted so widths glide smoothly on toggle */}
                  <div className="mt-7 border-t border-[#201511]/15 pt-6">
                    <div className="flex items-center justify-between">
                      <p
                        className="text-[10px] tracking-[0.2em] text-[#7A5B1A] uppercase"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Perfil sensorial (escala 1–10)
                      </p>
                      <span
                        className="text-[10px] tracking-[0.15em] text-[#5C473C] uppercase"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Cata de panel
                      </span>
                    </div>

                    <div className="mt-4 space-y-3">
                      {SENSORY_LABELS.map((item, idx) => {
                        const value = activeRegion.sensory[item.key];
                        return (
                          <div key={item.key} className="grid grid-cols-[106px_1fr_34px] items-center gap-3 sm:grid-cols-[120px_1fr_38px]">
                            <span
                              className="text-xs text-[#201511]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {item.label}
                            </span>
                            <div
                              className="relative h-2.5 w-full overflow-hidden bg-[#201511]/12"
                              role="meter"
                              aria-label={item.label}
                              aria-valuemin={0}
                              aria-valuemax={10}
                              aria-valuenow={value}
                            >
                              <motion.div
                                initial={false}
                                animate={{ width: `${value * 10}%` }}
                                transition={{
                                  duration: 0.55,
                                  delay: idx * 0.035,
                                  ease: MONO_EASE,
                                }}
                                className="relative h-full bg-[#6B3826]"
                              >
                                <span
                                  aria-hidden="true"
                                  className="absolute top-0 right-0 bottom-0 w-[2px] bg-[#C29B48]"
                                />
                              </motion.div>
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-px bg-[#F5EFE4]/80"
                              />
                            </div>
                            <span
                              className="text-right text-xs font-medium text-[#201511] tabular-nums"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              <AnimatePresence mode="wait">
                                <motion.span
                                  key={`${activeRegion.id}-${item.key}-${value}`}
                                  initial={{ opacity: 0, y: 3 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -3 }}
                                  transition={{ duration: 0.18, ease: MONO_EASE }}
                                  className="inline-block"
                                >
                                  {value}/10
                                </motion.span>
                              </AnimatePresence>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#201511]/15 pt-5">
                  <span
                    className="text-[11px] text-[#5C473C]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Cosecha trazable · {activeRegion.department}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddRegionBarToFlight(activeRegion)}
                    className="inline-flex cursor-pointer items-center gap-2 border border-[#201511] bg-[#201511] px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-[#EFE7D9] uppercase transition-colors hover:border-[#6B3826] hover:bg-[#6B3826] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29B48]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>Sumar al vuelo de cata</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  4. Interactive Sensory Flight Builder                           */}
        {/* ---------------------------------------------------------------- */}
        <section id="vuelo" className="scroll-mt-16 border-b border-[#EFE7D9]/15 bg-[#201511] py-16 text-[#EFE7D9] sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: MONO_EASE }}
              className="flex flex-col justify-between gap-6 border-b border-[#EFE7D9]/20 pb-8 lg:flex-row lg:items-end"
            >
              <div>
                <p
                  className="text-[11px] tracking-[0.22em] text-[#C29B48] uppercase"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Lámina 03 · Selector de cata en barra
                </p>
                <h2
                  className="mt-3 text-3xl leading-[1.1] font-normal tracking-[-0.02em] text-[#EFE7D9] sm:text-4xl lg:text-5xl"
                  style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                >
                  Arma tu vuelo de 3 barras
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#C9BCAE] sm:text-base">
                  Escoge hasta tres tabletas de origen peruano (65%–85%). Ordenamos tu secuencia de
                  menor a mayor intensidad y sugerimos el maridaje de bebida más equilibrado.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleApplyPreset('floral')}
                  className="cursor-pointer border border-[#EFE7D9]/30 px-3 py-2 text-[11px] tracking-[0.14em] text-[#EFE7D9] uppercase transition-colors hover:border-[#C29B48] hover:text-[#C29B48]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Ruta floral
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('intenso')}
                  className="cursor-pointer border border-[#EFE7D9]/30 px-3 py-2 text-[11px] tracking-[0.14em] text-[#EFE7D9] uppercase transition-colors hover:border-[#C29B48] hover:text-[#C29B48]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Ruta intensa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBarIds([]);
                    setFlightNotice(null);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#EFE7D9]/20 px-3 py-2 text-[11px] tracking-[0.14em] text-[#C9BCAE] uppercase transition-colors hover:border-[#EFE7D9]/60 hover:text-[#EFE7D9]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Limpiar</span>
                </button>
              </div>
            </motion.div>

            <AnimatePresence initial={false}>
              {flightNotice && (
                <motion.div
                  role="status"
                  aria-live="polite"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: MONO_EASE }}
                  className="mt-6 flex items-center justify-between gap-4 border border-[#C29B48] bg-[#2D1E18] px-4 py-3 text-xs text-[#EFE7D9]"
                >
                  <span>{flightNotice}</span>
                  <button
                    type="button"
                    onClick={() => setFlightNotice(null)}
                    aria-label="Cerrar aviso"
                    className="cursor-pointer text-[#C29B48] hover:text-[#EFE7D9]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Bar catalog */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                {BARS.map((bar) => {
                  const isSelected = selectedBarIds.includes(bar.id);
                  const orderIndex = flightBars.findIndex((b) => b.id === bar.id);
                  return (
                    <button
                      key={bar.id}
                      type="button"
                      onClick={() => handleToggleBar(bar.id)}
                      aria-pressed={isSelected}
                      className={`group flex h-full cursor-pointer flex-col justify-between border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29B48] ${
                        isSelected
                          ? 'border-[#C29B48] bg-[#2E1E17]'
                          : 'border-[#EFE7D9]/18 bg-[#261A15] hover:border-[#C29B48]/70'
                      }`}
                    >
                      <div>
                        <div
                          className="flex items-center justify-between gap-2 text-[10px] tracking-[0.18em] uppercase"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          <span className="text-[#C29B48]">
                            {bar.code} · {bar.originLabel}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 border px-2 py-0.5 ${
                              isSelected
                                ? 'border-[#C29B48] bg-[#C29B48] text-[#201511]'
                                : 'border-[#EFE7D9]/25 text-[#C9BCAE]'
                            }`}
                          >
                            {isSelected ? (
                              <>
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>Paso {ROMAN_NUMERALS[orderIndex]}</span>
                              </>
                            ) : (
                              <>
                                <Plus className="h-3 w-3" aria-hidden="true" />
                                <span>Elegir</span>
                              </>
                            )}
                          </span>
                        </div>

                        <div className="mt-4 flex items-baseline justify-between gap-3">
                          <h3
                            className="text-xl leading-tight font-normal text-[#EFE7D9]"
                            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                          >
                            {bar.name}
                          </h3>
                          <span
                            className="shrink-0 text-xl font-medium text-[#C29B48] tabular-nums"
                            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                          >
                            {bar.percent}%
                          </span>
                        </div>

                        {bar.inclusion && (
                          <p
                            className="mt-1.5 text-[11px] tracking-[0.14em] text-[#EFE7D9]/80 uppercase"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Inclusión: {bar.inclusion}
                          </p>
                        )}

                        <p className="mt-3 text-xs leading-relaxed text-[#C9BCAE]">
                          {bar.description}
                        </p>
                      </div>

                      <div className="mt-5">
                        <div className="flex flex-wrap gap-1.5">
                          {bar.notes.map((note) => (
                            <span
                              key={note}
                              className="border border-[#EFE7D9]/15 px-2 py-0.5 text-[11px] text-[#EFE7D9]/85"
                            >
                              {note}
                            </span>
                          ))}
                        </div>
                        <div
                          className="mt-4 flex items-center justify-between border-t border-[#EFE7D9]/12 pt-3 text-xs tabular-nums"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          <span className="text-[#C9BCAE]">{bar.weightGrams} g · Tableta</span>
                          <span className="font-medium text-[#EFE7D9]">S/ {bar.price}.00</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Sticky cream monograph flight summary folio */}
              <aside className="lg:col-span-5">
                <div className="border border-[#C29B48]/70 bg-[#EFE7D9] p-5 text-[#201511] sm:p-7 lg:sticky lg:top-24">
                  <div className="flex items-center justify-between border-b border-[#201511]/20 pb-4">
                    <div>
                      <p
                        className="text-[10px] tracking-[0.2em] text-[#7A5B1A] uppercase"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Orden sugerido de cata
                      </p>
                      <h3
                        className="mt-1 text-2xl font-normal"
                        style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                      >
                        Tu vuelo en barra
                      </h3>
                    </div>
                    <span
                      className="border border-[#201511] bg-[#201511] px-2.5 py-1 text-xs font-medium text-[#EFE7D9] tabular-nums"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {flightBars.length} / {MAX_FLIGHT_BARS}
                    </span>
                  </div>

                  {/* Ordered progression mild -> intense */}
                  <div className="mt-5 space-y-3">
                    {ROMAN_NUMERALS.map((roman, slotIdx) => {
                      const bar = flightBars[slotIdx];
                      if (!bar) {
                        return (
                          <div
                            key={roman}
                            className="flex items-center justify-between border border-dashed border-[#201511]/30 bg-[#F5EFE4]/60 px-4 py-3.5"
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#201511]/25 text-xs text-[#5C473C]"
                                style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                              >
                                {roman}
                              </span>
                              <span className="text-xs text-[#5C473C]">
                                Selecciona una barra adicional (65%–85%)
                              </span>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={bar.id}
                          className="flex items-start justify-between gap-3 border border-[#201511]/20 bg-[#F5EFE4] p-3.5"
                        >
                          <div className="flex min-w-0 items-start gap-3">
                            <span
                              className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#201511] text-xs font-medium text-[#C29B48]"
                              style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                            >
                              {roman}
                            </span>
                            <div className="min-w-0">
                              <p
                                className="truncate text-sm font-medium text-[#201511]"
                                style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                              >
                                {bar.name}
                              </p>
                              <p
                                className="mt-0.5 text-[11px] text-[#5C473C] tabular-nums"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                {bar.originLabel} · {bar.percent}%
                                {bar.inclusion ? ` · ${bar.inclusion}` : ''}
                              </p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span
                              className="text-xs font-medium text-[#201511] tabular-nums"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              S/ {bar.price}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleToggleBar(bar.id)}
                              aria-label={`Quitar ${bar.name} del vuelo`}
                              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center border border-[#201511]/20 text-[#5C473C] transition-colors hover:border-[#6B3826] hover:bg-[#6B3826] hover:text-[#EFE7D9]"
                            >
                              <Minus className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {flightBars.length >= 2 && (
                    <p
                      className="mt-3 text-[10px] tracking-[0.14em] text-[#5C473C] uppercase"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Progresión automática: más suave ({flightBars[0].percent}%) → más intenso (
                      {flightBars[flightBars.length - 1].percent}%)
                    </p>
                  )}

                  {/* Pairing recommendation */}
                  <div className="mt-6 border-t border-b border-[#201511]/20 py-5">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={pairing.beverage}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.24, ease: MONO_EASE }}
                        className="flex items-start gap-3"
                      >
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-[#6B3826]/40 bg-[#201511] text-[#C29B48]">
                          <Coffee className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p
                            className="text-[10px] tracking-[0.18em] text-[#7A5B1A] uppercase"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Maridaje recomendado
                          </p>
                          <h4
                            className="mt-0.5 text-lg font-medium text-[#201511]"
                            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                          >
                            {pairing.beverage}
                          </h4>
                          <p
                            className="mt-0.5 text-[11px] text-[#6B3826] tabular-nums"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {pairing.temperature} · {pairing.preparation}
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-[#3B2B23]">
                            {pairing.rationale}
                          </p>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Flight total */}
                  <div className="mt-5 flex items-baseline justify-between">
                    <div>
                      <p
                        className="text-[10px] tracking-[0.18em] text-[#5C473C] uppercase"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Total del vuelo ({flightBars.length}{' '}
                        {flightBars.length === 1 ? 'barra' : 'barras'})
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5C473C]">
                        Incluye agua mineral y ficha sensorial impresa.
                      </p>
                    </div>
                    <p
                      className="text-3xl font-medium text-[#201511] tabular-nums"
                      style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                    >
                      S/ {flightTotal.toFixed(2)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleBookWithFlight}
                    className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 bg-[#201511] px-5 py-3.5 text-xs font-medium tracking-[0.16em] text-[#EFE7D9] uppercase transition-colors hover:bg-[#6B3826] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29B48]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>Reservar este vuelo en sala</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  5. Interactive Barranco Tasting Room Booking                    */}
        {/* ---------------------------------------------------------------- */}
        <section id="cata" className="scroll-mt-16 bg-[#EFE7D9] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: MONO_EASE }}
              className="flex flex-col justify-between gap-6 border-b border-[#201511]/20 pb-8 lg:flex-row lg:items-end"
            >
              <div>
                <p
                  className="text-[11px] tracking-[0.22em] text-[#7A5B1A] uppercase"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Lámina 04 · Sala de cata Barranco
                </p>
                <h2
                  className="mt-3 text-3xl leading-[1.1] font-normal tracking-[-0.02em] text-[#201511] sm:text-4xl lg:text-5xl"
                  style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                >
                  Reserva tu mesa en barra
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#4F3D34] sm:text-base">
                Catas íntimas de uno a seis asistentes en Jr. Colina 111. Elige el formato, fecha y
                horario para emitir tu vale de sala al instante.
              </p>
            </motion.div>

            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Booking form */}
              <form
                onSubmit={handleSubmitBooking}
                noValidate
                className="space-y-7 border border-[#201511]/25 bg-[#F5EFE4] p-5 sm:p-8 lg:col-span-7"
              >
                {/* Format selector */}
                <fieldset>
                  <legend
                    className="text-[11px] tracking-[0.18em] text-[#7A5B1A] uppercase"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    1. Formato de experiencia
                  </legend>
                  <div className="mt-3 grid grid-cols-1 gap-3">
                    {TASTING_FORMATS.map((fmt) => {
                      const active = fmt.id === formatId;
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => setFormatId(fmt.id)}
                          aria-pressed={active}
                          className={`flex cursor-pointer flex-col justify-between gap-2 border p-4 text-left transition-colors sm:flex-row sm:items-center ${
                            active
                              ? 'border-[#201511] bg-[#201511] text-[#EFE7D9]'
                              : 'border-[#201511]/20 bg-[#EFE7D9] text-[#201511] hover:border-[#6B3826]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p
                              className="text-lg font-normal"
                              style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                            >
                              {fmt.name}
                            </p>
                            <p
                              className={`mt-1 text-xs leading-relaxed ${
                                active ? 'text-[#C9BCAE]' : 'text-[#4F3D34]'
                              }`}
                            >
                              {fmt.description}
                            </p>
                          </div>
                          <div
                            className="shrink-0 sm:pl-4 sm:text-right"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            <span
                              className={`block text-sm font-medium tabular-nums ${
                                active ? 'text-[#C29B48]' : 'text-[#201511]'
                              }`}
                            >
                              S/ {fmt.pricePerGuest}
                            </span>
                            <span
                              className={`block text-[10px] tracking-[0.12em] uppercase ${
                                active ? 'text-[#C9BCAE]' : 'text-[#5C473C]'
                              }`}
                            >
                              {fmt.duration} · p/p
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Guests & date */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <fieldset>
                    <legend
                      className="text-[11px] tracking-[0.18em] text-[#7A5B1A] uppercase"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      2. Asistentes (1–6)
                    </legend>
                    <div className="mt-3 grid grid-cols-6 border border-[#201511]/25">
                      {GUEST_OPTIONS.map((count) => {
                        const active = count === guests;
                        return (
                          <button
                            key={count}
                            type="button"
                            onClick={() => setGuests(count)}
                            aria-pressed={active}
                            aria-label={`${count} ${count === 1 ? 'persona' : 'personas'}`}
                            className={`h-11 cursor-pointer border-r border-[#201511]/20 text-sm font-medium tabular-nums transition-colors last:border-r-0 ${
                              active
                                ? 'bg-[#201511] text-[#C29B48]'
                                : 'bg-[#EFE7D9] text-[#201511] hover:bg-[#E6DCCB]'
                            }`}
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {count}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div>
                    <label
                      htmlFor="booking-date"
                      className="block text-[11px] tracking-[0.18em] text-[#7A5B1A] uppercase"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      3. Fecha
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="mt-3 h-11 w-full min-w-0 border border-[#201511]/25 bg-[#EFE7D9] px-3 text-base text-[#201511] tabular-nums focus:border-[#6B3826] focus:outline-none sm:text-sm"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    />
                  </div>
                </div>

                {/* Time slots */}
                <fieldset>
                  <legend
                    className="text-[11px] tracking-[0.18em] text-[#7A5B1A] uppercase"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    4. Turno en barra
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {TIME_SLOTS.map((slot) => {
                      const active = slot === time;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTime(slot)}
                          aria-pressed={active}
                          className={`flex h-11 cursor-pointer items-center justify-center border text-sm font-medium tabular-nums transition-colors ${
                            active
                              ? 'border-[#201511] bg-[#201511] text-[#C29B48]'
                              : 'border-[#201511]/25 bg-[#EFE7D9] text-[#201511] hover:border-[#6B3826]'
                          }`}
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Guest name */}
                <div>
                  <label
                    htmlFor="booking-name"
                    className="block text-[11px] tracking-[0.18em] text-[#7A5B1A] uppercase"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    5. Nombre para el vale
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    value={guestName}
                    onChange={(e) => {
                      setGuestName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="Ej. Valeria Mendoza"
                    autoComplete="name"
                    className="mt-3 h-11 w-full border border-[#201511]/25 bg-[#EFE7D9] px-3.5 text-base text-[#201511] placeholder:text-[#5C473C]/65 focus:border-[#6B3826] focus:outline-none sm:text-sm"
                  />
                  {formError && (
                    <p role="alert" className="mt-2 text-xs font-medium text-[#6B3826]">
                      {formError}
                    </p>
                  )}
                </div>

                {flightBars.length > 0 && (
                  <div className="border-t border-b border-[#201511]/15 py-3 text-xs text-[#4F3D34]">
                    <span
                      className="text-[10px] tracking-[0.16em] text-[#7A5B1A] uppercase"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Vuelo vinculado:{' '}
                    </span>
                    {flightBars.map((b) => `${b.originLabel} ${b.percent}%`).join(' → ')}
                  </div>
                )}

                <button
                  type="submit"
                  className="flex w-full cursor-pointer items-center justify-center gap-2.5 bg-[#201511] px-6 py-4 text-xs font-medium tracking-[0.18em] text-[#EFE7D9] uppercase transition-colors hover:bg-[#6B3826] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29B48]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  <span>Emitir vale de cata</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              {/* Right: Live preview ledger OR issued Voucher */}
              <div className="lg:col-span-5">
                <AnimatePresence mode="wait">
                  {voucher ? (
                    <motion.div
                      key={`voucher-${voucher.folio}`}
                      role="status"
                      aria-live="polite"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.32, ease: MONO_EASE }}
                      className="relative border-2 border-[#201511] bg-[#201511] p-6 text-[#EFE7D9] sm:p-8"
                    >
                    <div className="border border-[#C29B48]/55 p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-3 border-b border-[#EFE7D9]/20 pb-4">
                        <div className="flex items-center gap-2.5">
                          <CacaoEmblem className="h-6 w-6 shrink-0 text-[#C29B48]" />
                          <div>
                            <p
                              className="text-[10px] tracking-[0.2em] text-[#C29B48] uppercase"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              Vale de cata emitido
                            </p>
                            <p
                              className="text-lg tracking-[0.06em]"
                              style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                            >
                              Sala Barranco
                            </p>
                          </div>
                        </div>
                        <span
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center bg-[#C29B48] text-[#201511]"
                          aria-hidden="true"
                        >
                          <Check className="h-4 w-4" />
                        </span>
                      </div>

                      <div className="mt-5">
                        <p
                          className="text-[10px] tracking-[0.18em] text-[#C9BCAE] uppercase"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Folio de reserva
                        </p>
                        <p
                          className="mt-1 break-all text-base font-medium tracking-[0.08em] text-[#C29B48] tabular-nums sm:text-lg"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {voucher.folio}
                        </p>
                      </div>

                      <dl className="mt-5 space-y-3 border-t border-b border-dashed border-[#EFE7D9]/25 py-5 text-sm">
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-[#C9BCAE]">Titular</dt>
                          <dd className="text-right font-medium text-[#EFE7D9]">
                            {voucher.guestName}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-[#C9BCAE]">Experiencia</dt>
                          <dd className="text-right font-medium text-[#EFE7D9]">
                            {voucher.format.name}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-[#C9BCAE]">Fecha</dt>
                          <dd className="text-right text-[#EFE7D9]">
                            {formatIsoDateEs(voucher.date)}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-[#C9BCAE]">Turno</dt>
                          <dd
                            className="text-right text-[#EFE7D9] tabular-nums"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {voucher.time} h · {voucher.guests}{' '}
                            {voucher.guests === 1 ? 'persona' : 'personas'}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-[#C9BCAE]">Total estimado en sala</dt>
                          <dd
                            className="text-right text-lg font-medium text-[#C29B48] tabular-nums"
                            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                          >
                            S/ {voucher.totalSoles}.00
                          </dd>
                        </div>
                      </dl>

                      {voucher.attachedBars.length > 0 && (
                        <div className="mt-4 border-b border-[#EFE7D9]/15 pb-4 text-xs">
                          <p
                            className="text-[10px] tracking-[0.18em] text-[#C29B48] uppercase"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Secuencia adjunta
                          </p>
                          <p className="mt-1.5 text-[#EFE7D9]/90">
                            {voucher.attachedBars
                              .map((bar) => `${bar.name} (${bar.percent}%)`)
                              .join(' · ')}
                          </p>
                          {voucher.pairing && (
                            <p className="mt-1 text-[#C9BCAE]">
                              Maridaje sugerido: {voucher.pairing.beverage}
                            </p>
                          )}
                        </div>
                      )}

                      <p className="mt-4 text-xs leading-relaxed text-[#C9BCAE]">
                        Jr. Colina 111, Barranco. Sugerimos llegar 10 minutos antes. Este vale es
                        una demostración interactiva y no genera ningún cargo real.
                      </p>

                      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                        <button
                          type="button"
                          onClick={handleCopyFolio}
                          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 border border-[#C29B48] px-3 py-2.5 text-[11px] font-medium tracking-[0.14em] text-[#C29B48] uppercase transition-colors hover:bg-[#C29B48] hover:text-[#201511]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {copiedFolio ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Folio copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copiar folio</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setVoucher(null)}
                          className="inline-flex flex-1 cursor-pointer items-center justify-center border border-[#EFE7D9]/30 px-3 py-2.5 text-[11px] tracking-[0.14em] text-[#EFE7D9] uppercase transition-colors hover:border-[#EFE7D9]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Editar reserva
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="booking-preview"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: MONO_EASE }}
                    className="flex h-full flex-col justify-between border border-[#201511]/25 bg-[#F5EFE4] p-6 sm:p-8"
                  >
                    <div>
                      <p
                        className="text-[10px] tracking-[0.2em] text-[#7A5B1A] uppercase"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Resumen previo
                      </p>
                      <h3
                        className="mt-2 text-2xl font-normal text-[#201511]"
                        style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                      >
                        {selectedFormat.name}
                      </h3>

                      <dl className="mt-6 space-y-3 border-t border-b border-[#201511]/15 py-5 text-sm">
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-[#5C473C]">Fecha</dt>
                          <dd className="text-right font-medium text-[#201511]">
                            {formatIsoDateEs(date)}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-[#5C473C]">Turno</dt>
                          <dd
                            className="font-medium text-[#201511] tabular-nums"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {time} h
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-[#5C473C]">Asistentes</dt>
                          <dd className="font-medium text-[#201511] tabular-nums">
                            {guests} {guests === 1 ? 'persona' : 'personas'}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-[#5C473C]">Duración</dt>
                          <dd className="font-medium text-[#201511]">{selectedFormat.duration}</dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4 pt-2">
                          <dt
                            className="text-[11px] tracking-[0.16em] text-[#7A5B1A] uppercase"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Total estimado
                          </dt>
                          <dd
                            className="text-3xl font-medium text-[#201511] tabular-nums"
                            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                          >
                            S/ {estimatedTastingTotal}.00
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-6 space-y-3">
                        <p
                          className="text-[10px] tracking-[0.18em] text-[#7A5B1A] uppercase"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Notas de sala
                        </p>
                        <ul className="space-y-2 text-xs leading-relaxed text-[#4F3D34]">
                          <li className="flex items-start gap-2.5">
                            <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#6B3826]" aria-hidden="true" />
                            <span>
                              Evita perfumes intensos o café cargado treinta minutos antes de la
                              cata guiada.
                            </span>
                          </li>
                          <li className="flex items-start gap-2.5">
                            <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#6B3826]" aria-hidden="true" />
                            <span>
                              Pago directo en barra al finalizar; cambios sin penalidad hasta 3
                              horas antes.
                            </span>
                          </li>
                          <li className="flex items-start gap-2.5">
                            <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#6B3826]" aria-hidden="true" />
                            <span>
                              Las tabletas están disponibles para llevar luego de la degustación.
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div
                      className="mt-8 border-t border-[#201511]/15 pt-4 text-[11px] text-[#5C473C]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Jr. Colina 111 · Barranco, Lima
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ------------------------------------------------------------------ */}
      {/*  6. Monograph Footer                                               */}
      {/* ------------------------------------------------------------------ */}
      <footer id="casa" className="scroll-mt-16 bg-[#201511] pt-16 pb-24 text-[#EFE7D9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 border-b border-[#EFE7D9]/18 pb-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <CacaoEmblem className="h-7 w-7 text-[#C29B48]" />
                <div>
                  <p
                    className="text-lg tracking-[0.2em] uppercase"
                    style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                  >
                    EL CACAOTAL
                  </p>
                  <p
                    className="text-[10px] tracking-[0.2em] text-[#C9BCAE] uppercase"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Cacao fino de aroma · Perú
                  </p>
                </div>
              </div>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#C9BCAE]">
                Barra de chocolate peruano bean-to-bar y archivo sensorial de cacao nativo.
                Trazabilidad directa con pequeños productores de Piura, Amazonas, Cusco y San
                Martín.
              </p>
            </div>

            <div className="md:col-span-4">
              <p
                className="flex items-center gap-2 text-[10px] tracking-[0.2em] text-[#C29B48] uppercase"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Horario de barra</span>
              </p>
              <p className="mt-4 text-sm leading-7 text-[#EFE7D9] tabular-nums">
                Lun–Sáb 09:00–20:00
                <br />
                Dom 14:00–20:00
              </p>
            </div>

            <div className="md:col-span-3">
              <p
                className="flex items-center gap-2 text-[10px] tracking-[0.2em] text-[#C29B48] uppercase"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Casa Barranco</span>
              </p>
              <p className="mt-4 text-sm leading-7 text-[#EFE7D9]">
                Jr. Colina 111
                <br />
                Barranco, Lima
              </p>
              <div
                className="mt-5 flex flex-wrap gap-4 text-[10px] tracking-[0.18em] text-[#C9BCAE] uppercase"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <a href="#terroir" className="hover:text-[#C29B48]">
                  Orígenes
                </a>
                <a href="#vuelo" className="hover:text-[#C29B48]">
                  Vuelo
                </a>
                <a href="#cata" className="hover:text-[#C29B48]">
                  Cata
                </a>
              </div>
            </div>
          </div>

          <div
            className="mt-8 flex flex-col items-start justify-between gap-3 text-[11px] tracking-[0.12em] text-[#C9BCAE] sm:flex-row sm:items-center"
            style={{ fontFamily: 'var(--font-mono), monospace' }}
          >
            <p>Concepto de rediseño funcional — Caso de estudio de portafolio</p>
            <p className="text-[#C29B48]/90 uppercase">Lámina 05 · El Cacaotal</p>
          </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default ElCacaotalSite;
