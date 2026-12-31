"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Check,
  Clock,
  Flame,
  GlassWater,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  Ticket,
  Trash2,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";

type DishCategory =
  | "Cebiches"
  | "Tiraditos"
  | "Calientes"
  | "Para brindar";

type CategoryFilter = "Todo" | DishCategory;
type SpiceLevel = "Suave" | "Picante" | "Bravo";
type SpiceFilter = "Todos" | SpiceLevel;
type PartySizeOption = "2" | "4" | "6" | "8+";
type SeatingOption = "Salón principal" | "Terraza" | "Barra";
type TicketStatus = "waiting" | "soon" | "ready";

interface Dish {
  id: string;
  name: string;
  category: DishCategory;
  spice: SpiceLevel;
  spiceDots: 0 | 1 | 2 | 3;
  spiceLabel: string;
  price: number;
  description: string;
  shareable?: boolean;
  signature?: boolean;
  portionNote: string;
}

interface TableItem {
  dishId: string;
  qty: number;
}

interface QueueTicket {
  code: string;
  dinerName: string;
  partySize: PartySizeOption;
  seating: SeatingOption;
  phone: string;
  estimatedWait: number;
  partiesAhead: number;
  mesaTotal: number | null;
  mesaPerPerson: number | null;
}

interface SeatingMeta {
  id: SeatingOption;
  shortLabel: string;
  vibe: string;
  baseWait: number;
  baseAhead: number;
  capacityNote: string;
}

const FONT_DISPLAY: React.CSSProperties = {
  fontFamily: "var(--font-archivo), Impact, sans-serif",
};

const FONT_BODY: React.CSSProperties = {
  fontFamily: "var(--font-jakarta), sans-serif",
};

const FONT_MONO: React.CSSProperties = {
  fontFamily: "var(--font-mono), monospace",
};

const CARTEL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CARTEL_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 30,
  mass: 0.8,
};

const MOOD_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 32,
};

interface SpiceMoodMeta {
  id: SpiceLevel;
  label: string;
  dots: 1 | 2 | 3;
  callout: string;
  shortTag: string;
  accentHex: string;
  underlineHex: string;
  accentTextHex: string;
  crestStroke: string;
  waveSpeed: number;
  waveAmp: number;
}

const SPICE_MOOD_ORDER: SpiceLevel[] = ["Suave", "Picante", "Bravo"];

const SPICE_MOODS: Record<SpiceLevel, SpiceMoodMeta> = {
  Suave: {
    id: "Suave",
    label: "Suave",
    dots: 1,
    callout: "Para ir despacio y disfrutar el limón",
    shortTag: "Brisa cítrica",
    accentHex: "#38BDF8",
    underlineHex: "#38BDF8",
    accentTextHex: "#08243E",
    crestStroke: "rgba(56, 189, 248, 0.45)",
    waveSpeed: 0.72,
    waveAmp: 0.86,
  },
  Picante: {
    id: "Picante",
    label: "Picante",
    dots: 2,
    callout: "El punto exacto de Barranco",
    shortTag: "Ají amarillo",
    accentHex: "#F6C731",
    underlineHex: "#E23D28",
    accentTextHex: "#08243E",
    crestStroke: "rgba(246, 199, 49, 0.44)",
    waveSpeed: 1.0,
    waveAmp: 1.08,
  },
  Bravo: {
    id: "Bravo",
    label: "Bravo",
    dots: 3,
    callout: "Solo para valientes con leche de tigre",
    shortTag: "Rocoto pleno",
    accentHex: "#E23D28",
    underlineHex: "#E23D28",
    accentTextHex: "#FFFFFF",
    crestStroke: "rgba(226, 61, 40, 0.48)",
    waveSpeed: 1.4,
    waveAmp: 1.32,
  },
};

const CATEGORY_FILTERS: CategoryFilter[] = [
  "Todo",
  "Cebiches",
  "Tiraditos",
  "Calientes",
  "Para brindar",
];

const SPICE_FILTERS: SpiceFilter[] = ["Todos", "Suave", "Picante", "Bravo"];

const PARTY_OPTIONS: PartySizeOption[] = ["2", "4", "6", "8+"];

const QUICK_DINER_COUNTS: number[] = [2, 4, 6, 8, 12];

const TICKER_ITEMS: string[] = [
  "CALLE GÉNOVA 101 · DESDE 1984 · PESCA DEL DÍA · LECHE DE TIGRE · BARRANCO ·",
  "CALLE GÉNOVA 101 · DESDE 1984 · PESCA DEL DÍA · LECHE DE TIGRE · BARRANCO ·",
  "CALLE GÉNOVA 101 · DESDE 1984 · PESCA DEL DÍA · LECHE DE TIGRE · BARRANCO ·",
  "CALLE GÉNOVA 101 · DESDE 1984 · PESCA DEL DÍA · LECHE DE TIGRE · BARRANCO ·",
];

const SEATING_OPTIONS: SeatingMeta[] = [
  {
    id: "Salón principal",
    shortLabel: "Salón",
    vibe: "Casona bohemia, camisetas y murmullo criollo",
    baseWait: 12,
    baseAhead: 3,
    capacityNote: "Ideal para grupos de 4 a 8+",
  },
  {
    id: "Terraza",
    shortLabel: "Terraza",
    vibe: "Sol barranquino frente a la esquina de Génova",
    baseWait: 20,
    baseAhead: 5,
    capacityNote: "La más pedida entre 12:30 y 14:30",
  },
  {
    id: "Barra",
    shortLabel: "Barra",
    vibe: "Trato directo con el cebichero y salida rápida",
    baseWait: 6,
    baseAhead: 1,
    capacityNote: "Rotación veloz para 1 a 2 personas",
  },
];

const PARTY_EXTRA_WAIT: Record<PartySizeOption, number> = {
  "2": 0,
  "4": 6,
  "6": 14,
  "8+": 24,
};

const PARTY_EXTRA_AHEAD: Record<PartySizeOption, number> = {
  "2": 0,
  "4": 1,
  "6": 2,
  "8+": 3,
};

const MENU_DISHES: Dish[] = [
  {
    id: "cebiche-clasico",
    name: "Cebiche Clásico",
    category: "Cebiches",
    spice: "Suave",
    spiceDots: 1,
    spiceLabel: "Suave",
    price: 46,
    description:
      "Pesca blanca del día curada al instante con limón piurano, cebolla morada en pluma, camote glaseado y choclo desgranado.",
    signature: false,
    portionNote: "Individual generoso",
  },
  {
    id: "cebiche-canta-rana",
    name: "Cebiche La Canta Rana",
    category: "Cebiches",
    spice: "Bravo",
    spiceDots: 3,
    spiceLabel: "Bravo",
    price: 54,
    description:
      "La receta de la casa desde 1984: pescado fresco, toque de alcaparras, rocoto carretillero, ají limo y chalaquita crocante.",
    signature: true,
    portionNote: "Clásico desde 1984",
  },
  {
    id: "tiradito-aji-amarillo",
    name: "Tiradito al Ají Amarillo",
    category: "Tiraditos",
    spice: "Picante",
    spiceDots: 2,
    spiceLabel: "Picante",
    price: 48,
    description:
      "Finas láminas de pesca del alba bañadas en crema tersa de ají amarillo, punto ácido de limón verde y maíz chulpi tostado.",
    portionNote: "Ideal para abrir mesa",
  },
  {
    id: "leche-de-tigre",
    name: "Leche de Tigre",
    category: "Tiraditos",
    spice: "Bravo",
    spiceDots: 3,
    spiceLabel: "Bravo",
    price: 32,
    description:
      "Concentrado bien frío con apio, kion, culantro y golpe franco de ají limo, servido con canchita serrana y chicharrón de pota.",
    portionNote: "Copa brava",
  },
  {
    id: "chicharron-calamar",
    name: "Chicharrón de Calamar",
    category: "Calientes",
    spice: "Suave",
    spiceDots: 1,
    spiceLabel: "Suave",
    price: 44,
    description:
      "Aros de calamar crocantes al momento sobre cama de yucas doradas, sarsa criolla fresca y tártara casera de la barra.",
    shareable: true,
    portionNote: "Al centro",
  },
  {
    id: "arroz-con-mariscos",
    name: "Arroz con Mariscos",
    category: "Calientes",
    spice: "Picante",
    spiceDots: 2,
    spiceLabel: "Picante",
    price: 52,
    description:
      "Arroz meloso en aderezo norteño de ají panca y amarillo con langostinos, conchas, calamar y un chorrito de vino blanco.",
    shareable: true,
    portionNote: "Para compartir",
  },
  {
    id: "jalea-mixta",
    name: "Jalea Mixta",
    category: "Calientes",
    spice: "Suave",
    spiceDots: 1,
    spiceLabel: "Suave",
    price: 62,
    description:
      "Fuente generosa para toda la mesa: pesca del día, calamar y langostinos crocantes coronados con sarsa criolla y yuca frita.",
    shareable: true,
    signature: true,
    portionNote: "Fuente al centro",
  },
  {
    id: "chilcano-pisco",
    name: "Chilcano de Pisco",
    category: "Para brindar",
    spice: "Suave",
    spiceDots: 0,
    spiceLabel: "Sin ají",
    price: 28,
    description:
      "Pisco acholado peruano, ginger ale bien helado, limón fresco y gotas de amargo de angostura en vaso alto con bastante hielo.",
    portionNote: "Copa helada",
  },
  {
    id: "cerveza-artesanal",
    name: "Cerveza Artesanal",
    category: "Para brindar",
    spice: "Suave",
    spiceDots: 0,
    spiceLabel: "Sin ají",
    price: 22,
    description:
      "Pinta barranquina de barril bien fría de perfil cítrico y ligero, pensada para bajar el rocoto y alargar la sobremesa.",
    portionNote: "Pinta 473 ml",
  },
];

const INITIAL_TABLE: TableItem[] = [
  { dishId: "cebiche-canta-rana", qty: 1 },
  { dishId: "tiradito-aji-amarillo", qty: 1 },
  { dishId: "chilcano-pisco", qty: 2 },
];

const PRESET_CLASSIC_TABLE: TableItem[] = [
  { dishId: "cebiche-canta-rana", qty: 1 },
  { dishId: "jalea-mixta", qty: 1 },
  { dishId: "arroz-con-mariscos", qty: 1 },
  { dishId: "chilcano-pisco", qty: 2 },
  { dishId: "cerveza-artesanal", qty: 2 },
];

function formatSoles(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded)
    ? `S/ ${rounded}`
    : `S/ ${rounded.toFixed(2)}`;
}

function getDishHeaderStyle(dish: Dish): {
  bgClass: string;
  textClass: string;
  dotTone: "on-red" | "on-yellow" | "on-blue" | "on-navy";
} {
  if (dish.spiceDots === 3) {
    return {
      bgClass: "bg-[#E23D28]",
      textClass: "text-[#FFFFFF]",
      dotTone: "on-red",
    };
  }
  if (dish.spiceDots === 2) {
    return {
      bgClass: "bg-[#F6C731]",
      textClass: "text-[#08243E]",
      dotTone: "on-yellow",
    };
  }
  if (dish.spiceDots === 0) {
    return {
      bgClass: "bg-[#08243E]",
      textClass: "text-[#FFFFFF]",
      dotTone: "on-navy",
    };
  }
  return {
    bgClass: "bg-[#0F4C81]",
    textClass: "text-[#FFFFFF]",
    dotTone: "on-blue",
  };
}

function SpiceBadge({
  dots,
  label,
  tone = "light",
}: {
  dots: 0 | 1 | 2 | 3;
  label: string;
  tone?: "light" | "on-red" | "on-yellow" | "on-blue" | "on-navy";
}) {
  const wrapperClass =
    tone === "on-red"
      ? "border-[#FFFFFF]/60 bg-[#08243E]/20 text-[#FFFFFF]"
      : tone === "on-yellow"
        ? "border-[#08243E] bg-[#FFFFFF] text-[#08243E]"
        : tone === "on-blue"
          ? "border-[#F6C731]/80 bg-[#08243E]/30 text-[#F6C731]"
          : tone === "on-navy"
            ? "border-[#FFFFFF]/40 bg-[#0F4C81] text-[#FFFFFF]"
            : dots === 3
              ? "border-[#08243E] bg-[#E23D28] text-[#FFFFFF]"
              : dots === 2
                ? "border-[#08243E] bg-[#F6C731] text-[#08243E]"
                : dots === 0
                  ? "border-[#08243E] bg-[#FFFFFF] text-[#08243E]"
                  : "border-[#08243E] bg-[#0F4C81] text-[#FFFFFF]";

  const dotBorderClass =
    tone === "on-red"
      ? "border-[#FFFFFF]"
      : tone === "on-blue"
        ? "border-[#F6C731]"
        : tone === "on-navy"
          ? "border-[#FFFFFF]"
          : tone === "light" && (dots === 3 || dots === 1)
            ? "border-[#FFFFFF]"
            : "border-[#08243E]";

  const dotFillClass =
    tone === "on-red"
      ? "bg-[#FFFFFF]"
      : tone === "on-yellow"
        ? "bg-[#E23D28]"
        : tone === "on-blue"
          ? "bg-[#F6C731]"
          : tone === "on-navy"
            ? "bg-[#FFFFFF]"
            : dots === 3
              ? "bg-[#F6C731]"
              : dots === 2
                ? "bg-[#E23D28]"
                : "bg-[#FFFFFF]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 border-[1.5px] px-2 py-0.5 ${wrapperClass}`}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((idx) => {
          const isFilled = idx <= dots;
          return (
            <span
              key={idx}
              className={`h-2 w-2 rounded-full border-[1.5px] ${dotBorderClass} ${
                isFilled ? dotFillClass : "bg-transparent opacity-35"
              }`}
            />
          );
        })}
      </span>
      <span
        style={FONT_MONO}
        className="text-[10px] font-bold uppercase tracking-[0.08em]"
      >
        {label}
      </span>
    </span>
  );
}

function BauhausMark() {
  return (
    <span
      aria-hidden="true"
      className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden border-2 border-[#FFFFFF] bg-[#0F4C81] shadow-[2px_2px_0_#F6C731] sm:h-10 sm:w-10"
    >
      <span className="absolute -bottom-1.5 -left-1.5 h-6 w-6 rounded-full bg-[#F6C731]" />
      <span className="absolute right-1 top-1 h-3 w-3 rounded-full bg-[#E23D28]" />
      <span className="absolute bottom-1 right-1 h-2 w-2 bg-[#FFFFFF]" />
    </span>
  );
}

function calculateWaitMetrics(
  partySize: PartySizeOption,
  seating: SeatingOption,
  issuedCount: number
): { estimatedWait: number; partiesAhead: number } {
  const meta =
    SEATING_OPTIONS.find((item) => item.id === seating) ?? SEATING_OPTIONS[0];
  const barLargePenalty =
    seating === "Barra" && (partySize === "6" || partySize === "8+") ? 8 : 0;
  const estimatedWait =
    meta.baseWait +
    PARTY_EXTRA_WAIT[partySize] +
    barLargePenalty +
    issuedCount * 2;
  const partiesAhead =
    meta.baseAhead + PARTY_EXTRA_AHEAD[partySize] + issuedCount;

  return { estimatedWait, partiesAhead };
}

function mapDinersToPartyOption(diners: number): PartySizeOption {
  if (diners <= 2) return "2";
  if (diners <= 4) return "4";
  if (diners <= 6) return "6";
  return "8+";
}

function ColorBlockStripe() {
  return (
    <div aria-hidden="true" className="grid h-3 w-full grid-cols-4">
      <div className="bg-[#0F4C81]" />
      <div className="bg-[#F6C731]" />
      <div className="bg-[#E23D28]" />
      <div className="bg-[#FFFFFF]" />
    </div>
  );
}

function CheckIcon() {
  return (
    <span
      className="inline-flex h-4 w-4 items-center justify-center bg-[#08243E] text-[#F6C731]"
      aria-hidden="true"
    >
      <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
    </span>
  );
}

function PacificWaveCanvas({
  containerRef,
  mood,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  mood: SpiceLevel;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const moodRef = useRef<SpiceLevel>(mood);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = containerRef.current;
    if (!canvas || !host) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let phase = 0;
    let rafId = 0;
    let lastTs = 0;
    let destroyed = false;

    const pointer = {
      tx: 0.5,
      ty: 0.55,
      tActive: 0,
      x: 0.5,
      y: 0.55,
      active: 0,
    };

    const motionState = {
      speed: SPICE_MOODS[moodRef.current].waveSpeed,
      amp: SPICE_MOODS[moodRef.current].waveAmp,
    };

    const waveDefs = [
      {
        yRatio: 0.58,
        baseAmp: 22,
        freq: Math.PI * 2.1,
        harmonicAmp: 8,
        harmonicFreq: Math.PI * 4.2,
        phaseMul: 1.0,
        phaseOffset: 0.2,
        pointerBoost: 24,
        swellHeight: 28,
        fill: "rgba(8, 36, 62, 0.35)",
        stroke: null as string | null,
      },
      {
        yRatio: 0.71,
        baseAmp: 19,
        freq: Math.PI * 2.65,
        harmonicAmp: 6,
        harmonicFreq: Math.PI * 5.1,
        phaseMul: -1.32,
        phaseOffset: 1.9,
        pointerBoost: 20,
        swellHeight: 22,
        fill: "rgba(246, 199, 49, 0.16)",
        stroke: "mood",
      },
      {
        yRatio: 0.83,
        baseAmp: 16,
        freq: Math.PI * 3.1,
        harmonicAmp: 5,
        harmonicFreq: Math.PI * 6.2,
        phaseMul: 1.58,
        phaseOffset: 3.4,
        pointerBoost: 16,
        swellHeight: 16,
        fill: "rgba(255, 255, 255, 0.12)",
        stroke: "rgba(255, 255, 255, 0.2)",
      },
    ];

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = mediaQuery.matches;

    function resize() {
      if (!canvas || !host || !ctx) return;
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame();
    }

    function drawFrame() {
      if (!ctx || width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const moodMeta = SPICE_MOODS[moodRef.current];
      const step = Math.max(10, Math.round(width / 96));
      const verticalLift = (1 - pointer.y) * 1.1 + 0.35;

      for (let i = 0; i < waveDefs.length; i += 1) {
        const layer = waveDefs[i];
        const baseY = height * layer.yRatio;
        const amp =
          (layer.baseAmp + pointer.active * layer.pointerBoost * verticalLift) *
          motionState.amp;
        const harmonicAmp = layer.harmonicAmp * motionState.amp;
        const pPhase = phase * layer.phaseMul + layer.phaseOffset;

        ctx.beginPath();
        ctx.moveTo(0, height);

        for (let x = 0; x <= width + step; x += step) {
          const clampedX = x > width ? width : x;
          const nx = clampedX / width;
          const dist = (nx - pointer.x) / 0.24;
          const swell =
            pointer.active *
            Math.exp(-(dist * dist)) *
            layer.swellHeight *
            verticalLift;
          const y =
            baseY +
            Math.sin(nx * layer.freq + pPhase) * amp +
            Math.sin(nx * layer.harmonicFreq - pPhase * 0.65) * harmonicAmp -
            swell;
          ctx.lineTo(clampedX, y);
        }

        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = layer.fill;
        ctx.fill();

        if (layer.stroke) {
          ctx.beginPath();
          for (let x = 0; x <= width + step; x += step) {
            const clampedX = x > width ? width : x;
            const nx = clampedX / width;
            const dist = (nx - pointer.x) / 0.24;
            const swell =
              pointer.active *
              Math.exp(-(dist * dist)) *
              layer.swellHeight *
              verticalLift;
            const y =
              baseY +
              Math.sin(nx * layer.freq + pPhase) * amp +
              Math.sin(nx * layer.harmonicFreq - pPhase * 0.65) * harmonicAmp -
              swell;
            if (x === 0) {
              ctx.moveTo(clampedX, y);
            } else {
              ctx.lineTo(clampedX, y);
            }
          }
          ctx.strokeStyle =
            layer.stroke === "mood" ? moodMeta.crestStroke : layer.stroke;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTs = 0;
    }

    function tick(ts: number) {
      if (destroyed || reducedMotion || document.hidden) {
        stopLoop();
        return;
      }

      const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
      lastTs = ts;

      const targetMood = SPICE_MOODS[moodRef.current];
      const lerpFactor = Math.min(1, dt * 6);

      motionState.speed += (targetMood.waveSpeed - motionState.speed) * lerpFactor;
      motionState.amp += (targetMood.waveAmp - motionState.amp) * lerpFactor;

      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 8);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 8);
      pointer.active += (pointer.tActive - pointer.active) * Math.min(1, dt * 5);

      phase += dt * motionState.speed;
      drawFrame();
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (destroyed || reducedMotion || document.hidden || rafId) return;
      rafId = requestAnimationFrame(tick);
    }

    function handlePointerMove(event: PointerEvent) {
      if (!host || reducedMotion) return;
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.tx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      pointer.ty = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      pointer.tActive = 1;
    }

    function handlePointerLeave() {
      pointer.tActive = 0;
    }

    function handleMotionChange(event: MediaQueryListEvent) {
      reducedMotion = event.matches;
      if (reducedMotion) {
        stopLoop();
        pointer.tActive = 0;
        pointer.active = 0;
        drawFrame();
      } else {
        startLoop();
      }
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    }

    const observer = new ResizeObserver(resize);
    observer.observe(host);

    host.addEventListener("pointermove", handlePointerMove, { passive: true });
    host.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    mediaQuery.addEventListener("change", handleMotionChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    resize();
    if (!reducedMotion) {
      startLoop();
    }

    return () => {
      destroyed = true;
      stopLoop();
      observer.disconnect();
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerleave", handlePointerLeave);
      mediaQuery.removeEventListener("change", handleMotionChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

export function LaCantaRanaSite() {
  const idPrefix = useId();
  const nameInputId = `${idPrefix}-diner-name`;
  const phoneInputId = `${idPrefix}-diner-phone`;
  const heroBandRef = useRef<HTMLDivElement | null>(null);

  // Scroll-progress hairline bar under sticky header
  const { scrollYProgress } = useScroll();
  const scrollScaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  // Header mobile drawer
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Carta Marina filters + synced Superlist spice mood
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("Todo");
  const [activeSpice, setActiveSpice] = useState<SpiceFilter>("Todos");
  const [spiceMood, setSpiceMood] = useState<SpiceLevel>("Picante");
  const moodMeta = SPICE_MOODS[spiceMood];

  // Mesa Criolla estimator
  const [tableItems, setTableItems] = useState<TableItem[]>(INITIAL_TABLE);
  const [diners, setDiners] = useState<number>(4);

  // Cola Virtual waitlist
  const [dinerName, setDinerName] = useState<string>("");
  const [partySize, setPartySize] = useState<PartySizeOption>("4");
  const [seating, setSeating] = useState<SeatingOption>("Salón principal");
  const [phone, setPhone] = useState<string>("");
  const [formError, setFormError] = useState<string>("");
  const [issuedCount, setIssuedCount] = useState<number>(0);
  const [ticket, setTicket] = useState<QueueTicket | null>(null);
  const [ticketStatus, setTicketStatus] = useState<TicketStatus>("waiting");
  const [simulatedAhead, setSimulatedAhead] = useState<number>(0);

  const dishMap = useMemo(() => {
    const map = new Map<string, Dish>();
    for (const dish of MENU_DISHES) {
      map.set(dish.id, dish);
    }
    return map;
  }, []);

  const qtyByDishId = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of tableItems) {
      map.set(item.dishId, item.qty);
    }
    return map;
  }, [tableItems]);

  const spiceCounts = useMemo<Record<SpiceLevel, number>>(() => {
    const counts: Record<SpiceLevel, number> = {
      Suave: 0,
      Picante: 0,
      Bravo: 0,
    };
    for (const dish of MENU_DISHES) {
      counts[dish.spice] += 1;
    }
    return counts;
  }, []);

  const filteredDishes = useMemo(() => {
    return MENU_DISHES.filter((dish) => {
      const matchCategory =
        activeCategory === "Todo" || dish.category === activeCategory;
      const matchSpice =
        activeSpice === "Todos" || dish.spice === activeSpice;
      return matchCategory && matchSpice;
    });
  }, [activeCategory, activeSpice]);

  const tableSummary = useMemo(() => {
    let total = 0;
    let totalUnits = 0;
    let coldSubtotal = 0;
    let hotSubtotal = 0;
    let drinksSubtotal = 0;
    let hasJalea = false;
    let hasCebiche = false;
    let hasDrink = false;

    for (const item of tableItems) {
      const dish = dishMap.get(item.dishId);
      if (!dish) continue;
      const lineTotal = dish.price * item.qty;
      total += lineTotal;
      totalUnits += item.qty;

      if (dish.category === "Cebiches" || dish.category === "Tiraditos") {
        coldSubtotal += lineTotal;
      } else if (dish.category === "Calientes") {
        hotSubtotal += lineTotal;
      } else {
        drinksSubtotal += lineTotal;
      }

      if (dish.id === "jalea-mixta") hasJalea = true;
      if (dish.category === "Cebiches") hasCebiche = true;
      if (dish.category === "Para brindar") hasDrink = true;
    }

    const perPerson = diners > 0 ? total / diners : 0;

    return {
      total,
      totalUnits,
      coldSubtotal,
      hotSubtotal,
      drinksSubtotal,
      perPerson,
      hasJalea,
      hasCebiche,
      hasDrink,
    };
  }, [tableItems, dishMap, diners]);

  const pairingTip = useMemo((): {
    headline: string;
    detail: string;
    suggestedDishId: string | null;
    ctaLabel: string | null;
  } => {
    if (tableItems.length === 0) {
      return {
        headline: "Arranca con pesca fresca",
        detail:
          "Ideal sumar 1 Jalea Mixta al centro y acompañar con un cebiche bravo.",
        suggestedDishId: "jalea-mixta",
        ctaLabel: "+ Sumar Jalea Mixta",
      };
    }

    if (!tableSummary.hasJalea && diners >= 3) {
      return {
        headline: "Ideal sumar 1 Jalea Mixta al centro",
        detail: `Para ${diners} personas, una fuente crocante redondea la mesa y equilibra los fríos.`,
        suggestedDishId: "jalea-mixta",
        ctaLabel: "+ Sumar Jalea Mixta",
      };
    }

    if (!tableSummary.hasDrink) {
      return {
        headline: "Falta el brindis helado",
        detail:
          "Para bajar el rocoto y el ají limo, un Chilcano de Pisco bien frío nunca falla.",
        suggestedDishId: "chilcano-pisco",
        ctaLabel: "+ Sumar Chilcano",
      };
    }

    if (!tableSummary.hasCebiche) {
      return {
        headline: "La mesa pide el clásico",
        detail:
          "Suma 1 Cebiche La Canta Rana para sentir el limón piurano de Calle Génova.",
        suggestedDishId: "cebiche-canta-rana",
        ctaLabel: "+ Sumar Cebiche",
      };
    }

    if (tableSummary.totalUnits < Math.max(2, Math.ceil(diners * 0.75))) {
      return {
        headline: "Suma un caliente para compartir",
        detail: `Con ${diners} en mesa, un Arroz con Mariscos al centro evita que falte sobremesa.`,
        suggestedDishId: "arroz-con-mariscos",
        ctaLabel: "+ Sumar Arroz",
      };
    }

    return {
      headline: "Mesa criolla bien armada",
      detail: `Buen equilibrio entre fríos, calientes y brindis para ${diners} ${
        diners === 1 ? "persona" : "personas"
      }.`,
      suggestedDishId: null,
      ctaLabel: null,
    };
  }, [tableItems.length, tableSummary, diners]);

  const previewWait = useMemo(
    () => calculateWaitMetrics(partySize, seating, issuedCount),
    [partySize, seating, issuedCount]
  );

  function addDish(dishId: string) {
    setTableItems((prev) => {
      const existing = prev.find((item) => item.dishId === dishId);
      if (existing) {
        return prev.map((item) =>
          item.dishId === dishId ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { dishId, qty: 1 }];
    });
  }

  function decrementDish(dishId: string) {
    setTableItems((prev) => {
      const existing = prev.find((item) => item.dishId === dishId);
      if (!existing) return prev;
      if (existing.qty <= 1) {
        return prev.filter((item) => item.dishId !== dishId);
      }
      return prev.map((item) =>
        item.dishId === dishId ? { ...item, qty: item.qty - 1 } : item
      );
    });
  }

  function removeDish(dishId: string) {
    setTableItems((prev) => prev.filter((item) => item.dishId !== dishId));
  }

  function clearTable() {
    setTableItems([]);
  }

  function loadClassicPreset() {
    setTableItems(PRESET_CLASSIC_TABLE);
    setDiners(4);
  }

  function handleSyncToWaitlist() {
    setPartySize(mapDinersToPartyOption(diners));
    if (diners >= 6 && seating === "Barra") {
      setSeating("Salón principal");
    }
    const target = document.getElementById("espera");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }

  function handleSelectMood(mood: SpiceLevel) {
    setSpiceMood(mood);
    setActiveSpice(mood);
  }

  function handleSelectSpiceFilter(spice: SpiceFilter) {
    setActiveSpice(spice);
    if (spice !== "Todos") {
      setSpiceMood(spice);
    }
  }

  function handleResetFilters() {
    setActiveCategory("Todo");
    setActiveSpice("Todos");
  }

  function handleWaitlistSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedName = dinerName.trim();
    const numericPhone = phone.replace(/\D/g, "");

    if (cleanedName.length < 2) {
      setFormError("Escribe tu nombre para llamarte cuando se libere mesa.");
      return;
    }

    if (numericPhone.length < 7) {
      setFormError(
        "Ingresa un número válido (mínimo 7 dígitos) para avisarte."
      );
      return;
    }

    setFormError("");
    const metrics = calculateWaitMetrics(partySize, seating, issuedCount);
    const ticketNumber = 14 + issuedCount;
    const generated: QueueTicket = {
      code: `#CR-${ticketNumber}`,
      dinerName: cleanedName,
      partySize,
      seating,
      phone: phone.trim(),
      estimatedWait: metrics.estimatedWait,
      partiesAhead: metrics.partiesAhead,
      mesaTotal: tableSummary.totalUnits > 0 ? tableSummary.total : null,
      mesaPerPerson:
        tableSummary.totalUnits > 0 ? tableSummary.perPerson : null,
    };

    setTicket(generated);
    setSimulatedAhead(metrics.partiesAhead);
    setTicketStatus("waiting");
    setIssuedCount((prev) => prev + 1);
  }

  function handleAdvanceQueue() {
    if (!ticket) return;
    if (simulatedAhead > 2) {
      setSimulatedAhead((prev) => prev - 1);
      setTicketStatus("waiting");
    } else if (simulatedAhead === 2 || simulatedAhead === 1) {
      setSimulatedAhead(0);
      setTicketStatus("soon");
    } else {
      setTicketStatus("ready");
    }
  }

  function handleResetTicket() {
    setTicket(null);
    setTicketStatus("waiting");
    setFormError("");
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  const suggestedDishId = pairingTip.suggestedDishId;

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={FONT_BODY}
        className="min-h-screen w-full overflow-x-clip bg-[#0F4C81] text-[#08243E] selection:bg-[#F6C731] selection:text-[#08243E]"
      >
        {/* 1. HEADER — Deep Navy Bauhaus Bar */}
        <header className="sticky top-0 z-40 w-full bg-[#08243E] text-[#FFFFFF]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
            <a
              href="#inicio"
              onClick={closeMobileMenu}
              className="flex min-w-0 shrink items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F6C731]"
            >
              <BauhausMark />
              <div className="flex min-w-0 flex-col leading-none">
                <span
                  style={FONT_DISPLAY}
                  className="truncate text-[14px] uppercase tracking-[-0.02em] text-[#FFFFFF] sm:text-xl"
                >
                  LA CANTA RANA
                </span>
                <span className="mt-1 flex items-center gap-1.5">
                  <span
                    style={FONT_MONO}
                    className="inline-flex items-center bg-[#F6C731] px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-[0.1em] text-[#08243E] sm:text-[10px]"
                  >
                    GÉNOVA 101
                  </span>
                  <span
                    style={FONT_MONO}
                    className="hidden text-[10px] font-bold uppercase tracking-[0.12em] text-[#FFFFFF]/80 sm:inline"
                  >
                    Barranco · 1984
                  </span>
                </span>
              </div>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-7 lg:flex"
            >
              <a
                href="#carta"
                className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:text-[#F6C731]"
              >
                Carta
              </a>
              <a
                href="#mesa"
                className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:text-[#F6C731]"
              >
                <span>Mesa Criolla</span>
                <span
                  style={FONT_MONO}
                  className={`inline-flex min-w-[22px] items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none transition-colors ${
                    tableSummary.totalUnits > 0
                      ? "bg-[#E23D28] text-[#FFFFFF]"
                      : "bg-[#0F4C81] text-[#FFFFFF]/70"
                  }`}
                >
                  {tableSummary.totalUnits}
                </span>
              </a>
              <a
                href="#espera"
                className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:text-[#F6C731]"
              >
                Espera
              </a>
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <a
                href="#mesa"
                className="inline-flex items-center gap-1.5 bg-[#0F4C81] px-2.5 py-2 text-[10px] font-bold uppercase tracking-[0.06em] text-[#FFFFFF] lg:hidden"
                aria-label={`Mesa criolla con ${tableSummary.totalUnits} ítems`}
              >
                <UtensilsCrossed className="h-3.5 w-3.5 text-[#F6C731]" aria-hidden="true" />
                <span style={FONT_MONO}>{tableSummary.totalUnits}</span>
              </a>

              <a
                href="#espera"
                onClick={closeMobileMenu}
                className="hidden items-center gap-2 bg-[#E23D28] px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#FFFFFF] shadow-[3px_3px_0_#F6C731] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none sm:inline-flex"
              >
                <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                Sacar turno
              </a>

              <button
                type="button"
                aria-expanded={mobileMenuOpen}
                aria-controls="lcr-mobile-nav"
                aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center bg-[#F6C731] text-[#08243E] shadow-[2px_2px_0_#E23D28] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none lg:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                id="lcr-mobile-nav"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: CARTEL_EASE }}
                className="border-t-2 border-[#0F4C81] bg-[#08243E] px-4 pb-5 pt-4 lg:hidden"
              >
                <div className="flex flex-col gap-2">
                  <a
                    href="#carta"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-between border-2 border-[#FFFFFF]/20 bg-[#0F4C81] px-4 py-3 text-sm font-extrabold uppercase tracking-[0.08em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#08243E]"
                  >
                    <span>01 · Carta Marina</span>
                    <ArrowRight className="h-4 w-4 text-[#F6C731]" aria-hidden="true" />
                  </a>
                  <a
                    href="#mesa"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-between border-2 border-[#08243E] bg-[#F6C731] px-4 py-3 text-sm font-extrabold uppercase tracking-[0.08em] text-[#08243E]"
                  >
                    <span className="flex items-center gap-2">
                      02 · Mesa Criolla
                      {tableSummary.totalUnits > 0 && (
                        <span
                          style={FONT_MONO}
                          className="bg-[#08243E] px-1.5 py-0.5 text-[10px] font-bold text-[#FFFFFF]"
                        >
                          {tableSummary.totalUnits} · {formatSoles(tableSummary.total)}
                        </span>
                      )}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#espera"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-between bg-[#E23D28] px-4 py-3.5 text-sm font-extrabold uppercase tracking-[0.08em] text-[#FFFFFF]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Ticket className="h-4 w-4" aria-hidden="true" />
                      03 · Cola Virtual Génova 101
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
                <p
                  style={FONT_MONO}
                  className="mt-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#F6C731]"
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Calle Génova 101 · Mar–Dom · 11:00–17:00
                </p>
              </motion.div>
            )}
          </AnimatePresence>
          {/* Thin Ají Limo Scroll-Progress Bar */}
          <div
            aria-hidden="true"
            className="relative h-[3px] w-full bg-[#F6C731]/25"
          >
            <motion.div
              style={{ scaleX: scrollScaleX }}
              className="h-full w-full origin-left bg-[#F6C731]"
            />
          </div>
        </header>

        {/* 2. HERO — Vibrant Pacific Blue Full-Impact Poster */}
        <section
          id="inicio"
          className="relative overflow-x-clip bg-[#0F4C81] text-[#FFFFFF]"
        >
          <div ref={heroBandRef} className="relative overflow-hidden">
            {/* 60fps Pacific Coastal Wave Canvas (DPR-scaled, pointer-responsive) */}
            <PacificWaveCanvas containerRef={heroBandRef} mood={spiceMood} />

            {/* Decorative Bauhaus Poster Geometry */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#08243E]/45 sm:h-96 sm:w-96"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-12 -left-16 h-40 w-40 rounded-full border-[18px] border-[#F6C731]/20 sm:h-56 sm:w-56"
            />
            <motion.div
              aria-hidden="true"
              animate={{ backgroundColor: moodMeta.accentHex }}
              transition={{ duration: 0.35, ease: CARTEL_EASE }}
              className="pointer-events-none absolute bottom-14 right-[8%] hidden h-16 w-16 lg:block"
            />

            <div className="relative z-10 mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-12 lg:px-8 lg:pb-20 lg:pt-16">
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
                {/* Left Cartel Headline */}
                <div className="lg:col-span-7">
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: CARTEL_EASE }}
                    className="mb-5 flex flex-wrap items-center gap-2"
                  >
                    <span
                      style={FONT_MONO}
                      className="inline-flex items-center gap-1.5 bg-[#F6C731] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#08243E] shadow-[3px_3px_0_#08243E] sm:text-[11px]"
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Calle Génova 101 · Barranco
                    </span>
                    <span
                      style={FONT_MONO}
                      className="bg-[#E23D28] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#FFFFFF] shadow-[3px_3px_0_#08243E] sm:text-[11px]"
                    >
                      Cebichería de culto
                    </span>
                  </motion.div>

                  <motion.h1
                    style={FONT_DISPLAY}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.52, delay: 0.06, ease: CARTEL_EASE }}
                    className="break-words text-[2.5rem] uppercase leading-[0.89] tracking-[-0.03em] text-[#FFFFFF] sm:text-[4rem] lg:text-[4.55rem] xl:text-[5.35rem]"
                  >
                    <span className="block">LIMÓN,</span>
                    <span className="mt-1 block">
                      <span className="relative inline-block text-[#F6C731]">
                        AJÍ
                        <motion.span
                          aria-hidden="true"
                          animate={{ backgroundColor: moodMeta.underlineHex }}
                          transition={{ duration: 0.3, ease: CARTEL_EASE }}
                          className="absolute -bottom-1 left-0 h-2 w-full sm:h-2.5"
                        />
                      </span>{" "}
                      <span className="text-[#FFFFFF]">Y</span>
                    </span>
                    <span className="mt-1 block text-[#F6C731]">BARRANCO</span>
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.48, delay: 0.14, ease: CARTEL_EASE }}
                    className="mt-6 max-w-[52ch] text-base font-medium leading-relaxed text-[#FFFFFF]/90 sm:text-lg"
                  >
                    Más de cuatro décadas frente a la esquina de Calle Génova
                    sirviendo pesca recién desembarcada, leche de tigre brava y
                    fuentes generosas con pisco bien helado.
                  </motion.p>

                  {/* Primary Cartel CTAs */}
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.48, delay: 0.2, ease: CARTEL_EASE }}
                    className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
                  >
                    <motion.a
                      href="#carta"
                      whileHover={{ x: -2, y: -2 }}
                      whileTap={{ x: 2, y: 2 }}
                      transition={CARTEL_SPRING}
                      className="inline-flex items-center justify-center gap-2.5 border-2 border-[#08243E] bg-[#F6C731] px-6 py-4 text-sm font-extrabold uppercase tracking-[0.09em] text-[#08243E] shadow-[5px_5px_0_#E23D28] transition-colors hover:bg-[#FFFFFF]"
                    >
                      <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
                      Ver Carta Marina
                    </motion.a>
                    <motion.a
                      href="#mesa"
                      whileHover={{ x: -2, y: -2 }}
                      whileTap={{ x: 2, y: 2 }}
                      transition={CARTEL_SPRING}
                      className="inline-flex items-center justify-center gap-2.5 border-2 border-[#08243E] bg-[#FFFFFF] px-6 py-4 text-sm font-extrabold uppercase tracking-[0.09em] text-[#08243E] shadow-[5px_5px_0_#08243E] transition-colors hover:bg-[#F6C731]"
                    >
                      <span>Armar mi mesa</span>
                      {tableSummary.totalUnits > 0 ? (
                        <span
                          style={FONT_MONO}
                          className="bg-[#E23D28] px-2 py-0.5 text-[11px] font-bold text-[#FFFFFF]"
                        >
                          {formatSoles(tableSummary.total)}
                        </span>
                      ) : (
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      )}
                    </motion.a>
                  </motion.div>

                  {/* Superlist-Style Spice Mood Shifter */}
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.48, delay: 0.24, ease: CARTEL_EASE }}
                    className="mt-6 max-w-xl border-[3px] border-[#08243E] bg-[#08243E] text-[#FFFFFF] shadow-[5px_5px_0_#08243E]"
                  >
                    <motion.div
                      aria-hidden="true"
                      animate={{ backgroundColor: moodMeta.accentHex }}
                      transition={{ duration: 0.3, ease: CARTEL_EASE }}
                      className="h-1.5 w-full"
                    />
                    <div className="p-3.5 sm:p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          style={FONT_MONO}
                          className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#FFFFFF]/80"
                        >
                          <Flame
                            className="h-3.5 w-3.5"
                            style={{ color: moodMeta.accentHex }}
                            aria-hidden="true"
                          />
                          Mood de ají en mesa
                        </span>
                        <motion.span
                          style={FONT_MONO}
                          animate={{
                            backgroundColor: moodMeta.accentHex,
                            color: moodMeta.accentTextHex,
                          }}
                          transition={{ duration: 0.28, ease: CARTEL_EASE }}
                          className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.09em]"
                        >
                          {moodMeta.shortTag}
                        </motion.span>
                      </div>

                      <div
                        role="group"
                        aria-label="Selector de nivel de ají"
                        className="mt-3 grid grid-cols-3 gap-1.5 border-2 border-[#FFFFFF]/15 bg-[#061A2E] p-1"
                      >
                        {SPICE_MOOD_ORDER.map((mood) => {
                          const option = SPICE_MOODS[mood];
                          const isSelected = spiceMood === mood;
                          return (
                            <button
                              key={mood}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => handleSelectMood(mood)}
                              className="relative flex items-center justify-center gap-1.5 px-2 py-2 text-[11px] font-extrabold uppercase tracking-[0.07em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF] sm:px-3 sm:py-2.5 sm:text-xs"
                            >
                              {isSelected && (
                                <motion.span
                                  layoutId="lcr-hero-mood-pill"
                                  transition={MOOD_SPRING}
                                  animate={{
                                    backgroundColor: option.accentHex,
                                  }}
                                  className="absolute inset-0 z-0 border border-[#08243E]"
                                />
                              )}
                              <span
                                className={`relative z-10 inline-flex items-center gap-0.5 transition-colors duration-200 ${
                                  isSelected
                                    ? option.id === "Bravo"
                                      ? "text-[#FFFFFF]"
                                      : "text-[#08243E]"
                                    : "text-[#FFFFFF]/75 hover:text-[#FFFFFF]"
                                }`}
                              >
                                <span
                                  className="mr-0.5 inline-flex items-center gap-0.5"
                                  aria-hidden="true"
                                >
                                  {Array.from({ length: option.dots }).map(
                                    (_, idx) => (
                                      <span
                                        key={idx}
                                        className="h-1.5 w-1.5 rounded-full"
                                        style={{
                                          backgroundColor: isSelected
                                            ? option.accentTextHex
                                            : option.accentHex,
                                        }}
                                      />
                                    )
                                  )}
                                </span>
                                {option.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0 flex-1" aria-live="polite">
                          <AnimatePresence mode="wait">
                            <motion.p
                              key={spiceMood}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{ duration: 0.2, ease: CARTEL_EASE }}
                              className="text-xs font-bold leading-snug text-[#FFFFFF] sm:text-sm"
                            >
                              “{moodMeta.callout}”
                            </motion.p>
                          </AnimatePresence>
                        </div>
                        <a
                          href="#carta"
                          style={FONT_MONO}
                          className="inline-flex shrink-0 items-center gap-1 text-[10px] font-bold uppercase tracking-[0.09em] text-[#FFFFFF] underline decoration-2 underline-offset-4 transition-colors hover:text-[#F6C731]"
                        >
                          Ver {spiceCounts[spiceMood]} opciones
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </motion.div>

                  {/* Quick KPI Stamps */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3, ease: CARTEL_EASE }}
                    className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
                  >
                    <div className="border-2 border-[#08243E] bg-[#FFFFFF] p-4 text-[#08243E] shadow-[4px_4px_0_#08243E]">
                      <p
                        style={FONT_MONO}
                        className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#0F4C81]"
                      >
                        Esquina clásica
                      </p>
                      <p
                        style={FONT_DISPLAY}
                        className="mt-1 text-3xl leading-none text-[#08243E]"
                      >
                        1984
                      </p>
                      <p className="mt-1.5 text-xs font-semibold text-[#08243E]/75">
                        Tradición en Barranco
                      </p>
                    </div>

                    <div className="border-2 border-[#08243E] bg-[#F6C731] p-4 text-[#08243E] shadow-[4px_4px_0_#08243E]">
                      <p
                        style={FONT_MONO}
                        className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#08243E]"
                      >
                        Escala de rocoto
                      </p>
                      <p
                        style={FONT_DISPLAY}
                        className="mt-1 text-[1.45rem] leading-tight text-[#08243E]"
                      >
                        3 niveles de ají
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#08243E]/85">
                        Suave · Picante · Bravo
                      </p>
                    </div>

                    <div className="border-2 border-[#08243E] bg-[#E23D28] p-4 text-[#FFFFFF] shadow-[4px_4px_0_#08243E]">
                      <p
                        style={FONT_MONO}
                        className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#F6C731]"
                      >
                        Mediodía marino
                      </p>
                      <p
                        style={FONT_DISPLAY}
                        className="mt-1 text-3xl leading-none text-[#FFFFFF]"
                      >
                        11–17h
                      </p>
                      <p className="mt-1.5 text-xs font-semibold text-[#FFFFFF]/90">
                        Martes a domingo
                      </p>
                    </div>
                  </motion.div>
                </div>

                {/* Right Tilted Framed Poster Card */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, rotate: -1 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ duration: 0.6, delay: 0.12, ease: CARTEL_EASE }}
                  className="relative px-2 pb-3 pt-4 sm:px-4 lg:col-span-5"
                >
                  <div className="relative mx-auto max-w-md lg:max-w-none">
                    {/* Bauhaus Floating Seal */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-2 -top-5 z-20 flex h-20 w-20 -rotate-12 flex-col items-center justify-center rounded-full border-[3px] border-[#08243E] bg-[#F6C731] text-center leading-none text-[#08243E] shadow-[4px_4px_0_#08243E] sm:-right-4 sm:-top-6 sm:h-24 sm:w-24"
                    >
                      <span
                        style={FONT_DISPLAY}
                        className="text-sm uppercase sm:text-base"
                      >
                        100%
                      </span>
                      <span
                        style={FONT_MONO}
                        className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.06em] sm:text-[10px]"
                      >
                        Pesca del día
                      </span>
                    </div>

                    <figure className="relative border-[3px] border-[#08243E] bg-[#FFFFFF] p-3 text-[#08243E] shadow-[10px_10px_0_#E23D28] transition-transform duration-300 sm:rotate-[2deg] sm:p-4 sm:hover:rotate-0">
                      <div className="relative overflow-hidden border-[3px] border-[#08243E] bg-[#08243E]">
                        <img
                          src="/images/projects/la-canta-rana.webp"
                          alt="Cebiche fresco recién preparado bajo el sol en La Canta Rana, Barranco"
                          className="aspect-[4/3] w-full object-cover object-center sm:aspect-[4/4.35]"
                        />
                        <motion.span
                          style={FONT_MONO}
                          animate={{
                            backgroundColor: moodMeta.accentHex,
                            color: moodMeta.accentTextHex,
                          }}
                          transition={{ duration: 0.3, ease: CARTEL_EASE }}
                          className="absolute bottom-3 left-3 border-2 border-[#08243E] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] shadow-[3px_3px_0_#08243E]"
                        >
                          Ají limo &amp; rocoto · {moodMeta.label}
                        </motion.span>
                      </div>

                      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 bg-[#08243E] px-3.5 py-2.5 text-[#FFFFFF]">
                        <span
                          style={FONT_MONO}
                          className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#F6C731]"
                        >
                          Edición Cartel · Barranco
                        </span>
                        <span
                          style={FONT_MONO}
                          className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]"
                        >
                          N.º 101
                        </span>
                      </figcaption>
                    </figure>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Full-width #F6C731 Coastal Marquee Ticker */}
          <div className="w-full overflow-hidden border-y-[3px] border-[#08243E] bg-[#F6C731] py-3 text-[#08243E]">
            <motion.div
              className="flex w-max whitespace-nowrap"
              animate={{ x: ["0%", "-50%"] }}
              transition={{
                duration: 28,
                ease: "linear",
                repeat: Infinity,
              }}
            >
              {TICKER_ITEMS.map((item, idx) => (
                <span
                  key={idx}
                  style={FONT_DISPLAY}
                  className="pr-4 text-sm uppercase tracking-[0.06em] text-[#08243E] sm:text-base"
                >
                  {item}
                </span>
              ))}
            </motion.div>
          </div>
        </section>

        {/* 3. CARTA MARINA — High-Contrast White & Pacific Blue */}
        <section
          id="carta"
          className="relative border-b-[3px] border-[#08243E] bg-[#FFFFFF] py-14 text-[#08243E] sm:py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: CARTEL_EASE }}
              className="flex flex-col justify-between gap-6 border-b-[3px] border-[#08243E] pb-7 md:flex-row md:items-end"
            >
              <div className="flex items-start gap-4">
                <span
                  style={FONT_DISPLAY}
                  aria-hidden="true"
                  className="hidden h-16 w-16 shrink-0 items-center justify-center border-[3px] border-[#08243E] bg-[#E23D28] text-2xl text-[#FFFFFF] shadow-[4px_4px_0_#08243E] sm:inline-flex"
                >
                  01
                </span>
                <div>
                  <p
                    style={FONT_MONO}
                    className="inline-block bg-[#0F4C81] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFFFFF] sm:text-[11px]"
                  >
                    01 · Carta Marina
                  </p>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-2.5 break-words text-[2rem] uppercase leading-[0.94] tracking-[-0.025em] text-[#08243E] sm:text-4xl lg:text-[3.1rem]"
                  >
                    Elige tu plato y{" "}
                    <span className="text-[#0F4C81]">nivel de ají</span>
                  </h2>
                </div>
              </div>
              <p className="max-w-[40ch] text-sm font-medium leading-relaxed text-[#08243E]/80">
                Precios en soles (
                <span style={FONT_MONO} className="font-bold text-[#0F4C81]">
                  S/
                </span>
                ). Toca{" "}
                <strong className="font-extrabold text-[#E23D28]">+</strong>{" "}
                para sumar directo a tu mesa criolla y repartir la cuenta.
              </p>
            </motion.div>

            {/* Bauhaus Dual Filter Control Board */}
            <div className="mt-7 overflow-hidden border-[3px] border-[#08243E] shadow-[6px_6px_0_#08243E]">
              {/* Top Pacific Blue Category Strip */}
              <div className="bg-[#0F4C81] p-4 sm:p-5">
                <p
                  style={FONT_MONO}
                  className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6C731]"
                >
                  Categoría marina
                </p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_FILTERS.map((cat) => {
                    const isActive = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActiveCategory(cat)}
                        className={`border-2 px-3.5 py-2 text-xs font-extrabold uppercase tracking-[0.07em] transition-all ${
                          isActive
                            ? "border-[#08243E] bg-[#F6C731] text-[#08243E] shadow-[3px_3px_0_#08243E]"
                            : "border-[#FFFFFF]/40 bg-[#08243E]/35 text-[#FFFFFF] hover:border-[#F6C731] hover:bg-[#08243E]"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Crisp White Spice Strip */}
              <div className="border-t-[3px] border-[#08243E] bg-[#FFFFFF]">
                <motion.div
                  aria-hidden="true"
                  animate={{ backgroundColor: moodMeta.accentHex }}
                  transition={{ duration: 0.3, ease: CARTEL_EASE }}
                  className="h-1.5 w-full"
                />
                <div className="p-4 sm:p-5">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div>
                      <div className="mb-2.5 flex flex-wrap items-center gap-2">
                        <p
                          style={FONT_MONO}
                          className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#08243E]"
                        >
                          <Flame
                            className="h-3.5 w-3.5"
                            style={{ color: moodMeta.accentHex === "#F6C731" ? "#E23D28" : moodMeta.accentHex }}
                            aria-hidden="true"
                          />
                          Nivel de ají
                        </p>
                        <AnimatePresence mode="wait">
                          <motion.span
                            key={spiceMood}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.18, ease: CARTEL_EASE }}
                            className="text-[11px] font-bold text-[#0F4C81]"
                          >
                            · “{moodMeta.callout}”
                          </motion.span>
                        </AnimatePresence>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {SPICE_FILTERS.map((spice) => {
                          const isActive = activeSpice === spice;
                          const pillColor =
                            spice === "Bravo"
                              ? "#E23D28"
                              : spice === "Picante"
                                ? "#F6C731"
                                : spice === "Suave"
                                  ? "#38BDF8"
                                  : "#08243E";
                          const activeTextClass =
                            spice === "Bravo" || spice === "Todos"
                              ? "text-[#FFFFFF]"
                              : "text-[#08243E]";
                          const activeShadowClass =
                            spice === "Todos"
                              ? "shadow-[3px_3px_0_#F6C731]"
                              : "shadow-[3px_3px_0_#08243E]";
                          const dotCount =
                            spice === "Bravo"
                              ? 3
                              : spice === "Picante"
                                ? 2
                                : spice === "Suave"
                                  ? 1
                                  : 0;

                          return (
                            <motion.button
                              key={spice}
                              type="button"
                              aria-pressed={isActive}
                              whileTap={{ scale: 0.96 }}
                              transition={CARTEL_SPRING}
                              onClick={() => handleSelectSpiceFilter(spice)}
                              className={`relative inline-flex items-center gap-1.5 border-2 border-[#08243E] px-3.5 py-2 text-xs font-extrabold uppercase tracking-[0.07em] transition-colors ${
                                isActive
                                  ? activeTextClass
                                  : "bg-[#FFFFFF] text-[#08243E] hover:bg-[#F6C731]/25"
                              }`}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId="lcr-carta-spice-pill"
                                  transition={MOOD_SPRING}
                                  animate={{ backgroundColor: pillColor }}
                                  className={`absolute inset-0 z-0 ${activeShadowClass}`}
                                />
                              )}
                              <span className="relative z-10 inline-flex items-center gap-1.5">
                                {dotCount > 0 && (
                                  <span
                                    className="inline-flex items-center gap-0.5"
                                    aria-hidden="true"
                                  >
                                    {Array.from({ length: dotCount }).map(
                                      (_, idx) => (
                                        <span
                                          key={idx}
                                          className={`h-2 w-2 rounded-full border border-current ${
                                            isActive
                                              ? "bg-current"
                                              : spice === "Bravo"
                                                ? "border-[#E23D28] bg-[#E23D28]"
                                                : spice === "Picante"
                                                  ? "border-[#08243E] bg-[#F6C731]"
                                                  : "border-[#08243E] bg-[#38BDF8]"
                                          }`}
                                        />
                                      )
                                    )}
                                  </span>
                                )}
                                {spice}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Live Filter Count & Table Shortcut */}
                    <div className="flex flex-wrap items-center gap-3 border-t-2 border-[#08243E]/15 pt-3 lg:border-t-0 lg:pt-0">
                      <p
                        style={FONT_MONO}
                        className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#08243E]"
                      >
                        Mostrando {filteredDishes.length} de {MENU_DISHES.length}{" "}
                        opciones
                      </p>
                      {(activeCategory !== "Todo" || activeSpice !== "Todos") && (
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#E23D28] underline decoration-2 underline-offset-4 hover:text-[#08243E]"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          Limpiar
                        </button>
                      )}
                      {tableSummary.totalUnits > 0 && (
                        <a
                          href="#mesa"
                          style={FONT_MONO}
                          className="inline-flex items-center gap-1.5 border-2 border-[#08243E] bg-[#F6C731] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#08243E] shadow-[2px_2px_0_#08243E] transition-colors hover:bg-[#08243E] hover:text-[#F6C731]"
                        >
                          Mesa: {tableSummary.totalUnits} ·{" "}
                          {formatSoles(tableSummary.total)} ↓
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Dishes Grid */}
            <AnimatePresence mode="wait">
              {filteredDishes.length === 0 ? (
                <motion.div
                  key="empty-dishes"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25, ease: CARTEL_EASE }}
                  className="mt-8 border-[3px] border-[#08243E] bg-[#0F4C81] p-8 text-center text-[#FFFFFF] shadow-[6px_6px_0_#F6C731]"
                >
                  <GlassWater
                    className="mx-auto h-10 w-10 text-[#F6C731]"
                    aria-hidden="true"
                  />
                  <h3
                    style={FONT_DISPLAY}
                    className="mt-3 text-2xl uppercase text-[#FFFFFF]"
                  >
                    Sin coincidencias en esa combinación
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm font-medium text-[#FFFFFF]/85">
                    No tenemos opciones de nivel{" "}
                    <strong className="text-[#F6C731]">{activeSpice}</strong> en{" "}
                    <strong className="text-[#F6C731]">{activeCategory}</strong>
                    .{" "}
                    {activeCategory === "Para brindar"
                      ? "Para brindar servimos bebidas heladas sin picante."
                      : "Prueba cambiando el nivel de ají o la categoría para ver toda la carta."}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-6 inline-flex items-center gap-2 border-2 border-[#08243E] bg-[#F6C731] px-5 py-3 text-xs font-extrabold uppercase tracking-[0.09em] text-[#08243E] shadow-[4px_4px_0_#E23D28]"
                  >
                    Ver toda la carta
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  layout
                  key="dishes-grid"
                  className="relative mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
                >
                  <AnimatePresence mode="popLayout">
                  {filteredDishes.map((dish) => {
                    const qty = qtyByDishId.get(dish.id) ?? 0;
                    const headerStyle = getDishHeaderStyle(dish);

                    return (
                      <motion.article
                        layout
                        key={dish.id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        whileHover={{ x: -3, y: -3 }}
                        transition={CARTEL_SPRING}
                        className={`flex flex-col border-[3px] border-[#08243E] bg-[#FFFFFF] transition-shadow ${
                          qty > 0
                            ? "shadow-[6px_6px_0_#F6C731]"
                            : "hover:shadow-[6px_6px_0_#0F4C81]"
                        }`}
                      >
                        {/* Spice-Coded Color-Block Header */}
                        <div
                          className={`flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[#08243E] px-4 py-2.5 ${headerStyle.bgClass} ${headerStyle.textClass}`}
                        >
                          <span
                            style={FONT_MONO}
                            className="text-[10px] font-bold uppercase tracking-[0.14em]"
                          >
                            {dish.category}
                          </span>
                          <SpiceBadge
                            dots={dish.spiceDots}
                            label={dish.spiceLabel}
                            tone={headerStyle.dotTone}
                          />
                        </div>

                        {/* Card Body */}
                        <div className="flex flex-1 flex-col p-5">
                          <div className="flex items-start justify-between gap-3">
                            <h3
                              style={FONT_DISPLAY}
                              className="text-xl uppercase leading-[1.08] text-[#08243E]"
                            >
                              {dish.name}
                            </h3>
                            <span
                              style={FONT_MONO}
                              className="shrink-0 bg-[#08243E] px-2.5 py-1 text-base font-bold tabular-nums text-[#F6C731]"
                            >
                              S/ {dish.price}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {dish.signature && (
                              <span
                                style={FONT_MONO}
                                className="bg-[#E23D28] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]"
                              >
                                Clásico
                              </span>
                            )}
                            {dish.shareable && (
                              <span
                                style={FONT_MONO}
                                className="border-[1.5px] border-[#08243E] bg-[#F6C731] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#08243E]"
                              >
                                Para compartir
                              </span>
                            )}
                            <span
                              style={FONT_MONO}
                              className="border-[1.5px] border-[#08243E]/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.05em] text-[#0F4C81]"
                            >
                              {dish.portionNote}
                            </span>
                          </div>

                          <p className="mt-3.5 flex-1 text-sm font-medium leading-relaxed text-[#08243E]/80">
                            {dish.description}
                          </p>

                          {/* Action Row */}
                          <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-[#08243E]/15 pt-4">
                            {qty === 0 ? (
                              <>
                                <span
                                  style={FONT_MONO}
                                  className="text-[10px] font-bold uppercase tracking-[0.09em] text-[#0F4C81]"
                                >
                                  Sale al momento
                                </span>
                                <motion.button
                                  type="button"
                                  whileHover={{ x: -1, y: -1 }}
                                  whileTap={{ scale: 0.94 }}
                                  transition={CARTEL_SPRING}
                                  onClick={() => addDish(dish.id)}
                                  aria-label={`Agregar ${dish.name} a tu mesa`}
                                  className="inline-flex items-center gap-1.5 border-2 border-[#08243E] bg-[#0F4C81] px-3.5 py-2 text-xs font-extrabold uppercase tracking-[0.08em] text-[#FFFFFF] shadow-[3px_3px_0_#08243E] transition-colors hover:bg-[#E23D28]"
                                >
                                  <Plus
                                    className="h-4 w-4"
                                    strokeWidth={3}
                                    aria-hidden="true"
                                  />
                                  Mesa
                                </motion.button>
                              </>
                            ) : (
                              <>
                                <span
                                  style={FONT_MONO}
                                  className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#08243E]"
                                >
                                  <CheckIcon />
                                  En mesa ({qty})
                                </span>
                                <div className="inline-flex items-center border-2 border-[#08243E] bg-[#FFFFFF]">
                                  <button
                                    type="button"
                                    aria-label={`Quitar una unidad de ${dish.name}`}
                                    onClick={() => decrementDish(dish.id)}
                                    className="flex h-8 w-8 items-center justify-center border-r-2 border-[#08243E] text-[#08243E] transition-colors hover:bg-[#E23D28] hover:text-[#FFFFFF]"
                                  >
                                    <Minus
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                  </button>
                                  <span
                                    style={FONT_MONO}
                                    className="w-8 text-center text-xs font-bold tabular-nums text-[#08243E]"
                                  >
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`Sumar una unidad más de ${dish.name}`}
                                    onClick={() => addDish(dish.id)}
                                    className="flex h-8 w-8 items-center justify-center border-l-2 border-[#08243E] bg-[#F6C731] text-[#08243E] transition-colors hover:bg-[#08243E] hover:text-[#F6C731]"
                                  >
                                    <Plus
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* 4. ARMA TU MESA CRIOLLA — Bold Ají Limo Yellow Block */}
        <section
          id="mesa"
          className="relative overflow-x-clip border-b-[3px] border-[#08243E] bg-[#F6C731] py-14 text-[#08243E] sm:py-16 lg:py-20"
        >
          {/* Decorative Bauhaus Shapes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 top-16 hidden h-44 w-44 rounded-full bg-[#E23D28]/20 lg:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 -left-10 hidden h-28 w-28 bg-[#0F4C81]/20 lg:block"
          />

          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: CARTEL_EASE }}
              className="flex flex-col justify-between gap-6 border-b-[3px] border-[#08243E] pb-7 md:flex-row md:items-end"
            >
              <div className="flex items-start gap-4">
                <span
                  style={FONT_DISPLAY}
                  aria-hidden="true"
                  className="hidden h-16 w-16 shrink-0 items-center justify-center border-[3px] border-[#08243E] bg-[#0F4C81] text-2xl text-[#FFFFFF] shadow-[4px_4px_0_#08243E] sm:inline-flex"
                >
                  02
                </span>
                <div>
                  <p
                    style={FONT_MONO}
                    className="inline-block bg-[#08243E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6C731] sm:text-[11px]"
                  >
                    02 · Calculadora de Sobremesa
                  </p>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-2.5 break-words text-[2rem] uppercase leading-[0.94] tracking-[-0.025em] text-[#08243E] sm:text-4xl lg:text-[3.1rem]"
                  >
                    Arma tu mesa criolla
                  </h2>
                </div>
              </div>
              <p className="max-w-[42ch] text-sm font-bold leading-relaxed text-[#08243E]/85">
                Calcula al toque cuánto sale la cuenta completa en soles y
                cuánto toca por cabeza antes de llegar a Barranco.
              </p>
            </motion.div>

            <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Left: Selected Dishes Ledger */}
              <div className="overflow-hidden border-[3px] border-[#08243E] bg-[#FFFFFF] shadow-[6px_6px_0_#08243E] sm:shadow-[8px_8px_0_#08243E] lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#08243E] bg-[#08243E] px-4 py-3.5 text-[#FFFFFF] sm:px-5">
                  <div className="flex items-center gap-2">
                    <UtensilsCrossed
                      className="h-4 w-4 text-[#F6C731]"
                      aria-hidden="true"
                    />
                    <span
                      style={FONT_MONO}
                      className="text-xs font-bold uppercase tracking-[0.1em]"
                    >
                      Comanda · {tableSummary.totalUnits}{" "}
                      {tableSummary.totalUnits === 1 ? "ítem" : "ítems"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={loadClassicPreset}
                      style={FONT_MONO}
                      className="bg-[#F6C731] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#08243E] transition-colors hover:bg-[#FFFFFF]"
                    >
                      Mesa clásica (4)
                    </button>
                    {tableItems.length > 0 && (
                      <button
                        type="button"
                        onClick={clearTable}
                        style={FONT_MONO}
                        className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]/80 underline underline-offset-4 hover:text-[#F6C731]"
                      >
                        Vaciar
                      </button>
                    )}
                  </div>
                </div>

                {tableItems.length === 0 ? (
                  <div className="p-8 text-center">
                    <p
                      style={FONT_DISPLAY}
                      className="text-xl uppercase text-[#08243E]"
                    >
                      Tu mesa todavía está vacía
                    </p>
                    <p className="mx-auto mt-2 max-w-sm text-sm font-medium text-[#08243E]/75">
                      Agrega platos desde la Carta Marina o carga la combinación
                      favorita para cuatro amigos.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={loadClassicPreset}
                        className="border-2 border-[#08243E] bg-[#F6C731] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#08243E] shadow-[3px_3px_0_#08243E]"
                      >
                        Cargar mesa clásica
                      </button>
                      <a
                        href="#carta"
                        className="border-2 border-[#08243E] bg-[#0F4C81] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#FFFFFF]"
                      >
                        Explorar carta
                      </a>
                    </div>
                  </div>
                ) : (
                  <ul className="divide-y-2 divide-[#08243E]/15">
                    {tableItems.map((item) => {
                      const dish = dishMap.get(item.dishId);
                      if (!dish) return null;
                      const lineTotal = dish.price * item.qty;

                      return (
                        <li
                          key={item.dishId}
                          className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p
                                style={FONT_DISPLAY}
                                className="text-base uppercase leading-tight text-[#08243E]"
                              >
                                {dish.name}
                              </p>
                              <SpiceBadge
                                dots={dish.spiceDots}
                                label={dish.spiceLabel}
                                tone="light"
                              />
                            </div>
                            <p
                              style={FONT_MONO}
                              className="mt-1 text-[11px] font-bold text-[#0F4C81]"
                            >
                              {dish.category} · {formatSoles(dish.price)} c/u
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <div className="inline-flex items-center border-2 border-[#08243E] bg-[#FFFFFF]">
                              <button
                                type="button"
                                aria-label={`Disminuir cantidad de ${dish.name}`}
                                onClick={() => decrementDish(dish.id)}
                                className="flex h-8 w-8 items-center justify-center border-r-2 border-[#08243E] text-[#08243E] transition-colors hover:bg-[#E23D28] hover:text-[#FFFFFF]"
                              >
                                <Minus
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                              <span
                                style={FONT_MONO}
                                className="w-8 text-center text-xs font-bold tabular-nums text-[#08243E]"
                              >
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                aria-label={`Aumentar cantidad de ${dish.name}`}
                                onClick={() => addDish(dish.id)}
                                className="flex h-8 w-8 items-center justify-center border-l-2 border-[#08243E] bg-[#F6C731] text-[#08243E] transition-colors hover:bg-[#08243E] hover:text-[#F6C731]"
                              >
                                <Plus
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                            </div>

                            <span
                              style={FONT_MONO}
                              className="min-w-[68px] text-right text-sm font-bold tabular-nums text-[#08243E]"
                            >
                              {formatSoles(lineTotal)}
                            </span>

                            <button
                              type="button"
                              aria-label={`Eliminar ${dish.name} de la mesa`}
                              onClick={() => removeDish(dish.id)}
                              className="flex h-8 w-8 items-center justify-center border-2 border-transparent text-[#08243E]/60 transition-colors hover:border-[#08243E] hover:bg-[#E23D28] hover:text-[#FFFFFF]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {/* Quick-Add Classics Strip */}
                <div className="border-t-[3px] border-[#08243E] bg-[#0F4C81] px-4 py-4 sm:px-5">
                  <p
                    style={FONT_MONO}
                    className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6C731]"
                  >
                    Sumar rápido al centro
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: "jalea-mixta", label: "Jalea Mixta (S/ 62)" },
                      { id: "leche-de-tigre", label: "Leche de Tigre (S/ 32)" },
                      { id: "cerveza-artesanal", label: "Cerveza (S/ 22)" },
                    ].map((quick) => (
                      <motion.button
                        key={quick.id}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        transition={CARTEL_SPRING}
                        onClick={() => addDish(quick.id)}
                        className="inline-flex items-center gap-1.5 border-2 border-[#08243E] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-extrabold text-[#08243E] shadow-[2px_2px_0_#08243E] transition-colors hover:bg-[#F6C731]"
                      >
                        <Plus className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                        {quick.label}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Pacific Blue Bill Splitter & Per-Person Hero */}
              <aside className="border-[3px] border-[#08243E] bg-[#0F4C81] p-5 text-[#FFFFFF] shadow-[6px_6px_0_#E23D28] sm:p-6 sm:shadow-[8px_8px_0_#E23D28] lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <p
                    style={FONT_MONO}
                    className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F6C731]"
                  >
                    Cuenta estimada
                  </p>
                  <span
                    style={FONT_MONO}
                    className="bg-[#08243E] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]"
                  >
                    Soles · IGV incl.
                  </span>
                </div>

                {/* Diner Count Stepper (1 to 12) */}
                <div className="mt-4 border-2 border-[#FFFFFF]/25 bg-[#08243E] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#FFFFFF]">
                      <Users
                        className="h-4 w-4 text-[#F6C731]"
                        aria-hidden="true"
                      />
                      ¿Cuántos se sientan?
                    </span>
                    <span
                      style={FONT_MONO}
                      className="text-[10px] font-bold uppercase text-[#FFFFFF]/70"
                    >
                      1 a 12 pers.
                    </span>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      aria-label="Restar una persona"
                      disabled={diners <= 1}
                      onClick={() => setDiners((prev) => Math.max(1, prev - 1))}
                      className="flex h-11 w-11 items-center justify-center border-2 border-[#FFFFFF] bg-[#0F4C81] text-[#FFFFFF] transition-colors hover:bg-[#F6C731] hover:text-[#08243E] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-5 w-5" aria-hidden="true" />
                    </button>

                    <div className="text-center">
                      <span
                        style={FONT_DISPLAY}
                        className="block text-4xl leading-none tabular-nums text-[#FFFFFF]"
                      >
                        {diners}
                      </span>
                      <span
                        style={FONT_MONO}
                        className="mt-1 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#F6C731]"
                      >
                        {diners === 1 ? "Persona" : "Personas"}
                      </span>
                    </div>

                    <button
                      type="button"
                      aria-label="Sumar una persona"
                      disabled={diners >= 12}
                      onClick={() =>
                        setDiners((prev) => Math.min(12, prev + 1))
                      }
                      className="flex h-11 w-11 items-center justify-center border-2 border-[#08243E] bg-[#F6C731] text-[#08243E] transition-colors hover:bg-[#FFFFFF] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {QUICK_DINER_COUNTS.map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setDiners(count)}
                        style={FONT_MONO}
                        className={`border px-2.5 py-1 text-[10px] font-bold uppercase tabular-nums transition-colors ${
                          diners === count
                            ? "border-[#F6C731] bg-[#F6C731] text-[#08243E]"
                            : "border-[#FFFFFF]/30 text-[#FFFFFF] hover:border-[#F6C731]"
                        }`}
                      >
                        {count} p
                      </button>
                    ))}
                  </div>
                </div>

                {/* Totals Breakdown */}
                <div className="mt-5 space-y-2 border-b-2 border-dashed border-[#FFFFFF]/30 pb-4 text-xs font-medium">
                  <div className="flex items-center justify-between text-[#FFFFFF]/90">
                    <span>Fríos (Cebiches &amp; Tiraditos)</span>
                    <span style={FONT_MONO} className="font-bold tabular-nums">
                      {formatSoles(tableSummary.coldSubtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#FFFFFF]/90">
                    <span>Calientes al centro</span>
                    <span style={FONT_MONO} className="font-bold tabular-nums">
                      {formatSoles(tableSummary.hotSubtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#FFFFFF]/90">
                    <span>Para brindar</span>
                    <span style={FONT_MONO} className="font-bold tabular-nums">
                      {formatSoles(tableSummary.drinksSubtotal)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-[0.09em] text-[#FFFFFF]">
                    Total de mesa
                  </span>
                  <span
                    style={FONT_DISPLAY}
                    className="text-3xl tabular-nums text-[#F6C731] sm:text-4xl"
                  >
                    {formatSoles(tableSummary.total)}
                  </span>
                </div>

                {/* High-Impact Rocoto Red Per-Person Split */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-[3px] border-[#08243E] bg-[#E23D28] px-4 py-3.5 text-[#FFFFFF] shadow-[4px_4px_0_#08243E]">
                  <span className="text-xs font-extrabold uppercase tracking-[0.08em]">
                    Por persona
                  </span>
                  <span
                    style={FONT_DISPLAY}
                    className="text-2xl tabular-nums text-[#FFFFFF] sm:text-3xl"
                  >
                    {formatSoles(tableSummary.perPerson)}
                  </span>
                </div>

                {/* Pairing Tip */}
                <div className="mt-5 border-[3px] border-[#08243E] bg-[#FFFFFF] p-4 text-[#08243E]">
                  <span
                    style={FONT_MONO}
                    className="inline-block bg-[#08243E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#F6C731]"
                  >
                    Consejo de barra
                  </span>
                  <p
                    style={FONT_DISPLAY}
                    className="mt-2 text-sm uppercase leading-snug text-[#08243E]"
                  >
                    {pairingTip.headline}
                  </p>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-[#08243E]/80">
                    {pairingTip.detail}
                  </p>
                  {suggestedDishId && pairingTip.ctaLabel && (
                    <button
                      type="button"
                      onClick={() => addDish(suggestedDishId)}
                      className="mt-3 inline-flex items-center gap-1.5 border-2 border-[#08243E] bg-[#F6C731] px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.07em] text-[#08243E] transition-colors hover:bg-[#08243E] hover:text-[#F6C731]"
                    >
                      {pairingTip.ctaLabel}
                    </button>
                  )}
                </div>

                <motion.button
                  type="button"
                  whileHover={{ x: -2, y: -2 }}
                  whileTap={{ x: 2, y: 2 }}
                  transition={CARTEL_SPRING}
                  onClick={handleSyncToWaitlist}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 border-[3px] border-[#08243E] bg-[#F6C731] px-4 py-4 text-xs font-extrabold uppercase tracking-[0.09em] text-[#08243E] shadow-[4px_4px_0_#08243E] transition-colors hover:bg-[#FFFFFF]"
                >
                  <span>Guardar grupo y sacar turno</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </motion.button>
              </aside>
            </div>
          </div>
        </section>

        {/* 5. COLA VIRTUAL GÉNOVA 101 — Deep Navy #08243E Block */}
        <section
          id="espera"
          className="relative overflow-x-clip bg-[#08243E] py-14 text-[#FFFFFF] sm:py-16 lg:py-20"
        >
          {/* Decorative Bauhaus Geometry */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 top-24 h-64 w-64 rounded-full bg-[#0F4C81]/35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 bottom-14 hidden h-40 w-40 rounded-full border-[16px] border-[#E23D28]/25 lg:block"
          />

          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: CARTEL_EASE }}
              className="flex flex-col justify-between gap-6 border-b-[3px] border-[#F6C731] pb-7 md:flex-row md:items-end"
            >
              <div className="flex items-start gap-4">
                <span
                  style={FONT_DISPLAY}
                  aria-hidden="true"
                  className="hidden h-16 w-16 shrink-0 items-center justify-center border-[3px] border-[#08243E] bg-[#F6C731] text-2xl text-[#08243E] shadow-[4px_4px_0_#E23D28] sm:inline-flex"
                >
                  03
                </span>
                <div>
                  <p
                    style={FONT_MONO}
                    className="inline-block bg-[#E23D28] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFFFFF] sm:text-[11px]"
                  >
                    03 · Cola Virtual Génova 101
                  </p>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-2.5 break-words text-[2rem] uppercase leading-[0.94] tracking-[-0.025em] text-[#FFFFFF] sm:text-4xl lg:text-[3.1rem]"
                  >
                    Asegura tu{" "}
                    <span className="text-[#F6C731]">turno de mediodía</span>
                  </h2>
                </div>
              </div>
              <p className="max-w-[42ch] text-sm font-medium leading-relaxed text-[#FFFFFF]/80">
                Sin reservas rígidas: anota tu grupo antes de cruzar el Puente
                de los Suspiros y te llamamos apenas se libere tu zona.
              </p>
            </motion.div>

            <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Left: Interactive Zone Board */}
              <div className="border-[3px] border-[#F6C731] bg-[#0F4C81] p-5 text-[#FFFFFF] shadow-[6px_6px_0_#E23D28] sm:p-6 lg:col-span-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#FFFFFF]/25 pb-3.5">
                  <span
                    style={FONT_MONO}
                    className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F6C731]"
                  >
                    Pizarra de sala · Génova 101
                  </span>
                  <span
                    style={FONT_MONO}
                    className="inline-flex items-center gap-1.5 bg-[#08243E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]"
                  >
                    <span
                      className="h-2 w-2 rounded-full bg-[#F6C731]"
                      aria-hidden="true"
                    />
                    Corte 13:15 h
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {SEATING_OPTIONS.map((zone) => {
                    const zoneMetrics = calculateWaitMetrics(
                      partySize,
                      zone.id,
                      issuedCount
                    );
                    const isSelected = seating === zone.id;

                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => setSeating(zone.id)}
                        className={`w-full border-2 p-4 text-left transition-all ${
                          isSelected
                            ? "border-[#F6C731] bg-[#08243E] shadow-[4px_4px_0_#F6C731]"
                            : "border-[#FFFFFF]/25 bg-[#08243E]/40 hover:border-[#FFFFFF]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            style={FONT_DISPLAY}
                            className="text-base uppercase text-[#FFFFFF]"
                          >
                            {zone.id}
                          </span>
                          <span
                            style={FONT_MONO}
                            className={`px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                              isSelected
                                ? "bg-[#F6C731] text-[#08243E]"
                                : "bg-[#E23D28] text-[#FFFFFF]"
                            }`}
                          >
                            ~{zoneMetrics.estimatedWait} min
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-snug text-[#FFFFFF]/85">
                          {zone.vibe}
                        </p>
                        <p
                          style={FONT_MONO}
                          className="mt-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#F6C731]"
                        >
                          {zoneMetrics.partiesAhead}{" "}
                          {zoneMetrics.partiesAhead === 1 ? "turno" : "turnos"}{" "}
                          delante · {zone.capacityNote}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 border-t-2 border-dashed border-[#FFFFFF]/30 pt-4 text-xs leading-relaxed text-[#FFFFFF]/90">
                  Guardamos tu turno por{" "}
                  <strong className="text-[#F6C731]">10 minutos</strong> después
                  del llamado en puerta. Para grupos de{" "}
                  <strong className="text-[#FFFFFF]">8+ personas</strong>,
                  armamos mesa corrida en Salón principal o Terraza.
                </div>
              </div>

              {/* Right: Form or Perforated Turn Ticket */}
              <div className="border-[3px] border-[#FFFFFF] bg-[#FFFFFF] text-[#08243E] shadow-[6px_6px_0_#F6C731] sm:shadow-[8px_8px_0_#F6C731] lg:col-span-7">
                <AnimatePresence mode="wait">
                  {ticket ? (
                    <motion.div
                      key="queue-ticket"
                      initial={{ opacity: 0, y: 14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.32, ease: CARTEL_EASE }}
                      className="p-5 sm:p-7"
                    >
                      <div className="border-[3px] border-[#08243E] bg-[#FFFFFF]">
                        {/* Ticket Header Banner */}
                        <div
                          className={`flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[#08243E] px-4 py-3 text-[#FFFFFF] sm:px-5 ${
                            ticketStatus === "ready"
                              ? "bg-[#0F4C81]"
                              : ticketStatus === "soon"
                                ? "bg-[#08243E]"
                                : "bg-[#E23D28]"
                          }`}
                        >
                          <span
                            style={FONT_MONO}
                            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em]"
                          >
                            <Ticket className="h-4 w-4" aria-hidden="true" />
                            {ticketStatus === "ready"
                              ? "¡Mesa lista en Génova 101!"
                              : ticketStatus === "soon"
                                ? "Siguiente en ingresar"
                                : "Turno confirmado"}
                          </span>
                          <span
                            style={FONT_MONO}
                            className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#F6C731]"
                          >
                            La Canta Rana · Barranco
                          </span>
                        </div>

                        {/* Code & Wait with Perforated Divider */}
                        <div className="relative grid grid-cols-1 gap-4 border-b-[3px] border-dashed border-[#08243E] p-5 sm:grid-cols-12 sm:items-center">
                          <div className="sm:col-span-7">
                            <p
                              style={FONT_MONO}
                              className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0F4C81]"
                            >
                              Código de cola virtual
                            </p>
                            <p
                              style={FONT_DISPLAY}
                              className="mt-1 text-5xl tracking-[-0.03em] text-[#08243E] sm:text-6xl"
                            >
                              {ticket.code}
                            </p>
                            <p className="mt-2 text-sm font-bold text-[#08243E]">
                              A nombre de: {ticket.dinerName}
                            </p>
                          </div>

                          <div className="border-[3px] border-[#08243E] bg-[#F6C731] p-4 text-[#08243E] shadow-[4px_4px_0_#08243E] sm:col-span-5 sm:text-right">
                            <p
                              style={FONT_MONO}
                              className="text-[10px] font-bold uppercase tracking-[0.12em]"
                            >
                              {ticketStatus === "ready"
                                ? "Estado"
                                : "Espera estimada"}
                            </p>
                            <p
                              style={FONT_DISPLAY}
                              className="mt-1 text-3xl leading-none tabular-nums"
                            >
                              {ticketStatus === "ready"
                                ? "PASAR"
                                : ticketStatus === "soon"
                                  ? "~4 min"
                                  : `~${Math.max(5, simulatedAhead * 5)} min`}
                            </p>
                            <p
                              style={FONT_MONO}
                              className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.08em]"
                            >
                              {ticketStatus === "ready"
                                ? "Acércate a recepción"
                                : ticketStatus === "soon"
                                  ? "Mantente cerca de la esquina"
                                  : `${simulatedAhead} ${
                                      simulatedAhead === 1 ? "turno" : "turnos"
                                    } delante`}
                            </p>
                          </div>
                        </div>

                        {/* Ticket Details */}
                        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
                          <div>
                            <p
                              style={FONT_MONO}
                              className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#0F4C81]"
                            >
                              Grupo
                            </p>
                            <p className="mt-1 text-sm font-extrabold text-[#08243E]">
                              {ticket.partySize} personas
                            </p>
                          </div>
                          <div>
                            <p
                              style={FONT_MONO}
                              className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#0F4C81]"
                            >
                              Zona elegida
                            </p>
                            <p className="mt-1 text-sm font-extrabold text-[#08243E]">
                              {ticket.seating}
                            </p>
                          </div>
                          <div>
                            <p
                              style={FONT_MONO}
                              className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#0F4C81]"
                            >
                              Teléfono aviso
                            </p>
                            <p
                              style={FONT_MONO}
                              className="mt-1 text-sm font-bold text-[#08243E]"
                            >
                              {ticket.phone}
                            </p>
                          </div>
                        </div>

                        {ticket.mesaTotal !== null &&
                          ticket.mesaPerPerson !== null && (
                            <div className="mx-5 mb-5 flex flex-wrap items-center justify-between gap-2 border-2 border-[#08243E] bg-[#0F4C81] px-4 py-3 text-xs text-[#FFFFFF]">
                              <span className="font-bold">
                                Mesa criolla prearmada adjunta
                              </span>
                              <span
                                style={FONT_MONO}
                                className="font-bold tabular-nums text-[#F6C731]"
                              >
                                {formatSoles(ticket.mesaTotal)} total ·{" "}
                                {formatSoles(ticket.mesaPerPerson)} / pers.
                              </span>
                            </div>
                          )}
                      </div>

                      <p className="mt-3 text-xs font-medium text-[#08243E]/70">
                        * Demostración interactiva de portafolio: este ticket se
                        calcula en tu navegador de forma determinista y no envía
                        datos reales.
                      </p>

                      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                        {ticketStatus !== "ready" && (
                          <button
                            type="button"
                            onClick={handleAdvanceQueue}
                            className="inline-flex flex-1 items-center justify-center gap-2 border-2 border-[#08243E] bg-[#F6C731] px-4 py-3.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#08243E] shadow-[4px_4px_0_#08243E] transition-colors hover:bg-[#0F4C81] hover:text-[#FFFFFF]"
                          >
                            Simular avance de cola
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleResetTicket}
                          className="inline-flex items-center justify-center gap-2 border-2 border-[#08243E] bg-[#FFFFFF] px-4 py-3.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#08243E] transition-colors hover:bg-[#08243E] hover:text-[#FFFFFF]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Sacar otro turno
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="queue-form"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.28, ease: CARTEL_EASE }}
                      onSubmit={handleWaitlistSubmit}
                      noValidate
                      className="p-5 sm:p-7"
                    >
                      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[#08243E] pb-3.5">
                        <h3
                          style={FONT_DISPLAY}
                          className="text-xl uppercase text-[#08243E]"
                        >
                          Inscribirme en la lista
                        </h3>
                        <span
                          style={FONT_MONO}
                          className="bg-[#08243E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#F6C731]"
                        >
                          Próximo: #CR-{14 + issuedCount}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {/* Diner Name */}
                        <div>
                          <label
                            htmlFor={nameInputId}
                            style={FONT_MONO}
                            className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#08243E]"
                          >
                            Nombre y apellido
                          </label>
                          <input
                            id={nameInputId}
                            type="text"
                            required
                            value={dinerName}
                            onChange={(event) => {
                              setDinerName(event.target.value);
                              if (formError) setFormError("");
                            }}
                            placeholder="Ej. Mateo Quispe"
                            className="w-full border-2 border-[#08243E] bg-[#FFFFFF] px-3.5 py-3 text-sm font-semibold text-[#08243E] placeholder:text-[#08243E]/40 focus:outline-none focus:ring-2 focus:ring-[#F6C731]"
                          />
                        </div>

                        {/* Phone */}
                        <div>
                          <label
                            htmlFor={phoneInputId}
                            style={FONT_MONO}
                            className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#08243E]"
                          >
                            Celular / WhatsApp
                          </label>
                          <input
                            id={phoneInputId}
                            type="tel"
                            required
                            value={phone}
                            onChange={(event) => {
                              setPhone(event.target.value);
                              if (formError) setFormError("");
                            }}
                            placeholder="Ej. 987 654 321"
                            className="w-full border-2 border-[#08243E] bg-[#FFFFFF] px-3.5 py-3 text-sm font-semibold text-[#08243E] placeholder:text-[#08243E]/40 focus:outline-none focus:ring-2 focus:ring-[#F6C731]"
                          />
                        </div>
                      </div>

                      {/* Party Size */}
                      <div className="mt-5">
                        <span
                          style={FONT_MONO}
                          className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#08243E]"
                        >
                          Tamaño del grupo
                        </span>
                        <div className="grid grid-cols-4 gap-2">
                          {PARTY_OPTIONS.map((opt) => {
                            const isActive = partySize === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => setPartySize(opt)}
                                style={FONT_DISPLAY}
                                className={`border-2 border-[#08243E] py-2.5 text-base transition-all sm:text-lg ${
                                  isActive
                                    ? "bg-[#0F4C81] text-[#FFFFFF] shadow-[3px_3px_0_#F6C731]"
                                    : "bg-[#FFFFFF] text-[#08243E] hover:bg-[#F6C731]/30"
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Seating Preference */}
                      <div className="mt-5">
                        <span
                          style={FONT_MONO}
                          className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#08243E]"
                        >
                          Preferencia de mesa
                        </span>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          {SEATING_OPTIONS.map((opt) => {
                            const isActive = seating === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => setSeating(opt.id)}
                                className={`border-2 border-[#08243E] px-3 py-2.5 text-left transition-all ${
                                  isActive
                                    ? "bg-[#F6C731] text-[#08243E] shadow-[3px_3px_0_#08243E]"
                                    : "bg-[#FFFFFF] text-[#08243E] hover:bg-[#0F4C81]/10"
                                }`}
                              >
                                <span className="block text-xs font-extrabold uppercase tracking-[0.04em]">
                                  {opt.id}
                                </span>
                                <span
                                  style={FONT_MONO}
                                  className="mt-0.5 block text-[10px] font-bold opacity-80"
                                >
                                  Base ~{opt.baseWait} min
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {seating === "Barra" &&
                          (partySize === "6" || partySize === "8+") && (
                            <p className="mt-2.5 border-l-4 border-[#E23D28] bg-[#F6C731]/25 px-3 py-2 text-xs font-bold text-[#08243E]">
                              Para {partySize} personas en Barra juntamos dos
                              tramos contiguos o te sugerimos pasar a Salón
                              principal.
                            </p>
                          )}
                      </div>

                      {/* Live Estimate Summary */}
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-2 border-[#08243E] bg-[#0F4C81] px-4 py-3.5 text-[#FFFFFF]">
                        <div>
                          <p
                            style={FONT_MONO}
                            className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#F6C731]"
                          >
                            Estimado actual · {partySize} pers. · {seating}
                          </p>
                          <p className="text-xs font-semibold text-[#FFFFFF]">
                            {previewWait.partiesAhead}{" "}
                            {previewWait.partiesAhead === 1
                              ? "turno"
                              : "turnos"}{" "}
                            delante en este momento
                          </p>
                        </div>
                        <span
                          style={FONT_DISPLAY}
                          className="text-2xl tabular-nums text-[#F6C731] sm:text-3xl"
                        >
                          ~{previewWait.estimatedWait} min
                        </span>
                      </div>

                      {formError && (
                        <p
                          role="alert"
                          className="mt-4 border-2 border-[#08243E] bg-[#E23D28] px-3.5 py-2.5 text-xs font-bold text-[#FFFFFF]"
                        >
                          {formError}
                        </p>
                      )}

                      <motion.button
                        type="submit"
                        whileHover={{ x: -2, y: -2 }}
                        whileTap={{ x: 2, y: 2 }}
                        transition={CARTEL_SPRING}
                        className="mt-5 inline-flex w-full items-center justify-center gap-2 border-[3px] border-[#08243E] bg-[#E23D28] px-5 py-4 text-sm font-extrabold uppercase tracking-[0.09em] text-[#FFFFFF] shadow-[5px_5px_0_#08243E] transition-colors hover:bg-[#08243E]"
                      >
                        <Ticket className="h-4 w-4" aria-hidden="true" />
                        Sacar turno en cola virtual
                      </motion.button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* Bauhaus Color-Block Footer Divider */}
        <ColorBlockStripe />

        {/* 6. FOOTER — Deep Navy #08243E */}
        <footer className="bg-[#08243E] pb-24 pt-14 text-[#FFFFFF]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 border-b-2 border-[#FFFFFF]/20 pb-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="flex items-center gap-3">
                  <BauhausMark />
                  <p
                    style={FONT_DISPLAY}
                    className="text-2xl uppercase tracking-[-0.02em] text-[#FFFFFF] sm:text-3xl"
                  >
                    LA CANTA RANA
                  </p>
                </div>
                <p
                  style={FONT_MONO}
                  className="mt-3 inline-block bg-[#F6C731] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#08243E]"
                >
                  Calle Génova 101 · Desde 1984
                </p>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#FFFFFF]/80">
                  Cebichería bohemia y punto de encuentro criollo en Barranco.
                  Pesca fresca del día, ají en su punto y mesa larga para
                  brindar sin apuro.
                </p>
              </div>

              <div className="md:col-span-4">
                <h3
                  style={FONT_MONO}
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F6C731]"
                >
                  Visítanos en Barranco
                </h3>
                <ul className="mt-4 space-y-3 text-sm text-[#FFFFFF]/90">
                  <li className="flex items-start gap-2.5">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F6C731]"
                      aria-hidden="true"
                    />
                    <span>
                      Calle Génova 101, Barranco
                      <br />
                      Lima 15063, Perú
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Clock
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F6C731]"
                      aria-hidden="true"
                    />
                    <span>
                      Martes a domingo · 11:00 a 17:00 h
                      <br />
                      Lunes cerrado
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Phone
                      className="h-4 w-4 shrink-0 text-[#F6C731]"
                      aria-hidden="true"
                    />
                    <span style={FONT_MONO} className="text-xs font-bold">
                      (01) 247-0101 · Referencial
                    </span>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-3">
                <h3
                  style={FONT_MONO}
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F6C731]"
                >
                  Secciones
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm font-bold">
                  <li>
                    <a
                      href="#inicio"
                      className="text-[#FFFFFF]/85 transition-colors hover:text-[#F6C731]"
                    >
                      Inicio &amp; Cartel
                    </a>
                  </li>
                  <li>
                    <a
                      href="#carta"
                      className="text-[#FFFFFF]/85 transition-colors hover:text-[#F6C731]"
                    >
                      Carta Marina
                    </a>
                  </li>
                  <li>
                    <a
                      href="#mesa"
                      className="text-[#FFFFFF]/85 transition-colors hover:text-[#F6C731]"
                    >
                      Arma tu mesa criolla
                    </a>
                  </li>
                  <li>
                    <a
                      href="#espera"
                      className="text-[#FFFFFF]/85 transition-colors hover:text-[#F6C731]"
                    >
                      Cola Virtual Génova 101
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2 text-xs text-[#FFFFFF]/70 sm:flex-row sm:items-center sm:justify-between">
              <p style={FONT_MONO} className="text-[11px]">
                © La Canta Rana · Calle Génova 101, Barranco
              </p>
              <p className="font-medium text-[#FFFFFF]/80">
                Concepto de rediseño funcional — Caso de estudio de portafolio
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default LaCantaRanaSite;
