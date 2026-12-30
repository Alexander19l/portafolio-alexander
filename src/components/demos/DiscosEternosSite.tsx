'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Check,
  Disc3,
  Headphones,
  MapPin,
  Menu,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  ShoppingBag,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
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
  filter: BiquadFilterNode;
  crackleSource: AudioBufferSourceNode | null;
  crackleGain: GainNode | null;
  stepTimer: number | null;
  stepIndex: number;
}

const HERO_IMAGE = '/images/projects/discos-eternos.webp';

const GENRE_FILTERS: readonly GenreFilter[] = [
  'Todos',
  'Rock Peruano',
  'Psicodelia',
  'Post-Punk 80s',
  'Reediciones',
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
    labelColor: '#D96B27',
    labelAccent: '#11100E',
    description:
      'Bajo con púa, caja seca de cinta y arpegio frío grabado en un sótano de Jesús María.',
    bassNotes: [82.41, 82.41, 65.41, 65.41, 98.0, 98.0, 73.42, 73.42],
    arpNotes: [329.63, 392.0, 493.88, 392.0, 261.63, 329.63, 392.0, 493.88, 293.66, 392.0, 493.88, 587.33, 293.66, 369.99, 440.0, 369.99],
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
    labelColor: '#E6DAC3',
    labelAccent: '#11100E',
    description:
      'Pedal fuzz artesanal, órgano tubular con saturación cálida y cadencia costera de 1972.',
    bassNotes: [110.0, 110.0, 98.0, 98.0, 87.31, 87.31, 98.0, 110.0],
    arpNotes: [220.0, 261.63, 329.63, 293.66, 196.0, 246.94, 293.66, 392.0, 174.61, 220.0, 261.63, 329.63, 196.0, 261.63, 329.63, 392.0],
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
    labelColor: '#2A2622',
    labelAccent: '#E6DAC3',
    description:
      'Sintetizador analógico en octavas, acordes aterciopelados y pulso nocturno de malecón.',
    bassNotes: [73.42, 146.83, 58.27, 116.54, 87.31, 174.61, 65.41, 130.81],
    arpNotes: [293.66, 349.23, 440.0, 587.33, 233.08, 293.66, 349.23, 466.16, 261.63, 349.23, 440.0, 523.25, 261.63, 329.63, 392.0, 523.25],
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
    labelColor: '#C29552',
    labelAccent: '#11100E',
    description:
      'Cuerda pulsada de tono cálido, aire andino en pentatónica y grave acústico de madera.',
    bassNotes: [82.41, 123.47, 98.0, 146.83, 73.42, 110.0, 82.41, 123.47],
    arpNotes: [329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63, 293.66, 293.66, 392.0, 440.0, 587.33, 493.88, 440.0, 392.0, 329.63],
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

function createNoiseBurstBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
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
  const stepSec = 60 / track.bpm / 2; // eighth-note grid
  const barIndex = Math.floor(step / 8) % track.padChords.length;
  const beatInBar = step % 8;

  // Bass voice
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

  // Arpeggio / rhythm motif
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

    // Subtle analog slapback repeat on synth87 and postpunk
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

  // Sustained chord pad / organ at start of each bar
  if (beatInBar === 0) {
    const chord = track.padChords[barIndex];
    chord.forEach((freq, idx) => {
      const padOsc = ctx.createOscillator();
      const padGain = ctx.createGain();
      const padFilter = ctx.createBiquadFilter();
      padOsc.type =
        track.synthStyle === 'fuzz'
          ? 'sawtooth'
          : track.synthStyle === 'synth87'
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

  // Melodic top line (every 2 steps on alternate bars)
  if (beatInBar % 2 === 0 && Math.floor(step / 8) % 2 === 1) {
    const leadFreq = track.leadPattern[beatInBar];
    if (leadFreq > 0) {
      const leadOsc = ctx.createOscillator();
      const leadGain = ctx.createGain();
      leadOsc.type = track.synthStyle === 'fuzz' ? 'sawtooth' : 'triangle';
      leadOsc.frequency.setValueAtTime(leadFreq, now);
      if (track.synthStyle === 'folk76') {
        leadOsc.frequency.linearRampToValueAtTime(leadFreq * 1.008, now + stepSec * 0.6);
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

  // Analog Kick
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
    kickOsc.frequency.setValueAtTime(track.synthStyle === 'folk76' ? 98 : 132, now);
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

  // Analog Snare / Brush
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
    // Soft hi-hat tick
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
          className="h-full w-full block"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#1C1A17" />
          <rect x="24" y="24" width="54" height="272" fill="#2F2B26" />
          <rect x="92" y="64" width="70" height="232" fill="#E6DAC3" />
          <rect x="176" y="38" width="46" height="258" fill="#3B352F" />
          <rect x="236" y="102" width="60" height="194" fill="#27231F" />
          <rect x="0" y="148" width="320" height="28" fill="#D96B27" />
          <line x1="0" y1="92" x2="320" y2="210" stroke="#E6DAC3" strokeWidth="1.5" strokeOpacity={strokeOpacity} />
          <line x1="0" y1="106" x2="320" y2="224" stroke="#E6DAC3" strokeWidth="1" strokeOpacity="0.45" />
          <circle cx="127" cy="108" r="18" fill="#11100E" />
          <rect x="24" y="268" width="272" height="2" fill="#E6DAC3" fillOpacity="0.7" />
        </svg>
      );
    case 'DE-002':
      return (
        <svg
          viewBox="0 0 320 320"
          className="h-full w-full block"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#11100E" />
          <circle cx="160" cy="136" r="118" fill="none" stroke="#E6DAC3" strokeWidth="12" />
          <circle cx="160" cy="136" r="90" fill="none" stroke="#D96B27" strokeWidth="14" />
          <circle cx="160" cy="136" r="62" fill="none" stroke="#E6DAC3" strokeWidth="9" />
          <circle cx="160" cy="136" r="36" fill="#D96B27" />
          <path d="M0 198 Q80 162 160 198 T320 198 L320 320 L0 320 Z" fill="#E6DAC3" />
          <path d="M0 232 Q80 202 160 232 T320 232 L320 320 L0 320 Z" fill="#2A2622" />
          <path d="M0 268 Q80 246 160 268 T320 268 L320 320 L0 320 Z" fill="#11100E" />
          <rect x="28" y="286" width="84" height="6" fill="#D96B27" />
        </svg>
      );
    case 'DE-003':
      return (
        <svg
          viewBox="0 0 320 320"
          className="h-full w-full block"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#141311" />
          <circle cx="242" cy="74" r="34" fill="#E6DAC3" />
          <circle cx="256" cy="68" r="30" fill="#141311" />
          <polygon points="48,320 160,130 272,320" fill="#2A2622" />
          <polygon points="96,320 160,182 224,320" fill="#D96B27" fillOpacity="0.88" />
          <g stroke="#E6DAC3" strokeWidth="1" strokeOpacity="0.45">
            <line x1="0" y1="210" x2="320" y2="210" />
            <line x1="0" y1="242" x2="320" y2="242" />
            <line x1="0" y1="278" x2="320" y2="278" />
            <line x1="160" y1="130" x2="0" y2="320" />
            <line x1="160" y1="130" x2="320" y2="320" />
          </g>
          <rect x="28" y="28" width="120" height="6" fill="#D96B27" />
          <rect x="28" y="42" width="76" height="4" fill="#E6DAC3" />
        </svg>
      );
    case 'DE-004':
      return (
        <svg
          viewBox="0 0 320 320"
          className="h-full w-full block"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#DCCBB0" />
          <polygon points="160,40 272,152 160,264 48,152" fill="#2A2622" />
          <polygon points="160,72 240,152 160,232 80,152" fill="#D96B27" />
          <polygon points="160,104 208,152 160,200 112,152" fill="#E6DAC3" />
          <circle cx="160" cy="152" r="24" fill="#11100E" />
          <rect x="28" y="274" width="264" height="18" fill="#11100E" />
          <rect x="28" y="28" width="264" height="8" fill="#2A2622" />
          <line x1="160" y1="0" x2="160" y2="320" stroke="#11100E" strokeWidth="1" strokeOpacity="0.22" />
        </svg>
      );
    case 'DE-005':
      return (
        <svg
          viewBox="0 0 320 320"
          className="h-full w-full block"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#8E3B27" />
          <circle cx="122" cy="160" r="88" fill="#11100E" />
          <circle cx="198" cy="160" r="68" fill="#E6DAC3" />
          <circle cx="198" cy="160" r="30" fill="#D96B27" />
          <g stroke="#11100E" strokeWidth="4">
            <line x1="40" y1="0" x2="110" y2="320" />
            <line x1="78" y1="0" x2="148" y2="320" />
            <line x1="252" y1="0" x2="310" y2="260" />
          </g>
          <rect x="22" y="278" width="276" height="10" fill="#11100E" />
        </svg>
      );
    case 'DE-006':
      return (
        <svg
          viewBox="0 0 320 320"
          className="h-full w-full block"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#E6DAC3" />
          <circle cx="160" cy="160" r="112" fill="none" stroke="#11100E" strokeWidth="3" strokeDasharray="10 8" />
          <circle cx="160" cy="160" r="78" fill="#2A2622" />
          <polygon points="184,26 112,166 164,166 128,294 218,136 166,136" fill="#D96B27" />
          <rect x="26" y="26" width="52" height="52" fill="#11100E" />
          <rect x="242" y="242" width="52" height="52" fill="#11100E" />
          <line x1="26" y1="294" x2="220" y2="294" stroke="#11100E" strokeWidth="4" />
        </svg>
      );
    case 'DE-007':
      return (
        <svg
          viewBox="0 0 320 320"
          className="h-full w-full block"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#32352C" />
          <polygon points="0,224 94,116 178,202 252,92 320,180 320,320 0,320" fill="#1B1C18" />
          <polygon points="0,256 112,172 198,236 276,162 320,214 320,320 0,320" fill="#E6DAC3" fillOpacity="0.92" />
          <polygon points="0,282 140,220 228,268 320,236 320,320 0,320" fill="#2A2622" />
          <circle cx="160" cy="74" r="24" fill="#D96B27" />
          <line x1="160" y1="0" x2="160" y2="320" stroke="#D96B27" strokeWidth="1.5" strokeOpacity="0.7" />
          <line x1="0" y1="74" x2="320" y2="74" stroke="#E6DAC3" strokeWidth="1" strokeOpacity="0.35" />
        </svg>
      );
    default:
      return (
        <svg
          viewBox="0 0 320 320"
          className="h-full w-full block"
          aria-hidden="true"
        >
          <rect width="320" height="320" fill="#191714" />
          <rect x="28" y="64" width="264" height="192" fill="#2A2622" stroke="#E6DAC3" strokeWidth="2" />
          <circle cx="106" cy="146" r="46" fill="#11100E" stroke="#E6DAC3" strokeWidth="4" />
          <circle cx="106" cy="146" r="14" fill="#D96B27" />
          <circle cx="214" cy="146" r="46" fill="#11100E" stroke="#E6DAC3" strokeWidth="4" />
          <circle cx="214" cy="146" r="14" fill="#D96B27" />
          <path d="M62 162 L92 224 L228 224 L258 162" fill="none" stroke="#D96B27" strokeWidth="4" />
          <rect x="64" y="232" width="192" height="10" fill="#E6DAC3" />
          <rect x="28" y="34" width="90" height="8" fill="#D96B27" />
        </svg>
      );
  }
}

export function DiscosEternosSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<GenreFilter>('Todos');

  // Turntable & Web Audio player state
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [volume, setVolume] = useState(0.62);
  const [isMuted, setIsMuted] = useState(false);
  const [audioMode, setAudioMode] = useState<AudioMode>('idle');

  // Cart drawer state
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

  const synthRef = useRef<SynthEngine | null>(null);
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
      masterGain.connect(ctx.destination);

      // Subtle dusty vinyl surface crackle loop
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

  // Clean up audio and timers on unmount
  useEffect(() => {
    return () => {
      disposeAudioEngine();
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, [disposeAudioEngine]);

  // Sync volume slider changes smoothly to master gain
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

  // Live playback progress timer (runs smoothly even in silent headless mode)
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

  // Close drawer with Escape and lock body scroll while open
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
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#11100E] text-[#E6DAC3] font-sans selection:bg-[#D96B27] selection:text-[#11100E]">
      {/* Subtle analog film grain overlay */}
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none fixed inset-0 z-40 opacity-[0.14]"
      />

      {/* 1. HEADER — Indie Record Label Masthead */}
      <header className="sticky top-0 z-30 border-b border-[#E6DAC3]/15 bg-[#11100E]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a
            href="#inicio"
            className="flex min-w-0 items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D96B27]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#E6DAC3]/35 bg-[#2A2622] text-[#D96B27]">
              <Disc3 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-syne text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#E6DAC3] sm:text-base sm:tracking-[0.14em]">
                DISCOS ETERNOS
              </span>
              <span className="block truncate font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8AA92]">
                BARRANCO · CATÁLOGO
              </span>
            </span>
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-7 md:flex"
          >
            <a
              href="#cabina"
              className="font-mono text-xs uppercase tracking-[0.16em] text-[#E6DAC3]/80 transition-colors hover:text-[#D96B27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D96B27]"
            >
              Cabina 33⅓
            </a>
            <a
              href="#batea"
              className="font-mono text-xs uppercase tracking-[0.16em] text-[#E6DAC3]/80 transition-colors hover:text-[#D96B27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D96B27]"
            >
              Batea de LPs
            </a>
            <a
              href="#archivo"
              className="font-mono text-xs uppercase tracking-[0.16em] text-[#E6DAC3]/80 transition-colors hover:text-[#D96B27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D96B27]"
            >
              Archivo & Tienda
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Abrir batea de reserva, ${cartCount} ${cartCount === 1 ? 'disco' : 'discos'}`}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#D96B27] bg-[#D96B27] px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#11100E] transition-colors hover:bg-[#E6DAC3] hover:border-[#E6DAC3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6DAC3]"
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
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#E6DAC3]/30 bg-[#1B1916] text-[#E6DAC3] transition-colors hover:border-[#D96B27] hover:text-[#D96B27] md:hidden"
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
        {mobileMenuOpen && (
          <div className="border-t border-[#E6DAC3]/15 bg-[#161411] md:hidden">
            <nav
              aria-label="Menú móvil"
              className="flex flex-col divide-y divide-[#E6DAC3]/10 px-4 py-2"
            >
              <a
                href="#cabina"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#E6DAC3]"
              >
                <span>01 / Cabina de escucha</span>
                <Headphones className="h-3.5 w-3.5 text-[#D96B27]" aria-hidden="true" />
              </a>
              <a
                href="#batea"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#E6DAC3]"
              >
                <span>02 / Batea de vinilos</span>
                <Disc3 className="h-3.5 w-3.5 text-[#D96B27]" aria-hidden="true" />
              </a>
              <a
                href="#archivo"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#E6DAC3]"
              >
                <span>03 / Barranco & prensados</span>
                <MapPin className="h-3.5 w-3.5 text-[#D96B27]" aria-hidden="true" />
              </a>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* 2. HERO — Atmospheric Dark Vinyl Turntable Stage */}
        <section
          id="inicio"
          className="relative overflow-hidden border-b border-[#E6DAC3]/20 bg-[#11100E]"
        >
          <div className="absolute inset-0">
            <img
              src={HERO_IMAGE}
              alt="Tornamesa analógica girando un vinilo frente a bateas de madera en Discos Eternos, Barranco"
              className="h-full w-full object-cover object-center opacity-55"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#11100E] via-[#11100E]/82 to-[#11100E]/35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#11100E] via-transparent to-[#11100E]/45"
            />
          </div>

          <div className="relative z-10 mx-auto flex max-w-7xl flex-col justify-between gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:min-h-[600px] lg:px-8 lg:py-24">
            <div className="max-w-3xl">
              <div className="mb-6 inline-flex flex-wrap items-center gap-2 border border-[#E6DAC3]/30 bg-[#11100E]/85 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E6DAC3]">
                <span className="h-2 w-2 bg-[#D96B27]" aria-hidden="true" />
                <span>Sello independiente · Lima</span>
                <span className="text-[#E6DAC3]/40">|</span>
                <span className="text-[#D96B27]">DE-001 → DE-008</span>
              </div>

              <h1 className="font-syne text-3xl font-extrabold leading-[1.03] tracking-[-0.025em] text-[#E6DAC3] sm:text-5xl lg:text-[4.15rem]">
                Prensados de culto que no desaparecen en el algoritmo
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#E6DAC3]/85 sm:text-base lg:text-lg">
                Reediciones numeradas en 180 gramos de rock peruano, psicodelia
                de los setenta y post-punk limeño de los ochenta. Transferencia
                analógica directa y venta en batea desde Barranco.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#cabina"
                  className="inline-flex items-center justify-center gap-2.5 border border-[#D96B27] bg-[#D96B27] px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#11100E] transition-colors hover:bg-[#E6DAC3] hover:border-[#E6DAC3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6DAC3]"
                >
                  <Headphones className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Ir a cabina de escucha</span>
                </a>
                <a
                  href="#batea"
                  className="inline-flex items-center justify-center gap-2.5 border border-[#E6DAC3]/50 bg-[#11100E]/80 px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#E6DAC3] transition-colors hover:border-[#D96B27] hover:text-[#D96B27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D96B27]"
                >
                  <span>Explorar catálogo</span>
                  <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Catalog index strip */}
            <div className="grid grid-cols-2 border border-[#E6DAC3]/25 bg-[#11100E]/88 sm:grid-cols-4">
              <div className="border-b border-r border-[#E6DAC3]/20 p-3.5 sm:border-b-0 sm:p-4">
                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8AA92]">
                  Referencia
                </span>
                <span className="mt-1 block font-mono text-sm font-semibold tabular-nums text-[#E6DAC3]">
                  33⅓ RPM · 180g
                </span>
              </div>
              <div className="border-b border-[#E6DAC3]/20 p-3.5 sm:border-b-0 sm:border-r sm:p-4">
                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8AA92]">
                  Catálogo activo
                </span>
                <span className="mt-1 block font-mono text-sm font-semibold tabular-nums text-[#E6DAC3]">
                  08 LPs numerados
                </span>
              </div>
              <div className="border-r border-[#E6DAC3]/20 p-3.5 sm:p-4">
                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8AA92]">
                  Cabina demo
                </span>
                <span className="mt-1 block font-mono text-sm font-semibold tabular-nums text-[#D96B27]">
                  04 cortes Web Audio
                </span>
              </div>
              <div className="p-3.5 sm:p-4">
                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8AA92]">
                  Mostrador
                </span>
                <span className="mt-1 block font-mono text-sm font-semibold text-[#E6DAC3]">
                  Jr. Domeyer 248
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE TURNTABLE PREVIEW PLAYER (Web Audio API Synthesis) */}
        <section
          id="cabina"
          className="border-b border-[#E6DAC3]/20 bg-[#191714] py-14 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col gap-4 border-b border-[#E6DAC3]/20 pb-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D96B27]">
                  Sección 01 · Cabina de escucha analógica
                </p>
                <h2 className="mt-2 font-syne text-2xl font-extrabold tracking-[-0.02em] text-[#E6DAC3] sm:text-4xl">
                  Tornamesa interactiva de prueba
                </h2>
              </div>
              <div className="inline-flex w-fit items-center gap-2 border border-[#E6DAC3]/25 bg-[#11100E] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#B8AA92]">
                <span
                  className={`h-2 w-2 ${
                    isPlaying
                      ? 'bg-[#D96B27] animate-pulse'
                      : 'bg-[#E6DAC3]/35'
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

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Turntable Plinth + Vinyl Record + Tonearm */}
              <div className="flex flex-col border border-[#E6DAC3]/25 bg-[#2A2622] lg:col-span-7">
                {/* Deck top placard */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC3]/20 bg-[#1F1C18] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#B8AA92]">
                  <span>DE-DECK MKII · DIRECT DRIVE</span>
                  <span className="tabular-nums text-[#E6DAC3]">
                    {activeTrack.matrix} · {activeTrack.bpm} BPM
                  </span>
                </div>

                {/* Turntable surface */}
                <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#221F1B] px-4 py-10 sm:px-8 sm:py-12">
                  {/* Subtle brushed lines & corner fasteners */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, rgba(230,218,195,0.08) 0px, rgba(230,218,195,0.08) 1px, transparent 1px, transparent 4px)',
                    }}
                  />
                  <span aria-hidden="true" className="absolute left-3 top-3 h-2 w-2 border border-[#E6DAC3]/35 bg-[#11100E]" />
                  <span aria-hidden="true" className="absolute right-3 top-3 h-2 w-2 border border-[#E6DAC3]/35 bg-[#11100E]" />
                  <span aria-hidden="true" className="absolute bottom-3 left-3 h-2 w-2 border border-[#E6DAC3]/35 bg-[#11100E]" />
                  <span aria-hidden="true" className="absolute bottom-3 right-3 h-2 w-2 border border-[#E6DAC3]/35 bg-[#11100E]" />

                  {/* Strobe / speed indicator */}
                  <div className="absolute bottom-4 left-4 hidden sm:flex items-center gap-2 border border-[#E6DAC3]/20 bg-[#11100E]/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#E6DAC3]">
                    <span
                      className={`h-1.5 w-1.5 ${
                        isPlaying ? 'bg-[#D96B27]' : 'bg-[#6F6658]'
                      }`}
                    />
                    <span>33</span>
                    <span className="text-[#E6DAC3]/40">/</span>
                    <span className="text-[#B8AA92]">45</span>
                  </div>

                  {/* Spinning Vinyl Platter + Pivoting Tonearm */}
                  <div className="relative mx-auto flex w-full max-w-[360px] items-center justify-center">
                    <div className="relative h-[228px] w-[228px] shrink-0 sm:h-[280px] sm:w-[280px]">
                      {/* Aluminum platter rim */}
                      <div
                        className="absolute -inset-2.5 rounded-full border border-[#E6DAC3]/30 bg-[#181614]"
                        style={{
                          boxShadow:
                            'inset 0 0 0 2px rgba(230,218,195,0.08), 0 18px 36px rgba(0,0,0,0.55)',
                        }}
                      />

                      {/* Vinyl Disc */}
                      <div
                        className={`relative h-full w-full rounded-full bg-[#11100E] ${
                          isPlaying ? 'animate-vinyl' : 'animate-vinyl-paused'
                        }`}
                        style={{
                          backgroundImage:
                            'repeating-radial-gradient(circle at center, #11100E 0px, #11100E 3px, #1E1C19 3.5px, #11100E 5px)',
                          boxShadow: 'inset 0 0 0 1px rgba(230,218,195,0.16)',
                        }}
                      >
                        {/* Specular groove reflection */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full opacity-35"
                          style={{
                            background:
                              'conic-gradient(from 32deg, transparent 0deg, rgba(230,218,195,0.22) 26deg, transparent 58deg, transparent 180deg, rgba(217,107,39,0.2) 210deg, transparent 245deg)',
                          }}
                        />

                        {/* Center paper label */}
                        <div
                          className="absolute left-1/2 top-1/2 flex h-[38%] w-[38%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-[#11100E]/40 p-2 text-center"
                          style={{
                            backgroundColor: activeTrack.labelColor,
                            color: activeTrack.labelAccent,
                          }}
                        >
                          <span className="font-mono text-[8px] font-bold uppercase tracking-[0.18em] sm:text-[9px]">
                            {activeTrack.catalogCode}
                          </span>
                          <span className="mt-0.5 line-clamp-2 font-syne text-[8px] font-extrabold leading-tight uppercase sm:text-[9px]">
                            {activeTrack.title}
                          </span>
                          <span className="mt-1 font-mono text-[7px] uppercase tracking-[0.15em] opacity-80">
                            LADO A · 33⅓
                          </span>
                          {/* Spindle hole */}
                          <span
                            aria-hidden="true"
                            className="absolute h-2.5 w-2.5 rounded-full border border-[#11100E]/50 bg-[#11100E]"
                          />
                        </div>
                      </div>

                      {/* Brass spindle cap */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E6DAC3]"
                      />
                    </div>

                    {/* Articulated Tonearm (swings onto the vinyl when playing) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-1 -top-2 h-[186px] w-[62px] origin-[31px_22px] transition-transform duration-700 ease-out sm:-right-3 sm:h-[224px]"
                      style={{
                        transform: isPlaying ? 'rotate(24deg)' : 'rotate(2deg)',
                      }}
                    >
                      {/* Pivot gimbal base */}
                      <div className="absolute left-1/2 top-0 h-11 w-11 -translate-x-1/2 rounded-full border-2 border-[#E6DAC3]/40 bg-[#171512]">
                        <div className="absolute inset-2 rounded-full border border-[#D96B27]/70 bg-[#2A2622]" />
                        <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E6DAC3]" />
                      </div>
                      {/* Counterweight */}
                      <div className="absolute left-1/2 -top-2 h-4 w-6 -translate-x-1/2 border border-[#E6DAC3]/40 bg-[#3B352E]" />
                      {/* Arm tube */}
                      <div className="absolute left-1/2 top-9 h-[118px] w-1.5 -translate-x-1/2 bg-gradient-to-b from-[#E6DAC3] via-[#A99D88] to-[#E6DAC3] sm:h-[146px]" />
                      {/* Angled headshell & amber stylus */}
                      <div
                        className="absolute left-1/2 top-[148px] h-7 w-4 -translate-x-1/2 border border-[#E6DAC3]/60 bg-[#11100E] sm:top-[178px]"
                        style={{ transform: 'translateX(-50%) rotate(16deg)' }}
                      >
                        <div className="absolute -bottom-1 left-1/2 h-2 w-1.5 -translate-x-1/2 bg-[#D96B27]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Transport controls & live scrub bar */}
                <div className="border-t border-[#E6DAC3]/20 bg-[#14120F] p-4 sm:p-5">
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="border border-[#D96B27]/70 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D96B27]">
                          {activeTrack.catalogCode}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B8AA92]">
                          {activeTrack.subtitle} · {activeTrack.keyLabel}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-syne text-lg font-bold text-[#E6DAC3] sm:text-xl">
                        {activeTrack.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#B8AA92]">
                        {activeTrack.artist} ({activeTrack.year}) — {activeTrack.description}
                      </p>
                    </div>

                    {activeCatalogRecord && (
                      <button
                        type="button"
                        onClick={() => handleAddToCart(activeCatalogRecord.id)}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[#E6DAC3]/35 bg-[#1F1C18] px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E6DAC3] transition-colors hover:border-[#D96B27] hover:text-[#D96B27]"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        <span>LP {formatSoles(activeCatalogRecord.price)}</span>
                      </button>
                    )}
                  </div>

                  {/* Scrub bar */}
                  <div className="mb-4">
                    <div className="relative flex items-center">
                      <div className="pointer-events-none absolute inset-x-0 h-1.5 bg-[#2A2622]">
                        <div
                          className="h-full bg-[#D96B27]"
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
                        className="relative z-10 h-5 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-2.5 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-[#11100E] [&::-moz-range-thumb]:bg-[#E6DAC3] [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-[#11100E] [&::-webkit-slider-thumb]:bg-[#E6DAC3]"
                      />
                    </div>
                    <div className="mt-1 flex items-center justify-between font-mono text-[11px] tabular-nums text-[#B8AA92]">
                      <span>{formatTime(elapsedSec)}</span>
                      <span className="text-[10px] uppercase tracking-[0.15em]">
                        Bucle analógico de muestra
                      </span>
                      <span>{formatTime(activeTrack.durationSec)}</span>
                    </div>
                  </div>

                  {/* Playback buttons + volume */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => selectTrack(activeTrackIndex - 1, isPlaying)}
                        aria-label="Pista anterior"
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#E6DAC3]/30 bg-[#1F1C18] text-[#E6DAC3] transition-colors hover:border-[#D96B27] hover:text-[#D96B27]"
                      >
                        <SkipBack className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        aria-label={isPlaying ? 'Pausar tornamesa' : 'Reproducir pista'}
                        className="inline-flex h-10 cursor-pointer items-center gap-2 border border-[#D96B27] bg-[#D96B27] px-5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#11100E] transition-colors hover:bg-[#E6DAC3] hover:border-[#E6DAC3]"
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
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#E6DAC3]/30 bg-[#1F1C18] text-[#E6DAC3] transition-colors hover:border-[#D96B27] hover:text-[#D96B27]"
                      >
                        <SkipForward className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 border border-[#E6DAC3]/20 bg-[#1F1C18] px-3 py-2">
                      <button
                        type="button"
                        onClick={() => setIsMuted((prev) => !prev)}
                        aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                        className="cursor-pointer text-[#E6DAC3] transition-colors hover:text-[#D96B27]"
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
                        className="h-1.5 w-20 cursor-pointer accent-[#D96B27] sm:w-24"
                      />
                      <span className="w-8 text-right font-mono text-[10px] tabular-nums text-[#B8AA92]">
                        {Math.round((isMuted ? 0 : volume) * 100)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: 4-Track Analog Demo Cue Sheet */}
              <div className="flex flex-col border border-[#E6DAC3]/25 bg-[#11100E] lg:col-span-5">
                <div className="flex items-center justify-between border-b border-[#E6DAC3]/20 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8AA92]">
                  <span>Hoja de escucha · Lado A</span>
                  <span className="text-[#D96B27]">4 cortes</span>
                </div>

                <div className="divide-y divide-[#E6DAC3]/15">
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
                            ? 'bg-[#2A2622]'
                            : 'bg-[#11100E] hover:bg-[#1B1916]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border font-mono text-[11px] font-bold ${
                            isCurrent
                              ? 'border-[#D96B27] bg-[#D96B27] text-[#11100E]'
                              : 'border-[#E6DAC3]/25 bg-[#1A1815] text-[#E6DAC3] group-hover:border-[#D96B27]'
                          }`}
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
                            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D96B27]">
                              {track.catalogCode}
                            </span>
                            <span className="border border-[#E6DAC3]/20 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#B8AA92]">
                              {track.genreTag}
                            </span>
                          </span>
                          <span className="mt-1 block font-syne text-sm font-bold text-[#E6DAC3] sm:text-base">
                            {track.title} — {track.subtitle}
                          </span>
                          <span className="mt-0.5 block text-xs text-[#B8AA92]">
                            {track.artist} · {track.bpm} BPM · {track.keyLabel}
                          </span>
                        </span>

                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#B8AA92]">
                          {formatTime(track.durationSec)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Analog audio technical note */}
                <div className="mt-auto border-t border-[#E6DAC3]/20 bg-[#181613] p-4">
                  <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#B8AA92]">
                    <SlidersHorizontal
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D96B27]"
                      aria-hidden="true"
                    />
                    <p>
                      Cada corte sintetiza en tiempo real acordes, bajo y
                      percusión analógica mediante{' '}
                      <span className="font-mono text-[#E6DAC3]">
                        Web Audio API
                      </span>{' '}
                      con saturación suave y ruido sutil de surco. Sin archivos
                      externos ni rastreadores.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. SEARCHABLE & FILTERABLE PERUVIAN VINYL CRATE — Kraft Sleeve Light Contrast */}
        <section
          id="batea"
          className="border-b border-[#11100E]/20 bg-[#E6DAC3] py-14 text-[#11100E] sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-5 border-b-2 border-[#11100E] pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8E3B27]">
                  Sección 02 · Catálogo de prensa & reediciones
                </p>
                <h2 className="mt-2 font-syne text-2xl font-extrabold tracking-[-0.02em] text-[#11100E] sm:text-4xl">
                  Batea peruana en 180g
                </h2>
              </div>

              {/* Search input */}
              <div className="w-full lg:max-w-sm">
                <label
                  htmlFor="crate-search"
                  className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4C4438]"
                >
                  Buscar por banda, disco o código
                </label>
                <div className="relative flex items-center">
                  <Search
                    className="pointer-events-none absolute left-3 h-4 w-4 text-[#4C4438]"
                    aria-hidden="true"
                  />
                  <input
                    id="crate-search"
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Ej. DE-002, psicodelia, Estación..."
                    className="w-full border-2 border-[#11100E] bg-[#F2E9D7] py-2.5 pl-9 pr-9 text-sm text-[#11100E] placeholder:text-[#6B6153] focus:outline-none focus:ring-2 focus:ring-[#D96B27]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-2.5 cursor-pointer p-1 text-[#11100E] hover:text-[#D96B27]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Genre tabs + result count */}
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
                      className={`cursor-pointer border border-[#11100E] px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                        isActive
                          ? 'bg-[#11100E] text-[#E6DAC3]'
                          : 'bg-[#F2E9D7] text-[#11100E] hover:bg-[#D96B27] hover:text-[#11100E]'
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] tabular-nums text-[#4C4438]">
                Mostrando {filteredRecords.length} de {VINYL_CATALOG.length} LPs
              </span>
            </div>

            {/* Catalog grid */}
            {filteredRecords.length === 0 ? (
              <div className="mt-10 border-2 border-dashed border-[#11100E]/40 bg-[#F2E9D7] px-6 py-12 text-center">
                <p className="font-syne text-lg font-bold text-[#11100E]">
                  No encontramos coincidencias en la batea
                </p>
                <p className="mt-2 text-sm text-[#4C4438]">
                  Prueba otro término o limpia el filtro para revisar los 8 LPs
                  del archivo.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedGenre('Todos');
                  }}
                  className="mt-5 cursor-pointer border border-[#11100E] bg-[#11100E] px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-[#E6DAC3] hover:bg-[#D96B27] hover:text-[#11100E]"
                >
                  Restablecer batea
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {filteredRecords.map((lp) => {
                  const isAddedFeedback = recentlyAddedId === lp.id;
                  const qtyInCart =
                    cart.find((item) => item.recordId === lp.id)?.qty ?? 0;

                  return (
                    <article
                      key={lp.id}
                      className="group flex flex-col border-2 border-[#11100E] bg-[#F2E9D7] transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      {/* Catalog card header strip */}
                      <div className="flex items-center justify-between border-b-2 border-[#11100E] bg-[#11100E] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#E6DAC3]">
                        <span>{lp.catalogCode}</span>
                        <span className="text-[#D96B27]">{lp.weight} · {lp.year}</span>
                      </div>

                      {/* Bespoke SVG Sleeve Artwork */}
                      <div className="relative overflow-hidden border-b-2 border-[#11100E] bg-[#11100E] p-3">
                        <div className="aspect-square w-full overflow-hidden border border-[#E6DAC3]/20">
                          <SleeveArtwork catalogCode={lp.catalogCode} />
                        </div>
                        <span className="absolute left-5 top-5 border border-[#11100E] bg-[#E6DAC3] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#11100E]">
                          {lp.editionBadge}
                        </span>
                      </div>

                      {/* Card metadata */}
                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5B5144]">
                          <span className="truncate">{lp.artist}</span>
                          <span className="shrink-0">{lp.reissueNote}</span>
                        </div>

                        <h3 className="mt-1 font-syne text-base font-extrabold leading-snug text-[#11100E]">
                          {lp.title}
                        </h3>

                        <p className="mt-2 flex-1 text-xs leading-relaxed text-[#4C4438]">
                          {lp.linerNote}
                        </p>

                        <div className="mt-4 flex items-center justify-between border-t border-[#11100E]/20 pt-3">
                          <div>
                            <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#5B5144]">
                              {lp.formatLabel}
                            </span>
                            <span className="font-mono text-lg font-bold tabular-nums text-[#11100E]">
                              {formatSoles(lp.price)}
                            </span>
                          </div>
                          <span className="border border-[#11100E]/30 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] tabular-nums text-[#4C4438]">
                            Stock {lp.stock}
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handlePreviewFromCrate(lp.trackIndex)}
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-[#11100E] bg-transparent px-2.5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#11100E] transition-colors hover:bg-[#11100E] hover:text-[#E6DAC3]"
                          >
                            <Play className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                            <span>Escuchar</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(lp.id)}
                            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 border px-2.5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                              isAddedFeedback
                                ? 'border-[#11100E] bg-[#11100E] text-[#E6DAC3]'
                                : 'border-[#11100E] bg-[#D96B27] text-[#11100E] hover:bg-[#11100E] hover:text-[#E6DAC3]'
                            }`}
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
                                  {qtyInCart > 0 ? `Agregar (${qtyInCart})` : 'Agregar LP'}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* 5. WORKING SLIDE-OVER VINYL CART DRAWER */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Batea de reserva de vinilos"
        >
          {/* Backdrop */}
          <div
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-[#11100E]/75 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          {/* Drawer sheet */}
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l-2 border-[#E6DAC3]/30 bg-[#141210] text-[#E6DAC3] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6DAC3]/20 px-5 py-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D96B27]">
                  Mostrador · Reserva numerada
                </p>
                <h2 className="mt-0.5 font-syne text-lg font-extrabold text-[#E6DAC3]">
                  Tu batea ({cartCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Cerrar batea"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#E6DAC3]/30 text-[#E6DAC3] transition-colors hover:border-[#D96B27] hover:text-[#D96B27]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="thin-scroll-dark flex-1 overflow-y-auto px-5 py-5">
              {receipt ? (
                <div className="border-2 border-[#D96B27] bg-[#1E1B17] p-5">
                  <div className="flex items-center justify-between border-b border-[#E6DAC3]/20 pb-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D96B27]">
                      Reserva registrada
                    </span>
                    <Check className="h-4 w-4 text-[#D96B27]" aria-hidden="true" />
                  </div>
                  <p className="mt-3 font-mono text-xl font-bold tracking-[0.06em] tabular-nums text-[#E6DAC3]">
                    {receipt.code}
                  </p>
                  <p className="mt-1 text-xs text-[#B8AA92]">
                    Separada para <span className="font-semibold text-[#E6DAC3]">{receipt.customerName}</span> ({receipt.customerContact}).
                  </p>

                  <div className="mt-4 divide-y divide-[#E6DAC3]/15 border-y border-[#E6DAC3]/20">
                    {receipt.items.map((item) => (
                      <div
                        key={item.catalogCode}
                        className="flex items-center justify-between py-2.5 text-xs"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="font-mono text-[10px] text-[#D96B27]">
                            {item.catalogCode}
                          </span>
                          <span className="ml-2 text-[#E6DAC3]">
                            {item.title}
                          </span>
                          <span className="block text-[11px] text-[#B8AA92]">
                            {item.artist} · Cant. {item.qty}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono tabular-nums text-[#E6DAC3]">
                          {formatSoles(item.unitPrice * item.qty)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 space-y-1.5 font-mono text-xs">
                    <div className="flex justify-between text-[#B8AA92]">
                      <span>Entrega</span>
                      <span>{receipt.delivery.label}</span>
                    </div>
                    <div className="flex justify-between text-[#B8AA92]">
                      <span>Subtotal</span>
                      <span className="tabular-nums">{formatSoles(receipt.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#B8AA92]">
                      <span>Envío</span>
                      <span className="tabular-nums">{formatSoles(receipt.delivery.cost)}</span>
                    </div>
                    <div className="flex justify-between border-t border-[#E6DAC3]/20 pt-2 text-sm font-bold text-[#E6DAC3]">
                      <span>Total reservado</span>
                      <span className="tabular-nums text-[#D96B27]">
                        {formatSoles(receipt.total)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 text-[11px] leading-relaxed text-[#B8AA92]">
                    Presenta este código en Jr. Domeyer 248, Barranco (o espera
                    la confirmación de despacho). La reserva demo se mantiene
                    sin cargo real.
                  </p>

                  <button
                    type="button"
                    onClick={resetReservation}
                    className="mt-5 w-full cursor-pointer border border-[#E6DAC3] bg-[#E6DAC3] py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#11100E] transition-colors hover:bg-[#D96B27] hover:border-[#D96B27]"
                  >
                    Volver a la batea
                  </button>
                </div>
              ) : cartDetails.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center border border-dashed border-[#E6DAC3]/25 px-6 py-14 text-center">
                  <Disc3 className="h-10 w-10 text-[#D96B27]/80" aria-hidden="true" />
                  <p className="mt-4 font-syne text-base font-bold text-[#E6DAC3]">
                    Tu batea está vacía
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B8AA92]">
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
                    className="mt-6 cursor-pointer border border-[#D96B27] bg-[#D96B27] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#11100E] hover:bg-[#E6DAC3] hover:border-[#E6DAC3]"
                  >
                    Explorar LPs
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Cart items */}
                  <ul className="divide-y divide-[#E6DAC3]/15 border border-[#E6DAC3]/20 bg-[#1B1815]">
                    {cartDetails.map(({ record, qty }) => (
                      <li key={record.id} className="flex gap-3 p-3.5">
                        <div className="h-16 w-16 shrink-0 overflow-hidden border border-[#E6DAC3]/25 bg-[#11100E]">
                          <SleeveArtwork
                            catalogCode={record.catalogCode}
                            compact
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D96B27]">
                                {record.catalogCode} · {record.weight}
                              </span>
                              <p className="truncate font-syne text-sm font-bold text-[#E6DAC3]">
                                {record.title}
                              </p>
                              <p className="truncate text-[11px] text-[#B8AA92]">
                                {record.artist}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(record.id)}
                              aria-label={`Quitar ${record.title}`}
                              className="cursor-pointer p-1 text-[#B8AA92] hover:text-[#D96B27]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#E6DAC3]/25 bg-[#11100E]">
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(record.id, -1)}
                                aria-label={`Reducir cantidad de ${record.title}`}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#E6DAC3] hover:bg-[#2A2622]"
                              >
                                <Minus className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <span className="w-7 text-center font-mono text-xs tabular-nums text-[#E6DAC3]">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(record.id, 1)}
                                aria-label={`Aumentar cantidad de ${record.title}`}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#E6DAC3] hover:bg-[#2A2622]"
                              >
                                <Plus className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                            <span className="font-mono text-sm font-bold tabular-nums text-[#E6DAC3]">
                              {formatSoles(record.price * qty)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Delivery picker */}
                  <fieldset>
                    <legend className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B8AA92]">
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
                                ? 'border-[#D96B27] bg-[#2A2622]'
                                : 'border-[#E6DAC3]/20 bg-[#1B1815] hover:border-[#E6DAC3]/45'
                            }`}
                          >
                            <span className="flex items-start gap-2.5">
                              <input
                                type="radio"
                                name="delivery-method"
                                value={opt.id}
                                checked={checked}
                                onChange={() => setDeliveryId(opt.id)}
                                className="mt-0.5 accent-[#D96B27]"
                              />
                              <span>
                                <span className="block text-xs font-semibold text-[#E6DAC3]">
                                  {opt.label}
                                </span>
                                <span className="block text-[11px] text-[#B8AA92]">
                                  {opt.eta}
                                </span>
                              </span>
                            </span>
                            <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-[#D96B27]">
                              {formatSoles(opt.cost)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Reservation form */}
                  <form
                    id="reservation-form"
                    onSubmit={handleConfirmReservation}
                    className="space-y-3 border-t border-[#E6DAC3]/15 pt-4"
                  >
                    <div>
                      <label
                        htmlFor="reserve-name"
                        className="mb-1 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#B8AA92]"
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
                        className="w-full border border-[#E6DAC3]/30 bg-[#11100E] px-3 py-2 text-sm text-[#E6DAC3] placeholder:text-[#6F6658] focus:border-[#D96B27] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reserve-contact"
                        className="mb-1 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#B8AA92]"
                      >
                        Correo o WhatsApp (opcional)
                      </label>
                      <input
                        id="reserve-contact"
                        type="text"
                        value={customerContact}
                        onChange={(event) => setCustomerContact(event.target.value)}
                        placeholder="valeria@correo.pe / 999 000 000"
                        className="w-full border border-[#E6DAC3]/30 bg-[#11100E] px-3 py-2 text-sm text-[#E6DAC3] placeholder:text-[#6F6658] focus:border-[#D96B27] focus:outline-none"
                      />
                    </div>
                    {formError && (
                      <p
                        role="alert"
                        className="border border-[#D96B27] bg-[#D96B27]/15 px-3 py-2 text-xs text-[#E6DAC3]"
                      >
                        {formError}
                      </p>
                    )}
                  </form>
                </div>
              )}
            </div>

            {/* Sticky totals & checkout action */}
            {!receipt && cartDetails.length > 0 && (
              <div className="border-t border-[#E6DAC3]/25 bg-[#11100E] px-5 py-4">
                <div className="space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between text-[#B8AA92]">
                    <span>Subtotal ({cartCount} {cartCount === 1 ? 'LP' : 'LPs'})</span>
                    <span className="tabular-nums">{formatSoles(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#B8AA92]">
                    <span>{selectedDelivery.label}</span>
                    <span className="tabular-nums">{formatSoles(selectedDelivery.cost)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#E6DAC3]/20 pt-2 text-base font-bold text-[#E6DAC3]">
                    <span>Total estimado</span>
                    <span className="tabular-nums text-[#D96B27]">
                      {formatSoles(total)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  form="reservation-form"
                  className="mt-4 w-full cursor-pointer border border-[#D96B27] bg-[#D96B27] py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#11100E] transition-colors hover:bg-[#E6DAC3] hover:border-[#E6DAC3]"
                >
                  Confirmar reserva · {formatSoles(total)}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* 6. ANALOG ZINE FOOTER */}
      <footer
        id="archivo"
        className="border-t border-[#E6DAC3]/20 bg-[#11100E] pb-24 pt-12 text-[#E6DAC3]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 border-b border-[#E6DAC3]/20 pb-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center border border-[#D96B27] text-[#D96B27]">
                  <Disc3 className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-syne text-lg font-extrabold uppercase tracking-[0.14em]">
                  DISCOS ETERNOS
                </span>
              </div>
              <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#B8AA92]">
                Sello discográfico independiente y batea especializada en
                prensados de culto de rock peruano, psicodelia, folk eléctrico y
                post-punk de los ochenta.
              </p>
            </div>

            <div className="md:col-span-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D96B27]">
                Tienda & Cabina · Barranco
              </p>
              <address className="mt-3 not-italic text-xs leading-relaxed text-[#E6DAC3]/90">
                <span className="block">Jr. Domeyer 248, interior 4</span>
                <span className="block">Barranco, Lima — Perú</span>
                <span className="mt-2 block font-mono text-[11px] text-[#B8AA92]">
                  Mié a Dom · 12:00 – 20:00 h
                </span>
                <span className="block font-mono text-[11px] text-[#B8AA92]">
                  archivo@discoseternos.pe
                </span>
              </address>
            </div>

            <div className="md:col-span-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D96B27]">
                Índice de catálogo
              </p>
              <ul className="mt-3 space-y-2 font-mono text-xs text-[#E6DAC3]/85">
                <li>
                  <a href="#inicio" className="hover:text-[#D96B27]">
                    00 / Portada
                  </a>
                </li>
                <li>
                  <a href="#cabina" className="hover:text-[#D96B27]">
                    01 / Cabina Web Audio
                  </a>
                </li>
                <li>
                  <a href="#batea" className="hover:text-[#D96B27]">
                    02 / Batea de 180g
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    className="cursor-pointer hover:text-[#D96B27]"
                  >
                    03 / Abrir reserva ({cartCount})
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#B8AA92] sm:flex-row sm:items-center sm:justify-between">
            <span>DE-CATÁLOGO · PRENSADO ANALÓGICO · LIMA</span>
            <span>
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default DiscosEternosSite;
