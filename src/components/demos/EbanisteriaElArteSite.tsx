'use client';

import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Compass,
  Menu,
  MoveHorizontal,
  Ruler,
  ShieldCheck,
  X,
} from 'lucide-react';

type FurnitureId = 'mesa' | 'credenza' | 'escritorio' | 'librero';
type WoodId = 'cedro' | 'tornillo' | 'shihuahuaco' | 'nogal';
type FinishId = 'aceite' | 'barniz' | 'laca' | 'cera';
type BlueprintView = 'alzado' | 'planta';

interface FurnitureSpec {
  id: FurnitureId;
  code: string;
  label: string;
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
  atelierLabel: string;
  latinName: string;
  origin: string;
  hardness: string;
  jankaLbf: string;
  toneLabel: string;
  grainNote: string;
  idealPieces: string;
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

interface NavItem {
  href: string;
  label: string;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const EASE_DRAFT = [0.22, 1, 0.36, 1] as const;

const NAV_ITEMS: readonly NavItem[] = [
  { href: '#oficio', label: 'Oficio' },
  { href: '#configurador', label: 'Configurador' },
  { href: '#restauracion', label: 'Restauración' },
  { href: '#proceso', label: 'Proceso' },
  { href: '#cotizar', label: 'Showroom' },
] as const;

const INDEX_STRIP = [
  { code: '01', href: '#ensambles', title: 'Ensambles', detail: 'Caja, espiga y secado' },
  { code: '02', href: '#configurador', title: 'Configurador', detail: 'Plano técnico y soles' },
  { code: '03', href: '#restauracion', title: 'Restauración', detail: 'Archivo antes / después' },
  { code: '04', href: '#proceso', title: 'Proceso', detail: 'Barranco a V.E.S.' },
] as const;

const FURNITURE_TYPES: readonly FurnitureSpec[] = [
  {
    id: 'mesa',
    code: 'MES',
    label: 'Mesa de comedor',
    subtitle: 'Tablero macizo de cantos rectos o vivos',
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
    id: 'cedro',
    code: 'CD',
    label: 'Cedro',
    atelierLabel: 'Cedro Amazónico',
    latinName: 'Cedrela odorata',
    origin: 'Loreto & Ucayali · Manejo certificado',
    hardness: 'Media-baja · 640 lbf',
    jankaLbf: '640 lbf',
    toneLabel: 'Rojizo aromático',
    grainNote: 'Tono rojizo aromático, noble para tallado y restauración.',
    idealPieces: 'Tallado fino, libreros y restauración patrimonial',
    priceMultiplier: 1.22,
    extraWeeks: 0.5,
    dryingNote: 'Excelente estabilidad frente a la humedad limeña',
    baseHex: '#9A5738',
    midHex: '#7A4127',
    darkHex: '#522815',
    highlightHex: '#C68962',
  },
  {
    id: 'tornillo',
    code: 'TR',
    label: 'Tornillo',
    atelierLabel: 'Tornillo',
    latinName: 'Cedrelinga cateniformis',
    origin: 'Selva Central · Junín & Pasco',
    hardness: 'Media · 900 lbf',
    jankaLbf: '900 lbf',
    toneLabel: 'Rubio dorado sereno',
    grainNote: 'Rubio dorado sereno con grano recto y gran calidez diaria.',
    idealPieces: 'Mesas familiares, escritorios y estructuras amplias',
    priceMultiplier: 1.0,
    extraWeeks: 0,
    dryingNote: 'Humedad objetivo 11–12% para la costa',
    baseHex: '#B38554',
    midHex: '#93683B',
    darkHex: '#614122',
    highlightHex: '#D8B382',
  },
  {
    id: 'shihuahuaco',
    code: 'SH',
    label: 'Shihuahuaco',
    atelierLabel: 'Shihuahuaco',
    latinName: 'Dipteryx micrantha',
    origin: 'Madre de Dios · Origen trazable',
    hardness: 'Muy alta · 2,160 lbf',
    jankaLbf: '2,160 lbf',
    toneLabel: 'Ámbar tostado denso',
    grainNote: 'Densidad excepcional, veta entrecruzada color ámbar tostado.',
    idealPieces: 'Tableros de alto tránsito, bancas y comedores de gran luz',
    priceMultiplier: 1.62,
    extraWeeks: 1.5,
    dryingNote: 'Secado lento controlado para máxima dureza',
    baseHex: '#8C5C34',
    midHex: '#6B4323',
    darkHex: '#442813',
    highlightHex: '#C08E5A',
  },
  {
    id: 'nogal',
    code: 'NG',
    label: 'Nogal Peruano',
    atelierLabel: 'Nogal Peruano',
    latinName: 'Juglans neotropica',
    origin: 'Chanchamayo & Cajamarca',
    hardness: 'Media-alta · 1,010 lbf',
    jankaLbf: '1,010 lbf',
    toneLabel: 'Chocolate profundo',
    grainNote: 'Veta chocolate profunda con reflejos cálidos y poro fino.',
    idealPieces: 'Credenzas de autor, comedores principales y escritorios',
    priceMultiplier: 1.45,
    extraWeeks: 1.0,
    dryingNote: 'Estabilizado 9 meses a la sombra + horno',
    baseHex: '#6E4731',
    midHex: '#503222',
    darkHex: '#331E13',
    highlightHex: '#A67856',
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
    tintHex: '#8A623B',
  },
  {
    id: 'barniz',
    label: 'Barniz miel satinado',
    sheenLabel: 'Satinado cálido',
    note: 'Realce dorado y alta resistencia al uso cotidiano.',
    priceMultiplier: 1.06,
    extraWeeks: 0.5,
    tintHex: '#B3824A',
  },
  {
    id: 'laca',
    label: 'Laca de poro abierto',
    sheenLabel: 'Semimate técnico',
    note: 'Barrera uniforme contra manchas en comedores y estudios.',
    priceMultiplier: 1.09,
    extraWeeks: 1.0,
    tintHex: '#7A593A',
  },
  {
    id: 'cera',
    label: 'Cera de abeja artesanal',
    sheenLabel: 'Brillo de paño',
    note: 'Bruñido manual tradicional ideal para piezas de colección.',
    priceMultiplier: 1.04,
    extraWeeks: 0.5,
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

const JOINERY_PLATES = [
  {
    code: 'LÁMINA E-01',
    title: 'Caja y espiga',
    summary:
      'Unión estructural pasante con cuña de madera dura y clavija de fijación. Absorbe el movimiento estacional de tableros macizos y evita holguras en mesas y bancas.',
    spec: 'Tolerancia ±0.2 mm · Pasante con cuña',
    kind: 'mortise' as const,
  },
  {
    code: 'LÁMINA E-02',
    title: 'Cola de milano',
    summary:
      'Dientes trapezoidales labrados a escuadra para cajones y arcas sometidas a tracción constante. El propio ángulo impide que el frente se separe del costado con los años.',
    spec: 'Inclinación 1:8 · Sin tornillos vistos',
    kind: 'dovetail' as const,
  },
  {
    code: 'LÁMINA E-03',
    title: 'Secado en cámara & trazabilidad forestal',
    summary:
      'Cada lote se estabiliza hasta 9 meses a la sombra y se ajusta en cámara antes de entrar a banco. Trabajamos únicamente madera certificada y trazable de selva central y Amazonía.',
    spec: 'Equilibrio 11–12% · Costa Lima',
    kind: 'kiln' as const,
  },
] as const;

const RESTORATION_STEPS = [
  {
    code: 'PASO 01',
    title: 'Decapado',
    detail:
      'Retiro manual de goma laca oxidada y ceras envejecidas con solventes suaves y rasqueta de acero, preservando el tallado y la pátina histórica del cedro.',
  },
  {
    code: 'PASO 02',
    title: 'Encolado estructural',
    detail:
      'Limpieza de espigas sueltas, inserción de llave de nogal en fisuras del copete y reensamble reversible junto con el retensado de la esterilla natural.',
  },
  {
    code: 'PASO 03',
    title: 'Acabado al aceite',
    detail:
      'Lijado progresivo hasta grano 400 y capas delgadas de aceite de linaza frotadas con paño, logrando un brillo sedoso reparable sin selladores plásticos.',
  },
] as const;

const FABRICATION_TIMELINE = [
  {
    step: '01',
    title: 'Levantamiento',
    location: 'Estudio · Barranco',
    detail:
      'Revisamos el plano arquitectónico o medimos directamente en obra: accesos por ascensor, luz natural, rodapiés y tono de pisos existentes.',
    deliverable: 'Plano técnico aprobado',
  },
  {
    step: '02',
    title: 'Selección de tablones',
    location: 'Lote trazable · 11–12%',
    detail:
      'Separamos tablones consecutivos de la misma troza para garantizar continuidad cromática, veta serena y estabilidad frente a la humedad costera.',
    deliverable: 'Muestra física firmada',
  },
  {
    step: '03',
    title: 'Armado & pruebas',
    location: 'Planta · Villa El Salvador',
    detail:
      'Labramos ensambles de caja, espiga y cola de milano; verificamos escuadras en armado en seco y aplicamos acabado manual de poro abierto.',
    deliverable: 'Control de ajuste en banco',
  },
  {
    step: '04',
    title: 'Entrega e instalación',
    location: 'Lima Metropolitana',
    detail:
      'Traslado embalado en mantas, nivelación definitiva en el espacio, entrega de frasco de mantenimiento y certificado de respaldo estructural.',
    deliverable: 'Garantía escrita · 15 años',
  },
] as const;

const CARE_FAQ: readonly FaqItem[] = [
  {
    id: 'limpieza',
    question: '¿Cómo se limpia diariamente una pieza acabada al aceite o cera?',
    answer:
      'Basta un paño de algodón ligeramente húmedo seguido de un paño seco. Evita limpiadores con amoníaco, silicona o alcohol, ya que resecan el poro natural de la madera.',
  },
  {
    id: 'humedad',
    question: '¿La humedad de Lima puede deformar una mesa de madera maciza?',
    answer:
      'Toda madera viva reacciona levemente al ambiente, pero controlamos ese movimiento desde origen: secado a la sombra y en cámara hasta alcanzar 11–12% de humedad de equilibrio para la costa, más ensambles que permiten dilatación transversal.',
  },
  {
    id: 'renovacion',
    question: '¿Cada cuánto conviene renovar el aceite natural de poro abierto?',
    answer:
      'En comedores de uso intenso recomendamos una pasada ligera del frasco de mantenimiento cada 12 a 18 meses. Al no tener película plástica, puedes atender un rayón puntual sin lijar todo el tablero.',
  },
  {
    id: 'garantia',
    question: '¿Qué cubre la garantía estructural de 15 años?',
    answer:
      'Respalda la integridad de todos los ensambles, uniones de tableros, travesaños y estabilidad dimensional frente a defectos de fabricación o secado, atendidos directamente por nuestro equipo de Villa El Salvador.',
  },
  {
    id: 'restauracion-patina',
    question: '¿En restauración patrimonial borran las marcas del tiempo?',
    answer:
      'No. Intervenimos con criterio reversible: consolidamos la estructura y devolvemos lectura a la veta, conservando la pátina y huella histórica que acreditan la edad de la pieza.',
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

function JoineryEmblem({ inverse = false }: { inverse?: boolean }) {
  const outer = inverse ? '#FAF7F2' : '#2B1D14';
  const accent = inverse ? '#D6CCB9' : '#9A4B2A';
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="2" width="28" height="28" stroke={outer} strokeWidth="1.2" />
      <path d="M2 11.5H11.5L14.5 8.5V23.5L11.5 20.5H2" stroke={outer} strokeWidth="1.2" />
      <path d="M30 11.5H20.5L17.5 8.5V23.5L20.5 20.5H30" stroke={accent} strokeWidth="1.25" />
      <line x1="16" y1="2" x2="16" y2="30" stroke={accent} strokeWidth="0.8" />
    </svg>
  );
}

function JoineryDiagram({ kind }: { kind: 'mortise' | 'dovetail' | 'kiln' }) {
  if (kind === 'mortise') {
    return (
      <svg
        viewBox="0 0 280 120"
        className="block h-auto w-full border-b border-[#D6CCB9] bg-[#F2ECE1]"
        role="img"
        aria-label="Esquema técnico de ensamble caja y espiga pasante con cuña"
      >
        <line x1="20" y1="60" x2="260" y2="60" stroke="#9A4B2A" strokeWidth="0.8" strokeDasharray="4 4" />
        {/* Mortise stile */}
        <rect x="64" y="18" width="54" height="84" fill="#FAF7F2" stroke="#1C1815" strokeWidth="1.4" />
        <rect x="80" y="42" width="22" height="36" fill="#D6CCB9" stroke="#1C1815" strokeWidth="1.1" />
        {/* Tenon rail */}
        <path
          d="M138 30 H226 V90 H138 V76 H112 V44 H138 Z"
          fill="#FAF7F2"
          stroke="#1C1815"
          strokeWidth="1.4"
        />
        <line x1="138" y1="44" x2="138" y2="76" stroke="#1C1815" strokeWidth="1" strokeDasharray="3 3" />
        {/* Drawbore peg */}
        <circle cx="91" cy="60" r="4.5" fill="#9A4B2A" />
        <path d="M112 60 L132 60" stroke="#9A4B2A" strokeWidth="1.1" />
        <text
          x="18"
          y="22"
          fill="#1C1815"
          fontSize="8"
          fontFamily="var(--font-mono), monospace"
          letterSpacing="0.14em"
        >
          FIG. 01
        </text>
        <text
          x="170"
          y="108"
          fill="#9A4B2A"
          fontSize="8"
          fontFamily="var(--font-mono), monospace"
          letterSpacing="0.1em"
        >
          CLAVIJA Ø 8 MM
        </text>
      </svg>
    );
  }

  if (kind === 'dovetail') {
    return (
      <svg
        viewBox="0 0 280 120"
        className="block h-auto w-full border-b border-[#D6CCB9] bg-[#F2ECE1]"
        role="img"
        aria-label="Esquema técnico de ensamble cola de milano 1:8"
      >
        {/* Left board with pins */}
        <path
          d="M40 22 H132 L144 38 L132 54 L144 70 L132 86 L144 100 H40 Z"
          fill="#FAF7F2"
          stroke="#1C1815"
          strokeWidth="1.4"
        />
        {/* Right board with interlocking tails */}
        <path
          d="M148 22 H240 V100 H148 L136 86 L148 70 L136 54 L148 38 Z"
          fill="#D6CCB9"
          stroke="#1C1815"
          strokeWidth="1.4"
        />
        {/* Slope angle indicator */}
        <line x1="132" y1="14" x2="148" y2="14" stroke="#9A4B2A" strokeWidth="1.2" />
        <line x1="132" y1="11" x2="132" y2="22" stroke="#9A4B2A" strokeWidth="0.8" />
        <line x1="148" y1="11" x2="148" y2="22" stroke="#9A4B2A" strokeWidth="0.8" />
        <text
          x="18"
          y="22"
          fill="#1C1815"
          fontSize="8"
          fontFamily="var(--font-mono), monospace"
          letterSpacing="0.14em"
        >
          FIG. 02
        </text>
        <text
          x="154"
          y="16"
          fill="#9A4B2A"
          fontSize="8"
          fontFamily="var(--font-mono), monospace"
          letterSpacing="0.1em"
        >
          1:8
        </text>
        <text
          x="46"
          y="64"
          fill="#1C1815"
          fontSize="7.5"
          fontFamily="var(--font-mono), monospace"
          letterSpacing="0.1em"
        >
          FRENTE
        </text>
        <text
          x="176"
          y="64"
          fill="#1C1815"
          fontSize="7.5"
          fontFamily="var(--font-mono), monospace"
          letterSpacing="0.1em"
        >
          COSTADO
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 280 120"
      className="block h-auto w-full border-b border-[#D6CCB9] bg-[#F2ECE1]"
      role="img"
      aria-label="Esquema de apilado para secado en cámara hasta 11 a 12 por ciento"
    >
      {/* Stacked timber boards */}
      {[28, 48, 68].map((y) => (
        <g key={y}>
          <rect x="64" y={y} width="128" height="12" fill="#FAF7F2" stroke="#1C1815" strokeWidth="1.2" />
          <rect x="82" y={y + 12} width="8" height="8" fill="#9A4B2A" />
          <rect x="124" y={y + 12} width="8" height="8" fill="#9A4B2A" />
          <rect x="166" y={y + 12} width="8" height="8" fill="#9A4B2A" />
        </g>
      ))}
      <line x1="50" y1="88" x2="206" y2="88" stroke="#1C1815" strokeWidth="1.2" />
      {/* Moisture gauge bar */}
      <rect x="220" y="28" width="12" height="60" fill="#FAF7F2" stroke="#1C1815" strokeWidth="1.1" />
      <rect x="221" y="64" width="10" height="23" fill="#9A4B2A" />
      <line x1="216" y1="64" x2="236" y2="64" stroke="#1C1815" strokeWidth="1" />
      <text
        x="18"
        y="22"
        fill="#1C1815"
        fontSize="8"
        fontFamily="var(--font-mono), monospace"
        letterSpacing="0.14em"
      >
        FIG. 03
      </text>
      <text
        x="210"
        y="104"
        fill="#9A4B2A"
        fontSize="8"
        fontFamily="var(--font-mono), monospace"
        letterSpacing="0.08em"
      >
        11–12%
      </text>
      <text
        x="64"
        y="104"
        fill="#1C1815"
        fontSize="7.5"
        fontFamily="var(--font-mono), monospace"
        letterSpacing="0.1em"
      >
        FLUJO DE AIRE CONTROLADO
      </text>
    </svg>
  );
}

function WoodGrainSwatch({ wood }: { wood: WoodSpecies }) {
  return (
    <svg
      viewBox="0 0 120 42"
      className="block h-10 w-full border border-[#D6CCB9]"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <rect width="120" height="42" fill={wood.baseHex} />
      <path
        d="M0 7 C 28 4, 52 10, 82 6 S 108 5, 120 8"
        fill="none"
        stroke={wood.darkHex}
        strokeWidth="1.3"
        strokeOpacity="0.45"
      />
      <path
        d="M0 14 C 26 17, 58 11, 86 15 S 110 13, 120 14"
        fill="none"
        stroke={wood.highlightHex}
        strokeWidth="0.9"
        strokeOpacity="0.4"
      />
      <path
        d="M0 22 C 34 18, 62 26, 92 21 S 112 22, 120 21"
        fill="none"
        stroke={wood.darkHex}
        strokeWidth="1.5"
        strokeOpacity="0.4"
      />
      <path
        d="M0 30 C 22 33, 52 26, 84 31 S 108 29, 120 32"
        fill="none"
        stroke={wood.highlightHex}
        strokeWidth="0.9"
        strokeOpacity="0.38"
      />
      <path
        d="M0 37 C 32 35, 68 39, 120 36"
        fill="none"
        stroke={wood.darkHex}
        strokeWidth="1.1"
        strokeOpacity="0.35"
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

  // Drafting linen paper plate with technical ink & terracotta cedar dimension lines
  const plateBg = '#FAF7F2';
  const ink = '#1C1815';
  const accent = '#9A4B2A';
  const hairline = '#D6CCB9';

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      className="block h-auto w-full"
      role="img"
      aria-label={`Plano técnico a escala de ${furniture.label} de ${lengthCm} cm en ${wood.atelierLabel}`}
    >
      <defs>
        <pattern id="el-arte-bp-subgrid" width="8" height="8" patternUnits="userSpaceOnUse">
          <path
            d="M 8 0 L 0 0 0 8"
            fill="none"
            stroke={hairline}
            strokeOpacity="0.32"
            strokeWidth="0.5"
          />
        </pattern>
        <pattern id="el-arte-bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="url(#el-arte-bp-subgrid)" />
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke={hairline}
            strokeOpacity="0.72"
            strokeWidth="0.7"
          />
        </pattern>
      </defs>

      <rect width={vbW} height={vbH} fill={plateBg} />
      <rect width={vbW} height={vbH} fill="url(#el-arte-bp-grid)" />

      {/* Inner hairline drafting frame */}
      <rect
        x="12"
        y="12"
        width={vbW - 24}
        height={vbH - 24}
        fill="none"
        stroke={hairline}
        strokeWidth="1"
      />

      {/* Corner plate registration marks */}
      <g stroke={ink} strokeOpacity="0.7" strokeWidth="1.1">
        <path d="M18 30V18H30" fill="none" />
        <path d="M622 30V18H610" fill="none" />
        <path d="M18 280V292H30" fill="none" />
        <path d="M622 280V292H610" fill="none" />
      </g>

      {/* Top left CAD plate stamp */}
      <text
        x="34"
        y="32"
        fill={ink}
        fillOpacity="0.72"
        fontSize="8.5"
        fontFamily="var(--font-mono), monospace"
        letterSpacing="0.16em"
      >
        {view === 'alzado' ? 'PROY. ALZADO · ESC. DINÁMICA' : 'PROY. PLANTA · ESC. DINÁMICA'}
      </text>

      {/* Top right material & finish stamp */}
      <text
        x="606"
        y="32"
        textAnchor="end"
        fill={accent}
        fontSize="8.5"
        fontFamily="var(--font-mono), monospace"
        letterSpacing="0.14em"
      >
        {`${wood.code} · ${finish.sheenLabel.toUpperCase()}`}
      </text>

      {/* Center axis guide */}
      <line
        x1={centerX}
        y1={42}
        x2={centerX}
        y2={floorY + 12}
        stroke={accent}
        strokeOpacity="0.45"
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
            stroke={ink}
            strokeOpacity="0.72"
            strokeWidth="1.1"
          />

          {furniture.id === 'mesa' && (
            <g>
              {/* Back legs slight perspective */}
              <rect
                x={left + 39}
                y={topY + 20}
                width="7"
                height={drawH - 22}
                fill={wood.darkHex}
                fillOpacity="0.45"
                stroke={ink}
                strokeOpacity="0.55"
                strokeWidth="0.7"
              />
              <rect
                x={right - 46}
                y={topY + 20}
                width="7"
                height={drawH - 22}
                fill={wood.darkHex}
                fillOpacity="0.45"
                stroke={ink}
                strokeOpacity="0.55"
                strokeWidth="0.7"
              />
              {/* Front legs */}
              <polygon
                points={`${left + 20},${topY + 16} ${left + 32},${topY + 16} ${left + 28},${floorY} ${left + 19},${floorY}`}
                fill={wood.baseHex}
                stroke={ink}
                strokeWidth="1.2"
              />
              <polygon
                points={`${right - 32},${topY + 16} ${right - 20},${topY + 16} ${right - 19},${floorY} ${right - 28},${floorY}`}
                fill={wood.baseHex}
                stroke={ink}
                strokeWidth="1.2"
              />
              {/* Solid center stretcher for long spans */}
              {lengthCm >= 220 && (
                <rect
                  x={left + 26}
                  y={floorY - 46}
                  width={drawW - 52}
                  height="8"
                  fill={wood.midHex}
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
                stroke={ink}
                strokeWidth="1.1"
              />
              {/* Solid slab top */}
              <rect
                x={left}
                y={topY}
                width={drawW}
                height="13"
                fill={wood.baseHex}
                stroke={ink}
                strokeWidth="1.35"
              />
              {/* Edge highlight drafting line */}
              <line
                x1={left + 2}
                y1={topY + 4}
                x2={right - 2}
                y2={topY + 4}
                stroke={plateBg}
                strokeOpacity="0.35"
                strokeWidth="0.8"
              />
              {/* Tenon peg dots */}
              <circle cx={left + 26} cy={topY + 18.5} r="1.8" fill={accent} stroke={plateBg} strokeWidth="0.5" />
              <circle cx={right - 26} cy={topY + 18.5} r="1.8" fill={accent} stroke={plateBg} strokeWidth="0.5" />
            </g>
          )}

          {furniture.id === 'credenza' && (
            <g>
              {/* Legs */}
              <polygon
                points={`${left + 22},${floorY - 34} ${left + 32},${floorY - 34} ${left + 25},${floorY} ${left + 17},${floorY}`}
                fill={wood.midHex}
                stroke={ink}
                strokeWidth="1.15"
              />
              <polygon
                points={`${right - 32},${floorY - 34} ${right - 22},${floorY - 34} ${right - 17},${floorY} ${right - 25},${floorY}`}
                fill={wood.midHex}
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
                fill={wood.baseHex}
                stroke={ink}
                strokeWidth="1.25"
              />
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
                      fill={plateBg}
                      fillOpacity="0.08"
                      stroke={ink}
                      strokeOpacity="0.72"
                      strokeWidth="0.9"
                    />
                    <line
                      x1={bx + 6}
                      y1={by + bh * 0.34}
                      x2={bx + bayW - 6}
                      y2={by + bh * 0.31}
                      stroke={plateBg}
                      strokeOpacity="0.42"
                      strokeWidth="0.85"
                    />
                    <line
                      x1={bx + 6}
                      y1={by + bh * 0.67}
                      x2={bx + bayW - 6}
                      y2={by + bh * 0.7}
                      stroke={wood.darkHex}
                      strokeOpacity="0.45"
                      strokeWidth="0.85"
                    />
                    <rect
                      x={i % 2 === 0 ? bx + bayW - 10 : bx + 7}
                      y={by + 16}
                      width="2.8"
                      height="14"
                      fill={accent}
                      stroke={ink}
                      strokeWidth="0.45"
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
                fill={wood.midHex}
                stroke={ink}
                strokeWidth="1.25"
              />
            </g>
          )}

          {furniture.id === 'escritorio' && (
            <g>
              {/* Legs */}
              <polygon
                points={`${left + 16},${topY + 26} ${left + 27},${topY + 26} ${left + 22},${floorY} ${left + 14},${floorY}`}
                fill={wood.baseHex}
                stroke={ink}
                strokeWidth="1.15"
              />
              <polygon
                points={`${right - 27},${topY + 26} ${right - 16},${topY + 26} ${right - 14},${floorY} ${right - 22},${floorY}`}
                fill={wood.baseHex}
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
                fillOpacity="0.58"
                stroke={ink}
                strokeOpacity="0.65"
                strokeWidth="0.9"
              />
              {/* Drawer rail box */}
              <rect
                x={left + 12}
                y={topY + 10}
                width={drawW - 24}
                height="24"
                fill={wood.midHex}
                stroke={ink}
                strokeWidth="1.15"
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
                      stroke={plateBg}
                      strokeOpacity="0.68"
                      strokeWidth="0.85"
                    />
                    <rect
                      x={bx + bayW / 2 - 6}
                      y={topY + 21}
                      width="12"
                      height="2.4"
                      fill={accent}
                      stroke={ink}
                      strokeWidth="0.4"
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
                fill={wood.baseHex}
                stroke={ink}
                strokeWidth="1.3"
              />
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
                fill="#F2ECE1"
                stroke={ink}
                strokeWidth="1.1"
              />
              {/* Outer frame */}
              <rect
                x={left}
                y={topY + 6}
                width="6"
                height={drawH - 16}
                fill={wood.baseHex}
                stroke={ink}
                strokeWidth="1.05"
              />
              <rect
                x={right - 6}
                y={topY + 6}
                width="6"
                height={drawH - 16}
                fill={wood.baseHex}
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
                    fill={wood.baseHex}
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
                    fill={wood.midHex}
                    stroke={ink}
                    strokeWidth="0.85"
                  />
                );
              })}
              {/* Minimal drafting book silhouettes */}
              {Array.from({ length: bays }, (_, b) => {
                const bx = left + (b * drawW) / bays + 10;
                const slotH = 18;
                const baseY = topY + 10 + 0.4 * (drawH - 22);
                return (
                  <g key={b} fill={b % 2 === 0 ? accent : '#2B1D14'} fillOpacity="0.28">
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
                fill={wood.midHex}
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
          <g stroke={accent} strokeWidth="1">
            <line x1={left} y1={floorY + 12} x2={left} y2={dimLineY + 7} strokeOpacity="0.65" />
            <line x1={right} y1={floorY + 12} x2={right} y2={dimLineY + 7} strokeOpacity="0.65" />
            <line x1={left} y1={dimLineY} x2={right} y2={dimLineY} />
            <path d={`M${left + 6} ${dimLineY - 3} L${left} ${dimLineY} L${left + 6} ${dimLineY + 3}`} fill="none" />
            <path d={`M${right - 6} ${dimLineY - 3} L${right} ${dimLineY} L${right - 6} ${dimLineY + 3}`} fill="none" />
          </g>
          <rect x={centerX - 42} y={dimLineY - 10} width="84" height="20" fill={plateBg} />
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
          <g stroke={accent} strokeWidth="1">
            <line x1={right + 14} y1={topY} x2={right + 38} y2={topY} strokeOpacity="0.65" />
            <line x1={right + 14} y1={floorY} x2={right + 38} y2={floorY} strokeOpacity="0.65" />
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
            fill={wood.baseHex}
            stroke={ink}
            strokeWidth="1.3"
          />

          {/* Longitudinal plank bookmatch lines */}
          {[0.25, 0.5, 0.75].map((r, i) => (
            <line
              key={i}
              x1={left + 4}
              y1={planTop + depthDraw * r}
              x2={right - 4}
              y2={planTop + depthDraw * r}
              stroke={i === 1 ? plateBg : wood.darkHex}
              strokeOpacity={i === 1 ? 0.55 : 0.42}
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
            stroke={plateBg}
            strokeOpacity="0.72"
            strokeWidth="0.95"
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
                stroke={plateBg}
                strokeOpacity="0.6"
                strokeWidth="0.85"
                strokeDasharray="3 3"
              />
            );
          })}

          <text
            x={centerX}
            y={planTop - 14}
            textAnchor="middle"
            fill={accent}
            fontSize="9.5"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.14em"
          >
            VETA LONGITUDINAL · {furniture.topThicknessCm.toFixed(1)} CM DE ESPESOR
          </text>

          {/* Width dimension */}
          <g stroke={accent} strokeWidth="1">
            <line x1={left} y1={planBottom + 12} x2={left} y2={planDimY + 8} strokeOpacity="0.65" />
            <line x1={right} y1={planBottom + 12} x2={right} y2={planDimY + 8} strokeOpacity="0.65" />
            <line x1={left} y1={planDimY} x2={right} y2={planDimY} />
          </g>
          <rect x={centerX - 42} y={planDimY - 10} width="84" height="20" fill={plateBg} />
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
          <g stroke={accent} strokeWidth="1">
            <line x1={right + 12} y1={planTop} x2={right + 36} y2={planTop} strokeOpacity="0.65" />
            <line x1={right + 12} y1={planBottom} x2={right + 36} y2={planBottom} strokeOpacity="0.65" />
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
    <div className="relative h-full w-full overflow-hidden bg-[#2B1D14]">
      <img
        src="/images/projects/ebanisteria-armchair.webp"
        alt={
          isBefore
            ? 'Sillón colonial de cedro antes de restauración: barniz oxidado y pátina envejecida'
            : 'Sillón colonial de cedro restaurado: aceite de linaza satinado y esterilla tensada'
        }
        aria-hidden={isBefore ? undefined : true}
        className="pointer-events-none h-full w-full object-cover object-center select-none"
        draggable={false}
        style={
          isBefore
            ? { filter: 'grayscale(0.66) sepia(0.34) contrast(0.84) brightness(0.92) saturate(0.55)' }
            : { filter: 'contrast(1.06) saturate(1.1) brightness(1.02)' }
        }
      />

      {/* Solid archival plaques */}
      {isBefore ? (
        <div className="pointer-events-none absolute bottom-3 left-3 max-w-[46%] border border-[#D6CCB9] bg-[#2B1D14] px-2.5 py-2 sm:bottom-5 sm:left-5 sm:max-w-[260px] sm:px-3.5 sm:py-2.5">
          <p className="text-[8.5px] tracking-[0.16em] text-[#D6CCB9] uppercase [font-family:var(--font-mono),monospace] sm:text-[9.5px]">
            Estado de ingreso
          </p>
          <p className="mt-0.5 text-[10px] leading-snug text-[#FAF7F2] sm:text-[11.5px]">
            Barniz oxidado, espiga suelta y rejilla vencida
          </p>
        </div>
      ) : (
        <div className="pointer-events-none absolute right-3 bottom-3 max-w-[46%] border border-[#2B1D14] bg-[#FAF7F2] px-2.5 py-2 text-right sm:right-5 sm:bottom-5 sm:max-w-[260px] sm:px-3.5 sm:py-2.5">
          <p className="text-[8.5px] tracking-[0.16em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace] sm:text-[9.5px]">
            Intervención de taller
          </p>
          <p className="mt-0.5 text-[10px] leading-snug text-[#1C1815] sm:text-[11.5px]">
            Aceite de linaza satinado y cola de milano
          </p>
        </div>
      )}
    </div>
  );
}

export function EbanisteriaElArteSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Hero interactive timber swatch selector
  const [heroWoodId, setHeroWoodId] = useState<WoodId>('cedro');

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

  // FAQ accordion state
  const [openFaqId, setOpenFaqId] = useState<string>(CARE_FAQ[0].id);

  // Direct visit / quote form
  const [visitName, setVisitName] = useState('');
  const [visitContact, setVisitContact] = useState('');
  const [visitService, setVisitService] = useState('Mueble a medida');
  const [visitDistrict, setVisitDistrict] = useState('Barranco');
  const [visitNote, setVisitNote] = useState('');
  const [visitError, setVisitError] = useState('');
  const [visitConfirmed, setVisitConfirmed] = useState<InquiryRecord | null>(null);

  const heroWood = useMemo(
    () => WOOD_SPECIES.find((item) => item.id === heroWoodId) ?? WOOD_SPECIES[0],
    [heroWoodId]
  );

  const furniture = useMemo(
    () => FURNITURE_TYPES.find((item) => item.id === furnitureId) ?? FURNITURE_TYPES[0],
    [furnitureId]
  );

  const wood = useMemo(
    () => WOOD_SPECIES.find((item) => item.id === woodId) ?? WOOD_SPECIES[3],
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

  const handleUseHeroWoodInConfigurator = () => {
    setWoodId(heroWood.id);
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
      summary: `${furniture.label} · ${wood.atelierLabel} · ${finish.label} · ${lengthCm} × ${calculation.depthCm} × ${furniture.heightCm} cm · ${formatPEN(calculation.minPrice)} – ${formatPEN(calculation.maxPrice)}`,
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
        className="min-h-screen w-full overflow-x-clip bg-[#F2ECE1] text-[#1C1815] [font-family:var(--font-dm-sans),sans-serif] selection:bg-[#2B1D14] selection:text-[#FAF7F2]"
      >
        <style>{`
          .el-arte-ink-range {
            -webkit-appearance: none;
            appearance: none;
            width: 100%;
            height: 2px;
            background: #D6CCB9;
            outline: none;
            cursor: pointer;
          }
          .el-arte-ink-range::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 18px;
            height: 18px;
            background: #9A4B2A;
            border: 2px solid #FAF7F2;
            outline: 1.5px solid #2B1D14;
            border-radius: 0px;
            cursor: ew-resize;
            transition: background-color 0.16s ease, transform 0.16s ease;
          }
          .el-arte-ink-range::-webkit-slider-thumb:hover {
            background: #2B1D14;
            transform: scale(1.06);
          }
          .el-arte-ink-range::-moz-range-thumb {
            width: 18px;
            height: 18px;
            background: #9A4B2A;
            border: 2px solid #FAF7F2;
            outline: 1.5px solid #2B1D14;
            border-radius: 0px;
            cursor: ew-resize;
          }
          .el-arte-ink-range:focus-visible::-webkit-slider-thumb {
            outline: 2px solid #9A4B2A;
            outline-offset: 2px;
          }
        `}</style>

        {/* HEADER */}
        <header className="sticky top-0 z-40 border-b border-[#D6CCB9] bg-[#F2ECE1]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8 lg:px-10">
            <a
              href="#inicio"
              className="flex min-w-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A4B2A]"
            >
              <JoineryEmblem />
              <span className="flex min-w-0 flex-col leading-none">
                <span className="truncate text-base font-medium tracking-[0.06em] text-[#2B1D14] [font-family:var(--font-fraunces),Georgia,serif] sm:text-lg">
                  EL ARTE · EBANISTERÍA
                </span>
                <span className="mt-1 truncate text-[9.5px] tracking-[0.18em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                  Barranco · Villa El Salvador
                </span>
              </span>
            </a>

            <nav aria-label="Navegación principal" className="hidden items-center gap-6 lg:flex">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap text-[11px] font-medium tracking-[0.15em] text-[#1C1815]/80 uppercase transition-colors hover:text-[#9A4B2A]"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-3">
              <a
                href="#cotizar"
                className="hidden items-center gap-2 whitespace-nowrap bg-[#2B1D14] px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#9A4B2A] sm:inline-flex"
              >
                <span>Cotizar pieza</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                className="inline-flex h-10 w-10 items-center justify-center border border-[#D6CCB9] bg-[#FAF7F2] text-[#2B1D14] transition-colors hover:border-[#2B1D14] lg:hidden"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: EASE_DRAFT }}
                className="overflow-hidden border-t border-[#D6CCB9] bg-[#FAF7F2] lg:hidden"
              >
                <div className="px-5 py-5">
                  <nav className="flex flex-col divide-y divide-[#D6CCB9]" aria-label="Menú móvil">
                    {NAV_ITEMS.map((item, idx) => (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between py-3.5 text-[#1C1815]"
                      >
                        <span className="text-sm font-medium tracking-[0.12em] uppercase">
                          {item.label}
                        </span>
                        <span className="text-[10px] tracking-[0.14em] text-[#9A4B2A] [font-family:var(--font-mono),monospace]">
                          0{idx + 1}
                        </span>
                      </a>
                    ))}
                  </nav>
                  <div className="mt-5 flex flex-col gap-3">
                    <a
                      href="#cotizar"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 bg-[#2B1D14] px-4 py-3 text-xs font-semibold tracking-[0.16em] text-[#FAF7F2] uppercase"
                    >
                      <span>Cotizar pieza</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                    <p className="text-[10px] tracking-[0.12em] text-[#1C1815]/70 uppercase [font-family:var(--font-mono),monospace]">
                      Jr. Santa Rosa, Barranco · Lima
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* SECTION 1: WALNUT MASTHEAD + 8/4 WORKSHOP BENCH PHOTO & TIMBER SWATCH SELECTOR */}
          <section id="oficio" className="border-b border-[#D6CCB9] bg-[#F2ECE1]">
            {/* Bold Raw Walnut Masthead Band */}
            <div className="border-b border-[#D6CCB9] bg-[#2B1D14] text-[#FAF7F2]">
              <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
                <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, ease: EASE_DRAFT }}
                    className="min-w-0 lg:col-span-8"
                  >
                    <div className="mb-4 flex items-center gap-3 text-[10.5px] tracking-[0.22em] text-[#D6CCB9] uppercase [font-family:var(--font-mono),monospace]">
                      <span className="inline-block h-2 w-2 shrink-0 bg-[#9A4B2A]" aria-hidden="true" />
                      <span>ESTUDIO BARRANCO · PLANTA VILLA EL SALVADOR</span>
                    </div>

                    <h1 className="max-w-3xl text-[2.25rem] leading-[1.06] font-normal tracking-[-0.02em] text-[#FAF7F2] [font-family:var(--font-fraunces),Georgia,serif] sm:text-5xl lg:text-[3.75rem]">
                      Madera peruana maciza hecha para durar generaciones.
                    </h1>

                    <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#F2ECE1]/85 sm:text-base">
                      Diseñamos mobiliario a medida y restauramos piezas patrimoniales en maderas
                      nativas certificadas. Cada encargo se traza en Barranco y se fabrica a mano en
                      nuestra planta de Villa El Salvador.
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.08, ease: EASE_DRAFT }}
                    className="flex min-w-0 flex-col gap-5 border-t border-[#D6CCB9]/25 pt-6 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
                  >
                    <dl className="grid grid-cols-2 gap-4 text-[10px] tracking-[0.14em] uppercase [font-family:var(--font-mono),monospace]">
                      <div>
                        <dt className="text-[#D6CCB9]/80">Garantía</dt>
                        <dd className="mt-1 text-base font-medium text-[#FAF7F2]">15 años</dd>
                      </div>
                      <div>
                        <dt className="text-[#D6CCB9]/80">Secado costa</dt>
                        <dd className="mt-1 text-base font-medium text-[#FAF7F2]">11–12%</dd>
                      </div>
                    </dl>
                    <div className="flex flex-wrap items-center gap-4">
                      <a
                        href="#configurador"
                        className="inline-flex items-center gap-2 bg-[#9A4B2A] px-5 py-3 text-[11px] font-semibold tracking-[0.15em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#FAF7F2] hover:text-[#2B1D14]"
                      >
                        <span>Configurar pieza</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href="#restauracion"
                        className="inline-flex items-center gap-1 border-b border-[#D6CCB9] pb-1 text-[11px] font-medium tracking-[0.14em] text-[#FAF7F2] uppercase transition-colors hover:border-[#FAF7F2]"
                      >
                        <span>Restauración</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>

            {/* 8-Col Unobstructed Workshop Photo / 4-Col Interactive Peruvian Timber Selector */}
            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
              <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
                {/* 8-Col Bench Photo */}
                <motion.figure
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1, ease: EASE_DRAFT }}
                  className="flex min-w-0 flex-col border border-[#D6CCB9] bg-[#FAF7F2] lg:col-span-8"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#D6CCB9] bg-[#2B1D14]">
                    <img
                      src="/images/projects/ebanisteria-el-arte.webp"
                      alt="Cepillo de ebanista de bronce y virutas finas sobre banco de nogal peruano macizo en el taller de Barranco"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <figcaption className="flex flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                    <div className="min-w-0">
                      <p className="text-[10px] tracking-[0.18em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                        Lámina 01 · Banco de trabajo en Barranco
                      </p>
                      <p className="mt-1 text-sm text-[#1C1815] [font-family:var(--font-fraunces),Georgia,serif] sm:text-[15px]">
                        Cepillo manual de bronce sobre tablón de nogal peruano macizo
                      </p>
                    </div>
                    <p className="shrink-0 text-[10.5px] tracking-[0.12em] text-[#1C1815]/75 uppercase [font-family:var(--font-mono),monospace]">
                      Jr. Santa Rosa · Lima
                    </p>
                  </figcaption>
                </motion.figure>

                {/* 4-Col Interactive 4-Timber Material Selector */}
                <motion.aside
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.16, ease: EASE_DRAFT }}
                  aria-label="Muestrario interactivo de maderas peruanas"
                  className="flex min-w-0 flex-col border border-[#D6CCB9] bg-[#FAF7F2] lg:col-span-4"
                >
                  <div className="flex items-center justify-between border-b border-[#D6CCB9] bg-[#F2ECE1] px-4 py-3 sm:px-5">
                    <span className="text-[10px] font-medium tracking-[0.18em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]">
                      Muestrario · 04 Maderas
                    </span>
                    <span className="text-[10px] tracking-[0.14em] text-[#9A4B2A] [font-family:var(--font-mono),monospace]">
                      {heroWood.code}
                    </span>
                  </div>

                  {/* Flat solid wood-tone swatch blocks */}
                  <div
                    role="group"
                    aria-label="Seleccionar madera peruana"
                    className="grid grid-cols-2 gap-px border-b border-[#D6CCB9] bg-[#D6CCB9]"
                  >
                    {WOOD_SPECIES.map((item) => {
                      const active = item.id === heroWoodId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setHeroWoodId(item.id)}
                          aria-pressed={active}
                          className={`flex flex-col items-start p-3 text-left transition-colors ${
                            active
                              ? 'bg-[#2B1D14] text-[#FAF7F2]'
                              : 'bg-[#FAF7F2] text-[#1C1815] hover:bg-[#F2ECE1]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`block h-10 w-full border ${
                              active ? 'border-[#FAF7F2]/50' : 'border-[#D6CCB9]'
                            }`}
                            style={{ backgroundColor: item.baseHex }}
                          />
                          <span className="mt-2.5 block w-full truncate text-[12px] font-medium leading-tight">
                            {item.atelierLabel}
                          </span>
                          <span
                            className={`mt-0.5 block text-[9.5px] tracking-[0.1em] uppercase [font-family:var(--font-mono),monospace] ${
                              active ? 'text-[#D6CCB9]' : 'text-[#9A4B2A]'
                            }`}
                          >
                            {item.jankaLbf}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active wood technical dossier */}
                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={heroWood.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, ease: EASE_DRAFT }}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h2 className="text-2xl font-normal text-[#2B1D14] [font-family:var(--font-fraunces),Georgia,serif]">
                            {heroWood.atelierLabel}
                          </h2>
                        </div>
                        <p className="mt-0.5 text-xs text-[#1C1815]/70 italic">
                          {heroWood.latinName}
                        </p>

                        <dl className="mt-4 divide-y divide-[#D6CCB9] border-t border-b border-[#D6CCB9] text-xs">
                          <div className="flex items-baseline justify-between gap-3 py-2">
                            <dt className="shrink-0 text-[9.5px] tracking-[0.14em] text-[#1C1815]/70 uppercase [font-family:var(--font-mono),monospace]">
                              Origen
                            </dt>
                            <dd className="text-right font-medium text-[#1C1815]">
                              {heroWood.origin}
                            </dd>
                          </div>
                          <div className="flex items-baseline justify-between gap-3 py-2">
                            <dt className="shrink-0 text-[9.5px] tracking-[0.14em] text-[#1C1815]/70 uppercase [font-family:var(--font-mono),monospace]">
                              Dureza / tono
                            </dt>
                            <dd className="text-right font-medium text-[#1C1815]">
                              <span className="[font-family:var(--font-mono),monospace]">
                                {heroWood.jankaLbf}
                              </span>{' '}
                              · {heroWood.toneLabel}
                            </dd>
                          </div>
                          <div className="flex items-baseline justify-between gap-3 py-2">
                            <dt className="shrink-0 text-[9.5px] tracking-[0.14em] text-[#1C1815]/70 uppercase [font-family:var(--font-mono),monospace]">
                              Uso ideal
                            </dt>
                            <dd className="text-right font-medium text-[#1C1815]">
                              {heroWood.idealPieces}
                            </dd>
                          </div>
                        </dl>

                        <p className="mt-3 text-xs leading-relaxed text-[#1C1815]/80">
                          {heroWood.grainNote} {heroWood.dryingNote}.
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    <a
                      href="#configurador"
                      onClick={handleUseHeroWoodInConfigurator}
                      className="mt-5 inline-flex w-full items-center justify-between border border-[#2B1D14] bg-[#2B1D14] px-4 py-3 text-[10.5px] font-semibold tracking-[0.14em] text-[#FAF7F2] uppercase transition-colors hover:border-[#9A4B2A] hover:bg-[#9A4B2A]"
                    >
                      <span>Configurar en {heroWood.label}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </motion.aside>
              </div>
            </div>

            {/* Technical Chapter Strip */}
            <nav
              aria-label="Índice de láminas"
              className="border-t border-[#D6CCB9] bg-[#FAF7F2]"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
                {INDEX_STRIP.map((item, idx) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className={`group flex items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-[#F2ECE1] sm:px-6 ${
                      idx % 2 === 1 ? 'border-l border-[#D6CCB9]' : ''
                    } ${idx >= 2 ? 'border-t border-[#D6CCB9] lg:border-t-0' : ''} ${
                      idx > 0 ? 'lg:border-l lg:border-[#D6CCB9]' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block text-[10px] font-medium tracking-[0.16em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                        {item.code} · {item.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[#1C1815]/75 group-hover:text-[#1C1815]">
                        {item.detail}
                      </span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#2B1D14]/60 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#9A4B2A]" />
                  </a>
                ))}
              </div>
            </nav>
          </section>

          {/* SECTION 2: OFICIO & ENSAMBLES TRADICIONALES */}
          <section
            id="ensambles"
            className="border-b border-[#D6CCB9] bg-[#FAF7F2] px-4 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
          >
            <div className="mx-auto max-w-7xl">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, ease: EASE_DRAFT }}
                className="mb-10 flex flex-col justify-between gap-4 border-b border-[#D6CCB9] pb-6 md:flex-row md:items-end"
              >
                <div className="max-w-2xl">
                  <p className="text-[10.5px] tracking-[0.2em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                    01 · Oficio &amp; ensambles tradicionales
                  </p>
                  <h2 className="mt-2.5 text-3xl leading-[1.08] font-normal text-[#2B1D14] [font-family:var(--font-fraunces),Georgia,serif] sm:text-4xl lg:text-[2.75rem]">
                    Uniones mecánicas pensadas para durar décadas
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#1C1815]/80">
                  Evitamos aglomerados, chapas delgadas y herrajes improvisados. Cada mueble resuelve
                  sus cargas con geometría tradicional de banco y madera estabilizada.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {JOINERY_PLATES.map((plate, idx) => (
                  <motion.article
                    key={plate.code}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE_DRAFT }}
                    className="flex min-w-0 flex-col border border-[#D6CCB9] bg-[#FAF7F2]"
                  >
                    <JoineryDiagram kind={plate.kind} />
                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <p className="text-[10px] tracking-[0.18em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                          {plate.code}
                        </p>
                        <h3 className="mt-2 text-2xl font-normal text-[#2B1D14] [font-family:var(--font-fraunces),Georgia,serif]">
                          {plate.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#1C1815]/80">
                          {plate.summary}
                        </p>
                      </div>
                      <p className="mt-6 border-t border-[#D6CCB9] pt-3 text-[10px] font-medium tracking-[0.14em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]">
                        {plate.spec}
                      </p>
                    </div>
                  </motion.article>
                ))}
              </div>

              {/* Compact specification bar */}
              <div className="mt-8 grid grid-cols-1 gap-px border border-[#D6CCB9] bg-[#D6CCB9] sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { k: 'Estructura', v: '100% madera maciza peruana' },
                  { k: 'Trazabilidad', v: 'Lotes certificados de origen' },
                  { k: 'Terminación', v: 'Poro abierto reparable a mano' },
                  { k: 'Respaldo', v: 'Garantía escrita por 15 años' },
                ].map((spec) => (
                  <div key={spec.k} className="bg-[#F2ECE1] px-4 py-3.5 sm:px-5">
                    <p className="text-[9.5px] tracking-[0.16em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                      {spec.k}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#1C1815]">{spec.v}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 3: CONFIGURADOR TÉCNICO DE PIEZA A MEDIDA */}
          <section
            id="configurador"
            className="border-b border-[#D6CCB9] bg-[#F2ECE1] px-4 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
          >
            <div className="mx-auto max-w-7xl">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, ease: EASE_DRAFT }}
                className="mb-10 flex flex-col justify-between gap-4 border-b border-[#D6CCB9] pb-6 md:flex-row md:items-end"
              >
                <div className="max-w-2xl">
                  <p className="text-[10.5px] tracking-[0.2em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                    02 · Especificación a medida
                  </p>
                  <h2 className="mt-2.5 text-3xl leading-[1.08] font-normal text-[#2B1D14] [font-family:var(--font-fraunces),Georgia,serif] sm:text-4xl lg:text-[2.75rem]">
                    Configurador técnico &amp; estimado de taller
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#1C1815]/80">
                  Define la tipología, especie peruana, acabado y largo para revisar proporciones a
                  escala en plano de dibujo, rango en soles y plazo estimado.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 xl:gap-10">
                {/* Left Column: Blueprint + Controls */}
                <div className="min-w-0 space-y-6 lg:col-span-7">
                  {/* Technical Blueprint Plate on #FAF7F2 */}
                  <div className="border border-[#2B1D14] bg-[#FAF7F2]">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6CCB9] bg-[#2B1D14] px-4 py-3 text-[#FAF7F2]">
                      <div className="flex min-w-0 items-center gap-2 text-[10.5px] tracking-[0.16em] uppercase [font-family:var(--font-mono),monospace]">
                        <Compass className="h-3.5 w-3.5 shrink-0 text-[#D6CCB9]" />
                        <span className="truncate">Plano {calculation.refCode}</span>
                      </div>
                      <div
                        className="inline-flex border border-[#D6CCB9]/40 bg-[#2B1D14]"
                        role="group"
                        aria-label="Vista del plano"
                      >
                        <button
                          type="button"
                          onClick={() => setBlueprintView('alzado')}
                          aria-pressed={blueprintView === 'alzado'}
                          className={`px-3 py-1.5 text-[10px] tracking-[0.15em] uppercase transition-colors [font-family:var(--font-mono),monospace] ${
                            blueprintView === 'alzado'
                              ? 'bg-[#FAF7F2] font-semibold text-[#2B1D14]'
                              : 'text-[#D6CCB9] hover:text-[#FAF7F2]'
                          }`}
                        >
                          Alzado
                        </button>
                        <button
                          type="button"
                          onClick={() => setBlueprintView('planta')}
                          aria-pressed={blueprintView === 'planta'}
                          className={`border-l border-[#D6CCB9]/40 px-3 py-1.5 text-[10px] tracking-[0.15em] uppercase transition-colors [font-family:var(--font-mono),monospace] ${
                            blueprintView === 'planta'
                              ? 'bg-[#FAF7F2] font-semibold text-[#2B1D14]'
                              : 'text-[#D6CCB9] hover:text-[#FAF7F2]'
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
                          initial={{ opacity: 0.45 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0.45 }}
                          transition={{ duration: 0.16, ease: EASE_DRAFT }}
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

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D6CCB9] bg-[#F2ECE1] px-4 py-2.5 text-[10.5px] [font-family:var(--font-mono),monospace]">
                      <span className="text-[#1C1815]">
                        Largo {lengthCm} · Prof. {calculation.depthCm} · Alto {furniture.heightCm} cm
                      </span>
                      <span className="font-medium text-[#9A4B2A]">{calculation.capacity}</span>
                    </div>
                  </div>

                  {/* Drafting Controls Sheet */}
                  <div className="space-y-7 border border-[#D6CCB9] bg-[#FAF7F2] p-4 sm:p-6">
                    {/* Step 01 */}
                    <fieldset>
                      <legend className="mb-3 flex items-center gap-2 text-[10.5px] font-medium tracking-[0.18em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]">
                        <span className="text-[#9A4B2A]">01</span>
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
                                  ? 'border-[#2B1D14] bg-[#2B1D14] text-[#FAF7F2]'
                                  : 'border-[#D6CCB9] bg-[#F2ECE1] text-[#1C1815] hover:border-[#2B1D14]'
                              }`}
                            >
                              {active && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-y-0 left-0 w-[3px] bg-[#9A4B2A]"
                                />
                              )}
                              <div className="flex w-full items-center justify-between gap-2">
                                <span className="text-lg leading-tight font-normal [font-family:var(--font-fraunces),Georgia,serif]">
                                  {item.label}
                                </span>
                                <span
                                  className={`text-[10px] tracking-[0.15em] uppercase [font-family:var(--font-mono),monospace] ${
                                    active ? 'text-[#D6CCB9]' : 'text-[#9A4B2A]'
                                  }`}
                                >
                                  {item.code}
                                </span>
                              </div>
                              <span
                                className={`mt-1 text-xs leading-snug ${
                                  active ? 'text-[#F2ECE1]/85' : 'text-[#1C1815]/75'
                                }`}
                              >
                                {item.subtitle}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* Step 02 */}
                    <fieldset className="border-t border-[#D6CCB9] pt-6">
                      <legend className="mb-3 flex items-center gap-2 text-[10.5px] font-medium tracking-[0.18em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]">
                        <span className="text-[#9A4B2A]">02</span>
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
                                  ? 'border-[#2B1D14] bg-[#2B1D14] text-[#FAF7F2]'
                                  : 'border-[#D6CCB9] bg-[#F2ECE1] text-[#1C1815] hover:border-[#2B1D14]'
                              }`}
                            >
                              {active && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-x-0 top-0 h-[3px] bg-[#9A4B2A]"
                                />
                              )}
                              <WoodGrainSwatch wood={item} />
                              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                                <span className="text-lg font-normal [font-family:var(--font-fraunces),Georgia,serif]">
                                  {item.atelierLabel}
                                </span>
                                <span
                                  className={`text-[10px] italic ${
                                    active ? 'text-[#D6CCB9]' : 'text-[#1C1815]/65'
                                  }`}
                                >
                                  {item.latinName}
                                </span>
                              </div>
                              <p
                                className={`mt-1 text-xs leading-snug ${
                                  active ? 'text-[#F2ECE1]/85' : 'text-[#1C1815]/75'
                                }`}
                              >
                                {item.grainNote}
                              </p>
                              <div
                                className={`mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t pt-2 text-[10px] tracking-[0.08em] uppercase [font-family:var(--font-mono),monospace] ${
                                  active
                                    ? 'border-[#D6CCB9]/25 text-[#D6CCB9]'
                                    : 'border-[#D6CCB9] text-[#1C1815]/75'
                                }`}
                              >
                                <span>{item.hardness}</span>
                                <span className={active ? 'text-[#FAF7F2]' : 'text-[#9A4B2A]'}>
                                  {item.code}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* Step 03 */}
                    <fieldset className="border-t border-[#D6CCB9] pt-6">
                      <legend className="mb-3 flex items-center gap-2 text-[10.5px] font-medium tracking-[0.18em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]">
                        <span className="text-[#9A4B2A]">03</span>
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
                                  ? 'border-[#2B1D14] bg-[#2B1D14] text-[#FAF7F2]'
                                  : 'border-[#D6CCB9] bg-[#F2ECE1] text-[#1C1815] hover:border-[#2B1D14]'
                              }`}
                            >
                              <div className="flex w-full items-center justify-between gap-2">
                                <span className="flex items-center gap-2.5">
                                  <span
                                    aria-hidden="true"
                                    className="inline-block h-3 w-3 shrink-0 border border-[#D6CCB9]"
                                    style={{ backgroundColor: item.tintHex }}
                                  />
                                  <span className="text-sm font-medium">{item.label}</span>
                                </span>
                                {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#D6CCB9]" />}
                              </div>
                              <span
                                className={`mt-1 pl-[22px] text-xs ${
                                  active ? 'text-[#F2ECE1]/85' : 'text-[#1C1815]/75'
                                }`}
                              >
                                {item.note}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* Step 04 */}
                    <div className="border-t border-[#D6CCB9] pt-6">
                      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <label
                            htmlFor="el-arte-length-slider"
                            className="flex items-center gap-2 text-[10.5px] font-medium tracking-[0.18em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]"
                          >
                            <Ruler className="h-3.5 w-3.5 text-[#9A4B2A]" />
                            <span>04 · Largo de la pieza</span>
                          </label>
                          <p className="mt-1 text-xs text-[#1C1815]/75">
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
                            className="h-8 w-8 border border-[#D6CCB9] bg-[#F2ECE1] text-sm font-medium text-[#2B1D14] transition-colors hover:border-[#2B1D14] hover:bg-[#2B1D14] hover:text-[#FAF7F2]"
                          >
                            −
                          </button>
                          <span className="min-w-[5.5rem] text-center text-2xl leading-none font-medium tabular-nums text-[#2B1D14] [font-family:var(--font-mono),monospace]">
                            {lengthCm}
                            <span className="ml-1 text-xs text-[#9A4B2A]">cm</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setLengthCm((v) => Math.min(300, v + 10));
                              setSpecConfirmed(null);
                            }}
                            aria-label="Aumentar largo 10 cm"
                            className="h-8 w-8 border border-[#D6CCB9] bg-[#F2ECE1] text-sm font-medium text-[#2B1D14] transition-colors hover:border-[#2B1D14] hover:bg-[#2B1D14] hover:text-[#FAF7F2]"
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
                        className="el-arte-ink-range"
                      />

                      <div className="mt-3 flex justify-between text-[10.5px] tracking-[0.1em] text-[#1C1815]/75 [font-family:var(--font-mono),monospace]">
                        {LENGTH_TICKS.map((tick) => (
                          <button
                            key={tick}
                            type="button"
                            onClick={() => {
                              setLengthCm(tick);
                              setSpecConfirmed(null);
                            }}
                            className={`transition-colors hover:text-[#2B1D14] ${
                              lengthCm === tick ? 'font-semibold text-[#9A4B2A]' : ''
                            }`}
                          >
                            {tick} cm
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Live Technical Spec Sheet */}
                <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-5">
                  <div className="border border-[#2B1D14] bg-[#FAF7F2]">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-[#2B1D14] px-5 py-3.5 text-[#FAF7F2]">
                      <span className="text-[10.5px] tracking-[0.18em] uppercase [font-family:var(--font-mono),monospace]">
                        Ficha técnica estimada
                      </span>
                      <span className="text-[10.5px] tracking-[0.14em] text-[#D6CCB9] [font-family:var(--font-mono),monospace]">
                        {calculation.refCode}
                      </span>
                    </div>

                    <div className="p-5 sm:p-6">
                      <p className="text-[10px] tracking-[0.18em] text-[#1C1815]/70 uppercase [font-family:var(--font-mono),monospace]">
                        Inversión estimada · Lima Metropolitana
                      </p>
                      <p className="mt-2 text-2xl leading-[1.15] font-medium tabular-nums tracking-[-0.01em] text-[#9A4B2A] [font-family:var(--font-mono),monospace] sm:text-[1.75rem]">
                        {formatPEN(calculation.minPrice)} – {formatPEN(calculation.maxPrice)}
                      </p>
                      <p className="mt-2 text-xs text-[#1C1815]/80">
                        Plazo estimado de taller:{' '}
                        <strong className="font-semibold text-[#2B1D14] [font-family:var(--font-mono),monospace]">
                          {calculation.minWeeks} – {calculation.maxWeeks} semanas
                        </strong>
                      </p>

                      <dl className="mt-6 divide-y divide-[#D6CCB9] border-t border-b border-[#D6CCB9] text-sm">
                        {[
                          { k: 'Tipología', v: furniture.label },
                          { k: 'Madera', v: `${wood.atelierLabel} (${wood.latinName})` },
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
                            <dt className="shrink-0 text-[10px] tracking-[0.12em] text-[#1C1815]/70 uppercase [font-family:var(--font-mono),monospace]">
                              {row.k}
                            </dt>
                            <dd
                              className={`text-right text-xs font-medium text-[#1C1815] sm:text-[12.5px] ${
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

                      <div className="mt-5 border-l-2 border-[#9A4B2A] bg-[#F2ECE1] px-4 py-3 text-xs leading-relaxed text-[#1C1815]/85">
                        <span className="font-semibold text-[#2B1D14]">Nota de madera: </span>
                        {wood.dryingNote}. Cotización final sujeta a selección física del lote y
                        medición en el espacio.
                      </div>

                      <AnimatePresence mode="wait">
                        {specConfirmed ? (
                          <motion.div
                            key="spec-confirmed"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.22, ease: EASE_DRAFT }}
                            className="mt-6 border border-[#2B1D14] bg-[#2B1D14] p-4 text-[#FAF7F2]"
                          >
                            <div className="flex items-center gap-2 text-[10.5px] tracking-[0.16em] text-[#D6CCB9] uppercase [font-family:var(--font-mono),monospace]">
                              <Check className="h-4 w-4 shrink-0" />
                              <span>Solicitud registrada</span>
                            </div>
                            <p className="mt-2 text-xl font-normal [font-family:var(--font-fraunces),Georgia,serif]">
                              Gracias, {specConfirmed.name}. Folio{' '}
                              <span className="[font-family:var(--font-mono),monospace] text-sm text-[#D6CCB9]">
                                {specConfirmed.folio}
                              </span>
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#F2ECE1]/85">
                              {specConfirmed.summary}
                            </p>
                            <p className="mt-2 text-xs text-[#D6CCB9]">
                              Coordinación prevista para {specConfirmed.district} vía{' '}
                              {specConfirmed.contact}.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setSpecConfirmed(null);
                                setSpecFormOpen(false);
                              }}
                              className="mt-4 border-b border-[#D6CCB9] pb-0.5 text-[10.5px] tracking-[0.15em] text-[#FAF7F2] uppercase transition-colors hover:border-[#FAF7F2]"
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
                            transition={{ duration: 0.22, ease: EASE_DRAFT }}
                            onSubmit={handleSpecSubmit}
                            className="mt-6 space-y-3 border-t border-[#D6CCB9] pt-5"
                          >
                            <p className="text-[10.5px] font-medium tracking-[0.16em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                              Coordinar visita técnica · {calculation.refCode}
                            </p>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div>
                                <label
                                  htmlFor="spec-name"
                                  className="mb-1 block text-[11px] font-medium text-[#1C1815]"
                                >
                                  Nombre completo *
                                </label>
                                <input
                                  id="spec-name"
                                  type="text"
                                  value={specName}
                                  onChange={(e) => setSpecName(e.target.value)}
                                  placeholder="Ej. Claudia Mendoza"
                                  className="w-full border border-[#D6CCB9] bg-[#F2ECE1] px-3 py-2 text-sm text-[#1C1815] placeholder:text-[#1C1815]/45 focus:border-[#2B1D14] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor="spec-contact"
                                  className="mb-1 block text-[11px] font-medium text-[#1C1815]"
                                >
                                  Teléfono o correo *
                                </label>
                                <input
                                  id="spec-contact"
                                  type="text"
                                  value={specContact}
                                  onChange={(e) => setSpecContact(e.target.value)}
                                  placeholder="999 000 000 / correo"
                                  className="w-full border border-[#D6CCB9] bg-[#F2ECE1] px-3 py-2 text-sm text-[#1C1815] placeholder:text-[#1C1815]/45 focus:border-[#2B1D14] focus:outline-none"
                                />
                              </div>
                            </div>
                            <div>
                              <label
                                htmlFor="spec-district"
                                className="mb-1 block text-[11px] font-medium text-[#1C1815]"
                              >
                                Distrito
                              </label>
                              <select
                                id="spec-district"
                                value={specDistrict}
                                onChange={(e) => setSpecDistrict(e.target.value)}
                                className="w-full border border-[#D6CCB9] bg-[#F2ECE1] px-3 py-2 text-sm text-[#1C1815] focus:border-[#2B1D14] focus:outline-none"
                              >
                                {LIMA_DISTRICTS.map((dist) => (
                                  <option key={dist} value={dist} className="bg-[#FAF7F2]">
                                    {dist}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label
                                htmlFor="spec-note"
                                className="mb-1 block text-[11px] font-medium text-[#1C1815]"
                              >
                                Detalles del espacio (opcional)
                              </label>
                              <textarea
                                id="spec-note"
                                rows={2}
                                value={specNote}
                                onChange={(e) => setSpecNote(e.target.value)}
                                placeholder="Acceso por ascensor, piso, tono de madera existente…"
                                className="w-full border border-[#D6CCB9] bg-[#F2ECE1] px-3 py-2 text-sm text-[#1C1815] placeholder:text-[#1C1815]/45 focus:border-[#2B1D14] focus:outline-none"
                              />
                            </div>
                            {specError && (
                              <p role="alert" className="text-xs font-medium text-[#9A4B2A]">
                                {specError}
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                              <button
                                type="submit"
                                className="inline-flex flex-1 items-center justify-center gap-2 bg-[#2B1D14] px-4 py-3 text-[11px] font-semibold tracking-[0.15em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#9A4B2A]"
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
                                className="border border-[#D6CCB9] px-4 py-3 text-[11px] tracking-[0.14em] text-[#1C1815] uppercase transition-colors hover:border-[#2B1D14]"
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
                            transition={{ duration: 0.18 }}
                            onClick={() => setSpecFormOpen(true)}
                            className="mt-6 flex w-full items-center justify-center gap-2.5 bg-[#2B1D14] px-5 py-3.5 text-[11px] font-semibold tracking-[0.16em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#9A4B2A]"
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

          {/* SECTION 4: RESTAURACIÓN PATRIMONIAL ANTES / DESPUÉS */}
          <section
            id="restauracion"
            className="border-b border-[#D6CCB9] bg-[#FAF7F2] px-4 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
          >
            <div className="mx-auto max-w-6xl">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, ease: EASE_DRAFT }}
                className="mb-10 flex flex-col justify-between gap-4 border-b border-[#D6CCB9] pb-6 md:flex-row md:items-end"
              >
                <div className="max-w-xl">
                  <p className="text-[10.5px] tracking-[0.2em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                    03 · Restauración patrimonial
                  </p>
                  <h2 className="mt-2.5 text-3xl leading-[1.08] font-normal text-[#2B1D14] [font-family:var(--font-fraunces),Georgia,serif] sm:text-4xl lg:text-[2.75rem]">
                    Recuperamos la integridad de cada ensamble
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#1C1815]/80">
                  Desliza el divisor vertical sobre este sillón colonial en cedro peruano (c. 1938)
                  para comparar el estado de ingreso frente al acabado final de taller.
                </p>
              </motion.div>

              {/* Comparison plinth on #FAF7F2 */}
              <div className="border border-[#D6CCB9] bg-[#F2ECE1] p-2.5 sm:p-4">
                <div
                  ref={stageRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="relative aspect-[16/10] w-full cursor-ew-resize touch-pan-y overflow-hidden border border-[#2B1D14] bg-[#2B1D14] select-none sm:aspect-[16/9]"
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

                  {/* Corner solid labels */}
                  <div
                    className={`pointer-events-none absolute top-3 left-3 border border-[#D6CCB9] bg-[#2B1D14] px-2.5 py-1 text-[9.5px] tracking-[0.14em] text-[#FAF7F2] uppercase transition-opacity [font-family:var(--font-mono),monospace] sm:top-5 sm:left-5 sm:text-[10px] ${
                      restorePercent < 14 ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    Antes · Ingreso
                  </div>
                  <div
                    className={`pointer-events-none absolute top-3 right-3 border border-[#2B1D14] bg-[#FAF7F2] px-2.5 py-1 text-[9.5px] tracking-[0.14em] text-[#9A4B2A] uppercase transition-opacity [font-family:var(--font-mono),monospace] sm:top-5 sm:right-5 sm:text-[10px] ${
                      restorePercent > 86 ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    Después · Restaurado
                  </div>

                  {/* Flat terracotta vertical divider & square handle */}
                  <div
                    className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-[#9A4B2A]"
                    style={{ left: `${restorePercent}%` }}
                  >
                    <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-[#2B1D14] bg-[#FAF7F2] text-[#9A4B2A]">
                      <MoveHorizontal className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                {/* Accessible slider bar & quick presets */}
                <div className="mt-4 flex flex-col gap-3 border-t border-[#D6CCB9] pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-1 items-center gap-3">
                    <label
                      htmlFor="el-arte-restore-range"
                      className="shrink-0 text-[10px] font-medium tracking-[0.16em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]"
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
                      className="el-arte-ink-range max-w-sm"
                    />
                    <span className="w-11 shrink-0 text-right text-[11px] font-medium tabular-nums text-[#9A4B2A] [font-family:var(--font-mono),monospace]">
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
                            ? 'border-[#2B1D14] bg-[#2B1D14] font-semibold text-[#FAF7F2]'
                            : 'border-[#D6CCB9] bg-[#FAF7F2] text-[#1C1815] hover:border-[#2B1D14]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3 Restoration Step Notes: Decapado, Encolado estructural, Acabado al aceite */}
              <div className="mt-6 grid grid-cols-1 gap-px border border-[#D6CCB9] bg-[#D6CCB9] md:grid-cols-3">
                {RESTORATION_STEPS.map((step) => (
                  <div key={step.code} className="bg-[#FAF7F2] p-5 sm:p-6">
                    <p className="text-[10px] tracking-[0.18em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                      {step.code}
                    </p>
                    <h3 className="mt-2 text-2xl font-normal text-[#2B1D14] [font-family:var(--font-fraunces),Georgia,serif]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#1C1815]/80">
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Archival diagnosis comparison ledger */}
              <div className="mt-6 grid grid-cols-1 gap-px border border-[#D6CCB9] bg-[#D6CCB9] md:grid-cols-2">
                <div className="bg-[#F2ECE1] p-5 sm:p-6">
                  <p className="text-[10px] tracking-[0.18em] text-[#1C1815]/70 uppercase [font-family:var(--font-mono),monospace]">
                    Antes · Diagnóstico de ingreso
                  </p>
                  <p className="mt-2 text-xl font-normal text-[#2B1D14] [font-family:var(--font-fraunces),Georgia,serif]">
                    Barniz envejecido, junta suelta y pátina opaca
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#1C1815]/80">
                    Goma laca oxidada y quebradiza, fisura longitudinal en el copete tallado,
                    espiga delantera izquierda fatigada y rejilla de asiento vencida por humedad.
                  </p>
                </div>
                <div className="bg-[#2B1D14] p-5 text-[#FAF7F2] sm:p-6">
                  <p className="text-[10px] tracking-[0.18em] text-[#D6CCB9] uppercase [font-family:var(--font-mono),monospace]">
                    Después · Intervención reversible
                  </p>
                  <p className="mt-2 text-xl font-normal text-[#FAF7F2] [font-family:var(--font-fraunces),Georgia,serif]">
                    Decapado manual, cola de milano y aceite de linaza
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#F2ECE1]/85">
                    Limpieza sin lijadoras abrasivas, llave de nogal en la fisura del respaldo,
                    clavijas nuevas ajustadas, esterilla tejida tensada y aceite de linaza frotado.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 5: DEL ESTUDIO DE BARRANCO A LA PLANTA DE VILLA EL SALVADOR */}
          <section
            id="proceso"
            className="border-b border-[#D6CCB9] bg-[#F2ECE1] px-4 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
          >
            <div className="mx-auto max-w-7xl">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, ease: EASE_DRAFT }}
                className="mb-10 flex flex-col justify-between gap-4 border-b border-[#D6CCB9] pb-6 md:flex-row md:items-end"
              >
                <div className="max-w-2xl">
                  <p className="text-[10.5px] tracking-[0.2em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                    04 · Proceso de taller
                  </p>
                  <h2 className="mt-2.5 text-3xl leading-[1.08] font-normal text-[#2B1D14] [font-family:var(--font-fraunces),Georgia,serif] sm:text-4xl lg:text-[2.75rem]">
                    Del estudio de Barranco a la planta de Villa El Salvador
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#1C1815]/80">
                  Cuatro etapas documentadas con plano técnico aprobado, selección de lote físico e
                  instalación nivelada en tu domicilio.
                </p>
              </motion.div>

              {/* 4-Stage Fabrication Timeline */}
              <ol className="grid grid-cols-1 gap-px border border-[#D6CCB9] bg-[#D6CCB9] md:grid-cols-2 lg:grid-cols-4">
                {FABRICATION_TIMELINE.map((stage, idx) => (
                  <motion.li
                    key={stage.step}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE_DRAFT }}
                    className="flex min-w-0 flex-col justify-between bg-[#FAF7F2] p-5 sm:p-6"
                  >
                    <div>
                      <div className="flex items-baseline justify-between border-b border-[#D6CCB9] pb-3">
                        <span className="text-3xl leading-none font-normal text-[#9A4B2A] [font-family:var(--font-fraunces),Georgia,serif]">
                          {stage.step}
                        </span>
                        <span className="text-[10px] tracking-[0.12em] text-[#1C1815]/70 uppercase [font-family:var(--font-mono),monospace]">
                          {stage.location}
                        </span>
                      </div>
                      <h3 className="mt-4 text-2xl font-normal text-[#2B1D14] [font-family:var(--font-fraunces),Georgia,serif]">
                        {stage.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#1C1815]/80">
                        {stage.detail}
                      </p>
                    </div>
                    <p className="mt-6 border-t border-[#D6CCB9] pt-3 text-[10px] font-medium tracking-[0.14em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]">
                      {stage.deliverable}
                    </p>
                  </motion.li>
                ))}
              </ol>

              {/* Care & Maintenance FAQ Accordion */}
              <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
                <div className="min-w-0 lg:col-span-4">
                  <p className="text-[10.5px] tracking-[0.2em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                    Cuidado &amp; mantenimiento
                  </p>
                  <h3 className="mt-2.5 text-3xl leading-[1.1] font-normal text-[#2B1D14] [font-family:var(--font-fraunces),Georgia,serif]">
                    Preguntas frecuentes sobre madera maciza
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#1C1815]/80">
                    La madera viva envejece con nobleza cuando recibe un cuidado sencillo. Resolvemos
                    las dudas más comunes de nuestros clientes en Lima.
                  </p>
                </div>

                <div className="min-w-0 border border-[#D6CCB9] bg-[#FAF7F2] lg:col-span-8">
                  <div className="divide-y divide-[#D6CCB9]">
                    {CARE_FAQ.map((item, idx) => {
                      const isOpen = openFaqId === item.id;
                      const panelId = `el-arte-faq-panel-${item.id}`;
                      return (
                        <div key={item.id}>
                          <button
                            type="button"
                            onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F2ECE1] sm:px-6"
                          >
                            <span className="flex min-w-0 items-baseline gap-3">
                              <span className="shrink-0 text-[10px] tracking-[0.14em] text-[#9A4B2A] [font-family:var(--font-mono),monospace]">
                                0{idx + 1}
                              </span>
                              <span className="text-[15px] font-medium text-[#2B1D14] sm:text-base">
                                {item.question}
                              </span>
                            </span>
                            <ChevronDown
                              className={`h-4 w-4 shrink-0 text-[#9A4B2A] transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                id={panelId}
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.22, ease: EASE_DRAFT }}
                                className="overflow-hidden"
                              >
                                <p className="border-t border-[#D6CCB9]/60 bg-[#F2ECE1]/60 px-5 pt-3 pb-5 pl-12 text-sm leading-relaxed text-[#1C1815]/85 sm:px-6 sm:pl-14">
                                  {item.answer}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 6: COTIZACIÓN & VISITA AL SHOWROOM */}
          <section
            id="cotizar"
            className="border-b border-[#D6CCB9] bg-[#FAF7F2] px-4 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
          >
            <div className="mx-auto max-w-7xl">
              <div className="grid grid-cols-1 gap-8 border border-[#2B1D14] bg-[#F2ECE1] p-5 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
                <div className="min-w-0 lg:col-span-5">
                  <div className="flex items-center gap-2 text-[10.5px] font-medium tracking-[0.18em] text-[#9A4B2A] uppercase [font-family:var(--font-mono),monospace]">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>Garantía estructural de 15 años</span>
                  </div>
                  <h2 className="mt-3 text-3xl leading-[1.08] font-normal text-[#2B1D14] [font-family:var(--font-fraunces),Georgia,serif] sm:text-[2.35rem]">
                    Cotización &amp; visita al showroom en Barranco
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#1C1815]/80">
                    Atendemos proyectos residenciales, estudios de arquitectura y restauración de
                    piezas heredadas. Revisamos muestras reales de madera en Jr. Santa Rosa,
                    Barranco, y coordinamos la toma de medidas en obra o a domicilio.
                  </p>

                  <dl className="mt-6 divide-y divide-[#D6CCB9] border-t border-b border-[#D6CCB9] text-xs">
                    <div className="flex flex-wrap justify-between gap-2 py-3">
                      <dt className="text-[#1C1815]/70 uppercase [font-family:var(--font-mono),monospace]">
                        Estudio &amp; salón
                      </dt>
                      <dd className="font-medium text-[#2B1D14]">Jr. Santa Rosa, Barranco</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 py-3">
                      <dt className="text-[#1C1815]/70 uppercase [font-family:var(--font-mono),monospace]">
                        Planta de obra
                      </dt>
                      <dd className="font-medium text-[#2B1D14]">Villa El Salvador, Lima</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 py-3">
                      <dt className="text-[#1C1815]/70 uppercase [font-family:var(--font-mono),monospace]">
                        Atención
                      </dt>
                      <dd className="font-medium text-[#9A4B2A] [font-family:var(--font-mono),monospace]">
                        Mar – Sáb · 09:30 – 18:30
                      </dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 py-3">
                      <dt className="text-[#1C1815]/70 uppercase [font-family:var(--font-mono),monospace]">
                        Contacto directo
                      </dt>
                      <dd className="font-medium text-[#2B1D14] [font-family:var(--font-mono),monospace]">
                        taller@ebanisteriaelarte.pe · (01) 247-0000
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
                        transition={{ duration: 0.24, ease: EASE_DRAFT }}
                        className="flex h-full flex-col justify-center border border-[#2B1D14] bg-[#2B1D14] p-6 text-[#FAF7F2] sm:p-8"
                      >
                        <div className="flex items-center gap-2 text-[10.5px] tracking-[0.18em] text-[#D6CCB9] uppercase [font-family:var(--font-mono),monospace]">
                          <Check className="h-4 w-4 shrink-0" />
                          <span>Visita registrada en agenda</span>
                        </div>
                        <h3 className="mt-3 text-3xl font-normal [font-family:var(--font-fraunces),Georgia,serif]">
                          Gracias, {visitConfirmed.name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#F2ECE1]/85">
                          Tu solicitud de{' '}
                          <strong className="text-[#FAF7F2]">{visitConfirmed.service}</strong> en{' '}
                          <strong className="text-[#FAF7F2]">{visitConfirmed.district}</strong> quedó
                          registrada con el folio{' '}
                          <span className="[font-family:var(--font-mono),monospace] text-[#D6CCB9]">
                            {visitConfirmed.folio}
                          </span>
                          . Nos comunicaremos vía {visitConfirmed.contact} para confirmar día y hora.
                        </p>
                        {visitConfirmed.note && (
                          <p className="mt-3 border-l-2 border-[#9A4B2A] pl-3 text-xs text-[#D6CCB9] italic">
                            “{visitConfirmed.note}”
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setVisitConfirmed(null);
                            setVisitNote('');
                          }}
                          className="mt-6 self-start border-b border-[#D6CCB9] pb-0.5 text-[10.5px] tracking-[0.16em] text-[#FAF7F2] uppercase transition-colors hover:border-[#FAF7F2]"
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
                        transition={{ duration: 0.2 }}
                        onSubmit={handleVisitSubmit}
                        className="space-y-4 border border-[#D6CCB9] bg-[#FAF7F2] p-4 sm:p-6"
                      >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="visit-name"
                              className="mb-1.5 block text-[10px] font-medium tracking-[0.16em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]"
                            >
                              Nombre completo *
                            </label>
                            <input
                              id="visit-name"
                              type="text"
                              value={visitName}
                              onChange={(e) => setVisitName(e.target.value)}
                              placeholder="Tu nombre"
                              className="w-full border border-[#D6CCB9] bg-[#F2ECE1] px-3.5 py-2.5 text-sm text-[#1C1815] placeholder:text-[#1C1815]/45 focus:border-[#2B1D14] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="visit-contact"
                              className="mb-1.5 block text-[10px] font-medium tracking-[0.16em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]"
                            >
                              WhatsApp o correo *
                            </label>
                            <input
                              id="visit-contact"
                              type="text"
                              value={visitContact}
                              onChange={(e) => setVisitContact(e.target.value)}
                              placeholder="+51 999 000 000"
                              className="w-full border border-[#D6CCB9] bg-[#F2ECE1] px-3.5 py-2.5 text-sm text-[#1C1815] placeholder:text-[#1C1815]/45 focus:border-[#2B1D14] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="visit-service"
                              className="mb-1.5 block text-[10px] font-medium tracking-[0.16em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]"
                            >
                              Tipo de consulta
                            </label>
                            <select
                              id="visit-service"
                              value={visitService}
                              onChange={(e) => setVisitService(e.target.value)}
                              className="w-full border border-[#D6CCB9] bg-[#F2ECE1] px-3.5 py-2.5 text-sm text-[#1C1815] focus:border-[#2B1D14] focus:outline-none"
                            >
                              <option value="Mueble a medida" className="bg-[#FAF7F2]">
                                Mueble a medida
                              </option>
                              <option value="Restauración patrimonial" className="bg-[#FAF7F2]">
                                Restauración patrimonial
                              </option>
                              <option value="Visita al taller" className="bg-[#FAF7F2]">
                                Visita al showroom en Barranco
                              </option>
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor="visit-district"
                              className="mb-1.5 block text-[10px] font-medium tracking-[0.16em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]"
                            >
                              Distrito
                            </label>
                            <select
                              id="visit-district"
                              value={visitDistrict}
                              onChange={(e) => setVisitDistrict(e.target.value)}
                              className="w-full border border-[#D6CCB9] bg-[#F2ECE1] px-3.5 py-2.5 text-sm text-[#1C1815] focus:border-[#2B1D14] focus:outline-none"
                            >
                              {LIMA_DISTRICTS.map((dist) => (
                                <option key={dist} value={dist} className="bg-[#FAF7F2]">
                                  {dist}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="visit-note"
                            className="mb-1.5 block text-[10px] font-medium tracking-[0.16em] text-[#2B1D14] uppercase [font-family:var(--font-mono),monospace]"
                          >
                            Breve nota sobre la pieza o espacio
                          </label>
                          <textarea
                            id="visit-note"
                            rows={3}
                            value={visitNote}
                            onChange={(e) => setVisitNote(e.target.value)}
                            placeholder="Ej. Comedor en nogal para 8 personas, o restauración de credenza heredada de los años 50…"
                            className="w-full border border-[#D6CCB9] bg-[#F2ECE1] px-3.5 py-2.5 text-sm text-[#1C1815] placeholder:text-[#1C1815]/45 focus:border-[#2B1D14] focus:outline-none"
                          />
                        </div>

                        {visitError && (
                          <p role="alert" className="text-xs font-medium text-[#9A4B2A]">
                            {visitError}
                          </p>
                        )}

                        <button
                          type="submit"
                          className="inline-flex w-full items-center justify-center gap-2.5 bg-[#2B1D14] px-6 py-3.5 text-[11px] font-semibold tracking-[0.16em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#9A4B2A] sm:w-auto sm:px-8"
                        >
                          <span>Solicitar visita al showroom</span>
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

        {/* SOLID RAW WALNUT FOOTER (pb-24 clearance for ShowcaseFloatingBar) */}
        <footer className="bg-[#2B1D14] px-4 pt-14 pb-24 text-[#FAF7F2] sm:px-8 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 gap-10 pb-12 md:grid-cols-12">
              <div className="min-w-0 md:col-span-5">
                <div className="flex items-center gap-3">
                  <JoineryEmblem inverse />
                  <div>
                    <p className="text-lg font-medium tracking-[0.06em] text-[#FAF7F2] [font-family:var(--font-fraunces),Georgia,serif]">
                      EL ARTE · EBANISTERÍA
                    </p>
                    <p className="text-[10px] tracking-[0.18em] text-[#D6CCB9] uppercase [font-family:var(--font-mono),monospace]">
                      Taller &amp; Restauración
                    </p>
                  </div>
                </div>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#F2ECE1]/80">
                  Muebles a medida en madera maciza peruana, tallado fino y conservación de
                  mobiliario patrimonial en Lima.
                </p>
              </div>

              <div className="min-w-0 md:col-span-4">
                <p className="text-[10px] tracking-[0.18em] text-[#D6CCB9] uppercase [font-family:var(--font-mono),monospace]">
                  Estudio &amp; Planta
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#FAF7F2]">
                  Jr. Santa Rosa, Barranco · Planta Villa El Salvador
                </p>
                <p className="mt-1.5 text-xs text-[#F2ECE1]/80">
                  Lima, Perú · Martes a sábado, 09:30 – 18:30 (con cita previa)
                </p>
                <p className="mt-2.5 text-xs text-[#D6CCB9] [font-family:var(--font-mono),monospace]">
                  taller@ebanisteriaelarte.pe · (01) 247-0000
                </p>
              </div>

              <div className="min-w-0 md:col-span-3">
                <p className="text-[10px] tracking-[0.18em] text-[#D6CCB9] uppercase [font-family:var(--font-mono),monospace]">
                  Índice
                </p>
                <ul className="mt-3 space-y-2 text-[11px] tracking-[0.14em] uppercase">
                  {NAV_ITEMS.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className="text-[#F2ECE1]/80 transition-colors hover:text-[#FAF7F2]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col items-start justify-between gap-2 border-t border-[#D6CCB9]/25 pt-6 text-[11px] text-[#D6CCB9] sm:flex-row sm:items-center">
              <p className="[font-family:var(--font-mono),monospace]">
                Ebanistería El Arte · Barranco · Villa El Salvador, Lima
              </p>
              <p className="text-[13px] text-[#F2ECE1]/90 italic [font-family:var(--font-fraunces),Georgia,serif]">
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
