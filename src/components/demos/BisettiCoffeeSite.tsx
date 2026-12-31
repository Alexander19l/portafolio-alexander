"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Menu,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";

type OriginId = "cajamarca" | "junin" | "villa-rica";
type BrewMethodId = "v60" | "chemex" | "aeropress" | "prensa-francesa";
type BagWeight = "250g" | "500g" | "1kg";
type GrindType = "En grano" | "Espresso" | "V60 / Filtro" | "Prensa Francesa";

interface RoastPoint {
  minute: number;
  temp: number;
  label?: string;
}

interface CoffeeOrigin {
  id: OriginId;
  name: string;
  regionShort: string;
  altitude: string;
  process: string;
  varietal: string;
  harvest: string;
  lotCode: string;
  producerNote: string;
  scaScore: string;
  roastLevel: string;
  developmentPct: string;
  firstCrackMin: number;
  firstCrackTemp: number;
  dropMin: number;
  dropTemp: number;
  tastingNotes: readonly string[];
  description: string;
  recommendedMethod: BrewMethodId;
  sensory: {
    acidity: number;
    body: number;
    sweetness: number;
  };
  roastCurve: readonly RoastPoint[];
  prices: Record<BagWeight, number>;
}

interface BrewStage {
  name: string;
  endSec: number;
  targetPct: number;
  useBloom: boolean;
  cue: string;
}

interface BrewMethod {
  id: BrewMethodId;
  name: string;
  ratio: number;
  durationSec: number;
  tempC: number;
  grind: string;
  filterNote: string;
  pairOriginId: OriginId;
  stages: readonly BrewStage[];
}

interface ReserveItem {
  key: string;
  originId: OriginId;
  originName: string;
  weight: BagWeight;
  grind: GrindType;
  unitPrice: number;
  quantity: number;
}

interface BagConfig {
  weight: BagWeight;
  grind: GrindType;
}

const ORIGINS: readonly CoffeeOrigin[] = [
  {
    id: "cajamarca",
    name: "Cajamarca · Jaén",
    regionShort: "Cajamarca",
    altitude: "1,750 msnm",
    process: "Lavado",
    varietal: "Caturra & Borbón",
    harvest: "Junio – Septiembre",
    lotCode: "LOT-CAJ-04",
    producerNote:
      "Microfincas de ladera en el valle de Huabal, secado en camas elevadas.",
    scaScore: "86.5",
    roastLevel: "Medio-Claro",
    developmentPct: "16.5%",
    firstCrackMin: 8.6,
    firstCrackTemp: 195,
    dropMin: 10.3,
    dropTemp: 204,
    tastingNotes: ["Jazmín", "Panela", "Mandarina", "Cacao fino"],
    description:
      "Taza luminosa y precisa. Su fermentación lavada con agua de altura resalta acidez cítrica sedosa y un final dulce a cacao peruano.",
    recommendedMethod: "v60",
    sensory: {
      acidity: 8.8,
      body: 7.0,
      sweetness: 8.4,
    },
    roastCurve: [
      { minute: 0, temp: 194 },
      { minute: 1.5, temp: 108, label: "TP" },
      { minute: 3.0, temp: 129 },
      { minute: 4.6, temp: 152, label: "Maillard" },
      { minute: 6.5, temp: 174 },
      { minute: 8.6, temp: 195, label: "1er Crack" },
      { minute: 10.3, temp: 204, label: "Descarga" },
    ],
    prices: {
      "250g": 42,
      "500g": 78,
      "1kg": 146,
    },
  },
  {
    id: "junin",
    name: "Junín · Chanchamayo",
    regionShort: "Junín",
    altitude: "1,600 msnm",
    process: "Honey",
    varietal: "Typica & Caturra",
    harvest: "Mayo – Agosto",
    lotCode: "LOT-JUN-09",
    producerNote:
      "Parcelas familiares en selva alta con despulpado artesanal y secado al sol.",
    scaScore: "85.0",
    roastLevel: "Medio",
    developmentPct: "18.9%",
    firstCrackMin: 9.0,
    firstCrackTemp: 196,
    dropMin: 11.1,
    dropTemp: 207,
    tastingNotes: [
      "Miel de chancaca",
      "Almendra tostada",
      "Naranja confitada",
      "Caramelo",
    ],
    description:
      "Perfil clásico de la casa desde mediados de siglo: cuerpo envolvente, dulzor meloso y notas equilibradas de frutos secos tostados.",
    recommendedMethod: "prensa-francesa",
    sensory: {
      acidity: 6.9,
      body: 8.6,
      sweetness: 8.7,
    },
    roastCurve: [
      { minute: 0, temp: 198 },
      { minute: 1.6, temp: 111, label: "TP" },
      { minute: 3.2, temp: 132 },
      { minute: 4.9, temp: 154, label: "Maillard" },
      { minute: 7.0, temp: 177 },
      { minute: 9.0, temp: 196, label: "1er Crack" },
      { minute: 11.1, temp: 207, label: "Descarga" },
    ],
    prices: {
      "250g": 38,
      "500g": 71,
      "1kg": 132,
    },
  },
  {
    id: "villa-rica",
    name: "Villa Rica · Pasco",
    regionShort: "Villa Rica",
    altitude: "1,680 msnm",
    process: "Natural",
    varietal: "Borbón Rojo & Catimor",
    harvest: "Julio – Octubre",
    lotCode: "LOT-VLR-02",
    producerNote:
      "Bosque de neblina con secado lento en cereza completa por 18 días.",
    scaScore: "87.2",
    roastLevel: "Claro de Autor",
    developmentPct: "15.5%",
    firstCrackMin: 8.2,
    firstCrackTemp: 194,
    dropMin: 9.7,
    dropTemp: 202,
    tastingNotes: [
      "Frutos rojos",
      "Flor de azahar",
      "Ciruela negra",
      "Chocolate amargo",
    ],
    description:
      "Nuestra reserva de cosecha: aromática, jugosa y compleja. El beneficio natural concentra azúcares de fruta madura con elegante estructura.",
    recommendedMethod: "chemex",
    sensory: {
      acidity: 8.5,
      body: 7.8,
      sweetness: 9.2,
    },
    roastCurve: [
      { minute: 0, temp: 192 },
      { minute: 1.4, temp: 107, label: "TP" },
      { minute: 2.9, temp: 128 },
      { minute: 4.4, temp: 150, label: "Maillard" },
      { minute: 6.3, temp: 173 },
      { minute: 8.2, temp: 194, label: "1er Crack" },
      { minute: 9.7, temp: 202, label: "Descarga" },
    ],
    prices: {
      "250g": 46,
      "500g": 85,
      "1kg": 158,
    },
  },
] as const;

const BREW_METHODS: readonly BrewMethod[] = [
  {
    id: "v60",
    name: "V60",
    ratio: 16,
    durationSec: 165,
    tempC: 93,
    grind: "Media-fina (sal de mesa)",
    filterNote: "Papel acanalado enjuagado con agua caliente.",
    pairOriginId: "cajamarca",
    stages: [
      {
        name: "Bloom / Pre-infusión",
        endSec: 35,
        targetPct: 0.125,
        useBloom: true,
        cue: "Saturar toda la cama en espiral y dejar liberar CO₂.",
      },
      {
        name: "Primer vertido",
        endSec: 75,
        targetPct: 0.6,
        useBloom: false,
        cue: "Verter lento desde el centro en círculos concéntricos constantes.",
      },
      {
        name: "Segundo vertido",
        endSec: 115,
        targetPct: 1,
        useBloom: false,
        cue: "Completar el agua total sin tocar las paredes del filtro.",
      },
      {
        name: "Decantación final",
        endSec: 165,
        targetPct: 1,
        useBloom: false,
        cue: "Un giro suave a la jarra y esperar una cama plana al drenar.",
      },
    ],
  },
  {
    id: "chemex",
    name: "Chemex",
    ratio: 17,
    durationSec: 210,
    tempC: 94,
    grind: "Media-gruesa (arena gruesa)",
    filterNote: "Filtro triple doblado hacia el vertedero frontal.",
    pairOriginId: "villa-rica",
    stages: [
      {
        name: "Bloom / Pre-infusión",
        endSec: 45,
        targetPct: 0.118,
        useBloom: true,
        cue: "Humedecer de forma pareja; la densidad del papel pide 45 s.",
      },
      {
        name: "Primer vertido",
        endSec: 95,
        targetPct: 0.58,
        useBloom: false,
        cue: "Flujo fino y parejo manteniendo el nivel a medio cono.",
      },
      {
        name: "Segundo vertido",
        endSec: 150,
        targetPct: 1,
        useBloom: false,
        cue: "Alcanzar el volumen final con movimiento sereno en espiral.",
      },
      {
        name: "Decantación final",
        endSec: 210,
        targetPct: 1,
        useBloom: false,
        cue: "Dejar filtrar por completo hasta obtener una taza cristalina.",
      },
    ],
  },
  {
    id: "aeropress",
    name: "AeroPress",
    ratio: 13,
    durationSec: 105,
    tempC: 91,
    grind: "Media-fina (azúcar fina)",
    filterNote: "Método estándar con filtro de papel humedecido.",
    pairOriginId: "cajamarca",
    stages: [
      {
        name: "Bloom / Pre-infusión",
        endSec: 25,
        targetPct: 0.154,
        useBloom: true,
        cue: "Agregar agua de pre-infusión y humedecer el grano con calma.",
      },
      {
        name: "Primer vertido",
        endSec: 50,
        targetPct: 0.65,
        useBloom: false,
        cue: "Completar el primer tercio de inmersión y agitar suavemente.",
      },
      {
        name: "Segundo vertido",
        endSec: 75,
        targetPct: 1,
        useBloom: false,
        cue: "Verter el resto, colocar el émbolo para sellar y reposar.",
      },
      {
        name: "Decantación final",
        endSec: 105,
        targetPct: 1,
        useBloom: false,
        cue: "Presionar en 30 s continuos hasta escuchar el leve silbido final.",
      },
    ],
  },
  {
    id: "prensa-francesa",
    name: "Prensa Francesa",
    ratio: 15,
    durationSec: 240,
    tempC: 95,
    grind: "Gruesa (sal marina)",
    filterNote: "Malla metálica para conservar aceites naturales del grano.",
    pairOriginId: "junin",
    stages: [
      {
        name: "Bloom / Pre-infusión",
        endSec: 40,
        targetPct: 0.133,
        useBloom: true,
        cue: "Remojar el café grueso para liberar aroma inicial.",
      },
      {
        name: "Primer vertido",
        endSec: 80,
        targetPct: 0.65,
        useBloom: false,
        cue: "Añadir agua con caída firme para integrar las partículas.",
      },
      {
        name: "Segundo vertido",
        endSec: 120,
        targetPct: 1,
        useBloom: false,
        cue: "Completar el total y apoyar la tapa sin bajar todavía el émbolo.",
      },
      {
        name: "Decantación final",
        endSec: 240,
        targetPct: 1,
        useBloom: false,
        cue: "Reposar hasta completar 4:00, romper la costra y bajar lento.",
      },
    ],
  },
] as const;

const WEIGHT_OPTIONS: readonly BagWeight[] = ["250g", "500g", "1kg"];
const GRIND_OPTIONS: readonly GrindType[] = [
  "En grano",
  "Espresso",
  "V60 / Filtro",
  "Prensa Francesa",
];

type SubscriptionCadence = "quincenal" | "mensual";
type SubscriptionOriginChoice = "rotacion" | OriginId;

const CASONA_MILESTONES = [
  {
    marker: "1958",
    eyebrow: "Origen en Barranco",
    title: "El primer tueste familiar",
    detail:
      "La familia Bisetti abre la casona frente al parque con una promesa simple: elegir lotes de altura peruana y tostar en pequeñas tandas semanales para el barrio.",
  },
  {
    marker: "Tueste en tambor",
    eyebrow: "Lunes y jueves",
    title: "Hierro fundido y curva manual",
    detail:
      "Cada tanda se sigue a oído y termómetro desde el punto de retorno hasta el primer crack, cuidando la fase de Maillard para sostener notas limpias de cada valle.",
  },
  {
    marker: "Talleres en patio",
    eyebrow: "Sábados · 10:30",
    title: "Barra de Filtrados y mesa de cata",
    detail:
      "Bajo la luz del patio interior servimos V60, Chemex y Prensa Francesa al momento, y abrimos mesas de cata y calibración para quienes desean explorar el grano en casa.",
  },
] as const;

const SUBSCRIPTION_CADENCES: readonly {
  id: SubscriptionCadence;
  label: string;
  frequencyNote: string;
  discountPct: number;
  dispatchesPerMonth: number;
}[] = [
  {
    id: "quincenal",
    label: "Quincenal",
    frequencyNote: "2 envíos al mes · cada 14 días",
    discountPct: 12,
    dispatchesPerMonth: 2,
  },
  {
    id: "mensual",
    label: "Mensual",
    frequencyNote: "1 envío al mes · primer jueves",
    discountPct: 8,
    dispatchesPerMonth: 1,
  },
] as const;

const SUBSCRIPTION_ORIGIN_OPTIONS: readonly {
  id: SubscriptionOriginChoice;
  label: string;
}[] = [
  { id: "rotacion", label: "Rotación de temporada" },
  { id: "cajamarca", label: "Cajamarca · Jaén" },
  { id: "junin", label: "Junín · Chanchamayo" },
  { id: "villa-rica", label: "Villa Rica · Pasco" },
] as const;

const FAQ_ITEMS = [
  {
    id: "frescura",
    question: "¿Qué tan fresco llega el café después del tueste?",
    answer:
      "Tostamos cada lunes y jueves en nuestra casona de Barranco. Sellamos cada bolsa con fecha de tueste y válvula de desgasificación; para filtrados recomendamos abrirla entre los días 4 y 7 post-tueste, cuando el aroma floral y el dulzor alcanzan su punto más limpio.",
  },
  {
    id: "despacho",
    question: "¿Cómo funciona el despacho en Lima Metropolitana?",
    answer:
      "Entregamos en Barranco, Miraflores, San Isidro, Surco, Jesús María, Magdalena, San Borja, Pueblo Libre y La Molina dentro de las 24 a 48 horas posteriores al tueste. También puedes elegir recojo sin costo en Av. Pedro de Osma 116 durante todo nuestro horario de atención.",
  },
  {
    id: "molienda",
    question: "¿Qué molienda debo elegir para mi método en casa?",
    answer:
      "Si tienes molino en casa, el grano entero conserva mejor los aceites y compuestos aromáticos durante varias semanas. Si prefieres recibirlo listo, selecciona Espresso para cafetera o moka, V60 / Filtro para conos de papel y Chemex, o Prensa Francesa para inmersión de malla metálica.",
  },
  {
    id: "horarios",
    question: "¿Cuáles son los horarios y catas en la casona de Barranco?",
    answer:
      "Atendemos en Av. Pedro de Osma 116 de lunes a viernes de 8:00 a 20:00, sábados de 8:30 a 20:30 y domingos de 9:00 a 18:00. La mesa de cata y calibración en el patio se realiza los sábados a las 10:30 con cupos reducidos para conversar directamente con nuestro equipo de barra.",
  },
] as const;

const NAV_LINKS = [
  { href: "#casona", label: "Casona" },
  { href: "#origenes", label: "Orígenes" },
  { href: "#laboratorio", label: "Laboratorio" },
  { href: "#grano", label: "Grano" },
  { href: "#suscripcion", label: "Suscripción" },
] as const;

const DISPLAY_FONT = {
  fontFamily: "var(--font-cormorant), Georgia, serif",
} as const;

const BODY_FONT = {
  fontFamily: "var(--font-dm-sans), sans-serif",
} as const;

const MONO_FONT = {
  fontFamily: "var(--font-mono), monospace",
} as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function weightToGrams(weight: BagWeight): number {
  if (weight === "250g") return 250;
  if (weight === "500g") return 500;
  return 1000;
}

function formatTotalWeight(grams: number): string {
  if (grams >= 1000) {
    const kg = grams / 1000;
    return Number.isInteger(kg) ? `${kg} kg` : `${kg.toFixed(2)} kg`;
  }
  return `${grams} g`;
}

function buildRoastCurvePath(
  points: readonly RoastPoint[],
  toX: (minute: number) => number,
  toY: (temp: number) => number
): string {
  if (points.length < 2) return "";
  const coords = points.map((pt) => ({
    x: toX(pt.minute),
    y: toY(pt.temp),
  }));
  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const cpX = ((prev.x + curr.x) / 2).toFixed(1);
    d += ` C ${cpX} ${prev.y.toFixed(1)}, ${cpX} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  return d;
}

const TIMER_RING_SIZE = 240;
const TIMER_RING_CENTER = TIMER_RING_SIZE / 2;
const TIMER_RING_RADIUS = 104;
const TIMER_RING_CIRCUMFERENCE = 2 * Math.PI * TIMER_RING_RADIUS;

interface AromaWisp {
  xRatio: number;
  phase: number;
  speed: number;
  swayAmp: number;
  swayFreq: number;
  heightRatio: number;
  lineWidth: number;
  maxAlpha: number;
  tone: "clay" | "ink";
  cycleOffset: number;
  curlDir: 1 | -1;
}

const AROMA_WISPS: readonly AromaWisp[] = [
  { xRatio: 0.08, phase: 0.3, speed: 0.036, swayAmp: 26, swayFreq: 1.4, heightRatio: 0.34, lineWidth: 1.0, maxAlpha: 0.095, tone: "clay", cycleOffset: 0.08, curlDir: 1 },
  { xRatio: 0.14, phase: 1.8, speed: 0.029, swayAmp: 34, swayFreq: 1.1, heightRatio: 0.42, lineWidth: 0.85, maxAlpha: 0.055, tone: "ink", cycleOffset: 0.44, curlDir: -1 },
  { xRatio: 0.21, phase: 0.9, speed: 0.033, swayAmp: 22, swayFreq: 1.6, heightRatio: 0.3, lineWidth: 0.9, maxAlpha: 0.085, tone: "clay", cycleOffset: 0.72, curlDir: 1 },
  { xRatio: 0.29, phase: 2.5, speed: 0.027, swayAmp: 30, swayFreq: 1.25, heightRatio: 0.38, lineWidth: 0.8, maxAlpha: 0.048, tone: "ink", cycleOffset: 0.26, curlDir: -1 },
  { xRatio: 0.37, phase: 4.1, speed: 0.032, swayAmp: 24, swayFreq: 1.35, heightRatio: 0.28, lineWidth: 0.85, maxAlpha: 0.06, tone: "clay", cycleOffset: 0.58, curlDir: 1 },
  { xRatio: 0.46, phase: 5.0, speed: 0.028, swayAmp: 28, swayFreq: 1.15, heightRatio: 0.32, lineWidth: 0.75, maxAlpha: 0.045, tone: "ink", cycleOffset: 0.89, curlDir: -1 },
  { xRatio: 0.54, phase: 1.2, speed: 0.031, swayAmp: 26, swayFreq: 1.3, heightRatio: 0.3, lineWidth: 0.85, maxAlpha: 0.062, tone: "clay", cycleOffset: 0.17, curlDir: 1 },
  { xRatio: 0.63, phase: 3.4, speed: 0.026, swayAmp: 32, swayFreq: 1.05, heightRatio: 0.36, lineWidth: 0.8, maxAlpha: 0.05, tone: "ink", cycleOffset: 0.63, curlDir: -1 },
  { xRatio: 0.71, phase: 0.6, speed: 0.034, swayAmp: 25, swayFreq: 1.5, heightRatio: 0.33, lineWidth: 0.95, maxAlpha: 0.09, tone: "clay", cycleOffset: 0.35, curlDir: 1 },
  { xRatio: 0.79, phase: 2.1, speed: 0.03, swayAmp: 36, swayFreq: 1.2, heightRatio: 0.4, lineWidth: 0.85, maxAlpha: 0.058, tone: "ink", cycleOffset: 0.81, curlDir: -1 },
  { xRatio: 0.86, phase: 4.7, speed: 0.035, swayAmp: 28, swayFreq: 1.45, heightRatio: 0.35, lineWidth: 1.0, maxAlpha: 0.1, tone: "clay", cycleOffset: 0.51, curlDir: 1 },
  { xRatio: 0.93, phase: 1.5, speed: 0.028, swayAmp: 24, swayFreq: 1.3, heightRatio: 0.32, lineWidth: 0.85, maxAlpha: 0.054, tone: "ink", cycleOffset: 0.12, curlDir: -1 },
];

function AromaCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = mediaQuery.matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let elapsed = 0;
    let lastTime = 0;

    const drawFrame = (timeSec: number) => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const scaleFactor = Math.min(1, Math.max(0.55, width / 1200));

      for (const wisp of AROMA_WISPS) {
        const cycle = (wisp.cycleOffset + timeSec * wisp.speed) % 1;
        const envelope = Math.sin(cycle * Math.PI);
        const alpha = wisp.maxAlpha * Math.pow(Math.max(0, envelope), 0.9);
        if (alpha < 0.004) continue;

        const wispH = height * wisp.heightRatio;
        const baseY = height + wispH * 0.25 - cycle * (height + wispH * 0.9);
        const baseX =
          wisp.xRatio * width +
          Math.sin(timeSec * wisp.swayFreq * 0.55 + wisp.phase) *
            wisp.swayAmp *
            0.5 *
            scaleFactor;
        const amp = wisp.swayAmp * scaleFactor;
        const drift =
          Math.sin(timeSec * wisp.swayFreq * 0.7 + wisp.phase + 0.8) * amp;
        const dir = wisp.curlDir;

        const segH = wispH / 3;
        const x0 = baseX;
        const y0 = baseY;

        const c1x = baseX + dir * amp * 0.85 + drift * 0.25;
        const c1y = y0 - segH * 0.52;
        const x1 = baseX + dir * amp * 0.18 + drift * 0.35;
        const y1 = y0 - segH;

        const c2x = x1 - dir * amp * 0.9 + drift * 0.25;
        const c2y = y1 - segH * 0.5;
        const x2 = baseX - dir * amp * 0.12 + drift * 0.55;
        const y2 = y1 - segH;

        const c3x = x2 + dir * amp * 0.78 + drift * 0.3;
        const c3y = y2 - segH * 0.52;
        const x3 = baseX + dir * amp * 0.28 + drift * 0.65;
        const y3 = y2 - segH;

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(c1x, c1y, x1, y1);
        ctx.quadraticCurveTo(c2x, c2y, x2, y2);
        ctx.quadraticCurveTo(c3x, c3y, x3, y3);
        ctx.lineWidth = wisp.lineWidth;
        ctx.strokeStyle =
          wisp.tone === "clay"
            ? `rgba(139, 74, 43, ${alpha.toFixed(4)})`
            : `rgba(35, 31, 29, ${alpha.toFixed(4)})`;
        ctx.stroke();
      }
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(elapsed);
    };

    const tick = (now: number) => {
      if (reduceMotion) return;
      if (lastTime === 0) lastTime = now;
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;
      drawFrame(elapsed);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      window.cancelAnimationFrame(rafId);
      lastTime = 0;
      if (reduceMotion) {
        drawFrame(elapsed);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
      startLoop();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    mediaQuery.addEventListener("change", handleMotionChange);

    resize();
    startLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      mediaQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}

function RoastCurveChart({ origin }: { origin: CoffeeOrigin }) {
  const prefersReducedMotion = useReducedMotion();
  const xMin = 48;
  const xMax = 528;
  const xSpan = xMax - xMin;
  const yTop = 36;
  const yBottom = 204;
  const ySpan = yBottom - yTop;

  const toX = (minute: number) => xMin + (minute / 12) * xSpan;
  const toY = (temp: number) => yBottom - ((temp - 100) / 120) * ySpan;

  const linePath = buildRoastCurvePath(origin.roastCurve, toX, toY);

  const yTicks = [100, 130, 160, 190, 220];
  const xTicks = [0, 3, 6, 9, 12];

  const tpPt = origin.roastCurve[1];
  const maillardPt = origin.roastCurve[3];
  const firstCrackPt = origin.roastCurve[5];
  const dropPt = origin.roastCurve[6];

  const tpX = toX(tpPt.minute);
  const tpY = toY(tpPt.temp);

  const maillardX = toX(maillardPt.minute);
  const maillardY = toY(maillardPt.temp);

  const firstCrackX = toX(firstCrackPt.minute);
  const firstCrackY = toY(firstCrackPt.temp);

  const dropX = toX(dropPt.minute);
  const dropY = toY(dropPt.temp);

  const tpLabelX = tpX + 2;
  const tpLabelY = tpY - 62;

  const maillardLabelX = maillardX + 10;
  const maillardLabelY = maillardY + 28;

  const dropLabelCenter = Math.min(xMax - 40, Math.max(firstCrackX + 46, dropX));
  const dropLabelY = Math.max(firstCrackY + 28, dropY + 42);

  const dotCenterStyle = {
    transformBox: "fill-box" as const,
    transformOrigin: "center" as const,
  };

  const makeMilestoneVariant = (delay: number) => ({
    hidden: {
      opacity: prefersReducedMotion ? 1 : 0,
      scale: prefersReducedMotion ? 1 : 0.2,
    },
    visible: {
      opacity: 1,
      scale: 1,
      transition: prefersReducedMotion
        ? { duration: 0 }
        : { delay, duration: 0.36, ease: EASE_OUT },
    },
  });

  const makeLabelVariant = (delay: number) => ({
    hidden: {
      opacity: prefersReducedMotion ? 1 : 0,
      y: prefersReducedMotion ? 0 : 4,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: prefersReducedMotion
        ? { duration: 0 }
        : { delay, duration: 0.4, ease: EASE_OUT },
    },
  });

  return (
    <div className="border-t border-[#E3DDD2] pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p
            className="text-[10px] uppercase tracking-[0.22em] text-[#78716A]"
            style={MONO_FONT}
          >
            Curva de tueste en tambor
          </p>
          <p
            className="mt-1 text-2xl font-normal text-[#231F1D]"
            style={DISPLAY_FONT}
          >
            Perfil {origin.roastLevel}{" "}
            <span
              className="text-[11px] tracking-[0.14em] text-[#78716A]"
              style={MONO_FONT}
            >
              · {origin.lotCode}
            </span>
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-[#78716A] tabular-nums"
          style={MONO_FONT}
        >
          <span>Descarga {origin.dropTemp}°C</span>
          <span className="text-[#8B4A2B]">
            Desarrollo {origin.developmentPct}
          </span>
        </div>
      </div>

      <motion.div
        key={origin.id}
        initial={prefersReducedMotion ? "visible" : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="mt-6 bg-[#FAF8F4]"
      >
        <svg
          viewBox="0 0 560 242"
          className="block h-auto w-full max-w-full"
          role="img"
          aria-label={`Curva de tueste para ${origin.name}, descarga a ${origin.dropTemp} grados en ${origin.dropMin} minutos`}
        >
          {/* Horizontal temperature hairlines */}
          {yTicks.map((temp) => {
            const y = toY(temp);
            return (
              <g key={temp}>
                <line
                  x1={xMin}
                  y1={y}
                  x2={xMax}
                  y2={y}
                  stroke={temp === 100 ? "#231F1D" : "#E3DDD2"}
                  strokeOpacity={temp === 100 ? 0.25 : 1}
                  strokeWidth="1"
                />
                <text
                  x={xMin - 10}
                  y={y + 3.5}
                  textAnchor="end"
                  fill="#78716A"
                  fontSize="9.5"
                  style={MONO_FONT}
                >
                  {temp}°
                </text>
              </g>
            );
          })}

          {/* Vertical time hairlines */}
          {xTicks.map((min) => {
            const x = toX(min);
            return (
              <g key={min}>
                <line
                  x1={x}
                  y1={yTop}
                  x2={x}
                  y2={yBottom}
                  stroke={min === 0 ? "#231F1D" : "#E3DDD2"}
                  strokeOpacity={min === 0 ? 0.22 : 0.7}
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={yBottom + 20}
                  textAnchor="middle"
                  fill="#78716A"
                  fontSize="9.5"
                  style={MONO_FONT}
                >
                  {min}:00
                </text>
              </g>
            );
          })}

          {/* First Crack vertical reference rule */}
          <motion.line
            x1={firstCrackX}
            y1={yTop}
            x2={firstCrackX}
            y2={yBottom}
            stroke="#8B4A2B"
            strokeOpacity="0.45"
            strokeDasharray="3 3"
            strokeWidth="1"
            variants={{
              hidden: {
                pathLength: prefersReducedMotion ? 1 : 0,
                opacity: prefersReducedMotion ? 1 : 0,
              },
              visible: {
                pathLength: 1,
                opacity: 1,
                transition: prefersReducedMotion
                  ? { duration: 0 }
                  : { delay: 0.68, duration: 0.45, ease: EASE_OUT },
              },
            }}
          />

          {/* Main bean temperature curve */}
          <motion.path
            d={linePath}
            fill="none"
            stroke="#231F1D"
            strokeWidth="1.5"
            strokeLinecap="round"
            variants={{
              hidden: {
                pathLength: prefersReducedMotion ? 1 : 0,
                opacity: prefersReducedMotion ? 1 : 0.25,
              },
              visible: {
                pathLength: 1,
                opacity: 1,
                transition: prefersReducedMotion
                  ? { duration: 0 }
                  : {
                      pathLength: { duration: 1.15, ease: EASE_OUT },
                      opacity: { duration: 0.25, ease: EASE_OUT },
                    },
              },
            }}
          />

          {/* Secado / Turning Point milestone */}
          <motion.line
            x1={tpX}
            y1={tpY - 5}
            x2={tpLabelX + 10}
            y2={tpLabelY + 18}
            stroke="#78716A"
            strokeOpacity="0.5"
            strokeWidth="0.9"
            strokeDasharray="2 2"
            variants={makeLabelVariant(0.24)}
          />
          <motion.circle
            cx={tpX}
            cy={tpY}
            r="3.5"
            fill="#8B4A2B"
            stroke="#FAF8F4"
            strokeWidth="1.5"
            style={dotCenterStyle}
            variants={makeMilestoneVariant(0.22)}
          />
          <motion.g variants={makeLabelVariant(0.28)}>
            <text
              x={tpLabelX}
              y={tpLabelY}
              textAnchor="start"
              fill="#231F1D"
              fontSize="9.5"
              style={MONO_FONT}
            >
              Secado
            </text>
            <text
              x={tpLabelX}
              y={tpLabelY + 12}
              textAnchor="start"
              fill="#78716A"
              fontSize="9"
              style={MONO_FONT}
            >
              TP · {tpPt.temp}°C
            </text>
          </motion.g>

          {/* Maillard milestone */}
          <motion.line
            x1={maillardX + 2}
            y1={maillardY + 5}
            x2={maillardLabelX - 2}
            y2={maillardLabelY - 8}
            stroke="#78716A"
            strokeOpacity="0.5"
            strokeWidth="0.9"
            strokeDasharray="2 2"
            variants={makeLabelVariant(0.48)}
          />
          <motion.circle
            cx={maillardX}
            cy={maillardY}
            r="3.5"
            fill="#8B4A2B"
            stroke="#FAF8F4"
            strokeWidth="1.5"
            style={dotCenterStyle}
            variants={makeMilestoneVariant(0.46)}
          />
          <motion.text
            x={maillardLabelX}
            y={maillardLabelY}
            textAnchor="start"
            fill="#231F1D"
            fontSize="9.5"
            style={MONO_FONT}
            variants={makeLabelVariant(0.52)}
          >
            Maillard · {maillardPt.temp}°C
          </motion.text>

          {/* Primer crack milestone */}
          <motion.circle
            cx={firstCrackX}
            cy={firstCrackY}
            r="3.5"
            fill="#8B4A2B"
            stroke="#FAF8F4"
            strokeWidth="1.5"
            style={dotCenterStyle}
            variants={makeMilestoneVariant(0.76)}
          />
          <motion.text
            x={firstCrackX - 6}
            y={yTop - 12}
            textAnchor="end"
            fill="#8B4A2B"
            fontSize="9.5"
            style={MONO_FONT}
            variants={makeLabelVariant(0.8)}
          >
            Primer crack · {origin.firstCrackMin.toFixed(1)}m
          </motion.text>

          {/* Drop / Descarga milestone */}
          <motion.line
            x1={dropX}
            y1={dropY + 5}
            x2={dropLabelCenter}
            y2={dropLabelY - 12}
            stroke="#8B4A2B"
            strokeOpacity="0.55"
            strokeWidth="0.9"
            strokeDasharray="2 2"
            variants={makeLabelVariant(0.96)}
          />
          {!prefersReducedMotion && (
            <motion.circle
              cx={dropX}
              cy={dropY}
              r="4"
              fill="none"
              stroke="#8B4A2B"
              strokeWidth="1"
              style={dotCenterStyle}
              variants={{
                hidden: { opacity: 0, scale: 0.9 },
                visible: {
                  opacity: [0, 0.45, 0],
                  scale: [0.9, 2.35, 2.6],
                  transition: { delay: 0.98, duration: 0.85, ease: EASE_OUT },
                },
              }}
            />
          )}
          <motion.circle
            cx={dropX}
            cy={dropY}
            r="4"
            fill="#8B4A2B"
            stroke="#FAF8F4"
            strokeWidth="1.5"
            style={dotCenterStyle}
            variants={makeMilestoneVariant(0.94)}
          />
          <motion.g variants={makeLabelVariant(1.0)}>
            <text
              x={dropLabelCenter}
              y={dropLabelY}
              textAnchor="middle"
              fill="#231F1D"
              fontSize="9.5"
              style={MONO_FONT}
            >
              Descarga
            </text>
            <text
              x={dropLabelCenter}
              y={dropLabelY + 13}
              textAnchor="middle"
              fill="#78716A"
              fontSize="9"
              style={MONO_FONT}
            >
              {origin.dropTemp}°C · {origin.dropMin.toFixed(1)}m
            </text>
          </motion.g>
        </svg>
      </motion.div>

      <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#E3DDD2] pt-5 sm:grid-cols-3">
        <div>
          <p
            className="text-[10px] uppercase tracking-[0.18em] text-[#78716A]"
            style={MONO_FONT}
          >
            Fase I · Secado
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#231F1D]/80">
            Evaporación pareja hasta ~150°C para resguardar los aromas florales.
          </p>
        </div>
        <div>
          <p
            className="text-[10px] uppercase tracking-[0.18em] text-[#78716A]"
            style={MONO_FONT}
          >
            Fase II · Maillard
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#231F1D]/80">
            Caramelización lenta rumbo al primer crack a{" "}
            <span className="tabular-nums" style={MONO_FONT}>
              {origin.firstCrackTemp}°C
            </span>
            .
          </p>
        </div>
        <div>
          <p
            className="text-[10px] uppercase tracking-[0.18em] text-[#8B4A2B]"
            style={MONO_FONT}
          >
            Fase III · Desarrollo
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#231F1D]/80">
            <span className="tabular-nums" style={MONO_FONT}>
              {origin.developmentPct}
            </span>{" "}
            del tiempo total para equilibrar dulzor y claridad en taza.
          </p>
        </div>
      </div>
    </div>
  );
}

function SensoryMeter({
  label,
  value,
  barColor,
  descriptor,
}: {
  label: string;
  value: number;
  barColor: string;
  descriptor: string;
}) {
  const pct = Math.min(100, Math.max(0, (value / 10) * 100));
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-3">
          <span
            className="text-[10px] uppercase tracking-[0.2em] text-[#231F1D]"
            style={MONO_FONT}
          >
            {label}
          </span>
          <span className="text-[13px] text-[#78716A]">{descriptor}</span>
        </div>
        <span
          className="text-[11px] text-[#231F1D] tabular-nums"
          style={MONO_FONT}
        >
          {value.toFixed(1)} / 10
        </span>
      </div>
      <div className="h-[2px] w-full bg-[#E3DDD2]">
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="h-full"
          style={{ backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}

export function BisettiCoffeeSite() {
  const prefersReducedMotion = useReducedMotion();
  const heroMediaRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroMediaScroll } = useScroll({
    target: heroMediaRef,
    offset: ["start end", "end start"],
  });
  const heroVideoScale = useTransform(
    heroMediaScroll,
    [0, 0.5, 1],
    [1.07, 1.02, 1.08]
  );
  const heroVideoY = useTransform(heroMediaScroll, [0, 1], [-18, 18]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [selectedOriginId, setSelectedOriginId] =
    useState<OriginId>("cajamarca");

  const [selectedMethodId, setSelectedMethodId] = useState<BrewMethodId>("v60");
  const [doseGrams, setDoseGrams] = useState<number>(18);
  const [secondsLeft, setSecondsLeft] = useState<number>(
    BREW_METHODS[0].durationSec
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const [bagConfigs, setBagConfigs] = useState<Record<OriginId, BagConfig>>({
    cajamarca: { weight: "250g", grind: "En grano" },
    junin: { weight: "250g", grind: "En grano" },
    "villa-rica": { weight: "250g", grind: "En grano" },
  });
  const [highlightedBagOrigin, setHighlightedBagOrigin] =
    useState<OriginId | null>(null);
  const [reservations, setReservations] = useState<ReserveItem[]>([]);
  const [confirmedOrderCode, setConfirmedOrderCode] = useState<string | null>(
    null
  );
  const [orderSequence, setOrderSequence] = useState<number>(1);

  const [subCadence, setSubCadence] = useState<SubscriptionCadence>("quincenal");
  const [subWeight, setSubWeight] = useState<BagWeight>("500g");
  const [subGrind, setSubGrind] = useState<GrindType>("En grano");
  const [subOriginChoice, setSubOriginChoice] =
    useState<SubscriptionOriginChoice>("rotacion");
  const [subConfirmationCode, setSubConfirmationCode] = useState<string | null>(
    null
  );
  const [subSequence, setSubSequence] = useState<number>(1);
  const [openFaqId, setOpenFaqId] = useState<string | null>("frescura");

  const selectedOrigin = useMemo(
    () => ORIGINS.find((o) => o.id === selectedOriginId) ?? ORIGINS[0],
    [selectedOriginId]
  );

  const selectedMethod = useMemo(
    () =>
      BREW_METHODS.find((m) => m.id === selectedMethodId) ?? BREW_METHODS[0],
    [selectedMethodId]
  );

  const recommendedMethodObj = useMemo(
    () =>
      BREW_METHODS.find((m) => m.id === selectedOrigin.recommendedMethod) ??
      BREW_METHODS[0],
    [selectedOrigin.recommendedMethod]
  );

  const isFinished = secondsLeft === 0;
  const isTimerActive = isRunning && !isFinished;

  useEffect(() => {
    if (!isTimerActive) return;
    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [isTimerActive]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  const totalWaterMl = Math.round(doseGrams * selectedMethod.ratio);
  const bloomMl = Math.round(doseGrams * 2);
  const elapsedSec = selectedMethod.durationSec - secondsLeft;
  const progressPct =
    selectedMethod.durationSec > 0
      ? Math.min(
          100,
          Math.max(0, (elapsedSec / selectedMethod.durationSec) * 100)
        )
      : 0;
  const approxCups = Math.max(1, Math.round(totalWaterMl / 180));

  const currentStageIndex = useMemo(() => {
    if (isFinished) return selectedMethod.stages.length - 1;
    const idx = selectedMethod.stages.findIndex((s) => elapsedSec < s.endSec);
    return idx === -1 ? selectedMethod.stages.length - 1 : idx;
  }, [elapsedSec, isFinished, selectedMethod.stages]);

  const activeStage = selectedMethod.stages[currentStageIndex];

  const reservationTotals = useMemo(() => {
    return reservations.reduce(
      (acc, item) => ({
        count: acc.count + item.quantity,
        grams: acc.grams + weightToGrams(item.weight) * item.quantity,
        price: acc.price + item.unitPrice * item.quantity,
      }),
      { count: 0, grams: 0, price: 0 }
    );
  }, [reservations]);

  const handleSelectMethod = (methodId: BrewMethodId) => {
    const next = BREW_METHODS.find((m) => m.id === methodId);
    if (!next) return;
    setSelectedMethodId(next.id);
    setIsRunning(false);
    setSecondsLeft(next.durationSec);
  };

  const handleStartOrPause = () => {
    if (isTimerActive) {
      setIsRunning(false);
      return;
    }
    if (secondsLeft === 0) {
      setSecondsLeft(selectedMethod.durationSec);
    }
    setIsRunning(true);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(selectedMethod.durationSec);
  };

  const handleAdjustDose = (delta: number) => {
    setDoseGrams((prev) => Math.min(36, Math.max(12, prev + delta)));
  };

  const handleJumpToOrigin = (originId: OriginId) => {
    setSelectedOriginId(originId);
    const el = document.getElementById("origenes");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleLoadMethodAndScroll = (methodId: BrewMethodId) => {
    handleSelectMethod(methodId);
    const el = document.getElementById("laboratorio");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleJumpToBagRow = (originId: OriginId) => {
    setHighlightedBagOrigin(originId);
    const el = document.getElementById("grano");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleUpdateBagConfig = (
    originId: OriginId,
    patch: Partial<BagConfig>
  ) => {
    setBagConfigs((prev) => ({
      ...prev,
      [originId]: { ...prev[originId], ...patch },
    }));
  };

  const handleAddBag = (origin: CoffeeOrigin) => {
    const config = bagConfigs[origin.id];
    const unitPrice = origin.prices[config.weight];
    const key = `${origin.id}__${config.weight}__${config.grind}`;
    setConfirmedOrderCode(null);
    setReservations((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          originId: origin.id,
          originName: origin.name,
          weight: config.weight,
          grind: config.grind,
          unitPrice,
          quantity: 1,
        },
      ];
    });
    setDrawerOpen(true);
  };

  const handleChangeReservationQty = (key: string, delta: number) => {
    setConfirmedOrderCode(null);
    setReservations((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(20, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveReservation = (key: string) => {
    setConfirmedOrderCode(null);
    setReservations((prev) => prev.filter((item) => item.key !== key));
  };

  const handleConfirmReservation = () => {
    if (reservations.length === 0) return;
    const code = `BIS-1958-${String(orderSequence).padStart(2, "0")}`;
    setConfirmedOrderCode(code);
    setOrderSequence((prev) => prev + 1);
  };

  const handleClearReservations = () => {
    setReservations([]);
    setConfirmedOrderCode(null);
  };

  const activeCadence = useMemo(
    () =>
      SUBSCRIPTION_CADENCES.find((c) => c.id === subCadence) ??
      SUBSCRIPTION_CADENCES[0],
    [subCadence]
  );

  const subBasePrice = useMemo(() => {
    if (subOriginChoice === "rotacion") {
      const rotationPrices: Record<BagWeight, number> = {
        "250g": 42,
        "500g": 78,
        "1kg": 145,
      };
      return rotationPrices[subWeight];
    }
    const found = ORIGINS.find((o) => o.id === subOriginChoice) ?? ORIGINS[0];
    return found.prices[subWeight];
  }, [subOriginChoice, subWeight]);

  const subPricePerDispatch = Math.round(
    subBasePrice * (1 - activeCadence.discountPct / 100)
  );
  const subMonthlyEstimate =
    subPricePerDispatch * activeCadence.dispatchesPerMonth;
  const activeSubOriginLabel =
    SUBSCRIPTION_ORIGIN_OPTIONS.find((o) => o.id === subOriginChoice)?.label ??
    "Rotación de temporada";

  const handleConfirmSubscription = () => {
    const code = `SUS-1958-${String(subSequence).padStart(2, "0")}`;
    setSubConfirmationCode(code);
    setSubSequence((prev) => prev + 1);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative min-h-screen w-full overflow-x-clip bg-[#FAF8F4] text-[#231F1D] selection:bg-[#231F1D] selection:text-[#FAF8F4]"
        style={BODY_FONT}
      >
        <style>{`
          .bisetti-ma-range {
            -webkit-appearance: none;
            appearance: none;
            width: 100%;
            height: 2px;
            background: #E3DDD2;
            outline: none;
          }
          .bisetti-ma-range::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 12px;
            height: 12px;
            background: #8B4A2B;
            border: 0;
            border-radius: 0;
            cursor: pointer;
          }
          .bisetti-ma-range::-moz-range-thumb {
            width: 12px;
            height: 12px;
            background: #8B4A2B;
            border: 0;
            border-radius: 0;
            cursor: pointer;
          }
          .bisetti-ma-range:focus-visible::-webkit-slider-thumb {
            outline: 2px solid #231F1D;
            outline-offset: 3px;
          }
          .bisetti-ma-range:focus-visible::-moz-range-thumb {
            outline: 2px solid #231F1D;
            outline-offset: 3px;
          }
        `}</style>

        {/* Quiet Flat Sticky Header */}
        <header className="sticky top-0 z-40 border-b border-[#E3DDD2] bg-[#FAF8F4]">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
            <a
              href="#inicio"
              className="whitespace-nowrap text-[11px] uppercase tracking-[0.26em] text-[#231F1D] transition-colors hover:text-[#8B4A2B]"
              style={MONO_FONT}
            >
              BISETTI · 1958
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-6 md:flex lg:gap-9"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="whitespace-nowrap text-[13px] tracking-[0.02em] text-[#78716A] transition-colors hover:text-[#231F1D]"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="whitespace-nowrap border-b border-[#231F1D]/35 pb-0.5 text-[11px] uppercase tracking-[0.18em] text-[#231F1D] transition-colors hover:border-[#8B4A2B] hover:text-[#8B4A2B] tabular-nums"
                style={MONO_FONT}
              >
                Pedido ({reservationTotals.count})
              </button>

              <button
                type="button"
                aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((open) => !open)}
                className="flex h-8 w-8 items-center justify-center rounded-none text-[#231F1D] transition-colors hover:text-[#8B4A2B] md:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" strokeWidth={1.6} />
                ) : (
                  <Menu className="h-4 w-4" strokeWidth={1.6} />
                )}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                key="mobile-menu"
                aria-label="Menú móvil"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
                className="border-t border-[#E3DDD2] bg-[#FAF8F4] md:hidden"
              >
                <div className="mx-auto max-w-6xl divide-y divide-[#E3DDD2] px-5 sm:px-8">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between py-4 text-[14px] text-[#231F1D] transition-colors hover:text-[#8B4A2B]"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#78716A]" strokeWidth={1.5} />
                    </a>
                  ))}
                  <a
                    href="#barranco"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-4 text-[14px] text-[#78716A] transition-colors hover:text-[#231F1D]"
                  >
                    <span>Casa Barranco</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#78716A]" strokeWidth={1.5} />
                  </a>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main id="inicio">
          {/* Hero — Centered Contemplative Ma Vertical Stack */}
          <section className="relative w-full overflow-hidden">
            <AromaCanvas />
            <div className="relative z-10 mx-auto max-w-6xl px-5 pb-14 pt-16 sm:px-8 lg:pb-16 lg:pt-20">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
              className="mx-auto max-w-3xl text-center"
            >
              <p
                className="text-[10px] uppercase tracking-[0.26em] text-[#78716A]"
                style={MONO_FONT}
              >
                Av. Pedro de Osma 116 · Barranco · Desde 1958
              </p>

              <h1
                className="mt-7 text-[clamp(2.9rem,6vw,4.75rem)] font-normal leading-[1.03] tracking-[-0.02em] text-[#231F1D]"
                style={DISPLAY_FONT}
              >
                Tueste lento desde 1958.
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-[15px] leading-[1.75] text-[#231F1D]/80">
                Trabajamos lotes pequeños de tres valles peruanos, tostados cada
                semana en nuestra casona de Barranco. Revisa la curva de cada
                origen, calibra tu filtrado y reserva grano molido al instante.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <a
                  href="#origenes"
                  className="inline-flex items-center justify-center rounded-none bg-[#231F1D] px-6 py-3.5 text-[11px] uppercase tracking-[0.16em] text-[#FAF8F4] transition-colors hover:bg-[#8B4A2B]"
                  style={MONO_FONT}
                >
                  Explorar orígenes
                </a>
                <a
                  href="#laboratorio"
                  className="inline-flex items-center justify-center rounded-none border border-[#231F1D]/30 bg-transparent px-6 py-3.5 text-[11px] uppercase tracking-[0.16em] text-[#231F1D] transition-colors hover:border-[#231F1D]"
                  style={MONO_FONT}
                >
                  Abrir cronómetro V60
                </a>
              </div>
            </motion.div>

            {/* Quiet Vertical Pause Hairline */}
            <div
              className="mx-auto my-8 h-10 w-px bg-[#8B4A2B]/60"
              aria-hidden="true"
            />

            {/* Wide Centered Panoramic Roastery Video (Zero Overlays) */}
            <motion.figure
              ref={heroMediaRef}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE_OUT }}
              className="mx-auto max-w-5xl"
            >
              <div className="relative aspect-[16/9] max-h-[460px] w-full overflow-hidden bg-[#F1EDE5]">
                <motion.video
                  src="/videos/demo-bisetti.mp4"
                  poster="/images/projects/tostaduria-bisetti.webp"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Barista preparando un filtrado lento en V60 con tetera de bronce frente al tambor tostador de Tostaduría Bisetti"
                  style={
                    prefersReducedMotion
                      ? undefined
                      : { scale: heroVideoScale, y: heroVideoY }
                  }
                  className="block h-full w-full rounded-none object-cover object-[52%_center] will-change-transform"
                />
              </div>
              <figcaption
                className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#78716A]"
                style={MONO_FONT}
              >
                <span>Barra de filtrados · Barranco, Lima</span>
                <span>V60 · 93°C</span>
              </figcaption>
            </motion.figure>

            {/* Quiet 4-Column Harvest Ledger */}
            <dl className="mx-auto mt-14 grid max-w-5xl grid-cols-2 border-b border-t border-[#E3DDD2] lg:mt-16 lg:grid-cols-4">
              <div className="border-b border-r border-[#E3DDD2] py-5 pr-4 lg:border-b-0 lg:py-6">
                <dt
                  className="text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                  style={MONO_FONT}
                >
                  Fundación
                </dt>
                <dd
                  className="mt-2 text-2xl font-normal text-[#231F1D] tabular-nums sm:text-[1.75rem]"
                  style={DISPLAY_FONT}
                >
                  1958
                </dd>
              </div>
              <div className="border-b border-[#E3DDD2] py-5 pl-4 lg:border-b-0 lg:border-r lg:px-6 lg:py-6">
                <dt
                  className="text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                  style={MONO_FONT}
                >
                  Cosecha
                </dt>
                <dd
                  className="mt-2 text-2xl font-normal text-[#231F1D] tabular-nums sm:text-[1.75rem]"
                  style={DISPLAY_FONT}
                >
                  03 valles
                </dd>
              </div>
              <div className="border-r border-[#E3DDD2] py-5 pr-4 lg:px-6 lg:py-6">
                <dt
                  className="text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                  style={MONO_FONT}
                >
                  Altitud
                </dt>
                <dd
                  className="mt-2 text-[14px] font-normal text-[#231F1D] tabular-nums sm:text-[16px]"
                  style={MONO_FONT}
                >
                  1,600–1,750 msnm
                </dd>
              </div>
              <div className="py-5 pl-4 lg:py-6 lg:pl-6">
                <dt
                  className="text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                  style={MONO_FONT}
                >
                  Ritmo
                </dt>
                <dd
                  className="mt-2 text-2xl font-normal text-[#231F1D] sm:text-[1.75rem]"
                  style={DISPLAY_FONT}
                >
                  Tueste semanal
                </dd>
              </div>
            </dl>
            </div>
          </section>

          {/* La Casona & Herencia — Asymmetric Editorial Band */}
          <section
            id="casona"
            className="scroll-mt-20 border-b border-t border-[#E3DDD2] bg-[#F1EDE5] py-20 lg:py-28"
          >
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
                <div className="min-w-0 lg:col-span-5">
                  <p
                    className="text-[10px] uppercase tracking-[0.24em] text-[#78716A]"
                    style={MONO_FONT}
                  >
                    01 · La casona &amp; herencia
                  </p>
                  <h2
                    className="mt-3 text-4xl font-normal leading-[1.06] tracking-[-0.015em] text-[#231F1D] lg:text-[3rem]"
                    style={DISPLAY_FONT}
                  >
                    Una casa barranquina hecha para escuchar el grano.
                  </h2>
                  <p className="mt-6 max-w-[42ch] text-[15px] leading-[1.75] text-[#231F1D]/80">
                    En Av. Pedro de Osma 116, frente al parque de Barranco, el
                    aroma del tambor tostador marca el pulso de la mañana. Aquí
                    conviven nuestra sala de tueste en hierro fundido, la Barra
                    de Filtrados servida al momento y un patio tranquilo donde
                    probamos cada nueva cosecha antes de ponerla en bolsa.
                  </p>

                  <dl className="mt-10 divide-y divide-[#E3DDD2] border-b border-t border-[#E3DDD2] text-[13px]">
                    <div className="flex items-baseline justify-between gap-4 py-3.5">
                      <dt className="text-[#78716A]">Casa matriz</dt>
                      <dd
                        className="text-right text-[12px] text-[#231F1D]"
                        style={MONO_FONT}
                      >
                        Pedro de Osma 116
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-3.5">
                      <dt className="text-[#78716A]">Días de tueste</dt>
                      <dd
                        className="text-right text-[12px] text-[#231F1D]"
                        style={MONO_FONT}
                      >
                        Lunes y jueves
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-3.5">
                      <dt className="text-[#78716A]">Cata abierta</dt>
                      <dd
                        className="text-right text-[12px] text-[#8B4A2B] tabular-nums"
                        style={MONO_FONT}
                      >
                        Sábados · 10:30
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="min-w-0 lg:col-span-7">
                  <ol className="border-t border-[#E3DDD2]">
                    {CASONA_MILESTONES.map((milestone, idx) => (
                      <li
                        key={milestone.marker}
                        className="grid grid-cols-1 gap-4 border-b border-[#E3DDD2] py-8 sm:grid-cols-12 sm:gap-6 lg:py-9"
                      >
                        <div className="sm:col-span-4">
                          <p
                            className="text-[10px] uppercase tracking-[0.2em] text-[#78716A] tabular-nums"
                            style={MONO_FONT}
                          >
                            0{idx + 1} · {milestone.eyebrow}
                          </p>
                          <p
                            className="mt-2 text-2xl font-normal leading-tight text-[#8B4A2B] sm:text-[1.7rem]"
                            style={DISPLAY_FONT}
                          >
                            {milestone.marker}
                          </p>
                        </div>
                        <div className="sm:col-span-8">
                          <h3
                            className="text-[1.65rem] font-normal leading-tight text-[#231F1D]"
                            style={DISPLAY_FONT}
                          >
                            {milestone.title}
                          </h3>
                          <p className="mt-2.5 text-[14px] leading-[1.72] text-[#231F1D]/80">
                            {milestone.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                    <p
                      className="text-[19px] italic leading-[1.5] text-[#78716A]"
                      style={DISPLAY_FONT}
                    >
                      “Tostar despacio es respetar la altura y la paciencia del
                      productor.”
                    </p>
                    <a
                      href="#origenes"
                      className="inline-flex shrink-0 items-center gap-1 border-b border-[#231F1D] pb-0.5 text-[11px] uppercase tracking-[0.16em] text-[#231F1D] transition-colors hover:border-[#8B4A2B] hover:text-[#8B4A2B]"
                      style={MONO_FONT}
                    >
                      Ver archivo de cosecha
                      <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Orígenes — Serene 2-Column Spread */}
          <section
            id="origenes"
            className="scroll-mt-20 mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28"
          >
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.24em] text-[#78716A]"
                  style={MONO_FONT}
                >
                  02 · Archivo de cosecha
                </p>
                <h2
                  className="mt-3 text-4xl font-normal leading-[1.06] tracking-[-0.015em] text-[#231F1D] lg:text-[3rem]"
                  style={DISPLAY_FONT}
                >
                  Orígenes peruanos
                </h2>
              </div>
              <p className="max-w-[40ch] text-[14px] leading-[1.7] text-[#78716A]">
                Elige un valle para examinar su perfil en taza, procedencia de
                finca y curva térmica registrada en tambor.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Left Vertical Origin List */}
              <div className="min-w-0 lg:col-span-4">
                <div
                  role="tablist"
                  aria-label="Orígenes de café peruano"
                  className="border-t border-[#E3DDD2]"
                >
                  {ORIGINS.map((origin, idx) => {
                    const active = origin.id === selectedOrigin.id;
                    return (
                      <button
                        key={origin.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedOriginId(origin.id)}
                        className={`w-full border-b border-l border-b-[#E3DDD2] py-6 pl-5 pr-2 text-left transition-colors ${
                          active
                            ? "border-l-[#8B4A2B]"
                            : "border-l-transparent hover:border-l-[#231F1D]/25"
                        }`}
                      >
                        <div
                          className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#78716A] tabular-nums"
                          style={MONO_FONT}
                        >
                          <span>
                            0{idx + 1} · {origin.process}
                          </span>
                          <span className={active ? "text-[#8B4A2B]" : ""}>
                            SCA {origin.scaScore}
                          </span>
                        </div>
                        <p
                          className={`mt-2 text-[1.75rem] font-normal leading-tight ${
                            active ? "text-[#231F1D]" : "text-[#231F1D]/65"
                          }`}
                          style={DISPLAY_FONT}
                        >
                          {origin.name}
                        </p>
                        <p
                          className="mt-1.5 text-[11px] text-[#78716A] tabular-nums"
                          style={MONO_FONT}
                        >
                          {origin.altitude} · {origin.varietal}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <p
                  className="mt-8 text-[18px] italic leading-[1.55] text-[#78716A]"
                  style={DISPLAY_FONT}
                >
                  “{selectedOrigin.producerNote}”
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button
                    type="button"
                    onClick={() => handleJumpToBagRow(selectedOrigin.id)}
                    className="border-b border-[#231F1D] pb-1 text-[11px] uppercase tracking-[0.16em] text-[#231F1D] transition-colors hover:border-[#8B4A2B] hover:text-[#8B4A2B]"
                    style={MONO_FONT}
                  >
                    Reservar este origen
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleLoadMethodAndScroll(
                        selectedOrigin.recommendedMethod
                      )
                    }
                    className="inline-flex items-center gap-1 border-b border-transparent pb-1 text-[11px] uppercase tracking-[0.16em] text-[#78716A] transition-colors hover:border-[#8B4A2B] hover:text-[#8B4A2B]"
                    style={MONO_FONT}
                  >
                    Receta {recommendedMethodObj.name}
                    <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {/* Right Active Origin Spread */}
              <div className="min-w-0 lg:col-span-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedOrigin.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: EASE_OUT }}
                    className="space-y-9"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-4">
                      <div>
                        <p
                          className="text-[10px] uppercase tracking-[0.22em] text-[#78716A]"
                          style={MONO_FONT}
                        >
                          {selectedOrigin.lotCode} · {selectedOrigin.harvest}
                        </p>
                        <h3
                          className="mt-2 text-3xl font-normal leading-tight text-[#231F1D] sm:text-4xl"
                          style={DISPLAY_FONT}
                        >
                          {selectedOrigin.name}
                        </h3>
                      </div>
                      <div className="text-left sm:text-right">
                        <p
                          className="text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                          style={MONO_FONT}
                        >
                          Puntaje en cata
                        </p>
                        <p
                          className="mt-1 text-2xl font-normal text-[#8B4A2B] tabular-nums"
                          style={MONO_FONT}
                        >
                          SCA {selectedOrigin.scaScore}
                        </p>
                      </div>
                    </div>

                    <p className="max-w-[60ch] text-[15px] leading-[1.72] text-[#231F1D]/85">
                      {selectedOrigin.description}
                    </p>

                    <dl className="grid grid-cols-2 gap-6 border-b border-t border-[#E3DDD2] py-5 sm:grid-cols-4">
                      <div>
                        <dt
                          className="text-[10px] uppercase tracking-[0.18em] text-[#78716A]"
                          style={MONO_FONT}
                        >
                          Altitud
                        </dt>
                        <dd
                          className="mt-1.5 text-[12px] text-[#231F1D] tabular-nums"
                          style={MONO_FONT}
                        >
                          {selectedOrigin.altitude}
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] uppercase tracking-[0.18em] text-[#78716A]"
                          style={MONO_FONT}
                        >
                          Beneficio
                        </dt>
                        <dd className="mt-1.5 text-[14px] text-[#231F1D]">
                          {selectedOrigin.process}
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] uppercase tracking-[0.18em] text-[#78716A]"
                          style={MONO_FONT}
                        >
                          Varietal
                        </dt>
                        <dd className="mt-1.5 text-[14px] text-[#231F1D]">
                          {selectedOrigin.varietal}
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] uppercase tracking-[0.18em] text-[#78716A]"
                          style={MONO_FONT}
                        >
                          Tueste
                        </dt>
                        <dd className="mt-1.5 text-[14px] text-[#231F1D]">
                          {selectedOrigin.roastLevel}
                        </dd>
                      </div>
                    </dl>

                    <div>
                      <p
                        className="text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                        style={MONO_FONT}
                      >
                        Notas de cata
                      </p>
                      <p
                        className="mt-2 text-xl font-normal text-[#231F1D] sm:text-2xl"
                        style={DISPLAY_FONT}
                      >
                        {selectedOrigin.tastingNotes.join(" · ")}
                      </p>
                    </div>

                    <div className="space-y-5 pt-1">
                      <SensoryMeter
                        label="Acidez"
                        value={selectedOrigin.sensory.acidity}
                        barColor="#8B4A2B"
                        descriptor={
                          selectedOrigin.sensory.acidity >= 8.5
                            ? "brillante y jugosa"
                            : "redonda y amable"
                        }
                      />
                      <SensoryMeter
                        label="Cuerpo"
                        value={selectedOrigin.sensory.body}
                        barColor="#231F1D"
                        descriptor={
                          selectedOrigin.sensory.body >= 8.0
                            ? "denso y sedoso"
                            : "medio y delicado"
                        }
                      />
                      <SensoryMeter
                        label="Dulzor"
                        value={selectedOrigin.sensory.sweetness}
                        barColor="#78716A"
                        descriptor={
                          selectedOrigin.sensory.sweetness >= 9.0
                            ? "complejo y maduro"
                            : "caramelizado"
                        }
                      />
                    </div>

                    <RoastCurveChart origin={selectedOrigin} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </section>

          {/* Laboratorio — Calm Flat Dry Sand Workspace */}
          <section
            id="laboratorio"
            className="scroll-mt-20 border-b border-t border-[#E3DDD2] bg-[#F1EDE5] py-20 lg:py-28"
          >
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div>
                  <p
                    className="text-[10px] uppercase tracking-[0.24em] text-[#78716A]"
                    style={MONO_FONT}
                  >
                    03 · Utilidad real de barra
                  </p>
                  <h2
                    className="mt-3 text-4xl font-normal leading-[1.06] tracking-[-0.015em] text-[#231F1D] lg:text-[3rem]"
                    style={DISPLAY_FONT}
                  >
                    Laboratorio de extracción
                  </h2>
                </div>
                <p className="max-w-[40ch] text-[14px] leading-[1.7] text-[#78716A]">
                  Elige un método, ajusta la dosis en gramos y sigue el
                  cronómetro paso a paso desde la pre-infusión hasta la
                  decantación.
                </p>
              </div>

              {/* 4 Underlined Method Tabs */}
              <div
                role="tablist"
                aria-label="Métodos de preparación"
                className="mt-12 grid grid-cols-2 gap-x-6 gap-y-1 border-b border-[#E3DDD2] sm:flex sm:flex-wrap sm:gap-x-12"
              >
                {BREW_METHODS.map((method) => {
                  const active = method.id === selectedMethod.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectMethod(method.id)}
                      className={`-mb-px border-b py-4 text-left transition-colors ${
                        active
                          ? "border-[#8B4A2B] text-[#231F1D]"
                          : "border-transparent text-[#78716A] hover:text-[#231F1D]"
                      }`}
                    >
                      <span
                        className="block text-xl font-normal sm:text-2xl"
                        style={DISPLAY_FONT}
                      >
                        {method.name}
                      </span>
                      <span
                        className="mt-1 block text-[10px] tracking-[0.14em] tabular-nums"
                        style={MONO_FONT}
                      >
                        1:{method.ratio} · {formatClock(method.durationSec)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-12 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
                {/* Left Parameters & Dose Slider */}
                <div className="min-w-0 lg:col-span-5">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <label
                        htmlFor="bisetti-dose-slider"
                        className="block text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                        style={MONO_FONT}
                      >
                        Dosis de café
                      </label>
                      <p
                        className="mt-2 text-3xl font-normal text-[#231F1D] tabular-nums sm:text-4xl"
                        style={MONO_FONT}
                      >
                        {doseGrams}g
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Reducir dosis 1 gramo"
                        onClick={() => handleAdjustDose(-1)}
                        disabled={doseGrams <= 12}
                        className="flex h-9 w-9 items-center justify-center rounded-none border border-[#231F1D]/25 bg-transparent text-[#231F1D] transition-colors hover:border-[#231F1D] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                      <button
                        type="button"
                        aria-label="Aumentar dosis 1 gramo"
                        onClick={() => handleAdjustDose(1)}
                        disabled={doseGrams >= 36}
                        className="flex h-9 w-9 items-center justify-center rounded-none border border-[#231F1D]/25 bg-transparent text-[#231F1D] transition-colors hover:border-[#231F1D] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-6">
                    <input
                      id="bisetti-dose-slider"
                      type="range"
                      min={12}
                      max={36}
                      step={1}
                      value={doseGrams}
                      onChange={(e) => setDoseGrams(Number(e.target.value))}
                      className="bisetti-ma-range"
                    />
                    <div
                      className="mt-2.5 flex justify-between text-[10px] text-[#78716A] tabular-nums"
                      style={MONO_FONT}
                    >
                      <span>12g</span>
                      <span>24g</span>
                      <span>36g</span>
                    </div>
                  </div>

                  <dl className="mt-10 divide-y divide-[#E3DDD2] border-b border-t border-[#E3DDD2] text-[14px]">
                    <div className="flex items-baseline justify-between py-3.5">
                      <dt className="text-[#78716A]">Ratio de preparación</dt>
                      <dd
                        className="text-[13px] text-[#231F1D] tabular-nums"
                        style={MONO_FONT}
                      >
                        1:{selectedMethod.ratio}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between py-3.5">
                      <dt className="text-[#78716A]">Agua total</dt>
                      <dd
                        className="text-[13px] text-[#231F1D] tabular-nums"
                        style={MONO_FONT}
                      >
                        {totalWaterMl} ml
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between py-3.5">
                      <dt className="text-[#78716A]">Pre-infusión (bloom)</dt>
                      <dd
                        className="text-[13px] text-[#8B4A2B] tabular-nums"
                        style={MONO_FONT}
                      >
                        {bloomMl} ml
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between py-3.5">
                      <dt className="text-[#78716A]">Temperatura</dt>
                      <dd
                        className="text-[13px] text-[#231F1D] tabular-nums"
                        style={MONO_FONT}
                      >
                        {selectedMethod.tempC}°C
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between py-3.5">
                      <dt className="text-[#78716A]">Rendimiento aproximado</dt>
                      <dd className="text-[14px] text-[#231F1D]">
                        {approxCups} {approxCups === 1 ? "taza" : "tazas"}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-7 space-y-2.5 text-[13px] leading-relaxed text-[#78716A]">
                    <p>
                      <span className="text-[#231F1D]">Molienda:</span>{" "}
                      {selectedMethod.grind}
                    </p>
                    <p>{selectedMethod.filterNote}</p>
                    <button
                      type="button"
                      onClick={() =>
                        handleJumpToOrigin(selectedMethod.pairOriginId)
                      }
                      className="inline-flex items-center gap-1 pt-1 text-[11px] uppercase tracking-[0.15em] text-[#8B4A2B] transition-colors hover:text-[#231F1D]"
                      style={MONO_FONT}
                    >
                      Maridaje:{" "}
                      {
                        ORIGINS.find(
                          (o) => o.id === selectedMethod.pairOriginId
                        )?.name
                      }
                      <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                {/* Right Countdown Timer & Stages */}
                <div className="min-w-0 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#78716A]"
                      style={MONO_FONT}
                    >
                      <span
                        className={`inline-block h-1.5 w-1.5 rounded-none ${
                          isTimerActive
                            ? "bg-[#8B4A2B]"
                            : isFinished
                              ? "bg-[#231F1D]"
                              : "bg-[#78716A]/50"
                        }`}
                      />
                      {isFinished
                        ? "Extracción lista"
                        : isTimerActive
                          ? "En curso"
                          : elapsedSec > 0
                            ? "Pausado"
                            : "Listo para verter"}
                    </span>
                    <span
                      className="text-[11px] text-[#78716A] tabular-nums"
                      style={MONO_FONT}
                    >
                      {formatClock(elapsedSec)} /{" "}
                      {formatClock(selectedMethod.durationSec)}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-col items-center gap-7 sm:flex-row sm:items-center sm:gap-10">
                    {/* Live SVG Circular Extraction Timer Ring */}
                    <div className="relative flex h-[236px] w-[236px] shrink-0 items-center justify-center sm:h-[264px] sm:w-[264px]">
                      <svg
                        viewBox={`0 0 ${TIMER_RING_SIZE} ${TIMER_RING_SIZE}`}
                        className="h-full w-full overflow-visible"
                        aria-hidden="true"
                      >
                        <circle
                          cx={TIMER_RING_CENTER}
                          cy={TIMER_RING_CENTER}
                          r={TIMER_RING_RADIUS - 11}
                          fill="none"
                          stroke="#E3DDD2"
                          strokeOpacity="0.6"
                          strokeWidth="0.75"
                        />

                        <circle
                          cx={TIMER_RING_CENTER}
                          cy={TIMER_RING_CENTER}
                          r={TIMER_RING_RADIUS}
                          fill="none"
                          stroke="#E3DDD2"
                          strokeWidth="1.5"
                        />

                        {/* Stage boundary ticks mapped along the extraction dial */}
                        {selectedMethod.stages.map((stage, idx) => {
                          const ratio =
                            selectedMethod.durationSec > 0
                              ? stage.endSec / selectedMethod.durationSec
                              : 0;
                          const angle = -Math.PI / 2 + ratio * Math.PI * 2;
                          const innerR = TIMER_RING_RADIUS - 5;
                          const outerR = TIMER_RING_RADIUS + 5;
                          const reached =
                            isFinished || elapsedSec >= stage.endSec;
                          return (
                            <line
                              key={`${selectedMethod.id}-tick-${idx}`}
                              x1={TIMER_RING_CENTER + Math.cos(angle) * innerR}
                              y1={TIMER_RING_CENTER + Math.sin(angle) * innerR}
                              x2={TIMER_RING_CENTER + Math.cos(angle) * outerR}
                              y2={TIMER_RING_CENTER + Math.sin(angle) * outerR}
                              stroke={reached ? "#8B4A2B" : "#78716A"}
                              strokeOpacity={reached ? 0.9 : 0.4}
                              strokeWidth={
                                idx === selectedMethod.stages.length - 1
                                  ? 1.5
                                  : 1
                              }
                            />
                          );
                        })}

                        {/* Sweeping arc in roasted clay #8B4A2B (sumi ink when finished) */}
                        <g
                          transform={`rotate(-90 ${TIMER_RING_CENTER} ${TIMER_RING_CENTER})`}
                        >
                          <motion.circle
                            cx={TIMER_RING_CENTER}
                            cy={TIMER_RING_CENTER}
                            r={TIMER_RING_RADIUS}
                            fill="none"
                            stroke={isFinished ? "#231F1D" : "#8B4A2B"}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeDasharray={TIMER_RING_CIRCUMFERENCE}
                            initial={false}
                            animate={{
                              strokeDashoffset:
                                TIMER_RING_CIRCUMFERENCE *
                                (1 - progressPct / 100),
                            }}
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : elapsedSec === 0
                                  ? { duration: 0.35, ease: EASE_OUT }
                                  : { duration: 0.95, ease: "linear" }
                            }
                          />
                        </g>
                      </svg>

                      {/* Rotating arc-tip marker locked to exact circle center */}
                      <motion.div
                        aria-hidden="true"
                        initial={false}
                        animate={{ rotate: progressPct * 3.6 }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : elapsedSec === 0
                              ? { duration: 0.35, ease: EASE_OUT }
                              : { duration: 0.95, ease: "linear" }
                        }
                        className="pointer-events-none absolute inset-0"
                      >
                        <span
                          className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F1EDE5] transition-colors ${
                            isFinished
                              ? "h-2.5 w-2.5 bg-[#231F1D]"
                              : isTimerActive
                                ? "h-2.5 w-2.5 bg-[#8B4A2B]"
                                : "h-2 w-2 bg-[#8B4A2B]"
                          }`}
                          style={{
                            top: `${
                              ((TIMER_RING_CENTER - TIMER_RING_RADIUS) /
                                TIMER_RING_SIZE) *
                              100
                            }%`,
                          }}
                        />
                      </motion.div>

                      {/* Centered timer readout */}
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                        <span
                          className="text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                          style={MONO_FONT}
                        >
                          {selectedMethod.name} · 1:{selectedMethod.ratio}
                        </span>
                        <p
                          aria-live="polite"
                          className="mt-2 text-[clamp(2.55rem,7vw,3.35rem)] font-normal leading-none tracking-[-0.03em] text-[#231F1D] tabular-nums"
                          style={MONO_FONT}
                        >
                          {formatClock(secondsLeft)}
                        </p>
                        <span
                          className="mt-2.5 text-[10px] uppercase tracking-[0.16em] text-[#8B4A2B] tabular-nums"
                          style={MONO_FONT}
                        >
                          {Math.round(progressPct)}% · {selectedMethod.tempC}°C
                        </span>
                      </div>
                    </div>

                    {/* Active stage cue & controls */}
                    <div className="min-w-0 flex-1 text-center sm:text-left">
                      <p
                        className="text-2xl font-normal text-[#231F1D] sm:text-[1.85rem]"
                        style={DISPLAY_FONT}
                      >
                        {isFinished ? "Servir y disfrutar" : activeStage.name}
                      </p>
                      <p className="mx-auto mt-2 max-w-[44ch] text-[14px] leading-[1.68] text-[#78716A] sm:mx-0">
                        {isFinished
                          ? `${totalWaterMl} ml extraídos en ${formatClock(selectedMethod.durationSec)}. Retira el filtro y remueve suavemente la jarra.`
                          : activeStage.cue}
                      </p>

                      <div className="mt-7 flex flex-wrap justify-center gap-3 sm:justify-start">
                        <button
                          type="button"
                          onClick={handleStartOrPause}
                          className={`inline-flex items-center justify-center gap-2 rounded-none px-7 py-3.5 text-[11px] uppercase tracking-[0.18em] text-[#FAF8F4] transition-colors ${
                            isTimerActive
                              ? "bg-[#8B4A2B] hover:bg-[#231F1D]"
                              : "bg-[#231F1D] hover:bg-[#8B4A2B]"
                          }`}
                          style={MONO_FONT}
                        >
                          {isTimerActive ? (
                            <>
                              <Pause className="h-3.5 w-3.5" strokeWidth={1.7} />
                              Pausar
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" strokeWidth={1.7} />
                              {isFinished ? "Iniciar de nuevo" : "Iniciar"}
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={handleResetTimer}
                          className="inline-flex items-center justify-center gap-2 rounded-none border border-[#231F1D]/30 bg-transparent px-6 py-3.5 text-[11px] uppercase tracking-[0.18em] text-[#231F1D] transition-colors hover:border-[#231F1D]"
                          style={MONO_FONT}
                        >
                          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                          Reiniciar
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 h-[2px] w-full bg-[#E3DDD2]">
                    <div
                      className={`h-full transition-[width] duration-300 ease-linear ${
                        isFinished ? "bg-[#231F1D]" : "bg-[#8B4A2B]"
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  {/* Minimalist 4-Stage Pour List */}
                  <ol className="mt-10 border-t border-[#E3DDD2]">
                    {selectedMethod.stages.map((stage, idx) => {
                      const prevEnd =
                        idx === 0 ? 0 : selectedMethod.stages[idx - 1].endSec;
                      const stageDuration = Math.max(1, stage.endSec - prevEnd);
                      const isDone = isFinished || elapsedSec >= stage.endSec;
                      const isCurrent =
                        !isFinished && idx === currentStageIndex;
                      const stagePct = isDone
                        ? 100
                        : isCurrent
                          ? Math.min(
                              100,
                              Math.max(
                                0,
                                ((elapsedSec - prevEnd) / stageDuration) * 100
                              )
                            )
                          : 0;
                      const targetWater = stage.useBloom
                        ? bloomMl
                        : Math.round(totalWaterMl * stage.targetPct);

                      return (
                        <li
                          key={stage.name}
                          className={`border-b border-l border-b-[#E3DDD2] py-4 pl-4 pr-1 transition-colors ${
                            isCurrent
                              ? "border-l-[#8B4A2B] text-[#231F1D]"
                              : isDone
                                ? "border-l-[#231F1D]/40 text-[#231F1D]/70"
                                : "border-l-transparent text-[#78716A]"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className="flex w-5 shrink-0 items-center text-[10px] tabular-nums"
                                style={MONO_FONT}
                              >
                                {isDone ? (
                                  <Check
                                    className="h-3.5 w-3.5 text-[#8B4A2B]"
                                    strokeWidth={1.8}
                                  />
                                ) : (
                                  `0${idx + 1}`
                                )}
                              </span>
                              <span className="truncate text-[14px]">
                                {stage.name}
                              </span>
                            </div>

                            <div
                              className="flex items-center gap-4 text-[11px] tabular-nums"
                              style={MONO_FONT}
                            >
                              <span className="text-[#78716A]">
                                {formatClock(prevEnd)}–
                                {formatClock(stage.endSec)}
                              </span>
                              <span
                                className={`min-w-[4.75rem] text-right ${
                                  isCurrent ? "text-[#8B4A2B]" : ""
                                }`}
                              >
                                {idx === 3 ? "Drenar" : `→ ${targetWater} ml`}
                              </span>
                            </div>
                          </div>

                          <div className="mt-2.5 h-[2px] w-full bg-[#E3DDD2]">
                            <div
                              className="h-full bg-[#8B4A2B] transition-[width] duration-300 ease-linear"
                              style={{ width: `${stagePct}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </div>
          </section>

          {/* Grano — Clean Horizontal Hairline Rows */}
          <section
            id="grano"
            className="scroll-mt-20 mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28"
          >
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.24em] text-[#78716A]"
                  style={MONO_FONT}
                >
                  04 · Despacho de tostaduría
                </p>
                <h2
                  className="mt-3 text-4xl font-normal leading-[1.06] tracking-[-0.015em] text-[#231F1D] lg:text-[3rem]"
                  style={DISPLAY_FONT}
                >
                  Grano y molienda al momento
                </h2>
              </div>
              <p className="max-w-[40ch] text-[14px] leading-[1.7] text-[#78716A]">
                Tueste semanal para recojo en Av. Pedro de Osma 116. Escoge
                peso y molienda para cada origen antes de agregarlo a tu pedido.
              </p>
            </div>

            <div className="mt-14 border-t border-[#E3DDD2]">
              {ORIGINS.map((origin) => {
                const config = bagConfigs[origin.id];
                const price = origin.prices[config.weight];
                const isHighlighted = highlightedBagOrigin === origin.id;

                return (
                  <article
                    key={origin.id}
                    className={`grid grid-cols-1 gap-6 border-b border-l border-b-[#E3DDD2] py-9 pl-4 pr-0 transition-colors lg:grid-cols-12 lg:items-center lg:gap-8 lg:pl-5 ${
                      isHighlighted
                        ? "border-l-[#8B4A2B]"
                        : "border-l-transparent"
                    }`}
                  >
                    <div className="min-w-0 lg:col-span-4">
                      <p
                        className="text-[10px] uppercase tracking-[0.18em] text-[#78716A] tabular-nums"
                        style={MONO_FONT}
                      >
                        {origin.lotCode} · {origin.process} · SCA{" "}
                        {origin.scaScore}
                      </p>
                      <h3
                        className="mt-1.5 text-[1.85rem] font-normal leading-tight text-[#231F1D]"
                        style={DISPLAY_FONT}
                      >
                        {origin.name}
                      </h3>
                      <p className="mt-1.5 text-[13px] text-[#78716A]">
                        {origin.tastingNotes.join(", ")}
                      </p>
                    </div>

                    <div className="min-w-0 space-y-3 lg:col-span-5">
                      {/* Weight selector */}
                      <div
                        role="group"
                        aria-label={`Peso para ${origin.name}`}
                        className="inline-flex divide-x divide-[#E3DDD2] border border-[#E3DDD2]"
                      >
                        {WEIGHT_OPTIONS.map((w) => {
                          const active = config.weight === w;
                          return (
                            <button
                              key={w}
                              type="button"
                              aria-pressed={active}
                              onClick={() =>
                                handleUpdateBagConfig(origin.id, { weight: w })
                              }
                              className={`rounded-none px-4 py-2 text-[11px] tracking-[0.08em] transition-colors tabular-nums ${
                                active
                                  ? "bg-[#231F1D] text-[#FAF8F4]"
                                  : "bg-[#FAF8F4] text-[#78716A] hover:text-[#231F1D]"
                              }`}
                              style={MONO_FONT}
                            >
                              {w}
                            </button>
                          );
                        })}
                      </div>

                      {/* Grind selector */}
                      <div
                        role="group"
                        aria-label={`Molienda para ${origin.name}`}
                        className="flex flex-wrap gap-1.5"
                      >
                        {GRIND_OPTIONS.map((grind) => {
                          const active = config.grind === grind;
                          return (
                            <button
                              key={grind}
                              type="button"
                              aria-pressed={active}
                              onClick={() =>
                                handleUpdateBagConfig(origin.id, { grind })
                              }
                              className={`rounded-none border px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] transition-colors ${
                                active
                                  ? "border-[#8B4A2B] bg-[#F1EDE5] text-[#8B4A2B]"
                                  : "border-[#E3DDD2] bg-transparent text-[#78716A] hover:border-[#231F1D]/40 hover:text-[#231F1D]"
                              }`}
                              style={MONO_FONT}
                            >
                              {grind}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 lg:col-span-3 lg:flex-col lg:items-end lg:justify-center lg:gap-3">
                      <p
                        className="text-xl font-normal text-[#231F1D] tabular-nums"
                        style={MONO_FONT}
                      >
                        S/ {price}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleAddBag(origin)}
                        className="rounded-none bg-[#231F1D] px-6 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#FAF8F4] transition-colors hover:bg-[#8B4A2B]"
                        style={MONO_FONT}
                      >
                        Agregar
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {reservationTotals.count > 0 && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E3DDD2] pb-5">
                <p
                  className="text-[11px] uppercase tracking-[0.16em] text-[#78716A] tabular-nums"
                  style={MONO_FONT}
                >
                  {reservationTotals.count}{" "}
                  {reservationTotals.count === 1 ? "bolsa" : "bolsas"} ·{" "}
                  {formatTotalWeight(reservationTotals.grams)} · Subtotal S/{" "}
                  {reservationTotals.price}
                </p>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="border-b border-[#231F1D] pb-0.5 text-[11px] uppercase tracking-[0.18em] text-[#231F1D] transition-colors hover:border-[#8B4A2B] hover:text-[#8B4A2B]"
                  style={MONO_FONT}
                >
                  Abrir pedido
                </button>
              </div>
            )}
          </section>

          {/* Suscripción de Tueste Semanal & Preguntas Frecuentes */}
          <section
            id="suscripcion"
            className="scroll-mt-20 border-t border-[#E3DDD2] bg-[#FAF8F4] py-20 lg:py-28"
          >
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div>
                  <p
                    className="text-[10px] uppercase tracking-[0.24em] text-[#78716A]"
                    style={MONO_FONT}
                  >
                    05 · Suscripción &amp; preguntas
                  </p>
                  <h2
                    className="mt-3 text-4xl font-normal leading-[1.06] tracking-[-0.015em] text-[#231F1D] lg:text-[3rem]"
                    style={DISPLAY_FONT}
                  >
                    Tueste semanal en casa
                  </h2>
                </div>
                <p className="max-w-[40ch] text-[14px] leading-[1.7] text-[#78716A]">
                  Recibe café recién tostado en Barranco de forma recurrente.
                  Ajusta frecuencia, peso y molienda para estimar tu envío al
                  instante.
                </p>
              </div>

              <div className="mt-14 grid grid-cols-1 gap-12 border-t border-[#E3DDD2] pt-10 lg:grid-cols-12 lg:gap-16">
                {/* Left Plan Controls */}
                <div className="min-w-0 space-y-8 lg:col-span-7">
                  <div>
                    <p
                      className="text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                      style={MONO_FONT}
                    >
                      Frecuencia
                    </p>
                    <div
                      role="group"
                      aria-label="Frecuencia de suscripción"
                      className="mt-3 inline-flex divide-x divide-[#E3DDD2] border border-[#E3DDD2]"
                    >
                      {SUBSCRIPTION_CADENCES.map((cadence) => {
                        const active = subCadence === cadence.id;
                        return (
                          <button
                            key={cadence.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setSubCadence(cadence.id);
                              setSubConfirmationCode(null);
                            }}
                            className={`whitespace-nowrap rounded-none px-3.5 py-2.5 text-[10px] uppercase tracking-[0.1em] transition-colors sm:px-5 sm:text-[11px] sm:tracking-[0.14em] ${
                              active
                                ? "bg-[#231F1D] text-[#FAF8F4]"
                                : "bg-[#FAF8F4] text-[#78716A] hover:text-[#231F1D]"
                            }`}
                            style={MONO_FONT}
                          >
                            {cadence.label} · −{cadence.discountPct}%
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2.5 text-[13px] text-[#78716A]">
                      {activeCadence.frequencyNote}
                    </p>
                  </div>

                  <div>
                    <p
                      className="text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                      style={MONO_FONT}
                    >
                      Peso por despacho
                    </p>
                    <div
                      role="group"
                      aria-label="Peso de suscripción"
                      className="mt-3 inline-flex divide-x divide-[#E3DDD2] border border-[#E3DDD2]"
                    >
                      {WEIGHT_OPTIONS.map((w) => {
                        const active = subWeight === w;
                        return (
                          <button
                            key={w}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setSubWeight(w);
                              setSubConfirmationCode(null);
                            }}
                            className={`rounded-none px-5 py-2.5 text-[11px] tracking-[0.08em] transition-colors tabular-nums ${
                              active
                                ? "bg-[#231F1D] text-[#FAF8F4]"
                                : "bg-[#FAF8F4] text-[#78716A] hover:text-[#231F1D]"
                            }`}
                            style={MONO_FONT}
                          >
                            {w}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p
                      className="text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                      style={MONO_FONT}
                    >
                      Selección de valle
                    </p>
                    <div
                      role="group"
                      aria-label="Origen para suscripción"
                      className="mt-3 flex flex-wrap gap-2"
                    >
                      {SUBSCRIPTION_ORIGIN_OPTIONS.map((opt) => {
                        const active = subOriginChoice === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setSubOriginChoice(opt.id);
                              setSubConfirmationCode(null);
                            }}
                            className={`rounded-none border px-3.5 py-2 text-[10px] uppercase tracking-[0.12em] transition-colors ${
                              active
                                ? "border-[#8B4A2B] bg-[#F1EDE5] text-[#8B4A2B]"
                                : "border-[#E3DDD2] bg-transparent text-[#78716A] hover:border-[#231F1D]/40 hover:text-[#231F1D]"
                            }`}
                            style={MONO_FONT}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p
                      className="text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                      style={MONO_FONT}
                    >
                      Presentación
                    </p>
                    <div
                      role="group"
                      aria-label="Molienda para suscripción"
                      className="mt-3 flex flex-wrap gap-2"
                    >
                      {GRIND_OPTIONS.map((grind) => {
                        const active = subGrind === grind;
                        return (
                          <button
                            key={grind}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setSubGrind(grind);
                              setSubConfirmationCode(null);
                            }}
                            className={`rounded-none border px-3.5 py-2 text-[10px] uppercase tracking-[0.12em] transition-colors ${
                              active
                                ? "border-[#8B4A2B] bg-[#F1EDE5] text-[#8B4A2B]"
                                : "border-[#E3DDD2] bg-transparent text-[#78716A] hover:border-[#231F1D]/40 hover:text-[#231F1D]"
                            }`}
                            style={MONO_FONT}
                          >
                            {grind}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Quiet Flat Estimate Ledger */}
                <div className="min-w-0 lg:col-span-5">
                  <div className="border border-[#E3DDD2] bg-[#F1EDE5] p-6 sm:p-8">
                    <p
                      className="text-[10px] uppercase tracking-[0.22em] text-[#78716A]"
                      style={MONO_FONT}
                    >
                      Estimado de plan · Sin permanencia
                    </p>

                    <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
                      <p
                        className="text-[clamp(2.5rem,5vw,3.35rem)] font-normal leading-none text-[#231F1D] tabular-nums"
                        style={DISPLAY_FONT}
                      >
                        S/ {subPricePerDispatch}
                      </p>
                      <span
                        className="text-[11px] uppercase tracking-[0.16em] text-[#8B4A2B] tabular-nums"
                        style={MONO_FONT}
                      >
                        por despacho · −{activeCadence.discountPct}%
                      </span>
                    </div>

                    <dl className="mt-7 divide-y divide-[#E3DDD2] border-b border-t border-[#E3DDD2] text-[13px]">
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="text-[#78716A]">Frecuencia</dt>
                        <dd className="text-[#231F1D]">{activeCadence.label}</dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="text-[#78716A]">Origen</dt>
                        <dd className="text-right text-[#231F1D]">
                          {activeSubOriginLabel}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="text-[#78716A]">Bolsa y molienda</dt>
                        <dd
                          className="text-right text-[11px] text-[#231F1D] tabular-nums"
                          style={MONO_FONT}
                        >
                          {subWeight} · {subGrind}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="text-[#78716A]">Referencia mensual</dt>
                        <dd
                          className="text-[12px] text-[#231F1D] tabular-nums"
                          style={MONO_FONT}
                        >
                          S/ {subMonthlyEstimate} / mes
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-5 text-[12px] leading-relaxed text-[#78716A]">
                      Incluye pausa o cambio de origen antes de cada tueste.
                      Despacho en Lima Metropolitana o recojo sin costo en
                      Barranco.
                    </p>

                    <button
                      type="button"
                      onClick={handleConfirmSubscription}
                      className="mt-6 w-full rounded-none bg-[#231F1D] px-6 py-3.5 text-[11px] uppercase tracking-[0.18em] text-[#FAF8F4] transition-colors hover:bg-[#8B4A2B]"
                      style={MONO_FONT}
                    >
                      Apartar suscripción
                    </button>

                    {subConfirmationCode && (
                      <div
                        role="status"
                        className="mt-5 border-l border-[#8B4A2B] bg-[#FAF8F4] p-4"
                      >
                        <p
                          className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#8B4A2B]"
                          style={MONO_FONT}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                          Plan registrado · {subConfirmationCode}
                        </p>
                        <p className="mt-1.5 text-[12px] leading-relaxed text-[#231F1D]/80">
                          Demostración local: {activeCadence.label.toLowerCase()}{" "}
                          de {subWeight} ({subGrind}) · {activeSubOriginLabel}.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Quiet Ruled FAQ Accordion */}
              <div className="mt-20 grid grid-cols-1 gap-10 border-t border-[#E3DDD2] pt-14 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-4">
                  <p
                    className="text-[10px] uppercase tracking-[0.22em] text-[#78716A]"
                    style={MONO_FONT}
                  >
                    Preguntas frecuentes
                  </p>
                  <h3
                    className="mt-3 text-3xl font-normal leading-tight text-[#231F1D]"
                    style={DISPLAY_FONT}
                  >
                    Sobre el tueste, el envío y la casona.
                  </h3>
                  <p className="mt-3 text-[14px] leading-[1.7] text-[#78716A]">
                    Respuestas directas antes de pedir tu bolsa o reservar una
                    suscripción recurrente.
                  </p>
                </div>

                <div className="border-t border-[#E3DDD2] lg:col-span-8">
                  {FAQ_ITEMS.map((item) => {
                    const isOpen = openFaqId === item.id;
                    const panelId = `bisetti-faq-${item.id}`;
                    return (
                      <div
                        key={item.id}
                        className="border-b border-[#E3DDD2]"
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() =>
                            setOpenFaqId(isOpen ? null : item.id)
                          }
                          className="flex w-full items-center justify-between gap-6 py-6 text-left transition-colors hover:text-[#8B4A2B]"
                        >
                          <span
                            className="text-[1.45rem] font-normal leading-snug text-[#231F1D]"
                            style={DISPLAY_FONT}
                          >
                            {item.question}
                          </span>
                          <span
                            className="shrink-0 text-[#8B4A2B]"
                            aria-hidden="true"
                          >
                            {isOpen ? (
                              <Minus className="h-4 w-4" strokeWidth={1.6} />
                            ) : (
                              <Plus className="h-4 w-4" strokeWidth={1.6} />
                            )}
                          </span>
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              id={panelId}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.24, ease: EASE_OUT }}
                              className="overflow-hidden"
                            >
                              <p className="max-w-[62ch] pb-6 text-[14px] leading-[1.75] text-[#78716A]">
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
          </section>
        </main>

        {/* Quiet Ruled Colophon Footer (pb-24 clears ShowcaseFloatingBar) */}
        <footer
          id="barranco"
          className="scroll-mt-20 border-t border-[#E3DDD2] bg-[#F1EDE5] pb-24 pt-16"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-12">
              <div className="md:col-span-5">
                <p
                  className="text-[10px] uppercase tracking-[0.24em] text-[#78716A]"
                  style={MONO_FONT}
                >
                  Tostaduría Bisetti · Est. 1958
                </p>
                <h2
                  className="mt-3 text-3xl font-normal leading-tight text-[#231F1D] sm:text-[2.15rem]"
                  style={DISPLAY_FONT}
                >
                  Una casa de café con memoria barranquina.
                </h2>
                <p className="mt-4 max-w-[38ch] text-[14px] leading-[1.7] text-[#78716A]">
                  Tueste de origen único en lotes reducidos, calibración diaria
                  en barra y trato directo con familias cafetaleras del Perú.
                </p>
              </div>

              <div className="md:col-span-3">
                <p
                  className="text-[10px] uppercase tracking-[0.22em] text-[#78716A]"
                  style={MONO_FONT}
                >
                  Dirección
                </p>
                <p className="mt-4 text-[14px] leading-[1.8] text-[#231F1D]">
                  Av. Pedro de Osma 116
                  <br />
                  Barranco, Lima — Perú
                </p>
                <p
                  className="mt-3 text-[10px] uppercase tracking-[0.18em] text-[#8B4A2B]"
                  style={MONO_FONT}
                >
                  Frente al Parque
                </p>
              </div>

              <div className="md:col-span-4">
                <p
                  className="text-[10px] uppercase tracking-[0.22em] text-[#78716A]"
                  style={MONO_FONT}
                >
                  Horarios de atención
                </p>
                <dl className="mt-4 divide-y divide-[#E3DDD2] border-b border-t border-[#E3DDD2] text-[13px]">
                  <div className="flex items-baseline justify-between py-2.5">
                    <dt className="text-[#78716A]">Lun – Vie</dt>
                    <dd
                      className="text-[#231F1D] tabular-nums"
                      style={MONO_FONT}
                    >
                      8:00 a 20:00
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between py-2.5">
                    <dt className="text-[#78716A]">Sábados</dt>
                    <dd
                      className="text-[#231F1D] tabular-nums"
                      style={MONO_FONT}
                    >
                      8:30 a 20:30
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between py-2.5">
                    <dt className="text-[#78716A]">Domingos</dt>
                    <dd
                      className="text-[#231F1D] tabular-nums"
                      style={MONO_FONT}
                    >
                      9:00 a 18:00
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="mt-14 flex flex-col gap-3 border-t border-[#E3DDD2] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div
                className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] uppercase tracking-[0.2em] text-[#78716A]"
                style={MONO_FONT}
              >
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="transition-colors hover:text-[#231F1D]"
                  >
                    {link.label}
                  </a>
                ))}
                <a
                  href="#barranco"
                  className="transition-colors hover:text-[#231F1D]"
                >
                  Barranco
                </a>
              </div>
              <p
                className="text-[10px] uppercase tracking-[0.16em] text-[#78716A]"
                style={MONO_FONT}
              >
                Concepto de rediseño funcional — Caso de estudio de portafolio
              </p>
            </div>
          </div>
        </footer>

        {/* Flat Slide-Over Reservation Drawer */}
        <AnimatePresence>
          {drawerOpen && (
            <div className="fixed inset-0 z-50">
              <motion.div
                key="drawer-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setDrawerOpen(false)}
                className="fixed inset-0 bg-[#231F1D]/25"
                aria-hidden="true"
              />

              <motion.aside
                key="drawer-panel"
                role="dialog"
                aria-modal="true"
                aria-label="Pedido para recojo en Barranco"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
                className="fixed bottom-0 right-0 top-0 flex w-full max-w-md flex-col border-l border-[#E3DDD2] bg-[#FAF8F4] text-[#231F1D]"
              >
                <div className="flex items-center justify-between border-b border-[#E3DDD2] px-6 py-5">
                  <div>
                    <p
                      className="text-[10px] uppercase tracking-[0.22em] text-[#78716A]"
                      style={MONO_FONT}
                    >
                      Pedido ({reservationTotals.count})
                    </p>
                    <p
                      className="mt-1 text-xl font-normal text-[#231F1D]"
                      style={DISPLAY_FONT}
                    >
                      Recojo en Barranco
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Cerrar pedido"
                    onClick={() => setDrawerOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-none text-[#231F1D] transition-colors hover:text-[#8B4A2B]"
                  >
                    <X className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </div>

                <div className="thin-scroll flex-1 overflow-y-auto px-6 py-4">
                  {reservations.length === 0 ? (
                    <div className="py-16 text-center">
                      <p
                        className="text-2xl font-normal text-[#231F1D]"
                        style={DISPLAY_FONT}
                      >
                        Tu pedido está vacío.
                      </p>
                      <p className="mt-2 text-[14px] text-[#78716A]">
                        Elige un origen, peso y molienda en la sección Grano.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#E3DDD2]">
                      {reservations.map((item) => (
                        <li key={item.key} className="py-5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p
                                className="text-[1.35rem] font-normal leading-tight text-[#231F1D]"
                                style={DISPLAY_FONT}
                              >
                                {item.originName}
                              </p>
                              <p
                                className="mt-1 text-[10px] uppercase tracking-[0.14em] text-[#78716A]"
                                style={MONO_FONT}
                              >
                                {item.weight} · {item.grind}
                              </p>
                            </div>
                            <p
                              className="shrink-0 text-[13px] text-[#231F1D] tabular-nums"
                              style={MONO_FONT}
                            >
                              S/ {item.unitPrice * item.quantity}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-3">
                            <div className="inline-flex items-center border border-[#E3DDD2]">
                              <button
                                type="button"
                                aria-label={`Restar una bolsa de ${item.originName}`}
                                onClick={() =>
                                  handleChangeReservationQty(item.key, -1)
                                }
                                className="flex h-8 w-8 items-center justify-center rounded-none text-[#231F1D] transition-colors hover:bg-[#F1EDE5]"
                              >
                                <Minus className="h-3 w-3" strokeWidth={1.6} />
                              </button>
                              <span
                                className="min-w-[2.25rem] text-center text-[11px] text-[#231F1D] tabular-nums"
                                style={MONO_FONT}
                              >
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Sumar una bolsa de ${item.originName}`}
                                onClick={() =>
                                  handleChangeReservationQty(item.key, 1)
                                }
                                className="flex h-8 w-8 items-center justify-center rounded-none text-[#231F1D] transition-colors hover:bg-[#F1EDE5]"
                              >
                                <Plus className="h-3 w-3" strokeWidth={1.6} />
                              </button>
                            </div>

                            <button
                              type="button"
                              aria-label={`Quitar ${item.originName} ${item.weight}`}
                              onClick={() => handleRemoveReservation(item.key)}
                              className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-[#78716A] transition-colors hover:text-[#8B4A2B]"
                              style={MONO_FONT}
                            >
                              <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                              Quitar
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {confirmedOrderCode && (
                    <div
                      role="status"
                      className="mt-4 border-l border-[#8B4A2B] bg-[#F1EDE5] p-4"
                    >
                      <p
                        className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#8B4A2B]"
                        style={MONO_FONT}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                        Reserva registrada · {confirmedOrderCode}
                      </p>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#231F1D]/85">
                        Tu pedido ({formatTotalWeight(reservationTotals.grams)})
                        queda apartado como demostración local para recojo en
                        Av. Pedro de Osma 116, Barranco.
                      </p>
                    </div>
                  )}
                </div>

                {reservations.length > 0 && (
                  <div className="border-t border-[#E3DDD2] bg-[#F1EDE5] px-6 py-6">
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className="text-[10px] uppercase tracking-[0.18em] text-[#78716A] tabular-nums"
                        style={MONO_FONT}
                      >
                        Subtotal · {formatTotalWeight(reservationTotals.grams)}
                      </span>
                      <span
                        className="text-xl font-normal text-[#231F1D] tabular-nums"
                        style={MONO_FONT}
                      >
                        S/ {reservationTotals.price}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleConfirmReservation}
                      className="mt-5 w-full rounded-none bg-[#231F1D] px-5 py-3.5 text-[11px] uppercase tracking-[0.18em] text-[#FAF8F4] transition-colors hover:bg-[#8B4A2B]"
                      style={MONO_FONT}
                    >
                      Confirmar reserva para recojo
                    </button>

                    <button
                      type="button"
                      onClick={handleClearReservations}
                      className="mt-3 w-full text-center text-[10px] uppercase tracking-[0.18em] text-[#78716A] transition-colors hover:text-[#231F1D]"
                      style={MONO_FONT}
                    >
                      Vaciar pedido
                    </button>
                  </div>
                )}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default BisettiCoffeeSite;
