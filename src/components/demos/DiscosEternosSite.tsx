'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowDown,
  Calendar,
  Check,
  Clock,
  Disc3,
  Headphones,
  Mail,
  MapPin,
  Menu,
  Minus,
  Moon,
  PackageCheck,
  Pause,
  Phone,
  Play,
  Plus,
  Search,
  ShoppingBag,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

type GenreCategory =
  | 'Rock Peruano'
  | 'Psicodelia'
  | 'Post-Punk 80s'
  | 'Reediciones';

type GenreFilter = 'Todos' | GenreCategory;
type DeliveryOptionId = 'barranco' | 'lima' | 'provincias';
type AudioMode = 'idle' | 'active' | 'silent';
type ThemeMode = 'kraft' | 'vinyl';
type SleeveConditionId = 'm' | 'nm' | 'vg_plus' | 'vg';
type DiscConditionId = 'nm' | 'vg_plus' | 'vg' | 'g';
type AppraisalGenreId = 'rock70' | 'postpunk80' | 'tropical' | 'otros';
type LotSizeId = 'small' | 'medium' | 'large';

interface DemoTrack {
  id: string;
  catalogCode: string;
  title: string;
  subtitle: string;
  artist: string;
  year: string;
  genreTag: string;
  bpm: number;
  durationSec: number;
  keyLabel: string;
  matrix: string;
  labelColor: string;
  labelAccent: string;
  description: string;
  bassNotes: readonly number[];
  arpNotes: readonly number[];
  padChords: readonly (readonly number[])[];
  leadPattern: readonly number[];
  synthStyle: 'postpunk' | 'fuzz' | 'synth87' | 'folk76';
}

interface VinylRecord {
  id: string;
  catalogCode: string;
  artist: string;
  title: string;
  year: string;
  reissueNote: string;
  weight: string;
  editionBadge: string;
  price: number;
  stock: number;
  trackIndex: number;
  categories: readonly GenreCategory[];
  linerNote: string;
  formatLabel: string;
}

interface DeliveryOption {
  id: DeliveryOptionId;
  label: string;
  eta: string;
  cost: number;
}

interface PressingStage {
  step: string;
  title: string;
  subtitle: string;
  description: string;
  specs: readonly { label: string; value: string }[];
}

interface ListeningSession {
  id: string;
  dateLabel: string;
  timeRange: string;
  title: string;
  host: string;
  formatNote: string;
  seatsLeft: number;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface CartEntry {
  recordId: string;
  qty: number;
}

interface ReservationReceipt {
  code: string;
  customerName: string;
  customerContact: string;
  delivery: DeliveryOption;
  items: readonly {
    catalogCode: string;
    artist: string;
    title: string;
    qty: number;
    unitPrice: number;
  }[];
  subtotal: number;
  total: number;
}

interface WindowWithWebAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

interface SynthEngine {
  ctx: AudioContext;
  masterGain: GainNode;
  analyser: AnalyserNode | null;
  filter: BiquadFilterNode;
  crackleSource: AudioBufferSourceNode | null;
  crackleGain: GainNode | null;
  stepTimer: number | null;
  stepIndex: number;
}

const DE_EASE = [0.22, 1, 0.36, 1] as const;

const THEME_VARS: Record<ThemeMode, React.CSSProperties> = {
  kraft: {
    '--de-bg': '#ECE7DC',
    '--de-surface': '#F7F4EE',
    '--de-ink': '#111111',
    '--de-muted': '#524E48',
    '--de-border': '#CBC4B6',
    '--de-rule': '#111111',
    '--de-band': '#111111',
    '--de-band-ink': '#ECE7DC',
    '--de-band-strong': '#F7F4EE',
    '--de-band-muted': '#CBC4B6',
    '--de-selected-bg': '#111111',
    '--de-selected-ink': '#F7F4EE',
    '--de-selected-muted': '#CBC4B6',
    '--de-platter-ring': '#CBC4B6',
    '--de-disc': '#111111',
    '--de-disc-border': '#111111',
    '--de-disc-rim': 'rgba(247, 244, 238, 0.25)',
    '--de-disc-groove': 'rgba(203, 196, 182, 0.18)',
    '--de-backdrop': 'rgba(17, 17, 17, 0.72)',
  } as React.CSSProperties,
  vinyl: {
    '--de-bg': '#111111',
    '--de-surface': '#1A1A1D',
    '--de-ink': '#F4EFE6',
    '--de-muted': '#B5AFA4',
    '--de-border': '#323238',
    '--de-rule': '#4E4E56',
    '--de-band': '#09090B',
    '--de-band-ink': '#EAE4D8',
    '--de-band-strong': '#F4EFE6',
    '--de-band-muted': '#A8A298',
    '--de-selected-bg': '#F4EFE6',
    '--de-selected-ink': '#111111',
    '--de-selected-muted': '#4A463F',
    '--de-platter-ring': '#26262B',
    '--de-disc': '#0B0B0D',
    '--de-disc-border': '#383840',
    '--de-disc-rim': 'rgba(244, 239, 230, 0.3)',
    '--de-disc-groove': 'rgba(244, 239, 230, 0.14)',
    '--de-backdrop': 'rgba(0, 0, 0, 0.78)',
  } as React.CSSProperties,
};

const FONT_DISPLAY: React.CSSProperties = {
  fontFamily: 'var(--font-archivo), sans-serif',
};

const FONT_HEADING: React.CSSProperties = {
  fontFamily: 'var(--font-space), sans-serif',
};

const FONT_BODY: React.CSSProperties = {
  fontFamily: 'var(--font-dm-sans), sans-serif',
};

const FONT_MONO: React.CSSProperties = {
  fontFamily: 'var(--font-mono), monospace',
};

const HERO_IMAGE = '/images/projects/discos-eternos.webp';

const GENRE_FILTERS: readonly GenreFilter[] = [
  'Todos',
  'Rock Peruano',
  'Psicodelia',
  'Post-Punk 80s',
  'Reediciones',
];

const NAV_LINKS: readonly { href: string; label: string; index: string }[] = [
  { href: '#cabina', label: 'Cabina', index: '01' },
  { href: '#batea', label: 'Batea', index: '02' },
  { href: '#prensado', label: 'Prensado', index: '03' },
  { href: '#colecciones', label: 'Colecciones', index: '04' },
  { href: '#mostrador', label: 'Mostrador', index: '05' },
];

const DELIVERY_OPTIONS: readonly DeliveryOption[] = [
  {
    id: 'barranco',
    label: 'Recojo en Barranco',
    eta: 'Jr. Domeyer 248 · Listo en 2 h',
    cost: 0,
  },
  {
    id: 'lima',
    label: 'Lima Metropolitana',
    eta: 'Mensajería rígida antidoblez · 24–48 h',
    cost: 16,
  },
  {
    id: 'provincias',
    label: 'Provincias',
    eta: 'Caja kraft reforzada vía courier · 3–5 días',
    cost: 24,
  },
];

const DEMO_TRACKS: readonly DemoTrack[] = [
  {
    id: 'track-postpunk',
    catalogCode: 'DE-001',
    title: 'Niebla sobre Grau',
    subtitle: 'Post-Punk 84',
    artist: 'Estación Ceniza',
    year: '1984',
    genreTag: 'POST-PUNK 84',
    bpm: 124,
    durationSec: 28,
    keyLabel: 'Mi menor',
    matrix: 'DE-001-A · LIMA 84',
    labelColor: '#D94E1F',
    labelAccent: '#111111',
    description:
      'Bajo con púa, caja seca de cinta y arpegio frío grabado en un sótano de Jesús María.',
    bassNotes: [82.41, 82.41, 65.41, 65.41, 98.0, 98.0, 73.42, 73.42],
    arpNotes: [
      329.63, 392.0, 493.88, 392.0, 261.63, 329.63, 392.0, 493.88, 293.66,
      392.0, 493.88, 587.33, 293.66, 369.99, 440.0, 369.99,
    ],
    padChords: [
      [164.81, 196.0, 246.94],
      [130.81, 196.0, 261.63],
      [196.0, 246.94, 293.66],
      [146.83, 220.0, 293.66],
    ],
    leadPattern: [493.88, 0, 440.0, 392.0, 0, 329.63, 392.0, 0],
    synthStyle: 'postpunk',
  },
  {
    id: 'track-fuzz',
    catalogCode: 'DE-002',
    title: 'Costa Verde Psicodélica',
    subtitle: 'Fuzz 72',
    artist: 'Los Satélites del Sur',
    year: '1972',
    genreTag: 'FUZZ 72',
    bpm: 98,
    durationSec: 32,
    keyLabel: 'La dórico',
    matrix: 'DE-002-A · CHORRILLOS 72',
    labelColor: '#ECE7DC',
    labelAccent: '#111111',
    description:
      'Pedal fuzz artesanal, órgano tubular con saturación cálida y cadencia costera de 1972.',
    bassNotes: [110.0, 110.0, 98.0, 98.0, 87.31, 87.31, 98.0, 110.0],
    arpNotes: [
      220.0, 261.63, 329.63, 293.66, 196.0, 246.94, 293.66, 392.0, 174.61,
      220.0, 261.63, 329.63, 196.0, 261.63, 329.63, 392.0,
    ],
    padChords: [
      [110.0, 164.81, 220.0],
      [98.0, 146.83, 196.0],
      [87.31, 130.81, 174.61],
      [98.0, 146.83, 246.94],
    ],
    leadPattern: [440.0, 523.25, 493.88, 392.0, 329.63, 392.0, 440.0, 0],
    synthStyle: 'fuzz',
  },
  {
    id: 'track-synth',
    catalogCode: 'DE-003',
    title: 'Noche en Barranco',
    subtitle: 'Synth 87',
    artist: 'Frecuencia Mínima',
    year: '1987',
    genreTag: 'SYNTH 87',
    bpm: 112,
    durationSec: 30,
    keyLabel: 'Re menor',
    matrix: 'DE-003-B · BARRANCO 87',
    labelColor: '#524E48',
    labelAccent: '#F7F4EE',
    description:
      'Sintetizador analógico en octavas, acordes aterciopelados y pulso nocturno de malecón.',
    bassNotes: [73.42, 146.83, 58.27, 116.54, 87.31, 174.61, 65.41, 130.81],
    arpNotes: [
      293.66, 349.23, 440.0, 587.33, 233.08, 293.66, 349.23, 466.16, 261.63,
      349.23, 440.0, 523.25, 261.63, 329.63, 392.0, 523.25,
    ],
    padChords: [
      [146.83, 220.0, 261.63],
      [116.54, 174.61, 220.0],
      [174.61, 220.0, 261.63],
      [130.81, 196.0, 246.94],
    ],
    leadPattern: [587.33, 0, 523.25, 440.0, 349.23, 0, 392.0, 440.0],
    synthStyle: 'synth87',
  },
  {
    id: 'track-folk',
    catalogCode: 'DE-004',
    title: 'Cuerda Alta',
    subtitle: 'Folk Rock 76',
    artist: 'Trío Rímac',
    year: '1976',
    genreTag: 'FOLK ROCK 76',
    bpm: 104,
    durationSec: 26,
    keyLabel: 'Mi pentatónico',
    matrix: 'DE-004-A · RÍMAC 76',
    labelColor: '#CBC4B6',
    labelAccent: '#111111',
    description:
      'Cuerda pulsada de tono cálido, aire andino en pentatónica y grave acústico de madera.',
    bassNotes: [82.41, 123.47, 98.0, 146.83, 73.42, 110.0, 82.41, 123.47],
    arpNotes: [
      329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63, 293.66, 293.66,
      392.0, 440.0, 587.33, 493.88, 440.0, 392.0, 329.63,
    ],
    padChords: [
      [164.81, 246.94, 329.63],
      [196.0, 293.66, 392.0],
      [146.83, 220.0, 293.66],
      [164.81, 246.94, 329.63],
    ],
    leadPattern: [659.25, 587.33, 493.88, 392.0, 493.88, 440.0, 392.0, 329.63],
    synthStyle: 'folk76',
  },
];

const VINYL_CATALOG: readonly VinylRecord[] = [
  {
    id: 'de-001',
    catalogCode: 'DE-001',
    artist: 'Estación Ceniza',
    title: 'Niebla sobre Grau',
    year: '1984',
    reissueNote: 'Reed. 2025',
    weight: '180g',
    editionBadge: 'Ed. 300 copias',
    price: 145,
    stock: 9,
    trackIndex: 0,
    categories: ['Post-Punk 80s', 'Reediciones'],
    linerNote:
      'Transferido desde cinta maestra de ¼ de pulgada rescatada en un archivo familiar.',
    formatLabel: 'LP 180g · 33⅓',
  },
  {
    id: 'de-002',
    catalogCode: 'DE-002',
    artist: 'Los Satélites del Sur',
    title: 'Costa Verde Psicodélica',
    year: '1972',
    reissueNote: 'Reed. 2025',
    weight: '180g',
    editionBadge: 'Num. /250',
    price: 155,
    stock: 6,
    trackIndex: 1,
    categories: ['Psicodelia', 'Rock Peruano', 'Reediciones'],
    linerNote:
      'Funda kraft serigrafiada con inserto de 8 páginas y letras facsimilares.',
    formatLabel: 'LP 180g · Obi',
  },
  {
    id: 'de-003',
    catalogCode: 'DE-003',
    artist: 'Frecuencia Mínima',
    title: 'Noche en Barranco',
    year: '1987',
    reissueNote: 'Reed. 2026',
    weight: '180g',
    editionBadge: 'Ed. 400 copias',
    price: 138,
    stock: 14,
    trackIndex: 2,
    categories: ['Post-Punk 80s', 'Reediciones'],
    linerNote:
      'Synthwave limeño de casete editado por primera vez en vinilo de peso completo.',
    formatLabel: 'LP 180g · 33⅓',
  },
  {
    id: 'de-004',
    catalogCode: 'DE-004',
    artist: 'Trío Rímac',
    title: 'Cuerda Alta',
    year: '1976',
    reissueNote: 'Reed. 2025',
    weight: '180g',
    editionBadge: 'Gatefold 180g',
    price: 148,
    stock: 8,
    trackIndex: 3,
    categories: ['Rock Peruano', 'Psicodelia', 'Reediciones'],
    linerNote:
      'Fusión de guitarra acústica, flauta y ritmo criollo eléctrico en toma directa.',
    formatLabel: 'Gatefold · 180g',
  },
  {
    id: 'de-005',
    catalogCode: 'DE-005',
    artist: 'Humo de Calzada',
    title: 'Lluvia Ácida en el Rímac',
    year: '1974',
    reissueNote: 'Prensa de archivo',
    weight: '180g',
    editionBadge: 'Num. /200',
    price: 162,
    stock: 4,
    trackIndex: 1,
    categories: ['Psicodelia', 'Rock Peruano'],
    linerNote:
      'Sesión nocturna de garage y psicodelia ácida con reverberación de resorte.',
    formatLabel: 'LP 180g · Kraft',
  },
  {
    id: 'de-006',
    catalogCode: 'DE-006',
    artist: 'Banda de Cero',
    title: 'Cortocircuito en Arequipa',
    year: '1985',
    reissueNote: 'Ed. limitada',
    weight: '180g',
    editionBadge: 'Ed. 350 copias',
    price: 132,
    stock: 11,
    trackIndex: 0,
    categories: ['Post-Punk 80s'],
    linerNote:
      'Guitarras angulares grabadas en vivo en una radio local durante el invierno de 1985.',
    formatLabel: 'LP 180g · 33⅓',
  },
  {
    id: 'de-007',
    catalogCode: 'DE-007',
    artist: 'Viento de Chosica',
    title: 'Horizonte de Cuarzo',
    year: '1978',
    reissueNote: 'Reed. doble',
    weight: '180g',
    editionBadge: '2×LP Gatefold',
    price: 168,
    stock: 5,
    trackIndex: 3,
    categories: ['Rock Peruano', 'Reediciones'],
    linerNote:
      'Rock progresivo nacional extendido en cuatro caras con póster de estudio.',
    formatLabel: '2×LP 180g · 45',
  },
  {
    id: 'de-008',
    catalogCode: 'DE-008',
    artist: 'Sombra Eléctrica',
    title: 'Cinta Magnética Vol. II',
    year: '1988',
    reissueNote: 'Prensa Lima',
    weight: '180g',
    editionBadge: 'Prensa Lima',
    price: 140,
    stock: 10,
    trackIndex: 2,
    categories: ['Post-Punk 80s', 'Psicodelia'],
    linerNote:
      'Compilado de maquetas inéditas en 4 pistas remasterizado sin compresión digital.',
    formatLabel: 'LP 180g · 33⅓',
  },
];

const PRESSING_STAGES: readonly PressingStage[] = [
  {
    step: '01',
    title: 'Cinta maestra',
    subtitle: 'Transferencia de ¼" y archivo',
    description:
      'Limpieza mecánica y secado de carretes magnéticos originales de 7.5 y 15 ips. La captura se realiza en cadena discreta plana para conservar la dinámica y la textura real del cuarto de grabación.',
    specs: [
      { label: 'Soporte origen', value: 'Carrete ¼" / casete máster' },
      { label: 'Rango dinámico', value: 'DR 11 – DR 13' },
      { label: 'Compresión', value: 'Sin limitación brickwall' },
    ],
  },
  {
    step: '02',
    title: 'Corte de laca',
    subtitle: 'Grabado analógico en acetato',
    description:
      'El máster pasa en tiempo real a disco de laca con espaciado variable de surco según la energía de bajos y duración de cada lado. El número de matriz se raya a mano en el run-out.',
    specs: [
      { label: 'Velocidad', value: '33⅓ / 45 RPM según cara' },
      { label: 'Referencia', value: '-18 dBFS nominal' },
      { label: 'Identificación', value: 'Matriz grabada a punzón' },
    ],
  },
  {
    step: '03',
    title: 'Prensado 180g',
    subtitle: 'Vinilo virgen negro de peso',
    description:
      'Cada tiraje utiliza compuesto negro virgen para reducir ruido de piso. Antes de autorizar el lote completo escuchamos cinco copias piloto de punta a punta en la cabina de Jr. Domeyer.',
    specs: [
      { label: 'Gramaje', value: '180 g ± 4 g' },
      { label: 'Control', value: '5 test pressings por título' },
      { label: 'Funda interna', value: 'Papel poli-forrado antiestático' },
    ],
  },
  {
    step: '04',
    title: 'Carpeta gatefold numerada',
    subtitle: 'Impresión y armado local',
    description:
      'Cartulina kraft de 350 g/m² con lomo ancho reforzado, inserto documental de 8 páginas, fotografías de archivo restauradas y sello de numeración correlativa estampado en mostrador.',
    specs: [
      { label: 'Tiraje típico', value: '200 a 400 copias' },
      { label: 'Cartulina', value: 'Kraft 350 g/m² sin brillo' },
      { label: 'Numeración', value: 'Tampón manual en reverso' },
    ],
  },
];

const PRESSING_BENCHMARKS: readonly {
  label: string;
  value: string;
  detail: string;
}[] = [
  {
    label: 'Estándar de ruido',
    value: 'Vinilo virgen negro',
    detail: 'Sin mezclas recicladas ni pigmentos metálicos en ediciones de archivo.',
  },
  {
    label: 'Embalaje de envío',
    value: 'Caja doble canal',
    detail: 'El LP viaja fuera de la carpeta dentro de funda protectora para evitar cortes en lomo.',
  },
  {
    label: 'Trazabilidad',
    value: 'DE-001 a DE-008',
    detail: 'Cada ficha técnica indica fecha de transferencia, matriz y número de copias.',
  },
  {
    label: 'Garantía de lectura',
    value: 'Cambio en mostrador',
    detail: 'Si detectas alabeo o salto de fábrica, reemplazamos tu copia desde archivo.',
  },
];

const SLEEVE_OPTIONS: readonly {
  id: SleeveConditionId;
  label: string;
  short: string;
  score: number;
}[] = [
  { id: 'm', label: 'M · Sellada', short: 'Sin abrir', score: 4 },
  { id: 'nm', label: 'NM · Limpia', short: 'Esquinas firmes', score: 3 },
  { id: 'vg_plus', label: 'VG+ · Leve desgaste', short: 'Anillo ligero', score: 2 },
  { id: 'vg', label: 'VG · Con marcas', short: 'Cinta o rotura', score: 1 },
];

const DISC_OPTIONS: readonly {
  id: DiscConditionId;
  label: string;
  short: string;
  score: number;
}[] = [
  { id: 'nm', label: 'NM · Espejo', short: 'Sin rayas visibles', score: 4 },
  { id: 'vg_plus', label: 'VG+ · Marcas leves', short: 'Poca estática', score: 3 },
  { id: 'vg', label: 'VG · Ruido de fondo', short: 'Superficie usada', score: 2 },
  { id: 'g', label: 'G · Saltos', short: 'Desgaste severo', score: 1 },
];

const APPRAISAL_GENRES: readonly {
  id: AppraisalGenreId;
  label: string;
  minBase: number;
  maxBase: number;
}[] = [
  { id: 'rock70', label: 'Rock / Psicodelia 70s', minBase: 45, maxBase: 140 },
  { id: 'postpunk80', label: 'Post-Punk / Synth 80s', minBase: 40, maxBase: 115 },
  { id: 'tropical', label: 'Salsa / Cumbia clásica', minBase: 28, maxBase: 85 },
  { id: 'otros', label: 'Criollo / Folk / Otros', minBase: 15, maxBase: 48 },
];

const LOT_SIZE_OPTIONS: readonly {
  id: LotSizeId;
  label: string;
  visitNote: string;
}[] = [
  {
    id: 'small',
    label: '1–9 LPs',
    visitNote: 'Evaluación directa en mostrador (miércoles a sábado).',
  },
  {
    id: 'medium',
    label: '10–49 LPs',
    visitNote: 'Envíanos fotos de lomos y etiquetas por WhatsApp para pre-cotizar.',
  },
  {
    id: 'large',
    label: '50+ LPs',
    visitNote: 'Coordinamos visita a domicilio en Barranco, Miraflores, Surco y Lince.',
  },
];

const LISTENING_SESSIONS: readonly ListeningSession[] = [
  {
    id: 'sat-1',
    dateLabel: 'Sábado 03 ene',
    timeRange: '17:00 – 19:00 h',
    title: 'Post-punk limeño en cinta de cuarto de pulgada',
    host: 'Curaduría: Renato Salazar',
    formatNote: 'Reproducción íntegra de DE-001 y simples de 1984–1986.',
    seatsLeft: 7,
  },
  {
    id: 'sat-2',
    dateLabel: 'Sábado 10 ene',
    timeRange: '17:30 – 19:30 h',
    title: 'Fuzz costero: 1969 a 1974 en prensados peruanos',
    host: 'Curaduría: Lucía Valdivia',
    formatNote: 'Comparativa entre primeras ediciones de época y copia de prueba de DE-002.',
    seatsLeft: 4,
  },
  {
    id: 'sat-3',
    dateLabel: 'Sábado 17 ene',
    timeRange: '17:00 – 19:00 h',
    title: 'Mantenimiento básico de aguja y lavado de vinilos',
    host: 'Taller: Diego Huamán',
    formatNote: 'Demostración práctica en vivo. Puedes traer un LP de casa.',
    seatsLeft: 10,
  },
  {
    id: 'sat-4',
    dateLabel: 'Sábado 24 ene',
    timeRange: '18:00 – 20:00 h',
    title: 'Estudio nocturno: casetes de sintetizador en Barranco',
    host: 'Curaduría: Carla Mendoza',
    formatNote: 'Audición comentada del proceso de rescate de DE-003 y DE-008.',
    seatsLeft: 6,
  },
];

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'faq-1',
    question: '¿Cómo reservan un disco y cuánto tiempo lo guardan?',
    answer:
      'Cuando confirmas tu reserva desde la batea, separamos tu copia numerada por 48 horas con tu código DE-RES. No pedimos adelanto en reservas para recojo en Jr. Domeyer 248.',
  },
  {
    id: 'faq-2',
    question: '¿Los envíos a provincias llegan protegidos contra golpes o dobleces?',
    answer:
      'Sí. Despachamos todos los LPs en cajas kraft de doble canal con esquineros de cartón. Además sacamos el vinilo fuera de la carpeta exterior (en funda antiestática) para evitar cortes en el lomo durante el viaje.',
  },
  {
    id: 'faq-3',
    question: '¿Puedo escuchar un disco antes de comprarlo en tienda?',
    answer:
      'Sí. Contamos con dos cabinas con tornamesas de tracción directa y audífonos abiertos. Puedes pedir cualquiera de las copias abiertas de muestra o revisar discos usados antes de pasarlos por caja.',
  },
  {
    id: 'faq-4',
    question: '¿Compran colecciones fuera de Barranco o discos de 45 RPM?',
    answer:
      'Revisamos lotes desde 1 LP en mostrador y visitamos domicilios en Lima Metropolitana para colecciones de 50 discos o más. También evaluamos simples de 45 RPM de rock, cumbia, salsa y psicodelia peruana.',
  },
  {
    id: 'faq-5',
    question: '¿Las reediciones se vuelven a prensar cuando se agotan?',
    answer:
      'Cada número de catálogo se edita en un tiraje corto y numerado (entre 200 y 400 copias). Cuando se agota una edición de portada kraft, solo anunciamos segunda tirada si el acuerdo con la banda o familia lo permite.',
  },
  {
    id: 'faq-6',
    question: '¿Qué medios de pago aceptan en mostrador?',
    answer:
      'Aceptamos efectivo, Yape, Plin, tarjetas de débito y crédito sin recargo en tienda. Para envíos a provincias confirmamos la orden antes de coordinar el pago.',
  },
];

function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatSoles(amount: number): string {
  return `S/ ${amount.toFixed(0)}`;
}

function createSaturationCurve(drive: number): Float32Array<ArrayBuffer> {
  const samples = 256;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  for (let i = 0; i < samples; i += 1) {
    const x = (i * 2) / samples - 1;
    curve[i] = Math.tanh(x * drive) / Math.tanh(drive);
  }
  return curve;
}

function createCrackleBuffer(ctx: AudioContext): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 19840721;

  for (let i = 0; i < length; i += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const white = seed / 4294967296 - 0.5;
    let crackle = white * 0.04;
    if ((seed & 0xfff) === 0x07a) {
      crackle += white > 0 ? 0.28 : -0.22;
    }
    data[i] = crackle;
  }
  return buffer;
}

function createNoiseBurstBuffer(
  ctx: AudioContext,
  durationSec: number,
): AudioBuffer {
  const length = Math.max(64, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 19721011;
  for (let i = 0; i < length; i += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = (seed / 4294967296) * 2 - 1;
  }
  return buffer;
}

function scheduleTrackStep(
  engine: SynthEngine,
  track: DemoTrack,
  step: number,
  noiseBuffer: AudioBuffer,
): void {
  const { ctx, filter } = engine;
  const now = ctx.currentTime + 0.025;
  const stepSec = 60 / track.bpm / 2;
  const barIndex = Math.floor(step / 8) % track.padChords.length;
  const beatInBar = step % 8;

  const bassFreq = track.bassNotes[step % track.bassNotes.length];
  if (bassFreq > 0) {
    const bassOsc = ctx.createOscillator();
    const bassFilter = ctx.createBiquadFilter();
    const bassGain = ctx.createGain();
    bassOsc.type = track.synthStyle === 'folk76' ? 'triangle' : 'sawtooth';
    bassOsc.frequency.setValueAtTime(bassFreq, now);
    bassFilter.type = 'lowpass';
    bassFilter.frequency.setValueAtTime(
      track.synthStyle === 'postpunk'
        ? 560
        : track.synthStyle === 'fuzz'
          ? 420
          : track.synthStyle === 'synth87'
            ? 640
            : 360,
      now,
    );
    const playBass =
      track.synthStyle === 'synth87' ||
      track.synthStyle === 'postpunk' ||
      beatInBar % 2 === 0 ||
      beatInBar === 7;
    if (playBass) {
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.exponentialRampToValueAtTime(
        track.synthStyle === 'fuzz' ? 0.24 : 0.2,
        now + 0.015,
      );
      bassGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + stepSec * (track.synthStyle === 'folk76' ? 1.85 : 0.92),
      );
      bassOsc.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(filter);
      bassOsc.start(now);
      bassOsc.stop(now + stepSec * 2);
    }
  }

  const arpFreq = track.arpNotes[step % track.arpNotes.length];
  if (arpFreq > 0) {
    const osc = ctx.createOscillator();
    const oscFilter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type =
      track.synthStyle === 'postpunk'
        ? 'triangle'
        : track.synthStyle === 'fuzz'
          ? 'square'
          : track.synthStyle === 'synth87'
            ? 'triangle'
            : 'sine';
    osc.frequency.setValueAtTime(arpFreq, now);
    oscFilter.type = 'lowpass';
    oscFilter.frequency.setValueAtTime(
      track.synthStyle === 'fuzz' ? 1150 : 1850,
      now,
    );
    const peak =
      track.synthStyle === 'fuzz'
        ? 0.075
        : track.synthStyle === 'folk76'
          ? 0.14
          : 0.105;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + stepSec * (track.synthStyle === 'folk76' ? 1.6 : 0.85),
    );
    osc.connect(oscFilter);
    oscFilter.connect(gain);
    gain.connect(filter);
    osc.start(now);
    osc.stop(now + stepSec * 1.8);

    if (
      (track.synthStyle === 'synth87' || track.synthStyle === 'postpunk') &&
      beatInBar % 2 === 1
    ) {
      const echoOsc = ctx.createOscillator();
      const echoGain = ctx.createGain();
      echoOsc.type = 'sine';
      echoOsc.frequency.setValueAtTime(arpFreq, now + stepSec * 0.75);
      echoGain.gain.setValueAtTime(0.0001, now + stepSec * 0.75);
      echoGain.gain.exponentialRampToValueAtTime(0.04, now + stepSec * 0.78);
      echoGain.gain.exponentialRampToValueAtTime(0.0001, now + stepSec * 1.65);
      echoOsc.connect(echoGain);
      echoGain.connect(filter);
      echoOsc.start(now + stepSec * 0.75);
      echoOsc.stop(now + stepSec * 1.75);
    }
  }

  if (beatInBar === 0) {
    const chord = track.padChords[barIndex];
    chord.forEach((freq, idx) => {
      const padOsc = ctx.createOscillator();
      const padGain = ctx.createGain();
      const padFilter = ctx.createBiquadFilter();
      padOsc.type =
        track.synthStyle === 'fuzz' || track.synthStyle === 'synth87'
          ? 'sawtooth'
          : 'triangle';
      padOsc.frequency.setValueAtTime(freq, now);
      padOsc.detune.setValueAtTime(idx === 1 ? -6 : idx === 2 ? 7 : 0, now);
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(
        track.synthStyle === 'fuzz' ? 880 : 720,
        now,
      );
      const padPeak =
        track.synthStyle === 'synth87'
          ? 0.045
          : track.synthStyle === 'fuzz'
            ? 0.04
            : 0.032;
      padGain.gain.setValueAtTime(0.0001, now);
      padGain.gain.linearRampToValueAtTime(padPeak, now + 0.14);
      padGain.gain.exponentialRampToValueAtTime(0.0001, now + stepSec * 7.8);
      padOsc.connect(padFilter);
      padFilter.connect(padGain);
      padGain.connect(filter);
      padOsc.start(now);
      padOsc.stop(now + stepSec * 8);
    });
  }

  if (beatInBar % 2 === 0 && Math.floor(step / 8) % 2 === 1) {
    const leadFreq = track.leadPattern[beatInBar];
    if (leadFreq > 0) {
      const leadOsc = ctx.createOscillator();
      const leadGain = ctx.createGain();
      leadOsc.type = track.synthStyle === 'fuzz' ? 'sawtooth' : 'triangle';
      leadOsc.frequency.setValueAtTime(leadFreq, now);
      if (track.synthStyle === 'folk76') {
        leadOsc.frequency.linearRampToValueAtTime(
          leadFreq * 1.008,
          now + stepSec * 0.6,
        );
      }
      leadGain.gain.setValueAtTime(0.0001, now);
      leadGain.gain.exponentialRampToValueAtTime(
        track.synthStyle === 'fuzz' ? 0.055 : 0.07,
        now + 0.04,
      );
      leadGain.gain.exponentialRampToValueAtTime(0.0001, now + stepSec * 1.7);
      leadOsc.connect(leadGain);
      leadGain.connect(filter);
      leadOsc.start(now);
      leadOsc.stop(now + stepSec * 1.8);
    }
  }

  const shouldKick =
    track.synthStyle === 'postpunk'
      ? beatInBar === 0 || beatInBar === 4 || beatInBar === 6
      : track.synthStyle === 'fuzz'
        ? beatInBar === 0 || beatInBar === 3 || beatInBar === 4
        : track.synthStyle === 'synth87'
          ? beatInBar % 2 === 0
          : beatInBar === 0 || beatInBar === 4;

  if (shouldKick) {
    const kickOsc = ctx.createOscillator();
    const kickGain = ctx.createGain();
    kickOsc.type = 'sine';
    kickOsc.frequency.setValueAtTime(
      track.synthStyle === 'folk76' ? 98 : 132,
      now,
    );
    kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    kickGain.gain.setValueAtTime(0.0001, now);
    kickGain.gain.exponentialRampToValueAtTime(
      track.synthStyle === 'folk76' ? 0.2 : 0.3,
      now + 0.008,
    );
    kickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    kickOsc.connect(kickGain);
    kickGain.connect(filter);
    kickOsc.start(now);
    kickOsc.stop(now + 0.2);
  }

  if (beatInBar === 2 || beatInBar === 6) {
    const snareSrc = ctx.createBufferSource();
    const snareFilter = ctx.createBiquadFilter();
    const snareGain = ctx.createGain();
    snareSrc.buffer = noiseBuffer;
    snareFilter.type = 'bandpass';
    snareFilter.frequency.setValueAtTime(
      track.synthStyle === 'folk76' ? 2400 : 1450,
      now,
    );
    snareFilter.Q.setValueAtTime(0.9, now);
    snareGain.gain.setValueAtTime(0.0001, now);
    snareGain.gain.exponentialRampToValueAtTime(
      track.synthStyle === 'folk76' ? 0.045 : 0.12,
      now + 0.005,
    );
    snareGain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + (track.synthStyle === 'synth87' ? 0.16 : 0.11),
    );
    snareSrc.connect(snareFilter);
    snareFilter.connect(snareGain);
    snareGain.connect(filter);
    snareSrc.start(now);
    snareSrc.stop(now + 0.18);
  } else {
    const hatSrc = ctx.createBufferSource();
    const hatFilter = ctx.createBiquadFilter();
    const hatGain = ctx.createGain();
    hatSrc.buffer = noiseBuffer;
    hatFilter.type = 'highpass';
    hatFilter.frequency.setValueAtTime(5200, now);
    hatGain.gain.setValueAtTime(0.0001, now);
    hatGain.gain.exponentialRampToValueAtTime(0.028, now + 0.003);
    hatGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    hatSrc.connect(hatFilter);
    hatFilter.connect(hatGain);
    hatGain.connect(filter);
    hatSrc.start(now);
    hatSrc.stop(now + 0.05);
  }
}

function SleeveArtwork({
  catalogCode,
  compact = false,
}: {
  catalogCode: string;
  compact?: boolean;
}) {
  const strokeOpacity = compact ? 0.9 : 1;

  switch (catalogCode) {
    case 'DE-001':
      return (
        <svg
          viewBox="0 0 320 320"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#111111" />
          <rect x="24" y="24" width="54" height="272" fill="#524E48" />
          <rect x="92" y="64" width="70" height="232" fill="#ECE7DC" />
          <rect x="176" y="38" width="46" height="258" fill="#CBC4B6" />
          <rect x="236" y="102" width="60" height="194" fill="#524E48" />
          <rect x="0" y="148" width="320" height="28" fill="#D94E1F" />
          <line
            x1="0"
            y1="92"
            x2="320"
            y2="210"
            stroke="#F7F4EE"
            strokeWidth="1.5"
            strokeOpacity={strokeOpacity}
          />
          <circle cx="127" cy="108" r="18" fill="#111111" />
          <rect x="24" y="268" width="272" height="3" fill="#F7F4EE" />
        </svg>
      );
    case 'DE-002':
      return (
        <svg
          viewBox="0 0 320 320"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#111111" />
          <circle
            cx="160"
            cy="136"
            r="116"
            fill="none"
            stroke="#ECE7DC"
            strokeWidth="12"
          />
          <circle
            cx="160"
            cy="136"
            r="88"
            fill="none"
            stroke="#D94E1F"
            strokeWidth="14"
          />
          <circle
            cx="160"
            cy="136"
            r="60"
            fill="none"
            stroke="#CBC4B6"
            strokeWidth="9"
          />
          <circle cx="160" cy="136" r="34" fill="#D94E1F" />
          <path
            d="M0 198 Q80 164 160 198 T320 198 L320 320 L0 320 Z"
            fill="#ECE7DC"
          />
          <path
            d="M0 232 Q80 202 160 232 T320 232 L320 320 L0 320 Z"
            fill="#524E48"
          />
          <path
            d="M0 268 Q80 246 160 268 T320 268 L320 320 L0 320 Z"
            fill="#111111"
          />
          <rect x="28" y="286" width="84" height="6" fill="#D94E1F" />
        </svg>
      );
    case 'DE-003':
      return (
        <svg
          viewBox="0 0 320 320"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#111111" />
          <circle cx="242" cy="74" r="34" fill="#F7F4EE" />
          <circle cx="256" cy="68" r="30" fill="#111111" />
          <polygon points="48,320 160,130 272,320" fill="#524E48" />
          <polygon points="96,320 160,182 224,320" fill="#D94E1F" />
          <g stroke="#ECE7DC" strokeWidth="1" strokeOpacity="0.55">
            <line x1="0" y1="210" x2="320" y2="210" />
            <line x1="0" y1="242" x2="320" y2="242" />
            <line x1="0" y1="278" x2="320" y2="278" />
            <line x1="160" y1="130" x2="0" y2="320" />
            <line x1="160" y1="130" x2="320" y2="320" />
          </g>
          <rect x="28" y="28" width="120" height="6" fill="#D94E1F" />
          <rect x="28" y="42" width="76" height="4" fill="#ECE7DC" />
        </svg>
      );
    case 'DE-004':
      return (
        <svg
          viewBox="0 0 320 320"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#ECE7DC" />
          <polygon points="160,40 272,152 160,264 48,152" fill="#111111" />
          <polygon points="160,72 240,152 160,232 80,152" fill="#D94E1F" />
          <polygon points="160,104 208,152 160,200 112,152" fill="#F7F4EE" />
          <circle cx="160" cy="152" r="24" fill="#111111" />
          <rect x="28" y="274" width="264" height="18" fill="#111111" />
          <rect x="28" y="28" width="264" height="8" fill="#524E48" />
          <line
            x1="160"
            y1="0"
            x2="160"
            y2="320"
            stroke="#524E48"
            strokeWidth="1"
            strokeOpacity="0.45"
          />
        </svg>
      );
    case 'DE-005':
      return (
        <svg
          viewBox="0 0 320 320"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#D94E1F" />
          <circle cx="122" cy="160" r="88" fill="#111111" />
          <circle cx="198" cy="160" r="68" fill="#F7F4EE" />
          <circle cx="198" cy="160" r="30" fill="#D94E1F" />
          <g stroke="#111111" strokeWidth="4">
            <line x1="40" y1="0" x2="110" y2="320" />
            <line x1="78" y1="0" x2="148" y2="320" />
            <line x1="252" y1="0" x2="310" y2="260" />
          </g>
          <rect x="22" y="278" width="276" height="10" fill="#111111" />
        </svg>
      );
    case 'DE-006':
      return (
        <svg
          viewBox="0 0 320 320"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#CBC4B6" />
          <circle
            cx="160"
            cy="160"
            r="112"
            fill="none"
            stroke="#111111"
            strokeWidth="3"
            strokeDasharray="10 8"
          />
          <circle cx="160" cy="160" r="78" fill="#524E48" />
          <polygon
            points="184,26 112,166 164,166 128,294 218,136 166,136"
            fill="#D94E1F"
          />
          <rect x="26" y="26" width="52" height="52" fill="#111111" />
          <rect x="242" y="242" width="52" height="52" fill="#111111" />
          <line x1="26" y1="294" x2="220" y2="294" stroke="#111111" strokeWidth="4" />
        </svg>
      );
    case 'DE-007':
      return (
        <svg
          viewBox="0 0 320 320"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#524E48" />
          <polygon
            points="0,224 94,116 178,202 252,92 320,180 320,320 0,320"
            fill="#111111"
          />
          <polygon
            points="0,256 112,172 198,236 276,162 320,214 320,320 0,320"
            fill="#ECE7DC"
          />
          <polygon
            points="0,282 140,220 228,268 320,236 320,320 0,320"
            fill="#CBC4B6"
          />
          <circle cx="160" cy="74" r="24" fill="#D94E1F" />
          <line x1="160" y1="0" x2="160" y2="320" stroke="#D94E1F" strokeWidth="2" />
          <line
            x1="0"
            y1="74"
            x2="320"
            y2="74"
            stroke="#F7F4EE"
            strokeWidth="1"
            strokeOpacity="0.6"
          />
        </svg>
      );
    default:
      return (
        <svg
          viewBox="0 0 320 320"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#111111" />
          <rect
            x="28"
            y="64"
            width="264"
            height="192"
            fill="#524E48"
            stroke="#ECE7DC"
            strokeWidth="2"
          />
          <circle
            cx="106"
            cy="146"
            r="46"
            fill="#111111"
            stroke="#ECE7DC"
            strokeWidth="4"
          />
          <circle cx="106" cy="146" r="14" fill="#D94E1F" />
          <circle
            cx="214"
            cy="146"
            r="46"
            fill="#111111"
            stroke="#ECE7DC"
            strokeWidth="4"
          />
          <circle cx="214" cy="146" r="14" fill="#D94E1F" />
          <path
            d="M62 162 L92 224 L228 224 L258 162"
            fill="none"
            stroke="#D94E1F"
            strokeWidth="4"
          />
          <rect x="64" y="232" width="192" height="10" fill="#F7F4EE" />
          <rect x="28" y="34" width="90" height="8" fill="#D94E1F" />
        </svg>
      );
  }
}

interface AnalogSoundwaveCanvasProps {
  analyserRef: React.RefObject<AnalyserNode | null>;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  bpm: number;
  synthStyle: DemoTrack['synthStyle'];
  trackKey: string;
  mode: ThemeMode;
  variant: 'hero' | 'booth';
}

function AnalogSoundwaveCanvas({
  analyserRef,
  isPlaying,
  isMuted,
  volume,
  bpm,
  synthStyle,
  trackKey,
  mode,
  variant,
}: AnalogSoundwaveCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ isPlaying, isMuted, volume, bpm, synthStyle, mode });

  useEffect(() => {
    stateRef.current = { isPlaying, isMuted, volume, bpm, synthStyle, mode };
  }, [bpm, isMuted, isPlaying, mode, synthStyle, volume]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let reducedMotion = motionQuery?.matches ?? false;
    let width = Math.max(1, container.clientWidth);
    let height = Math.max(1, container.clientHeight);
    let rafId: number | null = null;
    let timeData: Uint8Array<ArrayBuffer> | null = null;
    let freqData: Uint8Array<ArrayBuffer> | null = null;
    let phase = 0;
    let lastTimestamp = performance.now();

    const resize = () => {
      const nextWidth = Math.max(1, Math.floor(container.clientWidth));
      const nextHeight = Math.max(1, Math.floor(container.clientHeight));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.round(nextWidth * dpr);
      canvas.height = Math.round(nextHeight * dpr);
      canvas.style.width = `${nextWidth}px`;
      canvas.style.height = `${nextHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (currentPhase: number) => {
      const snap = stateRef.current;
      const isDark = snap.mode === 'vinyl';
      const midY = height / 2;
      const maxAmp = height * (variant === 'booth' ? 0.37 : 0.36);

      const gridStroke = isDark
        ? 'rgba(244, 239, 230, 0.08)'
        : 'rgba(17, 17, 17, 0.09)';
      const midStroke = isDark
        ? 'rgba(244, 239, 230, 0.22)'
        : 'rgba(17, 17, 17, 0.24)';
      const secondaryStroke = isDark
        ? 'rgba(244, 239, 230, 0.40)'
        : 'rgba(17, 17, 17, 0.34)';
      const tertiaryStroke = isDark
        ? 'rgba(181, 175, 164, 0.24)'
        : 'rgba(82, 78, 72, 0.26)';
      const barStroke = isDark
        ? 'rgba(244, 239, 230, 0.16)'
        : 'rgba(17, 17, 17, 0.15)';
      const accent = '#D94E1F';
      const accentUnder = isDark
        ? 'rgba(217, 78, 31, 0.28)'
        : 'rgba(217, 78, 31, 0.20)';

      ctx.clearRect(0, 0, width, height);

      // Subtle analog graticule lines
      ctx.lineWidth = 1;
      ctx.strokeStyle = midStroke;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();

      if (variant === 'booth') {
        ctx.save();
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = gridStroke;
        ctx.beginPath();
        ctx.moveTo(0, height * 0.24);
        ctx.lineTo(width, height * 0.24);
        ctx.moveTo(0, height * 0.76);
        ctx.lineTo(width, height * 0.76);
        ctx.stroke();
        ctx.restore();

        // Bottom ruler ticks
        const rulerStep = Math.max(16, Math.round(width / 32));
        ctx.strokeStyle = gridStroke;
        ctx.beginPath();
        for (let x = rulerStep; x < width; x += rulerStep) {
          const tall = (x / rulerStep) % 4 === 0 ? 6 : 3;
          ctx.moveTo(x, height - tall);
          ctx.lineTo(x, height);
        }
        ctx.stroke();
      }

      // Safely read Web Audio AnalyserNode when available
      const analyser = analyserRef.current;
      let hasLiveAudio = false;
      let liveRms = 0;

      if (analyser && snap.isPlaying) {
        try {
          if (!timeData || timeData.length !== analyser.fftSize) {
            timeData = new Uint8Array(new ArrayBuffer(analyser.fftSize));
          }
          if (!freqData || freqData.length !== analyser.frequencyBinCount) {
            freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
          }
          analyser.getByteTimeDomainData(timeData);
          analyser.getByteFrequencyData(freqData);
          let sumSq = 0;
          for (let i = 0; i < timeData.length; i += 1) {
            const dev = (timeData[i] - 128) / 128;
            sumSq += dev * dev;
          }
          liveRms = Math.sqrt(sumSq / timeData.length);
          hasLiveAudio = liveRms > 0.004;
        } catch {
          hasLiveAudio = false;
        }
      }

      const beatRate = snap.bpm / 60;
      const beatPulse = snap.isPlaying
        ? 0.72 + 0.28 * Math.pow(0.5 + 0.5 * Math.sin(currentPhase * beatRate * 2.1), 3)
        : 1;
      const effectiveGain = snap.isPlaying
        ? snap.isMuted
          ? 0.22
          : Math.max(0.36, snap.volume * 0.95) * beatPulse
        : 0.14;

      const styleParams =
        snap.synthStyle === 'fuzz'
          ? { f1: 2.3, f2: 5.9, f3: 9.7, clip: 1.75 }
          : snap.synthStyle === 'postpunk'
            ? { f1: 3.1, f2: 6.8, f3: 12.1, clip: 1.32 }
            : snap.synthStyle === 'synth87'
              ? { f1: 2.7, f2: 4.1, f3: 8.2, clip: 1.05 }
              : { f1: 1.9, f2: 3.8, f3: 6.1, clip: 1.12 };

      // Vertical groove ticks driven by spectrum or harmonic envelope
      const tickCount = variant === 'booth' ? 52 : 28;
      for (let i = 0; i < tickCount; i += 1) {
        const t = i / Math.max(1, tickCount - 1);
        const x = t * width;
        const winEnv = Math.sin(t * Math.PI);
        let energy = 0;

        if (hasLiveAudio && freqData) {
          const binIdx = Math.min(
            freqData.length - 1,
            Math.floor(t * freqData.length * 0.65),
          );
          energy = (freqData[binIdx] / 255) * (snap.isMuted ? 0.25 : 1);
        } else if (snap.isPlaying) {
          energy =
            Math.abs(
              Math.sin(t * Math.PI * styleParams.f2 + currentPhase * 2.4) * 0.65 +
                Math.cos(t * Math.PI * styleParams.f3 - currentPhase * 1.7) * 0.35,
            ) *
            effectiveGain *
            winEnv;
        } else {
          energy =
            (0.08 + 0.05 * Math.sin(t * Math.PI * 5 + currentPhase * 0.55)) *
            winEnv;
        }

        const tickH = Math.max(2, energy * maxAmp * 1.08);
        ctx.strokeStyle =
          snap.isPlaying && !snap.isMuted && energy > 0.52 ? accent : barStroke;
        ctx.lineWidth = variant === 'booth' ? 1.5 : 1.25;
        ctx.beginPath();
        ctx.moveTo(x, midY - tickH);
        ctx.lineTo(x, midY + tickH);
        ctx.stroke();
      }

      const sampleAt = (t: number, harmonicShift: number, speedScale: number): number => {
        const win = Math.pow(Math.sin(t * Math.PI), 0.78);
        const synthRaw =
          Math.sin(t * Math.PI * 2 * styleParams.f1 + currentPhase * speedScale + harmonicShift) *
            0.56 +
          Math.sin(
            t * Math.PI * 2 * styleParams.f2 -
              currentPhase * speedScale * 0.72 +
              harmonicShift * 1.4,
          ) *
            0.29 +
          Math.sin(
            t * Math.PI * 2 * styleParams.f3 +
              currentPhase * speedScale * 1.38 -
              harmonicShift * 0.6,
          ) *
            0.15;

        const shapedSynth =
          snap.synthStyle === 'fuzz'
            ? Math.tanh(synthRaw * styleParams.clip) / Math.tanh(styleParams.clip)
            : synthRaw;

        let sample = shapedSynth * effectiveGain;

        if (hasLiveAudio && timeData && harmonicShift === 0) {
          const tdIdx = Math.min(
            timeData.length - 1,
            Math.floor(t * (timeData.length - 1)),
          );
          const liveVal = ((timeData[tdIdx] - 128) / 128) * Math.min(1.6, 1 + liveRms * 1.4);
          sample = liveVal * 0.58 + sample * 0.42;
        }

        return midY + Math.max(-1, Math.min(1, sample)) * maxAmp * win;
      };

      const stepPx = variant === 'booth' ? 2.5 : 3;

      const strokeTrace = (
        color: string,
        lineWidth: number,
        harmonicShift: number,
        speedScale: number,
      ) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let x = 0; x <= width; x += stepPx) {
          const t = x / width;
          const y = sampleAt(t, harmonicShift, speedScale);
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      };

      // Tertiary & secondary analog echo traces (ink / chalk)
      strokeTrace(tertiaryStroke, 1, 2.05, 0.72);
      strokeTrace(secondaryStroke, 1.15, 1.05, 1.08);

      // Primary signal trace (#D94E1F signal orange + crisp subtle under-trace)
      strokeTrace(accentUnder, variant === 'booth' ? 4.2 : 3.2, 0, 1.65);
      strokeTrace(accent, variant === 'booth' ? 1.9 : 1.65, 0, 1.65);

      // Moving stylus tracking dot in booth when playing
      if (variant === 'booth') {
        const needleT = snap.isPlaying
          ? 0.14 + 0.72 * (0.5 + 0.5 * Math.sin(currentPhase * 0.24))
          : 0.5;
        const needleX = needleT * width;
        const needleY = sampleAt(needleT, 0, 1.65);

        ctx.strokeStyle = isDark
          ? 'rgba(244, 239, 230, 0.22)'
          : 'rgba(17, 17, 17, 0.18)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(needleX, 0);
        ctx.lineTo(needleX, height);
        ctx.stroke();

        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(needleX, needleY, snap.isPlaying ? 3.2 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
      lastTimestamp = now;
      const snap = stateRef.current;
      phase += dt * (snap.isPlaying ? 1.65 * (snap.bpm / 110) : 0.45);
      draw(phase);
      rafId = window.requestAnimationFrame(tick);
    };

    const startOrRender = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (reducedMotion) {
        draw(0.85);
      } else {
        lastTimestamp = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    startOrRender();

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion) draw(0.85);
    });
    ro.observe(container);

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      startOrRender();
    };
    motionQuery?.addEventListener('change', onMotionChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      motionQuery?.removeEventListener('change', onMotionChange);
    };
  }, [analyserRef, trackKey, variant]);

  return (
    <div
      ref={containerRef}
      className={
        variant === 'booth'
          ? 'relative h-[82px] w-full overflow-hidden sm:h-[96px]'
          : 'relative h-10 w-full overflow-hidden'
      }
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

interface ThemeModeToggleProps {
  mode: ThemeMode;
  onChange: (next: ThemeMode) => void;
  layoutId: string;
  compactOnMobile?: boolean;
  fullWidth?: boolean;
}

function ThemeModeToggle({
  mode,
  onChange,
  layoutId,
  compactOnMobile = false,
  fullWidth = false,
}: ThemeModeToggleProps) {
  const options: readonly {
    id: ThemeMode;
    label: string;
    shortLabel: string;
    Icon: typeof Sun;
  }[] = [
    { id: 'kraft', label: 'Día Kraft', shortLabel: 'Día', Icon: Sun },
    { id: 'vinyl', label: 'Noche Vinilo', shortLabel: 'Noche', Icon: Moon },
  ];

  return (
    <div
      role="group"
      aria-label="Cambiar modo de iluminación"
      className={`inline-flex items-center border border-[var(--de-rule)] bg-[var(--de-surface)] p-0.5 transition-colors duration-300 ${
        fullWidth ? 'w-full' : 'shrink-0'
      }`}
      style={FONT_MONO}
    >
      {options.map(({ id, label, shortLabel, Icon }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            aria-label={label}
            onClick={() => onChange(id)}
            className={`relative inline-flex cursor-pointer items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D94E1F] ${
              fullWidth
                ? 'flex-1 px-3 py-2'
                : compactOnMobile
                  ? 'h-7 w-7 sm:h-auto sm:w-auto sm:px-2.5 sm:py-1.5 xl:px-3'
                  : 'px-2.5 py-1.5'
            } ${active ? 'text-[var(--de-selected-ink)]' : 'text-[var(--de-muted)] hover:text-[var(--de-ink)]'}`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                className="absolute inset-0 bg-[var(--de-selected-bg)]"
                aria-hidden="true"
              />
            )}
            <Icon className="relative z-10 h-3 w-3 shrink-0" aria-hidden="true" />
            {compactOnMobile ? (
              <>
                <span className="relative z-10 hidden sm:inline xl:hidden">
                  {shortLabel}
                </span>
                <span className="relative z-10 hidden whitespace-nowrap xl:inline">
                  {label}
                </span>
              </>
            ) : (
              <span className="relative z-10 whitespace-nowrap">{label}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function DiscosEternosSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>('kraft');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<GenreFilter>('Todos');

  // Turntable & Web Audio player state
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [volume, setVolume] = useState(0.62);
  const [isMuted, setIsMuted] = useState(false);
  const [audioMode, setAudioMode] = useState<AudioMode>('idle');

  // Crate drawer state
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<readonly CartEntry[]>([
    { recordId: 'de-001', qty: 1 },
  ]);
  const [deliveryId, setDeliveryId] = useState<DeliveryOptionId>('barranco');
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [formError, setFormError] = useState('');
  const [receipt, setReceipt] = useState<ReservationReceipt | null>(null);
  const [reservationCounter, setReservationCounter] = useState(412);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  // Collections appraisal checklist, Saturday sessions & FAQ state
  const [sleeveCond, setSleeveCond] = useState<SleeveConditionId>('nm');
  const [discCond, setDiscCond] = useState<DiscConditionId>('vg_plus');
  const [appraisalGenre, setAppraisalGenre] = useState<AppraisalGenreId>('rock70');
  const [lotSize, setLotSize] = useState<LotSizeId>('medium');
  const [rsvpedSessions, setRsvpedSessions] = useState<readonly string[]>([]);
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');

  const synthRef = useRef<SynthEngine | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const activeTrackRef = useRef<DemoTrack>(DEMO_TRACKS[0]);
  const addedTimerRef = useRef<number | null>(null);

  const activeTrack = DEMO_TRACKS[activeTrackIndex];
  activeTrackRef.current = activeTrack;

  const stopSequencerAndAudio = useCallback(() => {
    const engine = synthRef.current;
    if (!engine) return;
    if (engine.stepTimer !== null) {
      window.clearInterval(engine.stepTimer);
      engine.stepTimer = null;
    }
    if (engine.crackleGain) {
      try {
        engine.crackleGain.gain.setTargetAtTime(0.0001, engine.ctx.currentTime, 0.04);
      } catch {
        // Ignore audio scheduling errors in restricted environments
      }
    }
  }, []);

  const disposeAudioEngine = useCallback(() => {
    const engine = synthRef.current;
    if (!engine) return;
    if (engine.stepTimer !== null) {
      window.clearInterval(engine.stepTimer);
      engine.stepTimer = null;
    }
    if (engine.crackleSource) {
      try {
        engine.crackleSource.stop();
        engine.crackleSource.disconnect();
      } catch {
        // Ignore cleanup errors
      }
      engine.crackleSource = null;
    }
    try {
      void engine.ctx.close();
    } catch {
      // Ignore close errors
    }
    synthRef.current = null;
    analyserRef.current = null;
    noiseBufferRef.current = null;
  }, []);

  const ensureAudioEngine = useCallback((): SynthEngine | null => {
    if (typeof window === 'undefined') return null;
    if (synthRef.current) return synthRef.current;

    const win = window as WindowWithWebAudio;
    const AudioCtx = window.AudioContext ?? win.webkitAudioContext;
    if (!AudioCtx) {
      setAudioMode('silent');
      return null;
    }

    try {
      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const shaper = ctx.createWaveShaper();

      shaper.curve = createSaturationCurve(1.45);
      shaper.oversample = '2x';

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3400, ctx.currentTime);
      filter.Q.setValueAtTime(0.65, ctx.currentTime);

      masterGain.gain.setValueAtTime(isMuted ? 0 : volume * 0.55, ctx.currentTime);

      filter.connect(shaper);
      shaper.connect(masterGain);

      let analyser: AnalyserNode | null = null;
      try {
        analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.78;
        masterGain.connect(analyser);
        analyser.connect(ctx.destination);
      } catch {
        analyser = null;
        masterGain.connect(ctx.destination);
      }
      analyserRef.current = analyser;

      let crackleSource: AudioBufferSourceNode | null = null;
      let crackleGain: GainNode | null = null;
      try {
        const crackleBuf = createCrackleBuffer(ctx);
        const crackleFilter = ctx.createBiquadFilter();
        crackleFilter.type = 'bandpass';
        crackleFilter.frequency.setValueAtTime(2100, ctx.currentTime);
        crackleFilter.Q.setValueAtTime(0.8, ctx.currentTime);

        crackleGain = ctx.createGain();
        crackleGain.gain.setValueAtTime(0.0001, ctx.currentTime);

        crackleSource = ctx.createBufferSource();
        crackleSource.buffer = crackleBuf;
        crackleSource.loop = true;
        crackleSource.connect(crackleFilter);
        crackleFilter.connect(crackleGain);
        crackleGain.connect(masterGain);
        crackleSource.start();
      } catch {
        crackleSource = null;
        crackleGain = null;
      }

      noiseBufferRef.current = createNoiseBurstBuffer(ctx, 0.22);

      const engine: SynthEngine = {
        ctx,
        masterGain,
        analyser,
        filter,
        crackleSource,
        crackleGain,
        stepTimer: null,
        stepIndex: 0,
      };
      synthRef.current = engine;
      return engine;
    } catch {
      setAudioMode('silent');
      return null;
    }
  }, [isMuted, volume]);

  const startTrackAudio = useCallback(
    (track: DemoTrack, startStep = 0) => {
      const engine = ensureAudioEngine();
      if (!engine) {
        setAudioMode('silent');
        return;
      }

      stopSequencerAndAudio();
      engine.stepIndex = startStep;

      try {
        if (engine.ctx.state === 'suspended') {
          void engine.ctx.resume().catch(() => {
            setAudioMode('silent');
          });
        }

        engine.masterGain.gain.setTargetAtTime(
          isMuted ? 0 : volume * 0.55,
          engine.ctx.currentTime,
          0.03,
        );
        if (engine.crackleGain) {
          engine.crackleGain.gain.setTargetAtTime(0.035, engine.ctx.currentTime, 0.08);
        }

        const noiseBuffer = noiseBufferRef.current;
        if (!noiseBuffer) {
          setAudioMode('silent');
          return;
        }

        const stepMs = Math.round((60 / track.bpm / 2) * 1000);
        scheduleTrackStep(engine, track, engine.stepIndex, noiseBuffer);
        engine.stepIndex += 1;

        engine.stepTimer = window.setInterval(() => {
          const currentEngine = synthRef.current;
          if (!currentEngine || !noiseBufferRef.current) return;
          scheduleTrackStep(
            currentEngine,
            activeTrackRef.current,
            currentEngine.stepIndex,
            noiseBufferRef.current,
          );
          currentEngine.stepIndex += 1;
        }, stepMs);

        setAudioMode('active');
      } catch {
        setAudioMode('silent');
      }
    },
    [ensureAudioEngine, isMuted, stopSequencerAndAudio, volume],
  );

  useEffect(() => {
    return () => {
      disposeAudioEngine();
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, [disposeAudioEngine]);

  useEffect(() => {
    const engine = synthRef.current;
    if (!engine) return;
    try {
      engine.masterGain.gain.setTargetAtTime(
        isMuted ? 0 : volume * 0.55,
        engine.ctx.currentTime,
        0.04,
      );
    } catch {
      // Ignore gain update errors
    }
  }, [isMuted, volume]);

  useEffect(() => {
    if (!isPlaying) return;
    const intervalId = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 0.2;
        if (next >= activeTrackRef.current.durationSec) {
          return 0;
        }
        return next;
      });
    }, 200);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [isPlaying]);

  useEffect(() => {
    if (!cartOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCartOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [cartOpen]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      stopSequencerAndAudio();
      setIsPlaying(false);
    } else {
      const approxStep = Math.floor(
        (elapsedSec / (60 / activeTrack.bpm / 2)) % 32,
      );
      startTrackAudio(activeTrack, approxStep);
      setIsPlaying(true);
    }
  }, [activeTrack, elapsedSec, isPlaying, startTrackAudio, stopSequencerAndAudio]);

  const selectTrack = useCallback(
    (index: number, autoPlay: boolean) => {
      const safeIndex = (index + DEMO_TRACKS.length) % DEMO_TRACKS.length;
      const target = DEMO_TRACKS[safeIndex];
      setActiveTrackIndex(safeIndex);
      setElapsedSec(0);
      activeTrackRef.current = target;

      if (autoPlay) {
        startTrackAudio(target, 0);
        setIsPlaying(true);
      } else {
        stopSequencerAndAudio();
        setIsPlaying(false);
      }
    },
    [startTrackAudio, stopSequencerAndAudio],
  );

  const handleSeek = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = Number(event.target.value);
    setElapsedSec(newTime);
    const engine = synthRef.current;
    if (engine) {
      engine.stepIndex = Math.floor(newTime / (60 / activeTrack.bpm / 2));
    }
  };

  const handlePreviewFromCrate = (trackIndex: number) => {
    selectTrack(trackIndex, true);
    const boothEl = document.getElementById('cabina');
    if (boothEl) {
      boothEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddToCart = (recordId: string) => {
    setReceipt(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.recordId === recordId);
      if (existing) {
        return prev.map((item) =>
          item.recordId === recordId ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [...prev, { recordId, qty: 1 }];
    });
    setRecentlyAddedId(recordId);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setRecentlyAddedId(null);
    }, 1100);
  };

  const handleUpdateQty = (recordId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.recordId === recordId ? { ...item, qty: item.qty + delta } : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const handleRemoveItem = (recordId: string) => {
    setCart((prev) => prev.filter((item) => item.recordId !== recordId));
  };

  const toggleSessionRsvp = (sessionId: string) => {
    setRsvpedSessions((prev) =>
      prev.includes(sessionId)
        ? prev.filter((id) => id !== sessionId)
        : [...prev, sessionId],
    );
  };

  const filteredRecords = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return VINYL_CATALOG.filter((lp) => {
      const matchesGenre =
        selectedGenre === 'Todos' || lp.categories.includes(selectedGenre);
      if (!matchesGenre) return false;
      if (!normalizedQuery) return true;
      return (
        lp.title.toLowerCase().includes(normalizedQuery) ||
        lp.artist.toLowerCase().includes(normalizedQuery) ||
        lp.catalogCode.toLowerCase().includes(normalizedQuery) ||
        lp.year.includes(normalizedQuery) ||
        lp.linerNote.toLowerCase().includes(normalizedQuery) ||
        lp.categories.some((cat) => cat.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [searchQuery, selectedGenre]);

  const cartDetails = useMemo(() => {
    return cart
      .map((entry) => {
        const record = VINYL_CATALOG.find((lp) => lp.id === entry.recordId);
        if (!record) return null;
        return { record, qty: entry.qty };
      })
      .filter(
        (item): item is { record: VinylRecord; qty: number } => item !== null,
      );
  }, [cart]);

  const cartCount = useMemo(
    () => cartDetails.reduce((sum, item) => sum + item.qty, 0),
    [cartDetails],
  );

  const subtotal = useMemo(
    () =>
      cartDetails.reduce(
        (sum, item) => sum + item.record.price * item.qty,
        0,
      ),
    [cartDetails],
  );

  const selectedDelivery = useMemo(
    () =>
      DELIVERY_OPTIONS.find((opt) => opt.id === deliveryId) ??
      DELIVERY_OPTIONS[0],
    [deliveryId],
  );

  const total = subtotal > 0 ? subtotal + selectedDelivery.cost : 0;

  const progressPct = Math.min(
    100,
    Math.max(0, (elapsedSec / activeTrack.durationSec) * 100),
  );

  const activeCatalogRecord = VINYL_CATALOG.find(
    (lp) => lp.catalogCode === activeTrack.catalogCode,
  );

  const appraisal = useMemo(() => {
    const sleeveObj =
      SLEEVE_OPTIONS.find((o) => o.id === sleeveCond) ?? SLEEVE_OPTIONS[1];
    const discObj =
      DISC_OPTIONS.find((o) => o.id === discCond) ?? DISC_OPTIONS[1];
    const genreObj =
      APPRAISAL_GENRES.find((o) => o.id === appraisalGenre) ??
      APPRAISAL_GENRES[0];
    const lotObj =
      LOT_SIZE_OPTIONS.find((o) => o.id === lotSize) ?? LOT_SIZE_OPTIONS[1];

    const factor = (discObj.score * 0.65 + sleeveObj.score * 0.35) / 4;
    const minVal = Math.max(10, Math.round((genreObj.minBase * factor) / 5) * 5);
    const maxVal = Math.max(
      minVal + 10,
      Math.round((genreObj.maxBase * factor) / 5) * 5,
    );

    const gradeCode = `${discObj.label.split(' ')[0]} / ${sleeveObj.label.split(' ')[0]}`;
    const priority =
      discObj.score >= 3 &&
      (appraisalGenre === 'rock70' || appraisalGenre === 'postpunk80')
        ? 'Alta — efectivo o crédito en tienda (+15%)'
        : discObj.score >= 2
          ? 'Media — evaluación en cabina'
          : 'Revisión puntual según rareza de edición';

    return {
      gradeCode,
      minVal,
      maxVal,
      priority,
      visitNote: lotObj.visitNote,
    };
  }, [appraisalGenre, discCond, lotSize, sleeveCond]);

  const handleConfirmReservation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (cartDetails.length === 0) return;

    const cleanName = customerName.trim();
    if (!cleanName) {
      setFormError('Indica tu nombre para rotular la reserva en batea.');
      return;
    }

    setFormError('');
    const nextNumber = reservationCounter + 1;
    setReservationCounter(nextNumber);

    const codeSuffix = String(nextNumber).padStart(4, '0');
    const code = `DE-RES-2026-${codeSuffix}`;

    setReceipt({
      code,
      customerName: cleanName,
      customerContact: customerContact.trim() || 'Confirmación en mostrador',
      delivery: selectedDelivery,
      items: cartDetails.map(({ record, qty }) => ({
        catalogCode: record.catalogCode,
        artist: record.artist,
        title: record.title,
        qty,
        unitPrice: record.price,
      })),
      subtotal,
      total,
    });
    setCart([]);
  };

  const resetReservation = () => {
    setReceipt(null);
    setCustomerName('');
    setCustomerContact('');
    setFormError('');
    setCartOpen(false);
    const crateEl = document.getElementById('batea');
    if (crateEl) {
      crateEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-mode={themeMode}
        className="min-h-screen w-full overflow-x-clip bg-[var(--de-bg)] text-[var(--de-ink)] transition-colors duration-300 selection:bg-[#D94E1F] selection:text-[#111111]"
        style={{ ...FONT_BODY, ...THEME_VARS[themeMode] }}
      >
        {/* Top catalog strip */}
        <div
          className="border-b border-[var(--de-rule)] bg-[var(--de-band)] text-[var(--de-band-ink)] transition-colors duration-300"
          style={FONT_MONO}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-[10px] tracking-[0.14em] uppercase sm:px-6 lg:px-8">
            <span className="truncate">
              SELLO INDEPENDIENTE · DE-001 A DE-008
              <span className="hidden sm:inline"> · JR. DOMEYER 248, BARRANCO</span>
            </span>
            <span className="hidden shrink-0 text-[#D94E1F] sm:inline">
              MIÉ A DOM · 12:00 – 20:00 H
            </span>
          </div>
        </div>

        {/* Flat sticky header */}
        <header className="sticky top-0 z-30 border-b border-[var(--de-border)] bg-[var(--de-bg)]/95 backdrop-blur-sm transition-colors duration-300">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 lg:px-8">
            <a
              href="#inicio"
              className="flex min-w-0 items-center gap-2 sm:gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--de-rule)] bg-[var(--de-band)] text-[#D94E1F] sm:h-9 sm:w-9">
                <Disc3 className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span
                  className="block whitespace-nowrap text-[12px] font-black uppercase tracking-[0.02em] text-[var(--de-ink)] min-[410px]:text-[13px] sm:text-base sm:tracking-[0.04em]"
                  style={FONT_DISPLAY}
                >
                  DISCOS ETERNOS
                </span>
                <span
                  className="block truncate text-[9px] uppercase tracking-[0.14em] text-[var(--de-muted)] sm:text-[10px] sm:tracking-[0.16em]"
                  style={FONT_MONO}
                >
                  BARRANCO · LIMA
                </span>
              </span>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-4 lg:flex xl:gap-6"
              style={FONT_MONO}
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-xs font-medium uppercase tracking-[0.1em] text-[var(--de-ink)] transition-colors hover:text-[#D94E1F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D94E1F] xl:tracking-[0.12em]"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <ThemeModeToggle
                mode={themeMode}
                onChange={setThemeMode}
                layoutId="de-header-theme-pill"
                compactOnMobile
              />

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={`Abrir batea de reserva, ${cartCount} ${cartCount === 1 ? 'disco' : 'discos'}`}
                className="inline-flex h-8 cursor-pointer items-center gap-1 border border-[var(--de-rule)] bg-[#D94E1F] px-2 text-[11px] font-bold uppercase tracking-[0.06em] text-[#111111] transition-colors hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F] sm:h-auto sm:gap-2 sm:px-3.5 sm:py-2 sm:tracking-[0.1em]"
                style={FONT_MONO}
              >
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">
                  <span className="hidden sm:inline">Batea </span>({cartCount})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--de-rule)] bg-[var(--de-surface)] text-[var(--de-ink)] transition-colors hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)] sm:h-9 sm:w-9 lg:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile navigation drawer */}
          <AnimatePresence initial={false}>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: DE_EASE }}
                className="overflow-hidden border-t border-[var(--de-rule)] bg-[var(--de-surface)] lg:hidden"
              >
                <div className="border-b border-[var(--de-border)] px-4 py-3">
                  <ThemeModeToggle
                    mode={themeMode}
                    onChange={setThemeMode}
                    layoutId="de-drawer-theme-pill"
                    fullWidth
                  />
                </div>
                <nav
                  aria-label="Menú móvil"
                  className="flex flex-col divide-y divide-[var(--de-border)] px-4 py-1"
                  style={FONT_MONO}
                >
                  {NAV_LINKS.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--de-ink)] hover:text-[#D94E1F]"
                    >
                      <span>
                        <span className="mr-2 text-[#D94E1F]">{item.index}</span>
                        {item.label}
                      </span>
                      <ArrowDown className="h-3.5 w-3.5 -rotate-90 text-[var(--de-muted)]" aria-hidden="true" />
                    </a>
                  ))}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

      <main>
        {/* 1. ANALOG RECORD-SLEEVE SPLIT HERO */}
        <section
          id="inicio"
          className="border-b border-[var(--de-border)] bg-[var(--de-bg)] transition-colors duration-300"
        >
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left editorial sleeve copy */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: DE_EASE }}
                className="min-w-0 lg:col-span-7"
              >
                <div
                  className="mb-6 inline-flex flex-wrap items-center gap-2.5 border border-[var(--de-border)] bg-[var(--de-surface)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--de-ink)] transition-colors duration-300"
                  style={FONT_MONO}
                >
                  <span className="h-2 w-2 shrink-0 bg-[#D94E1F]" aria-hidden="true" />
                  <span>Archivo analógico · Barranco</span>
                  <span className="text-[var(--de-border)]">|</span>
                  <span className="text-[var(--de-muted)]">Prensados de 180g</span>
                </div>

                <h1
                  className="text-[2.15rem] font-black leading-[1.05] tracking-[-0.015em] text-[var(--de-ink)] sm:text-5xl lg:text-[3.45rem]"
                  style={FONT_DISPLAY}
                >
                  Prensados de culto que no desaparecen en el algoritmo.
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--de-muted)] sm:text-lg">
                  Reediciones numeradas en 180 gramos de rock peruano,
                  psicodelia de los setenta y post-punk limeño de los ochenta.
                  Transferencia directa desde cinta maestra y venta en batea
                  desde Jr. Domeyer 248.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href="#cabina"
                    className="inline-flex items-center justify-center gap-2.5 border border-[var(--de-rule)] bg-[var(--de-selected-bg)] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--de-selected-ink)] transition-colors hover:border-[var(--de-rule)] hover:bg-[#D94E1F] hover:text-[#111111] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F]"
                    style={FONT_MONO}
                  >
                    <Headphones className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Ir a cabina 33⅓</span>
                  </a>
                  <a
                    href="#batea"
                    className="inline-flex items-center justify-center gap-2.5 border border-[var(--de-rule)] bg-[var(--de-surface)] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--de-ink)] transition-colors hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F]"
                    style={FONT_MONO}
                  >
                    <span>Explorar batea</span>
                    <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>

                {/* Compact live turntable readout strip + audio-reactive waveform */}
                <div className="mt-10 border border-[var(--de-rule)] bg-[var(--de-surface)] transition-colors duration-300">
                  <div
                    className="flex items-center justify-between gap-2 border-b border-[var(--de-border)] bg-[var(--de-band)] px-3.5 py-2 text-[10px] uppercase tracking-[0.14em] text-[var(--de-band-ink)]"
                    style={FONT_MONO}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 transition-colors ${
                          isPlaying ? 'bg-[#D94E1F]' : 'bg-[var(--de-band-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>Lectura en cabina</span>
                    </span>
                    <span className="tabular-nums text-[#D94E1F]">
                      {activeTrack.catalogCode} · 33⅓ RPM
                    </span>
                  </div>

                  {/* Mini Chiara Luzzana-inspired live groove oscilloscope */}
                  <div className="border-b border-[var(--de-border)] bg-[var(--de-bg)] px-2 py-1 transition-colors duration-300">
                    <AnalogSoundwaveCanvas
                      analyserRef={analyserRef}
                      isPlaying={isPlaying}
                      isMuted={isMuted}
                      volume={volume}
                      bpm={activeTrack.bpm}
                      synthStyle={activeTrack.synthStyle}
                      trackKey={activeTrack.id}
                      mode={themeMode}
                      variant="hero"
                    />
                  </div>

                  <div className="grid grid-cols-1 divide-y divide-[var(--de-border)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    <div className="min-w-0 p-3.5">
                      <span
                        className="block text-[10px] uppercase tracking-[0.12em] text-[var(--de-muted)]"
                        style={FONT_MONO}
                      >
                        Pista cargada
                      </span>
                      <span
                        className="mt-1 block truncate text-sm font-bold text-[var(--de-ink)]"
                        style={FONT_HEADING}
                      >
                        {activeTrack.title}
                      </span>
                    </div>
                    <div className="min-w-0 p-3.5">
                      <span
                        className="block text-[10px] uppercase tracking-[0.12em] text-[var(--de-muted)]"
                        style={FONT_MONO}
                      >
                        Catálogo / Audio
                      </span>
                      <span
                        className="mt-1 block truncate text-xs font-semibold tabular-nums text-[var(--de-ink)]"
                        style={FONT_MONO}
                      >
                        08 LPs · {formatTime(elapsedSec)} / {formatTime(activeTrack.durationSec)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 p-3.5">
                      <div className="min-w-0">
                        <span
                          className="block text-[10px] uppercase tracking-[0.12em] text-[var(--de-muted)]"
                          style={FONT_MONO}
                        >
                          Estado
                        </span>
                        <span
                          className="mt-1 block text-xs font-semibold text-[var(--de-ink)]"
                          style={FONT_MONO}
                        >
                          {isPlaying ? 'Girando' : 'En espera'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        aria-label={isPlaying ? 'Pausar lectura' : 'Iniciar lectura de muestra'}
                        className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[var(--de-rule)] bg-[#D94E1F] text-[#111111] transition-colors hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)]"
                      >
                        {isPlaying ? (
                          <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Right 12" LP sleeve photograph (ZERO overlays on photo!) */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.62, delay: 0.08, ease: DE_EASE }}
                className="min-w-0 lg:col-span-5"
              >
                <figure className="border border-[var(--de-rule)] bg-[var(--de-surface)] p-3 transition-colors duration-300">
                  <div className="aspect-square w-full overflow-hidden border border-[var(--de-border)] bg-[var(--de-bg)]">
                    <img
                      src={HERO_IMAGE}
                      alt="Tornamesa analógica reproduciendo un vinilo frente a bateas de madera en Discos Eternos, Barranco"
                      className="block h-full w-full object-cover object-center"
                    />
                  </div>
                  <figcaption
                    className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--de-border)] pt-2.5 text-[10px] uppercase tracking-[0.14em]"
                    style={FONT_MONO}
                  >
                    <span className="font-semibold text-[var(--de-ink)]">
                      Cabina de prueba · Jr. Domeyer 248
                    </span>
                    <span className="font-semibold text-[#D94E1F]">
                      LP 12&quot; · 180g
                    </span>
                  </figcaption>
                </figure>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. CABINA DE ESCUCHA 33⅓ RPM (Web Audio API Synthesis) */}
        <section
          id="cabina"
          className="border-b border-[var(--de-border)] bg-[var(--de-surface)] py-16 transition-colors duration-300 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: DE_EASE }}
              className="mb-10 flex flex-col gap-4 border-b border-[var(--de-rule)] pb-6 md:flex-row md:items-end md:justify-between"
            >
              <div className="min-w-0">
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--de-muted)]"
                  style={FONT_MONO}
                >
                  <span className="mr-2 font-bold text-[#D94E1F]">01 /</span>
                  Cabina de escucha 33⅓ RPM
                </p>
                <h2
                  className="mt-2 text-2xl font-black leading-[1.1] tracking-[-0.015em] text-[var(--de-ink)] sm:text-4xl"
                  style={FONT_DISPLAY}
                >
                  Tornamesa interactiva de prueba
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <ThemeModeToggle
                  mode={themeMode}
                  onChange={setThemeMode}
                  layoutId="de-booth-theme-pill"
                />
                <div
                  className="inline-flex w-fit items-center gap-2 border border-[var(--de-rule)] bg-[var(--de-bg)] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--de-ink)] transition-colors duration-300"
                  style={FONT_MONO}
                >
                  <span
                    className={`h-2 w-2 shrink-0 ${
                      isPlaying ? 'bg-[#D94E1F]' : 'bg-[var(--de-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {isPlaying
                      ? audioMode === 'silent'
                        ? 'Modo visual silencioso · 33⅓ RPM'
                        : 'Síntesis Web Audio activa · 33⅓ RPM'
                      : 'Listo en bandeja · Pulsa reproducir'}
                  </span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.52, ease: DE_EASE }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              {/* Left: Turntable Plinth + Flat Concentric Vinyl Disc + Tonearm + Live Oscilloscope */}
              <div className="flex min-w-0 flex-col border border-[var(--de-rule)] bg-[var(--de-bg)] transition-colors duration-300 lg:col-span-7">
                <div
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--de-rule)] bg-[var(--de-band)] px-4 py-2.5 text-[10px] uppercase tracking-[0.14em] text-[var(--de-band-ink)]"
                  style={FONT_MONO}
                >
                  <span>DE-DECK MKII · TRACCIÓN DIRECTA</span>
                  <span className="tabular-nums text-[#D94E1F]">
                    {activeTrack.matrix} · {activeTrack.bpm} BPM
                  </span>
                </div>

                {/* Turntable platter surface */}
                <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[var(--de-bg)] px-4 py-10 transition-colors duration-300 sm:px-8 sm:py-12">
                  {/* Flat corner chassis screws */}
                  <span
                    aria-hidden="true"
                    className="absolute left-3 top-3 h-2 w-2 border border-[var(--de-rule)] bg-[var(--de-surface)]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-3 h-2 w-2 border border-[var(--de-rule)] bg-[var(--de-surface)]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 left-3 h-2 w-2 border border-[var(--de-rule)] bg-[var(--de-surface)]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 right-3 h-2 w-2 border border-[var(--de-rule)] bg-[var(--de-surface)]"
                  />

                  {/* Speed indicator */}
                  <div
                    className="absolute bottom-4 left-4 hidden items-center gap-2 border border-[var(--de-rule)] bg-[var(--de-surface)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--de-ink)] sm:flex"
                    style={FONT_MONO}
                  >
                    <span
                      className={`h-1.5 w-1.5 ${
                        isPlaying ? 'bg-[#D94E1F]' : 'bg-[var(--de-border)]'
                      }`}
                    />
                    <span>33⅓</span>
                    <span className="text-[var(--de-border)]">/</span>
                    <span className="text-[var(--de-muted)]">45</span>
                  </div>

                  {/* Flat concentric spinning vinyl disc & articulated tonearm */}
                  <div className="relative mx-auto flex w-full max-w-[360px] items-center justify-center">
                    <div className="relative h-[224px] w-[224px] shrink-0 sm:h-[280px] sm:w-[280px]">
                      {/* Platter ring */}
                      <div
                        aria-hidden="true"
                        className="absolute -inset-2.5 rounded-full border-2 border-[var(--de-rule)] bg-[var(--de-platter-ring)] transition-colors duration-300"
                      />

                      {/* Vinyl Disc */}
                      <div
                        className={`relative h-full w-full rounded-full border-2 ${
                          isPlaying ? 'animate-vinyl' : 'animate-vinyl-paused'
                        }`}
                        style={{
                          backgroundColor: 'var(--de-disc)',
                          borderColor: 'var(--de-disc-border)',
                        }}
                      >
                        <div
                          aria-hidden="true"
                          className="absolute inset-[4%] rounded-full border"
                          style={{ borderColor: 'var(--de-disc-groove)' }}
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-[8%] rounded-full border"
                          style={{ borderColor: 'var(--de-disc-groove)' }}
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-[12%] rounded-full border"
                          style={{ borderColor: 'var(--de-disc-rim)' }}
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-[16%] rounded-full border"
                          style={{ borderColor: 'var(--de-disc-groove)' }}
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-[20%] rounded-full border"
                          style={{ borderColor: 'var(--de-disc-groove)' }}
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-[24%] rounded-full border"
                          style={{ borderColor: 'var(--de-disc-rim)' }}
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-[28%] rounded-full border"
                          style={{ borderColor: 'var(--de-disc-groove)' }}
                        />
                        {/* Subtle flat strobe tick on rim so rotation reads clearly */}
                        <span
                          aria-hidden="true"
                          className="absolute left-1/2 top-[5.5%] h-1.5 w-8 -translate-x-1/2 bg-[#D94E1F]"
                        />

                        {/* Center paper label (authentic printed color) */}
                        <div
                          className="absolute left-1/2 top-1/2 flex h-[40%] w-[40%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-[#111111] p-2 text-center"
                          style={{
                            backgroundColor: activeTrack.labelColor,
                            color: activeTrack.labelAccent,
                          }}
                        >
                          <span
                            className="text-[8px] font-bold uppercase tracking-[0.16em] sm:text-[9px]"
                            style={FONT_MONO}
                          >
                            {activeTrack.catalogCode}
                          </span>
                          <span
                            className="mt-0.5 line-clamp-2 text-[9px] font-bold uppercase leading-tight sm:text-[10px]"
                            style={FONT_HEADING}
                          >
                            {activeTrack.title}
                          </span>
                          <span
                            className="mt-1 text-[7px] uppercase tracking-[0.14em]"
                            style={FONT_MONO}
                          >
                            LADO A · 33⅓
                          </span>
                        </div>
                      </div>

                      {/* Spindle cap */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--de-rule)] bg-[var(--de-surface)]"
                      />
                    </div>

                    {/* Articulated Tonearm */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-1 -top-2 h-[186px] w-[62px] origin-[31px_22px] transition-transform duration-700 ease-out sm:-right-3 sm:h-[224px]"
                      style={{
                        transform: isPlaying ? 'rotate(24deg)' : 'rotate(2deg)',
                      }}
                    >
                      <div className="absolute left-1/2 top-0 h-11 w-11 -translate-x-1/2 rounded-full border-2 border-[var(--de-rule)] bg-[var(--de-surface)]">
                        <div className="absolute inset-2 rounded-full border border-[var(--de-rule)] bg-[var(--de-platter-ring)]" />
                        <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D94E1F]" />
                      </div>
                      <div className="absolute -top-2 left-1/2 h-4 w-6 -translate-x-1/2 border border-[var(--de-rule)] bg-[var(--de-muted)]" />
                      <div className="absolute left-1/2 top-9 h-[118px] w-2 -translate-x-1/2 border-x border-[var(--de-rule)] bg-[var(--de-platter-ring)] sm:h-[146px]" />
                      <div
                        className="absolute left-1/2 top-[148px] h-7 w-4 -translate-x-1/2 border border-[var(--de-rule)] bg-[var(--de-band)] sm:top-[178px]"
                        style={{ transform: 'translateX(-50%) rotate(16deg)' }}
                      >
                        <div className="absolute -bottom-1 left-1/2 h-2 w-1.5 -translate-x-1/2 bg-[#D94E1F]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chiara Luzzana-inspired audio-reactive analog oscilloscope strip */}
                <div className="border-t border-[var(--de-rule)] bg-[var(--de-surface)] px-4 pb-3 pt-2.5 transition-colors duration-300 sm:px-5">
                  <div
                    className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.14em]"
                    style={FONT_MONO}
                  >
                    <span className="flex items-center gap-2 text-[var(--de-muted)]">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 ${
                          isPlaying ? 'bg-[#D94E1F]' : 'bg-[var(--de-border)]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>Osciloscopio de surco · Señal analógica en vivo</span>
                    </span>
                    <span className="tabular-nums text-[var(--de-ink)]">
                      {isPlaying
                        ? isMuted
                          ? 'MUTE · AGUJA EN SURCO'
                          : audioMode === 'silent'
                            ? 'MODO VISUAL · SIN AUDIO'
                            : 'EN VIVO · 44.1 KHZ'
                        : 'REPOSO · SURCO DE ENTRADA'}
                    </span>
                  </div>
                  <div className="border border-[var(--de-border)] bg-[var(--de-bg)] px-2 py-1 transition-colors duration-300">
                    <AnalogSoundwaveCanvas
                      analyserRef={analyserRef}
                      isPlaying={isPlaying}
                      isMuted={isMuted}
                      volume={volume}
                      bpm={activeTrack.bpm}
                      synthStyle={activeTrack.synthStyle}
                      trackKey={activeTrack.id}
                      mode={themeMode}
                      variant="booth"
                    />
                  </div>
                </div>

                {/* Transport controls & scrub bar */}
                <div className="border-t border-[var(--de-border)] bg-[var(--de-surface)] p-4 transition-colors duration-300 sm:p-5">
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="bg-[var(--de-band)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#D94E1F]"
                          style={FONT_MONO}
                        >
                          {activeTrack.catalogCode}
                        </span>
                        <span
                          className="text-[10px] uppercase tracking-[0.14em] text-[var(--de-muted)]"
                          style={FONT_MONO}
                        >
                          {activeTrack.subtitle} · {activeTrack.keyLabel}
                        </span>
                      </div>
                      <h3
                        className="mt-2 text-lg font-bold text-[var(--de-ink)] sm:text-xl"
                        style={FONT_HEADING}
                      >
                        {activeTrack.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--de-muted)]">
                        {activeTrack.artist} ({activeTrack.year}) —{' '}
                        {activeTrack.description}
                      </p>
                    </div>

                    {activeCatalogRecord && (
                      <button
                        type="button"
                        onClick={() => handleAddToCart(activeCatalogRecord.id)}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[var(--de-rule)] bg-[var(--de-bg)] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--de-ink)] transition-colors hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)]"
                        style={FONT_MONO}
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        <span>LP {formatSoles(activeCatalogRecord.price)}</span>
                      </button>
                    )}
                  </div>

                  {/* Scrub bar */}
                  <div className="mb-4">
                    <div className="relative flex items-center">
                      <div className="pointer-events-none absolute inset-x-0 h-1.5 bg-[var(--de-border)]">
                        <div
                          className="h-full bg-[#D94E1F]"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={activeTrack.durationSec}
                        step={0.2}
                        value={Math.min(elapsedSec, activeTrack.durationSec)}
                        onChange={handleSeek}
                        aria-label="Posición de reproducción"
                        className="relative z-10 h-5 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-2.5 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-[var(--de-rule)] [&::-moz-range-thumb]:bg-[var(--de-ink)] [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-[var(--de-rule)] [&::-webkit-slider-thumb]:bg-[var(--de-ink)]"
                      />
                    </div>
                    <div
                      className="mt-1 flex items-center justify-between text-[11px] tabular-nums text-[var(--de-muted)]"
                      style={FONT_MONO}
                    >
                      <span>{formatTime(elapsedSec)}</span>
                      <span className="text-[10px] uppercase tracking-[0.12em]">
                        Bucle analógico de muestra
                      </span>
                      <span>{formatTime(activeTrack.durationSec)}</span>
                    </div>
                  </div>

                  {/* Playback controls + volume */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => selectTrack(activeTrackIndex - 1, isPlaying)}
                        aria-label="Pista anterior"
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[var(--de-rule)] bg-[var(--de-bg)] text-[var(--de-ink)] transition-colors hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)]"
                      >
                        <SkipBack className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        aria-label={isPlaying ? 'Pausar tornamesa' : 'Reproducir pista'}
                        className="inline-flex h-10 cursor-pointer items-center gap-2 border border-[var(--de-rule)] bg-[#D94E1F] px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#111111] transition-colors hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)]"
                        style={FONT_MONO}
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                            <span>Pausar</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                            <span>Reproducir</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => selectTrack(activeTrackIndex + 1, isPlaying)}
                        aria-label="Siguiente pista"
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[var(--de-rule)] bg-[var(--de-bg)] text-[var(--de-ink)] transition-colors hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)]"
                      >
                        <SkipForward className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 border border-[var(--de-border)] bg-[var(--de-bg)] px-3 py-2 transition-colors duration-300">
                      <button
                        type="button"
                        onClick={() => setIsMuted((prev) => !prev)}
                        aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                        className="cursor-pointer text-[var(--de-ink)] transition-colors hover:text-[#D94E1F]"
                      >
                        {isMuted || volume === 0 ? (
                          <VolumeX className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.02}
                        value={isMuted ? 0 : volume}
                        onChange={(event) => {
                          const nextVal = Number(event.target.value);
                          setVolume(nextVal);
                          if (nextVal > 0 && isMuted) setIsMuted(false);
                        }}
                        aria-label="Volumen"
                        className="h-1.5 w-20 cursor-pointer accent-[#D94E1F] sm:w-24"
                      />
                      <span
                        className="w-8 text-right text-[10px] font-semibold tabular-nums text-[var(--de-ink)]"
                        style={FONT_MONO}
                      >
                        {Math.round((isMuted ? 0 : volume) * 100)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: 4-Track Cue Sheet & Liner Notes */}
              <div className="flex min-w-0 flex-col border border-[var(--de-rule)] bg-[var(--de-bg)] transition-colors duration-300 lg:col-span-5">
                <div
                  className="flex items-center justify-between border-b border-[var(--de-rule)] bg-[var(--de-band)] px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-[var(--de-band-ink)]"
                  style={FONT_MONO}
                >
                  <span>Hoja de escucha · Lado A</span>
                  <span className="text-[#D94E1F]">04 cortes</span>
                </div>

                <div className="divide-y divide-[var(--de-border)]">
                  {DEMO_TRACKS.map((track, idx) => {
                    const isCurrent = idx === activeTrackIndex;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => {
                          if (isCurrent) {
                            handleTogglePlay();
                          } else {
                            selectTrack(idx, true);
                          }
                        }}
                        className={`group flex w-full cursor-pointer items-start gap-3.5 p-4 text-left transition-colors ${
                          isCurrent
                            ? 'bg-[var(--de-selected-bg)] text-[var(--de-selected-ink)]'
                            : 'bg-[var(--de-surface)] text-[var(--de-ink)] hover:bg-[var(--de-bg)]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border text-[11px] font-bold transition-colors ${
                            isCurrent
                              ? 'border-[#D94E1F] bg-[#D94E1F] text-[#111111]'
                              : 'border-[var(--de-rule)] bg-[var(--de-bg)] text-[var(--de-ink)] group-hover:bg-[var(--de-selected-bg)] group-hover:text-[var(--de-selected-ink)]'
                          }`}
                          style={FONT_MONO}
                        >
                          {isCurrent && isPlaying ? (
                            <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          ) : isCurrent ? (
                            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          ) : (
                            `0${idx + 1}`
                          )}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span
                              className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#D94E1F]"
                              style={FONT_MONO}
                            >
                              {track.catalogCode}
                            </span>
                            <span
                              className={`border px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] ${
                                isCurrent
                                  ? 'border-current/25 text-[var(--de-selected-muted)]'
                                  : 'border-[var(--de-border)] text-[var(--de-muted)]'
                              }`}
                              style={FONT_MONO}
                            >
                              {track.genreTag}
                            </span>
                          </span>
                          <span
                            className="mt-1 block text-sm font-bold sm:text-base"
                            style={FONT_HEADING}
                          >
                            {track.title} — {track.subtitle}
                          </span>
                          <span
                            className={`mt-0.5 block text-xs ${
                              isCurrent ? 'text-[var(--de-selected-muted)]' : 'text-[var(--de-muted)]'
                            }`}
                          >
                            {track.artist} · {track.bpm} BPM · {track.keyLabel}
                          </span>
                        </span>

                        <span
                          className={`shrink-0 text-[11px] tabular-nums ${
                            isCurrent ? 'text-[var(--de-selected-ink)]' : 'text-[var(--de-muted)]'
                          }`}
                          style={FONT_MONO}
                        >
                          {formatTime(track.durationSec)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Liner note technical box */}
                <div className="mt-auto border-t border-[var(--de-rule)] bg-[var(--de-bg)] p-4 transition-colors duration-300">
                  <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--de-muted)]">
                    <SlidersHorizontal
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#D94E1F]"
                      aria-hidden="true"
                    />
                    <p>
                      Cada corte se sintetiza en vivo con{' '}
                      <span
                        className="font-semibold text-[var(--de-ink)]"
                        style={FONT_MONO}
                      >
                        Web Audio API
                      </span>
                      : bajo analógico, acordes, percusión seca y textura sutil
                      de surco. Notas de prensa de{' '}
                      <span className="font-semibold text-[var(--de-ink)]">
                        {activeTrack.catalogCode}
                      </span>{' '}
                      ({activeTrack.matrix}).
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 3. BATEA DE LPs NUMERADOS (Filterable Crate Catalog DE-001 to DE-008) */}
        <section
          id="batea"
          className="border-b border-[var(--de-border)] bg-[var(--de-bg)] py-16 transition-colors duration-300 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: DE_EASE }}
              className="flex flex-col gap-6 border-b border-[var(--de-rule)] pb-6 lg:flex-row lg:items-end lg:justify-between"
            >
              <div className="min-w-0">
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--de-muted)]"
                  style={FONT_MONO}
                >
                  <span className="mr-2 font-bold text-[#D94E1F]">02 /</span>
                  Batea de LPs numerados
                </p>
                <h2
                  className="mt-2 text-2xl font-black leading-[1.1] tracking-[-0.015em] text-[var(--de-ink)] sm:text-4xl"
                  style={FONT_DISPLAY}
                >
                  Ocho prensados peruanos en 180g
                </h2>
              </div>

              <div className="w-full lg:max-w-sm">
                <label
                  htmlFor="crate-search"
                  className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--de-muted)]"
                  style={FONT_MONO}
                >
                  Buscar por banda, disco o código
                </label>
                <div className="relative flex items-center">
                  <Search
                    className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--de-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="crate-search"
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Ej. DE-002, psicodelia, Estación..."
                    className="w-full border border-[var(--de-rule)] bg-[var(--de-surface)] py-2.5 pl-9 pr-9 text-sm text-[var(--de-ink)] placeholder:text-[var(--de-muted)]/75 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-[#D94E1F]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-2.5 cursor-pointer p-1 text-[var(--de-ink)] hover:text-[#D94E1F]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Filter tabs + result count */}
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div
                role="group"
                aria-label="Filtrar vinilos por género"
                className="flex flex-wrap gap-2"
              >
                {GENRE_FILTERS.map((genre) => {
                  const isActive = selectedGenre === genre;
                  return (
                    <button
                      key={genre}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedGenre(genre)}
                      className={`relative cursor-pointer border px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors ${
                        isActive
                          ? 'border-[var(--de-rule)] text-[var(--de-selected-ink)]'
                          : 'border-[var(--de-border)] bg-[var(--de-surface)] text-[var(--de-ink)] hover:border-[var(--de-rule)]'
                      }`}
                      style={FONT_MONO}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="de-genre-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                          className="absolute inset-0 bg-[var(--de-selected-bg)]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{genre}</span>
                    </button>
                  );
                })}
              </div>

              <span
                className="text-[11px] font-semibold uppercase tracking-[0.12em] tabular-nums text-[var(--de-muted)]"
                style={FONT_MONO}
              >
                Mostrando {filteredRecords.length} de {VINYL_CATALOG.length} LPs
              </span>
            </div>

            {/* Record-sleeve index cards */}
            {filteredRecords.length === 0 ? (
              <div className="mt-10 border border-dashed border-[var(--de-muted)] bg-[var(--de-surface)] px-6 py-14 text-center transition-colors duration-300">
                <p className="text-lg font-bold text-[var(--de-ink)]" style={FONT_HEADING}>
                  No encontramos coincidencias en la batea
                </p>
                <p className="mt-2 text-sm text-[var(--de-muted)]">
                  Prueba otro término o limpia el filtro para revisar los 8 LPs
                  del catálogo.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedGenre('Todos');
                  }}
                  className="mt-5 cursor-pointer border border-[var(--de-rule)] bg-[var(--de-selected-bg)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--de-selected-ink)] transition-colors hover:bg-[#D94E1F] hover:text-[#111111]"
                  style={FONT_MONO}
                >
                  Restablecer batea
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {filteredRecords.map((lp, idx) => {
                  const isAddedFeedback = recentlyAddedId === lp.id;
                  const qtyInCart =
                    cart.find((item) => item.recordId === lp.id)?.qty ?? 0;

                  return (
                    <motion.article
                      key={lp.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.44,
                        delay: Math.min(idx % 4, 3) * 0.05,
                        ease: DE_EASE,
                      }}
                      className="flex min-w-0 flex-col border border-[var(--de-border)] bg-[var(--de-surface)] transition-colors duration-200 hover:border-[var(--de-rule)]"
                    >
                      {/* Index strip */}
                      <div
                        className="flex items-center justify-between border-b border-[var(--de-border)] bg-[var(--de-band)] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em]"
                        style={FONT_MONO}
                      >
                        <span className="text-[#D94E1F]">{lp.catalogCode}</span>
                        <span className="tabular-nums text-[var(--de-band-ink)]">
                          {lp.weight} · {lp.year}
                        </span>
                      </div>

                      {/* Clean sleeve art frame (zero floating badges over artwork) */}
                      <div className="border-b border-[var(--de-border)] bg-[var(--de-bg)] p-3 transition-colors duration-300">
                        <div className="aspect-square w-full overflow-hidden border border-[var(--de-border)]">
                          <SleeveArtwork catalogCode={lp.catalogCode} />
                        </div>
                        <div
                          className="mt-2 flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.1em] text-[var(--de-muted)]"
                          style={FONT_MONO}
                        >
                          <span className="truncate font-semibold text-[var(--de-ink)]">
                            {lp.editionBadge}
                          </span>
                          <span className="shrink-0">{lp.reissueNote}</span>
                        </div>
                      </div>

                      {/* Metadata */}
                      <div className="flex flex-1 flex-col p-4">
                        <p
                          className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--de-muted)]"
                          style={FONT_MONO}
                        >
                          {lp.artist}
                        </p>
                        <h3
                          className="mt-1 text-base font-bold leading-snug text-[var(--de-ink)]"
                          style={FONT_HEADING}
                        >
                          {lp.title}
                        </h3>
                        <p className="mt-2 flex-1 text-xs leading-relaxed text-[var(--de-muted)]">
                          {lp.linerNote}
                        </p>

                        <div className="mt-4 flex items-center justify-between border-t border-[var(--de-border)] pt-3">
                          <div>
                            <span
                              className="block text-[10px] uppercase tracking-[0.1em] text-[var(--de-muted)]"
                              style={FONT_MONO}
                            >
                              {lp.formatLabel}
                            </span>
                            <span
                              className="text-lg font-bold tabular-nums text-[var(--de-ink)]"
                              style={FONT_MONO}
                            >
                              {formatSoles(lp.price)}
                            </span>
                          </div>
                          <span
                            className="border border-[var(--de-border)] bg-[var(--de-bg)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] tabular-nums text-[var(--de-muted)]"
                            style={FONT_MONO}
                          >
                            Stock {lp.stock}
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handlePreviewFromCrate(lp.trackIndex)}
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-[var(--de-rule)] bg-[var(--de-surface)] px-2.5 py-2.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--de-ink)] transition-colors hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)]"
                            style={FONT_MONO}
                          >
                            <Play className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                            <span>Escuchar</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(lp.id)}
                            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 border border-[var(--de-rule)] px-2.5 py-2.5 text-[10px] font-bold uppercase tracking-[0.1em] transition-colors ${
                              isAddedFeedback
                                ? 'bg-[var(--de-selected-bg)] text-[var(--de-selected-ink)]'
                                : 'bg-[#D94E1F] text-[#111111] hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)]'
                            }`}
                            style={FONT_MONO}
                          >
                            {isAddedFeedback ? (
                              <>
                                <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>Agregado</span>
                              </>
                            ) : (
                              <>
                                <Plus className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>
                                  {qtyInCart > 0 ? `Sumar (${qtyInCart})` : 'Agregar LP'}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 4. PROCESO DE PRENSADO EN 180 GRAMOS */}
        <section
          id="prensado"
          className="border-b border-[var(--de-border)] bg-[var(--de-surface)] py-16 transition-colors duration-300 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: DE_EASE }}
              className="mb-10 max-w-2xl"
            >
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--de-muted)]"
                style={FONT_MONO}
              >
                <span className="mr-2 font-bold text-[#D94E1F]">03 /</span>
                Proceso de prensado en 180 gramos
              </p>
              <h2
                className="mt-2 text-2xl font-black leading-[1.1] tracking-[-0.015em] text-[var(--de-ink)] sm:text-4xl"
                style={FONT_DISPLAY}
              >
                Del carrete de cuarto de pulgada a la batea
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--de-muted)] sm:text-base">
                Cada título de Discos Eternos se edita como documento físico de
                larga vida: respetamos la dinámica de la cinta original,
                auditamos cada prueba de prensa y numeramos las carpetas a mano
                antes de salir al mostrador.
              </p>
            </motion.div>

            {/* 4 liner-note technical stages */}
            <div className="grid grid-cols-1 divide-y divide-[var(--de-rule)] border border-[var(--de-rule)] bg-[var(--de-bg)] transition-colors duration-300 md:grid-cols-2 md:divide-y-0 lg:grid-cols-4">
              {PRESSING_STAGES.map((stage, idx) => (
                <motion.article
                  key={stage.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: idx * 0.06, ease: DE_EASE }}
                  className={`flex min-w-0 flex-col p-6 ${
                    idx % 2 === 1 ? 'md:border-l md:border-[var(--de-rule)]' : ''
                  } ${
                    idx >= 2 ? 'md:border-t md:border-[var(--de-rule)] lg:border-t-0' : ''
                  } ${
                    idx === 2 ? 'lg:border-l lg:border-[var(--de-rule)]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-[var(--de-border)] pb-3">
                    <span
                      className="text-2xl font-bold tabular-nums text-[#D94E1F]"
                      style={FONT_MONO}
                    >
                      {stage.step}
                    </span>
                    <span
                      className="border border-[var(--de-rule)] bg-[var(--de-surface)] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--de-ink)]"
                      style={FONT_MONO}
                    >
                      Etapa {stage.step}
                    </span>
                  </div>

                  <h3
                    className="mt-4 text-lg font-bold text-[var(--de-ink)]"
                    style={FONT_HEADING}
                  >
                    {stage.title}
                  </h3>
                  <p
                    className="mt-0.5 text-[11px] uppercase tracking-[0.1em] text-[var(--de-muted)]"
                    style={FONT_MONO}
                  >
                    {stage.subtitle}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--de-muted)]">
                    {stage.description}
                  </p>

                  <dl className="mt-5 space-y-2 border-t border-[var(--de-border)] pt-4 text-xs">
                    {stage.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-2"
                      >
                        <dt
                          className="text-[10px] uppercase tracking-[0.1em] text-[var(--de-muted)]"
                          style={FONT_MONO}
                        >
                          {spec.label}
                        </dt>
                        <dd className="font-semibold text-[var(--de-ink)] sm:text-right">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </motion.article>
              ))}
            </div>

            {/* Technical spec benchmark strip */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.48, ease: DE_EASE }}
              className="mt-8 grid grid-cols-1 divide-y divide-[var(--de-border)] border border-[var(--de-border)] bg-[var(--de-bg)] transition-colors duration-300 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4"
            >
              {PRESSING_BENCHMARKS.map((item, idx) => (
                <div
                  key={item.label}
                  className={`p-5 ${
                    idx % 2 === 1 ? 'sm:border-l sm:border-[var(--de-border)]' : ''
                  } ${
                    idx >= 2 ? 'sm:border-t sm:border-[var(--de-border)] lg:border-t-0' : ''
                  } ${idx === 2 ? 'lg:border-l lg:border-[var(--de-border)]' : ''}`}
                >
                  <span
                    className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D94E1F]"
                    style={FONT_MONO}
                  >
                    {item.label}
                  </span>
                  <p
                    className="mt-1.5 text-base font-bold text-[var(--de-ink)]"
                    style={FONT_HEADING}
                  >
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--de-muted)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* 5. COMPRAVENTA DE COLECCIONES, SESIONES DE SÁBADO & FAQ */}
        <section
          id="colecciones"
          className="border-b border-[var(--de-border)] bg-[var(--de-bg)] py-16 transition-colors duration-300 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: DE_EASE }}
              className="mb-10 max-w-2xl"
            >
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--de-muted)]"
                style={FONT_MONO}
              >
                <span className="mr-2 font-bold text-[#D94E1F]">04 /</span>
                Colecciones, sesiones & consultas
              </p>
              <h2
                className="mt-2 text-2xl font-black leading-[1.1] tracking-[-0.015em] text-[var(--de-ink)] sm:text-4xl"
                style={FONT_DISPLAY}
              >
                Compraventa de vinilos y cabina abierta
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Interactive quick appraisal checklist */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, ease: DE_EASE }}
                className="flex min-w-0 flex-col border border-[var(--de-rule)] bg-[var(--de-surface)] transition-colors duration-300 lg:col-span-7"
              >
                <div
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--de-rule)] bg-[var(--de-band)] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--de-band-ink)]"
                  style={FONT_MONO}
                >
                  <span>Tasación rápida de colecciones peruanas</span>
                  <span className="text-[#D94E1F]">Estimado referencial</span>
                </div>

                <div className="space-y-6 p-5 sm:p-6">
                  <p className="text-sm leading-relaxed text-[var(--de-muted)]">
                    Compramos discos usados de rock peruano, psicodelia, salsa
                    dura, cumbia clásica y post-punk. Selecciona el estado de tu
                    lote para ver un rango inicial por LP antes de traerlo a
                    Barranco.
                  </p>

                  {/* Sleeve condition */}
                  <fieldset>
                    <legend
                      className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--de-ink)]"
                      style={FONT_MONO}
                    >
                      1. Estado de la funda
                    </legend>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {SLEEVE_OPTIONS.map((opt) => {
                        const active = sleeveCond === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setSleeveCond(opt.id)}
                            className={`cursor-pointer border p-2.5 text-left transition-colors ${
                              active
                                ? 'border-[var(--de-rule)] bg-[var(--de-selected-bg)] text-[var(--de-selected-ink)]'
                                : 'border-[var(--de-border)] bg-[var(--de-bg)] text-[var(--de-ink)] hover:border-[var(--de-rule)]'
                            }`}
                          >
                            <span
                              className="block text-[11px] font-bold"
                              style={FONT_MONO}
                            >
                              {opt.label}
                            </span>
                            <span
                              className={`mt-0.5 block text-[11px] ${
                                active ? 'text-[var(--de-selected-muted)]' : 'text-[var(--de-muted)]'
                              }`}
                            >
                              {opt.short}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Disc condition */}
                  <fieldset>
                    <legend
                      className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--de-ink)]"
                      style={FONT_MONO}
                    >
                      2. Estado del disco
                    </legend>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {DISC_OPTIONS.map((opt) => {
                        const active = discCond === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setDiscCond(opt.id)}
                            className={`cursor-pointer border p-2.5 text-left transition-colors ${
                              active
                                ? 'border-[var(--de-rule)] bg-[var(--de-selected-bg)] text-[var(--de-selected-ink)]'
                                : 'border-[var(--de-border)] bg-[var(--de-bg)] text-[var(--de-ink)] hover:border-[var(--de-rule)]'
                            }`}
                          >
                            <span
                              className="block text-[11px] font-bold"
                              style={FONT_MONO}
                            >
                              {opt.label}
                            </span>
                            <span
                              className={`mt-0.5 block text-[11px] ${
                                active ? 'text-[var(--de-selected-muted)]' : 'text-[var(--de-muted)]'
                              }`}
                            >
                              {opt.short}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Genre & Lot size */}
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <fieldset>
                      <legend
                        className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--de-ink)]"
                        style={FONT_MONO}
                      >
                        3. Género principal
                      </legend>
                      <div className="grid grid-cols-1 gap-2">
                        {APPRAISAL_GENRES.map((genre) => {
                          const active = appraisalGenre === genre.id;
                          return (
                            <button
                              key={genre.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setAppraisalGenre(genre.id)}
                              className={`flex cursor-pointer items-center justify-between border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                                active
                                  ? 'border-[var(--de-rule)] bg-[#D94E1F] text-[#111111]'
                                  : 'border-[var(--de-border)] bg-[var(--de-bg)] text-[var(--de-ink)] hover:border-[var(--de-rule)]'
                              }`}
                            >
                              <span>{genre.label}</span>
                              <span
                                className="text-[10px] tabular-nums"
                                style={FONT_MONO}
                              >
                                {active ? 'Activo' : 'Elegir'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <fieldset>
                      <legend
                        className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--de-ink)]"
                        style={FONT_MONO}
                      >
                        4. Tamaño del lote
                      </legend>
                      <div className="grid grid-cols-1 gap-2">
                        {LOT_SIZE_OPTIONS.map((size) => {
                          const active = lotSize === size.id;
                          return (
                            <button
                              key={size.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setLotSize(size.id)}
                              className={`flex cursor-pointer items-center justify-between border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                                active
                                  ? 'border-[var(--de-rule)] bg-[var(--de-selected-bg)] text-[var(--de-selected-ink)]'
                                  : 'border-[var(--de-border)] bg-[var(--de-bg)] text-[var(--de-ink)] hover:border-[var(--de-rule)]'
                              }`}
                            >
                              <span>{size.label}</span>
                              {active && (
                                <Check className="h-3.5 w-3.5 text-[#D94E1F]" aria-hidden="true" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  </div>
                </div>

                {/* Live Appraisal Result Strip */}
                <div className="mt-auto border-t border-[var(--de-rule)] bg-[var(--de-band)] p-5 text-[var(--de-band-ink)]">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <span
                        className="block text-[10px] uppercase tracking-[0.14em] text-[#D94E1F]"
                        style={FONT_MONO}
                      >
                        Grado estimado: {appraisal.gradeCode}
                      </span>
                      <p
                        className="mt-1 text-2xl font-bold tabular-nums text-[var(--de-band-strong)]"
                        style={FONT_MONO}
                      >
                        {formatSoles(appraisal.minVal)} –{' '}
                        {formatSoles(appraisal.maxVal)}{' '}
                        <span className="text-xs font-normal text-[var(--de-band-muted)]">
                          / LP
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-[var(--de-band-muted)]">
                        Prioridad: {appraisal.priority}
                      </p>
                    </div>
                    <a
                      href="#mostrador"
                      className="inline-flex shrink-0 items-center justify-center border border-[#D94E1F] bg-[#D94E1F] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#111111] transition-colors hover:border-[#F7F4EE] hover:bg-[#F7F4EE]"
                      style={FONT_MONO}
                    >
                      Coordinar revisión
                    </a>
                  </div>
                  <p className="mt-3 border-t border-white/15 pt-3 text-[11px] text-[var(--de-band-muted)]">
                    {appraisal.visitNote} El precio final se confirma revisando
                    sello, edición y sonido real en cabina.
                  </p>
                </div>
              </motion.div>

              {/* Saturday listening sessions schedule */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: 0.08, ease: DE_EASE }}
                className="flex min-w-0 flex-col border border-[var(--de-border)] bg-[var(--de-surface)] transition-colors duration-300 lg:col-span-5"
              >
                <div
                  className="flex items-center justify-between border-b border-[var(--de-rule)] bg-[var(--de-band)] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--de-band-ink)]"
                  style={FONT_MONO}
                >
                  <span className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-[#D94E1F]" aria-hidden="true" />
                    <span>Sesiones de sábado</span>
                  </span>
                  <span className="text-[#D94E1F]">Ingreso libre</span>
                </div>

                <div className="divide-y divide-[var(--de-border)]">
                  {LISTENING_SESSIONS.map((session) => {
                    const isBooked = rsvpedSessions.includes(session.id);
                    const seatsDisplay = isBooked
                      ? Math.max(0, session.seatsLeft - 1)
                      : session.seatsLeft;
                    return (
                      <div key={session.id} className="p-4 sm:p-5">
                        <div
                          className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.12em]"
                          style={FONT_MONO}
                        >
                          <span className="text-[#D94E1F]">
                            {session.dateLabel} · {session.timeRange}
                          </span>
                          <span className="tabular-nums text-[var(--de-muted)]">
                            {seatsDisplay} bancas
                          </span>
                        </div>
                        <h3
                          className="mt-1.5 text-base font-bold leading-snug text-[var(--de-ink)]"
                          style={FONT_HEADING}
                        >
                          {session.title}
                        </h3>
                        <p className="mt-1 text-xs text-[var(--de-muted)]">
                          {session.formatNote}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span
                            className="text-[11px] text-[var(--de-muted)]"
                            style={FONT_MONO}
                          >
                            {session.host}
                          </span>
                          <button
                            type="button"
                            aria-pressed={isBooked}
                            onClick={() => toggleSessionRsvp(session.id)}
                            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] transition-colors ${
                              isBooked
                                ? 'border-[var(--de-rule)] bg-[var(--de-selected-bg)] text-[var(--de-selected-ink)]'
                                : 'border-[var(--de-rule)] bg-[var(--de-bg)] text-[var(--de-ink)] hover:bg-[#D94E1F] hover:text-[#111111]'
                            }`}
                            style={FONT_MONO}
                          >
                            {isBooked ? (
                              <>
                                <Check className="h-3 w-3 text-[#D94E1F]" aria-hidden="true" />
                                <span>Separado</span>
                              </>
                            ) : (
                              <span>Anotarme</span>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </div>

            {/* Expandable FAQ Accordion */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: DE_EASE }}
              className="mt-14 border border-[var(--de-border)] bg-[var(--de-surface)] p-6 transition-colors duration-300 sm:p-8"
            >
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--de-rule)] pb-4">
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D94E1F]"
                    style={FONT_MONO}
                  >
                    Consultas frecuentes
                  </p>
                  <h3
                    className="mt-1 text-xl font-bold text-[var(--de-ink)] sm:text-2xl"
                    style={FONT_HEADING}
                  >
                    Preguntas sobre reservas, envíos y compras
                  </h3>
                </div>
                <span
                  className="text-[11px] uppercase tracking-[0.12em] text-[var(--de-muted)]"
                  style={FONT_MONO}
                >
                  {FAQ_ITEMS.length} respuestas directas
                </span>
              </div>

              <div className="divide-y divide-[var(--de-border)]">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqId === item.id;
                  return (
                    <div key={item.id} className="py-1">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors hover:text-[#D94E1F]"
                      >
                        <span className="flex items-baseline gap-3">
                          <span
                            className="shrink-0 text-xs font-bold tabular-nums text-[#D94E1F]"
                            style={FONT_MONO}
                          >
                            0{idx + 1}
                          </span>
                          <span
                            className="text-sm font-bold text-[var(--de-ink)] sm:text-base"
                            style={FONT_HEADING}
                          >
                            {item.question}
                          </span>
                        </span>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-[var(--de-rule)] bg-[var(--de-bg)] text-[var(--de-ink)]">
                          {isOpen ? (
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: DE_EASE }}
                            className="overflow-hidden"
                          >
                            <div className="pb-5 pl-7 pr-4 text-sm leading-relaxed text-[var(--de-muted)]">
                              {item.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </section>

        {/* 6. MOSTRADOR EN JR. DOMEYER 248, BARRANCO */}
        <section
          id="mostrador"
          className="border-b border-[var(--de-rule)] bg-[var(--de-surface)] py-16 transition-colors duration-300 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: DE_EASE }}
              className="mb-10 flex flex-col gap-4 border-b border-[var(--de-rule)] pb-6 md:flex-row md:items-end md:justify-between"
            >
              <div>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--de-muted)]"
                  style={FONT_MONO}
                >
                  <span className="mr-2 font-bold text-[#D94E1F]">05 /</span>
                  Mostrador en Barranco
                </p>
                <h2
                  className="mt-2 text-2xl font-black leading-[1.1] tracking-[-0.015em] text-[var(--de-ink)] sm:text-4xl"
                  style={FONT_DISPLAY}
                >
                  Jr. Domeyer 248, interior 4
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex w-fit cursor-pointer items-center gap-2 border border-[var(--de-rule)] bg-[#D94E1F] px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#111111] transition-colors hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)]"
                style={FONT_MONO}
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Abrir reserva ({cartCount})</span>
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: DE_EASE }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              {/* Info cards */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:col-span-8">
                <div className="flex flex-col border border-[var(--de-border)] bg-[var(--de-bg)] p-5 transition-colors duration-300">
                  <div className="flex items-center gap-2 text-[var(--de-ink)]">
                    <Clock className="h-4 w-4 text-[#D94E1F]" aria-hidden="true" />
                    <h3
                      className="text-sm font-bold uppercase tracking-[0.06em]"
                      style={FONT_HEADING}
                    >
                      Horarios de tienda
                    </h3>
                  </div>
                  <dl className="mt-4 space-y-2.5 text-xs">
                    <div className="flex justify-between gap-2 border-b border-[var(--de-border)] pb-2">
                      <dt className="text-[var(--de-muted)]">Mié – Vie</dt>
                      <dd className="font-semibold tabular-nums text-[var(--de-ink)]" style={FONT_MONO}>
                        13:00 – 20:00
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2 border-b border-[var(--de-border)] pb-2">
                      <dt className="text-[var(--de-muted)]">Sábados</dt>
                      <dd className="font-semibold tabular-nums text-[var(--de-ink)]" style={FONT_MONO}>
                        12:00 – 21:00
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2 border-b border-[var(--de-border)] pb-2">
                      <dt className="text-[var(--de-muted)]">Domingos</dt>
                      <dd className="font-semibold tabular-nums text-[var(--de-ink)]" style={FONT_MONO}>
                        12:00 – 19:00
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--de-muted)]">Lun – Mar</dt>
                      <dd className="text-[var(--de-muted)]">Archivo y envíos</dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-col border border-[var(--de-border)] bg-[var(--de-bg)] p-5 transition-colors duration-300">
                  <div className="flex items-center gap-2 text-[var(--de-ink)]">
                    <PackageCheck className="h-4 w-4 text-[#D94E1F]" aria-hidden="true" />
                    <h3
                      className="text-sm font-bold uppercase tracking-[0.06em]"
                      style={FONT_HEADING}
                    >
                      Envíos y recojo
                    </h3>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[var(--de-muted)]">
                    <li className="border-b border-[var(--de-border)] pb-2">
                      <strong className="text-[var(--de-ink)]">Recojo (S/ 0):</strong>{' '}
                      listo en 2 horas dentro de horario. Se mantiene 48 h.
                    </li>
                    <li className="border-b border-[var(--de-border)] pb-2">
                      <strong className="text-[var(--de-ink)]">Lima (S/ 16):</strong>{' '}
                      mensajería rígida antidoblez en 24–48 horas hábiles.
                    </li>
                    <li>
                      <strong className="text-[var(--de-ink)]">Provincias (S/ 24):</strong>{' '}
                      caja kraft doble canal vía courier en 3–5 días.
                    </li>
                  </ul>
                </div>

                <div className="flex flex-col border border-[var(--de-border)] bg-[var(--de-bg)] p-5 transition-colors duration-300">
                  <div className="flex items-center gap-2 text-[var(--de-ink)]">
                    <MapPin className="h-4 w-4 text-[#D94E1F]" aria-hidden="true" />
                    <h3
                      className="text-sm font-bold uppercase tracking-[0.06em]"
                      style={FONT_HEADING}
                    >
                      Contacto directo
                    </h3>
                  </div>
                  <div className="mt-4 space-y-3 text-xs text-[var(--de-muted)]">
                    <p>
                      A dos cuadras del Puente de los Suspiros, ingresando por
                      el portón de madera junto al café de la esquina.
                    </p>
                    <p className="flex items-center gap-2 font-semibold text-[var(--de-ink)]" style={FONT_MONO}>
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#D94E1F]" aria-hidden="true" />
                      <span>archivo@discoseternos.pe</span>
                    </p>
                    <p className="flex items-center gap-2 font-semibold tabular-nums text-[var(--de-ink)]" style={FONT_MONO}>
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#D94E1F]" aria-hidden="true" />
                      <span>+51 948 210 318</span>
                    </p>
                    <p className="text-[11px] text-[var(--de-muted)]">
                      Tasaciones y envíos de prensa: lunes a sábado.
                    </p>
                  </div>
                </div>
              </div>

              {/* Minimal flat architectural street diagram of Barranco */}
              <div className="border border-[var(--de-rule)] bg-[var(--de-bg)] p-4 transition-colors duration-300 lg:col-span-4">
                <div
                  className="mb-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em]"
                  style={FONT_MONO}
                >
                  <span className="text-[var(--de-ink)]">Plano de referencia</span>
                  <span className="text-[#D94E1F]">Barranco 15063</span>
                </div>
                <div className="border border-[var(--de-border)] bg-[var(--de-surface)]">
                  <svg
                    viewBox="0 0 360 210"
                    className="block h-auto w-full"
                    role="img"
                    aria-label="Plano esquemático de Jr. Domeyer 248 en Barranco"
                  >
                    <rect width="360" height="210" style={{ fill: 'var(--de-surface)' }} />
                    {/* Street grid */}
                    <line x1="0" y1="54" x2="360" y2="54" style={{ stroke: 'var(--de-border)' }} strokeWidth="10" />
                    <line x1="0" y1="126" x2="360" y2="126" style={{ stroke: 'var(--de-border)' }} strokeWidth="8" />
                    <line x1="88" y1="0" x2="88" y2="210" style={{ stroke: 'var(--de-border)' }} strokeWidth="10" />
                    <line x1="210" y1="0" x2="210" y2="210" style={{ stroke: 'var(--de-border)' }} strokeWidth="8" />
                    <line x1="306" y1="0" x2="306" y2="210" style={{ stroke: 'var(--de-border)' }} strokeWidth="6" />
                    {/* Blocks */}
                    <rect x="102" y="68" width="96" height="46" style={{ fill: 'var(--de-bg)', stroke: 'var(--de-border)' }} />
                    <rect x="224" y="68" width="70" height="46" style={{ fill: 'var(--de-bg)', stroke: 'var(--de-border)' }} />
                    {/* Park / Puente indicator */}
                    <rect x="102" y="140" width="96" height="52" style={{ fill: 'var(--de-bg)', stroke: 'var(--de-muted)' }} strokeDasharray="4 3" />
                    {/* Store marker */}
                    <rect x="196" y="106" width="28" height="28" fill="#D94E1F" stroke="#111111" strokeWidth="2" />
                    <circle cx="210" cy="120" r="4" fill="#111111" />
                    {/* Labels */}
                    <text x="16" y="42" style={{ fill: 'var(--de-muted)' }} fontSize="9" fontFamily="monospace">AV. PEDRO DE OSMA</text>
                    <text x="12" y="114" style={{ fill: 'var(--de-ink)' }} fontSize="9" fontWeight="700" fontFamily="monospace">JR. DOMEYER 248</text>
                    <text x="108" y="169" style={{ fill: 'var(--de-muted)' }} fontSize="8" fontFamily="monospace">PARQUE MUNICIPAL</text>
                    <text x="234" y="160" style={{ fill: 'var(--de-muted)' }} fontSize="8" fontFamily="monospace">PUENTE DE</text>
                    <text x="234" y="172" style={{ fill: 'var(--de-muted)' }} fontSize="8" fontFamily="monospace">LOS SUSPIROS</text>
                    <text x="232" y="122" style={{ fill: 'var(--de-ink)' }} fontSize="9" fontWeight="700" fontFamily="monospace">DE TIENDA</text>
                  </svg>
                </div>
                <p
                  className="mt-2.5 text-[10px] uppercase tracking-[0.12em] text-[var(--de-muted)]"
                  style={FONT_MONO}
                >
                  Estación Metropolitano: Bulevar (6 min a pie)
                </p>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Slide-over crate drawer */}
      <AnimatePresence>
        {cartOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Batea de reserva de vinilos"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setCartOpen(false)}
              className="absolute inset-0"
              style={{ backgroundColor: 'var(--de-backdrop)' }}
              aria-hidden="true"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: DE_EASE }}
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l-2 border-[var(--de-rule)] bg-[var(--de-bg)] text-[var(--de-ink)] transition-colors duration-300"
            >
              <div className="flex items-center justify-between border-b border-[var(--de-rule)] bg-[var(--de-band)] px-5 py-4 text-[var(--de-band-ink)]">
                <div>
                  <p
                    className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D94E1F]"
                    style={FONT_MONO}
                  >
                    Mostrador · Reserva numerada
                  </p>
                  <h2
                    className="mt-0.5 text-lg font-bold text-[var(--de-band-strong)]"
                    style={FONT_HEADING}
                  >
                    Tu batea ({cartCount})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Cerrar batea"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/25 text-[var(--de-band-ink)] transition-colors hover:border-[#D94E1F] hover:text-[#D94E1F]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div
                className={`${
                  themeMode === 'vinyl' ? 'thin-scroll-dark' : 'thin-scroll'
                } flex-1 overflow-y-auto px-5 py-5`}
              >
                {receipt ? (
                  <div className="border-2 border-[var(--de-rule)] bg-[var(--de-surface)] p-5">
                    <div className="flex items-center justify-between border-b border-[var(--de-border)] pb-3">
                      <span
                        className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D94E1F]"
                        style={FONT_MONO}
                      >
                        Reserva registrada
                      </span>
                      <Check className="h-4 w-4 text-[var(--de-ink)]" aria-hidden="true" />
                    </div>
                    <p
                      className="mt-3 text-xl font-bold tracking-[0.04em] tabular-nums text-[var(--de-ink)]"
                      style={FONT_MONO}
                    >
                      {receipt.code}
                    </p>
                    <p className="mt-1 text-xs text-[var(--de-muted)]">
                      Separada para{' '}
                      <span className="font-semibold text-[var(--de-ink)]">
                        {receipt.customerName}
                      </span>{' '}
                      ({receipt.customerContact}).
                    </p>

                    <div className="mt-4 divide-y divide-[var(--de-border)] border-y border-[var(--de-border)]">
                      {receipt.items.map((item) => (
                        <div
                          key={item.catalogCode}
                          className="flex items-center justify-between py-2.5 text-xs"
                        >
                          <div className="min-w-0 pr-2">
                            <span
                              className="font-bold text-[#D94E1F]"
                              style={FONT_MONO}
                            >
                              {item.catalogCode}
                            </span>
                            <span className="ml-2 font-semibold text-[var(--de-ink)]">
                              {item.title}
                            </span>
                            <span className="block text-[11px] text-[var(--de-muted)]">
                              {item.artist} · Cant. {item.qty}
                            </span>
                          </div>
                          <span
                            className="shrink-0 font-semibold tabular-nums text-[var(--de-ink)]"
                            style={FONT_MONO}
                          >
                            {formatSoles(item.unitPrice * item.qty)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs" style={FONT_MONO}>
                      <div className="flex justify-between text-[var(--de-muted)]">
                        <span>Entrega</span>
                        <span className="text-[var(--de-ink)]">{receipt.delivery.label}</span>
                      </div>
                      <div className="flex justify-between text-[var(--de-muted)]">
                        <span>Subtotal</span>
                        <span className="tabular-nums text-[var(--de-ink)]">
                          {formatSoles(receipt.subtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[var(--de-muted)]">
                        <span>Envío</span>
                        <span className="tabular-nums text-[var(--de-ink)]">
                          {formatSoles(receipt.delivery.cost)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-[var(--de-rule)] pt-2 text-sm font-bold text-[var(--de-ink)]">
                        <span>Total reservado</span>
                        <span className="tabular-nums text-[#D94E1F]">
                          {formatSoles(receipt.total)}
                        </span>
                      </div>
                    </div>

                    <p className="mt-4 text-[11px] leading-relaxed text-[var(--de-muted)]">
                      Presenta este código en Jr. Domeyer 248, Barranco (o espera
                      la confirmación de despacho). La reserva demo se mantiene
                      sin cargo real.
                    </p>

                    <button
                      type="button"
                      onClick={resetReservation}
                      className="mt-5 w-full cursor-pointer border border-[var(--de-rule)] bg-[var(--de-selected-bg)] py-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--de-selected-ink)] transition-colors hover:bg-[#D94E1F] hover:text-[#111111]"
                      style={FONT_MONO}
                    >
                      Volver a la batea
                    </button>
                  </div>
                ) : cartDetails.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center border border-dashed border-[var(--de-muted)] bg-[var(--de-surface)] px-6 py-14 text-center">
                    <Disc3 className="h-10 w-10 text-[#D94E1F]" aria-hidden="true" />
                    <p
                      className="mt-4 text-base font-bold text-[var(--de-ink)]"
                      style={FONT_HEADING}
                    >
                      Tu batea está vacía
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--de-muted)]">
                      Agrega reediciones desde el catálogo para separarlas en
                      Barranco o pedir envío protegido.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        document
                          .getElementById('batea')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="mt-6 cursor-pointer border border-[var(--de-rule)] bg-[#D94E1F] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#111111] transition-colors hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)]"
                      style={FONT_MONO}
                    >
                      Explorar LPs
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <ul className="divide-y divide-[var(--de-border)] border border-[var(--de-border)] bg-[var(--de-surface)]">
                      {cartDetails.map(({ record, qty }) => (
                        <li key={record.id} className="flex gap-3 p-3.5">
                          <div className="h-16 w-16 shrink-0 overflow-hidden border border-[var(--de-rule)] bg-[#111111]">
                            <SleeveArtwork
                              catalogCode={record.catalogCode}
                              compact
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <span
                                  className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#D94E1F]"
                                  style={FONT_MONO}
                                >
                                  {record.catalogCode} · {record.weight}
                                </span>
                                <p
                                  className="truncate text-sm font-bold text-[var(--de-ink)]"
                                  style={FONT_HEADING}
                                >
                                  {record.title}
                                </p>
                                <p className="truncate text-[11px] text-[var(--de-muted)]">
                                  {record.artist}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(record.id)}
                                aria-label={`Quitar ${record.title}`}
                                className="cursor-pointer p-1 text-[var(--de-muted)] hover:text-[#D94E1F]"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="mt-2.5 flex items-center justify-between">
                              <div className="inline-flex items-center border border-[var(--de-rule)] bg-[var(--de-bg)]">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(record.id, -1)}
                                  aria-label={`Reducir cantidad de ${record.title}`}
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center text-[var(--de-ink)] hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)]"
                                >
                                  <Minus className="h-3 w-3" aria-hidden="true" />
                                </button>
                                <span
                                  className="w-7 text-center text-xs font-semibold tabular-nums text-[var(--de-ink)]"
                                  style={FONT_MONO}
                                >
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(record.id, 1)}
                                  aria-label={`Aumentar cantidad de ${record.title}`}
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center text-[var(--de-ink)] hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)]"
                                >
                                  <Plus className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </div>
                              <span
                                className="text-sm font-bold tabular-nums text-[var(--de-ink)]"
                                style={FONT_MONO}
                              >
                                {formatSoles(record.price * qty)}
                              </span>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>

                    <fieldset>
                      <legend
                        className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--de-muted)]"
                        style={FONT_MONO}
                      >
                        Modalidad de entrega
                      </legend>
                      <div className="space-y-2">
                        {DELIVERY_OPTIONS.map((opt) => {
                          const checked = opt.id === deliveryId;
                          return (
                            <label
                              key={opt.id}
                              className={`flex cursor-pointer items-start justify-between gap-3 border p-3 transition-colors ${
                                checked
                                  ? 'border-[var(--de-rule)] bg-[var(--de-selected-bg)] text-[var(--de-selected-ink)]'
                                  : 'border-[var(--de-border)] bg-[var(--de-surface)] text-[var(--de-ink)] hover:border-[var(--de-rule)]'
                              }`}
                            >
                              <span className="flex items-start gap-2.5">
                                <input
                                  type="radio"
                                  name="delivery-method"
                                  value={opt.id}
                                  checked={checked}
                                  onChange={() => setDeliveryId(opt.id)}
                                  className="mt-0.5 accent-[#D94E1F]"
                                />
                                <span>
                                  <span className="block text-xs font-bold">
                                    {opt.label}
                                  </span>
                                  <span
                                    className={`block text-[11px] ${
                                      checked ? 'text-[var(--de-selected-muted)]' : 'text-[var(--de-muted)]'
                                    }`}
                                  >
                                    {opt.eta}
                                  </span>
                                </span>
                              </span>
                              <span
                                className={`shrink-0 text-xs font-bold tabular-nums ${
                                  checked ? 'text-[#D94E1F]' : 'text-[var(--de-ink)]'
                                }`}
                                style={FONT_MONO}
                              >
                                {formatSoles(opt.cost)}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    <form
                      id="reservation-form"
                      onSubmit={handleConfirmReservation}
                      className="space-y-3 border-t border-[var(--de-border)] pt-4"
                    >
                      <div>
                        <label
                          htmlFor="reserve-name"
                          className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--de-muted)]"
                          style={FONT_MONO}
                        >
                          Nombre para rotular la reserva *
                        </label>
                        <input
                          id="reserve-name"
                          type="text"
                          value={customerName}
                          onChange={(event) => {
                            setCustomerName(event.target.value);
                            if (formError) setFormError('');
                          }}
                          placeholder="Ej. Valeria Paredes"
                          className="w-full border border-[var(--de-rule)] bg-[var(--de-surface)] px-3 py-2 text-sm text-[var(--de-ink)] placeholder:text-[var(--de-muted)]/65 focus:outline-none focus:ring-2 focus:ring-[#D94E1F]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="reserve-contact"
                          className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--de-muted)]"
                          style={FONT_MONO}
                        >
                          Correo o WhatsApp (opcional)
                        </label>
                        <input
                          id="reserve-contact"
                          type="text"
                          value={customerContact}
                          onChange={(event) => setCustomerContact(event.target.value)}
                          placeholder="valeria@correo.pe / 999 000 000"
                          className="w-full border border-[var(--de-rule)] bg-[var(--de-surface)] px-3 py-2 text-sm text-[var(--de-ink)] placeholder:text-[var(--de-muted)]/65 focus:outline-none focus:ring-2 focus:ring-[#D94E1F]"
                        />
                      </div>
                      {formError && (
                        <p
                          role="alert"
                          className="border border-[var(--de-rule)] bg-[#D94E1F] px-3 py-2 text-xs font-semibold text-[#111111]"
                        >
                          {formError}
                        </p>
                      )}
                    </form>
                  </div>
                )}
              </div>

              {!receipt && cartDetails.length > 0 && (
                <div className="border-t border-[var(--de-rule)] bg-[var(--de-surface)] px-5 py-4">
                  <div className="space-y-1.5 text-xs" style={FONT_MONO}>
                    <div className="flex justify-between text-[var(--de-muted)]">
                      <span>
                        Subtotal ({cartCount} {cartCount === 1 ? 'LP' : 'LPs'})
                      </span>
                      <span className="tabular-nums text-[var(--de-ink)]">
                        {formatSoles(subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--de-muted)]">
                      <span>{selectedDelivery.label}</span>
                      <span className="tabular-nums text-[var(--de-ink)]">
                        {formatSoles(selectedDelivery.cost)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[var(--de-rule)] pt-2 text-base font-bold text-[var(--de-ink)]">
                      <span>Total estimado</span>
                      <span className="tabular-nums text-[#D94E1F]">
                        {formatSoles(total)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    form="reservation-form"
                    className="mt-4 w-full cursor-pointer border border-[var(--de-rule)] bg-[#D94E1F] py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#111111] transition-colors hover:bg-[var(--de-selected-bg)] hover:text-[var(--de-selected-ink)]"
                    style={FONT_MONO}
                  >
                    Confirmar reserva · {formatSoles(total)}
                  </button>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Pitch Black Footer with pb-24 clearance for ShowcaseFloatingBar */}
      <footer className="bg-[var(--de-band)] pb-24 pt-14 text-[var(--de-band-ink)] transition-colors duration-300">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 border-b border-white/15 pb-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#D94E1F] text-[#D94E1F]">
                  <Disc3 className="h-4 w-4" aria-hidden="true" />
                </span>
                <span
                  className="text-lg font-black uppercase tracking-[0.06em] text-[var(--de-band-strong)]"
                  style={FONT_DISPLAY}
                >
                  DISCOS ETERNOS
                </span>
              </div>
              <p className="mt-4 max-w-sm text-xs leading-relaxed text-[var(--de-band-muted)]">
                Sello discográfico independiente y batea especializada en
                prensados de culto de rock peruano, psicodelia, folk eléctrico y
                post-punk limeño de los ochenta.
              </p>
            </div>

            <div className="md:col-span-4">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D94E1F]"
                style={FONT_MONO}
              >
                Tienda & Cabina · Barranco
              </p>
              <address className="mt-3 text-xs not-italic leading-relaxed text-[var(--de-band-ink)]">
                <span className="block">Jr. Domeyer 248, interior 4</span>
                <span className="block">Barranco, Lima 15063 — Perú</span>
                <span
                  className="mt-2 block text-[11px] text-[var(--de-band-muted)]"
                  style={FONT_MONO}
                >
                  Mié a Dom · 12:00 – 20:00 h
                </span>
                <span
                  className="block text-[11px] text-[var(--de-band-muted)]"
                  style={FONT_MONO}
                >
                  archivo@discoseternos.pe
                </span>
              </address>
            </div>

            <div className="md:col-span-3">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D94E1F]"
                style={FONT_MONO}
              >
                Índice de secciones
              </p>
              <ul
                className="mt-3 space-y-2 text-xs text-[var(--de-band-ink)]"
                style={FONT_MONO}
              >
                {NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className="hover:text-[#D94E1F]">
                      {item.index} / {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    className="cursor-pointer hover:text-[#D94E1F]"
                  >
                    06 / Abrir reserva ({cartCount})
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div
            className="mt-6 flex flex-col gap-2 text-[10px] uppercase tracking-[0.14em] text-[var(--de-band-muted)] sm:flex-row sm:items-center sm:justify-between"
            style={FONT_MONO}
          >
            <span>DE-CATÁLOGO · PRENSADO ANALÓGICO · BARRANCO, LIMA</span>
            <span>
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </span>
          </div>
        </div>
      </footer>
      </div>
    </MotionConfig>
  );
}

export default DiscosEternosSite;
