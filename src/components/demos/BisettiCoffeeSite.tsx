"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowUpRight,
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

const NAV_LINKS = [
  { href: "#origenes", label: "Orígenes" },
  { href: "#laboratorio", label: "Laboratorio" },
  { href: "#grano", label: "Grano" },
] as const;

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

function buildRoastCurvePath(points: readonly RoastPoint[]): string {
  const xMin = 44;
  const xSpan = 404;
  const yBottom = 178;
  const ySpan = 150;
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
  const xMax = 448;
  const xSpan = 404;
  const yTop = 28;
  const yBottom = 178;
  const ySpan = 150;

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
  const tpX = toX(tpPt.minute);
  const tpY = toY(tpPt.temp);

  // Drop label placement: strictly right of the dashed 1ER CRACK vertical line and below the curve
  const dropLabelW = 88;
  const dropLabelH = 19;
  const dropLabelX = Math.min(xMax - dropLabelW - 2, firstCrackX + 10);
  const dropLabelY = Math.max(firstCrackY + 14, dropY + 24);
  const dropConnectorX = Math.min(
    dropLabelX + dropLabelW - 8,
    Math.max(dropLabelX + 8, dropX)
  );

  // TP label placement: elevated in open upper-left cavity above the trough
  const tpLabelW = 58;
  const tpLabelH = 16;
  const tpLabelX = tpX - 4;
  const tpLabelY = tpY - 54;

  const gradId = `bisetti-copper-grad-${origin.id}`;

  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-white/10 bg-[#1C1410] p-5 sm:p-6">
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D9783B]">
            Telemetría de Tambor · Curva de Tueste
          </p>
          <p
            className="mt-1 text-lg font-semibold tracking-tight text-[#F3E6D3]"
            style={{ fontFamily: "var(--font-space), sans-serif" }}
          >
            Perfil {origin.roastLevel}{" "}
            <span className="font-mono text-xs font-normal text-[#B8A99A]">
              · {origin.lotCode}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9783B]/30 bg-[#D9783B]/10 px-2.5 py-1 text-[#F3E6D3]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D9783B]" />
            BT {origin.dropTemp}°C
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6EA078]/35 bg-[#6EA078]/10 px-2.5 py-1 text-[#F3E6D3]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6EA078]" />
            Des. {origin.developmentPct}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#16100C] p-3 sm:p-4">
        <svg
          viewBox="0 0 468 214"
          className="block h-auto w-full max-w-full"
          role="img"
          aria-label={`Curva de tueste para ${origin.name}, descarga a ${origin.dropTemp} grados en ${origin.dropMin} minutos`}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D9783B" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#D9783B" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal temperature grid lines */}
          {yTicks.map((temp) => {
            const y = toY(temp);
            return (
              <g key={temp}>
                <line
                  x1={xMin}
                  y1={y}
                  x2={xMax}
                  y2={y}
                  stroke="#F3E6D3"
                  strokeOpacity={temp === 100 ? 0.24 : 0.08}
                  strokeWidth="1"
                />
                <text
                  x={xMin - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fill="#B8A99A"
                  fillOpacity={0.82}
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
                  stroke="#F3E6D3"
                  strokeOpacity={min === 0 ? 0.22 : 0.06}
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={yBottom + 18}
                  textAnchor="middle"
                  fill="#B8A99A"
                  fillOpacity={0.82}
                  fontSize="9"
                  fontFamily="var(--font-mono), monospace"
                >
                  {min}:00
                </text>
              </g>
            );
          })}

          {/* Copper gradient fill under bean temp curve */}
          <path d={areaPath} fill={`url(#${gradId})`} />

          {/* Development phase green band */}
          <rect
            x={firstCrackX}
            y={yTop}
            width={Math.max(0, dropX - firstCrackX)}
            height={yBottom - yTop}
            fill="#6EA078"
            fillOpacity={0.14}
          />

          {/* First Crack dashed vertical line */}
          <line
            x1={firstCrackX}
            y1={yTop}
            x2={firstCrackX}
            y2={yBottom}
            stroke="#6EA078"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />
          <text
            x={firstCrackX}
            y={yTop - 10}
            textAnchor="middle"
            fill="#6EA078"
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
            stroke="#D9783B"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Turning Point marker + elevated pill */}
          <line
            x1={tpX}
            y1={tpY - 5}
            x2={tpX}
            y2={tpLabelY + tpLabelH}
            stroke="#B8A99A"
            strokeOpacity={0.45}
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
          <circle
            cx={tpX}
            cy={tpY}
            r="3.8"
            fill="#16100C"
            stroke="#F3E6D3"
            strokeWidth="1.8"
          />
          <rect
            x={tpLabelX}
            y={tpLabelY}
            width={tpLabelW}
            height={tpLabelH}
            rx="5"
            fill="#1C1410"
            stroke="#F3E6D3"
            strokeOpacity="0.18"
            strokeWidth="0.8"
          />
          <text
            x={tpLabelX + tpLabelW / 2}
            y={tpLabelY + 11}
            textAnchor="middle"
            fill="#F3E6D3"
            fontSize="8.5"
            fontFamily="var(--font-mono), monospace"
          >
            TP {tpPt.temp}°C
          </text>

          {/* First Crack dot */}
          <circle
            cx={firstCrackX}
            cy={firstCrackY}
            r="4.5"
            fill="#6EA078"
            stroke="#16100C"
            strokeWidth="2"
          />

          {/* Drop dot + guaranteed non-overlapping label pill to the right of 1ER CRACK */}
          <line
            x1={dropX}
            y1={dropY + 6}
            x2={dropConnectorX}
            y2={dropLabelY}
            stroke="#D9783B"
            strokeOpacity={0.55}
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
          <circle
            cx={dropX}
            cy={dropY}
            r="7.5"
            fill="#D9783B"
            fillOpacity="0.22"
          />
          <circle
            cx={dropX}
            cy={dropY}
            r="4.5"
            fill="#D9783B"
            stroke="#F3E6D3"
            strokeWidth="1.5"
          />
          <rect
            x={dropLabelX}
            y={dropLabelY}
            width={dropLabelW}
            height={dropLabelH}
            rx="6"
            fill="#1C1410"
            stroke="#D9783B"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <text
            x={dropLabelX + dropLabelW / 2}
            y={dropLabelY + 12.5}
            textAnchor="middle"
            fill="#F3E6D3"
            fontSize="8.5"
            fontWeight="600"
            fontFamily="var(--font-mono), monospace"
          >
            {origin.dropTemp}°C · {origin.dropMin.toFixed(1)}m
          </text>
        </svg>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#B8A99A]">
          <span>Secado 0:00–4:30</span>
          <span>Reacción de Maillard</span>
          <span className="text-[#6EA078]">
            Desarrollo {origin.developmentPct}
          </span>
        </div>
      </div>
      </div>

      {/* Dashboard Telemetry Footer Tiles + Phase Summary */}
      <div className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#16100C] p-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B8A99A]">
              1er Crack
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#6EA078] tabular-nums">
              {origin.firstCrackMin.toFixed(1)} min
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#16100C] p-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B8A99A]">
              Descarga
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#D9783B] tabular-nums">
              {origin.dropTemp}°C
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#16100C] p-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B8A99A]">
              Tiempo Total
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#F3E6D3] tabular-nums">
              {origin.dropMin.toFixed(1)} min
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#16100C] p-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B8A99A]">
              Tueste
            </p>
            <p className="mt-1 truncate text-xs font-semibold text-[#F3E6D3]">
              {origin.roastLevel}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/8 bg-[#16100C] p-3.5">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B8A99A]">
              Fase I · Secado
            </p>
            <p className="mt-1 text-xs font-medium text-[#F3E6D3]">
              Evaporación homogénea hasta ~150°C para proteger aromas florales.
            </p>
          </div>
          <div className="rounded-2xl border border-white/8 bg-[#16100C] p-3.5">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#D9783B]">
              Fase II · Maillard
            </p>
            <p className="mt-1 text-xs font-medium text-[#F3E6D3]">
              Caramelización controlada rumbo al primer crack a{" "}
              <span className="font-mono tabular-nums">
                {origin.firstCrackTemp}°C
              </span>
              .
            </p>
          </div>
          <div className="rounded-2xl border border-[#6EA078]/25 bg-[#6EA078]/[0.06] p-3.5">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6EA078]">
              Fase III · Desarrollo
            </p>
            <p className="mt-1 text-xs font-medium text-[#F3E6D3]">
              <span className="font-mono tabular-nums">
                {origin.developmentPct}
              </span>{" "}
              del tiempo total para balancear dulzor y claridad en taza.
            </p>
          </div>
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
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#F3E6D3]">
            {label}
          </span>
          <span className="text-xs text-[#B8A99A]">{descriptor}</span>
        </div>
        <span className="font-mono text-xs font-semibold text-[#F3E6D3] tabular-nums">
          {value.toFixed(1)}/10
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="h-full rounded-full"
          style={{ backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}

export function BisettiCoffeeSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Origin Explorer state
  const [selectedOriginId, setSelectedOriginId] =
    useState<OriginId>("villa-rica");

  // Brew Calculator & Timer state
  const [selectedMethodId, setSelectedMethodId] = useState<BrewMethodId>("v60");
  const [doseGrams, setDoseGrams] = useState<number>(18);
  const [secondsLeft, setSecondsLeft] = useState<number>(
    BREW_METHODS[0].durationSec
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Coffee Bag Selector state
  const [bagOriginId, setBagOriginId] = useState<OriginId>("villa-rica");
  const [bagWeight, setBagWeight] = useState<BagWeight>("250g");
  const [bagGrind, setBagGrind] = useState<GrindType>("En grano");
  const [bagQty, setBagQty] = useState<number>(1);
  const [reservations, setReservations] = useState<ReserveItem[]>([]);
  const [confirmedOrderCode, setConfirmedOrderCode] = useState<string | null>(
    null
  );
  const [orderSequence, setOrderSequence] = useState<number>(1);
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);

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
      ? Math.min(
          100,
          Math.max(0, (elapsedSec / selectedMethod.durationSec) * 100)
        )
      : 0;
  const approxCups = Math.max(1, Math.round(totalWaterMl / 180));

  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset =
    ringCircumference - (progressPct / 100) * ringCircumference;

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

  const handleSendOriginToBag = (origin: CoffeeOrigin) => {
    setBagOriginId(origin.id);
    setConfirmedOrderCode(null);
    const el = document.getElementById("grano");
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
    <MotionConfig reducedMotion="user">
      <div
        className="relative min-h-screen w-full overflow-x-clip bg-[#120D0A] text-[#F3E6D3] selection:bg-[#D9783B] selection:text-[#120D0A]"
        style={{ fontFamily: "var(--font-space), sans-serif" }}
      >
        {/* Subtle ambient espresso copper lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div className="absolute -left-32 -top-24 h-[460px] w-[460px] rounded-full bg-[#D9783B]/[0.10] blur-[120px]" />
          <div className="absolute -right-28 top-[34%] h-[420px] w-[420px] rounded-full bg-[#6EA078]/[0.07] blur-[130px]" />
        </div>

        {/* 1. Floating Centered Pill Navbar */}
        <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6 pointer-events-none">
          <div className="pointer-events-auto mx-auto max-w-4xl rounded-full border border-white/12 bg-[#1C1410]/85 px-3 py-2 shadow-[0_18px_48px_-16px_rgba(0,0,0,0.75)] backdrop-blur-md sm:px-4">
            <div className="flex items-center justify-between gap-3">
              {/* Brand Mark */}
              <a
                href="#inicio"
                className="flex min-w-0 items-center gap-2.5 rounded-full pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9783B]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D9783B] text-[#120D0A] shadow-[0_0_20px_-4px_rgba(217,120,59,0.65)]">
                  <Coffee className="h-4 w-4" strokeWidth={2.2} />
                </span>
                <span className="min-w-0 leading-none">
                  <span className="block truncate text-sm font-bold tracking-tight text-[#F3E6D3]">
                    Bisetti
                  </span>
                  <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.2em] text-[#B8A99A]">
                    Barranco · 1958
                  </span>
                </span>
              </a>

              {/* Desktop Pill Links */}
              <nav
                aria-label="Navegación principal"
                className="hidden items-center gap-1 md:flex"
              >
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="rounded-full px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#B8A99A] transition-colors hover:bg-white/[0.06] hover:text-[#F3E6D3]"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              {/* Desktop Copper Pill CTA */}
              <a
                href="#grano"
                className="hidden items-center gap-2 rounded-full bg-[#D9783B] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#120D0A] shadow-[0_0_24px_-6px_rgba(217,120,59,0.6)] transition-colors hover:bg-[#E58A50] md:inline-flex"
              >
                <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>Reservar</span>
                {reservationTotals.count > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#120D0A] px-1 font-mono text-[10px] font-bold text-[#F3E6D3] tabular-nums">
                    {reservationTotals.count}
                  </span>
                )}
              </a>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((open) => !open)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#F3E6D3] transition-colors hover:border-[#D9783B]/60 hover:text-[#D9783B] md:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                key="mobile-drawer"
                aria-label="Menú móvil"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="pointer-events-auto mx-auto mt-2 max-w-4xl overflow-hidden rounded-3xl border border-white/12 bg-[#1C1410]/95 p-3 shadow-2xl backdrop-blur-md md:hidden"
              >
                <div className="flex flex-col gap-1">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between rounded-2xl px-4 py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#F3E6D3] transition-colors hover:bg-white/[0.06]"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#B8A99A]" />
                    </a>
                  ))}
                  <a
                    href="#barranco"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-2xl px-4 py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#B8A99A] transition-colors hover:bg-white/[0.06] hover:text-[#F3E6D3]"
                  >
                    <span>Casa Barranco</span>
                    <MapPin className="h-3.5 w-3.5 text-[#D9783B]" />
                  </a>
                  <a
                    href="#grano"
                    onClick={() => setMobileMenuOpen(false)}
                    className="mt-2 flex items-center justify-center gap-2 rounded-full bg-[#D9783B] px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#120D0A]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Reservar grano
                    {reservationTotals.count > 0
                      ? ` (${reservationTotals.count})`
                      : ""}
                  </a>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main id="inicio" className="relative z-10">
          {/* 2. Asymmetric Bento Grid Hero */}
          <section className="mx-auto max-w-6xl px-4 pb-12 pt-5 sm:px-6 sm:pb-16 sm:pt-7">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              {/* Large Spanning Photo Bento Tile */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: EASE_OUT }}
                className="group relative flex min-h-[400px] min-w-0 flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#1C1410] sm:min-h-[460px] md:col-span-7 lg:min-h-[520px]"
              >
                <img
                  src="/images/projects/tostaduria-bisetti.webp"
                  alt="Barista realizando un filtrado lento en V60 con tetera de bronce frente al tambor tostador de Tostaduría Bisetti"
                  className="absolute inset-0 h-full w-full object-cover object-[52%_center] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                {/* Deep gradient scrim for crisp ink contrast */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120D0A] via-[#120D0A]/55 to-[#120D0A]/25" />

                {/* Top pill tags inside photo */}
                <div className="relative flex flex-wrap items-center justify-between gap-2 p-4 sm:p-6">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#120D0A]/65 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F3E6D3] backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D9783B]" />
                    Café de Especialidad · Perú
                  </span>
                  <span className="rounded-full border border-white/15 bg-[#120D0A]/65 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F3E6D3] backdrop-blur-md tabular-nums">
                    V60 · 93°C
                  </span>
                </div>

                {/* Bottom bold overlay headline */}
                <div className="relative p-5 sm:p-7 lg:p-8">
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D9783B]">
                    Tueste en tambor · Lotes pequeños
                  </p>
                  <h1 className="mt-2 text-[2.15rem] font-bold leading-[1.03] tracking-[-0.03em] text-[#F3E6D3] sm:text-5xl lg:text-[3.35rem]">
                    Tostaduría Bisetti
                    <span
                      className="mt-1 block font-normal italic text-[#D9783B]"
                      style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                    >
                      · Desde 1958
                    </span>
                  </h1>
                  <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-[#F3E6D3]/85 sm:text-[0.96rem]">
                    Panel vivo de cosecha, curvas de tueste y barra de extracción
                    en Barranco. Elige tu valle peruano y prepara tu taza al
                    segundo exacto.
                  </p>

                  <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <a
                      href="#laboratorio"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D9783B] px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#120D0A] shadow-[0_10px_30px_-8px_rgba(217,120,59,0.65)] transition-colors hover:bg-[#E58A50]"
                    >
                      <Clock className="h-3.5 w-3.5" strokeWidth={2.2} />
                      Abrir Timer V60
                    </a>
                    <a
                      href="#origenes"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-[#1C1410]/75 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3E6D3] backdrop-blur-md transition-colors hover:border-[#D9783B]/60 hover:bg-[#1C1410]"
                    >
                      Explorar orígenes
                    </a>
                  </div>
                </div>
              </motion.div>

              {/* Stacked KPI & Action Bento Tiles */}
              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-5 md:flex md:flex-col">
                {/* Glowing Copper SCA 87.2 Stat Tile */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
                  className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-3xl border border-[#D9783B]/35 bg-[#1C1410] p-5 shadow-[0_0_52px_-20px_rgba(217,120,59,0.55)] sm:col-span-2 sm:p-6 md:col-span-1"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#D9783B]/25 blur-3xl"
                  />
                  <div className="relative flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D9783B]">
                      Reserva de Cosecha
                    </span>
                    <span className="rounded-full border border-[#D9783B]/40 bg-[#D9783B]/15 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#F3E6D3]">
                      Top Lote
                    </span>
                  </div>

                  <div className="relative mt-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-5xl font-bold leading-none tracking-tight text-[#F3E6D3] tabular-nums sm:text-[3.6rem]">
                        SCA{" "}
                        <span className="text-[#D9783B] drop-shadow-[0_0_18px_rgba(217,120,59,0.45)]">
                          87.2
                        </span>
                      </p>
                      <p className="mt-2 font-mono text-[11px] text-[#B8A99A]">
                        Villa Rica · Natural · LOT-VLR-02
                      </p>
                    </div>
                  </div>

                  {/* Quick Interactive Mini Origin Ranking */}
                  <div className="relative mt-5 space-y-2 border-t border-white/10 pt-4">
                    {ORIGINS.map((origin) => {
                      const score = Number(origin.scaScore);
                      const widthPct = Math.min(100, ((score - 82) / 6) * 100);
                      const isCurrent = origin.id === selectedOriginId;
                      return (
                        <button
                          key={origin.id}
                          type="button"
                          onClick={() => handleJumpToOrigin(origin.id)}
                          className="group/bar flex w-full items-center gap-3 text-left transition-opacity hover:opacity-100"
                        >
                          <span
                            className={`w-20 shrink-0 truncate font-mono text-[10px] uppercase tracking-[0.1em] ${
                              isCurrent ? "text-[#F3E6D3]" : "text-[#B8A99A]"
                            }`}
                          >
                            {origin.regionShort}
                          </span>
                          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                            <span
                              className={`block h-full rounded-full transition-colors ${
                                origin.id === "villa-rica"
                                  ? "bg-[#D9783B]"
                                  : isCurrent
                                    ? "bg-[#6EA078]"
                                    : "bg-[#B8A99A]/60 group-hover/bar:bg-[#D9783B]/80"
                              }`}
                              style={{ width: `${widthPct}%` }}
                            />
                          </span>
                          <span className="w-8 shrink-0 text-right font-mono text-[10px] font-semibold text-[#F3E6D3] tabular-nums">
                            {origin.scaScore}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>

                {/* Location Tile: Barranco */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT }}
                  whileHover={{ y: -2 }}
                  className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#1C1410] p-5 transition-colors hover:border-white/20"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#D9783B]/30 bg-[#D9783B]/12 text-[#D9783B]">
                      <MapPin className="h-4.5 w-4.5" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6EA078]/35 bg-[#6EA078]/12 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#6EA078]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#6EA078]" />
                      Lun–Vie 8–20h
                    </span>
                  </div>
                  <div className="mt-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8A99A]">
                      Casona & Barra
                    </p>
                    <p className="mt-1 text-lg font-bold tracking-tight text-[#F3E6D3]">
                      Barranco · Av. Pedro de Osma 116
                    </p>
                  </div>
                </motion.div>

                {/* Direct Interactive Jump Tile to #laboratorio (V60 Timer) */}
                <motion.a
                  href="#laboratorio"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.2, ease: EASE_OUT }}
                  whileHover={{ y: -2 }}
                  className="group/jump flex flex-col justify-between rounded-3xl border border-[#6EA078]/30 bg-gradient-to-br from-[#6EA078]/18 via-[#1C1410] to-[#1C1410] p-5 transition-colors hover:border-[#6EA078]/60"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6EA078]">
                      Laboratorio en vivo
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#6EA078]/35 bg-[#120D0A]/60 text-[#F3E6D3] transition-colors group-hover/jump:bg-[#D9783B] group-hover/jump:border-[#D9783B] group-hover/jump:text-[#120D0A]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="mt-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-lg font-bold tracking-tight text-[#F3E6D3]">
                        Timer {selectedMethod.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#B8A99A] tabular-nums">
                        Ratio 1:{selectedMethod.ratio} · {doseGrams}g →{" "}
                        {totalWaterMl} ml
                      </p>
                    </div>
                    <span className="font-mono text-2xl font-semibold text-[#F3E6D3] tabular-nums">
                      {formatClock(secondsLeft)}
                    </span>
                  </div>
                </motion.a>
              </div>
            </div>

            {/* Secondary KPI Strip (4 Equal Bento Micro-Tiles) */}
            <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-[#1C1410] p-4 sm:px-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8A99A]">
                  Fundación
                </p>
                <p className="mt-1 text-2xl font-bold text-[#F3E6D3] tabular-nums">
                  1958
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#1C1410] p-4 sm:px-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8A99A]">
                  Micro-orígenes
                </p>
                <p className="mt-1 text-2xl font-bold text-[#F3E6D3] tabular-nums">
                  03 valles
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#1C1410] p-4 sm:px-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8A99A]">
                  Altitud
                </p>
                <p className="mt-1 text-2xl font-bold text-[#D9783B] tabular-nums">
                  1,600–1,750m
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#1C1410] p-4 sm:px-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8A99A]">
                  Tueste en casa
                </p>
                <p className="mt-1 text-2xl font-bold text-[#6EA078]">
                  Semanal
                </p>
              </div>
            </div>
          </section>

          {/* 3. Interactive Peruvian Origin Explorer (Modular Dark Bento Tiles) */}
          <section
            id="origenes"
            className="scroll-mt-24 mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
          >
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
            >
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D9783B]/30 bg-[#D9783B]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#D9783B]">
                  01 · Archivo de Cosecha
                </span>
                <h2 className="mt-3 text-3xl font-bold leading-tight tracking-[-0.02em] text-[#F3E6D3] sm:text-4xl">
                  Orígenes{" "}
                  <span
                    className="font-normal italic text-[#D9783B]"
                    style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                  >
                    Peruanos
                  </span>
                </h2>
              </div>
              <p className="max-w-[44ch] text-sm leading-relaxed text-[#B8A99A]">
                Selecciona una región cafetalera para inspeccionar su perfil
                sensorial, altitud, varietal y curva de temperatura en tambor.
              </p>
            </motion.div>

            {/* 3-Card Bento Tab Selector */}
            <div
              role="tablist"
              aria-label="Orígenes de café peruano"
              className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3"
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
                    className={`min-w-0 rounded-2xl border p-4 text-left transition-all sm:p-5 ${
                      active
                        ? "border-[#D9783B]/65 bg-gradient-to-br from-[#D9783B]/18 via-[#1C1410] to-[#1C1410] shadow-[0_0_32px_-14px_rgba(217,120,59,0.5)]"
                        : "border-white/10 bg-[#1C1410] hover:border-white/25 hover:bg-[#221914]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B8A99A]">
                        0{index + 1} · {origin.process}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                          active
                            ? "bg-[#D9783B] text-[#120D0A]"
                            : "border border-white/12 bg-white/[0.04] text-[#D9783B]"
                        }`}
                      >
                        {origin.scaScore} SCA
                      </span>
                    </div>
                    <p className="mt-2.5 text-lg font-bold leading-snug text-[#F3E6D3]">
                      {origin.name}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#B8A99A] tabular-nums">
                      {origin.altitude} · {origin.varietal}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Origin Bento Dossier */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedOrigin.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
                className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12"
              >
                {/* Left Bento Info Stack */}
                <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
                  <div className="rounded-3xl border border-white/10 bg-[#1C1410] p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6EA078]">
                          {selectedOrigin.lotCode} · {selectedOrigin.harvest}
                        </p>
                        <h3 className="mt-1.5 text-2xl font-bold tracking-tight text-[#F3E6D3]">
                          {selectedOrigin.name}
                        </h3>
                      </div>
                      <div className="flex shrink-0 flex-col items-center rounded-2xl border border-[#D9783B]/40 bg-[#D9783B]/12 px-3.5 py-2 text-center">
                        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#D9783B]">
                          SCA
                        </span>
                        <span className="text-2xl font-bold leading-none text-[#F3E6D3] tabular-nums">
                          {selectedOrigin.scaScore}
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#B8A99A]">
                      {selectedOrigin.description}
                    </p>

                    {/* 2x2 Micro Telemetry Sub-Tiles */}
                    <dl className="mt-5 grid grid-cols-2 gap-2.5">
                      <div className="rounded-2xl border border-white/8 bg-[#16100C] p-3">
                        <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B8A99A]">
                          Altitud
                        </dt>
                        <dd className="mt-1 font-mono text-xs font-semibold text-[#F3E6D3] tabular-nums">
                          {selectedOrigin.altitude}
                        </dd>
                      </div>
                      <div className="rounded-2xl border border-white/8 bg-[#16100C] p-3">
                        <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B8A99A]">
                          Beneficio
                        </dt>
                        <dd className="mt-1 font-mono text-xs font-semibold text-[#D9783B]">
                          {selectedOrigin.process}
                        </dd>
                      </div>
                      <div className="col-span-2 rounded-2xl border border-white/8 bg-[#16100C] p-3">
                        <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B8A99A]">
                          Varietal
                        </dt>
                        <dd className="mt-1 font-mono text-xs font-semibold text-[#F3E6D3]">
                          {selectedOrigin.varietal}
                        </dd>
                      </div>
                    </dl>

                    {/* Tasting Notes Chips */}
                    <div className="mt-5">
                      <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8A99A]">
                        Notas de Cata en Taza
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedOrigin.tastingNotes.map((note) => (
                          <span
                            key={note}
                            className="rounded-full border border-[#D9783B]/25 bg-[#D9783B]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F3E6D3]"
                          >
                            {note}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Sensory Balance Tile */}
                  <div className="rounded-3xl border border-white/10 bg-[#1C1410] p-5 sm:p-6">
                    <div className="space-y-4">
                      <SensoryMeter
                        label="Acidez"
                        value={selectedOrigin.sensory.acidity}
                        barColor="#D9783B"
                        descriptor={
                          selectedOrigin.sensory.acidity >= 8.5
                            ? "brillante y jugosa"
                            : "redonda y amable"
                        }
                      />
                      <SensoryMeter
                        label="Cuerpo"
                        value={selectedOrigin.sensory.body}
                        barColor="#F3E6D3"
                        descriptor={
                          selectedOrigin.sensory.body >= 8.0
                            ? "denso y sedoso"
                            : "medio y delicado"
                        }
                      />
                      <SensoryMeter
                        label="Dulzor"
                        value={selectedOrigin.sensory.sweetness}
                        barColor="#6EA078"
                        descriptor={
                          selectedOrigin.sensory.sweetness >= 9.0
                            ? "complejo y maduro"
                            : "caramelizado"
                        }
                      />
                    </div>

                    <p className="mt-4 border-t border-white/10 pt-3.5 text-xs italic text-[#B8A99A]">
                      {selectedOrigin.producerNote}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleSendOriginToBag(selectedOrigin)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#D9783B] px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#120D0A] transition-colors hover:bg-[#E58A50]"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Reservar grano
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleLoadMethodAndScroll(
                            selectedOrigin.recommendedMethod
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#F3E6D3] transition-colors hover:border-[#6EA078]/60 hover:text-[#6EA078]"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        {recommendedMethodObj.name}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Dark Roast Curve Chart Tile */}
                <div className="min-w-0 lg:col-span-7 lg:self-stretch">
                  <RoastCurveChart origin={selectedOrigin} />
                </div>
              </motion.div>
            </AnimatePresence>
          </section>

          {/* 4. Working Extraction Ratio Calculator & Live Brew Timer */}
          <section
            id="laboratorio"
            className="scroll-mt-24 mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
          >
            <div className="rounded-[2rem] border border-white/10 bg-[#1C1410]/55 p-4 sm:p-6 lg:p-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#6EA078]/35 bg-[#6EA078]/12 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#6EA078]">
                    02 · Utilidad Real de Barra
                  </span>
                  <h2 className="mt-3 text-3xl font-bold leading-tight tracking-[-0.02em] text-[#F3E6D3] sm:text-4xl">
                    Laboratorio de{" "}
                    <span
                      className="font-normal italic text-[#D9783B]"
                      style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                    >
                      Extracción
                    </span>
                  </h2>
                </div>
                <p className="max-w-[44ch] text-sm leading-relaxed text-[#B8A99A]">
                  Elige tu método, calibra la dosis y sigue el cronómetro real
                  etapa por etapa desde la pre-infusión hasta la decantación.
                </p>
              </div>

              {/* Method Selector Bento Pills */}
              <div
                role="group"
                aria-label="Seleccionar método de preparación"
                className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4"
              >
                {BREW_METHODS.map((method) => {
                  const active = method.id === selectedMethod.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectMethod(method.id)}
                      className={`min-w-0 rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? "border-[#D9783B]/70 bg-gradient-to-br from-[#D9783B]/20 via-[#16100C] to-[#16100C] shadow-[0_0_28px_-12px_rgba(217,120,59,0.55)]"
                          : "border-white/10 bg-[#16100C] hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-base font-bold text-[#F3E6D3] sm:text-lg">
                          {method.name}
                        </p>
                        {active && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#D9783B]" />
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums">
                        <span className="text-[#B8A99A]">1:{method.ratio}</span>
                        <span
                          className={
                            active ? "text-[#D9783B]" : "text-[#6EA078]"
                          }
                        >
                          {formatClock(method.durationSec)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Calculator + Timer Dashboard Grid */}
              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* Left: Ratio Calculator Card */}
                <div className="min-w-0 rounded-3xl border border-white/10 bg-[#1C1410] p-5 sm:p-6 lg:col-span-5">
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B8A99A]">
                      Parámetros de Receta
                    </span>
                    <span className="rounded-full border border-[#6EA078]/35 bg-[#6EA078]/12 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#6EA078] tabular-nums">
                      1:{selectedMethod.ratio}
                    </span>
                  </div>

                  {/* Dose Controls */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <label
                          htmlFor="bisetti-dose-slider"
                          className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#F3E6D3]"
                        >
                          Dosis de Café
                        </label>
                        <p className="mt-0.5 text-xs text-[#B8A99A]">
                          Rinde aprox. {approxCups}{" "}
                          {approxCups === 1 ? "taza" : "tazas"}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Reducir dosis 1 gramo"
                          onClick={() => handleAdjustDose(-1)}
                          disabled={doseGrams <= 12}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#16100C] text-[#F3E6D3] transition-colors hover:border-[#D9783B] hover:text-[#D9783B] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[3.4rem] text-center text-2xl font-bold text-[#D9783B] tabular-nums sm:text-3xl">
                          {doseGrams}g
                        </span>
                        <button
                          type="button"
                          aria-label="Aumentar dosis 1 gramo"
                          onClick={() => handleAdjustDose(1)}
                          disabled={doseGrams >= 45}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#16100C] text-[#F3E6D3] transition-colors hover:border-[#D9783B] hover:text-[#D9783B] disabled:cursor-not-allowed disabled:opacity-35"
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
                      className="mt-5 h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#D9783B]"
                    />
                    <div className="mt-2 flex justify-between font-mono text-[10px] text-[#B8A99A] tabular-nums">
                      <span>12g</span>
                      <span>28g</span>
                      <span>45g</span>
                    </div>
                  </div>

                  {/* Computed Metrics 2x2 Bento */}
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-white/10 bg-[#16100C] p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#B8A99A]">
                        <Droplets className="h-3.5 w-3.5 text-[#D9783B]" />
                        Agua Total
                      </div>
                      <p className="mt-2 text-2xl font-bold text-[#F3E6D3] tabular-nums sm:text-3xl">
                        {totalWaterMl}
                        <span className="ml-1 font-mono text-xs font-normal text-[#B8A99A]">
                          ml
                        </span>
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#6EA078]/25 bg-[#6EA078]/[0.08] p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6EA078]">
                        <Sparkles className="h-3.5 w-3.5" />
                        Bloom 2×
                      </div>
                      <p className="mt-2 text-2xl font-bold text-[#F3E6D3] tabular-nums sm:text-3xl">
                        {bloomMl}
                        <span className="ml-1 font-mono text-xs font-normal text-[#B8A99A]">
                          ml
                        </span>
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#16100C] p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#B8A99A]">
                        <Thermometer className="h-3.5 w-3.5 text-[#D9783B]" />
                        Temp.
                      </div>
                      <p className="mt-2 text-xl font-bold text-[#F3E6D3] tabular-nums sm:text-2xl">
                        {selectedMethod.tempC}°C
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#16100C] p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#B8A99A]">
                        <Flame className="h-3.5 w-3.5 text-[#B8A99A]" />
                        Duración
                      </div>
                      <p className="mt-2 text-xl font-bold text-[#F3E6D3] tabular-nums sm:text-2xl">
                        {formatClock(selectedMethod.durationSec)}
                      </p>
                    </div>
                  </div>

                  {/* Grind & Pairing */}
                  <div className="mt-5 space-y-2.5 rounded-2xl border border-white/8 bg-[#16100C] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B8A99A]">
                        Molienda
                      </span>
                      <span className="text-right text-xs font-semibold text-[#F3E6D3]">
                        {selectedMethod.grind}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#B8A99A]">
                      {selectedMethod.filterNote}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        handleJumpToOrigin(selectedMethod.pairOriginId)
                      }
                      className="inline-flex items-center gap-1.5 pt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#D9783B] transition-colors hover:text-[#E58A50]"
                    >
                      Maridaje sugerido:{" "}
                      {
                        ORIGINS.find(
                          (o) => o.id === selectedMethod.pairOriginId
                        )?.name
                      }
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Right: Live Extraction Countdown Timer Dashboard */}
                <div className="flex min-w-0 flex-col justify-between rounded-3xl border border-white/12 bg-[#16100C] p-5 sm:p-6 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B8A99A]">
                        Cronómetro · {selectedMethod.name}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] ${
                          isFinished
                            ? "bg-[#6EA078]/20 text-[#6EA078] border border-[#6EA078]/40"
                            : isTimerActive
                              ? "bg-[#D9783B]/20 text-[#D9783B] border border-[#D9783B]/45"
                              : "bg-white/[0.05] text-[#B8A99A] border border-white/12"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isTimerActive
                              ? "animate-pulse bg-[#D9783B]"
                              : "bg-current"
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

                    {/* Circular Timer Ring + Current Stage Info */}
                    <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="relative flex h-36 w-36 shrink-0 items-center justify-center sm:h-40 sm:w-40">
                        <svg
                          viewBox="0 0 132 132"
                          className="h-full w-full -rotate-90"
                          aria-hidden="true"
                        >
                          <circle
                            cx="66"
                            cy="66"
                            r={ringRadius}
                            fill="none"
                            stroke="#F3E6D3"
                            strokeOpacity="0.1"
                            strokeWidth="8"
                          />
                          <circle
                            cx="66"
                            cy="66"
                            r={ringRadius}
                            fill="none"
                            stroke={isFinished ? "#6EA078" : "#D9783B"}
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={ringCircumference}
                            strokeDashoffset={ringDashOffset}
                            style={{ transition: "stroke-dashoffset 0.35s linear" }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span
                            aria-live="polite"
                            className="font-mono text-3xl font-bold leading-none tracking-tight text-[#F3E6D3] tabular-nums"
                          >
                            {formatClock(secondsLeft)}
                          </span>
                          <span className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#B8A99A] tabular-nums">
                            {Math.round(progressPct)}%
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0 flex-1 text-center sm:text-left">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D9783B]">
                          {isFinished ? "Resultado final" : "Etapa actual"}
                        </p>
                        <p className="mt-1.5 text-2xl font-bold leading-tight text-[#F3E6D3]">
                          {isFinished
                            ? "Servir y disfrutar"
                            : activeStage.name}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-[#B8A99A] sm:text-sm">
                          {isFinished
                            ? `${totalWaterMl} ml extraídos en ${formatClock(selectedMethod.durationSec)}. Retira el filtro y oxigena la jarra.`
                            : activeStage.cue}
                        </p>
                        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#B8A99A] tabular-nums">
                          {formatClock(elapsedSec)} transcurridos · Meta{" "}
                          {formatClock(selectedMethod.durationSec)}
                        </p>
                      </div>
                    </div>

                    {/* Linear Progress Bar */}
                    <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-[width] duration-300 ease-linear ${
                          isFinished ? "bg-[#6EA078]" : "bg-[#D9783B]"
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    {/* 4 Extraction Stages */}
                    <ol className="mt-5 space-y-2">
                      {selectedMethod.stages.map((stage, idx) => {
                        const prevEnd =
                          idx === 0 ? 0 : selectedMethod.stages[idx - 1].endSec;
                        const isDone = isFinished || elapsedSec >= stage.endSec;
                        const isCurrent =
                          !isFinished && idx === currentStageIndex;
                        const targetWater = stage.useBloom
                          ? bloomMl
                          : Math.round(totalWaterMl * stage.targetPct);

                        return (
                          <li
                            key={stage.name}
                            className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs transition-colors sm:px-4 ${
                              isCurrent
                                ? "border-[#D9783B]/50 bg-[#D9783B]/14 text-[#F3E6D3]"
                                : isDone
                                  ? "border-[#6EA078]/30 bg-[#6EA078]/10 text-[#F3E6D3]/90"
                                  : "border-white/8 bg-[#1C1410]/70 text-[#B8A99A]"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold ${
                                  isDone
                                    ? "bg-[#6EA078] text-[#120D0A]"
                                    : isCurrent
                                      ? "bg-[#D9783B] text-[#120D0A]"
                                      : "bg-white/10 text-[#B8A99A]"
                                }`}
                              >
                                {isDone ? (
                                  <Check className="h-3 w-3" strokeWidth={2.5} />
                                ) : (
                                  idx + 1
                                )}
                              </span>
                              <span className="truncate font-medium">
                                {stage.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
                              <span className="text-[#B8A99A]">
                                {formatClock(prevEnd)}–
                                {formatClock(stage.endSec)}
                              </span>
                              <span
                                className={`min-w-[5rem] text-right font-semibold ${
                                  isDone
                                    ? "text-[#6EA078]"
                                    : isCurrent
                                      ? "text-[#D9783B]"
                                      : "text-[#F3E6D3]/75"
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

                  {/* Working Controls */}
                  <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleStartOrPause}
                      className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                        isTimerActive
                          ? "border border-[#D9783B]/60 bg-[#D9783B]/20 text-[#F3E6D3] hover:bg-[#D9783B]/30"
                          : "bg-[#D9783B] text-[#120D0A] shadow-[0_10px_28px_-8px_rgba(217,120,59,0.55)] hover:bg-[#E58A50]"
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
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-[#F3E6D3] transition-colors hover:border-white/30 hover:bg-white/[0.08] sm:min-w-[156px]"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reiniciar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5. Bag & Grind Selector + Live Reservation Ledger */}
          <section
            id="grano"
            className="scroll-mt-24 mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
          >
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
            >
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D9783B]/30 bg-[#D9783B]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#D9783B]">
                  03 · Despacho de Tostaduría
                </span>
                <h2 className="mt-3 text-3xl font-bold leading-tight tracking-[-0.02em] text-[#F3E6D3] sm:text-4xl">
                  Grano y{" "}
                  <span
                    className="font-normal italic text-[#D9783B]"
                    style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                  >
                    molienda al momento
                  </span>
                </h2>
              </div>
              <p className="max-w-[44ch] text-sm leading-relaxed text-[#B8A99A]">
                Armamos tu reserva con tueste semanal en Av. Pedro de Osma.
                Elige origen, peso y molienda según tu método en casa.
              </p>
            </motion.div>

            <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Left Configurator Bento Card */}
              <div className="min-w-0 space-y-6 rounded-3xl border border-white/10 bg-[#1C1410] p-5 sm:p-6 lg:col-span-7">
                {/* 1. Origin */}
                <div>
                  <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#B8A99A]">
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
                          className={`min-w-0 rounded-2xl border p-3.5 text-left transition-all ${
                            active
                              ? "border-[#D9783B]/70 bg-[#D9783B]/15 text-[#F3E6D3]"
                              : "border-white/10 bg-[#16100C] text-[#F3E6D3] hover:border-white/25"
                          }`}
                        >
                          <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#D9783B]">
                            {origin.process} · {origin.scaScore}
                          </span>
                          <span className="mt-1 block text-base font-bold leading-snug">
                            {origin.regionShort}
                          </span>
                          <span className="mt-1 block font-mono text-[11px] text-[#B8A99A] tabular-nums">
                            desde S/ {origin.prices["250g"]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Weight */}
                <div>
                  <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#B8A99A]">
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
                          className={`rounded-2xl border px-3 py-3 text-center transition-all ${
                            active
                              ? "border-[#D9783B] bg-[#D9783B] text-[#120D0A] shadow-[0_8px_24px_-10px_rgba(217,120,59,0.65)]"
                              : "border-white/10 bg-[#16100C] text-[#F3E6D3] hover:border-white/25"
                          }`}
                        >
                          <span className="block text-lg font-bold leading-none tabular-nums">
                            {w}
                          </span>
                          <span
                            className={`mt-1.5 block font-mono text-[11px] tabular-nums ${
                              active ? "text-[#120D0A]/80" : "text-[#B8A99A]"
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
                  <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#B8A99A]">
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
                          className={`rounded-2xl border px-4 py-3 text-left font-mono text-[11px] uppercase tracking-[0.12em] transition-all ${
                            active
                              ? "border-[#6EA078]/65 bg-[#6EA078]/18 text-[#F3E6D3]"
                              : "border-white/10 bg-[#16100C] text-[#B8A99A] hover:border-white/25 hover:text-[#F3E6D3]"
                          }`}
                        >
                          {grind}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quantity & Add */}
                <div className="flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
                  <div className="flex items-center justify-between rounded-full border border-white/15 bg-[#16100C] p-1 sm:justify-start">
                    <button
                      type="button"
                      aria-label="Restar una bolsa"
                      onClick={() => setBagQty((q) => Math.max(1, q - 1))}
                      disabled={bagQty <= 1}
                      className="flex h-10 w-10 items-center justify-center rounded-full text-[#F3E6D3] transition-colors hover:bg-white/10 disabled:opacity-35"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[2.8rem] text-center font-mono text-sm font-bold text-[#F3E6D3] tabular-nums">
                      {bagQty}
                    </span>
                    <button
                      type="button"
                      aria-label="Sumar una bolsa"
                      onClick={() => setBagQty((q) => Math.min(10, q + 1))}
                      disabled={bagQty >= 10}
                      className="flex h-10 w-10 items-center justify-center rounded-full text-[#F3E6D3] transition-colors hover:bg-white/10 disabled:opacity-35"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddReservation}
                    className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-5 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                      justAddedKey ===
                      `${bagOrigin.id}__${bagWeight}__${bagGrind}`
                        ? "bg-[#6EA078] text-[#120D0A]"
                        : "bg-[#D9783B] text-[#120D0A] shadow-[0_10px_26px_-10px_rgba(217,120,59,0.65)] hover:bg-[#E58A50]"
                    }`}
                  >
                    {justAddedKey ===
                    `${bagOrigin.id}__${bagWeight}__${bagGrind}` ? (
                      <>
                        <Check className="h-4 w-4" strokeWidth={2.4} />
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

              {/* Right Column: Roaster Spec Label + Reservation List */}
              <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
                {/* Matte Espresso Bag Label Preview */}
                <div className="relative overflow-hidden rounded-3xl border border-[#D9783B]/35 bg-gradient-to-br from-[#231812] via-[#1C1410] to-[#16100C] p-5 sm:p-6">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#D9783B]/18 blur-2xl"
                  />
                  <div className="relative flex items-start justify-between gap-2 border-b border-white/10 pb-4">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#D9783B]">
                        Tostaduría Bisetti · Lima
                      </p>
                      <h3 className="mt-1 text-2xl font-bold leading-tight text-[#F3E6D3]">
                        {bagOrigin.name}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[10px] font-semibold text-[#F3E6D3] tabular-nums">
                      {bagWeight}
                    </span>
                  </div>

                  <dl className="relative mt-4 grid grid-cols-2 gap-y-3 border-b border-white/10 pb-4 font-mono text-[11px]">
                    <div>
                      <dt className="text-[9px] uppercase tracking-[0.16em] text-[#B8A99A]">
                        Lote
                      </dt>
                      <dd className="mt-0.5 text-[#F3E6D3]">
                        {bagOrigin.lotCode}
                      </dd>
                    </div>
                    <div className="text-right">
                      <dt className="text-[9px] uppercase tracking-[0.16em] text-[#B8A99A]">
                        Puntaje SCA
                      </dt>
                      <dd className="mt-0.5 font-semibold text-[#D9783B] tabular-nums">
                        {bagOrigin.scaScore} pts
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[9px] uppercase tracking-[0.16em] text-[#B8A99A]">
                        Molienda
                      </dt>
                      <dd className="mt-0.5 text-[#F3E6D3]">{bagGrind}</dd>
                    </div>
                    <div className="text-right">
                      <dt className="text-[9px] uppercase tracking-[0.16em] text-[#B8A99A]">
                        Proceso
                      </dt>
                      <dd className="mt-0.5 text-[#6EA078]">
                        {bagOrigin.process}
                      </dd>
                    </div>
                  </dl>

                  <div className="relative mt-4 flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B8A99A]">
                      Total ({bagQty} {bagQty === 1 ? "bolsa" : "bolsas"})
                    </span>
                    <span className="text-3xl font-bold text-[#F3E6D3] tabular-nums">
                      S/ {bagLineSubtotal}
                    </span>
                  </div>
                </div>

                {/* Live Reservation List Bento Card */}
                <div className="flex-1 rounded-3xl border border-white/10 bg-[#1C1410] p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F3E6D3]">
                      Lista de Reserva ({reservationTotals.count})
                    </span>
                    {reservations.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearReservations}
                        className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B8A99A] transition-colors hover:text-[#D9783B]"
                      >
                        Vaciar
                      </button>
                    )}
                  </div>

                  {reservations.length === 0 ? (
                    <p className="py-7 text-center text-sm text-[#B8A99A]">
                      Aún no agregaste bolsas. Configura tu café y presiona{" "}
                      <span className="font-semibold text-[#F3E6D3]">
                        Reservar bolsa
                      </span>
                      .
                    </p>
                  ) : (
                    <>
                      <ul className="mt-1 divide-y divide-white/10">
                        {reservations.map((item) => (
                          <li
                            key={item.key}
                            className="flex items-start justify-between gap-3 py-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-bold leading-tight text-[#F3E6D3]">
                                {item.originName}
                              </p>
                              <p className="mt-1 font-mono text-[11px] text-[#B8A99A] tabular-nums">
                                {item.quantity} × {item.weight} · {item.grind}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2.5">
                              <span className="font-mono text-sm font-semibold text-[#F3E6D3] tabular-nums">
                                S/ {item.unitPrice * item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Quitar ${item.originName} ${item.weight}`}
                                onClick={() =>
                                  handleRemoveReservation(item.key)
                                }
                                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-[#B8A99A] transition-colors hover:border-[#D9783B]/60 hover:text-[#D9783B]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-2 border-t border-white/10 pt-3.5">
                        <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#B8A99A]">
                          <span>
                            Peso ({formatTotalWeight(reservationTotals.grams)})
                          </span>
                          <span className="text-xl font-bold normal-case tracking-normal text-[#D9783B] tabular-nums">
                            S/ {reservationTotals.price}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={handleConfirmReservation}
                          className="mt-4 w-full rounded-full bg-[#6EA078] px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#120D0A] transition-colors hover:bg-[#7FB089]"
                        >
                          Confirmar reserva para recojo
                        </button>
                      </div>
                    </>
                  )}

                  {confirmedOrderCode && (
                    <div
                      role="status"
                      className="mt-4 rounded-2xl border border-[#6EA078]/45 bg-[#6EA078]/12 p-3.5"
                    >
                      <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6EA078]">
                        <Check className="h-4 w-4 shrink-0" />
                        Reserva registrada · {confirmedOrderCode}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#F3E6D3]/85">
                        Tu pedido ({formatTotalWeight(reservationTotals.grams)})
                        queda apartado como demostración local para recojo en Av.
                        Pedro de Osma 116, Barranco.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* 6. Barranco House Bento Footer (pb-24 clearance for ShowcaseFloatingBar) */}
        <footer
          id="barranco"
          className="relative z-10 scroll-mt-24 mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="rounded-3xl border border-white/10 bg-[#1C1410] p-6 md:col-span-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D9783B]">
                Tostaduría Bisetti · Est. 1958
              </p>
              <h2 className="mt-2.5 text-2xl font-bold leading-tight tracking-tight text-[#F3E6D3] sm:text-3xl">
                Una casa de café con{" "}
                <span
                  className="font-normal italic text-[#D9783B]"
                  style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                >
                  memoria barranquina.
                </span>
              </h2>
              <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-[#B8A99A]">
                Tueste de origen único en lotes reducidos, calibración diaria en
                barra y trato directo con productores peruanos de altura.
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#1C1410] p-6 md:col-span-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B8A99A]">
                  Dirección
                </p>
                <p className="mt-3 text-sm font-medium leading-relaxed text-[#F3E6D3]">
                  Av. Pedro de Osma 116
                  <br />
                  Barranco, Lima — Perú
                </p>
              </div>
              <p className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#D9783B]/30 bg-[#D9783B]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#D9783B]">
                <MapPin className="h-3 w-3" />
                Frente al Parque
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#1C1410] p-6 md:col-span-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B8A99A]">
                Horarios de Atención
              </p>
              <dl className="mt-3 space-y-2 text-sm text-[#F3E6D3]">
                <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2">
                  <dt className="font-mono text-xs text-[#B8A99A]">
                    Lun – Vie
                  </dt>
                  <dd className="tabular-nums">8:00 a 20:00</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2">
                  <dt className="font-mono text-xs text-[#B8A99A]">Sábados</dt>
                  <dd className="tabular-nums">8:30 a 20:30</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="font-mono text-xs text-[#B8A99A]">Domingos</dt>
                  <dd className="tabular-nums">9:00 a 18:00</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#16100C] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#B8A99A]">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="transition-colors hover:text-[#F3E6D3]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#barranco"
                className="transition-colors hover:text-[#F3E6D3]"
              >
                Barranco
              </a>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B8A99A]/80">
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default BisettiCoffeeSite;
