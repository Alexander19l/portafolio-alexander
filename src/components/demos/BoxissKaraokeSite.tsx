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
  useSpring,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Disc3,
  Headphones,
  ListMusic,
  MapPin,
  Minus,
  Music2,
  Pause,
  Play,
  Plus,
  Radio,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  Wine,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type MoodId = 'neon-tokyo' | 'sunset-miraflores' | 'velvet-club' | 'kpop-studio';
type SectionId = 'stage' | 'boxes' | 'ambiente' | 'playlist' | 'reserva' | 'sedes';
type RoomId = 'mini-duo' | 'box-lounge' | 'studio-crew' | 'vip-stage';
type GenreId = 'rock-es' | 'pop-kpop' | 'salsa-cumbia' | 'baladas-90s';
type BranchId = 'pardo' | 'ovalo';
type DurationHours = 1 | 1.5 | 2 | 3 | 4;

interface LightingMood {
  id: MoodId;
  name: string;
  shortLabel: string;
  tagline: string;
  description: string;
  primaryHex: string;
  secondaryHex: string;
  glowHex: string;
  kelvin: string;
  dmxScene: string;
  reverb: string;
  suggestedBpm: number;
  chordHz: readonly [number, number, number, number];
  filterFreq: number;
  lfoHz: number;
  imageFilter: string;
  overlayGradient: string;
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
  hourlyRate: number;
  halfHourRate: number;
  mics: string;
  display: string;
  isolation: string;
  highlight: string;
  imagePosition: string;
  imageScale: number;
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
  bestFor: string;
  phoneDisplay: string;
}

interface SongTrack {
  id: string;
  genre: GenreId;
  title: string;
  artist: string;
  year: string;
  durationLabel: string;
  durationSec: number;
  bpm: number;
  vocalKey: string;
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
// Constants & Verified Brand Data
// ---------------------------------------------------------------------------

const HERO_IMAGE = '/images/projects/boxiss-karaoke-miraflores.webp';
const EASE_LUSION = [0.22, 1, 0.36, 1] as const;
const BOOKING_CODE_BASE = 'BOX-MIR-610';

const MOODS: readonly LightingMood[] = [
  {
    id: 'neon-tokyo',
    name: 'Neon Tokyo',
    shortLabel: 'Neon Tokyo',
    tagline: 'Índigo eléctrico y pulso cian',
    description:
      'Calibrado para sesiones de alto voltaje: tira perimetral en índigo puro, destellos cian en cabina y respuesta reactiva al beat.',
    primaryHex: '#6346FF',
    secondaryHex: '#00F0FF',
    glowHex: '#FF2E88',
    kelvin: '6500K / RGB',
    dmxScene: 'DMX-01 PULSO',
    reverb: 'Arena 1.8 s',
    suggestedBpm: 124,
    chordHz: [110, 164.81, 220, 261.63],
    filterFreq: 560,
    lfoHz: 0.24,
    imageFilter: 'contrast(1.08) saturate(1.18) brightness(0.95)',
    overlayGradient:
      'linear-gradient(135deg, rgba(99,70,255,0.28) 0%, rgba(0,240,255,0.12) 55%, rgba(255,46,136,0.16) 100%)',
  },
  {
    id: 'sunset-miraflores',
    name: 'Sunset Miraflores',
    shortLabel: 'Sunset',
    tagline: 'Atardecer cálido del Pacífico',
    description:
      'Bañado en ámbar dorado y magenta suave para previas relajadas, brindis de cumpleaños y baladas al caer la tarde.',
    primaryHex: '#FF5E62',
    secondaryHex: '#FFB84D',
    glowHex: '#FF2E88',
    kelvin: '2900K / Ámbar',
    dmxScene: 'DMX-02 COSTA',
    reverb: 'Hall cálido 1.4 s',
    suggestedBpm: 108,
    chordHz: [87.31, 130.81, 174.61, 220],
    filterFreq: 440,
    lfoHz: 0.16,
    imageFilter: 'sepia(0.28) hue-rotate(-18deg) saturate(1.38) contrast(1.06)',
    overlayGradient:
      'linear-gradient(135deg, rgba(255,94,98,0.34) 0%, rgba(255,184,77,0.18) 55%, rgba(255,46,136,0.2) 100%)',
  },
  {
    id: 'velvet-club',
    name: 'Velvet Club',
    shortLabel: 'Velvet Club',
    tagline: 'Violeta aterciopelado y baja luz',
    description:
      'Atmósfera de lounge nocturno con luz rasante magenta sobre nogal acústico y mezcla vocal íntima con cuerpo.',
    primaryHex: '#A83BFF',
    secondaryHex: '#FF2E88',
    glowHex: '#6346FF',
    kelvin: '3400K / Violeta',
    dmxScene: 'DMX-03 LOUNGE',
    reverb: 'Plate suave 1.6 s',
    suggestedBpm: 96,
    chordHz: [73.42, 110, 146.83, 174.61],
    filterFreq: 380,
    lfoHz: 0.14,
    imageFilter: 'hue-rotate(28deg) saturate(1.24) contrast(1.14) brightness(0.84)',
    overlayGradient:
      'linear-gradient(135deg, rgba(168,59,255,0.34) 0%, rgba(255,46,136,0.22) 60%, rgba(7,7,12,0.28) 100%)',
  },
  {
    id: 'kpop-studio',
    name: 'K-Pop Studio',
    shortLabel: 'K-Pop Studio',
    tagline: 'Prisma cian y escenario láser',
    description:
      'Iluminación de set de grabación en cian ácido y rosa láser, nitidez extra para coreografías, duetos y video en vivo.',
    primaryHex: '#00F0FF',
    secondaryHex: '#FF4DD2',
    glowHex: '#6346FF',
    kelvin: '5600K / Prisma',
    dmxScene: 'DMX-04 STAGE',
    reverb: 'Studio tight 1.1 s',
    suggestedBpm: 128,
    chordHz: [98, 146.83, 196, 246.94],
    filterFreq: 680,
    lfoHz: 0.32,
    imageFilter: 'hue-rotate(-24deg) saturate(1.32) contrast(1.12) brightness(1.02)',
    overlayGradient:
      'linear-gradient(135deg, rgba(0,240,255,0.26) 0%, rgba(255,77,210,0.22) 60%, rgba(99,70,255,0.2) 100%)',
  },
];

const NAV_ITEMS: readonly NavMenuItem[] = [
  {
    id: 'stage',
    index: '01',
    label: 'STAGE',
    scopeTags: 'audio • 3d • boxes • miraflores',
    caption: 'Tu cabina privada insonorizada en el corazón de Miraflores.',
    previewMood: 'neon-tokyo',
    previewFocus: '50% 50%',
    previewMetric: '-42 dB AISLAMIENTO',
  },
  {
    id: 'boxes',
    index: '02',
    label: 'BOXES',
    scopeTags: 'mini duo • lounge • crew • vip',
    caption: '4 formatos acústicos de 2 a 22 personas, desde 30 min o 1 hora.',
    previewMood: 'velvet-club',
    previewFocus: '35% 58%',
    previewMetric: '2 — 22 PERSONAS',
  },
  {
    id: 'ambiente',
    index: '03',
    label: 'AMBIENTE',
    scopeTags: 'dmx • escenas • audio en vivo',
    caption: 'Controla el color perimetral, el dimmer LED y el pad ambiental.',
    previewMood: 'kpop-studio',
    previewFocus: '64% 42%',
    previewMetric: '4 ESCENAS RGB',
  },
  {
    id: 'playlist',
    index: '04',
    label: 'PLAYLIST',
    scopeTags: 'youtube sin anuncios • cola previa',
    caption: 'Arma tu lista antes de llegar: rock, K-pop, salsa y baladas.',
    previewMood: 'sunset-miraflores',
    previewFocus: '50% 62%',
    previewMetric: '16 HITS CURADOS',
  },
  {
    id: 'reserva',
    index: '05',
    label: 'RESERVA',
    scopeTags: 'tarifa estable • feriados • snacks libres',
    caption: 'Calcula tu box al instante con misma tarifa incluso en feriados.',
    previewMood: 'neon-tokyo',
    previewFocus: '48% 55%',
    previewMetric: 'BOX-MIR-610',
  },
  {
    id: 'sedes',
    index: '06',
    label: 'SEDES',
    scopeTags: 'pardo 610 • c.c. caracol • lima',
    caption: 'Dos sedes reales en Miraflores listas para tu próxima sesión.',
    previewMood: 'velvet-club',
    previewFocus: '55% 48%',
    previewMetric: '2 SEDES ACTIVAS',
  },
];

const ROOMS: readonly RoomFormat[] = [
  {
    id: 'mini-duo',
    code: 'BX-01',
    name: 'Mini Duo',
    capacityLabel: '2–4 pax',
    minPax: 2,
    maxPax: 4,
    areaSqm: 12,
    hourlyRate: 45,
    halfHourRate: 25,
    mics: '2 mic. UHF inalámbricos',
    display: 'Pantalla 55" 4K',
    isolation: '-38 dB panelado acústico',
    highlight: 'Ideal para citas, ensayos vocales o duetos rápidos desde 30 min.',
    imagePosition: '42% 62%',
    imageScale: 1.18,
    features: [
      'Sistema propio Boxiss + YouTube sin anuncios',
      'Panel de escenas LED desde la mesa',
      'Ingreso libre de snacks y bebidas personales',
      'Tarifa estable de lunes a domingo y feriados',
    ],
  },
  {
    id: 'box-lounge',
    code: 'BX-02',
    name: 'Box Lounge',
    capacityLabel: '5–8 pax',
    minPax: 5,
    maxPax: 8,
    areaSqm: 20,
    hourlyRate: 75,
    halfHourRate: 40,
    mics: '3 mic. UHF con anti-feedback',
    display: 'Pantalla 65" 4K',
    isolation: '-42 dB doble cámara',
    highlight: 'Nuestro formato favorito para grupos de amigos y after-office.',
    imagePosition: '50% 52%',
    imageScale: 1.05,
    features: [
      'Sofá curvo de terciopelo con mesa de piedra',
      'Mezclador digital vocal con eco y pitch control',
      'Ingreso libre de tortas, pizzas y snacks',
      'Acceso directo a barra con y sin alcohol',
    ],
  },
  {
    id: 'studio-crew',
    code: 'BX-03',
    name: 'Studio Crew',
    capacityLabel: '9–14 pax',
    minPax: 9,
    maxPax: 14,
    areaSqm: 30,
    hourlyRate: 115,
    halfHourRate: 60,
    mics: '4 mic. UHF pro',
    display: 'Pantalla 75" 4K',
    isolation: '-44 dB estudio flotante',
    highlight: 'Espacio amplio para cumpleaños, despedidas y equipos creativos.',
    imagePosition: '58% 48%',
    imageScale: 1.02,
    features: [
      'Subwoofer dedicado de 15" y monitores laterales',
      'Consola rápida para encolar canciones desde el celular',
      'Mesa extendida para tortas, piqueos o pizzas',
      'Descorche opcional con hielo y cristalería lista',
    ],
  },
  {
    id: 'vip-stage',
    code: 'BX-04',
    name: 'VIP Stage',
    capacityLabel: '15–22 pax',
    minPax: 15,
    maxPax: 22,
    areaSqm: 46,
    hourlyRate: 165,
    halfHourRate: 85,
    mics: '6 mic. UHF + 2 de mano extra',
    display: 'Doble pantalla 75" 4K + monitor',
    isolation: '-46 dB acústica de cabina',
    highlight: 'La sala insignia con escenario perimetral para celebrar en grande.',
    imagePosition: '50% 45%',
    imageScale: 1.0,
    features: [
      'Escenas DMX sincronizadas con el ritmo vocal',
      'Atención prioritaria de barra con y sin alcohol',
      'Capacidad cómoda para torta, catering o snacks propios',
      'Misma tarifa plana en feriados y fechas especiales',
    ],
  },
];

const BRANCHES: readonly BranchInfo[] = [
  {
    id: 'pardo',
    code: 'MIR-01',
    name: 'Sede Pardo',
    address: 'Av. José Pardo 610, Miraflores',
    reference: 'A dos cuadras del Parque Kennedy, frente al corredor comercial.',
    hours: 'Lun–Jue 14:00–00:30 · Vie–Sáb 13:00–02:30 · Dom 14:00–23:30',
    transit: 'Paradero Pardo · Estacionamientos cercanos',
    bestFor: 'Grupos grandes, Studio Crew y celebraciones con torta propia.',
    phoneDisplay: '+51 1 610 4820',
  },
  {
    id: 'ovalo',
    code: 'MIR-02',
    name: 'Sede Óvalo Miraflores',
    address: 'Sótano C.C. Caracol, Óvalo Miraflores',
    reference: 'Acceso directo por el ingreso principal del centro comercial.',
    hours: 'Lun–Jue 14:00–00:00 · Vie–Sáb 13:00–02:00 · Dom 14:00–23:00',
    transit: 'Óvalo Miraflores · Metropolitano y Av. Larco',
    bestFor: 'Sesiones espontáneas desde 30 min, Mini Duo y after-office.',
    phoneDisplay: '+51 1 610 4895',
  },
];

const GENRES: readonly { id: GenreId; label: string; badge: string }[] = [
  { id: 'rock-es', label: 'Rock en español', badge: '4 tracks' },
  { id: 'pop-kpop', label: 'Pop & K-Pop', badge: '4 tracks' },
  { id: 'salsa-cumbia', label: 'Salsa & Cumbia', badge: '4 tracks' },
  { id: 'baladas-90s', label: 'Baladas 90s', badge: '4 tracks' },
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

const TIME_SLOTS: readonly string[] = [
  '16:00',
  '18:00',
  '20:00',
  '21:30',
  '23:00',
];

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
      size: 1.2 + ((i * 7) % 10) * 0.16,
      band: i % 16,
    });
  }
  return pts;
}

const SPHERE_POINTS: readonly SpherePoint[] = buildSpherePoints(148);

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
        // Ignore already-closed contexts during teardown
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
        // Ignore
      }
      nodesRef.current = null;
      analyserRef.current = null;
    };
  }, []);

  return { audioOn, toggleAudio, analyserRef, freqBufferRef, pulseChordHint };
}

// ---------------------------------------------------------------------------
// Interactive 3D Acoustic Sphere / Wave Canvas (HTML5 Canvas 2D, zero WebGL)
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
    let scrollNorm = 0;

    let curPrimary = hexToRgb(moodRef.current.primaryHex);
    let curSecondary = hexToRgb(moodRef.current.secondaryHex);
    let curGlow = hexToRgb(moodRef.current.glowHex);

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = w;
      height = h;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handlePointer = (ev: PointerEvent) => {
      const nx = (ev.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (ev.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerTargetX = nx;
      pointerTargetY = ny;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      scrollNorm = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    resize();
    handleScroll();

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('pointermove', handlePointer, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    const drawFrame = (ts: number) => {
      if (lastTs === 0) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (!reducedRef.current) {
        timeSec += dt * (audioOnRef.current ? 1.35 : 0.92);
      }

      // Smoothly interpolate active lighting mood colors
      const tPrimary = hexToRgb(moodRef.current.primaryHex);
      const tSecondary = hexToRgb(moodRef.current.secondaryHex);
      const tGlow = hexToRgb(moodRef.current.glowHex);
      const colorStep = reducedRef.current ? 1 : Math.min(1, dt * 4.5);
      curPrimary = [
        lerp(curPrimary[0], tPrimary[0], colorStep),
        lerp(curPrimary[1], tPrimary[1], colorStep),
        lerp(curPrimary[2], tPrimary[2], colorStep),
      ];
      curSecondary = [
        lerp(curSecondary[0], tSecondary[0], colorStep),
        lerp(curSecondary[1], tSecondary[1], colorStep),
        lerp(curSecondary[2], tSecondary[2], colorStep),
      ];
      curGlow = [
        lerp(curGlow[0], tGlow[0], colorStep),
        lerp(curGlow[1], tGlow[1], colorStep),
        lerp(curGlow[2], tGlow[2], colorStep),
      ];

      pointerX = lerp(pointerX, pointerTargetX, 0.06);
      pointerY = lerp(pointerY, pointerTargetY, 0.06);

      // Compute acoustic energy (live AnalyserNode when audio pad ON)
      let avgEnergy = 0.22 + 0.08 * Math.sin(timeSec * 1.4);
      const analyser = analyserRef.current;
      const bins = freqBufferRef.current;
      if (audioOnRef.current && analyser && bins.length > 0) {
        analyser.getByteFrequencyData(bins);
        let sum = 0;
        for (let i = 0; i < bins.length; i += 1) {
          sum += bins[i];
        }
        avgEnergy = 0.18 + (sum / (bins.length * 255)) * 1.15;
      }

      const dimFactor = 0.42 + (intensityRef.current / 100) * 0.58;
      const cx = width * (width < 768 ? 0.5 : 0.62) + pointerX * 26;
      const cy = height * (width < 768 ? 0.32 : 0.48) + pointerY * 18 - scrollNorm * 32;
      const baseRadius = Math.min(width, height) * (width < 768 ? 0.34 : 0.37);
      const radius = baseRadius * (1 + avgEnergy * 0.14);
      const fov = radius * 3.4;

      ctx.clearRect(0, 0, width, height);

      // Radial stage glow aura behind 3D sphere
      const aura = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius * 1.9);
      aura.addColorStop(
        0,
        `rgba(${Math.round(curPrimary[0])}, ${Math.round(curPrimary[1])}, ${Math.round(
          curPrimary[2],
        )}, ${0.28 * dimFactor})`,
      );
      aura.addColorStop(
        0.48,
        `rgba(${Math.round(curGlow[0])}, ${Math.round(curGlow[1])}, ${Math.round(
          curGlow[2],
        )}, ${0.12 * dimFactor})`,
      );
      aura.addColorStop(1, 'rgba(7, 7, 12, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      const rotY = timeSec * 0.28 + pointerX * 0.48 + scrollNorm * 1.8;
      const rotX = 0.36 + Math.sin(timeSec * 0.21) * 0.12 + pointerY * 0.32;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const project = (px: number, py: number, pz: number) => {
        const x1 = px * cosY - pz * sinY;
        const z1 = px * sinY + pz * cosY;
        const y2 = py * cosX - z1 * sinX;
        const z2 = py * sinX + z1 * cosX;
        const scale = fov / (fov + z2 + radius * 0.9);
        return {
          sx: cx + x1 * scale,
          sy: cy + y2 * scale,
          z: z2,
          scale,
        };
      };

      // Draw pulsating harmonic latitude & orbital rings
      const ringConfigs = [
        { tiltX: 0, tiltZ: 0, scale: 1.04, mix: 0 },
        { tiltX: 0.72, tiltZ: 0.2, scale: 1.18, mix: 0.5 },
        { tiltX: -0.68, tiltZ: 0.48, scale: 1.28, mix: 1 },
        { tiltX: 1.15, tiltZ: -0.35, scale: 0.86, mix: 0.25 },
        { tiltX: 0.25, tiltZ: 1.18, scale: 0.94, mix: 0.75 },
      ];

      ringConfigs.forEach((cfg, ringIdx) => {
        const steps = 84;
        const cX = Math.cos(cfg.tiltX);
        const sX = Math.sin(cfg.tiltX);
        const cZ = Math.cos(cfg.tiltZ + timeSec * 0.08 * (ringIdx % 2 === 0 ? 1 : -1));
        const sZ = Math.sin(cfg.tiltZ + timeSec * 0.08 * (ringIdx % 2 === 0 ? 1 : -1));

        ctx.beginPath();
        for (let i = 0; i <= steps; i += 1) {
          const a = (i / steps) * Math.PI * 2;
          const wave =
            1 +
            Math.sin(a * (4 + ringIdx) + timeSec * (1.8 + ringIdx * 0.2)) *
              (0.03 + avgEnergy * 0.09);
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

        const rCol = Math.round(lerp(curPrimary[0], curSecondary[0], cfg.mix));
        const gCol = Math.round(lerp(curPrimary[1], curSecondary[1], cfg.mix));
        const bCol = Math.round(lerp(curPrimary[2], curSecondary[2], cfg.mix));
        ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${(0.22 + avgEnergy * 0.28) * dimFactor})`;
        ctx.lineWidth = ringIdx === 0 ? 1.5 : 1.0;
        ctx.stroke();
      });

      // Radial acoustic equalizer spikes along equatorial plane
      const spikeCount = 36;
      for (let i = 0; i < spikeCount; i += 1) {
        const a = (i / spikeCount) * Math.PI * 2;
        const binVal =
          audioOnRef.current && analyser
            ? bins[i % bins.length] / 255
            : 0.25 + 0.22 * Math.sin(timeSec * 3.1 + i * 0.55);
        const len = radius * (0.06 + binVal * (audioOnRef.current ? 0.36 : 0.18));
        const rInner = radius * 1.03;
        const rOuter = rInner + len;
        const p1 = project(Math.cos(a) * rInner, 0, Math.sin(a) * rInner);
        const p2 = project(Math.cos(a) * rOuter, 0, Math.sin(a) * rOuter);

        const mix = i / spikeCount;
        const rCol = Math.round(lerp(curSecondary[0], curGlow[0], mix));
        const gCol = Math.round(lerp(curSecondary[1], curGlow[1], mix));
        const bCol = Math.round(lerp(curSecondary[2], curGlow[2], mix));
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${(0.35 + binVal * 0.48) * dimFactor})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Project Fibonacci sphere acoustic particles & subtle depth sort
      const projected = SPHERE_POINTS.map((pt) => {
        const binEnergy =
          audioOnRef.current && analyser
            ? bins[pt.band % bins.length] / 255
            : 0.28 + 0.22 * Math.sin(timeSec * 2.2 + pt.phase);
        const disp = 1 + binEnergy * (audioOnRef.current ? 0.28 : 0.12);
        const p = project(pt.x * radius * disp, pt.y * radius * disp, pt.z * radius * disp);
        return {
          ...p,
          size: pt.size,
          phase: pt.phase,
          energy: binEnergy,
        };
      });

      projected.sort((a, b) => b.z - a.z);

      for (let i = 0; i < projected.length; i += 1) {
        const p = projected[i];
        const depthNorm = Math.max(0, Math.min(1, 0.5 - p.z / (radius * 2.2)));
        const dotRadius = Math.max(0.7, p.size * p.scale * (0.75 + p.energy * 0.9));
        const mix = (p.phase / (Math.PI * 2) + depthNorm * 0.4) % 1;
        const rCol = Math.round(lerp(curPrimary[0], curSecondary[0], mix));
        const gCol = Math.round(lerp(curPrimary[1], curSecondary[1], mix));
        const bCol = Math.round(lerp(curPrimary[2], curSecondary[2], mix));
        const alpha = (0.16 + depthNorm * 0.72) * dimFactor;

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, dotRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha})`;
        ctx.fill();

        if (depthNorm > 0.7 && p.energy > 0.36) {
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, dotRadius * 2.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${Math.round(curGlow[0])}, ${Math.round(
            curGlow[1],
          )}, ${Math.round(curGlow[2])}, ${0.09 * dimFactor})`;
          ctx.fill();
        }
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
      window.removeEventListener('scroll', handleScroll);
    };
  }, [analyserRef, freqBufferRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full block"
    />
  );
}

// ---------------------------------------------------------------------------
// Subtle Desktop Magnetic Cursor (pointer: fine only)
// ---------------------------------------------------------------------------

function MagneticCursor({ accentHex }: { accentHex: string }) {
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-120);
  const mouseY = useMotionValue(-120);
  const ringX = useSpring(mouseX, { stiffness: 280, damping: 26, mass: 0.45 });
  const ringY = useSpring(mouseY, { stiffness: 280, damping: 26, mass: 0.45 });

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (ev: PointerEvent) => {
      mouseX.set(ev.clientX);
      mouseY.set(ev.clientY);
      setVisible(true);
    };

    const handleOver = (ev: PointerEvent) => {
      const target = ev.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest('a, button, input, select, [data-cursor="magnetic"]');
      setHovering(Boolean(interactive));
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerover', handleOver, { passive: true });
    document.documentElement.addEventListener('pointerleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerover', handleOver);
      document.documentElement.removeEventListener('pointerleave', handleLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[120] hidden rounded-full border md:block mix-blend-screen"
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
          borderColor: hovering ? accentHex : 'rgba(242,244,255,0.45)',
          boxShadow: hovering ? `0 0 18px ${accentHex}66` : 'none',
        }}
        animate={{
          width: hovering ? 46 : 28,
          height: hovering ? 46 : 28,
          opacity: visible ? 1 : 0,
        }}
        transition={{ duration: 0.22, ease: EASE_LUSION }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[121] hidden h-1.5 w-1.5 rounded-full md:block"
        style={{
          x: mouseX,
          y: mouseY,
          translateX: '-50%',
          translateY: '-50%',
          backgroundColor: hovering ? accentHex : '#F2F4FF',
        }}
        animate={{ opacity: visible ? 1 : 0, scale: hovering ? 0.65 : 1 }}
        transition={{ duration: 0.16 }}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// Micro Components
// ---------------------------------------------------------------------------

function WaveformEmblem({ accentHex }: { accentHex: string }) {
  return (
    <svg
      width="26"
      height="20"
      viewBox="0 0 26 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="1" y="7" width="3" height="6" rx="1.5" fill="#F2F4FF" />
      <rect x="6" y="3" width="3" height="14" rx="1.5" fill={accentHex} />
      <rect x="11.5" y="1" width="3" height="18" rx="1.5" fill="#F2F4FF" />
      <rect x="17" y="4.5" width="3" height="11" rx="1.5" fill="#00F0FF" />
      <rect x="22" y="7.5" width="3" height="5" rx="1.5" fill="#FF2E88" />
    </svg>
  );
}

function EqualizerBars({
  active,
  accentHex,
  secondaryHex,
  bars = 4,
  heightClass = 'h-3.5',
}: {
  active: boolean;
  accentHex: string;
  secondaryHex: string;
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
            className="w-[2.5px] rounded-full origin-bottom"
            style={{
              height: '100%',
              backgroundColor: idx % 2 === 0 ? accentHex : secondaryHex,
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

interface MagneticPillButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  accentBg?: string;
  type?: 'button' | 'submit';
  ariaLabel?: string;
}

function MagneticPillButton({
  children,
  onClick,
  className = '',
  accentBg,
  type = 'button',
  ariaLabel,
}: MagneticPillButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 320, damping: 20, mass: 0.3 });
  const sy = useSpring(y, { stiffness: 320, damping: 20, mass: 0.3 });

  const handleMove = (ev: React.PointerEvent<HTMLButtonElement>) => {
    if (ev.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = ev.clientX - (rect.left + rect.width / 2);
    const dy = ev.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.18);
    y.set(dy * 0.24);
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
      style={{ x: sx, y: sy, backgroundColor: accentBg }}
      whileTap={{ scale: 0.96 }}
      data-cursor="magnetic"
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
  const [moodId, setMoodId] = useState<MoodId>('neon-tokyo');
  const [ledIntensity, setLedIntensity] = useState<number>(85);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<SectionId>('stage');
  const [scrolled, setScrolled] = useState(false);

  // Rooms & Booking
  const [selectedRoomId, setSelectedRoomId] = useState<RoomId>('box-lounge');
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

  // Playlist Queue
  const [activeGenre, setActiveGenre] = useState<GenreId>('rock-es');
  const [queuedIds, setQueuedIds] = useState<string[]>(['trk-01', 'trk-05']);
  const [previewTrackId, setPreviewTrackId] = useState<string | null>('trk-01');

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
  const genreSongs = useMemo(
    () => SONGS.filter((s) => s.genre === activeGenre),
    [activeGenre],
  );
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

  // Helpers
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock scroll & Escape handler for full-screen Lusion menu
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
      showToast(`${room.name} (${room.capacityLabel}) cargado en tu reserva`);
      scrollToSection('reserva');
    },
    [scrollToSection, showToast],
  );

  const handleSelectBranchForBooking = useCallback(
    (branch: BranchId) => {
      setBranchId(branch);
      setBookingConfirmed(false);
      const found = BRANCHES.find((b) => b.id === branch);
      if (found) showToast(`${found.name} seleccionada`);
      scrollToSection('reserva');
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
      `Hola Boxiss Karaoke Miraflores, quiero confirmar mi pre-reserva:`,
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
        nextErrors.phone = 'Ingresa un celular peruano válido (9 dígitos, empieza en 9).';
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

  const photoOpacity = 0.55 + (ledIntensity / 100) * 0.45;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative min-h-screen w-full overflow-x-clip bg-[#07070C] text-[#F2F4FF] font-dm-sans selection:bg-[#6346FF] selection:text-[#F2F4FF]"
      >
        {/* Subtle Film Grain & Accent Ambient Edge */}
        <div
          aria-hidden="true"
          className="film-grain pointer-events-none fixed inset-0 z-[2] opacity-[0.14]"
        />

        {/* Desktop Custom Magnetic Cursor */}
        <MagneticCursor accentHex={activeMood.secondaryHex} />

        {/* Subtle Floating Toast Notification */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={{ duration: 0.25, ease: EASE_LUSION }}
              className="fixed bottom-20 right-4 z-[95] flex items-center gap-2.5 rounded-full border border-white/15 bg-[#11111B]/95 px-4 py-2.5 text-xs font-medium text-[#F2F4FF] shadow-2xl backdrop-blur-xl sm:bottom-6 sm:right-6"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: activeMood.secondaryHex }}
              />
              <span>{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ----------------------------------------------------------------- */}
        {/* Floating Minimal Header (Exact Lusion.co Grammar)                 */}
        {/* ----------------------------------------------------------------- */}
        <header
          className={`fixed inset-x-0 top-0 z-[80] transition-all duration-300 ${
            scrolled && !menuOpen
              ? 'bg-[#07070C]/75 backdrop-blur-xl border-b border-white/[0.06]'
              : 'bg-transparent'
          }`}
        >
          <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between gap-2 px-4 sm:h-20 sm:px-8">
            {/* Left minimal emblem + BOXISS */}
            <button
              type="button"
              onClick={() => scrollToSection('stage')}
              data-cursor="magnetic"
              className="group flex items-center gap-2.5 rounded-full py-1.5 pr-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF]"
              aria-label="Boxiss Karaoke Miraflores — Ir al inicio"
            >
              <WaveformEmblem accentHex={activeMood.primaryHex} />
              <span className="flex items-baseline gap-2">
                <span className="font-syne text-lg font-extrabold tracking-[-0.03em] text-[#F2F4FF] sm:text-xl">
                  BOXISS
                </span>
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2F4FF]/55 md:inline">
                  MIRAFLORES
                </span>
              </span>
            </button>

            {/* Right capsule cluster */}
            <div className="flex items-center gap-1.5 rounded-full border border-white/12 bg-[#11111B]/72 p-1.5 backdrop-blur-xl sm:gap-2">
              {/* 1. Ambient Audio Pulse Button */}
              <button
                type="button"
                onClick={toggleAudio}
                aria-pressed={audioOn}
                aria-label={
                  audioOn
                    ? 'Desactivar audio ambiente'
                    : 'Activar audio ambiente sintetizado'
                }
                data-cursor="magnetic"
                className="flex h-9 items-center gap-2 rounded-full border border-white/10 px-2.5 text-[11px] font-mono uppercase tracking-[0.12em] text-[#F2F4FF] transition hover:border-white/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF] sm:px-3"
              >
                <EqualizerBars
                  active={audioOn}
                  accentHex={activeMood.secondaryHex}
                  secondaryHex={activeMood.glowHex}
                  bars={4}
                  heightClass="h-3"
                />
                <span className="hidden sm:inline">{audioOn ? 'ON' : 'OFF'}</span>
              </button>

              {/* 2. Magnetic Pill CTA */}
              <MagneticPillButton
                onClick={() => scrollToSection('reserva')}
                className="group relative hidden h-9 items-center gap-1.5 overflow-hidden rounded-full bg-[#F2F4FF] px-4 text-[11px] font-space font-semibold uppercase tracking-[0.08em] text-[#07070C] transition-colors duration-300 hover:bg-[#00F0FF] sm:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF]"
              >
                <span>RESERVAR BOX</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
              </MagneticPillButton>

              {/* 3. Morphing Menu Pill */}
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-controls="boxiss-fullscreen-menu"
                data-cursor="magnetic"
                className="flex h-9 items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-3.5 text-[11px] font-space font-semibold uppercase tracking-[0.12em] text-[#F2F4FF] transition-all duration-300 hover:bg-[#F2F4FF] hover:text-[#07070C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF] sm:px-4"
              >
                <span>{menuOpen ? 'CERRAR' : 'MENÚ'}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-2 w-2 items-center justify-center transition-all"
                >
                  {menuOpen ? (
                    <span className="h-[1.5px] w-2.5 bg-current" />
                  ) : (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: activeMood.secondaryHex }}
                    />
                  )}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* ----------------------------------------------------------------- */}
        {/* Full-Screen Dynamic Lusion Menu Overlay                           */}
        {/* ----------------------------------------------------------------- */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="boxiss-fullscreen-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menú principal de Boxiss Karaoke"
              initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0.96 }}
              animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
              exit={{ clipPath: 'inset(0 0 100% 0)', opacity: 0.96 }}
              transition={{ duration: 0.56, ease: EASE_LUSION }}
              className="fixed inset-0 z-[75] flex flex-col justify-between bg-[#07070C] text-[#F2F4FF] overflow-y-auto thin-scroll-dark"
            >
              {/* Atmospheric ambient glow tied to hovered menu item */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-all duration-700"
                style={{
                  background: `radial-gradient(circle at 74% 48%, ${previewMenuMood.primaryHex}33 0%, ${previewMenuMood.glowHex}18 32%, transparent 66%)`,
                }}
              />

              <div className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-10 px-5 pt-24 pb-10 sm:px-8 lg:grid-cols-12 lg:gap-12">
                {/* Left Column: Giant Kinetic Stacked Nav Items */}
                <nav
                  aria-label="Secciones de Boxiss Karaoke"
                  className="lg:col-span-7 flex flex-col"
                >
                  <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#F2F4FF]/50">
                    NAVEGACIÓN • BOXISS MIRAFLORES
                  </p>
                  <ul className="flex flex-col divide-y divide-white/[0.08] border-y border-white/[0.08]">
                    {NAV_ITEMS.map((item, idx) => {
                      const isActive = hoveredNav === item.id;
                      const itemMood = getMood(item.previewMood);
                      return (
                        <motion.li
                          key={item.id}
                          initial={{ opacity: 0, y: 24 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: 0.06 + idx * 0.045,
                            duration: 0.45,
                            ease: EASE_LUSION,
                          }}
                        >
                          <button
                            type="button"
                            onMouseEnter={() => setHoveredNav(item.id)}
                            onFocus={() => setHoveredNav(item.id)}
                            onClick={() => scrollToSection(item.id)}
                            className="group flex w-full flex-col gap-1 py-4 text-left sm:flex-row sm:items-baseline sm:justify-between sm:py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF]"
                          >
                            <span className="flex items-center gap-3 sm:gap-5 transition-transform duration-300 ease-out group-hover:translate-x-4">
                              <span className="font-mono text-xs tracking-[0.16em] text-[#F2F4FF]/45">
                                {item.index}
                              </span>
                              <span
                                className="font-syne text-3xl font-extrabold tracking-[-0.04em] transition-colors duration-300 sm:text-5xl xl:text-6xl"
                                style={{
                                  color: isActive ? '#F2F4FF' : 'rgba(242,244,255,0.58)',
                                }}
                              >
                                {item.label}
                              </span>
                              <span
                                aria-hidden="true"
                                className="h-2.5 w-2.5 rounded-full transition-all duration-300"
                                style={{
                                  backgroundColor: itemMood.secondaryHex,
                                  opacity: isActive ? 1 : 0,
                                  transform: isActive ? 'scale(1)' : 'scale(0.3)',
                                  boxShadow: isActive
                                    ? `0 0 16px ${itemMood.secondaryHex}`
                                    : 'none',
                                }}
                              />
                            </span>
                            <span className="pl-7 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2F4FF]/45 transition-colors group-hover:text-[#F2F4FF]/80 sm:pl-0">
                              {item.scopeTags}
                            </span>
                          </button>
                        </motion.li>
                      );
                    })}
                  </ul>
                  <div className="mt-6 flex flex-wrap items-center gap-3 sm:hidden">
                    <button
                      type="button"
                      onClick={() => scrollToSection('reserva')}
                      className="inline-flex items-center gap-2 rounded-full bg-[#F2F4FF] px-5 py-2.5 font-space text-xs font-semibold uppercase tracking-[0.1em] text-[#07070C]"
                    >
                      <span>Reservar Box</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </nav>

                {/* Right Column (Desktop): LIVE Dynamic Preview Panel */}
                <div className="hidden lg:col-span-5 lg:flex lg:flex-col lg:gap-4">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-white/15 bg-[#11111B]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={hoveredNavItem.id}
                        initial={{ opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.38, ease: EASE_LUSION }}
                        className="absolute inset-0"
                      >
                        <img
                          src={HERO_IMAGE}
                          alt={`Vista previa ${hoveredNavItem.label} — Box privado acústico Boxiss Karaoke Miraflores`}
                          className="h-full w-full object-cover transition-all duration-500"
                          style={{
                            filter: previewMenuMood.imageFilter,
                            objectPosition: hoveredNavItem.previewFocus,
                          }}
                        />
                        <div
                          className="absolute inset-0"
                          style={{ background: previewMenuMood.overlayGradient }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#07070C]/90 via-transparent to-[#07070C]/30" />
                      </motion.div>
                    </AnimatePresence>

                    <div className="absolute inset-x-5 top-5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#07070C]/65 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F2F4FF] backdrop-blur-md">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: previewMenuMood.secondaryHex }}
                        />
                        {previewMenuMood.name}
                      </span>
                      <span className="rounded-full border border-white/15 bg-[#07070C]/65 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2F4FF]/85 backdrop-blur-md">
                        {hoveredNavItem.previewMetric}
                      </span>
                    </div>

                    <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2F4FF]/65">
                          {hoveredNavItem.index} / {hoveredNavItem.label}
                        </p>
                        <p className="mt-1.5 max-w-xs text-sm leading-snug text-[#F2F4FF]">
                          {hoveredNavItem.caption}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/15 bg-[#07070C]/70 px-3 py-2 backdrop-blur-md">
                        <EqualizerBars
                          active
                          accentHex={previewMenuMood.primaryHex}
                          secondaryHex={previewMenuMood.secondaryHex}
                          bars={6}
                          heightClass="h-6"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Mood swatches bar inside preview */}
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#11111B]/80 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: previewMenuMood.primaryHex }}
                      />
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: previewMenuMood.secondaryHex }}
                      />
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: previewMenuMood.glowHex }}
                      />
                      <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2F4FF]/70">
                        {previewMenuMood.kelvin}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#F2F4FF]/55">
                      {previewMenuMood.dmxScene}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Bar */}
              <div className="relative z-10 border-t border-white/[0.08] bg-[#07070C]/90">
                <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2F4FF]/55 sm:px-8 pb-20 sm:pb-4">
                  <span>Av. José Pardo 610 · Óvalo Miraflores (C.C. Caracol)</span>
                  <span className="text-[#F2F4FF]/75">Esc para cerrar</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ----------------------------------------------------------------- */}
        {/* 01 / HERO STAGE — 3D Acoustic Canvas + Framed Box Showcase        */}
        {/* ----------------------------------------------------------------- */}
        <main>
          <section
            id="stage"
            className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-24 sm:pt-28"
          >
            {/* Interactive 3D Acoustic Sphere Canvas */}
            <div className="pointer-events-none absolute inset-0 z-0">
              <AcousticSphereCanvas
                mood={activeMood}
                intensity={ledIntensity}
                audioOn={audioOn}
                analyserRef={analyserRef}
                freqBufferRef={freqBufferRef}
              />
            </div>

            {/* Subtle top/bottom vignette keeping copy razor crisp */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#07070C]/55 via-transparent to-[#07070C]"
            />

            {/* Main Hero Grid */}
            <div className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-10 px-4 py-8 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:py-12">
              {/* Left Typographic Hero */}
              <div className="lg:col-span-7 flex flex-col items-start">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: EASE_LUSION }}
                  className="mb-5 inline-flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-[#11111B]/75 px-3.5 py-1.5 backdrop-blur-md"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: activeMood.secondaryHex,
                      boxShadow: `0 0 12px ${activeMood.secondaryHex}`,
                    }}
                  />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2F4FF]/85 sm:text-[11px]">
                    Boxes acústicos privados · Miraflores, Lima
                  </span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.08, ease: EASE_LUSION }}
                  className="font-syne text-[2.1rem] font-extrabold uppercase leading-[0.94] tracking-[-0.04em] text-[#F2F4FF] sm:text-5xl lg:text-[3.05rem] xl:text-[3.45rem]"
                >
                  TU ESCENARIO{' '}
                  <span
                    className="bg-clip-text text-transparent transition-all duration-700"
                    style={{
                      backgroundImage: `linear-gradient(100deg, ${activeMood.primaryHex} 0%, ${activeMood.secondaryHex} 55%, ${activeMood.glowHex} 100%)`,
                    }}
                  >
                    PRIVADO
                  </span>{' '}
                  EN MIRAFLORES
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.16, ease: EASE_LUSION }}
                  className="mt-5 max-w-xl text-base leading-relaxed text-[#F2F4FF]/76 sm:text-lg"
                >
                  Cabinas acústicas de 2 a 22 personas con sistema propio y{' '}
                  <strong className="font-semibold text-[#F2F4FF]">
                    YouTube sin anuncios
                  </strong>
                  . Alquila desde 30 min o 1 hora con la{' '}
                  <strong className="font-semibold text-[#F2F4FF]">
                    misma tarifa incluso en feriados
                  </strong>{' '}
                  e ingreso libre de snacks, tortas y pizzas.
                </motion.p>

                {/* Live Mood Switcher Pills */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.24, ease: EASE_LUSION }}
                  className="mt-7 w-full"
                >
                  <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2F4FF]/55">
                    Cambia la atmósfera en vivo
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
                          data-cursor="magnetic"
                          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-space font-medium transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF] ${
                            active
                              ? 'border-white/35 bg-white/12 text-[#F2F4FF]'
                              : 'border-white/10 bg-[#11111B]/60 text-[#F2F4FF]/65 hover:border-white/25 hover:text-[#F2F4FF]'
                          }`}
                          style={{
                            boxShadow: active
                              ? `0 0 24px -6px ${mood.primaryHex}AA`
                              : 'none',
                          }}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor: mood.primaryHex,
                              boxShadow: active ? `0 0 10px ${mood.secondaryHex}` : 'none',
                            }}
                          />
                          <span>{mood.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>

                {/* Primary Hero CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3, ease: EASE_LUSION }}
                  className="mt-8 flex flex-wrap items-center gap-3"
                >
                  <MagneticPillButton
                    onClick={() => scrollToSection('reserva')}
                    className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-[#F2F4FF] px-6 font-space text-xs font-bold uppercase tracking-[0.1em] text-[#07070C] transition-colors duration-300 hover:bg-[#00F0FF] sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF]"
                  >
                    <span>RESERVAR BOX</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </MagneticPillButton>

                  <button
                    type="button"
                    onClick={() => scrollToSection('boxes')}
                    data-cursor="magnetic"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-white/18 bg-[#11111B]/65 px-6 font-space text-xs font-semibold uppercase tracking-[0.1em] text-[#F2F4FF] backdrop-blur-md transition hover:border-white/40 hover:bg-white/10 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF]"
                  >
                    <span>EXPLORAR BOXES</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </motion.div>
              </div>

              {/* Right Framed Private Acoustic Box Photo */}
              <motion.div
                initial={{ opacity: 0, y: 28, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.18, ease: EASE_LUSION }}
                className="lg:col-span-5"
              >
                <div
                  className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#11111B] p-2.5 shadow-2xl transition-shadow duration-700"
                  style={{
                    boxShadow: `0 30px 90px -24px ${activeMood.primaryHex}66`,
                  }}
                >
                  <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[1.45rem]">
                    <img
                      src={HERO_IMAGE}
                      alt="Box privado acústico de Boxiss Karaoke en Miraflores con sofá curvo de terciopelo, nogal fonoabsorbente e iluminación LED"
                      className="h-full w-full object-cover transition-all duration-700"
                      style={{
                        filter: activeMood.imageFilter,
                        opacity: photoOpacity,
                      }}
                    />
                    <div
                      className="absolute inset-0 transition-all duration-700"
                      style={{ background: activeMood.overlayGradient }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07070C]/85 via-transparent to-[#07070C]/20" />

                    {/* Top acoustic status telemetry */}
                    <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#07070C]/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2F4FF] backdrop-blur-md">
                        <EqualizerBars
                          active
                          accentHex={activeMood.secondaryHex}
                          secondaryHex={activeMood.primaryHex}
                          bars={3}
                          heightClass="h-2.5"
                        />
                        {activeMood.dmxScene}
                      </span>
                      <span className="rounded-full border border-white/15 bg-[#07070C]/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2F4FF]/85 backdrop-blur-md">
                        -42 dB AISL.
                      </span>
                    </div>

                    {/* Bottom room readout */}
                    <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2F4FF]/65">
                          Cabina insignia · Sede Pardo
                        </p>
                        <p className="mt-0.5 font-space text-lg font-bold text-[#F2F4FF]">
                          {selectedRoom.name} · {selectedRoom.capacityLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={toggleAudio}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#07070C]/75 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F4FF] backdrop-blur-md transition hover:bg-white/15"
                      >
                        {audioOn ? (
                          <Volume2 className="h-3.5 w-3.5 text-[#00F0FF]" />
                        ) : (
                          <VolumeX className="h-3.5 w-3.5 text-[#F2F4FF]/65" />
                        )}
                        <span>{audioOn ? 'PAD ON' : 'AUDIO'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Quick fact strip inside card */}
                  <div className="mt-3 grid grid-cols-3 divide-x divide-white/[0.08] px-2 pb-1 text-center font-mono text-[10px] uppercase tracking-[0.12em]">
                    <div className="px-1">
                      <span className="block text-[#F2F4FF]/45">Desde</span>
                      <span className="mt-0.5 block text-xs font-semibold text-[#F2F4FF]">
                        30 MIN / S/ 25
                      </span>
                    </div>
                    <div className="px-1">
                      <span className="block text-[#F2F4FF]/45">Feriados</span>
                      <span className="mt-0.5 block text-xs font-semibold text-[#00F0FF]">
                        MISMA TARIFA
                      </span>
                    </div>
                    <div className="px-1">
                      <span className="block text-[#F2F4FF]/45">Snacks</span>
                      <span className="mt-0.5 block text-xs font-semibold text-[#F2F4FF]">
                        LIBRE
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Bottom Kinetic Marquee Strip */}
            <div className="relative z-10 overflow-hidden border-y border-white/[0.08] bg-[#11111B]/65 py-3.5 backdrop-blur-md">
              <motion.div
                className="flex w-max items-center gap-8 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.22em] text-[#F2F4FF]/70"
                animate={{ x: ['0%', '-50%'] }}
                transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
              >
                {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
                  <span key={`${item}-${idx}`} className="inline-flex items-center gap-8">
                    <span>{item}</span>
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor:
                          idx % 2 === 0 ? activeMood.secondaryHex : activeMood.glowHex,
                      }}
                    />
                  </span>
                ))}
              </motion.div>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 02 / #boxes — Interactive Room Selector                         */}
          {/* --------------------------------------------------------------- */}
          <section
            id="boxes"
            className="relative mx-auto max-w-[1440px] px-4 py-20 sm:px-8 lg:py-28"
          >
            <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#00F0FF]">
                  02 / FORMATOS ACÚSTICOS
                </p>
                <h2 className="mt-3 font-syne text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#F2F4FF] sm:text-5xl">
                  Elige tu box privado
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#F2F4FF]/68 sm:text-base">
                Cuatro escalas insonorizadas con sistema propio y YouTube sin anuncios.
                Alquiler desde 30 min en sede o reservas de 1 a 4 horas online.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left: Editorial Stacked Selector Rows */}
              <div className="lg:col-span-6 flex flex-col border-t border-white/10">
                {ROOMS.map((room) => {
                  const isActive = room.id === selectedRoomId;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setSelectedRoomId(room.id)}
                      aria-pressed={isActive}
                      data-cursor="magnetic"
                      className={`group relative flex w-full flex-col gap-3 border-b border-white/10 py-6 text-left transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#00F0FF] sm:flex-row sm:items-center sm:justify-between sm:px-4 ${
                        isActive ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="boxiss-active-room-bar"
                          className="absolute inset-y-0 left-0 w-[3px]"
                          style={{ backgroundColor: activeMood.secondaryHex }}
                          transition={{ duration: 0.35, ease: EASE_LUSION }}
                        />
                      )}

                      <div className="flex items-start gap-4 pl-2 sm:pl-1">
                        <span className="mt-1 font-mono text-[11px] tracking-[0.16em] text-[#F2F4FF]/45">
                          {room.code}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-syne text-2xl font-bold tracking-[-0.02em] text-[#F2F4FF] sm:text-3xl">
                              {room.name}
                            </span>
                            <span className="rounded-full border border-white/15 bg-[#11111B] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F4FF]/80">
                              {room.capacityLabel}
                            </span>
                          </div>
                          <p className="mt-1 font-mono text-[11px] text-[#F2F4FF]/55">
                            {room.areaSqm} m² · {room.mics} · {room.display}
                          </p>
                        </div>
                      </div>

                      <div className="pl-12 sm:pl-0 sm:text-right">
                        <p
                          className="font-mono text-xl font-semibold"
                          style={{
                            color: isActive ? activeMood.secondaryHex : '#F2F4FF',
                          }}
                        >
                          {formatSoles(room.hourlyRate)}
                          <span className="text-xs font-normal text-[#F2F4FF]/50">
                            {' '}
                            / h
                          </span>
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F4FF]/45">
                          30 min: {formatSoles(room.halfHourRate)}
                        </p>
                      </div>
                    </button>
                  );
                })}

                {/* Holiday guarantee note */}
                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/10 bg-[#11111B]/80 p-4">
                  <Sparkles
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: activeMood.secondaryHex }}
                  />
                  <p className="text-xs leading-relaxed text-[#F2F4FF]/72 sm:text-sm">
                    <strong className="font-semibold text-[#F2F4FF]">
                      Tarifas estables todo el año:
                    </strong>{' '}
                    no aplicamos recargo por feriados. Además puedes ingresar tus propios
                    snacks, tortas o pizzas sin costo adicional.
                  </p>
                </div>
              </div>

              {/* Right: Live Room Preview & Spec Card */}
              <div className="lg:col-span-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedRoom.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: EASE_LUSION }}
                    className="overflow-hidden rounded-[2rem] border border-white/12 bg-[#11111B]"
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden">
                      <img
                        src={HERO_IMAGE}
                        alt={`${selectedRoom.name} — Cabina privada acústica Boxiss Karaoke Miraflores`}
                        className="h-full w-full object-cover transition-all duration-700"
                        style={{
                          filter: activeMood.imageFilter,
                          objectPosition: selectedRoom.imagePosition,
                          transform: `scale(${selectedRoom.imageScale})`,
                          opacity: photoOpacity,
                        }}
                      />
                      <div
                        className="absolute inset-0 transition-all duration-700"
                        style={{ background: activeMood.overlayGradient }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#11111B] via-transparent to-transparent" />

                      <div className="absolute left-5 top-5 flex flex-wrap gap-2">
                        <span className="rounded-full border border-white/20 bg-[#07070C]/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2F4FF] backdrop-blur-md">
                          {selectedRoom.code} · {selectedRoom.areaSqm} m²
                        </span>
                        <span className="rounded-full border border-white/20 bg-[#07070C]/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#00F0FF] backdrop-blur-md">
                          {selectedRoom.isolation}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 sm:p-8">
                      <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2F4FF]/55">
                            Formato seleccionado
                          </p>
                          <h3 className="mt-1 font-syne text-3xl font-extrabold text-[#F2F4FF]">
                            {selectedRoom.name}
                          </h3>
                        </div>
                        <div className="text-left sm:text-right">
                          <span className="font-mono text-2xl font-bold text-[#F2F4FF]">
                            {formatSoles(selectedRoom.hourlyRate)}
                          </span>
                          <span className="ml-1 font-mono text-xs text-[#F2F4FF]/55">
                            / hora
                          </span>
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#F2F4FF]/72">
                        {selectedRoom.highlight}
                      </p>

                      {/* Acoustic specs */}
                      <div className="mt-6 grid grid-cols-1 gap-3 border-y border-white/[0.08] py-5 sm:grid-cols-3">
                        <div className="flex items-center gap-2.5">
                          <Users className="h-4 w-4 shrink-0 text-[#00F0FF]" />
                          <div>
                            <p className="font-mono text-[10px] uppercase text-[#F2F4FF]/45">
                              Capacidad
                            </p>
                            <p className="font-space text-sm font-semibold text-[#F2F4FF]">
                              {selectedRoom.capacityLabel}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Radio className="h-4 w-4 shrink-0 text-[#FF2E88]" />
                          <div>
                            <p className="font-mono text-[10px] uppercase text-[#F2F4FF]/45">
                              Microfonía
                            </p>
                            <p className="font-space text-sm font-semibold text-[#F2F4FF]">
                              {selectedRoom.mics.replace(' inalámbricos', '')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Clock className="h-4 w-4 shrink-0 text-[#6346FF]" />
                          <div>
                            <p className="font-mono text-[10px] uppercase text-[#F2F4FF]/45">
                              Mínimo
                            </p>
                            <p className="font-space text-sm font-semibold text-[#F2F4FF]">
                              30 min ({formatSoles(selectedRoom.halfHourRate)})
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Features */}
                      <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {selectedRoom.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[#F2F4FF]/78"
                          >
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0"
                              style={{ color: activeMood.secondaryHex }}
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-7 flex flex-wrap items-center gap-3">
                        <MagneticPillButton
                          onClick={() => handleLoadRoomInBooking(selectedRoom)}
                          className="group inline-flex h-12 items-center gap-2 rounded-full bg-[#F2F4FF] px-6 font-space text-xs font-bold uppercase tracking-[0.1em] text-[#07070C] transition-colors duration-300 hover:bg-[#00F0FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF]"
                        >
                          <span>Cargar en reserva</span>
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </MagneticPillButton>
                        <span className="font-mono text-[11px] text-[#F2F4FF]/55">
                          Disponible en Pardo y Óvalo
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 03 / #ambiente — Lighting Mood Studio                           */}
          {/* --------------------------------------------------------------- */}
          <section
            id="ambiente"
            className="relative border-y border-white/[0.08] bg-[#0B0B14]/75 py-20 lg:py-28"
          >
            {/* Subtle section ambient radial glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-all duration-700"
              style={{
                background: `radial-gradient(ellipse at 25% 50%, ${activeMood.primaryHex}1F 0%, transparent 58%)`,
              }}
            />

            <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8">
              <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF2E88]">
                    03 / ESTUDIO DE AMBIENTE
                  </p>
                  <h2 className="mt-3 font-syne text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#F2F4FF] sm:text-5xl">
                    Diseña la luz del box
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#F2F4FF]/68 sm:text-base">
                  Cada escena recalibra las tiras LED perimetrales, el canvas 3D y el
                  ambiente sonoro antes de que entres.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                {/* Left: Live Photo Monitor */}
                <div className="lg:col-span-7">
                  <div
                    className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#07070C] p-3"
                    style={{
                      boxShadow: `0 25px 80px -28px ${activeMood.primaryHex}77`,
                    }}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.4rem]">
                      <img
                        src={HERO_IMAGE}
                        alt={`Simulación de escena lumínica ${activeMood.name} en cabina privada Boxiss Karaoke`}
                        className="h-full w-full object-cover transition-all duration-700"
                        style={{
                          filter: activeMood.imageFilter,
                          opacity: photoOpacity,
                        }}
                      />
                      <div
                        className="absolute inset-0 transition-all duration-700"
                        style={{
                          background: activeMood.overlayGradient,
                          opacity: ledIntensity / 100,
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#07070C]/80 via-transparent to-transparent" />

                      {/* Simulated top LED strip glow bar */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1.5 transition-all duration-700"
                        style={{
                          background: `linear-gradient(90deg, ${activeMood.primaryHex}, ${activeMood.secondaryHex}, ${activeMood.glowHex})`,
                          opacity: ledIntensity / 100,
                          boxShadow: `0 0 28px 6px ${activeMood.primaryHex}88`,
                        }}
                      />

                      <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-end justify-between gap-4">
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2F4FF]/70">
                            {activeMood.dmxScene} · {activeMood.kelvin}
                          </span>
                          <p className="mt-1 font-syne text-2xl font-bold text-[#F2F4FF] sm:text-3xl">
                            {activeMood.name}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#07070C]/75 px-3.5 py-2 backdrop-blur-md">
                          <EqualizerBars
                            active={audioOn}
                            accentHex={activeMood.secondaryHex}
                            secondaryHex={activeMood.glowHex}
                            bars={7}
                            heightClass="h-5"
                          />
                          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2F4FF]/80">
                            {activeMood.suggestedBpm} BPM
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: 4 Mood Preset Cards + Dimmer + Web Audio Pad Toggle */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                    {MOODS.map((mood) => {
                      const active = mood.id === moodId;
                      return (
                        <button
                          key={mood.id}
                          type="button"
                          onClick={() => setMoodId(mood.id)}
                          aria-pressed={active}
                          data-cursor="magnetic"
                          className={`group flex w-full items-start justify-between gap-4 rounded-2xl border p-4 text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF] ${
                            active
                              ? 'border-white/30 bg-[#11111B]'
                              : 'border-white/10 bg-[#11111B]/50 hover:border-white/22 hover:bg-[#11111B]/80'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="h-3 w-3 shrink-0 rounded-full"
                                style={{
                                  backgroundColor: mood.primaryHex,
                                  boxShadow: active
                                    ? `0 0 14px ${mood.secondaryHex}`
                                    : 'none',
                                }}
                              />
                              <span className="font-space text-base font-bold text-[#F2F4FF]">
                                {mood.name}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#F2F4FF]/65">
                              {mood.description}
                            </p>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1 font-mono text-[10px] text-[#F2F4FF]/55">
                            <span>{mood.kelvin.split(' ')[0]}</span>
                            <span
                              className="h-2 w-8 rounded-full"
                              style={{
                                background: `linear-gradient(90deg, ${mood.primaryHex}, ${mood.secondaryHex})`,
                              }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Controls Box: Dimmer Slider + Ambient Audio Pad */}
                  <div className="mt-2 rounded-2xl border border-white/12 bg-[#11111B] p-5 space-y-5">
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <label
                          htmlFor="led-dimmer"
                          className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F2F4FF]/75"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          Intensidad LED
                        </label>
                        <span className="font-mono text-xs font-semibold text-[#F2F4FF]">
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
                        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#00F0FF]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                      <div>
                        <p className="font-space text-sm font-semibold text-[#F2F4FF]">
                          Pad ambiental en vivo
                        </p>
                        <p className="text-xs text-[#F2F4FF]/58">
                          Sintetizador Web Audio que pulsa la esfera 3D (apagado por defecto).
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={toggleAudio}
                        aria-pressed={audioOn}
                        className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF] ${
                          audioOn
                            ? 'border-[#00F0FF]/50 bg-[#00F0FF]/15 text-[#00F0FF]'
                            : 'border-white/18 bg-white/[0.05] text-[#F2F4FF] hover:bg-white/12'
                        }`}
                      >
                        {audioOn ? (
                          <Headphones className="h-3.5 w-3.5" />
                        ) : (
                          <VolumeX className="h-3.5 w-3.5" />
                        )}
                        <span>{audioOn ? 'Audio ON' : 'Activar audio'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 04 / #playlist — Interactive Song Queue                         */}
          {/* --------------------------------------------------------------- */}
          <section
            id="playlist"
            className="relative mx-auto max-w-[1440px] px-4 py-20 sm:px-8 lg:py-28"
          >
            <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#00F0FF]">
                  04 / PLAYLIST DEL BOX
                </p>
                <h2 className="mt-3 font-syne text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#F2F4FF] sm:text-5xl">
                  Arma tu cola antes de llegar
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#F2F4FF]/68 sm:text-base">
                Selecciona canciones por género y llévalas precargadas en tu reserva.
                Además en cabina tienes acceso libre a YouTube sin anuncios.
              </p>
            </div>

            {/* Genre Filter Tabs */}
            <div
              role="tablist"
              aria-label="Géneros musicales"
              className="mb-8 flex flex-wrap gap-2"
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
                    className={`relative rounded-full px-4 py-2.5 text-xs font-space font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF] sm:text-sm ${
                      active ? 'text-[#07070C]' : 'text-[#F2F4FF]/70 hover:text-[#F2F4FF]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="boxiss-genre-pill"
                        transition={{ duration: 0.3, ease: EASE_LUSION }}
                        className="absolute inset-0 rounded-full bg-[#F2F4FF]"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-2">
                      <span>{genre.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left: Song Catalog */}
              <div className="lg:col-span-7 flex flex-col gap-3">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeGenre}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: EASE_LUSION }}
                    className="flex flex-col gap-3"
                  >
                    {genreSongs.map((song, idx) => {
                      const inQueue = queuedIds.includes(song.id);
                      const isPreviewing = previewTrackId === song.id;
                      return (
                        <div
                          key={song.id}
                          className={`group flex flex-col gap-4 rounded-2xl border p-4 transition-all duration-300 sm:flex-row sm:items-center sm:justify-between ${
                            isPreviewing
                              ? 'border-white/30 bg-[#151526]'
                              : 'border-white/10 bg-[#11111B]/80 hover:border-white/22'
                          }`}
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <button
                              type="button"
                              onClick={() => handlePreviewSong(song)}
                              aria-label={
                                isPreviewing
                                  ? `Pausar vista previa de ${song.title}`
                                  : `Previsualizar ${song.title} de ${song.artist}`
                              }
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#07070C] text-[#F2F4FF] transition hover:border-[#00F0FF] hover:text-[#00F0FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF]"
                            >
                              {isPreviewing ? (
                                <Pause className="h-4 w-4" />
                              ) : (
                                <Play className="h-4 w-4 translate-x-[1px]" />
                              )}
                            </button>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] text-[#F2F4FF]/40">
                                  0{idx + 1}
                                </span>
                                <h3 className="truncate font-space text-base font-bold text-[#F2F4FF]">
                                  {song.title}
                                </h3>
                                {isPreviewing && (
                                  <EqualizerBars
                                    active
                                    accentHex={activeMood.secondaryHex}
                                    secondaryHex={activeMood.glowHex}
                                    bars={3}
                                    heightClass="h-3"
                                  />
                                )}
                              </div>
                              <p className="mt-0.5 truncate text-xs text-[#F2F4FF]/62">
                                {song.artist} · {song.year} · Tono{' '}
                                <span className="font-mono text-[#F2F4FF]/80">
                                  {song.vocalKey}
                                </span>{' '}
                                · {song.bpm} BPM
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <span className="font-mono text-xs text-[#F2F4FF]/55">
                              {song.durationLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleSongInQueue(song)}
                              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF] ${
                                inQueue
                                  ? 'border-[#00F0FF]/45 bg-[#00F0FF]/15 text-[#00F0FF] hover:bg-[#FF2E88]/15 hover:border-[#FF2E88]/45 hover:text-[#FF2E88]'
                                  : 'border-white/18 bg-white/[0.06] text-[#F2F4FF] hover:bg-[#F2F4FF] hover:text-[#07070C]'
                              }`}
                            >
                              {inQueue ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>En cola</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>Agregar</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>

                {/* Preview status caption */}
                {previewTrackId && (
                  <div className="mt-2 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#11111B]/55 px-4 py-3 text-xs text-[#F2F4FF]/70">
                    <Disc3
                      className="h-4 w-4 shrink-0 animate-spin"
                      style={{
                        animationDuration: '6s',
                        color: activeMood.secondaryHex,
                      }}
                    />
                    <span>
                      Vista previa activa:{' '}
                      <strong className="text-[#F2F4FF]">
                        {SONGS.find((s) => s.id === previewTrackId)?.title}
                      </strong>{' '}
                      — referencia de tono y tempo para tu sesión en cabina.
                    </span>
                  </div>
                )}
              </div>

              {/* Right: Live Box Queue Panel */}
              <div className="lg:col-span-5">
                <div className="rounded-[2rem] border border-white/12 bg-[#11111B] p-6">
                  <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                    <div className="flex items-center gap-2.5">
                      <ListMusic
                        className="h-5 w-5"
                        style={{ color: activeMood.secondaryHex }}
                      />
                      <div>
                        <h3 className="font-space text-lg font-bold text-[#F2F4FF]">
                          Tu cola del box
                        </h3>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F4FF]/55">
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
                        className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F4FF]/50 transition hover:text-[#FF2E88]"
                      >
                        Vaciar
                      </button>
                    )}
                  </div>

                  {queuedSongs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <Music2 className="h-8 w-8 text-[#F2F4FF]/25" />
                      <p className="mt-3 font-space text-sm font-semibold text-[#F2F4FF]/80">
                        Tu lista está vacía
                      </p>
                      <p className="mt-1 max-w-xs text-xs text-[#F2F4FF]/55">
                        Pulsa “Agregar” en cualquier canción para llevarla lista al abrir
                        tu box.
                      </p>
                    </div>
                  ) : (
                    <ul className="mt-4 flex max-h-[320px] flex-col gap-2 overflow-y-auto pr-1 thin-scroll-dark">
                      {queuedSongs.map((song, idx) => (
                        <li
                          key={song.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#07070C]/65 px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono text-[10px] text-[#00F0FF]">
                              {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-space text-sm font-semibold text-[#F2F4FF]">
                                {song.title}
                              </p>
                              <p className="truncate text-[11px] text-[#F2F4FF]/55">
                                {song.artist} · {song.durationLabel}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleSongInQueue(song)}
                            aria-label={`Quitar ${song.title} de la cola`}
                            className="rounded-full p-1.5 text-[#F2F4FF]/45 transition hover:bg-white/10 hover:text-[#FF2E88]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-6 border-t border-white/[0.08] pt-5">
                    <button
                      type="button"
                      onClick={() => {
                        showToast(
                          `${queuedSongs.length} ${
                            queuedSongs.length === 1 ? 'canción lista' : 'canciones listas'
                          } en tu reserva`,
                        );
                        scrollToSection('reserva');
                      }}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/18 bg-white/[0.06] font-space text-xs font-bold uppercase tracking-[0.1em] text-[#F2F4FF] transition hover:bg-[#F2F4FF] hover:text-[#07070C]"
                    >
                      <span>Enviar cola a reserva</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 05 / #reserva — Full Box Booking Estimator                      */}
          {/* --------------------------------------------------------------- */}
          <section
            id="reserva"
            className="relative border-t border-white/[0.08] bg-[#0B0B14]/85 py-20 lg:py-28"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
              <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#00F0FF]">
                    05 / RESERVA & COTIZADOR
                  </p>
                  <h2 className="mt-3 font-syne text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#F2F4FF] sm:text-5xl">
                    Reserva tu box hoy
                  </h2>
                </div>
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#00F0FF]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Misma tarifa en feriados
                </span>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
                {/* Left: Interactive Booking Form */}
                <form
                  onSubmit={handleConfirmBooking}
                  noValidate
                  className="lg:col-span-7 flex flex-col gap-7 rounded-[2rem] border border-white/12 bg-[#11111B] p-6 sm:p-8"
                >
                  {/* Branch selector */}
                  <div>
                    <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2F4FF]/60">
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
                            className={`rounded-2xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF] ${
                              active
                                ? 'border-white/35 bg-white/[0.08]'
                                : 'border-white/10 bg-[#07070C]/55 hover:border-white/25'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-space text-sm font-bold text-[#F2F4FF]">
                                {branch.name}
                              </span>
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{
                                  backgroundColor: active
                                    ? activeMood.secondaryHex
                                    : 'rgba(255,255,255,0.18)',
                                }}
                              />
                            </div>
                            <p className="mt-1 text-xs text-[#F2F4FF]/62">
                              {branch.address}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Box format selector */}
                  <div>
                    <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2F4FF]/60">
                      2. Tamaño del box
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
                            className={`rounded-2xl border p-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF] ${
                              active
                                ? 'border-white/35 bg-white/[0.09]'
                                : 'border-white/10 bg-[#07070C]/55 hover:border-white/25'
                            }`}
                          >
                            <span className="block font-space text-sm font-bold text-[#F2F4FF]">
                              {room.name}
                            </span>
                            <span className="mt-0.5 block font-mono text-[10px] text-[#F2F4FF]/55">
                              {room.capacityLabel}
                            </span>
                            <span
                              className="mt-2 block font-mono text-xs font-semibold"
                              style={{
                                color: active ? activeMood.secondaryHex : '#F2F4FF',
                              }}
                            >
                              {formatSoles(room.hourlyRate)}/h
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Duration selector */}
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2F4FF]/60">
                        3. Duración
                      </p>
                      <span className="font-mono text-[10px] text-[#F2F4FF]/50">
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
                            className={`rounded-2xl border py-3 px-2 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF] ${
                              active
                                ? 'border-[#00F0FF]/60 bg-[#00F0FF]/12 text-[#F2F4FF]'
                                : 'border-white/10 bg-[#07070C]/55 text-[#F2F4FF]/70 hover:border-white/25'
                            }`}
                          >
                            <span className="block font-mono text-sm font-bold">
                              {d.label}
                            </span>
                            <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.12em] opacity-65">
                              {d.tag}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Lighting Mood sync */}
                  <div>
                    <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2F4FF]/60">
                      4. Escena de luz al entrar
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
                            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-space font-medium transition-all ${
                              active
                                ? 'border-white/35 bg-white/12 text-[#F2F4FF]'
                                : 'border-white/10 bg-[#07070C]/55 text-[#F2F4FF]/65 hover:border-white/25'
                            }`}
                          >
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: mood.primaryHex }}
                            />
                            {mood.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Snacks / Drinks Options */}
                  <div>
                    <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2F4FF]/60">
                      5. Snacks y bebidas
                    </p>
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#00F0FF]/25 bg-[#00F0FF]/[0.06] px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <Check className="h-4 w-4 shrink-0 text-[#00F0FF]" />
                          <div>
                            <p className="font-space text-sm font-semibold text-[#F2F4FF]">
                              Traer snacks, torta o pizza propia
                            </p>
                            <p className="text-xs text-[#F2F4FF]/62">
                              Incluido en todas las reservas sin costo de ingreso.
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-[#00F0FF]">
                          LIBRE
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setAddNonAlcoholicPack((prev) => !prev);
                          setBookingConfirmed(false);
                        }}
                        aria-pressed={addNonAlcoholicPack}
                        className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all ${
                          addNonAlcoholicPack
                            ? 'border-white/35 bg-white/[0.08]'
                            : 'border-white/10 bg-[#07070C]/55 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                              addNonAlcoholicPack
                                ? 'border-[#00F0FF] bg-[#00F0FF] text-[#07070C]'
                                : 'border-white/25'
                            }`}
                          >
                            {addNonAlcoholicPack ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Plus className="h-3 w-3 text-[#F2F4FF]/60" />
                            )}
                          </span>
                          <div>
                            <p className="font-space text-sm font-semibold text-[#F2F4FF]">
                              + Pack bebidas sin alcohol
                            </p>
                            <p className="text-xs text-[#F2F4FF]/62">
                              Mocktails, aguas y gaseosas frías al abrir cabina.
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#F2F4FF]">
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
                        className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all ${
                          addCorkage
                            ? 'border-white/35 bg-white/[0.08]'
                            : 'border-white/10 bg-[#07070C]/55 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                              addCorkage
                                ? 'border-[#00F0FF] bg-[#00F0FF] text-[#07070C]'
                                : 'border-white/25'
                            }`}
                          >
                            {addCorkage ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Wine className="h-3 w-3 text-[#F2F4FF]/60" />
                            )}
                          </span>
                          <div>
                            <p className="font-space text-sm font-semibold text-[#F2F4FF]">
                              + Descorche opcional
                            </p>
                            <p className="text-xs text-[#F2F4FF]/62">
                              Servicio de cristalería y hielera para botella propia.
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#F2F4FF]">
                          +{formatSoles(DESCORCHE_PRICE)}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Contact & Schedule */}
                  <div className="border-t border-white/[0.08] pt-6">
                    <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2F4FF]/60">
                      6. Tus datos para coordinar
                    </p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="boxiss-name"
                          className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2F4FF]/65"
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
                          className={`h-11 w-full rounded-xl border bg-[#07070C] px-3.5 text-sm text-[#F2F4FF] placeholder:text-[#F2F4FF]/30 focus:outline-none focus:ring-2 focus:ring-[#00F0FF]/60 ${
                            formErrors.name ? 'border-[#FF2E88]' : 'border-white/15'
                          }`}
                        />
                        {formErrors.name && (
                          <p className="mt-1.5 text-xs text-[#FF2E88]">
                            {formErrors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="boxiss-phone"
                          className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2F4FF]/65"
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
                          className={`h-11 w-full rounded-xl border bg-[#07070C] px-3.5 text-sm text-[#F2F4FF] placeholder:text-[#F2F4FF]/30 focus:outline-none focus:ring-2 focus:ring-[#00F0FF]/60 ${
                            formErrors.phone ? 'border-[#FF2E88]' : 'border-white/15'
                          }`}
                        />
                        {formErrors.phone && (
                          <p className="mt-1.5 text-xs text-[#FF2E88]">
                            {formErrors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="boxiss-day"
                          className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2F4FF]/65"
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
                          className="h-11 w-full rounded-xl border border-white/15 bg-[#07070C] px-3.5 text-sm text-[#F2F4FF] focus:outline-none focus:ring-2 focus:ring-[#00F0FF]/60"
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
                          className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2F4FF]/65"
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
                          className="h-11 w-full rounded-xl border border-white/15 bg-[#07070C] px-3.5 text-sm text-[#F2F4FF] focus:outline-none focus:ring-2 focus:ring-[#00F0FF]/60"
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
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F2F4FF] font-space text-xs font-bold uppercase tracking-[0.12em] text-[#07070C] transition-colors duration-300 hover:bg-[#00F0FF] sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF]"
                  >
                    <span>Generar pre-reserva</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                {/* Right: Sticky Live Estimator & Confirmation Ticket */}
                <div className="lg:col-span-5 lg:sticky lg:top-24">
                  <div
                    className="overflow-hidden rounded-[2rem] border border-white/15 bg-[#11111B] shadow-2xl"
                    style={{
                      boxShadow: `0 24px 70px -28px ${activeMood.primaryHex}66`,
                    }}
                  >
                    <div
                      className="h-1.5 w-full transition-all duration-700"
                      style={{
                        background: `linear-gradient(90deg, ${activeMood.primaryHex}, ${activeMood.secondaryHex}, ${activeMood.glowHex})`,
                      }}
                    />

                    <div className="p-6 sm:p-7">
                      <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2F4FF]/55">
                            Resumen en vivo
                          </p>
                          <h3 className="mt-1 font-syne text-2xl font-extrabold text-[#F2F4FF]">
                            {selectedRoom.name}
                          </h3>
                          <p className="text-xs text-[#F2F4FF]/62">
                            {activeBranch.name} · {selectedRoom.capacityLabel}
                          </p>
                        </div>
                        <span className="rounded-full border border-white/15 bg-[#07070C] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#00F0FF]">
                          {BOOKING_CODE_BASE}
                        </span>
                      </div>

                      <dl className="mt-5 space-y-3 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#F2F4FF]/65">
                            {selectedRoom.name} × {durationHours} h
                          </dt>
                          <dd className="font-mono font-semibold text-[#F2F4FF]">
                            {formatSoles(roomSubtotal)}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#F2F4FF]/65">Escena de luz</dt>
                          <dd className="inline-flex items-center gap-1.5 font-mono text-xs text-[#F2F4FF]">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: activeMood.primaryHex }}
                            />
                            {activeMood.name}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#F2F4FF]/65">Snacks / torta propia</dt>
                          <dd className="font-mono text-xs text-[#00F0FF]">S/ 0</dd>
                        </div>
                        {addNonAlcoholicPack && (
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[#F2F4FF]/65">
                              Pack bebidas sin alcohol
                            </dt>
                            <dd className="font-mono font-semibold text-[#F2F4FF]">
                              {formatSoles(PACK_SIN_ALCOHOL_PRICE)}
                            </dd>
                          </div>
                        )}
                        {addCorkage && (
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[#F2F4FF]/65">Descorche opcional</dt>
                            <dd className="font-mono font-semibold text-[#F2F4FF]">
                              {formatSoles(DESCORCHE_PRICE)}
                            </dd>
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#F2F4FF]/65">Cola precargada</dt>
                          <dd className="font-mono text-xs text-[#F2F4FF]">
                            {queuedSongs.length}{' '}
                            {queuedSongs.length === 1 ? 'tema' : 'temas'}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#F2F4FF]/65">Recargo feriado</dt>
                          <dd className="font-mono text-xs text-[#00F0FF]">S/ 0</dd>
                        </div>
                      </dl>

                      <div className="mt-6 flex items-baseline justify-between border-t border-white/[0.1] pt-5">
                        <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#F2F4FF]/65">
                          Subtotal estimado
                        </span>
                        <span className="font-syne text-3xl font-extrabold text-[#F2F4FF]">
                          {formatSoles(grandTotal)}
                        </span>
                      </div>

                      <AnimatePresence mode="wait">
                        {bookingConfirmed ? (
                          <motion.div
                            key="confirmed"
                            role="status"
                            aria-live="polite"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.3, ease: EASE_LUSION }}
                            className="mt-6 rounded-2xl border border-[#00F0FF]/35 bg-[#00F0FF]/[0.08] p-4"
                          >
                            <div className="flex items-center gap-2 text-[#00F0FF]">
                              <Check className="h-4 w-4 shrink-0" />
                              <span className="font-mono text-xs font-bold uppercase tracking-[0.14em]">
                                Pre-reserva generada · {BOOKING_CODE_BASE}
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-[#F2F4FF]/80">
                              Lista para enviar por WhatsApp a{' '}
                              <strong className="text-[#F2F4FF]">
                                {activeBranch.name}
                              </strong>
                              . Copia el resumen y te confirmamos disponibilidad de tu box.
                            </p>

                            <pre className="mt-3 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-[#07070C]/80 p-3 font-mono text-[10px] leading-relaxed text-[#F2F4FF]/80 thin-scroll-dark">
                              {reservationSummary}
                            </pre>

                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={handleCopySummary}
                                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-[#00F0FF] px-4 font-space text-xs font-bold uppercase tracking-[0.08em] text-[#07070C] transition hover:bg-[#F2F4FF]"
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
                                className="inline-flex h-10 items-center justify-center rounded-full border border-white/20 px-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F2F4FF]/80 hover:bg-white/10"
                              >
                                <Minus className="h-3 w-3 mr-1" />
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
                            className="mt-6 rounded-2xl border border-white/[0.08] bg-[#07070C]/55 p-4"
                          >
                            <p className="text-xs leading-relaxed text-[#F2F4FF]/65">
                              Completa tu nombre y celular en el formulario para generar el
                              código{' '}
                              <span className="font-mono text-[#F2F4FF]">
                                {BOOKING_CODE_BASE}
                              </span>{' '}
                              con tu resumen listo para WhatsApp.
                            </p>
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
        {/* 06 / #sedes — Both Real Miraflores Branches + Footer Clearance    */}
        {/* ----------------------------------------------------------------- */}
        <footer
          id="sedes"
          className="relative border-t border-white/[0.08] bg-[#07070C] pt-20 pb-24"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
            <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF2E88]">
                  06 / DOS SEDES EN MIRAFLORES
                </p>
                <h2 className="mt-3 font-syne text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#F2F4FF] sm:text-5xl">
                  Encuéntranos en Lima
                </h2>
              </div>
              <p className="max-w-sm text-sm text-[#F2F4FF]/65">
                Elige la sede más cercana a tu grupo. Ambas cuentan con boxes privados
                acústicos, barra propia y tarifa estable en feriados.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {BRANCHES.map((branch) => (
                <article
                  key={branch.id}
                  className="group flex flex-col justify-between rounded-[2rem] border border-white/12 bg-[#11111B]/90 p-6 transition-colors duration-300 hover:border-white/25 sm:p-8"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#00F0FF]">
                        <MapPin className="h-3.5 w-3.5" />
                        {branch.code}
                      </span>
                      <span className="rounded-full border border-white/12 bg-[#07070C] px-3 py-1 font-mono text-[10px] text-[#F2F4FF]/70">
                        {branch.phoneDisplay}
                      </span>
                    </div>

                    <h3 className="mt-4 font-syne text-2xl font-extrabold text-[#F2F4FF] sm:text-3xl">
                      {branch.name}
                    </h3>
                    <p className="mt-1.5 font-space text-base font-medium text-[#F2F4FF]/90">
                      {branch.address}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#F2F4FF]/65">
                      {branch.reference}
                    </p>

                    <div className="mt-6 space-y-2 border-t border-white/[0.08] pt-5 text-xs text-[#F2F4FF]/68">
                      <p>
                        <span className="font-mono uppercase tracking-[0.12em] text-[#F2F4FF]/45">
                          Horario:{' '}
                        </span>
                        {branch.hours}
                      </p>
                      <p>
                        <span className="font-mono uppercase tracking-[0.12em] text-[#F2F4FF]/45">
                          Acceso:{' '}
                        </span>
                        {branch.transit}
                      </p>
                      <p>
                        <span className="font-mono uppercase tracking-[0.12em] text-[#F2F4FF]/45">
                          Ideal para:{' '}
                        </span>
                        {branch.bestFor}
                      </p>
                    </div>
                  </div>

                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() => handleSelectBranchForBooking(branch.id)}
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-white/18 bg-white/[0.05] px-5 font-space text-xs font-bold uppercase tracking-[0.1em] text-[#F2F4FF] transition hover:bg-[#F2F4FF] hover:text-[#07070C]"
                    >
                      <span>Reservar en {branch.name}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Minimal Closing Brand Row */}
            <div className="mt-14 flex flex-col gap-5 border-t border-white/[0.08] pt-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <WaveformEmblem accentHex={activeMood.primaryHex} />
                <div>
                  <p className="font-syne text-base font-extrabold tracking-[-0.02em] text-[#F2F4FF]">
                    BOXISS KARAOKE
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F2F4FF]/48">
                    Miraflores, Lima · Boxes privados acústicos
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F4FF]/50">
                <span>Ingreso libre de snacks y tortas</span>
                <span>Descorche opcional</span>
                <span>Barra con y sin alcohol</span>
                <span>Tarifa estable en feriados</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default BoxissKaraokeSite;
