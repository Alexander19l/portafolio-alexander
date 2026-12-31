'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Disc3,
  Headphones,
  ListMusic,
  MapPin,
  Mic2,
  Minus,
  Music2,
  Pause,
  Play,
  Plus,
  Radio,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Users,
  Utensils,
  Volume2,
  VolumeX,
  Wine,
  X,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type MoodId = 'tokyo-red' | 'miraflores-amber' | 'studio-cobalt' | 'seoul-chalk';
type SectionId =
  | 'inicio'
  | 'boxes'
  | 'experiencia'
  | 'canciones'
  | 'sedes'
  | 'faq'
  | 'reservar';
type RoomId = 'mini' | 'estandar' | 'grupo' | 'fiesta';
type GenreId = 'todos' | 'rock-es' | 'pop-kpop' | 'salsa-cumbia' | 'baladas-90s';
type BranchId = 'pardo' | 'ovalo';
type DurationHours = 1 | 1.5 | 2 | 3 | 4;

interface LightingMood {
  id: MoodId;
  name: string;
  hex: string;
  inkOnSolid: string;
  kelvin: string;
  dmxScene: string;
  reverb: string;
  suggestedBpm: number;
  tagline: string;
  description: string;
  chordHz: readonly [number, number, number, number];
  filterFreq: number;
  lfoHz: number;
}

interface NavMenuItem {
  id: SectionId;
  index: string;
  label: string;
  scopeTags: string;
  caption: string;
  previewMood: MoodId;
  previewFocus: string;
  previewMetric: string;
}

interface RoomFormat {
  id: RoomId;
  code: string;
  name: string;
  capacityLabel: string;
  minPax: number;
  maxPax: number;
  areaSqm: number;
  halfHourRate: number;
  hourlyRate: number;
  twoHourRate: number;
  mics: string;
  display: string;
  isolation: string;
  audioSpec: string;
  highlight: string;
  features: readonly string[];
}

interface BranchInfo {
  id: BranchId;
  code: string;
  name: string;
  address: string;
  reference: string;
  hours: string;
  transit: string;
  boxCount: string;
  bestFor: string;
  phoneDisplay: string;
}

interface SongTrack {
  id: string;
  genre: Exclude<GenreId, 'todos'>;
  title: string;
  artist: string;
  year: string;
  durationLabel: string;
  durationSec: number;
  bpm: number;
  vocalKey: string;
}

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

interface SpherePoint {
  x: number;
  y: number;
  z: number;
  phase: number;
  size: number;
  band: number;
}

interface SynthNodes {
  ctx: AudioContext;
  masterGain: GainNode;
  filter: BiquadFilterNode;
  lfo: OscillatorNode;
  lfoGain: GainNode;
  analyser: AnalyserNode;
  oscillators: OscillatorNode[];
  subOsc: OscillatorNode;
}

// ---------------------------------------------------------------------------
// Constants & Verified Miraflores Data
// ---------------------------------------------------------------------------

const HERO_IMAGE = '/images/projects/boxiss-karaoke-miraflores.webp';
const HERO_VIDEO = '/videos/demo-boxiss.mp4';
const EASE_ARCH = [0.22, 1, 0.36, 1] as const;
const BOOKING_CODE_BASE = 'BOX-MIR-610';

const MOODS: readonly LightingMood[] = [
  {
    id: 'tokyo-red',
    name: 'Tokyo Red',
    hex: '#FF3B30',
    inkOnSolid: '#0D0D0F',
    kelvin: '6500K / Rojo',
    dmxScene: 'DMX-01 PULSO',
    reverb: 'Arena 1.8 s',
    suggestedBpm: 124,
    tagline: 'Rojo arquitectónico de alto pulso',
    description:
      'Tira perimetral en rojo puro calibrado para rock en español, sesiones intensas y coros con respuesta dinámica al ritmo.',
    chordHz: [110, 164.81, 220, 261.63],
    filterFreq: 560,
    lfoHz: 0.24,
  },
  {
    id: 'miraflores-amber',
    name: 'Miraflores Amber',
    hex: '#E59A2B',
    inkOnSolid: '#0D0D0F',
    kelvin: '2900K / Ámbar',
    dmxScene: 'DMX-02 COSTA',
    reverb: 'Hall cálido 1.4 s',
    suggestedBpm: 108,
    tagline: 'Ámbar cálido de sala de escucha',
    description:
      'Temperatura dorada para previas relajadas, brindis de cumpleaños y baladas al caer la tarde en Miraflores.',
    chordHz: [87.31, 130.81, 174.61, 220],
    filterFreq: 440,
    lfoHz: 0.16,
  },
  {
    id: 'studio-cobalt',
    name: 'Studio Cobalt',
    hex: '#3B6BFF',
    inkOnSolid: '#F6F5F0',
    kelvin: '4600K / Cobalto',
    dmxScene: 'DMX-03 LOUNGE',
    reverb: 'Plate suave 1.6 s',
    suggestedBpm: 96,
    tagline: 'Cobalto preciso de cabina',
    description:
      'Iluminación rasante en azul estudio sobre nogal acústico con mezcla vocal íntima y control limpio de dinámica.',
    chordHz: [73.42, 110, 146.83, 174.61],
    filterFreq: 380,
    lfoHz: 0.14,
  },
  {
    id: 'seoul-chalk',
    name: 'Seoul Chalk',
    hex: '#E8E6DF',
    inkOnSolid: '#0D0D0F',
    kelvin: '5600K / Tiza',
    dmxScene: 'DMX-04 STAGE',
    reverb: 'Studio tight 1.1 s',
    suggestedBpm: 128,
    tagline: 'Blanco galería de set en vivo',
    description:
      'Luz neutra arquitectónica con máxima nitidez para pop, coreografías K-Pop, duetos y grabaciones en cámara.',
    chordHz: [98, 146.83, 196, 246.94],
    filterFreq: 680,
    lfoHz: 0.32,
  },
];

const NAV_ITEMS: readonly NavMenuItem[] = [
  {
    id: 'inicio',
    index: '01',
    label: 'INICIO',
    scopeTags: 'cabinas · audio 3d · miraflores',
    caption: 'Tu cabina privada insonorizada en el corazón de Miraflores.',
    previewMood: 'tokyo-red',
    previewFocus: '50% 50%',
    previewMetric: '-42 dB AISLAMIENTO',
  },
  {
    id: 'boxes',
    index: '02',
    label: 'BOXES',
    scopeTags: 'mini · estándar · grupo · fiesta',
    caption: 'Cuatro formatos acústicos de 2 a 22 personas con tarifas planas en soles.',
    previewMood: 'miraflores-amber',
    previewFocus: '35% 58%',
    previewMetric: '2–22 PERSONAS',
  },
  {
    id: 'experiencia',
    index: '03',
    label: 'EXPERIENCIA',
    scopeTags: 'snacks libres · feriados · dmx',
    caption: 'Reglas transparentes, sin recargos escondidos y escenas de luz calibrables.',
    previewMood: 'studio-cobalt',
    previewFocus: '64% 44%',
    previewMetric: 'MISMA TARIFA',
  },
  {
    id: 'canciones',
    index: '04',
    label: 'CANCIONES',
    scopeTags: '16 tracks · buscador · cola previa',
    caption: 'Busca por artista o género y precarga tu lista antes de llegar al box.',
    previewMood: 'seoul-chalk',
    previewFocus: '50% 60%',
    previewMetric: 'YOUTUBE SIN ANUNCIOS',
  },
  {
    id: 'sedes',
    index: '05',
    label: 'SEDES',
    scopeTags: 'pardo 610 · c.c. caracol',
    caption: 'Dos ubicaciones reales en Miraflores listas para sesiones desde 30 min.',
    previewMood: 'miraflores-amber',
    previewFocus: '55% 48%',
    previewMetric: '2 SEDES ACTIVAS',
  },
  {
    id: 'reservar',
    index: '06',
    label: 'RESERVAR',
    scopeTags: 'cotizador · ticket · whatsapp',
    caption: 'Calcula tu box al instante y genera tu código BOX-MIR-610 sin sorpresas.',
    previewMood: 'tokyo-red',
    previewFocus: '48% 54%',
    previewMetric: 'BOX-MIR-610',
  },
];

const ROOMS: readonly RoomFormat[] = [
  {
    id: 'mini',
    code: 'BX-01',
    name: 'Mini',
    capacityLabel: '2–4 personas',
    minPax: 2,
    maxPax: 4,
    areaSqm: 12,
    halfHourRate: 25,
    hourlyRate: 45,
    twoHourRate: 90,
    mics: '2 mic. UHF inalámbricos',
    display: 'Pantalla 55" 4K',
    isolation: '-38 dB panelado acústico',
    audioSpec: '2 monitores de campo cercano + eco digital',
    highlight: 'Ideal para citas, ensayos vocales o duetos rápidos desde 30 min.',
    features: [
      'Sistema propio Boxiss + YouTube sin anuncios',
      'Panel de escenas LED desde la mesa',
      'Ingreso libre de snacks y bebidas personales',
      'Tarifa estable de lunes a domingo y feriados',
    ],
  },
  {
    id: 'estandar',
    code: 'BX-02',
    name: 'Estándar',
    capacityLabel: '5–8 personas',
    minPax: 5,
    maxPax: 8,
    areaSqm: 20,
    halfHourRate: 40,
    hourlyRate: 75,
    twoHourRate: 150,
    mics: '3 mic. UHF con anti-feedback',
    display: 'Pantalla 65" 4K',
    isolation: '-42 dB doble cámara',
    audioSpec: 'Mezclador digital vocal + pitch control',
    highlight: 'Nuestro formato favorito para grupos de amigos y after-office.',
    features: [
      'Sofá curvo acústico con mesa de piedra',
      'Control de eco, tono y volumen por micrófono',
      'Ingreso libre de tortas, pizzas y snacks',
      'Acceso directo a barra con y sin alcohol',
    ],
  },
  {
    id: 'grupo',
    code: 'BX-03',
    name: 'Grupo',
    capacityLabel: '9–14 personas',
    minPax: 9,
    maxPax: 14,
    areaSqm: 30,
    halfHourRate: 60,
    hourlyRate: 115,
    twoHourRate: 230,
    mics: '4 mic. UHF pro',
    display: 'Pantalla 75" 4K',
    isolation: '-44 dB estudio flotante',
    audioSpec: 'Subwoofer dedicado de 15" + monitores laterales',
    highlight: 'Espacio amplio para cumpleaños, despedidas y equipos de trabajo.',
    features: [
      'Consola rápida para encolar temas desde el celular',
      'Mesa extendida para tortas, piqueos o pizzas',
      'Descorche opcional con hielo y cristalería lista',
      'Misma tarifa en fines de semana y feriados',
    ],
  },
  {
    id: 'fiesta',
    code: 'BX-04',
    name: 'Fiesta',
    capacityLabel: '15–22 personas',
    minPax: 15,
    maxPax: 22,
    areaSqm: 46,
    halfHourRate: 85,
    hourlyRate: 165,
    twoHourRate: 330,
    mics: '6 mic. UHF + 2 de mano extra',
    display: 'Doble pantalla 75" 4K + monitor',
    isolation: '-46 dB acústica de cabina',
    audioSpec: 'Sistema full-range + escena DMX sincronizada',
    highlight: 'La sala insignia con escenario perimetral para celebrar en grande.',
    features: [
      'Escenas DMX calibradas al pulso musical',
      'Atención prioritaria de barra con y sin alcohol',
      'Capacidad cómoda para torta, catering o snacks propios',
      'Misma tarifa plana en feriados y fechas especiales',
    ],
  },
];

const EXPERIENCE_PILLARS = [
  {
    index: '01',
    title: 'Ingreso libre de snacks, tortas y pizzas',
    detail:
      'Trae tus piqueos, pizza favorita o torta de cumpleaños sin pagar costo de ingreso. Nosotros ponemos las servilletas y el ambiente.',
    meta: 'S/ 0 ADICIONAL',
    icon: Utensils,
  },
  {
    index: '02',
    title: 'Misma tarifa incluso en feriados',
    detail:
      'Precios transparentes los 365 días del año. No aplicamos recargos por viernes, sábados ni feriados calendario.',
    meta: 'TARIFA ESTABLE',
    icon: Calendar,
  },
  {
    index: '03',
    title: 'YouTube sin anuncios + micrófonos pro',
    detail:
      'Sistema propio conectado a YouTube sin interrupciones comerciales, acompañado de micrófonos UHF inalámbricos con anti-feedback.',
    meta: 'UHF + 4K SIN CORTES',
    icon: Mic2,
  },
  {
    index: '04',
    title: 'Aislamiento acústico -42 dB',
    detail:
      'Cabinas construidas con doble cámara fonoabsorbente y paneles de nogal para cantar a todo volumen sin filtraciones.',
    meta: 'ESTUDIO FLOTANTE',
    icon: ShieldCheck,
  },
] as const;

const BRANCHES: readonly BranchInfo[] = [
  {
    id: 'pardo',
    code: 'MIR-01',
    name: 'Sede Pardo',
    address: 'Av. José Pardo 610, Miraflores',
    reference: 'A dos cuadras del Parque Kennedy, frente al corredor comercial.',
    hours: 'Lun–Jue 14:00–00:30 · Vie–Sáb 13:00–02:30 · Dom 14:00–23:30',
    transit: 'Paradero Pardo · Estacionamientos cercanos',
    boxCount: '8 boxes privados (Mini, Estándar, Grupo y Fiesta)',
    bestFor: 'Grupos grandes, celebraciones con torta propia y reservas largas.',
    phoneDisplay: '+51 1 610 4820',
  },
  {
    id: 'ovalo',
    code: 'MIR-02',
    name: 'Sede Óvalo Miraflores',
    address: 'Sótano C.C. Caracol (Óvalo Miraflores)',
    reference: 'Acceso directo por el ingreso principal del centro comercial.',
    hours: 'Lun–Jue 14:00–00:00 · Vie–Sáb 13:00–02:00 · Dom 14:00–23:00',
    transit: 'Óvalo Miraflores · Metropolitano y Av. Larco',
    boxCount: '6 boxes privados (Mini, Estándar, Grupo y Fiesta)',
    bestFor: 'Sesiones espontáneas desde 30 min, duetos y after-office.',
    phoneDisplay: '+51 1 610 4895',
  },
];

const GENRES: readonly { id: GenreId; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'rock-es', label: 'Rock en español' },
  { id: 'pop-kpop', label: 'Pop & K-Pop' },
  { id: 'salsa-cumbia', label: 'Salsa & Cumbia' },
  { id: 'baladas-90s', label: 'Baladas 90s' },
];

const SONGS: readonly SongTrack[] = [
  // Rock en español
  {
    id: 'trk-01',
    genre: 'rock-es',
    title: 'De Música Ligera',
    artist: 'Soda Stereo',
    year: '1990',
    durationLabel: '3:33',
    durationSec: 213,
    bpm: 124,
    vocalKey: 'Bm',
  },
  {
    id: 'trk-02',
    genre: 'rock-es',
    title: 'Cuando Pienses en Volver',
    artist: 'Pedro Suárez-Vértiz',
    year: '1999',
    durationLabel: '4:16',
    durationSec: 256,
    bpm: 112,
    vocalKey: 'G',
  },
  {
    id: 'trk-03',
    genre: 'rock-es',
    title: 'En Esta Habitación',
    artist: 'Libido',
    year: '2000',
    durationLabel: '4:24',
    durationSec: 264,
    bpm: 128,
    vocalKey: 'Em',
  },
  {
    id: 'trk-04',
    genre: 'rock-es',
    title: 'Lamento Boliviano',
    artist: 'Los Enanitos Verdes',
    year: '1994',
    durationLabel: '3:44',
    durationSec: 224,
    bpm: 118,
    vocalKey: 'Em',
  },
  // Pop & K-Pop
  {
    id: 'trk-05',
    genre: 'pop-kpop',
    title: 'Dynamite',
    artist: 'BTS',
    year: '2020',
    durationLabel: '3:19',
    durationSec: 199,
    bpm: 114,
    vocalKey: 'C#m',
  },
  {
    id: 'trk-06',
    genre: 'pop-kpop',
    title: 'Super Shy',
    artist: 'NewJeans',
    year: '2023',
    durationLabel: '2:34',
    durationSec: 154,
    bpm: 150,
    vocalKey: 'Fm',
  },
  {
    id: 'trk-07',
    genre: 'pop-kpop',
    title: 'Levitating',
    artist: 'Dua Lipa',
    year: '2020',
    durationLabel: '3:23',
    durationSec: 203,
    bpm: 103,
    vocalKey: 'Bm',
  },
  {
    id: 'trk-08',
    genre: 'pop-kpop',
    title: 'As It Was',
    artist: 'Harry Styles',
    year: '2022',
    durationLabel: '2:47',
    durationSec: 167,
    bpm: 174,
    vocalKey: 'A',
  },
  // Salsa & Cumbia
  {
    id: 'trk-09',
    genre: 'salsa-cumbia',
    title: 'Motor y Motivo',
    artist: 'Grupo 5',
    year: '2007',
    durationLabel: '4:02',
    durationSec: 242,
    bpm: 102,
    vocalKey: 'Cm',
  },
  {
    id: 'trk-10',
    genre: 'salsa-cumbia',
    title: 'Vivir Mi Vida',
    artist: 'Marc Anthony',
    year: '2013',
    durationLabel: '4:12',
    durationSec: 252,
    bpm: 105,
    vocalKey: 'Cm',
  },
  {
    id: 'trk-11',
    genre: 'salsa-cumbia',
    title: 'Idilio',
    artist: 'Willie Colón',
    year: '1993',
    durationLabel: '5:08',
    durationSec: 308,
    bpm: 96,
    vocalKey: 'Gm',
  },
  {
    id: 'trk-12',
    genre: 'salsa-cumbia',
    title: 'Tú Con Él',
    artist: 'Frankie Ruiz',
    year: '1985',
    durationLabel: '5:01',
    durationSec: 301,
    bpm: 98,
    vocalKey: 'Am',
  },
  // Baladas 90s
  {
    id: 'trk-13',
    genre: 'baladas-90s',
    title: 'Corazón Partío',
    artist: 'Alejandro Sanz',
    year: '1997',
    durationLabel: '5:46',
    durationSec: 346,
    bpm: 92,
    vocalKey: 'Am',
  },
  {
    id: 'trk-14',
    genre: 'baladas-90s',
    title: 'Antología',
    artist: 'Shakira',
    year: '1995',
    durationLabel: '4:14',
    durationSec: 254,
    bpm: 96,
    vocalKey: 'A',
  },
  {
    id: 'trk-15',
    genre: 'baladas-90s',
    title: 'La Incondicional',
    artist: 'Luis Miguel',
    year: '1988',
    durationLabel: '4:22',
    durationSec: 262,
    bpm: 78,
    vocalKey: 'F',
  },
  {
    id: 'trk-16',
    genre: 'baladas-90s',
    title: 'Entra en Mi Vida',
    artist: 'Sin Bandera',
    year: '2001',
    durationLabel: '4:09',
    durationSec: 249,
    bpm: 72,
    vocalKey: 'C',
  },
];

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'faq-ingreso',
    category: 'Comida y bebidas',
    question: '¿Puedo ingresar con mis propios snacks, torta, pizza o bebidas?',
    answer:
      'Sí. El ingreso de snacks, pizzas y tortas de cumpleaños es completamente libre (S/ 0). También contamos con barra con y sin alcohol en sede; si deseas traer una botella propia de licor o vino, puedes sumar el servicio opcional de descorche (S/ 35) que incluye hielera y cristalería.',
  },
  {
    id: 'faq-puntualidad',
    category: 'Puntualidad',
    question: '¿Cuánta tolerancia hay al momento de llegar a mi reserva?',
    answer:
      'Guardamos tu cabina hasta 10 minutos después de la hora reservada. Te recomendamos llegar 5 minutos antes para probar micrófonos y cargar tu cola de canciones desde el primer minuto contratado.',
  },
  {
    id: 'faq-extensiones',
    category: 'Tiempo en cabina',
    question: '¿Puedo extender mi sesión si queremos cantar más tiempo?',
    answer:
      'Sí, puedes ampliar en bloques de 30 minutos o 1 hora desde recepción manteniendo la tarifa proporcional de tu formato de box, siempre sujeto a disponibilidad inmediata de la sala.',
  },
  {
    id: 'faq-grupos',
    category: 'Grupos y cumpleaños',
    question: '¿Cómo funcionan las reservas grupales y celebraciones de cumpleaños?',
    answer:
      'Para grupos de 9 a 14 personas recomendamos el box Grupo y para 15 a 22 personas el box Fiesta. Ambos incluyen mesa amplia para torta o catering, pantallas 75" 4K y control de escenas de luz desde la mesa.',
  },
  {
    id: 'faq-feriados',
    category: 'Tarifas',
    question: '¿Cobran recargo en feriados, viernes o sábados por la noche?',
    answer:
      'No. Mantenemos exactamente la misma tarifa en soles de lunes a domingo y en todos los feriados del año. Lo que ves en el cotizador BOX-MIR-610 es el monto estimado real de tu cabina.',
  },
  {
    id: 'faq-sistema',
    category: 'Audio y catálogo',
    question: '¿Qué plataforma usan para las canciones y cuántos micrófonos incluye?',
    answer:
      'Operamos con sistema propio Boxiss conectado a YouTube sin anuncios, por lo que encuentras prácticamente cualquier tema en vivo o karaoke. Cada formato incluye de 2 a 6 micrófonos UHF inalámbricos con anti-feedback.',
  },
];

const DURATIONS: readonly { value: DurationHours; label: string; tag: string }[] = [
  { value: 1, label: '1 h', tag: 'Express' },
  { value: 1.5, label: '1.5 h', tag: 'Duetos' },
  { value: 2, label: '2 h', tag: 'Popular' },
  { value: 3, label: '3 h', tag: 'Grupo' },
  { value: 4, label: '4 h', tag: 'Noche' },
];

const DAYS_OPTIONS: readonly string[] = [
  'Hoy',
  'Mañana',
  'Viernes',
  'Sábado',
  'Domingo',
  'Feriado (misma tarifa)',
];

const TIME_SLOTS: readonly string[] = ['16:00', '18:00', '20:00', '21:30', '23:00'];

const PACK_SIN_ALCOHOL_PRICE = 45;
const DESCORCHE_PRICE = 35;

const TICKER_ITEMS: readonly string[] = [
  'AV. JOSÉ PARDO 610',
  'SÓTANO C.C. CARACOL',
  'ALQUILER DESDE 30 MIN',
  'YOUTUBE SIN ANUNCIOS',
  'MISMA TARIFA EN FERIADOS',
  'INGRESO LIBRE DE SNACKS Y TORTAS',
  'BARRA CON Y SIN ALCOHOL',
];

// ---------------------------------------------------------------------------
// Deterministic Helpers
// ---------------------------------------------------------------------------

function formatSoles(amount: number): string {
  const fixed = Number.isInteger(amount) ? `${amount}` : amount.toFixed(2);
  return `S/ ${fixed}`;
}

function formatTotalMinutes(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins} min ${secs < 10 ? '0' : ''}${secs} s`;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const value = Number.parseInt(clean, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getMood(id: MoodId): LightingMood {
  return MOODS.find((m) => m.id === id) ?? MOODS[0];
}

function buildSpherePoints(count: number): SpherePoint[] {
  const goldenAngle = 2.399963229728653;
  const pts: SpherePoint[] = [];
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    const y = 1 - t * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;
    pts.push({
      x,
      y,
      z,
      phase: (i * 0.41) % (Math.PI * 2),
      size: 1.15 + ((i * 7) % 10) * 0.14,
      band: i % 16,
    });
  }
  return pts;
}

const SPHERE_POINTS: readonly SpherePoint[] = buildSpherePoints(132);

function isValidPeruPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 9 && digits.startsWith('9')) return true;
  if (digits.length === 11 && digits.startsWith('519')) return true;
  return false;
}

// ---------------------------------------------------------------------------
// Ambient Web Audio API Synth Pad (OFF by default, click-activated only)
// ---------------------------------------------------------------------------

function useAmbientSynth(activeMood: LightingMood, intensity: number) {
  const [audioOn, setAudioOn] = useState(false);
  const nodesRef = useRef<SynthNodes | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const freqBufferRef = useRef<Uint8Array<ArrayBuffer>>(
    new Uint8Array(new ArrayBuffer(32)),
  );
  const moodRef = useRef<LightingMood>(activeMood);
  const intensityRef = useRef<number>(intensity);

  useEffect(() => {
    moodRef.current = activeMood;
    const nodes = nodesRef.current;
    if (!nodes) return;
    const now = nodes.ctx.currentTime;
    nodes.oscillators.forEach((osc, idx) => {
      const target = activeMood.chordHz[idx] ?? activeMood.chordHz[0];
      osc.frequency.setTargetAtTime(target, now, 0.35);
    });
    nodes.subOsc.frequency.setTargetAtTime(activeMood.chordHz[0] * 0.5, now, 0.35);
    nodes.filter.frequency.setTargetAtTime(activeMood.filterFreq, now, 0.3);
    nodes.lfo.frequency.setTargetAtTime(activeMood.lfoHz, now, 0.3);
  }, [activeMood]);

  useEffect(() => {
    intensityRef.current = intensity;
    const nodes = nodesRef.current;
    if (!nodes || !audioOn) return;
    const targetGain = 0.04 + (intensity / 100) * 0.05;
    nodes.masterGain.gain.setTargetAtTime(targetGain, nodes.ctx.currentTime, 0.2);
  }, [intensity, audioOn]);

  const stopAudio = useCallback(() => {
    const nodes = nodesRef.current;
    if (!nodes) {
      setAudioOn(false);
      return;
    }
    const now = nodes.ctx.currentTime;
    nodes.masterGain.gain.cancelScheduledValues(now);
    nodes.masterGain.gain.setTargetAtTime(0.0001, now, 0.14);
    nodesRef.current = null;
    analyserRef.current = null;
    setAudioOn(false);
    window.setTimeout(() => {
      try {
        nodes.oscillators.forEach((osc) => osc.stop());
        nodes.subOsc.stop();
        nodes.lfo.stop();
        void nodes.ctx.close();
      } catch {
        // Context already closed during teardown
      }
    }, 360);
  }, []);

  const toggleAudio = useCallback(() => {
    if (audioOn) {
      stopAudio();
      return;
    }

    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return;

    try {
      const ctx = new AudioCtor();
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(moodRef.current.filterFreq, ctx.currentTime);
      filter.Q.setValueAtTime(2.6, ctx.currentTime);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(moodRef.current.lfoHz, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(140, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.82;

      const oscillators: OscillatorNode[] = moodRef.current.chordHz.map(
        (hz, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(hz, ctx.currentTime);
          osc.detune.setValueAtTime((idx - 1.5) * 4.5, ctx.currentTime);
          const oscGain = ctx.createGain();
          oscGain.gain.setValueAtTime(idx === 0 ? 0.34 : 0.18, ctx.currentTime);
          osc.connect(oscGain);
          oscGain.connect(filter);
          osc.start();
          return osc;
        },
      );

      const subOsc = ctx.createOscillator();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(
        moodRef.current.chordHz[0] * 0.5,
        ctx.currentTime,
      );
      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.28, ctx.currentTime);
      subOsc.connect(subGain);
      subGain.connect(filter);
      subOsc.start();

      lfo.start();
      filter.connect(masterGain);
      masterGain.connect(analyser);
      analyser.connect(ctx.destination);

      const targetGain = 0.04 + (intensityRef.current / 100) * 0.05;
      masterGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.35);

      nodesRef.current = {
        ctx,
        masterGain,
        filter,
        lfo,
        lfoGain,
        analyser,
        oscillators,
        subOsc,
      };
      analyserRef.current = analyser;
      freqBufferRef.current = new Uint8Array(
        new ArrayBuffer(analyser.frequencyBinCount),
      );
      setAudioOn(true);
    } catch {
      setAudioOn(false);
    }
  }, [audioOn, stopAudio]);

  const pulseChordHint = useCallback(() => {
    const nodes = nodesRef.current;
    if (!nodes) return;
    const now = nodes.ctx.currentTime;
    nodes.filter.frequency.cancelScheduledValues(now);
    nodes.filter.frequency.setTargetAtTime(
      Math.min(1400, moodRef.current.filterFreq * 1.9),
      now,
      0.04,
    );
    nodes.filter.frequency.setTargetAtTime(
      moodRef.current.filterFreq,
      now + 0.16,
      0.26,
    );
  }, []);

  useEffect(() => {
    return () => {
      const nodes = nodesRef.current;
      if (!nodes) return;
      try {
        nodes.oscillators.forEach((osc) => osc.stop());
        nodes.subOsc.stop();
        nodes.lfo.stop();
        void nodes.ctx.close();
      } catch {
        // Ignore teardown errors
      }
      nodesRef.current = null;
      analyserRef.current = null;
    };
  }, []);

  return { audioOn, toggleAudio, analyserRef, freqBufferRef, pulseChordHint };
}

// ---------------------------------------------------------------------------
// Flat Vector 3D Fibonacci Wireframe Acoustic Sphere Canvas (60fps, zero fog)
// ---------------------------------------------------------------------------

interface AcousticSphereCanvasProps {
  mood: LightingMood;
  intensity: number;
  audioOn: boolean;
  analyserRef: React.MutableRefObject<AnalyserNode | null>;
  freqBufferRef: React.MutableRefObject<Uint8Array<ArrayBuffer>>;
}

function AcousticSphereCanvas({
  mood,
  intensity,
  audioOn,
  analyserRef,
  freqBufferRef,
}: AcousticSphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  const moodRef = useRef<LightingMood>(mood);
  const intensityRef = useRef<number>(intensity);
  const audioOnRef = useRef<boolean>(audioOn);
  const reducedRef = useRef<boolean>(Boolean(reducedMotion));
  const repaintStaticRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    moodRef.current = mood;
    if (reducedRef.current) repaintStaticRef.current?.();
  }, [mood]);

  useEffect(() => {
    intensityRef.current = intensity;
    if (reducedRef.current) repaintStaticRef.current?.();
  }, [intensity]);

  useEffect(() => {
    audioOnRef.current = audioOn;
  }, [audioOn]);

  useEffect(() => {
    reducedRef.current = Boolean(reducedMotion);
    if (reducedRef.current) repaintStaticRef.current?.();
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let timeSec = 0;
    let lastTs = 0;

    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;

    let curAccent = hexToRgb(moodRef.current.hex);
    const chalkRgb: [number, number, number] = [246, 245, 240];
    const ashRgb: [number, number, number] = [154, 154, 163];

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : 400;
      const h = parent ? parent.clientHeight : 260;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = w;
      height = h;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handlePointer = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = Math.max(-1, Math.min(1, ((ev.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((ev.clientY - rect.top) / rect.height) * 2 - 1));
      pointerTargetX = nx;
      pointerTargetY = ny;
    };

    resize();

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('pointermove', handlePointer, { passive: true });

    const drawFrame = (ts: number) => {
      if (lastTs === 0) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (!reducedRef.current) {
        timeSec += dt * (audioOnRef.current ? 1.44 : 0.78);
      }

      const nowSec = ts / 1000;
      const bpmRad = Math.PI * (moodRef.current.suggestedBpm / 60);

      const tAccent = hexToRgb(moodRef.current.hex);
      const colorStep = reducedRef.current ? 1 : Math.min(1, dt * 5);
      curAccent = [
        lerp(curAccent[0], tAccent[0], colorStep),
        lerp(curAccent[1], tAccent[1], colorStep),
        lerp(curAccent[2], tAccent[2], colorStep),
      ];

      pointerX = lerp(pointerX, pointerTargetX, 0.06);
      pointerY = lerp(pointerY, pointerTargetY, 0.06);

      let avgEnergy = 0.16 + 0.06 * Math.sin(timeSec * 1.4);
      const analyser = analyserRef.current;
      const bins = freqBufferRef.current;
      if (audioOnRef.current) {
        let fftAvg = 0;
        if (analyser && bins.length > 0) {
          analyser.getByteFrequencyData(bins);
          let sum = 0;
          for (let i = 0; i < bins.length; i += 1) {
            sum += bins[i];
          }
          fftAvg = sum / (bins.length * 255);
        }
        const harmonicPulse = 0.28 + 0.22 * (0.5 + 0.5 * Math.sin(nowSec * bpmRad));
        avgEnergy = Math.min(1.2, 0.24 + harmonicPulse * 0.55 + fftAvg * 1.65);
      }

      const dimFactor = 0.45 + (intensityRef.current / 100) * 0.55;
      const cx = width * 0.5 + pointerX * 10;
      const cy = height * 0.5 + pointerY * 8;
      const baseRadius = Math.min(width, height) * 0.34;
      const radius = baseRadius * (1 + avgEnergy * (audioOnRef.current ? 0.145 : 0.09));
      const fov = radius * 3.8;

      ctx.clearRect(0, 0, width, height);

      // Subtle architectural crosshair axes
      ctx.strokeStyle = 'rgba(42, 42, 50, 0.9)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(16, cy);
      ctx.lineTo(width - 16, cy);
      ctx.moveTo(cx, 16);
      ctx.lineTo(cx, height - 16);
      ctx.stroke();

      // Flat concentric calibration ring
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.18, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(42, 42, 50, 0.95)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const rotY = timeSec * 0.32 + pointerX * 0.52;
      const rotX = 0.38 + Math.sin(timeSec * 0.2) * 0.1 + pointerY * 0.28;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const project = (px: number, py: number, pz: number) => {
        const x1 = px * cosY - pz * sinY;
        const z1 = px * sinY + pz * cosY;
        const y2 = py * cosX - z1 * sinX;
        const z2 = py * sinX + z1 * cosX;
        const scale = fov / (fov + z2 + radius * 0.85);
        return {
          sx: cx + x1 * scale,
          sy: cy + y2 * scale,
          z: z2,
          scale,
        };
      };

      // Clean wireframe latitude/orbital rings
      const ringConfigs = [
        { tiltX: 0, tiltZ: 0, scale: 1.0, useAccent: true },
        { tiltX: 0.78, tiltZ: 0.16, scale: 1.0, useAccent: false },
        { tiltX: -0.78, tiltZ: 0.42, scale: 1.0, useAccent: false },
        { tiltX: 1.32, tiltZ: -0.25, scale: 0.84, useAccent: false },
        { tiltX: 0.24, tiltZ: 1.18, scale: 0.92, useAccent: true },
      ];

      ringConfigs.forEach((cfg, ringIdx) => {
        const steps = 72;
        const cX = Math.cos(cfg.tiltX);
        const sX = Math.sin(cfg.tiltX);
        const spinZ = cfg.tiltZ + timeSec * 0.08 * (ringIdx % 2 === 0 ? 1 : -1);
        const cZ = Math.cos(spinZ);
        const sZ = Math.sin(spinZ);

        ctx.beginPath();
        for (let i = 0; i <= steps; i += 1) {
          const a = (i / steps) * Math.PI * 2;
          const wave =
            1 +
            Math.sin(a * (4 + ringIdx) + timeSec * (1.5 + ringIdx * 0.2)) *
              (0.015 + avgEnergy * (audioOnRef.current ? 0.088 : 0.06));
          const rr = radius * cfg.scale * wave;
          const rx = Math.cos(a) * rr;
          const ry = Math.sin(a) * rr;
          const yTilt = ry * cX;
          const zTilt = ry * sX;
          const xRot = rx * cZ - yTilt * sZ;
          const yRot = rx * sZ + yTilt * cZ;
          const p = project(xRot, yRot, zTilt);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }

        if (cfg.useAccent) {
          ctx.strokeStyle = `rgba(${Math.round(curAccent[0])}, ${Math.round(
            curAccent[1],
          )}, ${Math.round(curAccent[2])}, ${(0.42 + avgEnergy * 0.35) * dimFactor})`;
          ctx.lineWidth = ringIdx === 0 ? 1.4 : 1;
        } else {
          ctx.strokeStyle = `rgba(${ashRgb[0]}, ${ashRgb[1]}, ${ashRgb[2]}, ${
            0.24 * dimFactor
          })`;
          ctx.lineWidth = 0.85;
        }
        ctx.stroke();
      });

      // Equatorial radial acoustic tick vectors
      const spikeCount = 32;
      for (let i = 0; i < spikeCount; i += 1) {
        const a = (i / spikeCount) * Math.PI * 2;
        const binVal = audioOnRef.current
          ? Math.min(
              1,
              (analyser && bins.length > 0 ? (bins[i % bins.length] / 255) * 1.4 : 0) +
                0.24 +
                0.28 * (0.5 + 0.5 * Math.sin(nowSec * bpmRad + i * 0.52)),
            )
          : 0.2 + 0.18 * Math.sin(timeSec * 2.6 + i * 0.62);
        const len = radius * (0.04 + binVal * (audioOnRef.current ? 0.35 : 0.12));
        const rInner = radius * 1.03;
        const rOuter = rInner + len;
        const p1 = project(Math.cos(a) * rInner, 0, Math.sin(a) * rInner);
        const p2 = project(Math.cos(a) * rOuter, 0, Math.sin(a) * rOuter);

        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.strokeStyle =
          i % 4 === 0
            ? `rgba(${Math.round(curAccent[0])}, ${Math.round(
                curAccent[1],
              )}, ${Math.round(curAccent[2])}, ${(0.55 + binVal * 0.35) * dimFactor})`
            : `rgba(${chalkRgb[0]}, ${chalkRgb[1]}, ${chalkRgb[2]}, ${
                (0.28 + binVal * 0.3) * dimFactor
              })`;
        ctx.lineWidth = i % 4 === 0 ? 1.4 : 1;
        ctx.stroke();
      }

      // Depth-sorted crisp solid Fibonacci nodes (zero halo circles)
      const projected = SPHERE_POINTS.map((pt, idx) => {
        const binEnergy = audioOnRef.current
          ? Math.min(
              1,
              (analyser && bins.length > 0
                ? (bins[pt.band % bins.length] / 255) * 1.45
                : 0) +
                0.22 +
                0.24 * (0.5 + 0.5 * Math.sin(nowSec * bpmRad + pt.phase)),
            )
          : 0.22 + 0.18 * Math.sin(timeSec * 2.0 + pt.phase);
        const disp = 1 + binEnergy * (audioOnRef.current ? 0.28 : 0.08);
        const p = project(
          pt.x * radius * disp,
          pt.y * radius * disp,
          pt.z * radius * disp,
        );
        return {
          ...p,
          size: pt.size,
          energy: binEnergy,
          accentNode: idx % 5 === 0,
        };
      });

      projected.sort((a, b) => b.z - a.z);

      for (let i = 0; i < projected.length; i += 1) {
        const p = projected[i];
        const depthNorm = Math.max(0, Math.min(1, 0.5 - p.z / (radius * 2.1)));
        const dotRadius = Math.max(0.85, p.size * p.scale * (0.72 + p.energy * 0.55));
        const alpha = (0.18 + depthNorm * 0.78) * dimFactor;

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, dotRadius, 0, Math.PI * 2);
        if (p.accentNode) {
          ctx.fillStyle = `rgba(${Math.round(curAccent[0])}, ${Math.round(
            curAccent[1],
          )}, ${Math.round(curAccent[2])}, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(${chalkRgb[0]}, ${chalkRgb[1]}, ${chalkRgb[2]}, ${
            alpha * 0.86
          })`;
        }
        ctx.fill();
      }

      if (!reducedRef.current) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    repaintStaticRef.current = () => {
      drawFrame(lastTs || 16);
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      repaintStaticRef.current = null;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', handlePointer);
    };
  }, [analyserRef, freqBufferRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none block h-full w-full"
    />
  );
}

// ---------------------------------------------------------------------------
// Flat Micro Components
// ---------------------------------------------------------------------------

function WaveformEmblem({ accentHex }: { accentHex: string }) {
  return (
    <svg
      width="24"
      height="18"
      viewBox="0 0 24 18"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="0.5" y="6" width="3" height="6" fill="#F6F5F0" />
      <rect x="5.5" y="2.5" width="3" height="13" fill={accentHex} />
      <rect x="10.5" y="0.5" width="3" height="17" fill="#F6F5F0" />
      <rect x="15.5" y="4" width="3" height="10" fill="#9A9AA3" />
      <rect x="20.5" y="7" width="3" height="4" fill={accentHex} />
    </svg>
  );
}

function EqualizerBars({
  active,
  accentHex,
  bars = 4,
  heightClass = 'h-3.5',
}: {
  active: boolean;
  accentHex: string;
  bars?: number;
  heightClass?: string;
}) {
  const heights = [0.42, 0.9, 0.62, 0.78, 0.5, 0.95, 0.68];
  return (
    <span className={`inline-flex items-end gap-[2.5px] ${heightClass}`} aria-hidden="true">
      {Array.from({ length: bars }).map((_, idx) => {
        const baseScale = heights[idx % heights.length];
        return (
          <motion.span
            key={idx}
            className="w-[2.5px] origin-bottom"
            style={{
              height: '100%',
              backgroundColor: idx % 2 === 0 ? accentHex : '#F6F5F0',
            }}
            animate={
              active
                ? {
                    scaleY: [
                      Math.max(0.22, baseScale * 0.45),
                      Math.min(1, baseScale * 1.05),
                      0.28,
                      baseScale,
                    ],
                  }
                : { scaleY: 0.25 + (idx % 2) * 0.1 }
            }
            transition={
              active
                ? {
                    duration: 0.68 + idx * 0.11,
                    repeat: Infinity,
                    repeatType: 'mirror',
                    ease: 'easeInOut',
                  }
                : { duration: 0.25 }
            }
          />
        );
      })}
    </span>
  );
}

interface AudioReactiveEqStripProps {
  active: boolean;
  accentHex: string;
  bpm: number;
  analyserRef: React.MutableRefObject<AnalyserNode | null>;
  freqBufferRef: React.MutableRefObject<Uint8Array<ArrayBuffer>>;
  bars?: number;
  heightClass?: string;
  label?: string;
}

function getEqBarWeight(idx: number, total: number): number {
  const norm = total > 1 ? idx / (total - 1) : 0.5;
  const arch = 0.46 + 0.54 * Math.sin(norm * Math.PI);
  const notch = ((idx * 5) % 7) * 0.035;
  return Math.max(0.26, Math.min(1, arch * 0.84 + notch));
}

function AudioReactiveEqStrip({
  active,
  accentHex,
  bpm,
  analyserRef,
  freqBufferRef,
  bars = 28,
  heightClass = 'h-9',
  label = 'ESPECTRO EQ',
}: AudioReactiveEqStripProps) {
  const reducedMotion = useReducedMotion();
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const activeRef = useRef<boolean>(active);
  const bpmRef = useRef<number>(bpm);
  const reducedRef = useRef<boolean>(Boolean(reducedMotion));
  const repaintStaticRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeRef.current = active;
    if (reducedRef.current) repaintStaticRef.current?.();
  }, [active]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    reducedRef.current = Boolean(reducedMotion);
    if (reducedRef.current) repaintStaticRef.current?.();
  }, [reducedMotion]);

  useEffect(() => {
    const weights = Array.from({ length: bars }, (_, idx) =>
      getEqBarWeight(idx, bars),
    );
    const levels = weights.map((w) => (activeRef.current ? w * 0.64 : w * 0.26));

    const applyStatic = () => {
      for (let i = 0; i < bars; i += 1) {
        const el = barRefs.current[i];
        if (!el) continue;
        const level = activeRef.current
          ? Math.min(1, weights[i] * 0.78)
          : Math.max(0.14, weights[i] * 0.34);
        el.style.transform = `scaleY(${level.toFixed(3)})`;
      }
    };

    repaintStaticRef.current = applyStatic;

    if (reducedRef.current) {
      applyStatic();
      return () => {
        repaintStaticRef.current = null;
      };
    }

    let rafId = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      if (lastTs === 0) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const nowSec = ts / 1000;
      const bpmRad = Math.PI * (bpmRef.current / 60);
      const analyser = analyserRef.current;
      const bins = freqBufferRef.current;

      if (activeRef.current && analyser && bins.length > 0) {
        analyser.getByteFrequencyData(bins);
      }

      const smoothing = Math.min(1, dt * 11);

      for (let i = 0; i < bars; i += 1) {
        const el = barRefs.current[i];
        if (!el) continue;
        const weight = weights[i];
        let target: number;

        if (activeRef.current) {
          const binVal =
            analyser && bins.length > 0
              ? (bins[i % bins.length] / 255) * 1.15
              : 0;
          const wave =
            0.5 +
            0.5 *
              (0.62 * Math.sin(nowSec * bpmRad + i * 0.48) +
                0.38 * Math.sin(nowSec * bpmRad * 1.9 - i * 0.29));
          target = Math.max(
            0.18,
            Math.min(1, weight * (0.26 + wave * 0.68) + binVal * 0.65),
          );
        } else {
          const idleWave = 0.5 + 0.5 * Math.sin(nowSec * 1.55 + i * 0.44);
          target = Math.max(0.12, Math.min(0.46, weight * (0.16 + idleWave * 0.26)));
        }

        levels[i] = lerp(levels[i], target, smoothing);
        el.style.transform = `scaleY(${levels[i].toFixed(3)})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      repaintStaticRef.current = null;
      window.cancelAnimationFrame(rafId);
    };
  }, [bars, analyserRef, freqBufferRef, reducedMotion]);

  return (
    <div className="w-full" aria-hidden="true">
      <div
        className="mb-2 flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] text-[#9A9AA3]"
        style={{ fontFamily: 'var(--font-mono), monospace' }}
      >
        <span className="inline-flex items-center gap-2">
          <span
            className="h-1.5 w-1.5 shrink-0 transition-colors duration-200"
            style={{ backgroundColor: active ? accentHex : '#4A4A55' }}
          />
          {label}
        </span>
        <span
          className="tabular-nums transition-colors duration-200"
          style={{ color: active ? '#F6F5F0' : '#9A9AA3' }}
        >
          {active ? `REACTIVO · ${bpm} BPM` : `STANDBY · ${bpm} BPM`}
        </span>
      </div>

      <div
        className={`flex w-full items-end gap-[3px] border-b border-[#2A2A32] pb-[3px] ${heightClass}`}
      >
        {Array.from({ length: bars }).map((_, idx) => {
          const weight = getEqBarWeight(idx, bars);
          const staticScale = active
            ? Math.min(1, weight * 0.78)
            : Math.max(0.14, weight * 0.34);
          const isAccent = idx % 3 === 0;
          const isChalk = idx % 3 === 1;
          return (
            <span
              key={idx}
              ref={(el) => {
                barRefs.current[idx] = el;
              }}
              className="h-full flex-1 origin-bottom transition-colors duration-200"
              style={{
                backgroundColor: isAccent
                  ? accentHex
                  : isChalk
                    ? '#F6F5F0'
                    : active
                      ? '#9A9AA3'
                      : '#32323C',
                transform: `scaleY(${staticScale.toFixed(3)})`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  type?: 'button' | 'submit';
  ariaLabel?: string;
}

function MagneticButton({
  children,
  onClick,
  className = '',
  type = 'button',
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 320, damping: 22, mass: 0.3 });
  const sy = useSpring(y, { stiffness: 320, damping: 22, mass: 0.3 });

  const handleMove = (ev: React.PointerEvent<HTMLButtonElement>) => {
    if (ev.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = ev.clientX - (rect.left + rect.width / 2);
    const dy = ev.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.14);
    y.set(dy * 0.2);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.97 }}
      className={className}
    >
      {children}
    </motion.button>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export function BoxissKaraokeSite() {
  const reducedMotion = useReducedMotion();
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroStageRef,
    offset: ['start start', 'end start'],
  });
  const heroVideoY = useTransform(heroScrollProgress, [0, 1], ['0%', '14%']);
  const heroVideoScale = useTransform(heroScrollProgress, [0, 1], [1.02, 1.1]);
  const heroSphereY = useTransform(heroScrollProgress, [0, 1], [0, 14]);

  const [moodId, setMoodId] = useState<MoodId>('tokyo-red');
  const [ledIntensity, setLedIntensity] = useState<number>(85);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<SectionId>('inicio');
  const [scrolled, setScrolled] = useState(false);

  // Rooms & Booking
  const [selectedRoomId, setSelectedRoomId] = useState<RoomId>('estandar');
  const [branchId, setBranchId] = useState<BranchId>('pardo');
  const [durationHours, setDurationHours] = useState<DurationHours>(2);
  const [addNonAlcoholicPack, setAddNonAlcoholicPack] = useState(false);
  const [addCorkage, setAddCorkage] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestDay, setGuestDay] = useState('Viernes');
  const [guestSlot, setGuestSlot] = useState('20:00');
  const [formErrors, setFormErrors] = useState<{ name?: string; phone?: string }>({});
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Song Catalog & Queue
  const [activeGenre, setActiveGenre] = useState<GenreId>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [queuedIds, setQueuedIds] = useState<string[]>(['trk-01', 'trk-05', 'trk-09']);
  const [previewTrackId, setPreviewTrackId] = useState<string | null>('trk-01');

  // FAQ Accordion
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-ingreso');

  const activeMood = useMemo(() => getMood(moodId), [moodId]);
  const selectedRoom = useMemo(
    () => ROOMS.find((r) => r.id === selectedRoomId) ?? ROOMS[1],
    [selectedRoomId],
  );
  const activeBranch = useMemo(
    () => BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[0],
    [branchId],
  );
  const hoveredNavItem = useMemo(
    () => NAV_ITEMS.find((n) => n.id === hoveredNav) ?? NAV_ITEMS[0],
    [hoveredNav],
  );
  const previewMenuMood = useMemo(
    () => getMood(hoveredNavItem.previewMood),
    [hoveredNavItem.previewMood],
  );

  const filteredSongs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SONGS.filter((song) => {
      const matchesGenre = activeGenre === 'todos' || song.genre === activeGenre;
      if (!matchesGenre) return false;
      if (!q) return true;
      return (
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        song.vocalKey.toLowerCase().includes(q) ||
        song.year.includes(q)
      );
    });
  }, [activeGenre, searchQuery]);

  const queuedSongs = useMemo(
    () =>
      queuedIds
        .map((id) => SONGS.find((s) => s.id === id))
        .filter((s): s is SongTrack => Boolean(s)),
    [queuedIds],
  );
  const queuedDurationSec = useMemo(
    () => queuedSongs.reduce((acc, s) => acc + s.durationSec, 0),
    [queuedSongs],
  );

  const { audioOn, toggleAudio, analyserRef, freqBufferRef, pulseChordHint } =
    useAmbientSynth(activeMood, ledIntensity);

  // Totals
  const roomSubtotal = useMemo(
    () => Math.round(selectedRoom.hourlyRate * durationHours),
    [selectedRoom.hourlyRate, durationHours],
  );
  const extrasTotal = useMemo(
    () =>
      (addNonAlcoholicPack ? PACK_SIN_ALCOHOL_PRICE : 0) +
      (addCorkage ? DESCORCHE_PRICE : 0),
    [addNonAlcoholicPack, addCorkage],
  );
  const grandTotal = roomSubtotal + extrasTotal;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    if (reducedMotion === true) {
      video.pause();
    } else if (reducedMotion === false) {
      void video.play().catch(() => {});
    }
  }, [reducedMotion]);

  // Lock scroll & Escape handler for fullscreen dynamic menu
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const scrollToSection = useCallback((sectionId: SectionId) => {
    setMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleLoadRoomInBooking = useCallback(
    (room: RoomFormat) => {
      setSelectedRoomId(room.id);
      setBookingConfirmed(false);
      showToast(`Box ${room.name} (${room.capacityLabel}) cargado en tu reserva`);
      scrollToSection('reservar');
    },
    [scrollToSection, showToast],
  );

  const handleSelectBranchForBooking = useCallback(
    (branch: BranchId) => {
      setBranchId(branch);
      setBookingConfirmed(false);
      const found = BRANCHES.find((b) => b.id === branch);
      if (found) showToast(`${found.name} seleccionada`);
      scrollToSection('reservar');
    },
    [scrollToSection, showToast],
  );

  const toggleSongInQueue = useCallback((song: SongTrack) => {
    setQueuedIds((prev) => {
      if (prev.includes(song.id)) {
        return prev.filter((id) => id !== song.id);
      }
      return [...prev, song.id];
    });
  }, []);

  const handlePreviewSong = useCallback(
    (song: SongTrack) => {
      setPreviewTrackId((prev) => (prev === song.id ? null : song.id));
      if (audioOn) pulseChordHint();
    },
    [audioOn, pulseChordHint],
  );

  const reservationSummary = useMemo(() => {
    const extras: string[] = ['Ingreso libre de snacks/torta propia (S/ 0)'];
    if (addNonAlcoholicPack) {
      extras.push(`Pack bebidas sin alcohol (${formatSoles(PACK_SIN_ALCOHOL_PRICE)})`);
    }
    if (addCorkage) {
      extras.push(`Descorche opcional (${formatSoles(DESCORCHE_PRICE)})`);
    }
    const queueLabel =
      queuedSongs.length > 0
        ? queuedSongs.map((s) => `${s.title} — ${s.artist}`).join(', ')
        : 'Por elegir al llegar';

    return [
      'Hola Boxiss Karaoke Miraflores, quiero confirmar mi pre-reserva:',
      `Código: ${BOOKING_CODE_BASE}`,
      `Nombre: ${guestName.trim() || 'Por confirmar'}`,
      `WhatsApp: ${guestPhone.trim() || 'Por confirmar'}`,
      `Sede: ${activeBranch.name} (${activeBranch.address})`,
      `Box: ${selectedRoom.name} (${selectedRoom.capacityLabel})`,
      `Día y hora: ${guestDay} · ${guestSlot}`,
      `Duración: ${durationHours} h`,
      `Ambiente inicial: ${activeMood.name} (${ledIntensity}% LED)`,
      `Extras: ${extras.join(' | ')}`,
      `Cola precargada (${queuedSongs.length}): ${queueLabel}`,
      `Subtotal estimado: ${formatSoles(grandTotal)} (misma tarifa en feriados)`,
    ].join('\n');
  }, [
    activeBranch.address,
    activeBranch.name,
    activeMood.name,
    addCorkage,
    addNonAlcoholicPack,
    durationHours,
    grandTotal,
    guestDay,
    guestName,
    guestPhone,
    guestSlot,
    ledIntensity,
    queuedSongs,
    selectedRoom.capacityLabel,
    selectedRoom.name,
  ]);

  const handleConfirmBooking = useCallback(
    (ev: React.FormEvent<HTMLFormElement>) => {
      ev.preventDefault();
      const nextErrors: { name?: string; phone?: string } = {};
      if (guestName.trim().length < 2) {
        nextErrors.name = 'Ingresa tu nombre para registrar el box.';
      }
      if (!isValidPeruPhone(guestPhone)) {
        nextErrors.phone =
          'Ingresa un celular peruano válido (9 dígitos, empieza en 9).';
      }
      setFormErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0) return;

      setBookingConfirmed(true);
      setCopiedSummary(false);
      showToast(`Pre-reserva lista: ${BOOKING_CODE_BASE}`);
    },
    [guestName, guestPhone, showToast],
  );

  const handleCopySummary = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(reservationSummary);
      setCopiedSummary(true);
      showToast('Resumen copiado para enviar por WhatsApp');
      window.setTimeout(() => setCopiedSummary(false), 2400);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = reservationSummary;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedSummary(true);
        showToast('Resumen copiado');
        window.setTimeout(() => setCopiedSummary(false), 2400);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  }, [reservationSummary, showToast]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative min-h-screen w-full overflow-x-clip bg-[#0D0D0F] text-[#F6F5F0] selection:bg-[#F6F5F0] selection:text-[#0D0D0F]"
        style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
      >
        {/* Solid Opaque Toast Notification */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.22, ease: EASE_ARCH }}
              className="fixed bottom-20 right-4 z-[95] flex items-center gap-2.5 border border-[#2A2A32] bg-[#16161A] px-4 py-2.5 text-xs font-medium text-[#F6F5F0] sm:bottom-6 sm:right-6"
            >
              <span
                className="h-2 w-2 shrink-0"
                style={{ backgroundColor: activeMood.hex }}
              />
              <span>{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ----------------------------------------------------------------- */}
        {/* Solid Opaque Floating Capsule Header                              */}
        {/* ----------------------------------------------------------------- */}
        <header
          className={`fixed inset-x-0 top-0 z-[80] transition-colors duration-200 ${
            scrolled && !menuOpen
              ? 'border-b border-[#2A2A32] bg-[#0D0D0F]'
              : 'bg-[#0D0D0F]'
          }`}
        >
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-4 sm:h-[72px] sm:px-8">
            <button
              type="button"
              onClick={() => scrollToSection('inicio')}
              className="flex min-w-0 items-center gap-2.5 py-1 pr-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0]"
              aria-label="Boxiss Karaoke Miraflores — Ir al inicio"
            >
              <WaveformEmblem accentHex={activeMood.hex} />
              <span className="flex items-baseline gap-2 truncate">
                <span
                  className="text-base font-semibold tracking-[-0.025em] text-[#F6F5F0] sm:text-lg"
                  style={{ fontFamily: 'var(--font-space), sans-serif' }}
                >
                  BOXISS
                </span>
                <span
                  className="hidden text-[10px] uppercase tracking-[0.2em] text-[#9A9AA3] md:inline"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  MIRAFLORES
                </span>
              </span>
            </button>

            {/* Floating Opaque Capsule Cluster */}
            <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#16161A] p-1 sm:gap-2">
              {/* Optional Audio Pad Toggle (OFF by default) */}
              <button
                type="button"
                onClick={toggleAudio}
                aria-pressed={audioOn}
                aria-label={
                  audioOn
                    ? 'Desactivar audio ambiente'
                    : 'Activar audio ambiente sintetizado'
                }
                className="flex h-8 items-center gap-2 rounded-full border border-[#2A2A32] px-2.5 text-[10px] uppercase tracking-[0.14em] text-[#F6F5F0] transition-colors hover:border-[#F6F5F0]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] sm:h-9 sm:px-3"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <EqualizerBars
                  active={audioOn}
                  accentHex={activeMood.hex}
                  bars={4}
                  heightClass="h-3"
                />
                <span className="hidden sm:inline">
                  {audioOn ? 'AUDIO ON' : 'AUDIO'}
                </span>
              </button>

              {/* Magnetic Solid Primary CTA */}
              <MagneticButton
                onClick={() => scrollToSection('reservar')}
                className="group hidden h-9 items-center gap-1.5 rounded-full bg-[#F6F5F0] px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0D0D0F] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] sm:inline-flex"
              >
                <span style={{ fontFamily: 'var(--font-space), sans-serif' }}>
                  RESERVAR BOX
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </MagneticButton>

              {/* Morphing Menu Pill */}
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-controls="boxiss-fullscreen-menu"
                className="flex h-8 items-center gap-2 rounded-full border border-white/15 bg-[#0D0D0F] px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F6F5F0] transition-colors hover:border-[#F6F5F0] hover:bg-[#F6F5F0] hover:text-[#0D0D0F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] sm:h-9 sm:px-4"
                style={{ fontFamily: 'var(--font-space), sans-serif' }}
              >
                <span>{menuOpen ? 'CERRAR' : 'MENÚ'}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-2 w-2 items-center justify-center"
                >
                  {menuOpen ? (
                    <span className="h-[1.5px] w-2.5 bg-current" />
                  ) : (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: activeMood.hex }}
                    />
                  )}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* ----------------------------------------------------------------- */}
        {/* Fullscreen Dynamic Menu Overlay (All 6 items fit 1280×800)        */}
        {/* ----------------------------------------------------------------- */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="boxiss-fullscreen-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menú principal de Boxiss Karaoke"
              initial={{ clipPath: 'inset(0 0 100% 0)' }}
              animate={{ clipPath: 'inset(0 0 0% 0)' }}
              exit={{ clipPath: 'inset(0 0 100% 0)' }}
              transition={{ duration: 0.45, ease: EASE_ARCH }}
              className="fixed inset-0 z-[75] flex flex-col justify-between overflow-y-auto bg-[#0D0D0F] text-[#F6F5F0]"
            >
              <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-8 px-4 pt-20 pb-6 sm:px-8 lg:grid-cols-12 lg:gap-12">
                {/* Left: 6 Stacked Architectural Nav Rows */}
                <nav
                  aria-label="Secciones de Boxiss Karaoke"
                  className="flex flex-col lg:col-span-7"
                >
                  <p
                    className="mb-3 text-[11px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    NAVEGACIÓN · BOXISS MIRAFLORES
                  </p>
                  <ul className="flex flex-col divide-y divide-[#2A2A32] border-y border-[#2A2A32]">
                    {NAV_ITEMS.map((item, idx) => {
                      const isActive = hoveredNav === item.id;
                      const itemMood = getMood(item.previewMood);
                      return (
                        <motion.li
                          key={item.id}
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: 0.05 + idx * 0.035,
                            duration: 0.36,
                            ease: EASE_ARCH,
                          }}
                        >
                          <button
                            type="button"
                            onMouseEnter={() => setHoveredNav(item.id)}
                            onFocus={() => setHoveredNav(item.id)}
                            onClick={() => scrollToSection(item.id)}
                            className="group flex w-full flex-col gap-1 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F6F5F0] sm:flex-row sm:items-baseline sm:justify-between sm:py-3.5"
                          >
                            <span className="flex items-center gap-3 transition-transform duration-200 group-hover:translate-x-2 sm:gap-5">
                              <span
                                className="text-xs tracking-[0.14em] text-[#9A9AA3]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                {item.index}
                              </span>
                              <span
                                className="text-2xl font-semibold leading-[1.06] tracking-[-0.025em] transition-colors sm:text-4xl xl:text-[2.75rem]"
                                style={{
                                  fontFamily: 'var(--font-space), sans-serif',
                                  color: isActive ? '#F6F5F0' : '#9A9AA3',
                                }}
                              >
                                {item.label}
                              </span>
                              <span
                                aria-hidden="true"
                                className="h-2.5 w-2.5 shrink-0 transition-opacity duration-200"
                                style={{
                                  backgroundColor: itemMood.hex,
                                  opacity: isActive ? 1 : 0,
                                }}
                              />
                            </span>
                            <span
                              className="pl-7 text-[10px] uppercase tracking-[0.16em] text-[#9A9AA3] transition-colors group-hover:text-[#F6F5F0] sm:pl-0"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {item.scopeTags}
                            </span>
                          </button>
                        </motion.li>
                      );
                    })}
                  </ul>

                  <div className="mt-5 flex flex-wrap items-center gap-3 sm:hidden">
                    <button
                      type="button"
                      onClick={() => scrollToSection('reservar')}
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F6F5F0] px-5 text-xs font-semibold uppercase tracking-[0.08em] text-[#0D0D0F]"
                      style={{ fontFamily: 'var(--font-space), sans-serif' }}
                    >
                      <span>Reservar box</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('faq')}
                      className="inline-flex h-10 items-center rounded-full border border-[#2A2A32] px-4 text-xs font-medium text-[#F6F5F0]"
                    >
                      Preguntas frecuentes
                    </button>
                  </div>

                  <div className="mt-6 border border-[#2A2A32] bg-[#16161A] p-4 lg:hidden">
                    <AudioReactiveEqStrip
                      active={audioOn}
                      accentHex={activeMood.hex}
                      bpm={activeMood.suggestedBpm}
                      analyserRef={analyserRef}
                      freqBufferRef={freqBufferRef}
                      bars={18}
                      heightClass="h-7"
                      label={`EQ · ${activeMood.name.toUpperCase()}`}
                    />
                  </div>
                </nav>

                {/* Right (Desktop): Clean Live Preview — ZERO overlays on photo */}
                <div className="hidden lg:col-span-5 lg:flex lg:flex-col">
                  <div
                    className="overflow-hidden border bg-[#16161A]"
                    style={{ borderColor: previewMenuMood.hex }}
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#0D0D0F]">
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={hoveredNavItem.id}
                          src={HERO_IMAGE}
                          alt={`Vista previa ${hoveredNavItem.label} — Cabina privada Boxiss Karaoke Miraflores`}
                          initial={{ opacity: 0.4, scale: 1.03 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0.4 }}
                          transition={{ duration: 0.3, ease: EASE_ARCH }}
                          className="block h-full w-full object-cover"
                          style={{ objectPosition: hoveredNavItem.previewFocus }}
                        />
                      </AnimatePresence>
                    </div>

                    {/* Caption strip strictly BELOW photograph */}
                    <div className="border-t border-[#2A2A32] p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#9A9AA3]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          <span
                            className="h-2 w-2"
                            style={{ backgroundColor: previewMenuMood.hex }}
                          />
                          {hoveredNavItem.index} / {hoveredNavItem.label}
                        </span>
                        <span
                          className="text-[10px] uppercase tracking-[0.14em] text-[#F6F5F0]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {hoveredNavItem.previewMetric}
                        </span>
                      </div>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#F6F5F0]">
                        {hoveredNavItem.caption}
                      </p>

                      <div className="mt-4 border-t border-[#2A2A32] pt-3.5">
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <span
                            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            <span
                              className="h-2 w-2 shrink-0"
                              style={{ backgroundColor: activeMood.hex }}
                            />
                            {activeMood.name} · {previewMenuMood.kelvin}
                          </span>
                          <span
                            className="text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {previewMenuMood.dmxScene}
                          </span>
                        </div>
                        <AudioReactiveEqStrip
                          active={audioOn}
                          accentHex={activeMood.hex}
                          bpm={activeMood.suggestedBpm}
                          analyserRef={analyserRef}
                          freqBufferRef={freqBufferRef}
                          bars={22}
                          heightClass="h-8"
                          label="EQ CABINA"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Bar */}
              <div className="border-t border-[#2A2A32] bg-[#0A0A0C]">
                <div
                  className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 pb-20 text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3] sm:px-8 sm:pb-3.5"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  <span>Av. José Pardo 610 · Sótano C.C. Caracol, Miraflores</span>
                  <div className="flex items-center gap-5">
                    <button
                      type="button"
                      onClick={() => scrollToSection('faq')}
                      className="text-[#9A9AA3] transition-colors hover:text-[#F6F5F0]"
                    >
                      FAQ & Reglas
                    </button>
                    <span className="text-[#F6F5F0]">Esc para cerrar</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ----------------------------------------------------------------- */}
        {/* MAIN CONTENT — 7 Architectural Sections                           */}
        {/* ----------------------------------------------------------------- */}
        <main>
          {/* =============================================================== */}
          {/* 1. Full-Width Widescreen Cinema Stage Hero (#inicio)            */}
          {/* =============================================================== */}
          <section id="inicio" className="scroll-mt-20 bg-[#0D0D0F]">
            <div
              ref={heroStageRef}
              className="relative overflow-hidden bg-[#0D0D0F] pt-24 sm:pt-28"
            >
              {/* Widescreen Looping Ambient Background Video + Flat Matte Charcoal Scrim */}
              <motion.div
                aria-hidden="true"
                style={
                  reducedMotion
                    ? undefined
                    : { y: heroVideoY, scale: heroVideoScale }
                }
                className="pointer-events-none absolute inset-x-0 -top-[6%] h-[112%] w-full will-change-transform"
              >
                <video
                  ref={heroVideoRef}
                  src={HERO_VIDEO}
                  poster={HERO_IMAGE}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover opacity-35"
                />
              </motion.div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#0D0D0F]/55"
              />

              <div className="relative z-10 mx-auto max-w-[1440px] px-4 pb-14 sm:px-8 lg:pb-20">
              {/* Top Wide 10–12 Column Headline Band — Never Pinched */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE_ARCH }}
                className="border-b border-[#2A2A32] pb-9 lg:pb-11"
              >
                <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span
                    className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span
                      className="h-2 w-2 shrink-0"
                      style={{ backgroundColor: activeMood.hex }}
                    />
                    Estudio acústico de karaoke · Miraflores, Lima
                  </span>
                  <span
                    className="hidden h-3 w-px bg-[#2A2A32] sm:inline-block"
                    aria-hidden="true"
                  />
                  <span
                    className="text-[11px] uppercase tracking-[0.16em] text-[#F6F5F0]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Av. José Pardo 610 · C.C. Caracol
                  </span>
                </div>

                <h1
                  className="max-w-5xl text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.025em] text-[#F6F5F0] sm:text-5xl lg:text-[4.1rem] xl:text-[4.65rem]"
                  style={{ fontFamily: 'var(--font-space), sans-serif' }}
                >
                  Tu cabina privada de karaoke en Miraflores.
                </h1>

                {/* Solid mood accent rule under headline */}
                <div
                  aria-hidden="true"
                  className="mt-5 h-[3px] w-24 transition-colors duration-300"
                  style={{ backgroundColor: activeMood.hex }}
                />

                <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#9A9AA3] sm:text-lg">
                  Boxes acústicos insonorizados de 2 a 22 personas con sistema propio y{' '}
                  <strong className="font-medium text-[#F6F5F0]">
                    YouTube sin anuncios
                  </strong>
                  . Alquila desde 30 min o 1 hora con la{' '}
                  <strong className="font-medium text-[#F6F5F0]">
                    misma tarifa incluso en feriados
                  </strong>{' '}
                  e ingreso libre de snacks, tortas y pizzas.
                </p>

                {/* Controls Row: Flat Solid Mood Swatches + Crisp CTA Pair */}
                <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <p
                      className="mb-2.5 text-[10px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Escena lumínica del box
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {MOODS.map((mood) => {
                        const active = mood.id === moodId;
                        return (
                          <button
                            key={mood.id}
                            type="button"
                            onClick={() => setMoodId(mood.id)}
                            aria-pressed={active}
                            className={`inline-flex h-10 items-center gap-2.5 border px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] ${
                              active
                                ? 'bg-[#16161A] text-[#F6F5F0]'
                                : 'border-[#2A2A32] bg-[#0D0D0F] text-[#9A9AA3] hover:border-[#9A9AA3] hover:text-[#F6F5F0]'
                            }`}
                            style={{
                              borderColor: active ? mood.hex : undefined,
                              fontFamily: 'var(--font-space), sans-serif',
                            }}
                          >
                            <span
                              className="h-2.5 w-2.5 shrink-0"
                              style={{ backgroundColor: mood.hex }}
                            />
                            <span>{mood.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <MagneticButton
                      onClick={() => scrollToSection('reservar')}
                      className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-[#F6F5F0] px-6 text-xs font-semibold uppercase tracking-[0.08em] text-[#0D0D0F] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] sm:text-sm"
                    >
                      <span style={{ fontFamily: 'var(--font-space), sans-serif' }}>
                        Reservar box
                      </span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </MagneticButton>

                    <button
                      type="button"
                      onClick={() => scrollToSection('boxes')}
                      className="inline-flex h-12 items-center gap-2 rounded-full border border-[#2A2A32] bg-[#16161A] px-6 text-xs font-semibold uppercase tracking-[0.08em] text-[#F6F5F0] transition-colors hover:border-[#F6F5F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] sm:text-sm"
                      style={{ fontFamily: 'var(--font-space), sans-serif' }}
                    >
                      <span>Explorar formatos</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* Wide 12-Column Split Showcase: Unobstructed Photo + Spec Ledger & 3D Wireframe Canvas */}
              <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
                {/* lg:col-span-7 — Completely unobstructed photograph */}
                <motion.figure
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_ARCH }}
                  className="flex flex-col border border-[#2A2A32] bg-[#16161A] lg:col-span-7"
                >
                  <div className="w-full overflow-hidden bg-[#0D0D0F]">
                    <img
                      src={HERO_IMAGE}
                      alt="Box privado acústico de Boxiss Karaoke en Miraflores con sofá curvo, paneles fonoabsorbentes de nogal e iluminación arquitectónica"
                      className="block aspect-[16/10] w-full object-cover"
                    />
                  </div>
                  {/* Caption strip strictly BELOW photograph */}
                  <figcaption className="flex flex-wrap items-center justify-between gap-4 border-t border-[#2A2A32] px-5 py-4">
                    <div className="min-w-0">
                      <p
                        className="text-[10px] uppercase tracking-[0.18em] text-[#9A9AA3]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Cabina insignia · {activeBranch.address}
                      </p>
                      <p
                        className="mt-1 text-base font-semibold tracking-[-0.015em] text-[#F6F5F0]"
                        style={{ fontFamily: 'var(--font-space), sans-serif' }}
                      >
                        Box {selectedRoom.name} · {selectedRoom.capacityLabel}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span
                        className="hidden items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#9A9AA3] sm:inline-flex"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        <span
                          className="h-2 w-2"
                          style={{ backgroundColor: activeMood.hex }}
                        />
                        {activeMood.dmxScene}
                      </span>

                      <button
                        type="button"
                        onClick={toggleAudio}
                        aria-pressed={audioOn}
                        className="inline-flex h-9 items-center gap-2 border border-[#2A2A32] bg-[#0D0D0F] px-3 text-[10px] uppercase tracking-[0.14em] text-[#F6F5F0] transition-colors hover:border-[#F6F5F0]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {audioOn ? (
                          <Volume2 className="h-3.5 w-3.5" style={{ color: activeMood.hex }} />
                        ) : (
                          <VolumeX className="h-3.5 w-3.5 text-[#9A9AA3]" />
                        )}
                        <span>{audioOn ? 'PAD ON' : 'AUDIO OFF'}</span>
                      </button>
                    </div>
                  </figcaption>
                </motion.figure>

                {/* lg:col-span-5 — Acoustic Spec Ledger + Flat 3D Wireframe Canvas over Ambient Video */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.14, ease: EASE_ARCH }}
                  className="flex flex-col border border-[#2A2A32] bg-transparent lg:col-span-5"
                >
                  {/* Spec Ledger */}
                  <div className="flex items-center justify-between gap-2 border-b border-[#2A2A32] bg-[#16161A] px-5 py-4">
                    <span
                      className="text-[10px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Especificación acústica
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-[0.16em]"
                      style={{
                        fontFamily: 'var(--font-mono), monospace',
                        color: activeMood.hex === '#3B6BFF' ? '#F6F5F0' : activeMood.hex,
                      }}
                    >
                      {activeMood.kelvin}
                    </span>
                  </div>

                  <dl
                    className="divide-y divide-[#2A2A32] border-b border-[#2A2A32] bg-[#16161A] text-xs"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <div className="flex items-center justify-between gap-3 px-5 py-3">
                      <dt className="uppercase tracking-[0.12em] text-[#9A9AA3]">
                        Aislamiento
                      </dt>
                      <dd className="tabular-nums font-medium text-[#F6F5F0]">
                        -42 dB aislamiento
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 px-5 py-3">
                      <dt className="uppercase tracking-[0.12em] text-[#9A9AA3]">
                        Capacidad
                      </dt>
                      <dd className="tabular-nums font-medium text-[#F6F5F0]">
                        2–22 personas
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 px-5 py-3">
                      <dt className="uppercase tracking-[0.12em] text-[#9A9AA3]">
                        Tarifa base
                      </dt>
                      <dd className="tabular-nums font-medium text-[#F6F5F0]">
                        Desde S/ 25 / 30 min
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 px-5 py-3">
                      <dt className="uppercase tracking-[0.12em] text-[#9A9AA3]">
                        Feriados
                      </dt>
                      <dd className="font-medium text-[#F6F5F0]">
                        Misma tarifa
                      </dd>
                    </div>
                  </dl>

                  {/* Flat 60fps 3D Fibonacci Wireframe Acoustic Sphere over live widescreen video */}
                  <div className="relative h-[240px] w-full flex-1 overflow-hidden bg-transparent sm:h-[270px] lg:min-h-[240px]">
                    <motion.div
                      style={reducedMotion ? undefined : { y: heroSphereY }}
                      className="h-full w-full will-change-transform"
                    >
                      <AcousticSphereCanvas
                        mood={activeMood}
                        intensity={ledIntensity}
                        audioOn={audioOn}
                        analyserRef={analyserRef}
                        freqBufferRef={freqBufferRef}
                      />
                    </motion.div>
                  </div>

                  {/* Audio-Reactive Vertical EQ Bars Strip synced with 3D Fibonacci Sphere */}
                  <div className="border-t border-[#2A2A32] bg-[#0D0D0F] px-5 py-3.5">
                    <AudioReactiveEqStrip
                      active={audioOn}
                      accentHex={activeMood.hex}
                      bpm={activeMood.suggestedBpm}
                      analyserRef={analyserRef}
                      freqBufferRef={freqBufferRef}
                      bars={28}
                      heightClass="h-9"
                      label={`EQ ACÚSTICO · ${activeMood.dmxScene}`}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-[#2A2A32] bg-[#16161A] px-5 py-3.5">
                    <span
                      className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0"
                        style={{ backgroundColor: activeMood.hex }}
                      />
                      Esfera acústica 3D · {activeMood.suggestedBpm} BPM
                    </span>
                    <span
                      className="tabular-nums text-[10px] uppercase tracking-[0.14em] text-[#F6F5F0]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      LED {ledIntensity}%
                    </span>
                  </div>
                </motion.div>
              </div>
            </div>
            </div>

            {/* Flat Architectural Marquee Ticker */}
            <div className="overflow-hidden border-y border-[#2A2A32] bg-[#16161A] py-3.5">
              <motion.div
                className="flex w-max items-center gap-8 whitespace-nowrap text-[11px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
                animate={{ x: ['0%', '-50%'] }}
                transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
              >
                {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
                  <span key={`${item}-${idx}`} className="inline-flex items-center gap-8">
                    <span>{item}</span>
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5"
                      style={{ backgroundColor: activeMood.hex }}
                    />
                  </span>
                ))}
              </motion.div>
            </div>
          </section>

          {/* =============================================================== */}
          {/* 2. Los 4 Formatos de Box (#boxes)                               */}
          {/* =============================================================== */}
          <section
            id="boxes"
            className="scroll-mt-20 bg-[#0D0D0F] py-20 lg:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, ease: EASE_ARCH }}
                className="mb-12 flex flex-col gap-4 border-b border-[#2A2A32] pb-8 md:flex-row md:items-end md:justify-between"
              >
                <div>
                  <p
                    className="text-[11px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    02 / FORMATOS ACÚSTICOS
                  </p>
                  <h2
                    className="mt-3 text-3xl font-semibold leading-[1.06] tracking-[-0.025em] text-[#F6F5F0] sm:text-5xl"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Los 4 formatos de box
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#9A9AA3] sm:text-base">
                  Cabinas privadas con sistema propio y YouTube sin anuncios. Tarifas
                  en soles claras para 30 min, 1 hora o 2 horas, sin recargos en
                  feriados.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {ROOMS.map((room) => {
                  const isSelected = room.id === selectedRoomId;
                  return (
                    <article
                      key={room.id}
                      className={`flex flex-col justify-between border bg-[#16161A] transition-colors ${
                        isSelected ? 'border-[#F6F5F0]/45' : 'border-[#2A2A32]'
                      }`}
                    >
                      {/* Thin flat top accent stripe when selected */}
                      <div
                        className="h-[3px] w-full"
                        style={{
                          backgroundColor: isSelected ? activeMood.hex : '#2A2A32',
                        }}
                      />

                      <div className="flex flex-1 flex-col p-6 sm:p-8">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-3">
                              <span
                                className="text-[11px] tracking-[0.16em] text-[#9A9AA3]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                {room.code}
                              </span>
                              <span className="h-3 w-px bg-[#2A2A32]" aria-hidden="true" />
                              <span
                                className="text-[11px] uppercase tracking-[0.14em] text-[#9A9AA3]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                {room.areaSqm} m²
                              </span>
                            </div>
                            <h3
                              className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#F6F5F0] sm:text-3xl"
                              style={{ fontFamily: 'var(--font-space), sans-serif' }}
                            >
                              {room.name}
                            </h3>
                          </div>

                          <span
                            className="inline-flex items-center gap-1.5 border border-[#2A2A32] bg-[#0D0D0F] px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] text-[#F6F5F0]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            <Users className="h-3.5 w-3.5 text-[#9A9AA3]" />
                            {room.capacityLabel}
                          </span>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-[#9A9AA3]">
                          {room.highlight}
                        </p>

                        {/* Flat S/ Tariff Table */}
                        <div
                          className="mt-6 grid grid-cols-3 divide-x divide-[#2A2A32] border border-[#2A2A32] bg-[#0D0D0F]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          <div className="p-3.5">
                            <span className="block text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]">
                              30 min
                            </span>
                            <span className="mt-1 block tabular-nums text-base font-semibold text-[#F6F5F0] sm:text-lg">
                              {formatSoles(room.halfHourRate)}
                            </span>
                          </div>
                          <div className="p-3.5">
                            <span className="block text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]">
                              1 hora
                            </span>
                            <span className="mt-1 block tabular-nums text-base font-semibold text-[#F6F5F0] sm:text-lg">
                              {formatSoles(room.hourlyRate)}
                            </span>
                          </div>
                          <div className="p-3.5">
                            <span className="block text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]">
                              2 horas
                            </span>
                            <span className="mt-1 block tabular-nums text-base font-semibold text-[#F6F5F0] sm:text-lg">
                              {formatSoles(room.twoHourRate)}
                            </span>
                          </div>
                        </div>

                        {/* Acoustic Equipment Specs */}
                        <dl className="mt-6 grid grid-cols-1 gap-3 border-y border-[#2A2A32] py-5 text-xs sm:grid-cols-2">
                          <div className="flex items-start gap-2.5">
                            <Radio className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A9AA3]" />
                            <div>
                              <dt
                                className="text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                Microfonía
                              </dt>
                              <dd className="mt-0.5 text-[#F6F5F0]">{room.mics}</dd>
                            </div>
                          </div>
                          <div className="flex items-start gap-2.5">
                            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A9AA3]" />
                            <div>
                              <dt
                                className="text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                Aislamiento
                              </dt>
                              <dd className="mt-0.5 text-[#F6F5F0]">{room.isolation}</dd>
                            </div>
                          </div>
                          <div className="flex items-start gap-2.5">
                            <Disc3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A9AA3]" />
                            <div>
                              <dt
                                className="text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                Pantalla
                              </dt>
                              <dd className="mt-0.5 text-[#F6F5F0]">{room.display}</dd>
                            </div>
                          </div>
                          <div className="flex items-start gap-2.5">
                            <Mic2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A9AA3]" />
                            <div>
                              <dt
                                className="text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                Sistema vocal
                              </dt>
                              <dd className="mt-0.5 text-[#F6F5F0]">{room.audioSpec}</dd>
                            </div>
                          </div>
                        </dl>

                        <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {room.features.map((feat) => (
                            <li
                              key={feat}
                              className="flex items-start gap-2 text-xs leading-relaxed text-[#9A9AA3]"
                            >
                              <Check
                                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                style={{ color: '#F6F5F0' }}
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => handleLoadRoomInBooking(room)}
                            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F6F5F0] px-5 text-xs font-semibold uppercase tracking-[0.08em] text-[#0D0D0F] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0]"
                            style={{ fontFamily: 'var(--font-space), sans-serif' }}
                          >
                            <span>Cotizar este box</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>

                          <span
                            className="text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Pardo y Óvalo
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-col gap-2 border border-[#2A2A32] bg-[#16161A] px-5 py-4 text-xs leading-relaxed text-[#9A9AA3] sm:flex-row sm:items-center sm:justify-between sm:text-sm">
                <p>
                  <strong className="font-medium text-[#F6F5F0]">
                    Tarifa estable todo el año:
                  </strong>{' '}
                  el precio de tu box no cambia en feriados ni fines de semana. El bloque
                  de 30 min está disponible directo en recepción.
                </p>
                <span
                  className="shrink-0 text-[10px] uppercase tracking-[0.16em] text-[#F6F5F0]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  SNACKS LIBRES · S/ 0
                </span>
              </div>
            </div>
          </section>

          {/* =============================================================== */}
          {/* 3. Experiencia Sin Sorpresas (#experiencia)                     */}
          {/* =============================================================== */}
          <section
            id="experiencia"
            className="scroll-mt-20 border-y border-[#2A2A32] bg-[#16161A] py-20 lg:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, ease: EASE_ARCH }}
                className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
              >
                <div>
                  <p
                    className="text-[11px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    03 / SIN LETRA CHICA
                  </p>
                  <h2
                    className="mt-3 text-3xl font-semibold leading-[1.06] tracking-[-0.025em] text-[#F6F5F0] sm:text-5xl"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Experiencia sin sorpresas
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#9A9AA3] sm:text-base">
                  Cuatro reglas claras que nos diferencian en Miraflores: transparencia
                  total desde el primer minuto en cabina.
                </p>
              </motion.div>

              {/* 4 Flat Solid Pillars Separated by 1px #2A2A32 Hairlines */}
              <div className="grid grid-cols-1 divide-y divide-[#2A2A32] border border-[#2A2A32] bg-[#0D0D0F] sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
                {EXPERIENCE_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.index}
                      className="flex flex-col justify-between p-6 sm:p-7"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className="text-xs tracking-[0.16em] text-[#9A9AA3]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {pillar.index}
                          </span>
                          <Icon className="h-4 w-4 text-[#F6F5F0]" />
                        </div>

                        <div
                          aria-hidden="true"
                          className="mt-5 h-[2px] w-8"
                          style={{ backgroundColor: activeMood.hex }}
                        />

                        <h3
                          className="mt-5 text-xl font-semibold leading-[1.2] tracking-[-0.02em] text-[#F6F5F0]"
                          style={{ fontFamily: 'var(--font-space), sans-serif' }}
                        >
                          {pillar.title}
                        </h3>

                        <p className="mt-3 text-sm leading-relaxed text-[#9A9AA3]">
                          {pillar.detail}
                        </p>
                      </div>

                      <p
                        className="mt-7 border-t border-[#2A2A32] pt-4 text-[10px] uppercase tracking-[0.18em] text-[#F6F5F0]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {pillar.meta}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Lighting & Audio Calibration Bar (flat architectural console) */}
              <div className="mt-8 grid grid-cols-1 gap-6 border border-[#2A2A32] bg-[#0D0D0F] p-6 lg:grid-cols-12 lg:items-center lg:p-8">
                <div className="lg:col-span-5">
                  <p
                    className="text-[10px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Calibración en vivo · {activeMood.dmxScene}
                  </p>
                  <h3
                    className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#F6F5F0]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    {activeMood.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9A9AA3]">
                    {activeMood.description}
                  </p>
                </div>

                <div className="lg:col-span-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <label
                      htmlFor="led-dimmer"
                      className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#9A9AA3]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Intensidad de escena
                    </label>
                    <span
                      className="tabular-nums text-xs font-medium text-[#F6F5F0]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {ledIntensity}%
                    </span>
                  </div>
                  <input
                    id="led-dimmer"
                    type="range"
                    min={40}
                    max={100}
                    value={ledIntensity}
                    onChange={(ev) => setLedIntensity(Number(ev.target.value))}
                    className="h-1.5 w-full cursor-pointer appearance-none bg-[#2A2A32] accent-[#F6F5F0]"
                  />

                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {MOODS.map((mood) => {
                      const active = mood.id === moodId;
                      return (
                        <button
                          key={mood.id}
                          type="button"
                          onClick={() => setMoodId(mood.id)}
                          aria-label={`Activar escena ${mood.name}`}
                          aria-pressed={active}
                          className={`flex h-9 items-center justify-center border transition-colors ${
                            active ? 'border-[#F6F5F0]' : 'border-[#2A2A32]'
                          }`}
                          style={{ backgroundColor: mood.hex }}
                        >
                          {active && (
                            <Check
                              className="h-3.5 w-3.5"
                              style={{ color: mood.inkOnSolid }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-[#2A2A32] pt-5 lg:col-span-3 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <div
                    className="flex items-center justify-between text-[11px] text-[#9A9AA3]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>Reverb vocal</span>
                    <span className="text-[#F6F5F0]">{activeMood.reverb}</span>
                  </div>
                  <div
                    className="flex items-center justify-between text-[11px] text-[#9A9AA3]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>Temperatura</span>
                    <span className="text-[#F6F5F0]">{activeMood.kelvin}</span>
                  </div>
                  <button
                    type="button"
                    onClick={toggleAudio}
                    aria-pressed={audioOn}
                    className={`mt-1 inline-flex h-10 w-full items-center justify-center gap-2 border text-[11px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] ${
                      audioOn
                        ? 'border-[#F6F5F0] bg-[#F6F5F0] text-[#0D0D0F]'
                        : 'border-[#2A2A32] bg-[#16161A] text-[#F6F5F0] hover:border-[#F6F5F0]'
                    }`}
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {audioOn ? (
                      <Headphones className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span>{audioOn ? 'Pad ambiental ON' : 'Probar pad audio'}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* =============================================================== */}
          {/* 4. Cola Interactiva de Canciones (#canciones)                   */}
          {/* =============================================================== */}
          <section
            id="canciones"
            className="scroll-mt-20 bg-[#0D0D0F] py-20 lg:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, ease: EASE_ARCH }}
                className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
              >
                <div>
                  <p
                    className="text-[11px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    04 / CATÁLOGO & PLAYLIST
                  </p>
                  <h2
                    className="mt-3 text-3xl font-semibold leading-[1.06] tracking-[-0.025em] text-[#F6F5F0] sm:text-5xl"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Cola interactiva de canciones
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#9A9AA3] sm:text-base">
                  Explora 16 éxitos curados por género o busca por artista y tono. Tu
                  cola viaja precargada en el resumen de tu reserva.
                </p>
              </motion.div>

              {/* Search Input + Genre Filter Tabs */}
              <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-sm">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A9AA3]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(ev) => setSearchQuery(ev.target.value)}
                    placeholder="Buscar canción, artista o tono..."
                    aria-label="Buscar en el catálogo de canciones"
                    className="h-11 w-full border border-[#2A2A32] bg-[#16161A] pl-10 pr-9 text-sm text-[#F6F5F0] placeholder:text-[#9A9AA3] focus:border-[#F6F5F0] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#9A9AA3] hover:text-[#F6F5F0]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div
                  role="tablist"
                  aria-label="Géneros musicales"
                  className="flex flex-wrap gap-2"
                >
                  {GENRES.map((genre) => {
                    const active = activeGenre === genre.id;
                    return (
                      <button
                        key={genre.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveGenre(genre.id)}
                        className={`h-10 border px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] ${
                          active
                            ? 'border-[#F6F5F0] bg-[#F6F5F0] text-[#0D0D0F]'
                            : 'border-[#2A2A32] bg-[#16161A] text-[#9A9AA3] hover:border-[#9A9AA3] hover:text-[#F6F5F0]'
                        }`}
                        style={{ fontFamily: 'var(--font-space), sans-serif' }}
                      >
                        {genre.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
                {/* Left: Searchable 16-Track Catalog */}
                <div className="lg:col-span-7">
                  <div
                    className="mb-3 flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#9A9AA3]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>
                      {filteredSongs.length}{' '}
                      {filteredSongs.length === 1 ? 'resultado' : 'resultados'}
                    </span>
                    <span>Tono · BPM · Duración</span>
                  </div>

                  {filteredSongs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center border border-[#2A2A32] bg-[#16161A] px-6 py-14 text-center">
                      <Music2 className="h-7 w-7 text-[#9A9AA3]" />
                      <p
                        className="mt-3 text-base font-semibold text-[#F6F5F0]"
                        style={{ fontFamily: 'var(--font-space), sans-serif' }}
                      >
                        Sin coincidencias para &ldquo;{searchQuery}&rdquo;
                      </p>
                      <p className="mt-1 max-w-sm text-xs text-[#9A9AA3]">
                        Prueba otro artista o recuerda que en cabina tienes YouTube sin
                        anuncios para cualquier canción.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setActiveGenre('todos');
                        }}
                        className="mt-5 inline-flex h-9 items-center border border-[#2A2A32] bg-[#0D0D0F] px-4 text-xs text-[#F6F5F0] hover:border-[#F6F5F0]"
                      >
                        Ver las 16 canciones
                      </button>
                    </div>
                  ) : (
                    <div className="max-h-[560px] divide-y divide-[#2A2A32] overflow-y-auto border border-[#2A2A32] bg-[#16161A]">
                      {filteredSongs.map((song, idx) => {
                        const inQueue = queuedIds.includes(song.id);
                        const isPreviewing = previewTrackId === song.id;
                        return (
                          <div
                            key={song.id}
                            className={`flex flex-col gap-3 px-4 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                              isPreviewing ? 'bg-[#0D0D0F]' : 'hover:bg-[#0D0D0F]/60'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3.5">
                              <button
                                type="button"
                                onClick={() => handlePreviewSong(song)}
                                aria-label={
                                  isPreviewing
                                    ? `Pausar vista previa de ${song.title}`
                                    : `Previsualizar ${song.title} de ${song.artist}`
                                }
                                className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#2A2A32] bg-[#0D0D0F] text-[#F6F5F0] transition-colors hover:border-[#F6F5F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0]"
                              >
                                {isPreviewing ? (
                                  <Pause className="h-3.5 w-3.5" />
                                ) : (
                                  <Play className="h-3.5 w-3.5 translate-x-[1px]" />
                                )}
                              </button>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="tabular-nums text-[10px] text-[#9A9AA3]"
                                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                                  >
                                    {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                                  </span>
                                  <h3
                                    className="truncate text-sm font-semibold text-[#F6F5F0] sm:text-base"
                                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                                  >
                                    {song.title}
                                  </h3>
                                  {isPreviewing && (
                                    <EqualizerBars
                                      active
                                      accentHex={activeMood.hex}
                                      bars={3}
                                      heightClass="h-3"
                                    />
                                  )}
                                </div>
                                <p className="mt-0.5 truncate text-xs text-[#9A9AA3]">
                                  {song.artist} · {song.year} · Tono {song.vocalKey} ·{' '}
                                  {song.bpm} BPM
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-3 sm:justify-end">
                              <span
                                className="tabular-nums text-xs text-[#9A9AA3]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                {song.durationLabel}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleSongInQueue(song)}
                                className={`inline-flex h-9 items-center gap-1.5 border px-3 text-[11px] uppercase tracking-[0.08em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] ${
                                  inQueue
                                    ? 'border-[#F6F5F0] bg-[#F6F5F0] text-[#0D0D0F]'
                                    : 'border-[#2A2A32] bg-[#0D0D0F] text-[#F6F5F0] hover:border-[#F6F5F0]'
                                }`}
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                {inQueue ? (
                                  <>
                                    <Check className="h-3 w-3" />
                                    <span>En cola</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3 w-3" />
                                    <span>Agregar</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {previewTrackId && (
                    <div className="mt-3 flex items-center gap-3 border border-[#2A2A32] bg-[#16161A] px-4 py-3 text-xs text-[#9A9AA3]">
                      <Disc3
                        className="h-4 w-4 shrink-0 animate-spin"
                        style={{ animationDuration: '6s', color: activeMood.hex }}
                      />
                      <span className="min-w-0 truncate">
                        Referencia activa:{' '}
                        <strong className="font-medium text-[#F6F5F0]">
                          {SONGS.find((s) => s.id === previewTrackId)?.title}
                        </strong>{' '}
                        — activa el pad de audio para escuchar un pulso del acorde.
                      </span>
                    </div>
                  )}
                </div>

                {/* Right: Live Queue Panel */}
                <div className="lg:col-span-5 lg:sticky lg:top-24">
                  <div className="border border-[#2A2A32] bg-[#16161A]">
                    <div className="flex items-center justify-between gap-3 border-b border-[#2A2A32] px-5 py-4">
                      <div className="flex items-center gap-3">
                        <ListMusic className="h-5 w-5 text-[#F6F5F0]" />
                        <div>
                          <h3
                            className="text-lg font-semibold text-[#F6F5F0]"
                            style={{ fontFamily: 'var(--font-space), sans-serif' }}
                          >
                            Tu cola del box
                          </h3>
                          <p
                            className="tabular-nums text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {queuedSongs.length}{' '}
                            {queuedSongs.length === 1 ? 'canción' : 'canciones'} ·{' '}
                            {formatTotalMinutes(queuedDurationSec)}
                          </p>
                        </div>
                      </div>

                      {queuedSongs.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setQueuedIds([])}
                          className="text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3] transition-colors hover:text-[#F6F5F0]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Vaciar
                        </button>
                      )}
                    </div>

                    <div className="p-5">
                      {queuedSongs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                          <Music2 className="h-7 w-7 text-[#9A9AA3]" />
                          <p
                            className="mt-3 text-sm font-semibold text-[#F6F5F0]"
                            style={{ fontFamily: 'var(--font-space), sans-serif' }}
                          >
                            Tu lista está vacía
                          </p>
                          <p className="mt-1 max-w-xs text-xs text-[#9A9AA3]">
                            Pulsa &ldquo;Agregar&rdquo; en cualquier tema del catálogo
                            para llevarlo listo al abrir tu cabina.
                          </p>
                        </div>
                      ) : (
                        <ul className="max-h-[340px] divide-y divide-[#2A2A32] overflow-y-auto border border-[#2A2A32] bg-[#0D0D0F]">
                          {queuedSongs.map((song, idx) => (
                            <li
                              key={song.id}
                              className="flex items-center justify-between gap-3 px-4 py-3"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  className="tabular-nums text-[10px] text-[#9A9AA3]"
                                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                                >
                                  {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                                </span>
                                <div className="min-w-0">
                                  <p
                                    className="truncate text-sm font-medium text-[#F6F5F0]"
                                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                                  >
                                    {song.title}
                                  </p>
                                  <p className="truncate text-[11px] text-[#9A9AA3]">
                                    {song.artist} · {song.durationLabel}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleSongInQueue(song)}
                                aria-label={`Quitar ${song.title} de la cola`}
                                className="p-1.5 text-[#9A9AA3] transition-colors hover:text-[#F6F5F0]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          showToast(
                            `${queuedSongs.length} ${
                              queuedSongs.length === 1
                                ? 'canción lista'
                                : 'canciones listas'
                            } en tu reserva`,
                          );
                          scrollToSection('reservar');
                        }}
                        className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#F6F5F0] text-xs font-semibold uppercase tracking-[0.08em] text-[#0D0D0F] transition-opacity hover:opacity-90"
                        style={{ fontFamily: 'var(--font-space), sans-serif' }}
                      >
                        <span>Enviar cola a reserva</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =============================================================== */}
          {/* 5. Nuestras 2 Sedes en Miraflores (#sedes)                      */}
          {/* =============================================================== */}
          <section
            id="sedes"
            className="scroll-mt-20 border-y border-[#2A2A32] bg-[#16161A] py-20 lg:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, ease: EASE_ARCH }}
                className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
              >
                <div>
                  <p
                    className="text-[11px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    05 / UBICACIONES EN LIMA
                  </p>
                  <h2
                    className="mt-3 text-3xl font-semibold leading-[1.06] tracking-[-0.025em] text-[#F6F5F0] sm:text-5xl"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Nuestras 2 sedes en Miraflores
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#9A9AA3] sm:text-base">
                  Compara horarios, acceso y cantidad de boxes en ambas sedes para
                  elegir la más práctica para tu grupo.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {BRANCHES.map((branch) => {
                  const isActive = branchId === branch.id;
                  return (
                    <article
                      key={branch.id}
                      className={`flex flex-col justify-between border bg-[#0D0D0F] transition-colors ${
                        isActive ? 'border-[#F6F5F0]/45' : 'border-[#2A2A32]'
                      }`}
                    >
                      <div
                        className="h-[3px] w-full"
                        style={{
                          backgroundColor: isActive ? activeMood.hex : '#2A2A32',
                        }}
                      />

                      <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <span
                              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#9A9AA3]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              <MapPin className="h-3.5 w-3.5 text-[#F6F5F0]" />
                              {branch.code} · {branch.name}
                            </span>
                            <span
                              className="tabular-nums border border-[#2A2A32] bg-[#16161A] px-3 py-1 text-[11px] text-[#F6F5F0]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {branch.phoneDisplay}
                            </span>
                          </div>

                          <h3
                            className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-[#F6F5F0] sm:text-3xl"
                            style={{ fontFamily: 'var(--font-space), sans-serif' }}
                          >
                            {branch.address}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#9A9AA3]">
                            {branch.reference}
                          </p>

                          <dl className="mt-6 divide-y divide-[#2A2A32] border-y border-[#2A2A32] text-xs sm:text-sm">
                            <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                              <dt
                                className="text-[10px] uppercase tracking-[0.16em] text-[#9A9AA3] sm:pt-0.5"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                Horario
                              </dt>
                              <dd className="text-[#F6F5F0] sm:col-span-2">
                                {branch.hours}
                              </dd>
                            </div>
                            <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                              <dt
                                className="text-[10px] uppercase tracking-[0.16em] text-[#9A9AA3] sm:pt-0.5"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                Referencia
                              </dt>
                              <dd className="text-[#F6F5F0] sm:col-span-2">
                                {branch.transit}
                              </dd>
                            </div>
                            <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                              <dt
                                className="text-[10px] uppercase tracking-[0.16em] text-[#9A9AA3] sm:pt-0.5"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                Capacidad
                              </dt>
                              <dd className="text-[#F6F5F0] sm:col-span-2">
                                {branch.boxCount}
                              </dd>
                            </div>
                            <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                              <dt
                                className="text-[10px] uppercase tracking-[0.16em] text-[#9A9AA3] sm:pt-0.5"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                Ideal para
                              </dt>
                              <dd className="text-[#9A9AA3] sm:col-span-2">
                                {branch.bestFor}
                              </dd>
                            </div>
                          </dl>
                        </div>

                        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => handleSelectBranchForBooking(branch.id)}
                            className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-xs font-semibold uppercase tracking-[0.08em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] ${
                              isActive
                                ? 'bg-[#F6F5F0] text-[#0D0D0F]'
                                : 'border border-[#2A2A32] bg-[#16161A] text-[#F6F5F0] hover:border-[#F6F5F0]'
                            }`}
                            style={{ fontFamily: 'var(--font-space), sans-serif' }}
                          >
                            <span>
                              {isActive
                                ? `Sede activa: ${branch.name}`
                                : `Reservar en ${branch.name}`}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>

                          {isActive && (
                            <span
                              className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#F6F5F0]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              <span
                                className="h-2 w-2"
                                style={{ backgroundColor: activeMood.hex }}
                              />
                              Cargada en cotizador
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* =============================================================== */}
          {/* 6. Preguntas Frecuentes & Reglas de Cabina (#faq)               */}
          {/* =============================================================== */}
          <section id="faq" className="scroll-mt-20 bg-[#0D0D0F] py-20 lg:py-24">
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, ease: EASE_ARCH }}
                  className="lg:col-span-4"
                >
                  <p
                    className="text-[11px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    06 / REGLAS DE CABINA
                  </p>
                  <h2
                    className="mt-3 text-3xl font-semibold leading-[1.06] tracking-[-0.025em] text-[#F6F5F0] sm:text-4xl"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Preguntas frecuentes
                  </h2>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#9A9AA3]">
                    Todo lo que necesitas saber sobre ingreso de tortas y bebidas,
                    puntualidad, extensiones de tiempo y reservas para grupos.
                  </p>
                </motion.div>

                <div className="lg:col-span-8">
                  <div className="divide-y divide-[#2A2A32] border-y border-[#2A2A32]">
                    {FAQ_ITEMS.map((item, idx) => {
                      const isOpen = openFaqId === item.id;
                      const panelId = `${item.id}-panel`;
                      return (
                        <div key={item.id}>
                          <button
                            type="button"
                            onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            className="flex w-full items-start justify-between gap-4 py-5 text-left transition-colors hover:text-[#F6F5F0] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F6F5F0]"
                          >
                            <div className="min-w-0">
                              <span
                                className="text-[10px] uppercase tracking-[0.18em] text-[#9A9AA3]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                0{idx + 1} · {item.category}
                              </span>
                              <span
                                className="mt-1.5 block text-base font-semibold tracking-[-0.015em] text-[#F6F5F0] sm:text-lg"
                                style={{ fontFamily: 'var(--font-space), sans-serif' }}
                              >
                                {item.question}
                              </span>
                            </div>

                            <ChevronDown
                              className={`mt-2 h-4 w-4 shrink-0 text-[#9A9AA3] transition-transform duration-200 ${
                                isOpen ? 'rotate-180 text-[#F6F5F0]' : ''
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
                                transition={{ duration: 0.24, ease: EASE_ARCH }}
                                className="overflow-hidden"
                              >
                                <p className="max-w-2xl pb-6 text-sm leading-relaxed text-[#9A9AA3]">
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

          {/* =============================================================== */}
          {/* 7. Cotizador & Reserva de Box (#reservar)                       */}
          {/* =============================================================== */}
          <section
            id="reservar"
            className="scroll-mt-20 border-t border-[#2A2A32] bg-[#16161A] py-20 lg:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, ease: EASE_ARCH }}
                className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
              >
                <div>
                  <p
                    className="text-[11px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    07 / COTIZADOR & PRE-RESERVA
                  </p>
                  <h2
                    className="mt-3 text-3xl font-semibold leading-[1.06] tracking-[-0.025em] text-[#F6F5F0] sm:text-5xl"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Cotiza y reserva tu box
                  </h2>
                </div>

                <span
                  className="inline-flex w-fit items-center gap-2 border border-[#2A2A32] bg-[#0D0D0F] px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-[#F6F5F0]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  <span
                    className="h-2 w-2"
                    style={{ backgroundColor: activeMood.hex }}
                  />
                  Misma tarifa en feriados
                </span>
              </motion.div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
                {/* Left: Booking Form */}
                <form
                  onSubmit={handleConfirmBooking}
                  noValidate
                  className="flex flex-col gap-7 border border-[#2A2A32] bg-[#0D0D0F] p-6 sm:p-8 lg:col-span-7"
                >
                  {/* 1. Sede */}
                  <div>
                    <p
                      className="mb-3 text-[11px] uppercase tracking-[0.18em] text-[#9A9AA3]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      1. Sede en Miraflores
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {BRANCHES.map((branch) => {
                        const active = branchId === branch.id;
                        return (
                          <button
                            key={branch.id}
                            type="button"
                            onClick={() => {
                              setBranchId(branch.id);
                              setBookingConfirmed(false);
                            }}
                            aria-pressed={active}
                            className={`border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] ${
                              active
                                ? 'border-[#F6F5F0] bg-[#16161A]'
                                : 'border-[#2A2A32] bg-[#0D0D0F] hover:border-[#9A9AA3]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="text-sm font-semibold text-[#F6F5F0]"
                                style={{ fontFamily: 'var(--font-space), sans-serif' }}
                              >
                                {branch.name}
                              </span>
                              <span
                                className="h-2.5 w-2.5"
                                style={{
                                  backgroundColor: active ? activeMood.hex : '#2A2A32',
                                }}
                              />
                            </div>
                            <p className="mt-1 text-xs text-[#9A9AA3]">
                              {branch.address}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Tamaño */}
                  <div>
                    <p
                      className="mb-3 text-[11px] uppercase tracking-[0.18em] text-[#9A9AA3]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      2. Formato de box
                    </p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {ROOMS.map((room) => {
                        const active = selectedRoomId === room.id;
                        return (
                          <button
                            key={room.id}
                            type="button"
                            onClick={() => {
                              setSelectedRoomId(room.id);
                              setBookingConfirmed(false);
                            }}
                            aria-pressed={active}
                            className={`border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] ${
                              active
                                ? 'border-[#F6F5F0] bg-[#16161A]'
                                : 'border-[#2A2A32] bg-[#0D0D0F] hover:border-[#9A9AA3]'
                            }`}
                          >
                            <span
                              className="block text-sm font-semibold text-[#F6F5F0]"
                              style={{ fontFamily: 'var(--font-space), sans-serif' }}
                            >
                              {room.name}
                            </span>
                            <span
                              className="mt-0.5 block text-[10px] text-[#9A9AA3]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {room.capacityLabel}
                            </span>
                            <span
                              className="mt-2 block tabular-nums text-xs font-medium text-[#F6F5F0]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {formatSoles(room.hourlyRate)}/h
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Duración */}
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p
                        className="text-[11px] uppercase tracking-[0.18em] text-[#9A9AA3]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        3. Duración
                      </p>
                      <span
                        className="text-[10px] text-[#9A9AA3]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        ¿Solo 30 min? Disponible directo en recepción.
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                      {DURATIONS.map((d) => {
                        const active = durationHours === d.value;
                        return (
                          <button
                            key={d.value}
                            type="button"
                            onClick={() => {
                              setDurationHours(d.value);
                              setBookingConfirmed(false);
                            }}
                            aria-pressed={active}
                            className={`border px-2 py-3 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] ${
                              active
                                ? 'border-[#F6F5F0] bg-[#F6F5F0] text-[#0D0D0F]'
                                : 'border-[#2A2A32] bg-[#0D0D0F] text-[#9A9AA3] hover:border-[#9A9AA3] hover:text-[#F6F5F0]'
                            }`}
                          >
                            <span
                              className="block tabular-nums text-sm font-semibold"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {d.label}
                            </span>
                            <span
                              className="mt-0.5 block text-[9px] uppercase tracking-[0.12em] opacity-80"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {d.tag}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. Escena lumínica */}
                  <div>
                    <p
                      className="mb-3 text-[11px] uppercase tracking-[0.18em] text-[#9A9AA3]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      4. Escena lumínica al ingresar
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {MOODS.map((mood) => {
                        const active = mood.id === moodId;
                        return (
                          <button
                            key={mood.id}
                            type="button"
                            onClick={() => setMoodId(mood.id)}
                            aria-pressed={active}
                            className={`inline-flex h-10 items-center gap-2 border px-3.5 text-xs font-medium transition-colors ${
                              active
                                ? 'bg-[#16161A] text-[#F6F5F0]'
                                : 'border-[#2A2A32] bg-[#0D0D0F] text-[#9A9AA3] hover:border-[#9A9AA3] hover:text-[#F6F5F0]'
                            }`}
                            style={{
                              borderColor: active ? mood.hex : undefined,
                              fontFamily: 'var(--font-space), sans-serif',
                            }}
                          >
                            <span
                              className="h-2.5 w-2.5"
                              style={{ backgroundColor: mood.hex }}
                            />
                            {mood.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 5. Snacks y bebidas */}
                  <div>
                    <p
                      className="mb-3 text-[11px] uppercase tracking-[0.18em] text-[#9A9AA3]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      5. Snacks y bebidas
                    </p>
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-3 border border-[#2A2A32] bg-[#16161A] px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <Check className="h-4 w-4 shrink-0 text-[#F6F5F0]" />
                          <div>
                            <p
                              className="text-sm font-semibold text-[#F6F5F0]"
                              style={{ fontFamily: 'var(--font-space), sans-serif' }}
                            >
                              Traer snacks, torta o pizza propia
                            </p>
                            <p className="text-xs text-[#9A9AA3]">
                              Incluido en todas las reservas sin costo de ingreso.
                            </p>
                          </div>
                        </div>
                        <span
                          className="shrink-0 text-xs font-semibold text-[#F6F5F0]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          S/ 0
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setAddNonAlcoholicPack((prev) => !prev);
                          setBookingConfirmed(false);
                        }}
                        aria-pressed={addNonAlcoholicPack}
                        className={`flex items-center justify-between gap-3 border px-4 py-3.5 text-left transition-colors ${
                          addNonAlcoholicPack
                            ? 'border-[#F6F5F0] bg-[#16161A]'
                            : 'border-[#2A2A32] bg-[#0D0D0F] hover:border-[#9A9AA3]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center border ${
                              addNonAlcoholicPack
                                ? 'border-[#F6F5F0] bg-[#F6F5F0] text-[#0D0D0F]'
                                : 'border-[#2A2A32] text-[#9A9AA3]'
                            }`}
                          >
                            {addNonAlcoholicPack ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Plus className="h-3 w-3" />
                            )}
                          </span>
                          <div>
                            <p
                              className="text-sm font-semibold text-[#F6F5F0]"
                              style={{ fontFamily: 'var(--font-space), sans-serif' }}
                            >
                              Pack bebidas sin alcohol
                            </p>
                            <p className="text-xs text-[#9A9AA3]">
                              Mocktails, aguas y gaseosas frías al abrir cabina.
                            </p>
                          </div>
                        </div>
                        <span
                          className="shrink-0 tabular-nums text-xs font-medium text-[#F6F5F0]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          +{formatSoles(PACK_SIN_ALCOHOL_PRICE)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAddCorkage((prev) => !prev);
                          setBookingConfirmed(false);
                        }}
                        aria-pressed={addCorkage}
                        className={`flex items-center justify-between gap-3 border px-4 py-3.5 text-left transition-colors ${
                          addCorkage
                            ? 'border-[#F6F5F0] bg-[#16161A]'
                            : 'border-[#2A2A32] bg-[#0D0D0F] hover:border-[#9A9AA3]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center border ${
                              addCorkage
                                ? 'border-[#F6F5F0] bg-[#F6F5F0] text-[#0D0D0F]'
                                : 'border-[#2A2A32] text-[#9A9AA3]'
                            }`}
                          >
                            {addCorkage ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Wine className="h-3 w-3" />
                            )}
                          </span>
                          <div>
                            <p
                              className="text-sm font-semibold text-[#F6F5F0]"
                              style={{ fontFamily: 'var(--font-space), sans-serif' }}
                            >
                              Descorche opcional
                            </p>
                            <p className="text-xs text-[#9A9AA3]">
                              Servicio de cristalería y hielera para botella propia.
                            </p>
                          </div>
                        </div>
                        <span
                          className="shrink-0 tabular-nums text-xs font-medium text-[#F6F5F0]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          +{formatSoles(DESCORCHE_PRICE)}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* 6. Datos */}
                  <div className="border-t border-[#2A2A32] pt-6">
                    <p
                      className="mb-4 text-[11px] uppercase tracking-[0.18em] text-[#9A9AA3]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      6. Tus datos para coordinar
                    </p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="boxiss-name"
                          className="mb-1.5 block text-[10px] uppercase tracking-[0.16em] text-[#9A9AA3]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Nombre completo
                        </label>
                        <input
                          id="boxiss-name"
                          type="text"
                          value={guestName}
                          onChange={(ev) => {
                            setGuestName(ev.target.value);
                            if (formErrors.name) {
                              setFormErrors((p) => ({ ...p, name: undefined }));
                            }
                            setBookingConfirmed(false);
                          }}
                          placeholder="Ej. Valeria Torres"
                          className={`h-11 w-full border bg-[#16161A] px-3.5 text-sm text-[#F6F5F0] placeholder:text-[#9A9AA3]/65 focus:border-[#F6F5F0] focus:outline-none ${
                            formErrors.name ? 'border-[#FF3B30]' : 'border-[#2A2A32]'
                          }`}
                        />
                        {formErrors.name && (
                          <p className="mt-1.5 text-xs text-[#FF3B30]">
                            {formErrors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="boxiss-phone"
                          className="mb-1.5 block text-[10px] uppercase tracking-[0.16em] text-[#9A9AA3]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Celular / WhatsApp
                        </label>
                        <input
                          id="boxiss-phone"
                          type="tel"
                          value={guestPhone}
                          onChange={(ev) => {
                            setGuestPhone(ev.target.value);
                            if (formErrors.phone) {
                              setFormErrors((p) => ({ ...p, phone: undefined }));
                            }
                            setBookingConfirmed(false);
                          }}
                          placeholder="Ej. 987 654 321"
                          className={`h-11 w-full border bg-[#16161A] px-3.5 text-sm text-[#F6F5F0] placeholder:text-[#9A9AA3]/65 focus:border-[#F6F5F0] focus:outline-none ${
                            formErrors.phone ? 'border-[#FF3B30]' : 'border-[#2A2A32]'
                          }`}
                        />
                        {formErrors.phone && (
                          <p className="mt-1.5 text-xs text-[#FF3B30]">
                            {formErrors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="boxiss-day"
                          className="mb-1.5 block text-[10px] uppercase tracking-[0.16em] text-[#9A9AA3]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Día preferido
                        </label>
                        <select
                          id="boxiss-day"
                          value={guestDay}
                          onChange={(ev) => {
                            setGuestDay(ev.target.value);
                            setBookingConfirmed(false);
                          }}
                          className="h-11 w-full border border-[#2A2A32] bg-[#16161A] px-3.5 text-sm text-[#F6F5F0] focus:border-[#F6F5F0] focus:outline-none"
                        >
                          {DAYS_OPTIONS.map((day) => (
                            <option key={day} value={day}>
                              {day}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="boxiss-slot"
                          className="mb-1.5 block text-[10px] uppercase tracking-[0.16em] text-[#9A9AA3]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Hora estimada
                        </label>
                        <select
                          id="boxiss-slot"
                          value={guestSlot}
                          onChange={(ev) => {
                            setGuestSlot(ev.target.value);
                            setBookingConfirmed(false);
                          }}
                          className="h-11 w-full border border-[#2A2A32] bg-[#16161A] px-3.5 text-sm text-[#F6F5F0] focus:border-[#F6F5F0] focus:outline-none"
                        >
                          {TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot} h
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F6F5F0] text-xs font-semibold uppercase tracking-[0.08em] text-[#0D0D0F] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0] sm:text-sm"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    <span>Generar pre-reserva</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                {/* Right: Sticky Live Summary Ticket (BOX-MIR-610) */}
                <div className="lg:col-span-5 lg:sticky lg:top-24">
                  <div className="border border-[#2A2A32] bg-[#0D0D0F]">
                    <div
                      className="h-[3px] w-full transition-colors duration-200"
                      style={{ backgroundColor: activeMood.hex }}
                    />

                    <div className="p-6 sm:p-7">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#2A2A32] pb-5">
                        <div>
                          <p
                            className="text-[10px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Resumen en vivo
                          </p>
                          <h3
                            className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-[#F6F5F0]"
                            style={{ fontFamily: 'var(--font-space), sans-serif' }}
                          >
                            Box {selectedRoom.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#9A9AA3]">
                            {activeBranch.name} · {selectedRoom.capacityLabel}
                          </p>
                        </div>

                        <span
                          className="border border-[#2A2A32] bg-[#16161A] px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#F6F5F0]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {BOOKING_CODE_BASE}
                        </span>
                      </div>

                      <dl className="mt-5 space-y-3 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#9A9AA3]">
                            {selectedRoom.name} × {durationHours} h
                          </dt>
                          <dd
                            className="tabular-nums font-medium text-[#F6F5F0]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {formatSoles(roomSubtotal)}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#9A9AA3]">Escena de luz</dt>
                          <dd
                            className="inline-flex items-center gap-2 text-xs text-[#F6F5F0]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            <span
                              className="h-2 w-2"
                              style={{ backgroundColor: activeMood.hex }}
                            />
                            {activeMood.name}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#9A9AA3]">Snacks / torta propia</dt>
                          <dd
                            className="tabular-nums text-xs text-[#F6F5F0]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            S/ 0
                          </dd>
                        </div>

                        {addNonAlcoholicPack && (
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[#9A9AA3]">
                              Pack bebidas sin alcohol
                            </dt>
                            <dd
                              className="tabular-nums font-medium text-[#F6F5F0]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {formatSoles(PACK_SIN_ALCOHOL_PRICE)}
                            </dd>
                          </div>
                        )}

                        {addCorkage && (
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[#9A9AA3]">Descorche opcional</dt>
                            <dd
                              className="tabular-nums font-medium text-[#F6F5F0]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {formatSoles(DESCORCHE_PRICE)}
                            </dd>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#9A9AA3]">Cola precargada</dt>
                          <dd
                            className="tabular-nums text-xs text-[#F6F5F0]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {queuedSongs.length}{' '}
                            {queuedSongs.length === 1 ? 'tema' : 'temas'}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#9A9AA3]">Recargo feriado</dt>
                          <dd
                            className="tabular-nums text-xs text-[#F6F5F0]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            S/ 0
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-6 flex items-baseline justify-between border-t border-[#2A2A32] pt-5">
                        <span
                          className="text-[11px] uppercase tracking-[0.18em] text-[#9A9AA3]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Subtotal estimado
                        </span>
                        <span
                          className="tabular-nums text-3xl font-semibold text-[#F6F5F0]"
                          style={{ fontFamily: 'var(--font-space), sans-serif' }}
                        >
                          {formatSoles(grandTotal)}
                        </span>
                      </div>

                      <AnimatePresence mode="wait">
                        {bookingConfirmed ? (
                          <motion.div
                            key="confirmed"
                            role="status"
                            aria-live="polite"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.25, ease: EASE_ARCH }}
                            className="mt-6 border border-[#F6F5F0] bg-[#16161A] p-4"
                          >
                            <div className="flex items-center gap-2 text-[#F6F5F0]">
                              <Check className="h-4 w-4 shrink-0" />
                              <span
                                className="text-xs font-semibold uppercase tracking-[0.14em]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                Pre-reserva generada · {BOOKING_CODE_BASE}
                              </span>
                            </div>

                            <p className="mt-2 text-xs leading-relaxed text-[#9A9AA3]">
                              Lista para enviar por WhatsApp a{' '}
                              <strong className="font-medium text-[#F6F5F0]">
                                {activeBranch.name}
                              </strong>
                              . Copia el resumen y te confirmamos disponibilidad.
                            </p>

                            <pre
                              className="mt-3 max-h-44 overflow-y-auto whitespace-pre-wrap border border-[#2A2A32] bg-[#0D0D0F] p-3 text-[10px] leading-relaxed text-[#F6F5F0]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {reservationSummary}
                            </pre>

                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={handleCopySummary}
                                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-[#F6F5F0] px-4 text-xs font-semibold uppercase tracking-[0.08em] text-[#0D0D0F] transition-opacity hover:opacity-90"
                                style={{ fontFamily: 'var(--font-space), sans-serif' }}
                              >
                                {copiedSummary ? (
                                  <>
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Copiado</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5" />
                                    <span>Copiar resumen</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setBookingConfirmed(false)}
                                className="inline-flex h-10 items-center justify-center gap-1 rounded-full border border-[#2A2A32] px-4 text-[10px] uppercase tracking-[0.12em] text-[#F6F5F0] hover:border-[#F6F5F0]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                <Minus className="h-3 w-3" />
                                Editar
                              </button>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="hint"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="mt-6 border border-[#2A2A32] bg-[#16161A] p-4"
                          >
                            <div className="flex items-start gap-2.5">
                              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A9AA3]" />
                              <p className="text-xs leading-relaxed text-[#9A9AA3]">
                                Completa tu nombre y celular en el formulario para emitir
                                el ticket{' '}
                                <span
                                  className="text-[#F6F5F0]"
                                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                                >
                                  {BOOKING_CODE_BASE}
                                </span>{' '}
                                listo para enviar por WhatsApp.
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* ----------------------------------------------------------------- */}
        {/* Solid #0A0A0C Footer (pb-24 clearance for ShowcaseFloatingBar)    */}
        {/* ----------------------------------------------------------------- */}
        <footer className="border-t border-[#2A2A32] bg-[#0A0A0C] pt-14 pb-24">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
            <div className="grid grid-cols-1 gap-8 pb-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="flex items-center gap-3">
                  <WaveformEmblem accentHex={activeMood.hex} />
                  <div>
                    <p
                      className="text-base font-semibold tracking-[-0.02em] text-[#F6F5F0]"
                      style={{ fontFamily: 'var(--font-space), sans-serif' }}
                    >
                      BOXISS KARAOKE
                    </p>
                    <p
                      className="text-[10px] uppercase tracking-[0.18em] text-[#9A9AA3]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Miraflores, Lima · Boxes privados acústicos
                    </p>
                  </div>
                </div>
                <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#9A9AA3]">
                  Av. José Pardo 610 y Sótano C.C. Caracol (Óvalo Miraflores). Sesiones
                  privadas desde 30 min con YouTube sin anuncios.
                </p>
              </div>

              <div className="lg:col-span-4">
                <p
                  className="mb-3 text-[10px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Secciones
                </p>
                <div className="grid grid-cols-2 gap-y-2 text-xs text-[#9A9AA3]">
                  {NAV_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className="w-fit text-left transition-colors hover:text-[#F6F5F0]"
                    >
                      {item.label.charAt(0) + item.label.slice(1).toLowerCase()}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => scrollToSection('faq')}
                    className="w-fit text-left transition-colors hover:text-[#F6F5F0]"
                  >
                    Preguntas frecuentes
                  </button>
                </div>
              </div>

              <div className="lg:col-span-3">
                <p
                  className="mb-3 text-[10px] uppercase tracking-[0.2em] text-[#9A9AA3]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Garantías
                </p>
                <ul className="space-y-1.5 text-xs text-[#9A9AA3]">
                  <li>Ingreso libre de snacks y tortas</li>
                  <li>Misma tarifa incluso en feriados</li>
                  <li>Descorche opcional (S/ 35)</li>
                  <li>Barra con y sin alcohol</li>
                </ul>
              </div>
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2A2A32] pt-6 text-[10px] uppercase tracking-[0.14em] text-[#9A9AA3]"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              <span>Boxiss Karaoke Miraflores · Código {BOOKING_CODE_BASE}</span>
              <span>-42 dB · 2–22 personas · Desde S/ 25 / 30 min</span>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default BoxissKaraokeSite;
