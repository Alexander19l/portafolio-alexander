"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Clock,
  Coffee,
  Droplets,
  Flame,
  MapPin,
  Menu,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Thermometer,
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
    producerNote: "Microfincas de ladera en el valle de Huabal, secado en camas elevadas.",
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
    producerNote: "Parcelas familiares en selva alta con despulpado artesanal y secado al sol.",
    scaScore: "85.0",
    roastLevel: "Medio",
    developmentPct: "18.9%",
    firstCrackMin: 9.0,
    firstCrackTemp: 196,
    dropMin: 11.1,
    dropTemp: 207,
    tastingNotes: ["Miel de chancaca", "Almendra tostada", "Naranja confitada", "Caramelo"],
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
    producerNote: "Bosque de neblina con secado lento en cereza completa por 18 días.",
    scaScore: "87.2",
    roastLevel: "Claro de Autor",
    developmentPct: "15.5%",
    firstCrackMin: 8.2,
    firstCrackTemp: 194,
    dropMin: 9.7,
    dropTemp: 202,
    tastingNotes: ["Frutos rojos", "Flor de azahar", "Ciruela negra", "Chocolate amargo"],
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

const NAV_LINKS = [
  { href: "#origenes", label: "Orígenes" },
  { href: "#laboratorio", label: "Laboratorio" },
  { href: "#tienda", label: "Grano en casa" },
  { href: "#barranco", label: "Barranco" },
] as const;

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

function buildRoastCurvePath(points: readonly RoastPoint[]): string {
  const xMin = 44;
  const xSpan = 356;
  const yBottom = 168;
  const ySpan = 148;
  const coords = points.map((pt) => ({
    x: xMin + (pt.minute / 12) * xSpan,
    y: yBottom - ((pt.temp - 100) / 120) * ySpan,
  }));

  if (coords.length < 2) return "";
  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const cpX = ((prev.x + curr.x) / 2).toFixed(1);
    d += ` C ${cpX} ${prev.y.toFixed(1)}, ${cpX} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  return d;
}

function RoastCurveChart({ origin }: { origin: CoffeeOrigin }) {
  const xMin = 44;
  const xMax = 400;
  const xSpan = 356;
  const yTop = 20;
  const yBottom = 168;
  const ySpan = 148;

  const toX = (minute: number) => xMin + (minute / 12) * xSpan;
  const toY = (temp: number) => yBottom - ((temp - 100) / 120) * ySpan;

  const linePath = buildRoastCurvePath(origin.roastCurve);
  const lastPt = origin.roastCurve[origin.roastCurve.length - 1];
  const areaPath = `${linePath} L ${toX(lastPt.minute).toFixed(1)} ${yBottom} L ${xMin} ${yBottom} Z`;

  const yTicks = [100, 130, 160, 190, 220];
  const xTicks = [0, 3, 6, 9, 12];

  const firstCrackX = toX(origin.firstCrackMin);
  const firstCrackY = toY(origin.firstCrackTemp);
  const dropX = toX(origin.dropMin);
  const dropY = toY(origin.dropTemp);
  const tpPt = origin.roastCurve[1];

  return (
    <div className="border border-[#231914]/20 bg-[#EFE6D8] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#231914]/15 pb-2.5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#231914]/65">
            Curva de Tueste · Registro de Tambor
          </p>
          <p className="font-playfair text-base font-medium text-[#231914]">
            Perfil {origin.roastLevel} — {origin.lotCode}
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px] text-[#231914]/80 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 bg-[#9E5329]" />
            BT {origin.dropTemp}°C
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 bg-[#4D5E4C]" />
            Des. {origin.developmentPct}
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 420 202"
        className="block h-auto w-full max-w-full"
        role="img"
        aria-label={`Curva de tueste para ${origin.name}, descarga a ${origin.dropTemp} grados en ${origin.dropMin} minutos`}
      >
        {/* Horizontal ledger lines */}
        {yTicks.map((temp) => {
          const y = toY(temp);
          return (
            <g key={temp}>
              <line
                x1={xMin}
                y1={y}
                x2={xMax}
                y2={y}
                stroke="#231914"
                strokeOpacity={temp === 100 ? 0.35 : 0.1}
                strokeWidth="1"
              />
              <text
                x={xMin - 8}
                y={y + 3.5}
                textAnchor="end"
                fill="#231914"
                fillOpacity={0.62}
                fontSize="9"
                fontFamily="var(--font-mono), monospace"
              >
                {temp}°
              </text>
            </g>
          );
        })}

        {/* Vertical time rules */}
        {xTicks.map((min) => {
          const x = toX(min);
          return (
            <g key={min}>
              <line
                x1={x}
                y1={yTop}
                x2={x}
                y2={yBottom}
                stroke="#231914"
                strokeOpacity={min === 0 ? 0.35 : 0.08}
                strokeWidth="1"
              />
              <text
                x={x}
                y={yBottom + 16}
                textAnchor="middle"
                fill="#231914"
                fillOpacity={0.62}
                fontSize="9"
                fontFamily="var(--font-mono), monospace"
              >
                {min}:00
              </text>
            </g>
          );
        })}

        {/* Soft copper area under curve */}
        <path d={areaPath} fill="#9E5329" fillOpacity={0.09} />

        {/* Development phase highlight band */}
        <rect
          x={firstCrackX}
          y={yTop}
          width={Math.max(0, dropX - firstCrackX)}
          height={yBottom - yTop}
          fill="#4D5E4C"
          fillOpacity={0.09}
        />

        {/* First Crack marker line */}
        <line
          x1={firstCrackX}
          y1={yTop}
          x2={firstCrackX}
          y2={yBottom}
          stroke="#4D5E4C"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <text
          x={firstCrackX}
          y={yTop - 6}
          textAnchor="middle"
          fill="#4D5E4C"
          fontSize="8.5"
          fontWeight="600"
          fontFamily="var(--font-mono), monospace"
        >
          1ER CRACK ({origin.firstCrackMin.toFixed(1)}m)
        </text>

        {/* Main bean temperature curve */}
        <path
          d={linePath}
          fill="none"
          stroke="#9E5329"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Turning Point marker */}
        <line
          x1={toX(tpPt.minute)}
          y1={toY(tpPt.temp) - 4}
          x2={toX(tpPt.minute)}
          y2={toY(tpPt.temp) - 21}
          stroke="#231914"
          strokeOpacity={0.45}
          strokeWidth="0.8"
          strokeDasharray="2 2"
        />
        <circle
          cx={toX(tpPt.minute)}
          cy={toY(tpPt.temp)}
          r="3.2"
          fill="#F4EDE1"
          stroke="#231914"
          strokeWidth="1.4"
        />
        <rect
          x={toX(tpPt.minute) - 2}
          y={toY(tpPt.temp) - 34}
          width="56"
          height="13"
          fill="#EFE6D8"
        />
        <text
          x={toX(tpPt.minute) + 1}
          y={toY(tpPt.temp) - 24.5}
          textAnchor="start"
          fill="#231914"
          fillOpacity={0.85}
          fontSize="8.5"
          fontFamily="var(--font-mono), monospace"
        >
          TP {tpPt.temp}°C
        </text>

        {/* First Crack dot */}
        <circle
          cx={firstCrackX}
          cy={firstCrackY}
          r="4"
          fill="#4D5E4C"
          stroke="#F4EDE1"
          strokeWidth="1.5"
        />

        {/* Drop dot */}
        <circle
          cx={dropX}
          cy={dropY}
          r="4.5"
          fill="#9E5329"
          stroke="#F4EDE1"
          strokeWidth="1.5"
        />
        <rect
          x={Math.min(xMax - 82, Math.max(firstCrackX + 6, dropX - 78))}
          y={dropY + 9}
          width="78"
          height="14"
          fill="#EFE6D8"
        />
        <text
          x={Math.min(xMax - 4, Math.max(firstCrackX + 82, dropX - 2))}
          y={dropY + 19}
          textAnchor="end"
          fill="#231914"
          fontSize="8.5"
          fontWeight="600"
          fontFamily="var(--font-mono), monospace"
        >
          {origin.dropTemp}°C · {origin.dropMin.toFixed(1)}m
        </text>
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#231914]/15 pt-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#231914]/65">
        <span>Secado 0:00–4:30</span>
        <span>Reacción de Maillard</span>
        <span className="text-[#4D5E4C]">
          Desarrollo {origin.developmentPct}
        </span>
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
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#231914]">
            {label}
          </span>
          <span className="text-xs text-[#231914]/60">{descriptor}</span>
        </div>
        <span className="font-mono text-xs font-medium text-[#231914] tabular-nums">
          {value.toFixed(1)}/10
        </span>
      </div>
      <div className="h-2.5 w-full border border-[#231914]/25 bg-[#EDE4D4]">
        <div
          className="h-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}

export function BisettiCoffeeSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Origin Explorer state
  const [selectedOriginId, setSelectedOriginId] = useState<OriginId>("cajamarca");

  // Brew Calculator & Timer state
  const [selectedMethodId, setSelectedMethodId] = useState<BrewMethodId>("v60");
  const [doseGrams, setDoseGrams] = useState<number>(18);
  const [secondsLeft, setSecondsLeft] = useState<number>(BREW_METHODS[0].durationSec);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Coffee Bag Selector state
  const [bagOriginId, setBagOriginId] = useState<OriginId>("cajamarca");
  const [bagWeight, setBagWeight] = useState<BagWeight>("250g");
  const [bagGrind, setBagGrind] = useState<GrindType>("En grano");
  const [bagQty, setBagQty] = useState<number>(1);
  const [reservations, setReservations] = useState<ReserveItem[]>([]);
  const [confirmedOrderCode, setConfirmedOrderCode] = useState<string | null>(null);
  const [orderSequence, setOrderSequence] = useState<number>(1);
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);

  const selectedOrigin = useMemo(
    () => ORIGINS.find((o) => o.id === selectedOriginId) ?? ORIGINS[0],
    [selectedOriginId]
  );

  const selectedMethod = useMemo(
    () => BREW_METHODS.find((m) => m.id === selectedMethodId) ?? BREW_METHODS[0],
    [selectedMethodId]
  );

  const bagOrigin = useMemo(
    () => ORIGINS.find((o) => o.id === bagOriginId) ?? ORIGINS[0],
    [bagOriginId]
  );

  const isFinished = secondsLeft === 0;
  const isTimerActive = isRunning && !isFinished;

  // Drift-free countdown timer with clean teardown
  useEffect(() => {
    if (!isTimerActive) return;
    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [isTimerActive]);

  // Brief confirmation indicator after adding a bag
  useEffect(() => {
    if (!justAddedKey) return;
    const timeoutId = window.setTimeout(() => setJustAddedKey(null), 1600);
    return () => window.clearTimeout(timeoutId);
  }, [justAddedKey]);

  // Brew calculations
  const totalWaterMl = Math.round(doseGrams * selectedMethod.ratio);
  const bloomMl = Math.round(doseGrams * 2);
  const elapsedSec = selectedMethod.durationSec - secondsLeft;
  const progressPct =
    selectedMethod.durationSec > 0
      ? Math.min(100, Math.max(0, (elapsedSec / selectedMethod.durationSec) * 100))
      : 0;
  const approxCups = Math.max(1, Math.round(totalWaterMl / 180));

  const currentStageIndex = useMemo(() => {
    if (isFinished) return selectedMethod.stages.length - 1;
    const idx = selectedMethod.stages.findIndex((s) => elapsedSec < s.endSec);
    return idx === -1 ? selectedMethod.stages.length - 1 : idx;
  }, [elapsedSec, isFinished, selectedMethod.stages]);

  const activeStage = selectedMethod.stages[currentStageIndex];

  const bagUnitPrice = bagOrigin.prices[bagWeight];
  const bagLineSubtotal = bagUnitPrice * bagQty;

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
    setDoseGrams((prev) => Math.min(45, Math.max(12, prev + delta)));
  };

  const handleSendOriginToBag = (origin: CoffeeOrigin) => {
    setBagOriginId(origin.id);
    setConfirmedOrderCode(null);
    const el = document.getElementById("tienda");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleAddReservation = () => {
    const key = `${bagOrigin.id}__${bagWeight}__${bagGrind}`;
    setConfirmedOrderCode(null);
    setReservations((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + bagQty } : item
        );
      }
      return [
        ...prev,
        {
          key,
          originId: bagOrigin.id,
          originName: bagOrigin.name,
          weight: bagWeight,
          grind: bagGrind,
          unitPrice: bagUnitPrice,
          quantity: bagQty,
        },
      ];
    });
    setJustAddedKey(key);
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

  return (
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#F4EDE1] text-[#231914] paper-texture selection:bg-[#9E5329] selection:text-[#F4EDE1]"
      style={{ fontFamily: "var(--font-dm-sans), sans-serif" }}
    >
      {/* 1. Vintage Press Header */}
      <header className="sticky top-0 z-40 border-b border-[#231914]/20 bg-[#F4EDE1]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-10">
          <a
            href="#inicio"
            className="flex min-w-0 items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E5329]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#231914] bg-[#231914] text-[#F4EDE1]">
              <Coffee className="h-4 w-4 text-[#F4EDE1]" strokeWidth={1.7} />
            </span>
            <span className="min-w-0 leading-none">
              <span className="block truncate font-playfair text-base font-semibold tracking-[0.08em] text-[#231914] sm:text-lg">
                TOSTADURÍA BISETTI
              </span>
              <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.22em] text-[#9E5329]">
                EST. 1958 · BARRANCO
              </span>
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-6 md:flex lg:gap-8"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#231914]/80 transition-colors hover:text-[#9E5329]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#laboratorio"
              className="border border-[#231914] bg-[#231914] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#F4EDE1] transition-colors hover:border-[#9E5329] hover:bg-[#9E5329]"
            >
              Laboratorio
            </a>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#231914]/35 text-[#231914] transition-colors hover:border-[#231914] hover:bg-[#231914] hover:text-[#F4EDE1] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Menú móvil"
            className="border-t border-[#231914]/20 bg-[#EFE6D8] px-4 py-4 md:hidden"
          >
            <div className="flex flex-col divide-y divide-[#231914]/15">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 font-mono text-xs uppercase tracking-[0.2em] text-[#231914] transition-colors hover:text-[#9E5329]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#laboratorio"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-3 block border border-[#231914] bg-[#231914] px-4 py-3 text-center font-mono text-xs uppercase tracking-[0.2em] text-[#F4EDE1]"
              >
                Ir al Laboratorio
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="inicio">
        {/* 2. Split Editorial Hero */}
        <section className="border-b border-[#231914]/20">
          <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-10">
            {/* Archival Top Ledger Line */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#231914]/15 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#231914]/65">
              <span>N.° 01 · Prensa de Tostaduría</span>
              <span className="hidden sm:inline">Café de Especialidad Peruano</span>
              <span>Av. Pedro de Osma 116, Barranco</span>
            </div>

            <div className="grid grid-cols-1 gap-8 py-10 sm:py-12 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-16">
              {/* Left Typographic Column */}
              <div className="min-w-0 lg:col-span-6">
                {/* Heritage Stamp */}
                <div className="mb-6 inline-flex flex-wrap items-center gap-2.5 border border-[#9E5329] bg-[#9E5329]/[0.06] px-3 py-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9E5329]" strokeWidth={1.8} />
                  <span className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#9E5329] sm:text-[11px]">
                    Av. Pedro de Osma 116, Barranco · Desde 1958
                  </span>
                </div>

                <h1 className="font-playfair text-[2.45rem] font-semibold leading-[1.04] tracking-[-0.02em] text-[#231914] sm:text-5xl lg:text-[4rem]">
                  El pulso histórico del{" "}
                  <em className="italic font-normal text-[#9E5329]">café peruano</em>{" "}
                  tostado en casa.
                </h1>

                <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-[#231914]/80 sm:text-[1.05rem]">
                  Desde 1958, Bisetti honra los valles cafetaleros del Perú con tueste en
                  lotes pequeños, filtrados lentos de precisión y grano recién despachado
                  desde nuestra casona de Barranco.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href="#laboratorio"
                    className="inline-flex items-center justify-center gap-2 border border-[#231914] bg-[#231914] px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#F4EDE1] transition-colors hover:border-[#9E5329] hover:bg-[#9E5329]"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Abrir Laboratorio
                  </a>
                  <a
                    href="#origenes"
                    className="inline-flex items-center justify-center gap-2 border border-[#231914]/45 bg-transparent px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#231914] transition-colors hover:border-[#231914] hover:bg-[#231914]/[0.05]"
                  >
                    Explorar Orígenes
                  </a>
                </div>

                {/* Printed Ledger Metrics */}
                <div className="mt-9 grid grid-cols-3 border-t border-[#231914]/25 pt-5">
                  <div className="min-w-0 pr-3">
                    <p className="font-playfair text-2xl font-semibold text-[#231914] tabular-nums sm:text-3xl">
                      1958
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#231914]/65">
                      Fundación Lima
                    </p>
                  </div>
                  <div className="min-w-0 border-l border-[#231914]/20 px-3">
                    <p className="font-playfair text-2xl font-semibold text-[#231914] tabular-nums sm:text-3xl">
                      03
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#231914]/65">
                      Micro-orígenes
                    </p>
                  </div>
                  <div className="min-w-0 border-l border-[#231914]/20 pl-3">
                    <p className="font-playfair text-2xl font-semibold text-[#9E5329] tabular-nums sm:text-3xl">
                      87.2
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#231914]/65">
                      Máx. puntaje SCA
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Archival Plate Photography */}
              <div className="min-w-0 lg:col-span-6">
                <figure className="border border-[#231914]/30 bg-[#EFE6D8] p-2.5 sm:p-3">
                  <div className="relative overflow-hidden border border-[#231914]/20 bg-[#231914]">
                    <img
                      src="/images/projects/tostaduria-bisetti.webp"
                      alt="Barista realizando un filtrado lento en V60 con tetera de bronce frente al tambor tostador de Tostaduría Bisetti"
                      className="aspect-[16/11] w-full object-cover object-[56%_center]"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#231914]/70 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="border border-[#F4EDE1]/45 bg-[#231914]/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F4EDE1]">
                        Barra de Filtrados
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F4EDE1]/90 tabular-nums">
                        V60 · 93°C
                      </span>
                    </div>
                  </div>
                  <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#231914]/70">
                    <span>Lámina I — Extracción manual sobre madera</span>
                    <span className="text-[#9E5329]">Barranco, Lima</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Interactive Peruvian Origin Explorer */}
        <section id="origenes" className="scroll-mt-20 border-b border-[#231914]/20 py-14 sm:py-20">
          <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-10">
            {/* Section Header */}
            <div className="flex flex-col gap-4 border-b border-[#231914] pb-6 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#9E5329]">
                  Sección I · Archivo de Cosecha
                </p>
                <h2 className="mt-2 font-playfair text-3xl font-semibold leading-tight text-[#231914] sm:text-4xl">
                  Explorador de Orígenes Peruanos
                </h2>
              </div>
              <p className="max-w-[44ch] text-sm leading-relaxed text-[#231914]/75">
                Selecciona una región cafetalera para consultar su altitud, varietal,
                puntaje SCA, registro de tueste y balance sensorial en taza.
              </p>
            </div>

            {/* Origin Selector Tabs */}
            <div
              role="tablist"
              aria-label="Orígenes de café peruano"
              className="mt-8 grid grid-cols-1 border border-[#231914]/25 sm:grid-cols-3"
            >
              {ORIGINS.map((origin, index) => {
                const active = origin.id === selectedOrigin.id;
                return (
                  <button
                    key={origin.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedOriginId(origin.id)}
                    className={`min-w-0 p-4 text-left transition-colors sm:p-5 ${
                      index > 0 ? "border-t border-[#231914]/20 sm:border-l sm:border-t-0" : ""
                    } ${
                      active
                        ? "bg-[#231914] text-[#F4EDE1]"
                        : "bg-[#F4EDE1] text-[#231914] hover:bg-[#EAE0D0]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                          active ? "text-[#F4EDE1]/70" : "text-[#231914]/55"
                        }`}
                      >
                        0{index + 1} · {origin.process}
                      </span>
                      <span
                        className={`border px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                          active
                            ? "border-[#9E5329] bg-[#9E5329] text-[#F4EDE1]"
                            : "border-[#231914]/25 text-[#9E5329]"
                        }`}
                      >
                        {origin.scaScore} SCA
                      </span>
                    </div>
                    <p className="mt-2 font-playfair text-xl font-semibold leading-snug">
                      {origin.name}
                    </p>
                    <p
                      className={`mt-1 font-mono text-[11px] tabular-nums ${
                        active ? "text-[#F4EDE1]/75" : "text-[#231914]/65"
                      }`}
                    >
                      {origin.altitude} · {origin.varietal}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Origin Dossier */}
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left Specs & Tasting Profile */}
              <div className="min-w-0 space-y-6 lg:col-span-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#231914]/20 pb-5">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#4D5E4C]">
                      {selectedOrigin.lotCode} · Cosecha {selectedOrigin.harvest}
                    </p>
                    <h3 className="mt-1 font-playfair text-2xl font-semibold text-[#231914] sm:text-3xl">
                      {selectedOrigin.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#231914]/80">
                      {selectedOrigin.description}
                    </p>
                  </div>

                  {/* Vintage SCA Stamp */}
                  <div className="flex shrink-0 flex-col items-center justify-center border border-[#9E5329] bg-[#EFE6D8] px-4 py-2.5 text-center">
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#9E5329]">
                      Puntaje SCA
                    </span>
                    <span className="font-playfair text-3xl font-semibold leading-none text-[#231914] tabular-nums">
                      {selectedOrigin.scaScore}
                    </span>
                    <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#231914]/60">
                      pts / 100
                    </span>
                  </div>
                </div>

                {/* Spec Grid */}
                <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-b border-[#231914]/20 pb-5 sm:grid-cols-4">
                  <div className="min-w-0">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#231914]/55">
                      Altitud
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-[#231914] tabular-nums">
                      {selectedOrigin.altitude}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#231914]/55">
                      Beneficio
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-[#9E5329]">
                      {selectedOrigin.process}
                    </dd>
                  </div>
                  <div className="min-w-0 col-span-2">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#231914]/55">
                      Varietal
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-[#231914]">
                      {selectedOrigin.varietal}
                    </dd>
                  </div>
                </dl>

                {/* Tasting Notes */}
                <div>
                  <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#231914]/65">
                    Notas de Cata en Taza
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedOrigin.tastingNotes.map((note) => (
                      <span
                        key={note}
                        className="border border-[#231914]/25 bg-[#EFE6D8] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#231914]"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Sensory Horizontal Meters */}
                <div className="space-y-4 border-t border-[#231914]/20 pt-5">
                  <SensoryMeter
                    label="Acidez"
                    value={selectedOrigin.sensory.acidity}
                    barColor="#9E5329"
                    descriptor={
                      selectedOrigin.sensory.acidity >= 8.5
                        ? "brillante y jugosa"
                        : "redonda y amable"
                    }
                  />
                  <SensoryMeter
                    label="Cuerpo"
                    value={selectedOrigin.sensory.body}
                    barColor="#231914"
                    descriptor={
                      selectedOrigin.sensory.body >= 8.0
                        ? "denso y sedoso"
                        : "medio y delicado"
                    }
                  />
                  <SensoryMeter
                    label="Dulzor"
                    value={selectedOrigin.sensory.sweetness}
                    barColor="#4D5E4C"
                    descriptor={
                      selectedOrigin.sensory.sweetness >= 9.0
                        ? "complejo y maduro"
                        : "caramelizado"
                    }
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="max-w-[38ch] text-xs italic text-[#231914]/70">
                    {selectedOrigin.producerNote}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSendOriginToBag(selectedOrigin)}
                    className="inline-flex shrink-0 items-center gap-2 border border-[#231914] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#231914] transition-colors hover:bg-[#231914] hover:text-[#F4EDE1]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Reservar este grano
                  </button>
                </div>
              </div>

              {/* Right Roast Curve SVG */}
              <div className="min-w-0 lg:col-span-6 lg:self-center">
                <RoastCurveChart origin={selectedOrigin} />
              </div>
            </div>
          </div>
        </section>

        {/* 4. Working Brew Ratio Calculator & Live Extraction Countdown Timer */}
        <section
          id="laboratorio"
          className="scroll-mt-20 border-b border-[#231914]/20 bg-[#ECE3D3] py-14 sm:py-20"
        >
          <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col gap-4 border-b border-[#231914] pb-6 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#9E5329]">
                  Sección II · Utilidad Real de Barra
                </p>
                <h2 className="mt-2 font-playfair text-3xl font-semibold leading-tight text-[#231914] sm:text-4xl">
                  Calculadora de Ratio y Temporizador en Vivo
                </h2>
              </div>
              <p className="max-w-[44ch] text-sm leading-relaxed text-[#231914]/75">
                Ajusta tu método y gramos de café para calcular agua exacta, bloom y
                molienda. Inicia el cronómetro para seguir cada etapa de extracción.
              </p>
            </div>

            {/* Method Selector */}
            <div
              role="group"
              aria-label="Seleccionar método de preparación"
              className="mt-8 grid grid-cols-2 border border-[#231914]/30 lg:grid-cols-4"
            >
              {BREW_METHODS.map((method, idx) => {
                const active = method.id === selectedMethod.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectMethod(method.id)}
                    className={`min-w-0 px-3.5 py-4 text-left transition-colors sm:px-5 ${
                      idx % 2 === 1 ? "border-l border-[#231914]/20" : ""
                    } ${idx >= 2 ? "border-t border-[#231914]/20 lg:border-t-0" : ""} ${
                      idx > 0 ? "lg:border-l lg:border-[#231914]/20" : ""
                    } ${
                      active
                        ? "bg-[#231914] text-[#F4EDE1]"
                        : "bg-[#F4EDE1] text-[#231914] hover:bg-[#E5DAC7]"
                    }`}
                  >
                    <p className="font-playfair text-lg font-semibold leading-tight sm:text-xl">
                      {method.name}
                    </p>
                    <div
                      className={`mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums ${
                        active ? "text-[#F4EDE1]/80" : "text-[#231914]/65"
                      }`}
                    >
                      <span>1:{method.ratio}</span>
                      <span className={active ? "text-[#E4A57B]" : "text-[#9E5329]"}>
                        {formatClock(method.durationSec)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Two-column Workbench */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Dose Controls + Computed Recipe */}
              <div className="min-w-0 border border-[#231914]/30 bg-[#F4EDE1] p-5 sm:p-7 lg:col-span-5">
                <div className="flex items-center justify-between gap-2 border-b border-[#231914]/15 pb-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#231914]/65">
                    Parámetros de Receta
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#4D5E4C]">
                    Ratio 1:{selectedMethod.ratio}
                  </span>
                </div>

                {/* Dose Slider */}
                <div className="mt-6">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <label
                        htmlFor="bisetti-dose-slider"
                        className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#231914]/70"
                      >
                        Dosis de Café
                      </label>
                      <p className="mt-0.5 text-xs text-[#231914]/60">
                        Rendimiento aprox.: {approxCups}{" "}
                        {approxCups === 1 ? "taza" : "tazas"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Reducir dosis 1 gramo"
                        onClick={() => handleAdjustDose(-1)}
                        disabled={doseGrams <= 12}
                        className="flex h-8 w-8 items-center justify-center border border-[#231914]/30 text-[#231914] transition-colors hover:bg-[#231914] hover:text-[#F4EDE1] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[3.7rem] text-center font-playfair text-3xl font-semibold text-[#9E5329] tabular-nums">
                        {doseGrams}g
                      </span>
                      <button
                        type="button"
                        aria-label="Aumentar dosis 1 gramo"
                        onClick={() => handleAdjustDose(1)}
                        disabled={doseGrams >= 45}
                        className="flex h-8 w-8 items-center justify-center border border-[#231914]/30 text-[#231914] transition-colors hover:bg-[#231914] hover:text-[#F4EDE1] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <input
                    id="bisetti-dose-slider"
                    type="range"
                    min={12}
                    max={45}
                    step={1}
                    value={doseGrams}
                    onChange={(e) => setDoseGrams(Number(e.target.value))}
                    className="mt-5 h-2 w-full cursor-pointer appearance-none bg-[#231914]/15 accent-[#9E5329]"
                  />
                  <div className="mt-2 flex justify-between font-mono text-[10px] text-[#231914]/55 tabular-nums">
                    <span>12g (individual)</span>
                    <span>28g</span>
                    <span>45g (jarra)</span>
                  </div>
                </div>

                {/* Live Computed Specs */}
                <div className="mt-7 grid grid-cols-2 border border-[#231914]/20">
                  <div className="border-b border-r border-[#231914]/20 p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#231914]/60">
                      <Droplets className="h-3.5 w-3.5 text-[#9E5329]" />
                      Agua Total
                    </div>
                    <p className="mt-2 font-playfair text-3xl font-semibold text-[#231914] tabular-nums">
                      {totalWaterMl}
                      <span className="ml-1 font-mono text-sm font-normal text-[#231914]/65">
                        ml
                      </span>
                    </p>
                  </div>

                  <div className="border-b border-[#231914]/20 p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#231914]/60">
                      <Sparkles className="h-3.5 w-3.5 text-[#4D5E4C]" />
                      Bloom (2×)
                    </div>
                    <p className="mt-2 font-playfair text-3xl font-semibold text-[#4D5E4C] tabular-nums">
                      {bloomMl}
                      <span className="ml-1 font-mono text-sm font-normal text-[#231914]/65">
                        ml
                      </span>
                    </p>
                  </div>

                  <div className="border-r border-[#231914]/20 p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#231914]/60">
                      <Thermometer className="h-3.5 w-3.5 text-[#9E5329]" />
                      Temperatura
                    </div>
                    <p className="mt-2 font-playfair text-2xl font-semibold text-[#231914] tabular-nums">
                      {selectedMethod.tempC}°C
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#231914]/60">
                      <Flame className="h-3.5 w-3.5 text-[#231914]/70" />
                      Duración
                    </div>
                    <p className="mt-2 font-playfair text-2xl font-semibold text-[#231914] tabular-nums">
                      {formatClock(selectedMethod.durationSec)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2 border-t border-[#231914]/15 pt-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#231914]/60">
                      Molienda
                    </span>
                    <span className="text-right text-sm font-medium text-[#231914]">
                      {selectedMethod.grind}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#231914]/70">
                    {selectedMethod.filterNote}
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedOriginId(selectedMethod.pairOriginId)}
                      className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9E5329] underline underline-offset-4 transition-colors hover:text-[#231914]"
                    >
                      Maridaje sugerido:{" "}
                      {ORIGINS.find((o) => o.id === selectedMethod.pairOriginId)?.name}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Live Extraction Countdown Timer */}
              <div className="flex min-w-0 flex-col justify-between border border-[#231914] bg-[#231914] p-5 text-[#F4EDE1] sm:p-7 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4EDE1]/20 pb-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4EDE1]/70">
                      Cronómetro de Extracción · {selectedMethod.name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] ${
                        isFinished
                          ? "border-[#4D5E4C] bg-[#4D5E4C] text-[#F4EDE1]"
                          : isTimerActive
                            ? "border-[#9E5329] bg-[#9E5329] text-[#F4EDE1]"
                            : "border-[#F4EDE1]/30 text-[#F4EDE1]/75"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isTimerActive ? "bg-[#F4EDE1] animate-pulse" : "bg-current"
                        }`}
                      />
                      {isFinished
                        ? "Extracción lista"
                        : isTimerActive
                          ? "En curso"
                          : elapsedSec > 0
                            ? "Pausado"
                            : "Listo"}
                    </span>
                  </div>

                  {/* Main Clock Readout */}
                  <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E4A57B]">
                        {isFinished ? "Resultado final" : "Etapa actual"}
                      </p>
                      <p className="mt-1 font-playfair text-2xl font-semibold leading-tight text-[#F4EDE1] sm:text-3xl">
                        {isFinished ? "Servir y disfrutar" : activeStage.name}
                      </p>
                      <p className="mt-1.5 max-w-[36ch] text-xs leading-relaxed text-[#F4EDE1]/75">
                        {isFinished
                          ? `${totalWaterMl} ml extraídos en ${formatClock(selectedMethod.durationSec)}. Retira el filtro y oxigena la jarra.`
                          : activeStage.cue}
                      </p>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      <p
                        aria-live="polite"
                        className="font-mono text-5xl font-semibold leading-none tracking-tight text-[#F4EDE1] tabular-nums sm:text-6xl"
                      >
                        {formatClock(secondsLeft)}
                      </p>
                      <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4EDE1]/60 tabular-nums">
                        {formatClock(elapsedSec)} / {formatClock(selectedMethod.durationSec)}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-6">
                    <div className="h-3 w-full border border-[#F4EDE1]/25 bg-[#F4EDE1]/10">
                      <div
                        className={`h-full transition-[width] duration-300 ease-linear ${
                          isFinished ? "bg-[#4D5E4C]" : "bg-[#9E5329]"
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4EDE1]/60 tabular-nums">
                      <span>Inicio 00:00</span>
                      <span>{Math.round(progressPct)}% completado</span>
                      <span>Meta {formatClock(selectedMethod.durationSec)}</span>
                    </div>
                  </div>

                  {/* 4 Pour Stages Table */}
                  <ol className="mt-6 divide-y divide-[#F4EDE1]/15 border border-[#F4EDE1]/20">
                    {selectedMethod.stages.map((stage, idx) => {
                      const prevEnd = idx === 0 ? 0 : selectedMethod.stages[idx - 1].endSec;
                      const isDone = isFinished || elapsedSec >= stage.endSec;
                      const isCurrent = !isFinished && idx === currentStageIndex;
                      const targetWater = stage.useBloom
                        ? bloomMl
                        : Math.round(totalWaterMl * stage.targetPct);

                      return (
                        <li
                          key={stage.name}
                          className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs transition-colors sm:px-4 ${
                            isCurrent
                              ? "bg-[#9E5329]/25 text-[#F4EDE1]"
                              : isDone
                                ? "bg-[#4D5E4C]/20 text-[#F4EDE1]/85"
                                : "text-[#F4EDE1]/65"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center border font-mono text-[10px] ${
                                isDone
                                  ? "border-[#4D5E4C] bg-[#4D5E4C] text-[#F4EDE1]"
                                  : isCurrent
                                    ? "border-[#E4A57B] bg-[#9E5329] text-[#F4EDE1]"
                                    : "border-[#F4EDE1]/30 text-[#F4EDE1]/65"
                              }`}
                            >
                              {isDone ? <Check className="h-3 w-3" /> : idx + 1}
                            </span>
                            <span className="truncate font-medium">{stage.name}</span>
                          </div>
                          <div className="flex items-center gap-4 font-mono text-[11px] tabular-nums">
                            <span className="text-[#F4EDE1]/70">
                              {formatClock(prevEnd)}–{formatClock(stage.endSec)}
                            </span>
                            <span
                              className={`min-w-[5.2rem] text-right ${
                                isCurrent ? "font-semibold text-[#F4EDE1]" : "text-[#E4A57B]"
                              }`}
                            >
                              {idx === 3 ? "Drenar" : `→ ${targetWater} ml`}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Working Timer Controls */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleStartOrPause}
                    className={`inline-flex flex-1 items-center justify-center gap-2 border px-5 py-3.5 font-mono text-xs uppercase tracking-[0.2em] transition-colors ${
                      isTimerActive
                        ? "border-[#E4A57B] bg-[#9E5329] text-[#F4EDE1] hover:bg-[#8A4722]"
                        : "border-[#F4EDE1] bg-[#F4EDE1] text-[#231914] hover:border-[#9E5329] hover:bg-[#9E5329] hover:text-[#F4EDE1]"
                    }`}
                  >
                    {isTimerActive ? (
                      <>
                        <Pause className="h-4 w-4" />
                        Pausar
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        {isFinished ? "Iniciar de nuevo" : "Iniciar"}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetTimer}
                    className="inline-flex items-center justify-center gap-2 border border-[#F4EDE1]/40 px-5 py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-[#F4EDE1] transition-colors hover:border-[#F4EDE1] hover:bg-[#F4EDE1]/10 sm:min-w-[160px]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reiniciar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Coffee Bag Selector & Reservation List */}
        <section id="tienda" className="scroll-mt-20 border-b border-[#231914]/20 py-14 sm:py-20">
          <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col gap-4 border-b border-[#231914] pb-6 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#9E5329]">
                  Sección III · Despacho de Tostaduría
                </p>
                <h2 className="mt-2 font-playfair text-3xl font-semibold leading-tight text-[#231914] sm:text-4xl">
                  Selector de Bolsa y Molido al Momento
                </h2>
              </div>
              <p className="max-w-[44ch] text-sm leading-relaxed text-[#231914]/75">
                Armamos tu reserva con tueste semanal en Av. Pedro de Osma. Elige origen,
                peso y molienda según tu cafetera en casa.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Selector Controls */}
              <div className="min-w-0 space-y-6 lg:col-span-7">
                {/* 1. Origin */}
                <div>
                  <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#231914]/70">
                    1. Elige el Origen
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {ORIGINS.map((origin) => {
                      const active = origin.id === bagOriginId;
                      return (
                        <button
                          key={origin.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setBagOriginId(origin.id)}
                          className={`min-w-0 border p-3.5 text-left transition-colors ${
                            active
                              ? "border-[#231914] bg-[#231914] text-[#F4EDE1]"
                              : "border-[#231914]/25 bg-[#F4EDE1] text-[#231914] hover:border-[#231914]/60"
                          }`}
                        >
                          <span
                            className={`block font-mono text-[10px] uppercase tracking-[0.14em] ${
                              active ? "text-[#E4A57B]" : "text-[#9E5329]"
                            }`}
                          >
                            {origin.process} · {origin.scaScore}
                          </span>
                          <span className="mt-1 block font-playfair text-base font-semibold leading-snug">
                            {origin.regionShort}
                          </span>
                          <span
                            className={`mt-1 block font-mono text-[11px] tabular-nums ${
                              active ? "text-[#F4EDE1]/75" : "text-[#231914]/65"
                            }`}
                          >
                            desde S/ {origin.prices["250g"]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Weight */}
                <div>
                  <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#231914]/70">
                    2. Peso de la Bolsa
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {WEIGHT_OPTIONS.map((w) => {
                      const active = w === bagWeight;
                      return (
                        <button
                          key={w}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setBagWeight(w)}
                          className={`border px-3 py-3 text-center transition-colors ${
                            active
                              ? "border-[#9E5329] bg-[#9E5329] text-[#F4EDE1]"
                              : "border-[#231914]/25 bg-[#F4EDE1] text-[#231914] hover:border-[#231914]/60"
                          }`}
                        >
                          <span className="block font-playfair text-lg font-semibold leading-none tabular-nums">
                            {w}
                          </span>
                          <span
                            className={`mt-1.5 block font-mono text-[11px] tabular-nums ${
                              active ? "text-[#F4EDE1]/90" : "text-[#231914]/65"
                            }`}
                          >
                            S/ {bagOrigin.prices[w]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Grind */}
                <div>
                  <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#231914]/70">
                    3. Molienda al Momento
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {GRIND_OPTIONS.map((grind) => {
                      const active = grind === bagGrind;
                      return (
                        <button
                          key={grind}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setBagGrind(grind)}
                          className={`border px-3.5 py-3 text-left font-mono text-xs uppercase tracking-[0.14em] transition-colors ${
                            active
                              ? "border-[#231914] bg-[#231914] text-[#F4EDE1]"
                              : "border-[#231914]/25 bg-[#F4EDE1] text-[#231914] hover:border-[#231914]/60"
                          }`}
                        >
                          {grind}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quantity & Add Action */}
                <div className="flex flex-col gap-3 border-t border-[#231914]/20 pt-5 sm:flex-row sm:items-center">
                  <div className="flex items-center justify-between border border-[#231914]/30 bg-[#EFE6D8] sm:justify-start">
                    <button
                      type="button"
                      aria-label="Restar una bolsa"
                      onClick={() => setBagQty((q) => Math.max(1, q - 1))}
                      disabled={bagQty <= 1}
                      className="flex h-12 w-12 items-center justify-center text-[#231914] transition-colors hover:bg-[#231914] hover:text-[#F4EDE1] disabled:opacity-35"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[3.2rem] text-center font-mono text-sm font-semibold tabular-nums">
                      {bagQty}
                    </span>
                    <button
                      type="button"
                      aria-label="Sumar una bolsa"
                      onClick={() => setBagQty((q) => Math.min(10, q + 1))}
                      disabled={bagQty >= 10}
                      className="flex h-12 w-12 items-center justify-center text-[#231914] transition-colors hover:bg-[#231914] hover:text-[#F4EDE1] disabled:opacity-35"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddReservation}
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 border border-[#231914] bg-[#231914] px-5 font-mono text-xs uppercase tracking-[0.18em] text-[#F4EDE1] transition-colors hover:border-[#9E5329] hover:bg-[#9E5329]"
                  >
                    {justAddedKey === `${bagOrigin.id}__${bagWeight}__${bagGrind}` ? (
                      <>
                        <Check className="h-4 w-4" />
                        Agregado a la reserva
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" />
                        Reservar bolsa · S/ {bagLineSubtotal}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right Column: Vintage Label Card + Reservation Ledger */}
              <div className="min-w-0 space-y-5 lg:col-span-5">
                {/* Vintage Coffee Sack Label Preview */}
                <div className="border-2 border-[#231914] bg-[#EFE6D8] p-5">
                  <div className="border border-[#231914]/35 p-4">
                    <div className="flex items-start justify-between gap-2 border-b border-[#231914]/25 pb-3">
                      <div>
                        <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#9E5329]">
                          Tostaduría Bisetti · Lima
                        </p>
                        <h3 className="mt-1 font-playfair text-2xl font-semibold leading-tight text-[#231914]">
                          {bagOrigin.name}
                        </h3>
                      </div>
                      <span className="shrink-0 border border-[#231914] px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#231914] tabular-nums">
                        {bagWeight}
                      </span>
                    </div>

                    <dl className="mt-3 grid grid-cols-2 gap-y-2.5 border-b border-[#231914]/20 pb-3 font-mono text-[11px]">
                      <div>
                        <dt className="text-[9px] uppercase tracking-[0.16em] text-[#231914]/55">
                          Lote
                        </dt>
                        <dd className="text-[#231914]">{bagOrigin.lotCode}</dd>
                      </div>
                      <div className="text-right">
                        <dt className="text-[9px] uppercase tracking-[0.16em] text-[#231914]/55">
                          Puntaje SCA
                        </dt>
                        <dd className="text-[#9E5329] tabular-nums">{bagOrigin.scaScore} pts</dd>
                      </div>
                      <div>
                        <dt className="text-[9px] uppercase tracking-[0.16em] text-[#231914]/55">
                          Molienda
                        </dt>
                        <dd className="text-[#231914]">{bagGrind}</dd>
                      </div>
                      <div className="text-right">
                        <dt className="text-[9px] uppercase tracking-[0.16em] text-[#231914]/55">
                          Proceso
                        </dt>
                        <dd className="text-[#4D5E4C]">{bagOrigin.process}</dd>
                      </div>
                    </dl>

                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#231914]/65">
                        Precio ({bagQty} {bagQty === 1 ? "bolsa" : "bolsas"})
                      </span>
                      <span className="font-playfair text-3xl font-semibold text-[#231914] tabular-nums">
                        S/ {bagLineSubtotal}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Live Reservation List */}
                <div className="border border-[#231914]/25 bg-[#F4EDE1] p-5">
                  <div className="flex items-center justify-between gap-2 border-b border-[#231914]/20 pb-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#231914]">
                      Lista de Reserva ({reservationTotals.count})
                    </span>
                    {reservations.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearReservations}
                        className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#231914]/60 underline underline-offset-4 hover:text-[#9E5329]"
                      >
                        Vaciar
                      </button>
                    )}
                  </div>

                  {reservations.length === 0 ? (
                    <p className="py-6 text-center text-sm text-[#231914]/60">
                      Aún no agregaste bolsas. Configura tu café y presiona{" "}
                      <span className="font-medium text-[#231914]">Reservar bolsa</span>.
                    </p>
                  ) : (
                    <>
                      <ul className="divide-y divide-[#231914]/15">
                        {reservations.map((item) => (
                          <li
                            key={item.key}
                            className="flex items-start justify-between gap-3 py-3"
                          >
                            <div className="min-w-0">
                              <p className="font-playfair text-base font-semibold leading-tight text-[#231914]">
                                {item.originName}
                              </p>
                              <p className="mt-0.5 font-mono text-[11px] text-[#231914]/70 tabular-nums">
                                {item.quantity} × {item.weight} · {item.grind}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2.5">
                              <span className="font-mono text-sm font-medium text-[#231914] tabular-nums">
                                S/ {item.unitPrice * item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Quitar ${item.originName} ${item.weight}`}
                                onClick={() => handleRemoveReservation(item.key)}
                                className="flex h-7 w-7 items-center justify-center border border-[#231914]/20 text-[#231914]/60 transition-colors hover:border-[#9E5329] hover:text-[#9E5329]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-2 border-t border-[#231914]/25 pt-3">
                        <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#231914]/70">
                          <span>Peso total ({formatTotalWeight(reservationTotals.grams)})</span>
                          <span className="font-playfair text-xl font-semibold normal-case tracking-normal text-[#9E5329] tabular-nums">
                            S/ {reservationTotals.price}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={handleConfirmReservation}
                          className="mt-4 w-full border border-[#4D5E4C] bg-[#4D5E4C] px-4 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#F4EDE1] transition-colors hover:bg-[#3F4E3E]"
                        >
                          Confirmar reserva para recojo
                        </button>
                      </div>
                    </>
                  )}

                  {confirmedOrderCode && (
                    <div
                      role="status"
                      className="mt-4 border border-[#4D5E4C] bg-[#4D5E4C]/10 p-3.5"
                    >
                      <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#4D5E4C]">
                        <Check className="h-4 w-4 shrink-0" />
                        Reserva registrada · {confirmedOrderCode}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#231914]/80">
                        Tu pedido ({formatTotalWeight(reservationTotals.grams)}) queda
                        apartado como demostración local para recojo en Av. Pedro de Osma
                        116, Barranco.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 6. Heritage Barranco Footer */}
      <footer id="barranco" className="scroll-mt-20 bg-[#231914] pb-24 pt-14 text-[#F4EDE1]">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-10">
          {/* Heritage Strip */}
          <div className="grid grid-cols-1 gap-8 border-b border-[#F4EDE1]/20 pb-10 md:grid-cols-12">
            <div className="min-w-0 md:col-span-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E4A57B]">
                Tostaduría Bisetti · Est. 1958
              </p>
              <h2 className="mt-2 font-playfair text-3xl font-semibold leading-tight text-[#F4EDE1]">
                Una casa de café con memoria barranquina.
              </h2>
              <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-[#F4EDE1]/70">
                Tueste de origen único en lotes reducidos, calibración diaria en barra y
                acompañamiento directo a productores peruanos de altura.
              </p>
            </div>

            <div className="min-w-0 md:col-span-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4EDE1]/55">
                Dirección
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#F4EDE1]/90">
                Av. Pedro de Osma 116
                <br />
                Barranco, Lima — Perú
              </p>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#E4A57B]">
                Frente al Parque Municipal
              </p>
            </div>

            <div className="min-w-0 md:col-span-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4EDE1]/55">
                Horarios de Atención
              </p>
              <dl className="mt-2.5 space-y-1.5 text-sm text-[#F4EDE1]/85">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#F4EDE1]/10 pb-1.5">
                  <dt className="font-mono text-xs text-[#F4EDE1]/65">Lun – Vie</dt>
                  <dd className="tabular-nums">8:00 a 20:00</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-[#F4EDE1]/10 pb-1.5">
                  <dt className="font-mono text-xs text-[#F4EDE1]/65">Sábados</dt>
                  <dd className="tabular-nums">8:30 a 20:30</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="font-mono text-xs text-[#F4EDE1]/65">Domingos</dt>
                  <dd className="tabular-nums">9:00 a 18:00</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Bottom Rule & Discreet Case Study Disclaimer */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F4EDE1]/60">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="transition-colors hover:text-[#F4EDE1]"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F4EDE1]/55">
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default BisettiCoffeeSite;
