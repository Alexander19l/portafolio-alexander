'use client';

import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Menu,
  MoveHorizontal,
  Ruler,
  ShieldCheck,
  X,
} from 'lucide-react';

type FurnitureId = 'mesa' | 'credenza' | 'escritorio' | 'librero';
type WoodId = 'nogal' | 'cedro' | 'shihuahuaco' | 'tornillo';
type FinishId = 'aceite' | 'barniz' | 'laca' | 'cera';
type BlueprintView = 'alzado' | 'planta';

interface FurnitureSpec {
  id: FurnitureId;
  code: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  basePrice: number;
  pricePerCm: number;
  baseWeeks: number;
  defaultLength: number;
  heightCm: number;
  depthCm: number;
  topThicknessCm: number;
  structureNote: string;
}

interface WoodSpecies {
  id: WoodId;
  code: string;
  label: string;
  latinName: string;
  origin: string;
  hardness: string;
  jankaLbf: string;
  grainNote: string;
  priceMultiplier: number;
  extraWeeks: number;
  dryingNote: string;
  baseHex: string;
  midHex: string;
  darkHex: string;
  highlightHex: string;
}

interface FinishOption {
  id: FinishId;
  label: string;
  sheenLabel: string;
  note: string;
  priceMultiplier: number;
  extraWeeks: number;
  sheenOpacity: number;
  tintHex: string;
}

interface InquiryRecord {
  folio: string;
  name: string;
  contact: string;
  district: string;
  service: string;
  note: string;
  summary: string;
}

interface ChapterItem {
  numeral: string;
  href: string;
  title: string;
  subtitle: string;
}

const EASE_MUSEUM = [0.22, 1, 0.36, 1] as const;

const CHAPTER_INDEX: readonly ChapterItem[] = [
  {
    numeral: 'I',
    href: '#oficio',
    title: 'Oficio',
    subtitle: 'Origen & maderas',
  },
  {
    numeral: 'II',
    href: '#configurador',
    title: 'Configurador',
    subtitle: 'Plano CAD & precio',
  },
  {
    numeral: 'III',
    href: '#restauracion',
    title: 'Restauración',
    subtitle: 'Archivo antes / después',
  },
  {
    numeral: 'IV',
    href: '#proceso',
    title: 'Proceso',
    subtitle: 'Taller & garantía',
  },
] as const;

const FURNITURE_TYPES: readonly FurnitureSpec[] = [
  {
    id: 'mesa',
    code: 'MES',
    label: 'Mesa de comedor',
    shortLabel: 'Mesa',
    subtitle: 'Tablero macizo de cantos vivos o rectos',
    basePrice: 3400,
    pricePerCm: 14,
    baseWeeks: 4.5,
    defaultLength: 220,
    heightCm: 76,
    depthCm: 98,
    topThicknessCm: 4.2,
    structureNote: 'Ensamble caja y espiga pasante con cuña',
  },
  {
    id: 'credenza',
    code: 'CRD',
    label: 'Credenza / Aparador',
    shortLabel: 'Credenza',
    subtitle: 'Almacenaje bajo con frentes en veta continua',
    basePrice: 3200,
    pricePerCm: 15,
    baseWeeks: 5.0,
    defaultLength: 200,
    heightCm: 78,
    depthCm: 46,
    topThicknessCm: 2.8,
    structureNote: 'Puertas con bisagra oculta y fondos entablonados',
  },
  {
    id: 'escritorio',
    code: 'ESC',
    label: 'Escritorio de estudio',
    shortLabel: 'Escritorio',
    subtitle: 'Superficie despejada y cajonería de ajuste fino',
    basePrice: 2600,
    pricePerCm: 11,
    baseWeeks: 4.0,
    defaultLength: 160,
    heightCm: 75,
    depthCm: 70,
    topThicknessCm: 3.2,
    structureNote: 'Cajones en cola de milano con guías de madera',
  },
  {
    id: 'librero',
    code: 'LIB',
    label: 'Librero de piso a techo',
    shortLabel: 'Librero',
    subtitle: 'Arquitectura vertical modular con cornisa',
    basePrice: 4400,
    pricePerCm: 20,
    baseWeeks: 6.0,
    defaultLength: 240,
    heightCm: 240,
    depthCm: 34,
    topThicknessCm: 3.0,
    structureNote: 'Repisas regulables de 30 mm con zócalo nivelador',
  },
] as const;

const WOOD_SPECIES: readonly WoodSpecies[] = [
  {
    id: 'nogal',
    code: 'NG',
    label: 'Nogal Peruano',
    latinName: 'Juglans neotropica',
    origin: 'Chanchamayo & Cajamarca',
    hardness: 'Media-alta · 1,010 lbf',
    jankaLbf: '1,010 lbf',
    grainNote: 'Veta chocolate profunda con reflejos cálidos y poro fino.',
    priceMultiplier: 1.45,
    extraWeeks: 1.0,
    dryingNote: 'Estabilizado 9 meses a la sombra + horno',
    baseHex: '#6E4731',
    midHex: '#503222',
    darkHex: '#331E13',
    highlightHex: '#A67856',
  },
  {
    id: 'cedro',
    code: 'CD',
    label: 'Cedro',
    latinName: 'Cedrela odorata',
    origin: 'Loreto & Ucayali · Manejo certificado',
    hardness: 'Media-baja · 640 lbf',
    jankaLbf: '640 lbf',
    grainNote: 'Tono rojizo aromático, noble para tallado y restauración.',
    priceMultiplier: 1.22,
    extraWeeks: 0.5,
    dryingNote: 'Excelente estabilidad frente a la humedad limeña',
    baseHex: '#9A5738',
    midHex: '#7A4127',
    darkHex: '#522815',
    highlightHex: '#C68962',
  },
  {
    id: 'shihuahuaco',
    code: 'SH',
    label: 'Shihuahuaco',
    latinName: 'Dipteryx micrantha',
    origin: 'Madre de Dios · Origen trazable',
    hardness: 'Muy alta · 2,160 lbf',
    jankaLbf: '2,160 lbf',
    grainNote: 'Densidad excepcional, veta entrecruzada color ámbar tostado.',
    priceMultiplier: 1.62,
    extraWeeks: 1.5,
    dryingNote: 'Secado lento controlado para máxima dureza',
    baseHex: '#8C5C34',
    midHex: '#6B4323',
    darkHex: '#442813',
    highlightHex: '#C08E5A',
  },
  {
    id: 'tornillo',
    code: 'TR',
    label: 'Tornillo',
    latinName: 'Cedrelinga cateniformis',
    origin: 'Selva Central · Junín & Pasco',
    hardness: 'Media · 900 lbf',
    jankaLbf: '900 lbf',
    grainNote: 'Rubio dorado sereno con grano recto y gran calidez diaria.',
    priceMultiplier: 1.0,
    extraWeeks: 0,
    dryingNote: 'Humedad objetivo 11–12% para la costa',
    baseHex: '#B38554',
    midHex: '#93683B',
    darkHex: '#614122',
    highlightHex: '#D8B382',
  },
] as const;

const FINISH_OPTIONS: readonly FinishOption[] = [
  {
    id: 'aceite',
    label: 'Aceite natural mate',
    sheenLabel: 'Mate sedoso',
    note: 'Tacto vivo al poro; fácil renovación localizada.',
    priceMultiplier: 1.0,
    extraWeeks: 0,
    sheenOpacity: 0.08,
    tintHex: '#8A623B',
  },
  {
    id: 'barniz',
    label: 'Barniz miel satinado',
    sheenLabel: 'Satinado cálido',
    note: 'Realce dorado y alta resistencia al uso cotidiano.',
    priceMultiplier: 1.06,
    extraWeeks: 0.5,
    sheenOpacity: 0.24,
    tintHex: '#B3824A',
  },
  {
    id: 'laca',
    label: 'Laca de poro abierto',
    sheenLabel: 'Semimate técnico',
    note: 'Barrera uniforme contra manchas en comedores y estudios.',
    priceMultiplier: 1.09,
    extraWeeks: 1.0,
    sheenOpacity: 0.16,
    tintHex: '#7A593A',
  },
  {
    id: 'cera',
    label: 'Cera de abeja artesanal',
    sheenLabel: 'Brillo de paño',
    note: 'Bruñido manual tradicional ideal para piezas de colección.',
    priceMultiplier: 1.04,
    extraWeeks: 0.5,
    sheenOpacity: 0.2,
    tintHex: '#C99C5D',
  },
] as const;

const LIMA_DISTRICTS: readonly string[] = [
  'Barranco',
  'Miraflores',
  'San Isidro',
  'Surco',
  'La Molina',
  'San Borja',
  'Otro distrito de Lima',
] as const;

const WORKSHOP_STEPS = [
  {
    roman: 'I',
    num: '01',
    title: 'Selección de tabla',
    detail:
      'Elegimos tablones consecutivos de la misma troza para lograr continuidad cromática y lectura serena de la veta.',
    meta: 'Lote trazable · Barranco',
  },
  {
    roman: 'II',
    num: '02',
    title: 'Secado & ensamble',
    detail:
      'Aclimatamos la madera a la humedad costera de Lima antes de labrar uniones de caja, espiga y cola de milano.',
    meta: '11–12% humedad objetivo',
  },
  {
    roman: 'III',
    num: '03',
    title: 'Acabado a mano',
    detail:
      'Lijado progresivo hasta grano 400 y manos finas de aceite, barniz miel o cera frotadas con paño sin selladores plásticos.',
    meta: 'Poro abierto y reparable',
  },
  {
    roman: 'IV',
    num: '04',
    title: 'Entrega & garantía',
    detail:
      'Instalación nivelada en tu domicilio, frasco de mantenimiento y 15 años de respaldo estructural desde nuestro taller.',
    meta: 'Garantía escrita · 15 años',
  },
] as const;

const LENGTH_TICKS = [120, 180, 240, 300] as const;

function formatPEN(amount: number): string {
  return `S/ ${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

function roundToHundred(amount: number): number {
  return Math.round(amount / 100) * 100;
}

function getEffectiveDepth(furniture: FurnitureSpec, lengthCm: number): number {
  if (furniture.id !== 'mesa') return furniture.depthCm;
  if (lengthCm <= 160) return 90;
  if (lengthCm <= 210) return 96;
  return 102;
}

function getCapacityLabel(furnitureId: FurnitureId, lengthCm: number): string {
  if (furnitureId === 'mesa') {
    if (lengthCm <= 140) return '4 personas';
    if (lengthCm <= 170) return '4 – 6 personas';
    if (lengthCm <= 210) return '6 – 8 personas';
    if (lengthCm <= 260) return '8 – 10 personas';
    return '10 – 12 personas';
  }
  if (furnitureId === 'credenza') {
    if (lengthCm <= 150) return '2 puertas · 2 niveles';
    if (lengthCm <= 210) return '3 puertas · 2 niveles';
    if (lengthCm <= 260) return '4 puertas · 2 niveles';
    return '5 puertas · 2 niveles';
  }
  if (furnitureId === 'escritorio') {
    if (lengthCm <= 160) return '2 cajones frontales';
    if (lengthCm <= 230) return '3 cajones frontales';
    return '4 cajones + pasacables';
  }
  if (lengthCm <= 160) return '2 cuerpos verticales';
  if (lengthCm <= 210) return '3 cuerpos verticales';
  if (lengthCm <= 260) return '4 cuerpos verticales';
  return '5 cuerpos verticales';
}

function getBayCount(furnitureId: FurnitureId, lengthCm: number): number {
  if (furnitureId === 'credenza') {
    if (lengthCm <= 150) return 2;
    if (lengthCm <= 210) return 3;
    if (lengthCm <= 260) return 4;
    return 5;
  }
  if (furnitureId === 'escritorio') {
    if (lengthCm <= 160) return 2;
    if (lengthCm <= 230) return 3;
    return 4;
  }
  if (lengthCm <= 160) return 2;
  if (lengthCm <= 210) return 3;
  if (lengthCm <= 260) return 4;
  return 5;
}

function JoineryEmblem() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="1.5" y="1.5" width="29" height="29" stroke="#D4B07A" strokeWidth="1" strokeOpacity="0.6" />
      <rect x="4" y="4" width="24" height="24" stroke="#D4B07A" strokeWidth="0.85" />
      <path d="M4 11.5H12L14.5 9V23L12 20.5H4" stroke="#F3EFE6" strokeWidth="1.05" />
      <path d="M28 11.5H20L17.5 9V23L20 20.5H28" stroke="#D4B07A" strokeWidth="1.15" />
      <line x1="16" y1="4" x2="16" y2="28" stroke="#D4B07A" strokeWidth="0.65" strokeOpacity="0.45" />
    </svg>
  );
}

function CornerBrackets({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      <span className="absolute top-0 left-0 h-3.5 w-3.5 border-t border-l border-[#D4B07A]/75" />
      <span className="absolute top-0 right-0 h-3.5 w-3.5 border-t border-r border-[#D4B07A]/75" />
      <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b border-l border-[#D4B07A]/75" />
      <span className="absolute right-0 bottom-0 h-3.5 w-3.5 border-r border-b border-[#D4B07A]/75" />
    </div>
  );
}

function WoodGrainSwatch({ wood }: { wood: WoodSpecies }) {
  const patternId = `el-arte-swatch-${wood.id}`;
  return (
    <svg
      viewBox="0 0 120 42"
      className="block h-10 w-full border border-[#D4B07A]/30"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={`${patternId}-bg`} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0%" stopColor={wood.baseHex} />
          <stop offset="48%" stopColor={wood.midHex} />
          <stop offset="100%" stopColor={wood.darkHex} />
        </linearGradient>
      </defs>
      <rect width="120" height="42" fill={`url(#${patternId}-bg)`} />
      <path
        d="M0 6 C 28 3, 52 10, 82 6 S 108 4, 120 7"
        fill="none"
        stroke={wood.darkHex}
        strokeWidth="1.4"
        strokeOpacity="0.48"
      />
      <path
        d="M0 12 C 26 15, 58 9, 86 14 S 110 11, 120 13"
        fill="none"
        stroke={wood.highlightHex}
        strokeWidth="0.9"
        strokeOpacity="0.38"
      />
      <path
        d="M0 19 C 34 15, 62 24, 92 18 S 112 20, 120 19"
        fill="none"
        stroke={wood.darkHex}
        strokeWidth="1.8"
        strokeOpacity="0.42"
      />
      <path
        d="M0 26 C 22 30, 52 22, 84 27 S 108 25, 120 28"
        fill="none"
        stroke={wood.highlightHex}
        strokeWidth="1.0"
        strokeOpacity="0.36"
      />
      <path
        d="M0 33 C 30 30, 56 37, 88 33 S 110 35, 120 32"
        fill="none"
        stroke={wood.darkHex}
        strokeWidth="1.5"
        strokeOpacity="0.44"
      />
      <path
        d="M0 39 C 32 37, 68 41, 120 38"
        fill="none"
        stroke={wood.highlightHex}
        strokeWidth="0.7"
        strokeOpacity="0.28"
      />
    </svg>
  );
}

interface BlueprintProps {
  furniture: FurnitureSpec;
  wood: WoodSpecies;
  finish: FinishOption;
  lengthCm: number;
  depthCm: number;
  view: BlueprintView;
}

function FurnitureBlueprint({
  furniture,
  wood,
  finish,
  lengthCm,
  depthCm,
  view,
}: BlueprintProps) {
  const vbW = 640;
  const vbH = 310;
  const centerX = 296;
  const floorY = 248;

  const isTall = furniture.id === 'librero' && view === 'alzado';
  const maxDrawW = 420;
  const pxPerCm = view === 'alzado' && isTall ? 0.88 : maxDrawW / 300;
  const drawW = Math.max(120 * pxPerCm, lengthCm * pxPerCm);
  const left = centerX - drawW / 2;
  const right = centerX + drawW / 2;
  const bays = getBayCount(furniture.id, lengthCm);

  const heightScale = isTall ? 0.76 : 1.72;
  const drawH = furniture.heightCm * heightScale;
  const topY = floorY - drawH;
  const depthDraw = view === 'planta' ? Math.max(46, depthCm * 1.25) : 0;
  const planTop = 152 - depthDraw / 2;
  const planBottom = 152 + depthDraw / 2;

  const dimLineY = floorY + 32;
  const planDimY = planBottom + 36;

  // Deep emerald museum CAD plate with champagne brass & ivory drafting lines
  const plateBg = '#111D17';
  const brass = '#D4B07A';
  const ivory = '#F3EFE6';

  const woodFillId = `el-arte-bp-wood-${wood.id}`;
  const sheenId = `el-arte-bp-sheen-${finish.id}`;

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      className="block h-auto w-full"
      role="img"
      aria-label={`Plano a escala de ${furniture.label} de ${lengthCm} cm en ${wood.label}`}
    >
      <defs>
        <pattern id="el-arte-bp-subgrid" width="8" height="8" patternUnits="userSpaceOnUse">
          <path
            d="M 8 0 L 0 0 0 8"
            fill="none"
            stroke="#D4B07A"
            strokeOpacity="0.035"
            strokeWidth="0.5"
          />
        </pattern>
        <pattern id="el-arte-bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="url(#el-arte-bp-subgrid)" />
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke="#D4B07A"
            strokeOpacity="0.1"
            strokeWidth="0.7"
          />
        </pattern>
        <linearGradient id={woodFillId} x1="0" y1="0" x2="1" y2="0.18">
          <stop offset="0%" stopColor={wood.baseHex} />
          <stop offset="52%" stopColor={wood.midHex} />
          <stop offset="100%" stopColor={wood.darkHex} />
        </linearGradient>
        <linearGradient id={sheenId} x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#F3EFE6" stopOpacity={finish.sheenOpacity + 0.08} />
          <stop offset="44%" stopColor="#F3EFE6" stopOpacity="0" />
          <stop offset="100%" stopColor="#09100C" stopOpacity="0.22" />
        </linearGradient>
        <radialGradient id="el-arte-bp-glow" cx="46%" cy="54%" r="55%">
          <stop offset="0%" stopColor="#D4B07A" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#111D17" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={vbW} height={vbH} fill={plateBg} />
      <rect width={vbW} height={vbH} fill="url(#el-arte-bp-grid)" />
      <rect width={vbW} height={vbH} fill="url(#el-arte-bp-glow)" />

      {/* Inner hairline drafting frame */}
      <rect
        x="12"
        y="12"
        width={vbW - 24}
        height={vbH - 24}
        fill="none"
        stroke={brass}
        strokeOpacity="0.16"
        strokeWidth="0.75"
      />

      {/* Corner plate registration marks */}
      <g stroke={brass} strokeOpacity="0.65" strokeWidth="1">
        <path d="M18 30V18H30" fill="none" />
        <path d="M622 30V18H610" fill="none" />
        <path d="M18 280V292H30" fill="none" />
        <path d="M622 280V292H610" fill="none" />
      </g>

      {/* Top left CAD plate stamp */}
      <text
        x="34"
        y="32"
        fill={ivory}
        fillOpacity="0.55"
        fontSize="8.5"
        fontFamily="var(--font-mono), monospace"
        letterSpacing="0.18em"
      >
        {view === 'alzado' ? 'PROY. ALZADO · ESC. DINÁMICA' : 'PROY. PLANTA · ESC. DINÁMICA'}
      </text>

      {/* Center axis guide */}
      <line
        x1={centerX}
        y1={28}
        x2={centerX}
        y2={floorY + 12}
        stroke={brass}
        strokeOpacity="0.34"
        strokeWidth="0.75"
        strokeDasharray="4 4"
      />

      {view === 'alzado' ? (
        <g>
          {/* Baseline floor datum */}
          <line
            x1="44"
            y1={floorY}
            x2="596"
            y2={floorY}
            stroke={ivory}
            strokeOpacity="0.48"
            strokeWidth="0.95"
          />

          {furniture.id === 'mesa' && (
            <g>
              {/* Legs */}
              <polygon
                points={`${left + 20},${topY + 16} ${left + 32},${topY + 16} ${left + 28},${floorY} ${left + 19},${floorY}`}
                fill={`url(#${woodFillId})`}
                stroke={brass}
                strokeWidth="1.2"
              />
              <polygon
                points={`${right - 32},${topY + 16} ${right - 20},${topY + 16} ${right - 19},${floorY} ${right - 28},${floorY}`}
                fill={`url(#${woodFillId})`}
                stroke={brass}
                strokeWidth="1.2"
              />
              {/* Back legs slight perspective */}
              <rect
                x={left + 39}
                y={topY + 20}
                width="7"
                height={drawH - 22}
                fill={wood.darkHex}
                fillOpacity="0.65"
                stroke={brass}
                strokeOpacity="0.35"
                strokeWidth="0.6"
              />
              <rect
                x={right - 46}
                y={topY + 20}
                width="7"
                height={drawH - 22}
                fill={wood.darkHex}
                fillOpacity="0.65"
                stroke={brass}
                strokeOpacity="0.35"
                strokeWidth="0.6"
              />
              {/* Solid center stretcher for long spans */}
              {lengthCm >= 220 && (
                <rect
                  x={left + 26}
                  y={floorY - 46}
                  width={drawW - 52}
                  height="8"
                  fill={`url(#${woodFillId})`}
                  stroke={brass}
                  strokeWidth="1"
                />
              )}
              {/* Apron rail */}
              <rect
                x={left + 22}
                y={topY + 12}
                width={drawW - 44}
                height="13"
                fill={wood.darkHex}
                fillOpacity="0.92"
                stroke={brass}
                strokeWidth="1.05"
              />
              {/* Solid slab top */}
              <rect
                x={left}
                y={topY}
                width={drawW}
                height="13"
                fill={`url(#${woodFillId})`}
                stroke={ivory}
                strokeWidth="1.15"
              />
              <rect x={left} y={topY} width={drawW} height="13" fill={`url(#${sheenId})`} />
              {/* Tenon peg dots */}
              <circle cx={left + 26} cy={topY + 18.5} r="1.5" fill={brass} />
              <circle cx={right - 26} cy={topY + 18.5} r="1.5" fill={brass} />
            </g>
          )}

          {furniture.id === 'credenza' && (
            <g>
              {/* Legs */}
              <polygon
                points={`${left + 22},${floorY - 34} ${left + 32},${floorY - 34} ${left + 25},${floorY} ${left + 17},${floorY}`}
                fill={`url(#${woodFillId})`}
                stroke={brass}
                strokeWidth="1.15"
              />
              <polygon
                points={`${right - 32},${floorY - 34} ${right - 22},${floorY - 34} ${right - 17},${floorY} ${right - 25},${floorY}`}
                fill={`url(#${woodFillId})`}
                stroke={brass}
                strokeWidth="1.15"
              />
              {lengthCm >= 220 && (
                <rect
                  x={centerX - 4}
                  y={floorY - 34}
                  width="8"
                  height="34"
                  fill={wood.darkHex}
                  stroke={brass}
                  strokeWidth="0.95"
                />
              )}
              {/* Lower rail */}
              <rect
                x={left + 18}
                y={floorY - 38}
                width={drawW - 36}
                height="6"
                fill={wood.darkHex}
                stroke={brass}
                strokeWidth="0.95"
              />
              {/* Main case */}
              <rect
                x={left}
                y={topY + 7}
                width={drawW}
                height={drawH - 44}
                fill={`url(#${woodFillId})`}
                stroke={ivory}
                strokeOpacity="0.88"
                strokeWidth="1.15"
              />
              <rect x={left} y={topY + 7} width={drawW} height={drawH - 44} fill={`url(#${sheenId})`} />
              {/* Door bays */}
              {Array.from({ length: bays }, (_, i) => {
                const innerW = drawW - 14;
                const bayW = innerW / bays;
                const bx = left + 7 + i * bayW;
                const by = topY + 14;
                const bh = drawH - 58;
                return (
                  <g key={i}>
                    <rect
                      x={bx + 2}
                      y={by}
                      width={bayW - 4}
                      height={bh}
                      fill="none"
                      stroke={brass}
                      strokeOpacity="0.72"
                      strokeWidth="0.9"
                    />
                    <line
                      x1={bx + 6}
                      y1={by + bh * 0.34}
                      x2={bx + bayW - 6}
                      y2={by + bh * 0.31}
                      stroke={wood.highlightHex}
                      strokeOpacity="0.4"
                      strokeWidth="0.9"
                    />
                    <line
                      x1={bx + 6}
                      y1={by + bh * 0.67}
                      x2={bx + bayW - 6}
                      y2={by + bh * 0.7}
                      stroke={ivory}
                      strokeOpacity="0.22"
                      strokeWidth="0.85"
                    />
                    <rect
                      x={i % 2 === 0 ? bx + bayW - 10 : bx + 7}
                      y={by + 16}
                      width="2.6"
                      height="14"
                      fill={brass}
                      stroke="#111D17"
                      strokeWidth="0.4"
                    />
                  </g>
                );
              })}
              {/* Solid top cap */}
              <rect
                x={left - 3}
                y={topY}
                width={drawW + 6}
                height="8"
                fill={`url(#${woodFillId})`}
                stroke={ivory}
                strokeWidth="1.15"
              />
            </g>
          )}

          {furniture.id === 'escritorio' && (
            <g>
              {/* Legs */}
              <polygon
                points={`${left + 16},${topY + 26} ${left + 27},${topY + 26} ${left + 22},${floorY} ${left + 14},${floorY}`}
                fill={`url(#${woodFillId})`}
                stroke={brass}
                strokeWidth="1.15"
              />
              <polygon
                points={`${right - 27},${topY + 26} ${right - 16},${topY + 26} ${right - 14},${floorY} ${right - 22},${floorY}`}
                fill={`url(#${woodFillId})`}
                stroke={brass}
                strokeWidth="1.15"
              />
              {/* Back modesty stretcher */}
              <rect
                x={left + 22}
                y={topY + 46}
                width={drawW - 44}
                height="16"
                fill={wood.darkHex}
                fillOpacity="0.68"
                stroke={brass}
                strokeOpacity="0.55"
                strokeWidth="0.85"
              />
              {/* Drawer rail box */}
              <rect
                x={left + 12}
                y={topY + 10}
                width={drawW - 24}
                height="24"
                fill={`url(#${woodFillId})`}
                stroke={brass}
                strokeWidth="1.1"
              />
              {Array.from({ length: bays }, (_, i) => {
                const innerW = drawW - 32;
                const bayW = innerW / bays;
                const bx = left + 16 + i * bayW;
                return (
                  <g key={i}>
                    <rect
                      x={bx + 2}
                      y={topY + 14}
                      width={bayW - 4}
                      height="16"
                      fill="none"
                      stroke={ivory}
                      strokeOpacity="0.52"
                      strokeWidth="0.85"
                    />
                    <rect
                      x={bx + bayW / 2 - 6}
                      y={topY + 21}
                      width="12"
                      height="2.2"
                      fill={brass}
                      stroke="#111D17"
                      strokeWidth="0.35"
                    />
                  </g>
                );
              })}
              {/* Desktop slab */}
              <rect
                x={left}
                y={topY}
                width={drawW}
                height="10.5"
                fill={`url(#${woodFillId})`}
                stroke={ivory}
                strokeWidth="1.15"
              />
              <rect x={left} y={topY} width={drawW} height="10.5" fill={`url(#${sheenId})`} />
            </g>
          )}

          {furniture.id === 'librero' && (
            <g>
              {/* Recessed interior back */}
              <rect
                x={left + 4}
                y={topY + 8}
                width={drawW - 8}
                height={drawH - 18}
                fill={wood.darkHex}
                fillOpacity="0.34"
                stroke={brass}
                strokeWidth="1"
              />
              {/* Outer frame */}
              <rect
                x={left}
                y={topY + 6}
                width="6"
                height={drawH - 16}
                fill={`url(#${woodFillId})`}
                stroke={ivory}
                strokeOpacity="0.85"
                strokeWidth="0.95"
              />
              <rect
                x={right - 6}
                y={topY + 6}
                width="6"
                height={drawH - 16}
                fill={`url(#${woodFillId})`}
                stroke={ivory}
                strokeOpacity="0.85"
                strokeWidth="0.95"
              />
              {/* Vertical bay dividers */}
              {Array.from({ length: bays - 1 }, (_, i) => {
                const divX = left + ((i + 1) * drawW) / bays;
                return (
                  <rect
                    key={i}
                    x={divX - 2.5}
                    y={topY + 8}
                    width="5"
                    height={drawH - 18}
                    fill={`url(#${woodFillId})`}
                    stroke={brass}
                    strokeWidth="0.85"
                  />
                );
              })}
              {/* Horizontal shelves */}
              {[0.2, 0.4, 0.58, 0.78].map((ratio, idx) => {
                const sy = topY + 10 + ratio * (drawH - 22);
                return (
                  <rect
                    key={idx}
                    x={left + 4}
                    y={sy}
                    width={drawW - 8}
                    height="4.5"
                    fill={`url(#${woodFillId})`}
                    stroke={brass}
                    strokeWidth="0.75"
                  />
                );
              })}
              {/* Subtle book silhouettes on shelf */}
              {Array.from({ length: bays }, (_, b) => {
                const bx = left + (b * drawW) / bays + 10;
                const slotH = 18;
                const baseY = topY + 10 + 0.4 * (drawH - 22);
                return (
                  <g key={b} fill={b % 2 === 0 ? '#5C7B6B' : brass} fillOpacity="0.34">
                    <rect x={bx} y={baseY - slotH} width="5" height={slotH} />
                    <rect x={bx + 6} y={baseY - 14} width="4" height="14" />
                    <rect x={bx + 11} y={baseY - 21} width="5" height="21" />
                  </g>
                );
              })}
              {/* Crown cornice */}
              <rect
                x={left - 5}
                y={topY}
                width={drawW + 10}
                height="7"
                fill={`url(#${woodFillId})`}
                stroke={ivory}
                strokeWidth="1.15"
              />
              {/* Plinth base */}
              <rect
                x={left + 2}
                y={floorY - 11}
                width={drawW - 4}
                height="11"
                fill={wood.darkHex}
                stroke={brass}
                strokeWidth="1.1"
              />
            </g>
          )}

          {/* Horizontal width dimension line */}
          <g stroke={brass} strokeWidth="0.9">
            <line x1={left} y1={floorY + 12} x2={left} y2={dimLineY + 7} strokeOpacity="0.52" />
            <line x1={right} y1={floorY + 12} x2={right} y2={dimLineY + 7} strokeOpacity="0.52" />
            <line x1={left} y1={dimLineY} x2={right} y2={dimLineY} />
            <path d={`M${left + 6} ${dimLineY - 3} L${left} ${dimLineY} L${left + 6} ${dimLineY + 3}`} fill="none" />
            <path d={`M${right - 6} ${dimLineY - 3} L${right} ${dimLineY} L${right - 6} ${dimLineY + 3}`} fill="none" />
          </g>
          <rect x={centerX - 42} y={dimLineY - 10} width="84" height="20" fill={plateBg} />
          <text
            x={centerX}
            y={dimLineY + 4}
            textAnchor="middle"
            fill={ivory}
            fontSize="11.5"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.06em"
          >
            {lengthCm} cm
          </text>

          {/* Vertical height dimension line */}
          <g stroke={brass} strokeWidth="0.9">
            <line x1={right + 14} y1={topY} x2={right + 38} y2={topY} strokeOpacity="0.52" />
            <line x1={right + 14} y1={floorY} x2={right + 38} y2={floorY} strokeOpacity="0.52" />
            <line x1={right + 31} y1={topY} x2={right + 31} y2={floorY} />
            <path d={`M${right + 28} ${topY + 6} L${right + 31} ${topY} L${right + 34} ${topY + 6}`} fill="none" />
            <path d={`M${right + 28} ${floorY - 6} L${right + 31} ${floorY} L${right + 34} ${floorY - 6}`} fill="none" />
          </g>
          <rect
            x={right + 36}
            y={topY + drawH / 2 - 10}
            width="52"
            height="20"
            fill={plateBg}
          />
          <text
            x={right + 39}
            y={topY + drawH / 2 + 4}
            fill={ivory}
            fontSize="10.5"
            fontFamily="var(--font-mono), monospace"
          >
            {furniture.heightCm} cm
          </text>
        </g>
      ) : (
        /* Plan (top-down) architectural view */
        <g>
          <rect
            x={left}
            y={planTop}
            width={drawW}
            height={depthDraw}
            fill={`url(#${woodFillId})`}
            stroke={ivory}
            strokeWidth="1.2"
          />
          <rect x={left} y={planTop} width={drawW} height={depthDraw} fill={`url(#${sheenId})`} />

          {/* Longitudinal plank bookmatch lines */}
          {[0.25, 0.5, 0.75].map((r, i) => (
            <line
              key={i}
              x1={left + 4}
              y1={planTop + depthDraw * r}
              x2={right - 4}
              y2={planTop + depthDraw * r}
              stroke={i === 1 ? brass : wood.highlightHex}
              strokeOpacity={i === 1 ? 0.52 : 0.34}
              strokeWidth={i === 1 ? 1 : 0.75}
            />
          ))}

          {/* Internal leg / bay structure dashed plan */}
          <rect
            x={left + 18}
            y={planTop + 12}
            width={drawW - 36}
            height={depthDraw - 24}
            fill="none"
            stroke={ivory}
            strokeOpacity="0.62"
            strokeWidth="0.9"
            strokeDasharray="4 4"
          />
          {Array.from({ length: Math.max(0, bays - 1) }, (_, i) => {
            if (furniture.id === 'mesa') return null;
            const dx = left + ((i + 1) * drawW) / bays;
            return (
              <line
                key={i}
                x1={dx}
                y1={planTop + 6}
                x2={dx}
                y2={planBottom - 6}
                stroke={ivory}
                strokeOpacity="0.5"
                strokeWidth="0.85"
                strokeDasharray="3 3"
              />
            );
          })}

          {/* Label neatly above plan surface so narrow 120 cm pieces never clip */}
          <text
            x={centerX}
            y={planTop - 14}
            textAnchor="middle"
            fill={brass}
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.14em"
          >
            VETA LONGITUDINAL · {furniture.topThicknessCm.toFixed(1)} CM DE ESPESOR
          </text>

          {/* Width dimension */}
          <g stroke={brass} strokeWidth="0.9">
            <line x1={left} y1={planBottom + 12} x2={left} y2={planDimY + 8} strokeOpacity="0.52" />
            <line x1={right} y1={planBottom + 12} x2={right} y2={planDimY + 8} strokeOpacity="0.52" />
            <line x1={left} y1={planDimY} x2={right} y2={planDimY} />
          </g>
          <rect x={centerX - 42} y={planDimY - 10} width="84" height="20" fill={plateBg} />
          <text
            x={centerX}
            y={planDimY + 4}
            textAnchor="middle"
            fill={ivory}
            fontSize="11.5"
            fontFamily="var(--font-mono), monospace"
          >
            {lengthCm} cm
          </text>

          {/* Depth dimension */}
          <g stroke={brass} strokeWidth="0.9">
            <line x1={right + 12} y1={planTop} x2={right + 36} y2={planTop} strokeOpacity="0.52" />
            <line x1={right + 12} y1={planBottom} x2={right + 36} y2={planBottom} strokeOpacity="0.52" />
            <line x1={right + 28} y1={planTop} x2={right + 28} y2={planBottom} />
            <path d={`M${right + 25} ${planTop + 6} L${right + 28} ${planTop} L${right + 31} ${planTop + 6}`} fill="none" />
            <path d={`M${right + 25} ${planBottom - 6} L${right + 28} ${planBottom} L${right + 31} ${planBottom - 6}`} fill="none" />
          </g>
          <text
            x={right + 38}
            y={156}
            fill={ivory}
            fontSize="10.5"
            fontFamily="var(--font-mono), monospace"
          >
            {depthCm} cm
          </text>
        </g>
      )}
    </svg>
  );
}

function CedarArmchairPanel({ mode }: { mode: 'before' | 'after' }) {
  const isBefore = mode === 'before';

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#1D130D]" aria-hidden="true">
      {/* Real museum-catalog restored Peruvian colonial cedar armchair */}
      <img
        src="/images/projects/ebanisteria-armchair.webp"
        alt={
          isBefore
            ? 'Sillón colonial de cedro antes de restauración: barniz oxidado y pátina envejecida'
            : 'Sillón colonial de cedro restaurado: aceite de linaza satinado y esterilla tensada'
        }
        className="pointer-events-none h-full w-full object-cover object-center select-none"
        draggable={false}
        style={
          isBefore
            ? { filter: 'grayscale(0.62) sepia(0.36) contrast(0.84) brightness(0.9) saturate(0.55)' }
            : { filter: 'contrast(1.06) saturate(1.12) brightness(1.02)' }
        }
      />

      {/* Archival patina / linseed warmth atmospheric glaze */}
      {isBefore ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(92,73,58,0.06) 30%, rgba(22,38,31,0.38) 100%)',
          }}
        />
      ) : (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, rgba(212,176,122,0.16) 0%, rgba(255,255,255,0) 48%, rgba(22,38,31,0.14) 100%)',
          }}
        />
      )}

      {/* Museum brass double hairline inner frame */}
      <div className="pointer-events-none absolute inset-2.5 border border-[#D4B07A]/35 sm:inset-4" />
      <div className="pointer-events-none absolute inset-3.5 border border-[#F3EFE6]/16 sm:inset-5" />

      {/* Crisp archival museum plaque callout footer */}
      {isBefore ? (
        <div className="pointer-events-none absolute bottom-4 left-4 max-w-[44%] border border-[#D4B07A]/40 bg-[#261810]/90 px-2.5 py-1.5 backdrop-blur-sm sm:bottom-7 sm:left-7 sm:max-w-[260px] sm:px-3.5 sm:py-2.5">
          <p className="text-[8.5px] tracking-[0.16em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace] sm:text-[9.5px]">
            Estado de ingreso
          </p>
          <p className="mt-0.5 text-[10px] leading-snug text-[#F3EFE6] sm:text-[11.5px]">
            Barniz oxidado, espiga suelta y rejilla vencida
          </p>
        </div>
      ) : (
        <div className="pointer-events-none absolute right-4 bottom-4 max-w-[44%] border border-[#D4B07A]/50 bg-[#16261F]/92 px-2.5 py-1.5 text-right backdrop-blur-sm sm:right-7 sm:bottom-7 sm:max-w-[260px] sm:px-3.5 sm:py-2.5">
          <p className="text-[8.5px] tracking-[0.16em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace] sm:text-[9.5px]">
            Intervención de taller
          </p>
          <p className="mt-0.5 text-[10px] leading-snug text-[#F3EFE6] sm:text-[11.5px]">
            Aceite de linaza satinado y cola de milano
          </p>
        </div>
      )}
    </div>
  );
}

export function EbanisteriaElArteSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Specifier state
  const [furnitureId, setFurnitureId] = useState<FurnitureId>('mesa');
  const [woodId, setWoodId] = useState<WoodId>('nogal');
  const [finishId, setFinishId] = useState<FinishId>('barniz');
  const [lengthCm, setLengthCm] = useState<number>(220);
  const [blueprintView, setBlueprintView] = useState<BlueprintView>('alzado');

  // Spec inquiry panel state
  const [specFormOpen, setSpecFormOpen] = useState(false);
  const [specName, setSpecName] = useState('');
  const [specContact, setSpecContact] = useState('');
  const [specDistrict, setSpecDistrict] = useState('Barranco');
  const [specNote, setSpecNote] = useState('');
  const [specError, setSpecError] = useState('');
  const [specConfirmed, setSpecConfirmed] = useState<InquiryRecord | null>(null);

  // Restoration slider state
  const [restorePercent, setRestorePercent] = useState<number>(52);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  // Direct visit form (Section IV)
  const [visitName, setVisitName] = useState('');
  const [visitContact, setVisitContact] = useState('');
  const [visitService, setVisitService] = useState('Mueble a medida');
  const [visitDistrict, setVisitDistrict] = useState('Barranco');
  const [visitNote, setVisitNote] = useState('');
  const [visitError, setVisitError] = useState('');
  const [visitConfirmed, setVisitConfirmed] = useState<InquiryRecord | null>(null);

  const furniture = useMemo(
    () => FURNITURE_TYPES.find((item) => item.id === furnitureId) ?? FURNITURE_TYPES[0],
    [furnitureId]
  );

  const wood = useMemo(
    () => WOOD_SPECIES.find((item) => item.id === woodId) ?? WOOD_SPECIES[0],
    [woodId]
  );

  const finish = useMemo(
    () => FINISH_OPTIONS.find((item) => item.id === finishId) ?? FINISH_OPTIONS[0],
    [finishId]
  );

  const calculation = useMemo(() => {
    const lengthDelta = Math.max(0, lengthCm - 120);
    const rawPrice =
      (furniture.basePrice + lengthDelta * furniture.pricePerCm) *
      wood.priceMultiplier *
      finish.priceMultiplier;
    const minPrice = roundToHundred(rawPrice * 0.94);
    const maxPrice = roundToHundred(rawPrice * 1.09);

    const lengthExtraWeeks = lengthCm >= 260 ? 1.0 : lengthCm >= 200 ? 0.5 : 0;
    const totalWeeks =
      furniture.baseWeeks + wood.extraWeeks + finish.extraWeeks + lengthExtraWeeks;
    const minWeeks = Math.floor(totalWeeks);
    const maxWeeks = Math.ceil(totalWeeks + 1);

    const depthCm = getEffectiveDepth(furniture, lengthCm);
    const capacity = getCapacityLabel(furniture.id, lengthCm);
    const refCode = `EA-${furniture.code}-${wood.code}-${lengthCm}`;

    return {
      minPrice,
      maxPrice,
      minWeeks,
      maxWeeks,
      depthCm,
      capacity,
      refCode,
    };
  }, [furniture, wood, finish, lengthCm]);

  const handleSelectFurniture = (spec: FurnitureSpec) => {
    setFurnitureId(spec.id);
    setLengthCm(spec.defaultLength);
    setSpecConfirmed(null);
  };

  const handleSpecSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!specName.trim() || !specContact.trim()) {
      setSpecError('Indica tu nombre y un teléfono o correo para coordinar la visita.');
      return;
    }
    setSpecError('');
    const folio = `${calculation.refCode}-${finish.id.slice(0, 2).toUpperCase()}`;
    setSpecConfirmed({
      folio,
      name: specName.trim(),
      contact: specContact.trim(),
      district: specDistrict,
      service: furniture.label,
      note: specNote.trim(),
      summary: `${furniture.label} · ${wood.label} · ${finish.label} · ${lengthCm} × ${calculation.depthCm} × ${furniture.heightCm} cm · ${formatPEN(calculation.minPrice)} – ${formatPEN(calculation.maxPrice)}`,
    });
  };

  const handleVisitSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!visitName.trim() || !visitContact.trim()) {
      setVisitError('Completa tu nombre y contacto para registrar la visita técnica.');
      return;
    }
    setVisitError('');
    const serviceTag =
      visitService === 'Restauración patrimonial'
        ? 'RST'
        : visitService === 'Visita al taller'
          ? 'TLL'
          : 'MED';
    const districtCode = visitDistrict.slice(0, 3).toUpperCase();
    const checksum =
      ((visitName.trim().length * 17 + visitContact.trim().length * 13) % 900) + 100;
    setVisitConfirmed({
      folio: `EA-${serviceTag}-${districtCode}-${checksum}`,
      name: visitName.trim(),
      contact: visitContact.trim(),
      district: visitDistrict,
      service: visitService,
      note: visitNote.trim(),
      summary: `${visitService} · ${visitDistrict}`,
    });
  };

  const updateSliderFromPointer = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setRestorePercent(Math.max(0, Math.min(100, Math.round(raw))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSliderFromPointer(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateSliderFromPointer(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="inicio"
        className="min-h-screen w-full overflow-x-clip bg-[#16261F] text-[#F3EFE6] [font-family:var(--font-dm-sans),sans-serif] selection:bg-[#D4B07A] selection:text-[#16261F]"
      >
        {/* Champagne brass precision range slider styling */}
        <style>{`
          .el-arte-brass-range {
            -webkit-appearance: none;
            appearance: none;
            width: 100%;
            height: 2px;
            background: rgba(212, 176, 122, 0.3);
            outline: none;
            cursor: pointer;
          }
          .el-arte-brass-range::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 18px;
            height: 18px;
            background: #D4B07A;
            border: 2px solid #261810;
            outline: 1px solid #F3EFE6;
            border-radius: 0px;
            cursor: ew-resize;
            transition: transform 0.16s ease, background-color 0.16s ease;
          }
          .el-arte-brass-range::-webkit-slider-thumb:hover {
            background: #E4C89B;
            transform: scale(1.06);
          }
          .el-arte-brass-range::-moz-range-thumb {
            width: 18px;
            height: 18px;
            background: #D4B07A;
            border: 2px solid #261810;
            outline: 1px solid #F3EFE6;
            border-radius: 0px;
            cursor: ew-resize;
          }
          .el-arte-brass-range:focus-visible::-webkit-slider-thumb {
            outline: 2px solid #F3EFE6;
            outline-offset: 2px;
          }
        `}</style>

        {/* 1. REFINED DARK EMERALD STICKY NAVBAR */}
        <header className="sticky top-0 z-40 border-b border-[#D4B07A]/20 bg-[#16261F]/92 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:gap-4 sm:px-8 lg:px-10">
            <a
              href="#inicio"
              className="flex min-w-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4B07A]"
            >
              <JoineryEmblem />
              <span className="flex min-w-0 flex-col leading-none">
                <span className="truncate text-lg font-medium tracking-[0.22em] text-[#F3EFE6] [font-family:var(--font-cormorant),Georgia,serif] sm:text-2xl">
                  EL ARTE
                </span>
                <span className="mt-1 truncate text-[9.5px] tracking-[0.24em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace] sm:text-[10px]">
                  EBANISTERÍA · BARRANCO
                </span>
              </span>
            </a>

            <nav aria-label="Navegación principal" className="hidden items-center gap-7 lg:flex">
              {CHAPTER_INDEX.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="group flex items-baseline gap-1.5 text-[11px] font-medium tracking-[0.18em] text-[#C9BEAA] uppercase transition-colors hover:text-[#F3EFE6]"
                >
                  <span className="text-[10px] text-[#D4B07A]/80 [font-family:var(--font-cormorant),Georgia,serif]">
                    {item.numeral}.
                  </span>
                  <span>{item.title}</span>
                </a>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-3">
              <a
                href="#configurador"
                className="hidden items-center gap-2 border border-[#D4B07A] bg-[#D4B07A] px-4 py-2.5 text-[11px] font-semibold tracking-[0.18em] text-[#16261F] uppercase transition-colors hover:border-[#E4C89B] hover:bg-[#E4C89B] sm:inline-flex"
              >
                <span>COTIZAR PIEZA</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                className="inline-flex h-10 w-10 items-center justify-center border border-[#D4B07A]/35 text-[#F3EFE6] transition-colors hover:border-[#D4B07A] hover:bg-[#261810] lg:hidden"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Animated mobile drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: EASE_MUSEUM }}
                className="overflow-hidden border-t border-[#D4B07A]/20 bg-[#111D17] lg:hidden"
              >
                <div className="px-5 py-6">
                  <nav className="flex flex-col divide-y divide-[#D4B07A]/15" aria-label="Menú móvil">
                    {CHAPTER_INDEX.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-baseline justify-between gap-4 py-3.5 text-[#F3EFE6]"
                      >
                        <span className="flex items-baseline gap-3">
                          <span className="w-6 text-sm text-[#D4B07A] [font-family:var(--font-cormorant),Georgia,serif]">
                            {item.numeral}.
                          </span>
                          <span className="text-sm font-medium tracking-[0.14em] uppercase">
                            {item.title}
                          </span>
                        </span>
                        <span className="text-[10px] tracking-[0.1em] text-[#C9BEAA] [font-family:var(--font-mono),monospace]">
                          {item.subtitle}
                        </span>
                      </a>
                    ))}
                  </nav>
                  <div className="mt-6 flex flex-col gap-3">
                    <a
                      href="#configurador"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 bg-[#D4B07A] px-4 py-3 text-xs font-semibold tracking-[0.18em] text-[#16261F] uppercase"
                    >
                      <span>COTIZAR PIEZA</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                    <p className="text-[10.5px] tracking-[0.12em] text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]">
                      Jr. Santa Rosa, Barranco · Lima
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* 2. MUSEUM ATELIER DARK EMERALD HERO */}
          <section
            id="oficio"
            className="relative overflow-hidden border-b border-[#D4B07A]/25 bg-[#16261F]"
          >
            {/* Subtle warm walnut & emerald ambient museum lighting */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 75% 50% at 50% 0%, rgba(212,176,122,0.11) 0%, rgba(38,24,16,0.22) 48%, rgba(22,38,31,0) 76%), linear-gradient(180deg, #16261F 0%, #122019 64%, #1A130E 100%)',
              }}
            />

            <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-12 sm:px-8 sm:pt-16 sm:pb-16 lg:px-10 lg:pt-20 lg:pb-18">
              {/* Museum exhibition header copy */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: EASE_MUSEUM }}
                className="mx-auto max-w-5xl text-center"
              >
                <div className="mb-6 flex items-center justify-center gap-3 text-[10.5px] tracking-[0.26em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace] sm:text-[11px]">
                  <span className="h-px w-8 bg-[#D4B07A]/55 sm:w-12" />
                  <span>Atelier &amp; Salón · Barranco, Lima</span>
                  <span className="h-px w-8 bg-[#D4B07A]/55 sm:w-12" />
                </div>

                <h1 className="mx-auto max-w-4xl text-[2.45rem] leading-[1.03] font-normal tracking-[-0.015em] text-[#F3EFE6] [font-family:var(--font-cormorant),Georgia,serif] sm:text-6xl lg:text-[4.65rem]">
                  Madera peruana maciza hecha para{' '}
                  <em className="font-normal text-[#D4B07A] italic">durar generaciones</em>
                </h1>

                <p className="mx-auto mt-6 max-w-2xl text-[14.5px] leading-relaxed text-[#C9BEAA] sm:text-base">
                  Diseñamos y labramos mobiliario a medida, tallado fino y restauración de piezas
                  patrimoniales en maderas selectas del Perú. Cada encargo nace en nuestro estudio
                  de Barranco y cobra forma en nuestra planta de Villa El Salvador.
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                  <a
                    href="#configurador"
                    className="inline-flex items-center gap-2.5 bg-[#D4B07A] px-6 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#16261F] uppercase transition-colors hover:bg-[#E4C89B]"
                  >
                    <span>Configurar una pieza</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href="#restauracion"
                    className="inline-flex items-center gap-1.5 border-b border-[#D4B07A]/55 pb-1 text-[11px] font-medium tracking-[0.18em] text-[#F3EFE6] uppercase transition-colors hover:border-[#D4B07A] hover:text-[#D4B07A]"
                  >
                    <span>Ver restauración</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#D4B07A]" />
                  </a>
                </div>
              </motion.div>

              {/* Double-hairline brass framed hero photograph on dark walnut pedestal */}
              <motion.figure
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.78, delay: 0.12, ease: EASE_MUSEUM }}
                className="relative mt-12 sm:mt-14"
              >
                <div className="relative border border-[#D4B07A]/30 bg-[#261810] p-3 shadow-[0_28px_80px_rgba(0,0,0,0.45)] sm:p-5">
                  <CornerBrackets />
                  {/* Brass double-hairline frame around photograph */}
                  <div className="border border-[#D4B07A]/55 p-1.5 sm:p-2">
                    <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#D4B07A]/25 bg-[#120C08] sm:aspect-[21/10]">
                      <img
                        src="/images/projects/ebanisteria-el-arte.webp"
                        alt="Cepillo de ebanista de bronce y virutas finas sobre banco de nogal peruano macizo en el taller de Barranco"
                        className="h-full w-full object-cover object-center"
                      />
                      {/* Subtle dark emerald museum vignette */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(22,38,31,0.08) 0%, rgba(22,38,31,0) 40%, rgba(22,38,31,0.34) 100%)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Exhibition plaque & specification rail */}
                  <figcaption className="mt-4 flex flex-col gap-3 border-t border-[#D4B07A]/20 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[10.5px] tracking-[0.18em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                        Lámina I · Banco de trabajo en Barranco
                      </p>
                      <p className="mt-0.5 text-sm text-[#C9BEAA] italic [font-family:var(--font-cormorant),Georgia,serif] sm:text-[15px]">
                        Cepillo manual de bronce sobre tablón de nogal peruano macizo
                      </p>
                    </div>
                    <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#D4B07A]/15 pt-2.5 text-[10px] tracking-[0.14em] uppercase [font-family:var(--font-mono),monospace] sm:border-t-0 sm:pt-0">
                      <div>
                        <dt className="text-[#C9BEAA]/75">Especies</dt>
                        <dd className="mt-0.5 text-[#F3EFE6]">Nogal · Cedro · Shihuahuaco</dd>
                      </div>
                      <div>
                        <dt className="text-[#C9BEAA]/75">Respaldo</dt>
                        <dd className="mt-0.5 text-[#D4B07A]">15 años estructura</dd>
                      </div>
                    </dl>
                  </figcaption>
                </div>
              </motion.figure>
            </div>

            {/* Chapter index strip right beneath the fold */}
            <nav
              aria-label="Índice de capítulos"
              className="relative border-t border-[#D4B07A]/25 bg-[#111D17]"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
                {CHAPTER_INDEX.map((chapter, idx) => (
                  <a
                    key={chapter.href}
                    href={chapter.href}
                    className={`group flex items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-[#261810] sm:px-6 sm:py-5 ${
                      idx % 2 === 1 ? 'border-l border-[#D4B07A]/20' : ''
                    } ${idx >= 2 ? 'border-t border-[#D4B07A]/20 lg:border-t-0' : ''} ${
                      idx > 0 ? 'lg:border-l lg:border-[#D4B07A]/20' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block text-[10px] tracking-[0.2em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                        {chapter.numeral}. {chapter.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[#C9BEAA] transition-colors group-hover:text-[#F3EFE6]">
                        {chapter.subtitle}
                      </span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#D4B07A]/65 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#D4B07A]" />
                  </a>
                ))}
              </div>
            </nav>
          </section>

          {/* 3. INTERACTIVE CUSTOM FURNITURE SPECIFIER (DARK WALNUT & EMERALD CAD) */}
          <section
            id="configurador"
            className="border-b border-[#D4B07A]/25 bg-[#16261F] px-4 py-16 sm:px-8 sm:py-22 lg:px-10 lg:py-24"
          >
            <div className="mx-auto max-w-7xl">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, ease: EASE_MUSEUM }}
                className="mb-10 flex flex-col justify-between gap-4 border-b border-[#D4B07A]/25 pb-6 md:flex-row md:items-end"
              >
                <div className="max-w-2xl">
                  <p className="text-[10.5px] tracking-[0.24em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                    II · Especificación a medida
                  </p>
                  <h2 className="mt-2.5 text-3xl leading-[1.06] font-normal text-[#F3EFE6] [font-family:var(--font-cormorant),Georgia,serif] sm:text-4xl lg:text-5xl">
                    Configurador de mobiliario &amp; estimado de taller
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#C9BEAA]">
                  Define la tipología, especie peruana, acabado y largo para consultar las
                  proporciones a escala en plano CAD, el rango en soles y el plazo estimado.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 xl:gap-10">
                {/* Left Column: Blueprint CAD + Dark Walnut Controls */}
                <div className="min-w-0 space-y-6 lg:col-span-7">
                  {/* Scaled SVG Blueprint Plate on #111D17 */}
                  <div className="relative border border-[#D4B07A]/35 bg-[#111D17] shadow-[0_20px_60px_rgba(0,0,0,0.32)]">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4B07A]/20 bg-[#261810]/75 px-4 py-3">
                      <div className="flex min-w-0 items-center gap-2 text-[10.5px] tracking-[0.16em] text-[#F3EFE6] uppercase [font-family:var(--font-mono),monospace]">
                        <Compass className="h-3.5 w-3.5 shrink-0 text-[#D4B07A]" />
                        <span className="truncate">Lámina II · Plano {calculation.refCode}</span>
                      </div>
                      <div
                        className="inline-flex border border-[#D4B07A]/30 bg-[#111D17]"
                        role="group"
                        aria-label="Vista del plano"
                      >
                        <button
                          type="button"
                          onClick={() => setBlueprintView('alzado')}
                          aria-pressed={blueprintView === 'alzado'}
                          className={`px-3 py-1.5 text-[10px] tracking-[0.16em] uppercase transition-colors [font-family:var(--font-mono),monospace] ${
                            blueprintView === 'alzado'
                              ? 'bg-[#D4B07A] font-semibold text-[#16261F]'
                              : 'text-[#C9BEAA] hover:text-[#F3EFE6]'
                          }`}
                        >
                          Alzado
                        </button>
                        <button
                          type="button"
                          onClick={() => setBlueprintView('planta')}
                          aria-pressed={blueprintView === 'planta'}
                          className={`border-l border-[#D4B07A]/30 px-3 py-1.5 text-[10px] tracking-[0.16em] uppercase transition-colors [font-family:var(--font-mono),monospace] ${
                            blueprintView === 'planta'
                              ? 'bg-[#D4B07A] font-semibold text-[#16261F]'
                              : 'text-[#C9BEAA] hover:text-[#F3EFE6]'
                          }`}
                        >
                          Planta
                        </button>
                      </div>
                    </div>

                    <div className="p-2 sm:p-3">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={blueprintView}
                          initial={{ opacity: 0.35 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0.35 }}
                          transition={{ duration: 0.18, ease: EASE_MUSEUM }}
                        >
                          <FurnitureBlueprint
                            furniture={furniture}
                            wood={wood}
                            finish={finish}
                            lengthCm={lengthCm}
                            depthCm={calculation.depthCm}
                            view={blueprintView}
                          />
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D4B07A]/20 bg-[#261810]/65 px-4 py-2.5 text-[10.5px] [font-family:var(--font-mono),monospace]">
                      <span className="text-[#C9BEAA]">
                        Largo {lengthCm} · Prof. {calculation.depthCm} · Alto {furniture.heightCm} cm
                      </span>
                      <span className="font-medium text-[#D4B07A]">{calculation.capacity}</span>
                    </div>
                  </div>

                  {/* Dark Walnut Specifier Control Cabinet */}
                  <div className="space-y-7 border border-[#D4B07A]/25 bg-[#261810] p-4 sm:p-6">
                    {/* Step 01: Furniture Type */}
                    <fieldset>
                      <legend className="mb-3 flex items-center gap-2 text-[10.5px] tracking-[0.2em] text-[#F3EFE6] uppercase [font-family:var(--font-mono),monospace]">
                        <span className="text-[#D4B07A]">01</span>
                        <span>Tipología de mueble</span>
                      </legend>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {FURNITURE_TYPES.map((item) => {
                          const active = item.id === furnitureId;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelectFurniture(item)}
                              aria-pressed={active}
                              className={`relative flex flex-col items-start border px-4 py-3.5 text-left transition-colors ${
                                active
                                  ? 'border-[#D4B07A] bg-[#16261F] text-[#F3EFE6]'
                                  : 'border-[#D4B07A]/20 bg-[#1B110B] text-[#F3EFE6] hover:border-[#D4B07A]/45 hover:bg-[#2F1E14]'
                              }`}
                            >
                              {active && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-y-0 left-0 w-[3px] bg-[#D4B07A]"
                                />
                              )}
                              <div className="flex w-full items-center justify-between gap-2">
                                <span className="text-lg leading-tight font-medium [font-family:var(--font-cormorant),Georgia,serif]">
                                  {item.label}
                                </span>
                                <span
                                  className={`text-[10px] tracking-[0.16em] uppercase [font-family:var(--font-mono),monospace] ${
                                    active ? 'text-[#D4B07A]' : 'text-[#C9BEAA]/75'
                                  }`}
                                >
                                  {item.code}
                                </span>
                              </div>
                              <span className="mt-1 text-xs leading-snug text-[#C9BEAA]">
                                {item.subtitle}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* Step 02: Peruvian Hardwood Species */}
                    <fieldset className="border-t border-[#D4B07A]/18 pt-6">
                      <legend className="mb-3 flex items-center gap-2 text-[10.5px] tracking-[0.2em] text-[#F3EFE6] uppercase [font-family:var(--font-mono),monospace]">
                        <span className="text-[#D4B07A]">02</span>
                        <span>Especie peruana maciza</span>
                      </legend>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {WOOD_SPECIES.map((item) => {
                          const active = item.id === woodId;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setWoodId(item.id);
                                setSpecConfirmed(null);
                              }}
                              aria-pressed={active}
                              className={`relative flex flex-col border p-3.5 text-left transition-colors ${
                                active
                                  ? 'border-[#D4B07A] bg-[#16261F]'
                                  : 'border-[#D4B07A]/20 bg-[#1B110B] hover:border-[#D4B07A]/45 hover:bg-[#2F1E14]'
                              }`}
                            >
                              {active && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-x-0 top-0 h-[2px] bg-[#D4B07A]"
                                />
                              )}
                              <WoodGrainSwatch wood={item} />
                              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                                <span className="text-lg font-medium text-[#F3EFE6] [font-family:var(--font-cormorant),Georgia,serif]">
                                  {item.label}
                                </span>
                                <span className="text-[10.5px] text-[#C9BEAA] italic">
                                  {item.latinName}
                                </span>
                              </div>
                              <p className="mt-1 text-xs leading-snug text-[#C9BEAA]">
                                {item.grainNote}
                              </p>
                              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-[#D4B07A]/16 pt-2 text-[10px] tracking-[0.08em] text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]">
                                <span>{item.hardness}</span>
                                <span className="text-[#D4B07A]">{item.code}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* Step 03: Finish */}
                    <fieldset className="border-t border-[#D4B07A]/18 pt-6">
                      <legend className="mb-3 flex items-center gap-2 text-[10.5px] tracking-[0.2em] text-[#F3EFE6] uppercase [font-family:var(--font-mono),monospace]">
                        <span className="text-[#D4B07A]">03</span>
                        <span>Acabado artesanal</span>
                      </legend>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {FINISH_OPTIONS.map((item) => {
                          const active = item.id === finishId;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setFinishId(item.id);
                                setSpecConfirmed(null);
                              }}
                              aria-pressed={active}
                              className={`flex flex-col border px-4 py-3 text-left transition-colors ${
                                active
                                  ? 'border-[#D4B07A] bg-[#16261F]'
                                  : 'border-[#D4B07A]/20 bg-[#1B110B] hover:border-[#D4B07A]/45'
                              }`}
                            >
                              <div className="flex w-full items-center justify-between gap-2">
                                <span className="flex items-center gap-2.5">
                                  <span
                                    aria-hidden="true"
                                    className="inline-block h-3 w-3 shrink-0 border border-[#D4B07A]/55"
                                    style={{
                                      backgroundColor: item.tintHex,
                                      boxShadow:
                                        item.sheenOpacity > 0.18
                                          ? 'inset 0 2px 3px rgba(243,239,230,0.5)'
                                          : 'none',
                                    }}
                                  />
                                  <span className="text-sm font-medium text-[#F3EFE6]">
                                    {item.label}
                                  </span>
                                </span>
                                {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#D4B07A]" />}
                              </div>
                              <span className="mt-1 pl-[22px] text-xs text-[#C9BEAA]">{item.note}</span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* Step 04: Length Slider */}
                    <div className="border-t border-[#D4B07A]/18 pt-6">
                      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <label
                            htmlFor="el-arte-length-slider"
                            className="flex items-center gap-2 text-[10.5px] tracking-[0.2em] text-[#F3EFE6] uppercase [font-family:var(--font-mono),monospace]"
                          >
                            <Ruler className="h-3.5 w-3.5 text-[#D4B07A]" />
                            <span>04 · Largo de la pieza</span>
                          </label>
                          <p className="mt-1 text-xs text-[#C9BEAA]">
                            Desliza entre 120 cm y 300 cm en incrementos de 10 cm.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setLengthCm((v) => Math.max(120, v - 10));
                              setSpecConfirmed(null);
                            }}
                            aria-label="Reducir largo 10 cm"
                            className="h-8 w-8 border border-[#D4B07A]/40 bg-[#1B110B] text-sm font-medium text-[#F3EFE6] transition-colors hover:border-[#D4B07A] hover:bg-[#16261F]"
                          >
                            −
                          </button>
                          <span className="min-w-[5.5rem] text-center text-2xl leading-none font-medium tabular-nums text-[#F3EFE6] [font-family:var(--font-mono),monospace]">
                            {lengthCm}
                            <span className="ml-1 text-xs text-[#D4B07A]">cm</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setLengthCm((v) => Math.min(300, v + 10));
                              setSpecConfirmed(null);
                            }}
                            aria-label="Aumentar largo 10 cm"
                            className="h-8 w-8 border border-[#D4B07A]/40 bg-[#1B110B] text-sm font-medium text-[#F3EFE6] transition-colors hover:border-[#D4B07A] hover:bg-[#16261F]"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <input
                        id="el-arte-length-slider"
                        type="range"
                        min={120}
                        max={300}
                        step={10}
                        value={lengthCm}
                        onChange={(e) => {
                          setLengthCm(Number(e.target.value));
                          setSpecConfirmed(null);
                        }}
                        className="el-arte-brass-range"
                      />

                      <div className="mt-3 flex justify-between text-[10.5px] tracking-[0.1em] text-[#C9BEAA] [font-family:var(--font-mono),monospace]">
                        {LENGTH_TICKS.map((tick) => (
                          <button
                            key={tick}
                            type="button"
                            onClick={() => {
                              setLengthCm(tick);
                              setSpecConfirmed(null);
                            }}
                            className={`transition-colors hover:text-[#F3EFE6] ${
                              lengthCm === tick ? 'font-semibold text-[#D4B07A]' : ''
                            }`}
                          >
                            {tick} cm
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Live Dark Walnut Museum Dossier */}
                <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-5">
                  <div className="relative border border-[#D4B07A]/40 bg-[#261810] shadow-[0_24px_70px_rgba(0,0,0,0.38)]">
                    <CornerBrackets />
                    {/* Dossier header band */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4B07A]/28 bg-[#111D17] px-5 py-3.5">
                      <span className="text-[10.5px] tracking-[0.2em] text-[#F3EFE6] uppercase [font-family:var(--font-mono),monospace]">
                        Ficha técnica estimada
                      </span>
                      <span className="text-[10.5px] tracking-[0.14em] text-[#D4B07A] [font-family:var(--font-mono),monospace]">
                        {calculation.refCode}
                      </span>
                    </div>

                    <div className="p-5 sm:p-6">
                      {/* Price readout */}
                      <p className="text-[10px] tracking-[0.2em] text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]">
                        Inversión estimada · Lima Metropolitana
                      </p>
                      <p className="mt-2 text-2xl leading-[1.15] font-medium tabular-nums tracking-[-0.01em] text-[#D4B07A] [font-family:var(--font-mono),monospace] sm:text-[1.75rem]">
                        {formatPEN(calculation.minPrice)} – {formatPEN(calculation.maxPrice)}
                      </p>
                      <p className="mt-2 text-xs text-[#C9BEAA]">
                        Plazo estimado de taller:{' '}
                        <strong className="font-semibold text-[#F3EFE6] [font-family:var(--font-mono),monospace]">
                          {calculation.minWeeks} – {calculation.maxWeeks} semanas
                        </strong>
                      </p>

                      {/* Structured ledger */}
                      <dl className="mt-6 divide-y divide-[#D4B07A]/15 border-t border-b border-[#D4B07A]/22 text-sm">
                        {[
                          { k: 'Tipología', v: furniture.label },
                          { k: 'Madera', v: `${wood.label} (${wood.latinName})` },
                          { k: 'Origen', v: wood.origin },
                          { k: 'Dureza Janka', v: wood.jankaLbf },
                          { k: 'Acabado', v: `${finish.label} · ${finish.sheenLabel}` },
                          {
                            k: 'Dimensiones',
                            v: `${lengthCm} × ${calculation.depthCm} × ${furniture.heightCm} cm`,
                          },
                          { k: 'Capacidad / módulos', v: calculation.capacity },
                          { k: 'Construcción', v: furniture.structureNote },
                        ].map((row) => (
                          <div
                            key={row.k}
                            className="flex items-baseline justify-between gap-4 py-2.5"
                          >
                            <dt className="shrink-0 text-[10px] tracking-[0.12em] text-[#C9BEAA]/85 uppercase [font-family:var(--font-mono),monospace]">
                              {row.k}
                            </dt>
                            <dd
                              className={`text-right text-xs font-medium text-[#F3EFE6] sm:text-[12.5px] ${
                                row.k === 'Dimensiones' || row.k === 'Dureza Janka'
                                  ? '[font-family:var(--font-mono),monospace]'
                                  : ''
                              }`}
                            >
                              {row.v}
                            </dd>
                          </div>
                        ))}
                      </dl>

                      {/* Wood origin note */}
                      <div className="mt-5 border-l-2 border-[#D4B07A] bg-[#16261F]/80 px-4 py-3 text-xs leading-relaxed text-[#C9BEAA]">
                        <span className="font-semibold text-[#F3EFE6]">Nota de madera: </span>
                        {wood.dryingNote}. Cotización final sujeta a selección física del lote y
                        medición en el espacio.
                      </div>

                      {/* Interactive Visit Inquiry Panel */}
                      <AnimatePresence mode="wait">
                        {specConfirmed ? (
                          <motion.div
                            key="spec-confirmed"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.24, ease: EASE_MUSEUM }}
                            className="mt-6 border border-[#D4B07A]/55 bg-[#16261F] p-4 text-[#F3EFE6]"
                          >
                            <div className="flex items-center gap-2 text-[10.5px] tracking-[0.18em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                              <Check className="h-4 w-4 shrink-0" />
                              <span>Solicitud registrada</span>
                            </div>
                            <p className="mt-2 text-lg font-medium [font-family:var(--font-cormorant),Georgia,serif]">
                              Gracias, {specConfirmed.name}. Folio{' '}
                              <span className="[font-family:var(--font-mono),monospace] text-sm text-[#D4B07A]">
                                {specConfirmed.folio}
                              </span>
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#C9BEAA]">
                              {specConfirmed.summary}
                            </p>
                            <p className="mt-2 text-xs text-[#D4B07A]">
                              Coordinación prevista para {specConfirmed.district} vía{' '}
                              {specConfirmed.contact}.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setSpecConfirmed(null);
                                setSpecFormOpen(false);
                              }}
                              className="mt-4 border-b border-[#D4B07A] pb-0.5 text-[10.5px] tracking-[0.16em] text-[#F3EFE6] uppercase transition-colors hover:text-[#D4B07A]"
                            >
                              Ajustar configuración
                            </button>
                          </motion.div>
                        ) : specFormOpen ? (
                          <motion.form
                            key="spec-form"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.24, ease: EASE_MUSEUM }}
                            onSubmit={handleSpecSubmit}
                            className="mt-6 space-y-3 border-t border-[#D4B07A]/20 pt-5"
                          >
                            <p className="text-[10.5px] font-medium tracking-[0.18em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                              Coordinar visita técnica · {calculation.refCode}
                            </p>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div>
                                <label
                                  htmlFor="spec-name"
                                  className="mb-1 block text-[11px] text-[#C9BEAA]"
                                >
                                  Nombre completo *
                                </label>
                                <input
                                  id="spec-name"
                                  type="text"
                                  value={specName}
                                  onChange={(e) => setSpecName(e.target.value)}
                                  placeholder="Ej. Claudia Mendoza"
                                  className="w-full border border-[#D4B07A]/30 bg-[#111D17] px-3 py-2 text-sm text-[#F3EFE6] placeholder:text-[#C9BEAA]/45 focus:border-[#D4B07A] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor="spec-contact"
                                  className="mb-1 block text-[11px] text-[#C9BEAA]"
                                >
                                  Teléfono o correo *
                                </label>
                                <input
                                  id="spec-contact"
                                  type="text"
                                  value={specContact}
                                  onChange={(e) => setSpecContact(e.target.value)}
                                  placeholder="999 000 000 / correo"
                                  className="w-full border border-[#D4B07A]/30 bg-[#111D17] px-3 py-2 text-sm text-[#F3EFE6] placeholder:text-[#C9BEAA]/45 focus:border-[#D4B07A] focus:outline-none"
                                />
                              </div>
                            </div>
                            <div>
                              <label
                                htmlFor="spec-district"
                                className="mb-1 block text-[11px] text-[#C9BEAA]"
                              >
                                Distrito
                              </label>
                              <select
                                id="spec-district"
                                value={specDistrict}
                                onChange={(e) => setSpecDistrict(e.target.value)}
                                className="w-full border border-[#D4B07A]/30 bg-[#111D17] px-3 py-2 text-sm text-[#F3EFE6] focus:border-[#D4B07A] focus:outline-none"
                              >
                                {LIMA_DISTRICTS.map((dist) => (
                                  <option key={dist} value={dist} className="bg-[#111D17]">
                                    {dist}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label
                                htmlFor="spec-note"
                                className="mb-1 block text-[11px] text-[#C9BEAA]"
                              >
                                Detalles del espacio (opcional)
                              </label>
                              <textarea
                                id="spec-note"
                                rows={2}
                                value={specNote}
                                onChange={(e) => setSpecNote(e.target.value)}
                                placeholder="Acceso por ascensor, piso, tono de madera existente…"
                                className="w-full border border-[#D4B07A]/30 bg-[#111D17] px-3 py-2 text-sm text-[#F3EFE6] placeholder:text-[#C9BEAA]/45 focus:border-[#D4B07A] focus:outline-none"
                              />
                            </div>
                            {specError && (
                              <p role="alert" className="text-xs font-medium text-[#EAB69C]">
                                {specError}
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                              <button
                                type="submit"
                                className="inline-flex flex-1 items-center justify-center gap-2 bg-[#D4B07A] px-4 py-3 text-[11px] font-semibold tracking-[0.16em] text-[#16261F] uppercase transition-colors hover:bg-[#E4C89B]"
                              >
                                <span>Confirmar solicitud</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSpecFormOpen(false);
                                  setSpecError('');
                                }}
                                className="border border-[#D4B07A]/35 px-4 py-3 text-[11px] tracking-[0.14em] text-[#C9BEAA] uppercase transition-colors hover:border-[#D4B07A] hover:text-[#F3EFE6]"
                              >
                                Cerrar
                              </button>
                            </div>
                          </motion.form>
                        ) : (
                          <motion.button
                            key="spec-cta"
                            type="button"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setSpecFormOpen(true)}
                            className="mt-6 flex w-full items-center justify-center gap-2.5 bg-[#D4B07A] px-5 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#16261F] uppercase transition-colors hover:bg-[#E4C89B]"
                          >
                            <span>Solicitar visita técnica</span>
                            <ArrowRight className="h-4 w-4" />
                          </motion.button>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </section>

          {/* 4. INTERACTIVE RESTORATION BEFORE / AFTER SLIDER (DARK WALNUT GALLERY) */}
          <section
            id="restauracion"
            className="border-b border-[#D4B07A]/25 bg-[#1B110B] px-4 py-16 sm:px-8 sm:py-22 lg:px-10 lg:py-24"
          >
            <div className="mx-auto max-w-6xl">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, ease: EASE_MUSEUM }}
                className="mb-10 flex flex-col justify-between gap-4 border-b border-[#D4B07A]/25 pb-6 md:flex-row md:items-end"
              >
                <div className="max-w-xl">
                  <p className="text-[10.5px] tracking-[0.24em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                    III · Restauración patrimonial
                  </p>
                  <h2 className="mt-2.5 text-3xl leading-[1.06] font-normal text-[#F3EFE6] [font-family:var(--font-cormorant),Georgia,serif] sm:text-4xl lg:text-5xl">
                    Recuperamos la integridad de cada ensamble
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#C9BEAA]">
                  Desliza el divisor vertical sobre este estudio de sillón de estilo colonial en
                  cedro peruano (c. 1938) para comparar el estado de ingreso frente al acabado final
                  de taller.
                </p>
              </motion.div>

              {/* Museum comparison frame in dark walnut & brass */}
              <div className="relative border border-[#D4B07A]/35 bg-[#261810] p-2.5 shadow-[0_26px_75px_rgba(0,0,0,0.45)] sm:p-5">
                <CornerBrackets />
                <div
                  ref={stageRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="relative aspect-[16/10] w-full cursor-ew-resize touch-pan-y overflow-hidden border border-[#D4B07A]/35 select-none sm:aspect-[16/9]"
                >
                  {/* BEFORE base layer */}
                  <div className="absolute inset-0">
                    <CedarArmchairPanel mode="before" />
                  </div>

                  {/* AFTER clipped overlay */}
                  <div
                    className="absolute inset-0"
                    style={{ clipPath: `inset(0 0 0 ${restorePercent}%)` }}
                  >
                    <CedarArmchairPanel mode="after" />
                  </div>

                  {/* Corner archival labels */}
                  <div
                    className={`pointer-events-none absolute top-3 left-3 border border-[#D4B07A]/45 bg-[#261810]/92 px-2.5 py-1 text-[9.5px] tracking-[0.14em] text-[#F3EFE6] uppercase backdrop-blur-sm transition-opacity [font-family:var(--font-mono),monospace] sm:top-5 sm:left-5 sm:text-[10px] ${
                      restorePercent < 14 ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    ANTES · Ingreso
                  </div>
                  <div
                    className={`pointer-events-none absolute top-3 right-3 border border-[#D4B07A]/55 bg-[#16261F]/92 px-2.5 py-1 text-[9.5px] tracking-[0.14em] text-[#D4B07A] uppercase backdrop-blur-sm transition-opacity [font-family:var(--font-mono),monospace] sm:top-5 sm:right-5 sm:text-[10px] ${
                      restorePercent > 86 ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    DESPUÉS · Restaurado
                  </div>

                  {/* Vertical brass divider & medallion handle */}
                  <div
                    className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-[#D4B07A] shadow-[0_0_14px_rgba(0,0,0,0.65)]"
                    style={{ left: `${restorePercent}%` }}
                  >
                    <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-[#D4B07A] bg-[#16261F] text-[#D4B07A] shadow-[0_8px_24px_rgba(0,0,0,0.55)]">
                      <MoveHorizontal className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                {/* Accessible range bar & quick jumps */}
                <div className="mt-4 flex flex-col gap-3 border-t border-[#D4B07A]/20 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-1 items-center gap-3">
                    <label
                      htmlFor="el-arte-restore-range"
                      className="shrink-0 text-[10px] tracking-[0.16em] text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]"
                    >
                      Divisor
                    </label>
                    <input
                      id="el-arte-restore-range"
                      type="range"
                      min={0}
                      max={100}
                      value={restorePercent}
                      onChange={(e) => setRestorePercent(Number(e.target.value))}
                      aria-label="Porcentaje de comparación entre estado antes y después de la restauración"
                      className="el-arte-brass-range max-w-sm"
                    />
                    <span className="w-11 shrink-0 text-right text-[11px] font-medium tabular-nums text-[#D4B07A] [font-family:var(--font-mono),monospace]">
                      {restorePercent}%
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { label: 'Ver antes', val: 100 },
                      { label: '50 / 50', val: 50 },
                      { label: 'Ver después', val: 0 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setRestorePercent(preset.val)}
                        aria-pressed={restorePercent === preset.val}
                        className={`border px-3 py-1.5 text-[10px] tracking-[0.14em] uppercase transition-colors [font-family:var(--font-mono),monospace] ${
                          restorePercent === preset.val
                            ? 'border-[#D4B07A] bg-[#D4B07A] font-semibold text-[#16261F]'
                            : 'border-[#D4B07A]/28 bg-[#16261F]/60 text-[#C9BEAA] hover:border-[#D4B07A] hover:text-[#F3EFE6]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Museum Before / After comparison ledger */}
              <div className="mt-6 grid grid-cols-1 gap-px border border-[#D4B07A]/25 bg-[#D4B07A]/25 md:grid-cols-2">
                <div className="bg-[#261810] p-5 sm:p-6">
                  <p className="text-[10.5px] tracking-[0.18em] text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]">
                    ANTES · Diagnóstico de ingreso
                  </p>
                  <p className="mt-2 text-xl font-normal text-[#F3EFE6] [font-family:var(--font-cormorant),Georgia,serif]">
                    Barniz envejecido, junta suelta, pátina opaca
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#C9BEAA]">
                    Goma laca oxidada y quebradiza, fisura longitudinal en el copete tallado,
                    espiga delantera izquierda fatigada y rejilla de asiento vencida por humedad.
                  </p>
                </div>
                <div className="bg-[#16261F] p-5 sm:p-6">
                  <p className="text-[10.5px] tracking-[0.18em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                    DESPUÉS · Intervención reversible
                  </p>
                  <p className="mt-2 text-xl font-normal text-[#F3EFE6] [font-family:var(--font-cormorant),Georgia,serif]">
                    Decapado manual, ensamble de cola de milano, aceite de linaza
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#C9BEAA]">
                    Limpieza sin lijadoras abrasivas, llave de nogal en la fisura del respaldo,
                    clavijas nuevas ajustadas, esterilla tejida tensada y aceite de linaza frotado.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 5. WORKSHOP PROCESS, GUARANTEE & DIRECT VISIT INQUIRY */}
          <section
            id="proceso"
            className="border-b border-[#D4B07A]/25 bg-[#16261F] px-4 py-16 sm:px-8 sm:py-22 lg:px-10 lg:py-24"
          >
            <div className="mx-auto max-w-7xl">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, ease: EASE_MUSEUM }}
                className="mb-10 max-w-2xl"
              >
                <p className="text-[10.5px] tracking-[0.24em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                  IV · Oficio &amp; garantía
                </p>
                <h2 className="mt-2.5 text-3xl leading-[1.06] font-normal text-[#F3EFE6] [font-family:var(--font-cormorant),Georgia,serif] sm:text-4xl lg:text-5xl">
                  Cuatro etapas en nuestro taller
                </h2>
              </motion.div>

              {/* Four gallery process stages */}
              <ol className="grid grid-cols-1 border-t border-b border-[#D4B07A]/28 bg-[#111D17]/55 md:grid-cols-2 lg:grid-cols-4">
                {WORKSHOP_STEPS.map((step, idx) => (
                  <motion.li
                    key={step.num}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE_MUSEUM }}
                    className={`flex flex-col justify-between p-6 ${
                      idx > 0 ? 'border-t border-[#D4B07A]/18 md:border-t-0' : ''
                    } ${idx % 2 === 1 ? 'md:border-l md:border-[#D4B07A]/18' : ''} ${
                      idx >= 2 ? 'md:border-t md:border-[#D4B07A]/18 lg:border-t-0' : ''
                    } ${idx > 0 ? 'lg:border-l lg:border-[#D4B07A]/18' : ''}`}
                  >
                    <div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-4xl leading-none font-normal text-[#D4B07A] [font-family:var(--font-cormorant),Georgia,serif]">
                          {step.roman}
                        </span>
                        <span className="text-[10px] tracking-[0.18em] text-[#C9BEAA]/75 [font-family:var(--font-mono),monospace]">
                          {step.num}
                        </span>
                      </div>
                      <h3 className="mt-4 text-2xl font-normal text-[#F3EFE6] [font-family:var(--font-cormorant),Georgia,serif]">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#C9BEAA]">{step.detail}</p>
                    </div>
                    <p className="mt-6 border-t border-[#D4B07A]/16 pt-3 text-[10px] tracking-[0.14em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                      {step.meta}
                    </p>
                  </motion.li>
                ))}
              </ol>

              {/* Guarantee & Direct Visit Inquiry Chamber */}
              <div className="relative mt-14 grid grid-cols-1 gap-8 border border-[#D4B07A]/32 bg-[#261810] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.34)] sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
                <CornerBrackets />
                <div className="min-w-0 lg:col-span-5">
                  <div className="flex items-center gap-2 text-[10.5px] tracking-[0.2em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>Garantía estructural de 15 años</span>
                  </div>
                  <h3 className="mt-3 text-3xl leading-[1.08] font-normal text-[#F3EFE6] [font-family:var(--font-cormorant),Georgia,serif] sm:text-[2.25rem]">
                    Agenda una visita al taller o revisión técnica
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#C9BEAA]">
                    Atendemos proyectos residenciales, estudios de arquitectura y restauración de
                    piezas heredadas. Revisamos muestras reales de madera en Jr. Santa Rosa,
                    Barranco, y coordinamos la toma de medidas en obra o a domicilio.
                  </p>

                  <dl className="mt-6 space-y-3 border-t border-[#D4B07A]/20 pt-5 text-xs">
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]">
                        Estudio &amp; salón
                      </dt>
                      <dd className="font-medium text-[#F3EFE6]">Jr. Santa Rosa, Barranco</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]">
                        Planta de obra
                      </dt>
                      <dd className="font-medium text-[#F3EFE6]">Villa El Salvador, Lima</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]">
                        Atención
                      </dt>
                      <dd className="font-medium text-[#D4B07A] [font-family:var(--font-mono),monospace]">
                        Mar – Sáb · 09:30 – 18:30
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="min-w-0 lg:col-span-7">
                  <AnimatePresence mode="wait">
                    {visitConfirmed ? (
                      <motion.div
                        key="visit-confirmed"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.26, ease: EASE_MUSEUM }}
                        className="flex h-full flex-col justify-center border border-[#D4B07A]/50 bg-[#16261F] p-6 text-[#F3EFE6] sm:p-8"
                      >
                        <div className="flex items-center gap-2 text-[10.5px] tracking-[0.2em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                          <Check className="h-4 w-4 shrink-0" />
                          <span>Visita registrada en agenda</span>
                        </div>
                        <h4 className="mt-3 text-3xl font-normal [font-family:var(--font-cormorant),Georgia,serif]">
                          Gracias, {visitConfirmed.name}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-[#C9BEAA]">
                          Tu solicitud de{' '}
                          <strong className="text-[#F3EFE6]">{visitConfirmed.service}</strong> en{' '}
                          <strong className="text-[#F3EFE6]">{visitConfirmed.district}</strong> quedó
                          registrada con el folio{' '}
                          <span className="[font-family:var(--font-mono),monospace] text-[#D4B07A]">
                            {visitConfirmed.folio}
                          </span>
                          . Nos comunicaremos vía {visitConfirmed.contact} para confirmar día y hora.
                        </p>
                        {visitConfirmed.note && (
                          <p className="mt-3 border-l border-[#D4B07A]/55 pl-3 text-xs text-[#D4B07A] italic">
                            “{visitConfirmed.note}”
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setVisitConfirmed(null);
                            setVisitNote('');
                          }}
                          className="mt-6 self-start border-b border-[#D4B07A] pb-0.5 text-[10.5px] tracking-[0.16em] text-[#F3EFE6] uppercase transition-colors hover:text-[#D4B07A]"
                        >
                          Enviar otra consulta
                        </button>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="visit-form"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        onSubmit={handleVisitSubmit}
                        className="space-y-4 border border-[#D4B07A]/22 bg-[#16261F]/80 p-4 sm:p-6"
                      >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="visit-name"
                              className="mb-1.5 block text-[10px] tracking-[0.16em] text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]"
                            >
                              Nombre completo *
                            </label>
                            <input
                              id="visit-name"
                              type="text"
                              value={visitName}
                              onChange={(e) => setVisitName(e.target.value)}
                              placeholder="Tu nombre"
                              className="w-full border border-[#D4B07A]/30 bg-[#111D17] px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#C9BEAA]/45 focus:border-[#D4B07A] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="visit-contact"
                              className="mb-1.5 block text-[10px] tracking-[0.16em] text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]"
                            >
                              WhatsApp o correo *
                            </label>
                            <input
                              id="visit-contact"
                              type="text"
                              value={visitContact}
                              onChange={(e) => setVisitContact(e.target.value)}
                              placeholder="+51 999 000 000"
                              className="w-full border border-[#D4B07A]/30 bg-[#111D17] px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#C9BEAA]/45 focus:border-[#D4B07A] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="visit-service"
                              className="mb-1.5 block text-[10px] tracking-[0.16em] text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]"
                            >
                              Tipo de consulta
                            </label>
                            <select
                              id="visit-service"
                              value={visitService}
                              onChange={(e) => setVisitService(e.target.value)}
                              className="w-full border border-[#D4B07A]/30 bg-[#111D17] px-3.5 py-2.5 text-sm text-[#F3EFE6] focus:border-[#D4B07A] focus:outline-none"
                            >
                              <option value="Mueble a medida" className="bg-[#111D17]">
                                Mueble a medida
                              </option>
                              <option value="Restauración patrimonial" className="bg-[#111D17]">
                                Restauración patrimonial
                              </option>
                              <option value="Visita al taller" className="bg-[#111D17]">
                                Visita al taller en Barranco
                              </option>
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor="visit-district"
                              className="mb-1.5 block text-[10px] tracking-[0.16em] text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]"
                            >
                              Distrito
                            </label>
                            <select
                              id="visit-district"
                              value={visitDistrict}
                              onChange={(e) => setVisitDistrict(e.target.value)}
                              className="w-full border border-[#D4B07A]/30 bg-[#111D17] px-3.5 py-2.5 text-sm text-[#F3EFE6] focus:border-[#D4B07A] focus:outline-none"
                            >
                              {LIMA_DISTRICTS.map((dist) => (
                                <option key={dist} value={dist} className="bg-[#111D17]">
                                  {dist}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="visit-note"
                            className="mb-1.5 block text-[10px] tracking-[0.16em] text-[#C9BEAA] uppercase [font-family:var(--font-mono),monospace]"
                          >
                            Breve nota sobre la pieza o espacio
                          </label>
                          <textarea
                            id="visit-note"
                            rows={3}
                            value={visitNote}
                            onChange={(e) => setVisitNote(e.target.value)}
                            placeholder="Ej. Comedor en nogal para 8 personas, o restauración de credenza heredada de los años 50…"
                            className="w-full border border-[#D4B07A]/30 bg-[#111D17] px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#C9BEAA]/45 focus:border-[#D4B07A] focus:outline-none"
                          />
                        </div>

                        {visitError && (
                          <p role="alert" className="text-xs font-medium text-[#EAB69C]">
                            {visitError}
                          </p>
                        )}

                        <button
                          type="submit"
                          className="inline-flex w-full items-center justify-center gap-2.5 bg-[#D4B07A] px-6 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#16261F] uppercase transition-colors hover:bg-[#E4C89B] sm:w-auto sm:px-8"
                        >
                          <span>Solicitar visita al taller</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* 6. MUSEUM ATELIER FOOTER (pb-24 clearance for ShowcaseFloatingBar) */}
        <footer className="bg-[#0E1914] px-4 pt-14 pb-24 text-[#F3EFE6] sm:px-8 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 gap-10 pb-12 md:grid-cols-12">
              <div className="min-w-0 md:col-span-5">
                <div className="flex items-center gap-3">
                  <JoineryEmblem />
                  <div>
                    <p className="text-2xl font-medium tracking-[0.22em] text-[#F3EFE6] [font-family:var(--font-cormorant),Georgia,serif]">
                      EL ARTE
                    </p>
                    <p className="text-[10px] tracking-[0.22em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                      Ebanistería &amp; Restauración
                    </p>
                  </div>
                </div>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#C9BEAA]">
                  Muebles a medida en madera maciza peruana, tallado fino y conservación de
                  mobiliario patrimonial en Lima.
                </p>
              </div>

              <div className="min-w-0 md:col-span-4">
                <p className="text-[10px] tracking-[0.2em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                  Taller &amp; Planta
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#F3EFE6]">
                  Jr. Santa Rosa, Barranco · Planta Villa El Salvador
                </p>
                <p className="mt-1.5 text-xs text-[#C9BEAA]">
                  Lima, Perú · Martes a sábado, 09:30 – 18:30 (con cita previa)
                </p>
                <p className="mt-2.5 text-xs text-[#C9BEAA] [font-family:var(--font-mono),monospace]">
                  taller@ebanisteriaelarte.pe · (01) 247-0000
                </p>
              </div>

              <div className="min-w-0 md:col-span-3">
                <p className="text-[10px] tracking-[0.2em] text-[#D4B07A] uppercase [font-family:var(--font-mono),monospace]">
                  Índice
                </p>
                <ul className="mt-3 space-y-2.5 text-[11px] tracking-[0.14em] uppercase">
                  {CHAPTER_INDEX.map((chapter) => (
                    <li key={chapter.href}>
                      <a
                        href={chapter.href}
                        className="inline-flex items-baseline gap-2 text-[#C9BEAA] transition-colors hover:text-[#D4B07A]"
                      >
                        <span className="text-[#D4B07A]/80 [font-family:var(--font-cormorant),Georgia,serif]">
                          {chapter.numeral}.
                        </span>
                        <span>{chapter.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col items-start justify-between gap-2 border-t border-[#D4B07A]/20 pt-6 text-[11px] text-[#C9BEAA] sm:flex-row sm:items-center">
              <p className="[font-family:var(--font-mono),monospace]">
                Ebanistería El Arte · Barranco, Lima
              </p>
              <p className="text-[13px] text-[#D4B07A] italic [font-family:var(--font-cormorant),Georgia,serif]">
                Concepto de rediseño funcional — Caso de estudio de portafolio
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default EbanisteriaElArteSite;
