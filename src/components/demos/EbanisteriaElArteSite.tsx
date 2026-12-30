'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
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
    baseHex: '#5A3A28',
    midHex: '#432A1C',
    darkHex: '#28170E',
    highlightHex: '#8C6245',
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
    baseHex: '#8E4E31',
    midHex: '#733B22',
    darkHex: '#4C2412',
    highlightHex: '#B87B55',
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
    baseHex: '#7C512D',
    midHex: '#613C1F',
    darkHex: '#3B2210',
    highlightHex: '#AD7D4B',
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
    baseHex: '#A67A4B',
    midHex: '#8A6035',
    darkHex: '#593A1E',
    highlightHex: '#CEA878',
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
    tintHex: '#9C6B3B',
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
    tintHex: '#B0854A',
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
    num: '01',
    title: 'Selección de tabla',
    detail:
      'Elegimos tablones consecutivos de la misma troza para lograr continuidad cromática y lectura serena de la veta.',
    meta: 'Lote trazable · Barranco',
  },
  {
    num: '02',
    title: 'Secado & ensamble',
    detail:
      'Aclimatamos la madera a la humedad costera de Lima antes de labrar uniones de caja, espiga y cola de milano.',
    meta: '11–12% humedad objetivo',
  },
  {
    num: '03',
    title: 'Acabado a mano',
    detail:
      'Lijado progresivo hasta grano 400 y manos finas de aceite, barniz miel o cera frotadas con paño sin selladores plásticos.',
    meta: 'Poro abierto y reparable',
  },
  {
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

function JoineryEmblem({ light = false }: { light?: boolean }) {
  const stroke = light ? '#F3EFE6' : '#3B2418';
  const accent = '#9C6B3B';
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="2" width="24" height="24" stroke={stroke} strokeWidth="1.2" />
      <path d="M2 10H10L12.5 7.5V20.5L10 18H2" stroke={stroke} strokeWidth="1.15" />
      <path d="M26 10H18L15.5 7.5V20.5L18 18H26" stroke={accent} strokeWidth="1.25" />
      <line x1="14" y1="2" x2="14" y2="26" stroke={stroke} strokeWidth="0.7" strokeOpacity="0.4" />
    </svg>
  );
}

function WoodGrainSwatch({ wood }: { wood: WoodSpecies }) {
  const patternId = `el-arte-swatch-${wood.id}`;
  return (
    <svg
      viewBox="0 0 120 42"
      className="block h-10 w-full border border-[#3B2418]/20"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={`${patternId}-bg`} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0%" stopColor={wood.baseHex} />
          <stop offset="48%" stopColor={wood.midHex} />
          <stop offset="100%" stopColor={wood.baseHex} />
        </linearGradient>
      </defs>
      <rect width="120" height="42" fill={`url(#${patternId}-bg)`} />
      <path
        d="M0 6 C 28 3, 52 10, 82 6 S 108 4, 120 7"
        fill="none"
        stroke={wood.darkHex}
        strokeWidth="1.4"
        strokeOpacity="0.42"
      />
      <path
        d="M0 12 C 26 15, 58 9, 86 14 S 110 11, 120 13"
        fill="none"
        stroke={wood.highlightHex}
        strokeWidth="0.9"
        strokeOpacity="0.34"
      />
      <path
        d="M0 19 C 34 15, 62 24, 92 18 S 112 20, 120 19"
        fill="none"
        stroke={wood.darkHex}
        strokeWidth="1.8"
        strokeOpacity="0.36"
      />
      <path
        d="M0 26 C 22 30, 52 22, 84 27 S 108 25, 120 28"
        fill="none"
        stroke={wood.highlightHex}
        strokeWidth="1.0"
        strokeOpacity="0.32"
      />
      <path
        d="M0 33 C 30 30, 56 37, 88 33 S 110 35, 120 32"
        fill="none"
        stroke={wood.darkHex}
        strokeWidth="1.5"
        strokeOpacity="0.4"
      />
      <path
        d="M0 39 C 32 37, 68 41, 120 38"
        fill="none"
        stroke={wood.highlightHex}
        strokeWidth="0.7"
        strokeOpacity="0.25"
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
  const drawH =
    furniture.id === 'librero'
      ? furniture.heightCm * heightScale
      : furniture.heightCm * heightScale;
  const topY = floorY - drawH;
  const depthDraw = view === 'planta' ? Math.max(46, depthCm * 1.25) : 0;
  const planTop = 152 - depthDraw / 2;
  const planBottom = 152 + depthDraw / 2;

  const dimLineY = floorY + 32;
  const planDimY = planBottom + 36;
  const ink = '#3B2418';
  const rule = '#9C6B3B';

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
        <pattern id="el-arte-bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke="#3B2418"
            strokeOpacity="0.06"
            strokeWidth="0.7"
          />
        </pattern>
        <linearGradient id={woodFillId} x1="0" y1="0" x2="1" y2="0.18">
          <stop offset="0%" stopColor={wood.baseHex} />
          <stop offset="50%" stopColor={wood.midHex} />
          <stop offset="100%" stopColor={wood.darkHex} />
        </linearGradient>
        <linearGradient id={sheenId} x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#F8F0DF" stopOpacity={finish.sheenOpacity + 0.06} />
          <stop offset="42%" stopColor="#F8F0DF" stopOpacity="0" />
          <stop offset="100%" stopColor="#1D120B" stopOpacity="0.16" />
        </linearGradient>
      </defs>

      <rect width={vbW} height={vbH} fill="#EFEADE" />
      <rect width={vbW} height={vbH} fill="url(#el-arte-bp-grid)" />

      {/* Corner plate registration marks */}
      <g stroke={ink} strokeOpacity="0.28" strokeWidth="0.9">
        <path d="M16 26V16H26" fill="none" />
        <path d="M624 26V16H614" fill="none" />
        <path d="M16 284V294H26" fill="none" />
        <path d="M624 284V294H614" fill="none" />
      </g>

      {/* Center axis guide */}
      <line
        x1={centerX}
        y1={28}
        x2={centerX}
        y2={floorY + 12}
        stroke={rule}
        strokeOpacity="0.3"
        strokeWidth="0.8"
        strokeDasharray="4 4"
      />

      {view === 'alzado' ? (
        <g>
          {/* Baseline floor datum */}
          <line x1="48" y1={floorY} x2="592" y2={floorY} stroke={ink} strokeOpacity="0.45" strokeWidth="1" />

          {furniture.id === 'mesa' && (
            <g>
              {/* Legs */}
              <polygon
                points={`${left + 20},${topY + 16} ${left + 32},${topY + 16} ${left + 28},${floorY} ${left + 19},${floorY}`}
                fill={`url(#${woodFillId})`}
                stroke={ink}
                strokeWidth="1.2"
              />
              <polygon
                points={`${right - 32},${topY + 16} ${right - 20},${topY + 16} ${right - 19},${floorY} ${right - 28},${floorY}`}
                fill={`url(#${woodFillId})`}
                stroke={ink}
                strokeWidth="1.2"
              />
              {/* Back legs slight perspective */}
              <rect
                x={left + 39}
                y={topY + 20}
                width="7"
                height={drawH - 22}
                fill={wood.darkHex}
                fillOpacity="0.4"
              />
              <rect
                x={right - 46}
                y={topY + 20}
                width="7"
                height={drawH - 22}
                fill={wood.darkHex}
                fillOpacity="0.4"
              />
              {/* Optional solid center stretcher for long spans */}
              {lengthCm >= 220 && (
                <rect
                  x={left + 26}
                  y={floorY - 46}
                  width={drawW - 52}
                  height="8"
                  fill={`url(#${woodFillId})`}
                  stroke={ink}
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
                fillOpacity="0.88"
                stroke={ink}
                strokeWidth="1.1"
              />
              {/* Solid slab top */}
              <rect
                x={left}
                y={topY}
                width={drawW}
                height="13"
                fill={`url(#${woodFillId})`}
                stroke={ink}
                strokeWidth="1.3"
              />
              <rect x={left} y={topY} width={drawW} height="13" fill={`url(#${sheenId})`} />
              {/* Tenon peg dots */}
              <circle cx={left + 26} cy={topY + 18.5} r="1.4" fill={rule} />
              <circle cx={right - 26} cy={topY + 18.5} r="1.4" fill={rule} />
            </g>
          )}

          {furniture.id === 'credenza' && (
            <g>
              {/* Legs */}
              <polygon
                points={`${left + 22},${floorY - 34} ${left + 32},${floorY - 34} ${left + 25},${floorY} ${left + 17},${floorY}`}
                fill={`url(#${woodFillId})`}
                stroke={ink}
                strokeWidth="1.15"
              />
              <polygon
                points={`${right - 32},${floorY - 34} ${right - 22},${floorY - 34} ${right - 17},${floorY} ${right - 25},${floorY}`}
                fill={`url(#${woodFillId})`}
                stroke={ink}
                strokeWidth="1.15"
              />
              {lengthCm >= 220 && (
                <rect
                  x={centerX - 4}
                  y={floorY - 34}
                  width="8"
                  height="34"
                  fill={wood.darkHex}
                  stroke={ink}
                  strokeWidth="1"
                />
              )}
              {/* Lower rail */}
              <rect
                x={left + 18}
                y={floorY - 38}
                width={drawW - 36}
                height="6"
                fill={wood.darkHex}
                stroke={ink}
                strokeWidth="1"
              />
              {/* Main case */}
              <rect
                x={left}
                y={topY + 7}
                width={drawW}
                height={drawH - 44}
                fill={`url(#${woodFillId})`}
                stroke={ink}
                strokeWidth="1.3"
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
                      stroke={ink}
                      strokeOpacity="0.62"
                      strokeWidth="0.95"
                    />
                    <line
                      x1={bx + 6}
                      y1={by + bh * 0.34}
                      x2={bx + bayW - 6}
                      y2={by + bh * 0.31}
                      stroke={wood.highlightHex}
                      strokeOpacity="0.32"
                      strokeWidth="0.9"
                    />
                    <line
                      x1={bx + 6}
                      y1={by + bh * 0.67}
                      x2={bx + bayW - 6}
                      y2={by + bh * 0.7}
                      stroke={wood.darkHex}
                      strokeOpacity="0.4"
                      strokeWidth="0.9"
                    />
                    <rect
                      x={i % 2 === 0 ? bx + bayW - 10 : bx + 7}
                      y={by + 16}
                      width="2.5"
                      height="14"
                      fill="#C9A26B"
                      stroke={ink}
                      strokeWidth="0.5"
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
                stroke={ink}
                strokeWidth="1.2"
              />
            </g>
          )}

          {furniture.id === 'escritorio' && (
            <g>
              {/* Legs */}
              <polygon
                points={`${left + 16},${topY + 26} ${left + 27},${topY + 26} ${left + 22},${floorY} ${left + 14},${floorY}`}
                fill={`url(#${woodFillId})`}
                stroke={ink}
                strokeWidth="1.15"
              />
              <polygon
                points={`${right - 27},${topY + 26} ${right - 16},${topY + 26} ${right - 14},${floorY} ${right - 22},${floorY}`}
                fill={`url(#${woodFillId})`}
                stroke={ink}
                strokeWidth="1.15"
              />
              {/* Back modesty stretcher */}
              <rect
                x={left + 22}
                y={topY + 46}
                width={drawW - 44}
                height="16"
                fill={wood.darkHex}
                fillOpacity="0.55"
                stroke={ink}
                strokeOpacity="0.55"
                strokeWidth="0.9"
              />
              {/* Drawer rail box */}
              <rect
                x={left + 12}
                y={topY + 10}
                width={drawW - 24}
                height="24"
                fill={`url(#${woodFillId})`}
                stroke={ink}
                strokeWidth="1.2"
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
                      stroke={ink}
                      strokeOpacity="0.6"
                      strokeWidth="0.9"
                    />
                    <rect
                      x={bx + bayW / 2 - 6}
                      y={topY + 21}
                      width="12"
                      height="2.2"
                      fill="#C9A26B"
                      stroke={ink}
                      strokeWidth="0.45"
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
                stroke={ink}
                strokeWidth="1.3"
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
                fillOpacity="0.18"
                stroke={ink}
                strokeWidth="1.1"
              />
              {/* Outer frame */}
              <rect
                x={left}
                y={topY + 6}
                width="6"
                height={drawH - 16}
                fill={`url(#${woodFillId})`}
                stroke={ink}
                strokeWidth="1.05"
              />
              <rect
                x={right - 6}
                y={topY + 6}
                width="6"
                height={drawH - 16}
                fill={`url(#${woodFillId})`}
                stroke={ink}
                strokeWidth="1.05"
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
                    stroke={ink}
                    strokeWidth="0.9"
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
                    stroke={ink}
                    strokeWidth="0.8"
                  />
                );
              })}
              {/* Subtle book silhouettes on two shelves */}
              {Array.from({ length: bays }, (_, b) => {
                const bx = left + (b * drawW) / bays + 10;
                const slotH = 18;
                const baseY = topY + 10 + 0.4 * (drawH - 22);
                return (
                  <g key={b} fill={b % 2 === 0 ? '#2F3E34' : '#9C6B3B'} fillOpacity="0.28">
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
                stroke={ink}
                strokeWidth="1.2"
              />
              {/* Plinth base */}
              <rect
                x={left + 2}
                y={floorY - 11}
                width={drawW - 4}
                height="11"
                fill={wood.darkHex}
                stroke={ink}
                strokeWidth="1.15"
              />
            </g>
          )}

          {/* Horizontal width dimension line */}
          <g stroke={ink} strokeWidth="0.9">
            <line x1={left} y1={floorY + 12} x2={left} y2={dimLineY + 7} strokeOpacity="0.45" />
            <line x1={right} y1={floorY + 12} x2={right} y2={dimLineY + 7} strokeOpacity="0.45" />
            <line x1={left} y1={dimLineY} x2={right} y2={dimLineY} />
            <path d={`M${left + 6} ${dimLineY - 3} L${left} ${dimLineY} L${left + 6} ${dimLineY + 3}`} fill="none" />
            <path d={`M${right - 6} ${dimLineY - 3} L${right} ${dimLineY} L${right - 6} ${dimLineY + 3}`} fill="none" />
          </g>
          <rect x={centerX - 42} y={dimLineY - 10} width="84" height="20" fill="#EFEADE" />
          <text
            x={centerX}
            y={dimLineY + 4}
            textAnchor="middle"
            fill={ink}
            fontSize="11.5"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.06em"
          >
            {lengthCm} cm
          </text>

          {/* Vertical height dimension line */}
          <g stroke={ink} strokeWidth="0.9">
            <line x1={right + 14} y1={topY} x2={right + 38} y2={topY} strokeOpacity="0.45" />
            <line x1={right + 14} y1={floorY} x2={right + 38} y2={floorY} strokeOpacity="0.45" />
            <line x1={right + 31} y1={topY} x2={right + 31} y2={floorY} />
            <path d={`M${right + 28} ${topY + 6} L${right + 31} ${topY} L${right + 34} ${topY + 6}`} fill="none" />
            <path d={`M${right + 28} ${floorY - 6} L${right + 31} ${floorY} L${right + 34} ${floorY - 6}`} fill="none" />
          </g>
          <rect
            x={right + 36}
            y={topY + drawH / 2 - 10}
            width="52"
            height="20"
            fill="#EFEADE"
          />
          <text
            x={right + 39}
            y={topY + drawH / 2 + 4}
            fill={ink}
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
            stroke={ink}
            strokeWidth="1.35"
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
              stroke={i === 1 ? wood.darkHex : wood.highlightHex}
              strokeOpacity={i === 1 ? 0.45 : 0.25}
              strokeWidth={i === 1 ? 1.1 : 0.75}
            />
          ))}

          {/* Internal leg / bay structure dashed plan */}
          <rect
            x={left + 18}
            y={planTop + 12}
            width={drawW - 36}
            height={depthDraw - 24}
            fill="none"
            stroke="#F3EFE6"
            strokeOpacity="0.48"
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
                stroke="#F3EFE6"
                strokeOpacity="0.42"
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
            fill="#5C4334"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.14em"
          >
            VETA LONGITUDINAL · {furniture.topThicknessCm.toFixed(1)} CM DE ESPESOR
          </text>

          {/* Width dimension */}
          <g stroke={ink} strokeWidth="0.9">
            <line x1={left} y1={planBottom + 12} x2={left} y2={planDimY + 8} strokeOpacity="0.45" />
            <line x1={right} y1={planBottom + 12} x2={right} y2={planDimY + 8} strokeOpacity="0.45" />
            <line x1={left} y1={planDimY} x2={right} y2={planDimY} />
          </g>
          <rect x={centerX - 42} y={planDimY - 10} width="84" height="20" fill="#EFEADE" />
          <text
            x={centerX}
            y={planDimY + 4}
            textAnchor="middle"
            fill={ink}
            fontSize="11.5"
            fontFamily="var(--font-mono), monospace"
          >
            {lengthCm} cm
          </text>

          {/* Depth dimension */}
          <g stroke={ink} strokeWidth="0.9">
            <line x1={right + 12} y1={planTop} x2={right + 36} y2={planTop} strokeOpacity="0.45" />
            <line x1={right + 12} y1={planBottom} x2={right + 36} y2={planBottom} strokeOpacity="0.45" />
            <line x1={right + 28} y1={planTop} x2={right + 28} y2={planBottom} />
            <path d={`M${right + 25} ${planTop + 6} L${right + 28} ${planTop} L${right + 31} ${planTop + 6}`} fill="none" />
            <path d={`M${right + 25} ${planBottom - 6} L${right + 28} ${planBottom} L${right + 31} ${planBottom - 6}`} fill="none" />
          </g>
          <text
            x={right + 38}
            y={156}
            fill={ink}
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
    <div className="relative h-full w-full overflow-hidden bg-[#E5DAC6]" aria-hidden="true">
      {/* Real museum-catalog restored Peruvian colonial cedar armchair */}
      <img
        src="/images/projects/ebanisteria-armchair.webp"
        alt={
          isBefore
            ? 'Sillón colonial de cedro antes de restauración: barniz oxidado y patina envejecida'
            : 'Sillón colonial de cedro restaurado: aceite de linaza satinado y esterilla tensada'
        }
        className="h-full w-full object-cover object-center select-none pointer-events-none"
        draggable={false}
        style={
          isBefore
            ? { filter: 'grayscale(0.62) sepia(0.36) contrast(0.84) brightness(0.9) saturate(0.55)' }
            : { filter: 'contrast(1.05) saturate(1.1) brightness(1.01)' }
        }
      />

      {/* Archival patina / linseed warmth atmospheric glaze */}
      {isBefore ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(92,73,58,0.06) 30%, rgba(46,35,26,0.34) 100%)',
          }}
        />
      ) : (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, rgba(232,201,150,0.14) 0%, rgba(255,255,255,0) 48%, rgba(59,36,24,0.08) 100%)',
          }}
        />
      )}

      {/* Subtle architectural hairline inner frame */}
      <div className="pointer-events-none absolute inset-3 border border-[#3B2418]/18 sm:inset-4" />

      {/* Crisp HTML archival callout footer */}
      {isBefore ? (
        <div className="pointer-events-none absolute bottom-5 left-5 max-w-[260px] border border-[#3B2418]/30 bg-[#F3EFE6]/92 px-3 py-2 sm:bottom-6 sm:left-6">
          <p className="text-[9.5px] tracking-[0.16em] text-[#3B2418] uppercase [font-family:var(--font-mono),monospace]">
            Estado de ingreso
          </p>
          <p className="mt-0.5 text-[11.5px] leading-snug text-[#5C493A]">
            Barniz oxidado, espiga suelta y rejilla vencida
          </p>
        </div>
      ) : (
        <div className="pointer-events-none absolute right-5 bottom-5 max-w-[260px] border border-[#2F3E34]/40 bg-[#2F3E34]/92 px-3 py-2 text-right sm:right-6 sm:bottom-6">
          <p className="text-[9.5px] tracking-[0.16em] text-[#E8D7BC] uppercase [font-family:var(--font-mono),monospace]">
            Intervención de taller
          </p>
          <p className="mt-0.5 text-[11.5px] leading-snug text-[#F3EFE6]">
            Aceite de linaza satinado y cola de milano
          </p>
        </div>
      )}
    </div>
  );
}

export function EbanisteriaElArteSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Specurator state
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

  // Direct visit form (Section 5)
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

  const handleSpecSubmit = (e: React.FormEvent) => {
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

  const handleVisitSubmit = (e: React.FormEvent) => {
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
    const checksum = (visitName.trim().length * 17 + visitContact.trim().length * 13) % 900 + 100;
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
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#F3EFE6] text-[#3B2418] [font-family:var(--font-dm-sans),sans-serif] selection:bg-[#2F3E34] selection:text-[#F3EFE6]"
      id="inicio"
    >
      {/* Precision custom range slider styles matching monograph brass/walnut aesthetic */}
      <style>{`
        .el-arte-range {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 2px;
          background: rgba(59, 36, 24, 0.25);
          outline: none;
          cursor: pointer;
        }
        .el-arte-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          background: #2F3E34;
          border: 2px solid #F3EFE6;
          outline: 1px solid #3B2418;
          border-radius: 0px;
          cursor: ew-resize;
        }
        .el-arte-range::-moz-range-thumb {
          width: 18px;
          height: 18px;
          background: #2F3E34;
          border: 2px solid #F3EFE6;
          outline: 1px solid #3B2418;
          border-radius: 0px;
          cursor: ew-resize;
        }
        .el-arte-range:focus-visible::-webkit-slider-thumb {
          outline: 2px solid #9C6B3B;
          outline-offset: 2px;
        }
      `}</style>

      {/* 1. HERITAGE CRAFT HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#3B2418]/20 bg-[#F3EFE6]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-10">
          <a
            href="#inicio"
            className="flex min-w-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9C6B3B]"
          >
            <JoineryEmblem />
            <span className="flex min-w-0 flex-col leading-none">
              <span className="truncate text-xl font-semibold tracking-[0.2em] text-[#3B2418] [font-family:var(--font-cormorant),Georgia,serif] sm:text-2xl">
                EL ARTE
              </span>
              <span className="mt-0.5 truncate text-[10px] tracking-[0.22em] text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]">
                EBANISTERÍA · BARRANCO
              </span>
            </span>
          </a>

          <nav aria-label="Navegación principal" className="hidden items-center gap-8 md:flex">
            {[
              { href: '#oficio', label: 'Oficio' },
              { href: '#configurador', label: 'Configurador' },
              { href: '#restauracion', label: 'Restauración' },
              { href: '#proceso', label: 'Proceso' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs font-medium tracking-[0.16em] text-[#5C4334] uppercase transition-colors hover:text-[#2F3E34]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#configurador"
              className="hidden border border-[#2F3E34] bg-[#2F3E34] px-4 py-2.5 text-[11px] font-medium tracking-[0.16em] text-[#F3EFE6] uppercase transition-colors hover:border-[#3B2418] hover:bg-[#3B2418] sm:inline-flex"
            >
              COTIZAR MUEBLE
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="inline-flex h-10 w-10 items-center justify-center border border-[#3B2418]/25 text-[#3B2418] transition-colors hover:bg-[#EAE4D6] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {mobileMenuOpen && (
          <div className="border-t border-[#3B2418]/18 bg-[#F3EFE6] px-5 py-6 md:hidden">
            <nav className="flex flex-col divide-y divide-[#3B2418]/12" aria-label="Menú móvil">
              {[
                { href: '#oficio', label: 'Oficio & Lámina I' },
                { href: '#configurador', label: 'Configurador de muebles' },
                { href: '#restauracion', label: 'Restauración patrimonial' },
                { href: '#proceso', label: 'Proceso & garantía' },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 text-sm font-medium tracking-[0.12em] text-[#3B2418] uppercase"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-5 flex flex-col gap-3">
              <a
                href="#configurador"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 bg-[#2F3E34] px-4 py-3 text-xs font-medium tracking-[0.16em] text-[#F3EFE6] uppercase"
              >
                Cotizar mueble
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <p className="text-[11px] tracking-[0.06em] text-[#6E5A4C] [font-family:var(--font-mono),monospace]">
                Jr. Santa Rosa, Barranco · Lima
              </p>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 2. WARM CRAFTSMANSHIP HERO */}
        <section
          id="oficio"
          className="border-b border-[#3B2418]/18 px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Editorial frontispiece copy */}
            <div className="min-w-0 lg:col-span-5">
              <p className="mb-5 flex items-center gap-3 text-[11px] tracking-[0.2em] text-[#9C6B3B] uppercase [font-family:var(--font-mono),monospace]">
                <span className="inline-block h-px w-8 bg-[#9C6B3B]" />
                Monografía · Jr. Santa Rosa, Barranco
              </p>

              <h1 className="text-[2.65rem] leading-[1.03] font-medium tracking-[-0.015em] text-[#3B2418] [font-family:var(--font-cormorant),Georgia,serif] sm:text-5xl lg:text-[3.75rem]">
                Madera peruana maciza hecha para{' '}
                <em className="font-normal text-[#2F3E34] italic">durar generaciones</em>
              </h1>

              <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#5C4334]">
                Diseñamos y labramos mobiliario a medida, tallado fino y restauración de piezas
                patrimoniales en maderas selectas del Perú. Cada encargo nace en nuestro estudio de
                Barranco y cobra forma en nuestra planta de Villa El Salvador.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#configurador"
                  className="inline-flex items-center gap-2.5 bg-[#2F3E34] px-6 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F3EFE6] uppercase transition-colors hover:bg-[#3B2418]"
                >
                  Configurar una pieza
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href="#restauracion"
                  className="inline-flex items-center border-b border-[#3B2418]/45 pb-1 text-xs font-medium tracking-[0.14em] text-[#3B2418] uppercase transition-colors hover:border-[#9C6B3B] hover:text-[#9C6B3B]"
                >
                  Ver restauración
                </a>
              </div>

              {/* Monograph colophon strip */}
              <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#3B2418]/18 pt-6 sm:grid-cols-3">
                <div className="min-w-0">
                  <dt className="text-[10px] tracking-[0.16em] text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]">
                    Especies
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#3B2418]">
                    Nogal · Cedro · Shihuahuaco
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[10px] tracking-[0.16em] text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]">
                    Uniones
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#3B2418]">
                    Espiga y cola de milano
                  </dd>
                </div>
                <div className="col-span-2 min-w-0 sm:col-span-1">
                  <dt className="text-[10px] tracking-[0.16em] text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]">
                    Respaldo
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#3B2418]">
                    15 años en estructura
                  </dd>
                </div>
              </dl>
            </div>

            {/* Framed photographic monograph plate */}
            <figure className="min-w-0 lg:col-span-7">
              <div className="border border-[#3B2418]/22 bg-[#EAE4D6]/75 p-2.5 sm:p-3.5">
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#3B2418]/18 bg-[#3B2418]">
                  <img
                    src="/images/projects/ebanisteria-el-arte.webp"
                    alt="Cepillo de ebanista de bronce y virutas finas sobre banco de nogal peruano macizo en el taller de Barranco"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-[#3B2418]/12 pt-2.5">
                  <span className="text-[11px] tracking-[0.12em] text-[#3B2418] uppercase [font-family:var(--font-mono),monospace]">
                    Lámina I · Banco de trabajo en Barranco
                  </span>
                  <span className="text-xs text-[#6E5A4C] italic [font-family:var(--font-cormorant),Georgia,serif]">
                    Cepillo manual de bronce sobre tablón de nogal peruano macizo
                  </span>
                </figcaption>
              </div>
            </figure>
          </div>
        </section>

        {/* 3. INTERACTIVE CUSTOM FURNITURE SPECURATOR & QUOTE ESTIMATOR */}
        <section
          id="configurador"
          className="border-b border-[#3B2418]/18 bg-[#F3EFE6] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#3B2418]/20 pb-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-[11px] tracking-[0.2em] text-[#9C6B3B] uppercase [font-family:var(--font-mono),monospace]">
                  Sección II · Especificación a medida
                </p>
                <h2 className="mt-2 text-3xl leading-[1.08] font-medium text-[#3B2418] [font-family:var(--font-cormorant),Georgia,serif] sm:text-4xl lg:text-5xl">
                  Configurador de mobiliario &amp; estimado de taller
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#5C4334]">
                Define la tipología, especie peruana, acabado y largo para consultar las
                proporciones a escala, el rango de inversión en soles y el plazo estimado.
              </p>
            </div>

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 xl:gap-10">
              {/* Left Column: Blueprint + Controls */}
              <div className="min-w-0 space-y-8 lg:col-span-7">
                {/* Scaled SVG Blueprint Plate */}
                <div className="border border-[#3B2418]/24 bg-[#EFEADE]">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3B2418]/16 px-4 py-2.5">
                    <div className="flex items-center gap-2 text-[11px] tracking-[0.14em] text-[#3B2418] uppercase [font-family:var(--font-mono),monospace]">
                      <Compass className="h-3.5 w-3.5 text-[#9C6B3B]" />
                      <span>
                        Lámina II · Plano {calculation.refCode}
                      </span>
                    </div>
                    <div
                      className="inline-flex border border-[#3B2418]/22 bg-[#F3EFE6]"
                      role="group"
                      aria-label="Vista del plano"
                    >
                      <button
                        type="button"
                        onClick={() => setBlueprintView('alzado')}
                        className={`px-3 py-1 text-[10px] tracking-[0.14em] uppercase transition-colors [font-family:var(--font-mono),monospace] ${
                          blueprintView === 'alzado'
                            ? 'bg-[#2F3E34] text-[#F3EFE6]'
                            : 'text-[#5C4334] hover:bg-[#EAE4D6]'
                        }`}
                      >
                        Alzado
                      </button>
                      <button
                        type="button"
                        onClick={() => setBlueprintView('planta')}
                        className={`border-l border-[#3B2418]/22 px-3 py-1 text-[10px] tracking-[0.14em] uppercase transition-colors [font-family:var(--font-mono),monospace] ${
                          blueprintView === 'planta'
                            ? 'bg-[#2F3E34] text-[#F3EFE6]'
                            : 'text-[#5C4334] hover:bg-[#EAE4D6]'
                        }`}
                      >
                        Planta
                      </button>
                    </div>
                  </div>

                  <div className="p-2 sm:p-3">
                    <FurnitureBlueprint
                      furniture={furniture}
                      wood={wood}
                      finish={finish}
                      lengthCm={lengthCm}
                      depthCm={calculation.depthCm}
                      view={blueprintView}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#3B2418]/14 px-4 py-2 text-[11px] text-[#5C4334]">
                    <span className="[font-family:var(--font-mono),monospace]">
                      Largo {lengthCm} · Prof. {calculation.depthCm} · Alto {furniture.heightCm} cm
                    </span>
                    <span className="text-[#2F3E34] font-medium">{calculation.capacity}</span>
                  </div>
                </div>

                {/* Step 01: Furniture Type */}
                <fieldset>
                  <legend className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.18em] text-[#3B2418] uppercase [font-family:var(--font-mono),monospace]">
                    <span className="text-[#9C6B3B]">01</span>
                    Tipología de mueble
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
                          className={`group flex flex-col items-start border px-4 py-3.5 text-left transition-colors ${
                            active
                              ? 'border-[#2F3E34] bg-[#2F3E34] text-[#F3EFE6]'
                              : 'border-[#3B2418]/20 bg-[#F3EFE6] text-[#3B2418] hover:border-[#3B2418]/45 hover:bg-[#EAE4D6]/60'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="text-lg font-medium leading-tight [font-family:var(--font-cormorant),Georgia,serif]">
                              {item.label}
                            </span>
                            <span
                              className={`text-[10px] tracking-[0.16em] uppercase [font-family:var(--font-mono),monospace] ${
                                active ? 'text-[#DFC49C]' : 'text-[#6E5A4C]'
                              }`}
                            >
                              {item.code}
                            </span>
                          </div>
                          <span
                            className={`mt-1 text-xs leading-snug ${
                              active ? 'text-[#E5DFD2]' : 'text-[#5C4334]'
                            }`}
                          >
                            {item.subtitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 02: Peruvian Hardwood Species */}
                <fieldset>
                  <legend className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.18em] text-[#3B2418] uppercase [font-family:var(--font-mono),monospace]">
                    <span className="text-[#9C6B3B]">02</span>
                    Especie peruana maciza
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
                              ? 'border-[#2F3E34] bg-[#EAE4D6]'
                              : 'border-[#3B2418]/20 bg-[#F3EFE6] hover:border-[#3B2418]/45 hover:bg-[#EAE4D6]/45'
                          }`}
                        >
                          {active && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 top-0 h-[3px] bg-[#2F3E34]"
                            />
                          )}
                          <WoodGrainSwatch wood={item} />
                          <div className="mt-2.5 flex items-baseline justify-between gap-2">
                            <span className="text-lg font-medium text-[#3B2418] [font-family:var(--font-cormorant),Georgia,serif]">
                              {item.label}
                            </span>
                            <span className="text-[10px] tracking-[0.1em] text-[#6E5A4C] italic">
                              {item.latinName}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-snug text-[#5C4334]">
                            {item.grainNote}
                          </p>
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-[#3B2418]/12 pt-2 text-[10px] tracking-[0.08em] text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]">
                            <span>{item.hardness}</span>
                            <span className="text-[#9C6B3B]">{item.code}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 03: Finish */}
                <fieldset>
                  <legend className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.18em] text-[#3B2418] uppercase [font-family:var(--font-mono),monospace]">
                    <span className="text-[#9C6B3B]">03</span>
                    Acabado artesanal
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
                              ? 'border-[#2F3E34] bg-[#EAE4D6]'
                              : 'border-[#3B2418]/20 bg-[#F3EFE6] hover:border-[#3B2418]/45'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="inline-block h-3 w-3 shrink-0 border border-[#3B2418]/30"
                                style={{
                                  backgroundColor: item.tintHex,
                                  boxShadow:
                                    item.sheenOpacity > 0.18
                                      ? 'inset 0 2px 3px rgba(255,248,232,0.55)'
                                      : 'none',
                                }}
                              />
                              <span className="text-sm font-medium text-[#3B2418]">
                                {item.label}
                              </span>
                            </span>
                            {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#2F3E34]" />}
                          </div>
                          <span className="mt-1 pl-5 text-xs text-[#5C4334]">{item.note}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 04: Length Slider */}
                <div className="border-t border-[#3B2418]/18 pt-6">
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <label
                        htmlFor="el-arte-length-slider"
                        className="flex items-center gap-2 text-[11px] tracking-[0.18em] text-[#3B2418] uppercase [font-family:var(--font-mono),monospace]"
                      >
                        <Ruler className="h-3.5 w-3.5 text-[#9C6B3B]" />
                        <span>04 · Largo de la pieza</span>
                      </label>
                      <p className="mt-1 text-xs text-[#5C4334]">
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
                        className="h-8 w-8 border border-[#3B2418]/25 bg-[#F3EFE6] text-sm font-medium text-[#3B2418] transition-colors hover:bg-[#EAE4D6]"
                      >
                        −
                      </button>
                      <span className="min-w-[5.2rem] text-center text-3xl leading-none font-medium text-[#3B2418] [font-family:var(--font-cormorant),Georgia,serif]">
                        {lengthCm} <span className="text-base text-[#6E5A4C]">cm</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setLengthCm((v) => Math.min(300, v + 10));
                          setSpecConfirmed(null);
                        }}
                        aria-label="Aumentar largo 10 cm"
                        className="h-8 w-8 border border-[#3B2418]/25 bg-[#F3EFE6] text-sm font-medium text-[#3B2418] transition-colors hover:bg-[#EAE4D6]"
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
                    className="el-arte-range"
                  />

                  <div className="mt-2.5 flex justify-between text-[10px] tracking-[0.1em] text-[#6E5A4C] [font-family:var(--font-mono),monospace]">
                    {LENGTH_TICKS.map((tick) => (
                      <button
                        key={tick}
                        type="button"
                        onClick={() => {
                          setLengthCm(tick);
                          setSpecConfirmed(null);
                        }}
                        className={`transition-colors hover:text-[#3B2418] ${
                          lengthCm === tick ? 'font-semibold text-[#2F3E34]' : ''
                        }`}
                      >
                        {tick} cm
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Live Specification Dossier Card */}
              <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-5">
                <div className="border border-[#3B2418]/28 bg-[#F3EFE6]">
                  {/* Dossier header band */}
                  <div className="flex items-center justify-between gap-3 bg-[#2F3E34] px-5 py-3.5 text-[#F3EFE6]">
                    <span className="text-[11px] tracking-[0.2em] uppercase [font-family:var(--font-mono),monospace]">
                      Ficha técnica estimada
                    </span>
                    <span className="text-[11px] tracking-[0.12em] text-[#DFC49C] [font-family:var(--font-mono),monospace]">
                      {calculation.refCode}
                    </span>
                  </div>

                  <div className="p-5 sm:p-6">
                    {/* Price readout */}
                    <p className="text-[10px] tracking-[0.18em] text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]">
                      Inversión estimada (Lima Metropolitana)
                    </p>
                    <p className="mt-1.5 text-[2.15rem] leading-[1.08] font-semibold tracking-[-0.01em] text-[#3B2418] [font-family:var(--font-cormorant),Georgia,serif] sm:text-[2.45rem]">
                      {formatPEN(calculation.minPrice)} – {formatPEN(calculation.maxPrice)}
                    </p>
                    <p className="mt-2 text-xs text-[#5C4334]">
                      Plazo estimado de taller:{' '}
                      <strong className="font-semibold text-[#2F3E34]">
                        {calculation.minWeeks} – {calculation.maxWeeks} semanas
                      </strong>
                    </p>

                    {/* Structured ledger */}
                    <dl className="mt-6 divide-y divide-[#3B2418]/14 border-t border-b border-[#3B2418]/18 text-sm">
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
                        <div key={row.k} className="flex items-baseline justify-between gap-4 py-2.5">
                          <dt className="shrink-0 text-[11px] tracking-[0.1em] text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]">
                            {row.k}
                          </dt>
                          <dd className="text-right text-xs font-medium text-[#3B2418] sm:text-[13px]">
                            {row.v}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {/* Wood origin note */}
                    <div className="mt-5 border-l-2 border-[#9C6B3B] bg-[#EAE4D6]/85 px-4 py-3 text-xs leading-relaxed text-[#5C4334]">
                      <span className="font-semibold text-[#3B2418]">Nota de madera: </span>
                      {wood.dryingNote}. Cotización final sujeta a selección física del lote y
                      medición en el espacio.
                    </div>

                    {/* Interactive Visit Inquiry Panel */}
                    {specConfirmed ? (
                      <div className="mt-6 border border-[#2F3E34] bg-[#2F3E34] p-4 text-[#F3EFE6]">
                        <div className="flex items-center gap-2 text-[11px] tracking-[0.16em] text-[#DFC49C] uppercase [font-family:var(--font-mono),monospace]">
                          <Check className="h-4 w-4 shrink-0" />
                          <span>Solicitud registrada</span>
                        </div>
                        <p className="mt-2 text-lg font-medium [font-family:var(--font-cormorant),Georgia,serif]">
                          Gracias, {specConfirmed.name}. Folio {specConfirmed.folio}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#E5DFD2]">
                          {specConfirmed.summary}
                        </p>
                        <p className="mt-2 text-xs text-[#DFC49C]">
                          Coordinación prevista para {specConfirmed.district} vía{' '}
                          {specConfirmed.contact}.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSpecConfirmed(null);
                            setSpecFormOpen(false);
                          }}
                          className="mt-4 border-b border-[#DFC49C] pb-0.5 text-[11px] tracking-[0.14em] text-[#F3EFE6] uppercase"
                        >
                          Ajustar configuración
                        </button>
                      </div>
                    ) : specFormOpen ? (
                      <form onSubmit={handleSpecSubmit} className="mt-6 space-y-3 border-t border-[#3B2418]/18 pt-5">
                        <p className="text-[11px] font-medium tracking-[0.16em] text-[#2F3E34] uppercase [font-family:var(--font-mono),monospace]">
                          Coordinar visita técnica · {calculation.refCode}
                        </p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="spec-name"
                              className="mb-1 block text-[11px] text-[#5C4334]"
                            >
                              Nombre completo *
                            </label>
                            <input
                              id="spec-name"
                              type="text"
                              value={specName}
                              onChange={(e) => setSpecName(e.target.value)}
                              placeholder="Ej. Claudia Mendoza"
                              className="w-full border border-[#3B2418]/28 bg-[#FAF7F1] px-3 py-2 text-sm text-[#3B2418] placeholder:text-[#8E7B6D] focus:border-[#2F3E34] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="spec-contact"
                              className="mb-1 block text-[11px] text-[#5C4334]"
                            >
                              Teléfono o correo *
                            </label>
                            <input
                              id="spec-contact"
                              type="text"
                              value={specContact}
                              onChange={(e) => setSpecContact(e.target.value)}
                              placeholder="999 000 000 / correo"
                              className="w-full border border-[#3B2418]/28 bg-[#FAF7F1] px-3 py-2 text-sm text-[#3B2418] placeholder:text-[#8E7B6D] focus:border-[#2F3E34] focus:outline-none"
                            />
                          </div>
                        </div>
                        <div>
                          <label
                            htmlFor="spec-district"
                            className="mb-1 block text-[11px] text-[#5C4334]"
                          >
                            Distrito
                          </label>
                          <select
                            id="spec-district"
                            value={specDistrict}
                            onChange={(e) => setSpecDistrict(e.target.value)}
                            className="w-full border border-[#3B2418]/28 bg-[#FAF7F1] px-3 py-2 text-sm text-[#3B2418] focus:border-[#2F3E34] focus:outline-none"
                          >
                            {LIMA_DISTRICTS.map((dist) => (
                              <option key={dist} value={dist}>
                                {dist}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="spec-note"
                            className="mb-1 block text-[11px] text-[#5C4334]"
                          >
                            Detalles del espacio (opcional)
                          </label>
                          <textarea
                            id="spec-note"
                            rows={2}
                            value={specNote}
                            onChange={(e) => setSpecNote(e.target.value)}
                            placeholder="Acceso por ascensor, piso, tono de madera existente…"
                            className="w-full border border-[#3B2418]/28 bg-[#FAF7F1] px-3 py-2 text-sm text-[#3B2418] placeholder:text-[#8E7B6D] focus:border-[#2F3E34] focus:outline-none"
                          />
                        </div>
                        {specError && (
                          <p role="alert" className="text-xs font-medium text-[#7B2E1E]">
                            {specError}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="submit"
                            className="inline-flex flex-1 items-center justify-center gap-2 bg-[#2F3E34] px-4 py-3 text-xs font-medium tracking-[0.15em] text-[#F3EFE6] uppercase transition-colors hover:bg-[#3B2418]"
                          >
                            Confirmar solicitud
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSpecFormOpen(false);
                              setSpecError('');
                            }}
                            className="border border-[#3B2418]/25 px-4 py-3 text-xs tracking-[0.12em] text-[#5C4334] uppercase hover:bg-[#EAE4D6]"
                          >
                            Cerrar
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSpecFormOpen(true)}
                        className="mt-6 flex w-full items-center justify-center gap-2.5 bg-[#2F3E34] px-5 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F3EFE6] uppercase transition-colors hover:bg-[#3B2418]"
                      >
                        Solicitar visita técnica
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* 4. INTERACTIVE RESTORATION BEFORE / AFTER SLIDER */}
        <section
          id="restauracion"
          className="border-b border-[#3B2418]/18 bg-[#EAE4D6]/55 px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#3B2418]/20 pb-6 md:flex-row md:items-end">
              <div className="max-w-xl">
                <p className="text-[11px] tracking-[0.2em] text-[#9C6B3B] uppercase [font-family:var(--font-mono),monospace]">
                  Sección III · Restauración patrimonial
                </p>
                <h2 className="mt-2 text-3xl leading-[1.08] font-medium text-[#3B2418] [font-family:var(--font-cormorant),Georgia,serif] sm:text-4xl lg:text-5xl">
                  Recuperamos la integridad de cada ensamble
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#5C4334]">
                Desliza el divisor vertical sobre este estudio de sillón de estilo colonial en cedro peruano
                (c. 1938) para comparar el estado de ingreso frente al acabado final de taller.
              </p>
            </div>

            {/* Interactive comparison frame */}
            <div className="border border-[#3B2418]/25 bg-[#F3EFE6] p-2.5 sm:p-4">
              <div
                ref={stageRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="relative aspect-[16/10] w-full cursor-ew-resize overflow-hidden border border-[#3B2418]/20 select-none touch-pan-y sm:aspect-[16/9]"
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
                  className={`pointer-events-none absolute top-3 left-3 border border-[#3B2418]/30 bg-[#F3EFE6]/92 px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#3B2418] uppercase transition-opacity [font-family:var(--font-mono),monospace] sm:top-4 sm:left-4 ${
                    restorePercent < 12 ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  ANTES · Ingreso
                </div>
                <div
                  className={`pointer-events-none absolute top-3 right-3 border border-[#2F3E34]/40 bg-[#2F3E34]/92 px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#F3EFE6] uppercase transition-opacity [font-family:var(--font-mono),monospace] sm:top-4 sm:right-4 ${
                    restorePercent > 88 ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  DESPUÉS · Restaurado
                </div>

                {/* Vertical divider & handle */}
                <div
                  className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-[#F3EFE6] shadow-[0_0_0_1px_rgba(59,36,24,0.45)]"
                  style={{ left: `${restorePercent}%` }}
                >
                  <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-[#9C6B3B] bg-[#3B2418] text-[#F3EFE6]">
                    <MoveHorizontal className="h-4 w-4" />
                  </div>
                </div>
              </div>

              {/* Accessible range bar & quick jumps */}
              <div className="mt-4 flex flex-col gap-3 border-t border-[#3B2418]/14 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 items-center gap-3">
                  <label
                    htmlFor="el-arte-restore-range"
                    className="shrink-0 text-[10px] tracking-[0.14em] text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]"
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
                    className="el-arte-range max-w-sm"
                  />
                  <span className="w-10 shrink-0 text-right text-[11px] font-medium text-[#3B2418] [font-family:var(--font-mono),monospace]">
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
                      className={`border px-2.5 py-1 text-[10px] tracking-[0.12em] uppercase transition-colors [font-family:var(--font-mono),monospace] ${
                        restorePercent === preset.val
                          ? 'border-[#2F3E34] bg-[#2F3E34] text-[#F3EFE6]'
                          : 'border-[#3B2418]/22 text-[#5C4334] hover:bg-[#EAE4D6]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Monograph Before / After comparison ledger */}
            <div className="mt-6 grid grid-cols-1 gap-px border border-[#3B2418]/20 bg-[#3B2418]/20 md:grid-cols-2">
              <div className="bg-[#F3EFE6] p-5 sm:p-6">
                <p className="text-[11px] tracking-[0.18em] text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]">
                  ANTES · Diagnóstico de ingreso
                </p>
                <p className="mt-2 text-lg font-medium text-[#3B2418] [font-family:var(--font-cormorant),Georgia,serif]">
                  Barniz envejecido, junta suelta, pátina opaca
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#5C4334]">
                  Goma laca oxidada y quebradiza, fisura longitudinal en el copete tallado,
                  espiga delantera izquierda fatigada y rejilla de asiento vencida por humedad.
                </p>
              </div>
              <div className="bg-[#F3EFE6] p-5 sm:p-6">
                <p className="text-[11px] tracking-[0.18em] text-[#2F3E34] uppercase [font-family:var(--font-mono),monospace]">
                  DESPUÉS · Intervención reversible
                </p>
                <p className="mt-2 text-lg font-medium text-[#3B2418] [font-family:var(--font-cormorant),Georgia,serif]">
                  Decapado manual, ensamble de cola de milano, aceite de linaza
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#5C4334]">
                  Limpieza sin lijadoras abrasivas, llave de nogal en la fisura del respaldo,
                  clavijas nuevas ajustadas, esterilla tejida tensada y aceite de linaza frotado.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. WORKSHOP PROCESS & GUARANTEE + DIRECT VISIT INQUIRY */}
        <section
          id="proceso"
          className="border-b border-[#3B2418]/18 bg-[#F3EFE6] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mb-10 max-w-2xl">
              <p className="text-[11px] tracking-[0.2em] text-[#9C6B3B] uppercase [font-family:var(--font-mono),monospace]">
                Sección IV · Oficio &amp; garantía
              </p>
              <h2 className="mt-2 text-3xl leading-[1.08] font-medium text-[#3B2418] [font-family:var(--font-cormorant),Georgia,serif] sm:text-4xl lg:text-5xl">
                Cuatro etapas en nuestro taller
              </h2>
            </div>

            {/* 4 understated horizontal steps */}
            <ol className="grid grid-cols-1 border-t border-b border-[#3B2418]/22 md:grid-cols-2 lg:grid-cols-4">
              {WORKSHOP_STEPS.map((step, idx) => (
                <li
                  key={step.num}
                  className={`flex flex-col justify-between p-6 ${
                    idx > 0 ? 'border-t border-[#3B2418]/16 md:border-t-0' : ''
                  } ${
                    idx % 2 === 1 ? 'md:border-l md:border-[#3B2418]/16' : ''
                  } ${
                    idx >= 2 ? 'md:border-t md:border-[#3B2418]/16 lg:border-t-0' : ''
                  } ${idx > 0 ? 'lg:border-l lg:border-[#3B2418]/16' : ''}`}
                >
                  <div>
                    <span className="text-3xl leading-none font-normal text-[#9C6B3B] [font-family:var(--font-cormorant),Georgia,serif]">
                      {step.num}
                    </span>
                    <h3 className="mt-3 text-xl font-medium text-[#3B2418] [font-family:var(--font-cormorant),Georgia,serif]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5C4334]">{step.detail}</p>
                  </div>
                  <p className="mt-6 border-t border-[#3B2418]/12 pt-3 text-[10px] tracking-[0.14em] text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]">
                    {step.meta}
                  </p>
                </li>
              ))}
            </ol>

            {/* Guarantee & Direct Visit Inquiry Band */}
            <div className="mt-14 grid grid-cols-1 gap-8 border border-[#3B2418]/22 bg-[#EAE4D6]/60 p-6 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
              <div className="min-w-0 lg:col-span-5">
                <div className="flex items-center gap-2 text-[11px] tracking-[0.18em] text-[#2F3E34] uppercase [font-family:var(--font-mono),monospace]">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Garantía estructural de 15 años</span>
                </div>
                <h3 className="mt-3 text-3xl leading-[1.1] font-medium text-[#3B2418] [font-family:var(--font-cormorant),Georgia,serif]">
                  Agenda una visita al taller o revisión técnica
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5C4334]">
                  Atendemos proyectos residenciales, estudios de arquitectura y restauración de
                  piezas heredadas. Revisamos muestras reales de madera en Jr. Santa Rosa,
                  Barranco, y coordinamos la toma de medidas en obra o a domicilio.
                </p>

                <dl className="mt-6 space-y-2.5 border-t border-[#3B2418]/16 pt-5 text-xs">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]">
                      Estudio &amp; salón
                    </dt>
                    <dd className="font-medium text-[#3B2418]">Jr. Santa Rosa, Barranco</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]">
                      Planta de obra
                    </dt>
                    <dd className="font-medium text-[#3B2418]">Villa El Salvador, Lima</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-[#6E5A4C] uppercase [font-family:var(--font-mono),monospace]">
                      Atención
                    </dt>
                    <dd className="font-medium text-[#3B2418]">Mar – Sáb · 09:30 – 18:30</dd>
                  </div>
                </dl>
              </div>

              <div className="min-w-0 lg:col-span-7">
                {visitConfirmed ? (
                  <div className="flex h-full flex-col justify-center border border-[#2F3E34] bg-[#2F3E34] p-6 text-[#F3EFE6] sm:p-8">
                    <div className="flex items-center gap-2 text-[11px] tracking-[0.18em] text-[#DFC49C] uppercase [font-family:var(--font-mono),monospace]">
                      <Check className="h-4 w-4 shrink-0" />
                      <span>Visita registrada en agenda</span>
                    </div>
                    <h4 className="mt-3 text-3xl font-medium [font-family:var(--font-cormorant),Georgia,serif]">
                      Gracias, {visitConfirmed.name}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#E5DFD2]">
                      Tu solicitud de <strong>{visitConfirmed.service}</strong> en{' '}
                      <strong>{visitConfirmed.district}</strong> quedó registrada con el folio{' '}
                      <span className="[font-family:var(--font-mono),monospace] text-[#DFC49C]">
                        {visitConfirmed.folio}
                      </span>
                      . Nos comunicaremos vía {visitConfirmed.contact} para confirmar día y hora.
                    </p>
                    {visitConfirmed.note && (
                      <p className="mt-3 border-l border-[#DFC49C]/50 pl-3 text-xs text-[#DFC49C] italic">
                        “{visitConfirmed.note}”
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setVisitConfirmed(null);
                        setVisitNote('');
                      }}
                      className="mt-6 self-start border-b border-[#DFC49C] pb-0.5 text-[11px] tracking-[0.14em] text-[#F3EFE6] uppercase"
                    >
                      Enviar otra consulta
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleVisitSubmit}
                    className="space-y-4 border border-[#3B2418]/18 bg-[#F3EFE6] p-5 sm:p-6"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="visit-name"
                          className="mb-1.5 block text-[10px] tracking-[0.14em] text-[#5C4334] uppercase [font-family:var(--font-mono),monospace]"
                        >
                          Nombre completo *
                        </label>
                        <input
                          id="visit-name"
                          type="text"
                          value={visitName}
                          onChange={(e) => setVisitName(e.target.value)}
                          placeholder="Tu nombre"
                          className="w-full border border-[#3B2418]/25 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#3B2418] placeholder:text-[#8E7B6D] focus:border-[#2F3E34] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="visit-contact"
                          className="mb-1.5 block text-[10px] tracking-[0.14em] text-[#5C4334] uppercase [font-family:var(--font-mono),monospace]"
                        >
                          WhatsApp o correo *
                        </label>
                        <input
                          id="visit-contact"
                          type="text"
                          value={visitContact}
                          onChange={(e) => setVisitContact(e.target.value)}
                          placeholder="+51 999 000 000"
                          className="w-full border border-[#3B2418]/25 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#3B2418] placeholder:text-[#8E7B6D] focus:border-[#2F3E34] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="visit-service"
                          className="mb-1.5 block text-[10px] tracking-[0.14em] text-[#5C4334] uppercase [font-family:var(--font-mono),monospace]"
                        >
                          Tipo de consulta
                        </label>
                        <select
                          id="visit-service"
                          value={visitService}
                          onChange={(e) => setVisitService(e.target.value)}
                          className="w-full border border-[#3B2418]/25 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#3B2418] focus:border-[#2F3E34] focus:outline-none"
                        >
                          <option value="Mueble a medida">Mueble a medida</option>
                          <option value="Restauración patrimonial">Restauración patrimonial</option>
                          <option value="Visita al taller">Visita al taller en Barranco</option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="visit-district"
                          className="mb-1.5 block text-[10px] tracking-[0.14em] text-[#5C4334] uppercase [font-family:var(--font-mono),monospace]"
                        >
                          Distrito
                        </label>
                        <select
                          id="visit-district"
                          value={visitDistrict}
                          onChange={(e) => setVisitDistrict(e.target.value)}
                          className="w-full border border-[#3B2418]/25 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#3B2418] focus:border-[#2F3E34] focus:outline-none"
                        >
                          {LIMA_DISTRICTS.map((dist) => (
                            <option key={dist} value={dist}>
                              {dist}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="visit-note"
                        className="mb-1.5 block text-[10px] tracking-[0.14em] text-[#5C4334] uppercase [font-family:var(--font-mono),monospace]"
                      >
                        Breve nota sobre la pieza o espacio
                      </label>
                      <textarea
                        id="visit-note"
                        rows={3}
                        value={visitNote}
                        onChange={(e) => setVisitNote(e.target.value)}
                        placeholder="Ej. Comedor en nogal para 8 personas, o restauración de credenza heredada de los años 50…"
                        className="w-full border border-[#3B2418]/25 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#3B2418] placeholder:text-[#8E7B6D] focus:border-[#2F3E34] focus:outline-none"
                      />
                    </div>

                    {visitError && (
                      <p role="alert" className="text-xs font-medium text-[#7B2E1E]">
                        {visitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-2.5 bg-[#3B2418] px-5 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F3EFE6] uppercase transition-colors hover:bg-[#2F3E34] sm:w-auto sm:px-8"
                    >
                      Solicitar visita al taller
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 6. HERITAGE FOOTER */}
      <footer className="bg-[#3B2418] px-5 pt-14 pb-24 text-[#F3EFE6] sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-10 pb-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <JoineryEmblem light />
                <div>
                  <p className="text-2xl font-medium tracking-[0.2em] [font-family:var(--font-cormorant),Georgia,serif]">
                    EL ARTE
                  </p>
                  <p className="text-[10px] tracking-[0.22em] text-[#DFC49C] uppercase [font-family:var(--font-mono),monospace]">
                    Ebanistería &amp; Restauración
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#E3D9C9]">
                Muebles a medida en madera maciza peruana, tallado fino y conservación de
                mobiliario patrimonial en Lima.
              </p>
            </div>

            <div className="md:col-span-4">
              <p className="text-[10px] tracking-[0.18em] text-[#DFC49C] uppercase [font-family:var(--font-mono),monospace]">
                Taller &amp; Planta
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#F3EFE6]">
                Jr. Santa Rosa, Barranco · Planta Villa El Salvador
              </p>
              <p className="mt-1.5 text-xs text-[#D5C9B6]">
                Lima, Perú · Martes a sábado, 09:30 – 18:30 (con cita previa)
              </p>
              <p className="mt-2.5 text-xs text-[#D5C9B6] [font-family:var(--font-mono),monospace]">
                taller@ebanisteriaelarte.pe · (01) 247-0000
              </p>
            </div>

            <div className="md:col-span-3">
              <p className="text-[10px] tracking-[0.18em] text-[#DFC49C] uppercase [font-family:var(--font-mono),monospace]">
                Índice
              </p>
              <ul className="mt-3 space-y-2 text-xs tracking-[0.12em] uppercase">
                <li>
                  <a href="#oficio" className="text-[#E3D9C9] transition-colors hover:text-[#DFC49C]">
                    Oficio &amp; Lámina I
                  </a>
                </li>
                <li>
                  <a
                    href="#configurador"
                    className="text-[#E3D9C9] transition-colors hover:text-[#DFC49C]"
                  >
                    Configurador a medida
                  </a>
                </li>
                <li>
                  <a
                    href="#restauracion"
                    className="text-[#E3D9C9] transition-colors hover:text-[#DFC49C]"
                  >
                    Restauración patrimonial
                  </a>
                </li>
                <li>
                  <a href="#proceso" className="text-[#E3D9C9] transition-colors hover:text-[#DFC49C]">
                    Proceso &amp; garantía
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-2 border-t border-[#F3EFE6]/16 pt-6 text-[11px] text-[#CFC1AC] sm:flex-row sm:items-center">
            <p className="[font-family:var(--font-mono),monospace]">
              Ebanistería El Arte · Barranco, Lima
            </p>
            <p className="italic [font-family:var(--font-cormorant),Georgia,serif] text-[13px] text-[#DFC49C]">
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default EbanisteriaElArteSite;
