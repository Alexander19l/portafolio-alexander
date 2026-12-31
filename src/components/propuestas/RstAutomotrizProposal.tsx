"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Car,
  Check,
  Clock,
  Cog,
  Copy,
  Cpu,
  Gauge,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Paintbrush,
  Phone,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Snowflake,
  Star,
  Truck,
  Wrench,
  X,
} from "lucide-react";

type ClientMode = "particular" | "flota";

type VehicleTypeId = "sedan" | "suv" | "pickup";

type SystemId =
  | "motor"
  | "mantenimiento"
  | "caja"
  | "suspension"
  | "aire"
  | "planchado"
  | "frenos"
  | "escaner";

type SlotId = "manana" | "tarde" | "sabado";

interface WorkshopSystem {
  id: SystemId;
  bayCode: string;
  label: string;
  title: string;
  description: string;
  minPrice: number;
  maxPrice: number;
  minHours: number;
  maxHours: number;
  highlights: readonly string[];
}

interface VehicleOption {
  id: VehicleTypeId;
  label: string;
  detail: string;
  multiplier: number;
}

interface SlotOption {
  id: SlotId;
  label: string;
  window: string;
}

interface ReviewCard {
  name: string;
  zone: string;
  vehicle: string;
  service: string;
  quote: string;
  date: string;
}

const CONTACT = {
  brand: "RST Automotriz",
  addressLine: "Av. Víctor Alzamora 256",
  addressDistrict: "Barrio Médico, Surquillo",
  fullAddress: "Av. Víctor Alzamora 256, Barrio Médico, Surquillo, Lima",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Av.+V%C3%ADctor+Alzamora+256+Surquillo+Lima",
  phonePrimary: "956 580 080",
  phonePrimaryHref: "tel:+51956580080",
  phonePrimaryWa: "51956580080",
  phoneSecondary: "988 468 934",
  phoneSecondaryHref: "tel:+51988468934",
  emailPrimary: "rsilvat@rstautomotriz.pe",
  emailSecondary: "ramon.silva@rstautomotriz.pe",
  website: "rstautomotriz.pe",
  websiteUrl: "https://rstautomotriz.pe",
} as const;

const MEDIA = {
  logo: "/images/propuestas/real/rst-automotriz/logo.png",
  marcas: "/images/propuestas/real/rst-automotriz/marcas.webp",
  heroVideo: "/videos/propuesta-rst.mp4",
  workshopPhoto: "/images/propuestas/rst-automotriz.webp",
} as const;

const DISPLAY_FONT = { fontFamily: "var(--font-space), sans-serif" };
const BODY_FONT = { fontFamily: "var(--font-dm-sans), sans-serif" };
const MONO_FONT = { fontFamily: "var(--font-mono), monospace" };

const EASE_SNAPPY = [0.22, 1, 0.36, 1] as const;

const NAV_LINKS = [
  { href: "#servicios", label: "Servicios Pro", modeAction: null },
  { href: "#marcas", label: "Marcas", modeAction: null },
  { href: "#reservas", label: "Flotas", modeAction: "flota" as ClientMode },
  { href: "#conocenos", label: "Conócenos", modeAction: null },
  { href: "#contacto", label: "Contacto", modeAction: null },
] as const;

const TRUST_PILLARS = [
  {
    index: "01",
    title: "Confianza y honestidad",
    detail: "Cotización clara antes de intervenir cada componente.",
  },
  {
    index: "02",
    title: "Garantía sobre el servicio",
    detail: "Respaldo técnico real en mano de obra e instalación.",
  },
  {
    index: "03",
    title: "Todo en un solo lugar",
    detail: "Motor, caja, suspensión, A/C, frenos y planchado en Surquillo.",
  },
  {
    index: "04",
    title: "Atención pre y post servicio",
    detail: "Seguimiento directo por WhatsApp, correo o línea telefónica.",
  },
] as const;

const WORKSHOP_SYSTEMS: readonly WorkshopSystem[] = [
  {
    id: "motor",
    bayCode: "B-01",
    label: "Motor",
    title: "Diagnóstico y reparación de motor",
    description:
      "Compresión, fugas, sistema de encendido, distribución y recuperación de rendimiento antes de desarmar.",
    minPrice: 240,
    maxPrice: 680,
    minHours: 4,
    maxHours: 16,
    highlights: ["Evaluación de compresión", "Detección de fugas"],
  },
  {
    id: "mantenimiento",
    bayCode: "B-02",
    label: "Mantenimiento",
    title: "Mantenimiento preventivo y correctivo",
    description:
      "Cambio de fluidos y filtros, reglaje por kilometraje, revisión multipunto y ajustes para evitar paradas.",
    minPrice: 280,
    maxPrice: 520,
    minHours: 2,
    maxHours: 4,
    highlights: ["Pauta por kilometraje", "Checklist técnico"],
  },
  {
    id: "caja",
    bayCode: "B-03",
    label: "Caja de cambios",
    title: "Caja de cambios mecánica y automática",
    description:
      "Servicio de transmisión, cambio de aceite especializado, kit de embrague y corrección de vibraciones.",
    minPrice: 360,
    maxPrice: 890,
    minHours: 6,
    maxHours: 16,
    highlights: ["AT, CVT y mecánica", "Prueba en ruta"],
  },
  {
    id: "suspension",
    bayCode: "B-04",
    label: "Suspensión y dirección",
    title: "Suspensión, dirección y tren delantero",
    description:
      "Revisión de amortiguadores, trapecios, rótulas, terminales y estabilidad para conducción urbana y carretera.",
    minPrice: 220,
    maxPrice: 540,
    minHours: 3,
    maxHours: 6,
    highlights: ["Control de ruidos", "Ajuste de holguras"],
  },
  {
    id: "aire",
    bayCode: "B-05",
    label: "Aire acondicionado",
    title: "Aire acondicionado automotriz",
    description:
      "Prueba de hermeticidad, recarga de gas refrigerante, desinfección de ductos y revisión de compresor.",
    minPrice: 180,
    maxPrice: 380,
    minHours: 2,
    maxHours: 3,
    highlights: ["Control de presión", "Revisión de filtro"],
  },
  {
    id: "planchado",
    bayCode: "B-06",
    label: "Planchado y pintura",
    title: "Planchado, carrocería y pintura",
    description:
      "Enderezado de paneles, igualación de tono por código de fábrica y acabado uniforme para golpes o renovación.",
    minPrice: 450,
    maxPrice: 1150,
    minHours: 16,
    maxHours: 32,
    highlights: ["Igualación de color", "Acabado de taller"],
  },
  {
    id: "frenos",
    bayCode: "B-07",
    label: "Frenos y neumáticos",
    title: "Frenos, carrocería y neumáticos",
    description:
      "Cambio de pastillas y discos, purga hidráulica, inspección de llantas y calibración segura de frenado.",
    minPrice: 190,
    maxPrice: 440,
    minHours: 2,
    maxHours: 4,
    highlights: ["Líquido y purga", "Revisión de desgaste"],
  },
  {
    id: "escaner",
    bayCode: "B-08",
    label: "Escáner electrónico",
    title: "Escáner electrónico multimarca",
    description:
      "Lectura de códigos OBD-II, sensores, inyección electrónica, testigos en tablero y verificación de módulos.",
    minPrice: 110,
    maxPrice: 220,
    minHours: 1,
    maxHours: 2,
    highlights: ["Lectura de fallas", "Informe claro"],
  },
] as const;

const VEHICLE_OPTIONS: readonly VehicleOption[] = [
  {
    id: "sedan",
    label: "Sedán / Hatchback",
    detail: "Autos urbanos y compactos",
    multiplier: 1,
  },
  {
    id: "suv",
    label: "SUV / Camioneta",
    detail: "Crossover y 4x2 / 4x4",
    multiplier: 1.22,
  },
  {
    id: "pickup",
    label: "Pick-up / Van",
    detail: "Trabajo, reparto y flotas",
    multiplier: 1.38,
  },
] as const;

const SLOT_OPTIONS: readonly SlotOption[] = [
  { id: "manana", label: "Mañana", window: "08:30 – 12:00" },
  { id: "tarde", label: "Tarde", window: "13:30 – 17:30" },
  { id: "sabado", label: "Sábado", window: "08:30 – 13:00" },
] as const;

const FLEET_PRESETS: readonly number[] = [3, 5, 10, 15, 25];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Recepción e inventario",
    detail:
      "Registramos kilometraje, estado exterior y observaciones en Av. Víctor Alzamora 256 para tu total tranquilidad.",
  },
  {
    num: "02",
    title: "Diagnóstico técnico",
    detail:
      "Inspección en bahía y lectura electrónica antes de cotizar, priorizando la causa real del problema.",
  },
  {
    num: "03",
    title: "Aprobación transparente",
    detail:
      "Recibes el detalle de mano de obra, repuestos y tiempo estimado. Nada se ejecuta sin tu confirmación.",
  },
  {
    num: "04",
    title: "Entrega con garantía",
    detail:
      "Validación final de ruta o sistemas, explicación clara de lo realizado y seguimiento post servicio.",
  },
] as const;

const REVIEW_CARDS: readonly ReviewCard[] = [
  {
    name: "Carlos Mendoza",
    zone: "Surquillo",
    vehicle: "BMW X3",
    service: "Escáner y mantenimiento",
    quote:
      "Me explicaron exactamente qué marcaba el escáner sin inventar arreglos extra. Presupuesto respetado al sol y entrega puntual.",
    date: "Hace 3 semanas",
  },
  {
    name: "Andrea Quispe",
    zone: "Miraflores",
    vehicle: "Toyota Corolla",
    service: "A/C y frenos",
    quote:
      "Excelente atención desde el primer mensaje. Revisaron fugas del aire acondicionado y pastillas de freno el mismo día en Barrio Médico.",
    date: "Hace 1 mes",
  },
  {
    name: "Jorge Paredes",
    zone: "San Borja",
    vehicle: "Flota de 8 vans",
    service: "Plan de flotas",
    quote:
      "Coordinamos el mantenimiento escalonado de nuestras unidades sin detener operación. Comunicación rápida con el equipo de taller.",
    date: "Hace 2 meses",
  },
] as const;

function SystemIcon({
  id,
  className,
}: {
  id: SystemId;
  className?: string;
}) {
  switch (id) {
    case "motor":
      return <Gauge className={className} strokeWidth={1.75} />;
    case "mantenimiento":
      return <Wrench className={className} strokeWidth={1.75} />;
    case "caja":
      return <Cog className={className} strokeWidth={1.75} />;
    case "suspension":
      return <SlidersHorizontal className={className} strokeWidth={1.75} />;
    case "aire":
      return <Snowflake className={className} strokeWidth={1.75} />;
    case "planchado":
      return <Paintbrush className={className} strokeWidth={1.75} />;
    case "frenos":
      return <ShieldCheck className={className} strokeWidth={1.75} />;
    case "escaner":
      return <Cpu className={className} strokeWidth={1.75} />;
  }
}

function VehicleIcon({
  id,
  className,
}: {
  id: VehicleTypeId;
  className?: string;
}) {
  switch (id) {
    case "sedan":
      return <Car className={className} strokeWidth={1.75} />;
    case "suv":
      return <ShieldCheck className={className} strokeWidth={1.75} />;
    case "pickup":
      return <Truck className={className} strokeWidth={1.75} />;
  }
}

function getFleetDiscountRate(units: number): number {
  if (units >= 20) return 0.15;
  if (units >= 10) return 0.1;
  if (units >= 4) return 0.05;
  return 0;
}

function roundToTen(value: number): number {
  return Math.round(value / 10) * 10;
}

function formatPEN(amount: number): string {
  return `S/ ${amount.toLocaleString("es-PE")}`;
}

function formatLeadTime(
  minHours: number,
  maxHours: number,
  mode: ClientMode,
  units: number,
  vehicleMultiplier: number
): string {
  if (minHours === 0 && maxHours === 0) {
    return "Inspección inicial · 1 – 2 h";
  }

  // Multi-vehicle fleet schedules run staggered across 3 concurrent workshop bays.
  const bayBatches = mode === "flota" ? Math.ceil(units / 3) : 1;
  const scaledMin = minHours * vehicleMultiplier * bayBatches;
  const scaledMax = maxHours * vehicleMultiplier * bayBatches;

  if (scaledMax <= 6.5) {
    const hMin = Math.max(1, Math.floor(scaledMin));
    const hMax = Math.max(hMin + 1, Math.ceil(scaledMax));
    return mode === "flota"
      ? `${hMin} – ${hMax} h (lote en 3 bahías)`
      : `${hMin} – ${hMax} h en bahía`;
  }

  const minDays = Math.max(1, Math.round(scaledMin / 8));
  const maxDays = Math.max(minDays, Math.ceil(scaledMax / 8));

  if (minDays === maxDays) {
    const unit = minDays === 1 ? "día hábil" : "días hábiles";
    return mode === "flota" ? `${minDays} ${unit} (escalonado)` : `${minDays} ${unit}`;
  }

  return mode === "flota"
    ? `${minDays} – ${maxDays} días hábiles (escalonado)`
    : `${minDays} – ${maxDays} días hábiles`;
}

function computeOrderCode(
  mode: ClientMode,
  vehicleType: VehicleTypeId,
  systems: SystemId[],
  units: number
): string {
  let seed = mode === "flota" ? 730 : 210;
  seed += vehicleType === "sedan" ? 17 : vehicleType === "suv" ? 43 : 89;
  seed += units * 31;
  for (let i = 0; i < systems.length; i += 1) {
    const id = systems[i];
    for (let j = 0; j < id.length; j += 1) {
      seed += id.charCodeAt(j) * (i + 3);
    }
  }
  const num = 1000 + (seed % 8999);
  return `RST-${num}`;
}

function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => false);
  }
  if (typeof document === "undefined") {
    return Promise.resolve(false);
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "true");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return Promise.resolve(ok);
  } catch {
    return Promise.resolve(false);
  }
}

/**
 * Lightweight 60fps HTML5 canvas drawing crisp engineering alignment lines
 * and an RPM-inspired sweeping arc in amber gold alpha (no glow blobs).
 */
function BlueprintTelemetryCanvas({
  mode,
  selectedCount,
}: {
  mode: ClientMode;
  selectedCount: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<ClientMode>(mode);
  const countRef = useRef<number>(selectedCount);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    modeRef.current = mode;
    countRef.current = selectedCount;
  }, [mode, selectedCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let phase = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      if (width === 0 || height === 0) return;

      const isFleet = modeRef.current === "flota";
      const activeItems = Math.max(1, countRef.current);
      const isDesktop = width >= 900;

      // 1. Subtle architectural blueprint grid + crosshairs
      const gridStep = isDesktop ? 88 : 64;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = gridStep; x < width; x += gridStep) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = gridStep; y < height; y += gridStep) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Tiny drafting intersection ticks
      ctx.strokeStyle = "rgba(217, 163, 0, 0.16)";
      ctx.beginPath();
      for (let x = gridStep; x < width; x += gridStep * 2) {
        for (let y = gridStep; y < height; y += gridStep * 2) {
          ctx.moveTo(x - 4, y + 0.5);
          ctx.lineTo(x + 5, y + 0.5);
          ctx.moveTo(x + 0.5, y - 4);
          ctx.lineTo(x + 0.5, y + 5);
        }
      }
      ctx.stroke();

      // 2. Top & bottom precision calibration rulers
      const rulerTickSpacing = 24;
      ctx.beginPath();
      ctx.strokeStyle = "rgba(217, 163, 0, 0.22)";
      for (let x = 24; x < width - 24; x += rulerTickSpacing) {
        const major = x % (rulerTickSpacing * 4) === 0;
        const h = major ? 10 : 5;
        ctx.moveTo(x + 0.5, height - h);
        ctx.lineTo(x + 0.5, height);
      }
      ctx.stroke();

      // Horizontal datum line sweeping smoothly across the lower third
      const sweepX = ((t * (isFleet ? 0.09 : 0.055)) % (width + 160)) - 80;
      ctx.beginPath();
      ctx.strokeStyle = "rgba(217, 163, 0, 0.35)";
      ctx.lineWidth = 1.25;
      ctx.moveTo(Math.max(0, sweepX - 70), height - 10.5);
      ctx.lineTo(Math.min(width, sweepX + 70), height - 10.5);
      ctx.stroke();

      // 3. RPM-inspired technical arc gauge
      const cx = isDesktop ? width * 0.77 : width * 0.88;
      const cy = isDesktop ? height * 0.52 : height * 0.24;
      const radius = isDesktop
        ? Math.min(width * 0.24, height * 0.42, 310)
        : 120;

      // Dashed outer reference circle
      ctx.save();
      ctx.setLineDash([4, 8]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Inner alignment ring
      ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 22, 0, Math.PI * 2);
      ctx.stroke();

      // Arc tick array (240° sweep)
      const startAngle = Math.PI * 0.82;
      const endAngle = Math.PI * 2.18;
      const totalTicks = isDesktop ? 40 : 24;
      const baseRatio = isFleet ? 0.74 : 0.52;
      const dynamicPulse =
        Math.sin(t * (isFleet ? 0.0014 : 0.001)) * 0.08 +
        Math.sin(t * 0.0027) * 0.025 +
        Math.min(activeItems * 0.02, 0.14);
      const activeRatio = Math.max(0.18, Math.min(0.95, baseRatio + dynamicPulse));
      const activeTickCount = Math.floor(totalTicks * activeRatio);

      for (let i = 0; i <= totalTicks; i += 1) {
        const frac = i / totalTicks;
        const angle = startAngle + (endAngle - startAngle) * frac;
        const isMajor = i % 5 === 0;
        const innerR = radius - (isMajor ? 14 : 7);
        const outerR = radius + (isMajor ? 6 : 2);
        const x1 = cx + Math.cos(angle) * innerR;
        const y1 = cy + Math.sin(angle) * innerR;
        const x2 = cx + Math.cos(angle) * outerR;
        const y2 = cy + Math.sin(angle) * outerR;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineWidth = isMajor ? 1.8 : 1;
        ctx.strokeStyle =
          i <= activeTickCount
            ? `rgba(217, 163, 0, ${isMajor ? 0.58 : 0.32})`
            : `rgba(255, 255, 255, ${isMajor ? 0.16 : 0.08})`;
        ctx.stroke();
      }

      // Crisp sweeping amber arc track
      const activeEndAngle = startAngle + (endAngle - startAngle) * activeRatio;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 12, startAngle, activeEndAngle);
      ctx.strokeStyle = "rgba(217, 163, 0, 0.42)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Secondary counter-rotating cadence arc for fleet synchronization
      if (isFleet) {
        const drift = (t * 0.00035) % (Math.PI * 2);
        ctx.beginPath();
        ctx.arc(cx, cy, radius - 34, drift, drift + Math.PI * 0.48);
        ctx.strokeStyle = "rgba(217, 163, 0, 0.28)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          radius - 34,
          drift + Math.PI,
          drift + Math.PI * 1.48
        );
        ctx.stroke();
      }

      // Thin drafted indicator needle
      const tipX = cx + Math.cos(activeEndAngle) * (radius + 18);
      const tipY = cy + Math.sin(activeEndAngle) * (radius + 18);
      const tailX = cx + Math.cos(activeEndAngle) * (radius - 26);
      const tailY = cy + Math.sin(activeEndAngle) * (radius - 26);
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(tipX, tipY);
      ctx.strokeStyle = "rgba(217, 163, 0, 0.72)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Precision alignment horizontal chord through center on desktop
      if (isDesktop) {
        ctx.beginPath();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 1;
        ctx.moveTo(cx - radius - 42, cy + 0.5);
        ctx.lineTo(cx - radius - 14, cy + 0.5);
        ctx.moveTo(cx + radius + 14, cy + 0.5);
        ctx.lineTo(cx + radius + 42, cy + 0.5);
        ctx.stroke();
      }
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion) drawFrame(0);
    });
    if (canvas.parentElement) {
      ro.observe(canvas.parentElement);
    }

    if (prefersReducedMotion) {
      drawFrame(0);
      return () => {
        ro.disconnect();
      };
    }

    const tick = (now: number) => {
      phase = now;
      drawFrame(phase);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  );
}

export function RstAutomotrizProposal() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clientMode, setClientMode] = useState<ClientMode>("particular");
  const [vehicleType, setVehicleType] = useState<VehicleTypeId>("sedan");
  const [fleetUnits, setFleetUnits] = useState<number>(6);
  const [selectedSystems, setSelectedSystems] = useState<SystemId[]>([
    "mantenimiento",
    "escaner",
  ]);
  const [preferredSlot, setPreferredSlot] = useState<SlotId>("manana");
  const [vehicleNote, setVehicleNote] = useState<string>("");
  const [copiedTarget, setCopiedTarget] = useState<"order" | "address" | null>(
    null
  );

  // Scroll-linked timeline rail animation for Section 6
  const processRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: processProgress } = useScroll({
    target: processRef,
    offset: ["start 80%", "end 45%"],
  });
  const railScaleX = useTransform(processProgress, [0, 1], [0.12, 1]);

  const effectiveUnits = clientMode === "flota" ? fleetUnits : 1;
  const activeVehicle =
    VEHICLE_OPTIONS.find((item) => item.id === vehicleType) ??
    VEHICLE_OPTIONS[0];
  const activeSlot =
    SLOT_OPTIONS.find((item) => item.id === preferredSlot) ?? SLOT_OPTIONS[0];

  const selectedSystemObjects = useMemo(
    () => WORKSHOP_SYSTEMS.filter((item) => selectedSystems.includes(item.id)),
    [selectedSystems]
  );

  const toggleSystem = (id: SystemId) => {
    setSelectedSystems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAllCore = () => {
    setSelectedSystems(["mantenimiento", "escaner", "frenos", "suspension"]);
  };

  const clearSystems = () => {
    setSelectedSystems([]);
  };

  const handleFleetStep = (delta: number) => {
    setFleetUnits((prev) => Math.min(25, Math.max(1, prev + delta)));
  };

  const jumpToEstimator = (nextMode?: ClientMode) => {
    if (nextMode) {
      setClientMode(nextMode);
    }
    setMobileMenuOpen(false);
    const el = document.getElementById("reservas");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const discountRate =
    clientMode === "flota" ? getFleetDiscountRate(effectiveUnits) : 0;

  const estimate = useMemo(() => {
    const rawMin = selectedSystemObjects.reduce(
      (sum, item) => sum + item.minPrice,
      0
    );
    const rawMax = selectedSystemObjects.reduce(
      (sum, item) => sum + item.maxPrice,
      0
    );
    const minHours = selectedSystemObjects.reduce(
      (sum, item) => sum + item.minHours,
      0
    );
    const maxHours = selectedSystemObjects.reduce(
      (sum, item) => sum + item.maxHours,
      0
    );

    const hasSystems = selectedSystemObjects.length > 0;
    const baseMin = hasSystems ? rawMin : 120;
    const baseMax = hasSystems ? rawMax : 190;

    const unitMin = roundToTen(baseMin * activeVehicle.multiplier);
    const unitMax = roundToTen(baseMax * activeVehicle.multiplier);
    const grossMin = unitMin * effectiveUnits;
    const grossMax = unitMax * effectiveUnits;
    const finalMin = roundToTen(grossMin * (1 - discountRate));
    const finalMax = roundToTen(grossMax * (1 - discountRate));

    return {
      min: finalMin,
      max: finalMax,
      unitMin,
      unitMax,
      savingsMin: Math.max(0, grossMin - finalMin),
      savingsMax: Math.max(0, grossMax - finalMax),
      leadTime: formatLeadTime(
        minHours,
        maxHours,
        clientMode,
        effectiveUnits,
        activeVehicle.multiplier
      ),
    };
  }, [
    activeVehicle.multiplier,
    clientMode,
    discountRate,
    effectiveUnits,
    selectedSystemObjects,
  ]);

  const orderCode = useMemo(
    () => computeOrderCode(clientMode, vehicleType, selectedSystems, effectiveUnits),
    [clientMode, effectiveUnits, selectedSystems, vehicleType]
  );

  const recommendedBays = useMemo(() => {
    if (selectedSystemObjects.length === 0) return "B-08 (Evaluación)";
    const codes = selectedSystemObjects.map((item) => item.bayCode);
    if (codes.length <= 3) return codes.join(" · ");
    return `${codes.slice(0, 3).join(" · ")} (+${codes.length - 3})`;
  }, [selectedSystemObjects]);

  const workOrderText = useMemo(() => {
    const systemList =
      selectedSystemObjects.length > 0
        ? selectedSystemObjects.map((s) => `- ${s.title} (${s.bayCode})`).join("\n")
        : "- Evaluación general y escáner inicial";

    const lines = [
      `Orden referencial: ${orderCode}`,
      `Taller: ${CONTACT.brand} — ${CONTACT.fullAddress}`,
      `Modalidad: ${clientMode === "flota" ? "Flota empresarial" : "Particular"}`,
      `Tipo de vehículo: ${activeVehicle.label}`,
      `Unidades: ${effectiveUnits} ${effectiveUnits === 1 ? "vehículo" : "vehículos"}`,
      `Turno sugerido: ${activeSlot.label} (${activeSlot.window})`,
      `Bahías: ${recommendedBays}`,
      `Tiempo estimado: ${estimate.leadTime}`,
      `Rango referencial: ${formatPEN(estimate.min)} – ${formatPEN(estimate.max)}`,
    ];

    if (discountRate > 0) {
      lines.push(
        `Beneficio flota aplicado: -${Math.round(discountRate * 100)}% por volumen`
      );
    }

    lines.push("", "Servicios solicitados:", systemList);

    const trimmedNote = vehicleNote.trim();
    if (trimmedNote.length > 0) {
      lines.push("", `Marca / modelo / síntoma: ${trimmedNote}`);
    }

    lines.push(
      "",
      "Quedo atento a confirmación de bahía y presupuesto exacto tras inspección en taller."
    );

    return lines.join("\n");
  }, [
    activeSlot.label,
    activeSlot.window,
    activeVehicle.label,
    clientMode,
    discountRate,
    effectiveUnits,
    estimate.leadTime,
    estimate.max,
    estimate.min,
    orderCode,
    recommendedBays,
    selectedSystemObjects,
    vehicleNote,
  ]);

  const whatsappHref = useMemo(
    () =>
      `https://wa.me/${CONTACT.phonePrimaryWa}?text=${encodeURIComponent(
        `Hola RST Automotriz, quiero reservar bahía.\n\n${workOrderText}`
      )}`,
    [workOrderText]
  );

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(
      `Reserva ${orderCode} — ${
        clientMode === "flota"
          ? `Flota (${effectiveUnits} unid.)`
          : activeVehicle.label
      }`
    );
    return `mailto:${CONTACT.emailPrimary}?subject=${subject}&body=${encodeURIComponent(
      workOrderText
    )}`;
  }, [activeVehicle.label, clientMode, effectiveUnits, orderCode, workOrderText]);

  const handleCopy = (text: string, target: "order" | "address") => {
    void copyTextSafe(text).then((ok) => {
      if (!ok) return;
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((prev) => (prev === target ? null : prev));
      }, 2200);
    });
  };

  return (
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#FFFFFF] text-[#091326] selection:bg-[#D9A300] selection:text-[#072257]"
      style={BODY_FONT}
    >
      {/* 1. Crisp Single-Bar Navbar — replaces old duplicate contact bars */}
      <header className="sticky top-0 z-50 h-16 w-full border-b-2 border-[#072257] bg-[#FFFFFF]/96 backdrop-blur-sm md:h-[72px]">
        <div className="mx-auto flex h-full w-full max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a
            href="#inicio"
            aria-label="RST Automotriz — Inicio"
            className="flex shrink-0 items-center bg-white py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#072257]"
          >
            <img
              src={MEDIA.logo}
              alt="RST Automotriz — Tu taller de confianza"
              width={250}
              height={64}
              className="h-8 w-auto object-contain md:h-9 lg:h-10"
            />
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-4 md:flex lg:gap-7"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  if (link.modeAction) {
                    e.preventDefault();
                    jumpToEstimator(link.modeAction);
                  }
                }}
                className="whitespace-nowrap text-[12px] font-semibold tracking-[0.02em] text-[#072257]/85 transition-colors hover:text-[#072257] lg:text-[13px]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <a
              href="#reservas"
              onClick={(e) => {
                e.preventDefault();
                jumpToEstimator();
              }}
              className="hidden items-center gap-2 whitespace-nowrap rounded-sm bg-[#D9A300] px-3.5 py-2 text-[12px] font-bold tracking-[0.01em] text-[#072257] transition-colors hover:bg-[#c59300] md:inline-flex lg:px-5 lg:py-2.5 lg:text-[13px]"
            >
              <span>Reservar bahía</span>
              <span
                className="inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-[#072257] px-1 text-[10px] font-semibold tabular-nums text-white"
                style={MONO_FONT}
              >
                {selectedSystems.length}
              </span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="rst-mobile-menu"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#072257]/20 bg-white text-[#072257] transition-colors hover:border-[#072257] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              id="rst-mobile-menu"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: EASE_SNAPPY }}
              className="border-b-2 border-[#072257] bg-[#FFFFFF] px-4 pb-6 pt-3 shadow-xl md:hidden"
            >
              <nav
                aria-label="Navegación móvil"
                className="divide-y divide-[#072257]/10"
              >
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => {
                      setMobileMenuOpen(false);
                      if (link.modeAction) {
                        e.preventDefault();
                        jumpToEstimator(link.modeAction);
                      }
                    }}
                    className="flex items-center justify-between py-3.5 text-sm font-semibold text-[#072257]"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="h-4 w-4 text-[#D9A300]" />
                  </a>
                ))}
              </nav>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => jumpToEstimator()}
                  className="flex w-full items-center justify-between rounded-sm bg-[#D9A300] px-4 py-3 text-sm font-bold text-[#072257]"
                >
                  <span>Reservar bahía ({orderCode})</span>
                  <span
                    className="rounded-sm bg-[#072257] px-2 py-0.5 text-[11px] tabular-nums text-white"
                    style={MONO_FONT}
                  >
                    {selectedSystems.length}
                  </span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={CONTACT.phonePrimaryHref}
                    className="flex items-center justify-center gap-1.5 rounded-sm border border-[#072257]/20 py-2.5 text-xs font-semibold text-[#072257]"
                    style={MONO_FONT}
                  >
                    <Phone className="h-3.5 w-3.5 text-[#072257]" />
                    {CONTACT.phonePrimary}
                  </a>
                  <a
                    href={CONTACT.phoneSecondaryHref}
                    className="flex items-center justify-center gap-1.5 rounded-sm border border-[#072257]/20 py-2.5 text-xs font-semibold text-[#072257]"
                    style={MONO_FONT}
                  >
                    <Phone className="h-3.5 w-3.5 text-[#072257]" />
                    {CONTACT.phoneSecondary}
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 2. Dynamic Automotive Video Hero */}
      <section
        id="inicio"
        className="relative flex min-h-[88vh] w-full items-center overflow-hidden bg-[#072257] text-white"
      >
        {/* Background looping video */}
        <video
          src={MEDIA.heroVideo}
          poster={MEDIA.workshopPhoto}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="absolute inset-0 z-0 h-full w-full object-cover object-center"
        />

        {/* Flat deep navy scrim for crisp industrial contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-[#072257]/78"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-r from-[#072257]/85 via-[#072257]/55 to-[#072257]/40"
        />

        {/* 60fps HTML5 technical blueprint & RPM arc overlay */}
        <BlueprintTelemetryCanvas
          mode={clientMode}
          selectedCount={selectedSystems.length}
        />

        <div className="relative z-10 mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="min-w-0 lg:col-span-7 xl:col-span-8">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_SNAPPY }}
              className="flex flex-wrap items-center gap-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#E2E8F0] sm:text-xs"
              style={MONO_FONT}
            >
              <span
                className="inline-block h-2 w-2 shrink-0 bg-[#D9A300]"
                aria-hidden="true"
              />
              <span>Barrio Médico · Surquillo · Av. Víctor Alzamora 256</span>
            </motion.p>

            {/* Superlist-style segmented hero mode switcher */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05, ease: EASE_SNAPPY }}
              className="mt-6 inline-flex rounded-sm border border-white/20 bg-[#091326]/75 p-1 backdrop-blur-sm"
              role="tablist"
              aria-label="Seleccionar tipo de atención"
            >
              {(
                [
                  { id: "particular", label: "Particular", icon: Car },
                  { id: "flota", label: "Flotas", icon: Building2 },
                ] as const
              ).map((tab) => {
                const active = clientMode === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setClientMode(tab.id)}
                    className={`relative inline-flex items-center gap-2 rounded-sm px-4 py-2 text-xs font-bold tracking-[0.04em] uppercase transition-colors sm:px-5 ${
                      active
                        ? "text-[#072257]"
                        : "text-white/80 hover:text-white"
                    }`}
                    style={MONO_FONT}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-mode-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-sm bg-[#D9A300]"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </motion.div>

            {/* Live animated hero copy synced with Particular ↔ Flotas toggle */}
            <AnimatePresence mode="wait">
              <motion.div
                key={clientMode}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EASE_SNAPPY }}
                className="mt-6"
              >
                <h1
                  className="max-w-[18ch] text-[2.25rem] font-bold leading-[1.04] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem] xl:text-[3.9rem]"
                  style={DISPLAY_FONT}
                >
                  {clientMode === "particular"
                    ? "Mecánica multimarca, mantenimiento y flotas con garantía real."
                    : "Atención programada y prioridad de bahía para tu flota empresarial."}
                </h1>

                <p className="mt-5 max-w-[54ch] text-[15px] leading-relaxed text-[#E2E8F0] sm:text-lg">
                  {clientMode === "particular"
                    ? "Diagnóstico técnico honesto, reparación de motor, caja de cambios, suspensión, aire acondicionado y planchado en un solo taller en Surquillo."
                    : "Mantenimiento escalonado de 1 a 25 unidades, control por vehículo, presupuestos cerrados antes de intervenir y atención directa con gerencia."}
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    onClick={() => jumpToEstimator(clientMode)}
                    className="inline-flex items-center justify-center gap-2.5 rounded-sm bg-[#D9A300] px-6 py-3.5 text-sm font-bold text-[#072257] transition-colors hover:bg-[#c59300]"
                  >
                    <span>
                      {clientMode === "particular"
                        ? "Cotizar orden particular"
                        : "Armar plan para flota"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <a
                    href="#servicios"
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/35 bg-[#091326]/40 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
                  >
                    <span>Ver servicios y marcas</span>
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Grounded quick contact specs */}
            <div className="mt-10 grid max-w-2xl grid-cols-2 gap-4 border-t border-white/20 pt-5 sm:grid-cols-3">
              <div>
                <p
                  className="text-[10px] tracking-[0.14em] uppercase text-[#CBD5E1]"
                  style={MONO_FONT}
                >
                  Línea directa
                </p>
                <a
                  href={CONTACT.phonePrimaryHref}
                  className="mt-1 block text-sm font-semibold text-white transition-colors hover:text-[#D9A300]"
                  style={MONO_FONT}
                >
                  {CONTACT.phonePrimary}
                </a>
              </div>
              <div className="border-l border-white/15 pl-4">
                <p
                  className="text-[10px] tracking-[0.14em] uppercase text-[#CBD5E1]"
                  style={MONO_FONT}
                >
                  Segunda central
                </p>
                <a
                  href={CONTACT.phoneSecondaryHref}
                  className="mt-1 block text-sm font-semibold text-white transition-colors hover:text-[#D9A300]"
                  style={MONO_FONT}
                >
                  {CONTACT.phoneSecondary}
                </a>
              </div>
              <div className="col-span-2 border-t border-white/15 pt-3 sm:col-span-1 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                <p
                  className="text-[10px] tracking-[0.14em] uppercase text-[#CBD5E1]"
                  style={MONO_FONT}
                >
                  Cobertura
                </p>
                <p className="mt-1 text-sm font-medium text-white">
                  +25 marcas en taller
                </p>
              </div>
            </div>
          </div>

          {/* Right SVZ industrial status panel */}
          <motion.aside
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: EASE_SNAPPY }}
            className="min-w-0 lg:col-span-5 xl:col-span-4"
            aria-label="Resumen activo de reserva"
          >
            <div className="rounded-sm border border-white/20 bg-[#091326]/86 p-5 backdrop-blur-sm sm:p-6">
              <div className="flex items-center justify-between border-b border-white/15 pb-3.5">
                <span
                  className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#D9A300]"
                  style={MONO_FONT}
                >
                  <span
                    className="h-2 w-2 rounded-full bg-[#D9A300]"
                    aria-hidden="true"
                  />
                  Panel en vivo
                </span>
                <span
                  className="text-[11px] font-medium tabular-nums text-[#CBD5E1]"
                  style={MONO_FONT}
                >
                  {orderCode}
                </span>
              </div>

              <div className="mt-4 space-y-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs text-[#CBD5E1]">Modalidad activa</span>
                  <span
                    className="text-xs font-bold uppercase text-white"
                    style={MONO_FONT}
                  >
                    {clientMode === "flota"
                      ? `Flota (${effectiveUnits} unid.)`
                      : "Particular"}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs text-[#CBD5E1]">Sistemas cargados</span>
                  <span
                    className="text-xs font-bold tabular-nums text-[#D9A300]"
                    style={MONO_FONT}
                  >
                    {selectedSystems.length} / {WORKSHOP_SYSTEMS.length}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs text-[#CBD5E1]">Rango referencial</span>
                  <span
                    className="text-base font-bold tabular-nums text-white"
                    style={MONO_FONT}
                  >
                    {formatPEN(estimate.min)} – {formatPEN(estimate.max)}
                  </span>
                </div>

                <div className="rounded-sm border border-white/12 bg-white/5 px-3.5 py-2.5">
                  <p
                    className="text-[10px] tracking-[0.14em] uppercase text-[#CBD5E1]"
                    style={MONO_FONT}
                  >
                    Bahías sugeridas
                  </p>
                  <p
                    className="mt-1 text-xs font-semibold text-white"
                    style={MONO_FONT}
                  >
                    {recommendedBays}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-2.5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#25D366] px-4 py-3 text-xs font-bold tracking-[0.02em] text-[#072257] transition-colors hover:bg-[#1fc05b]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Reserva directa por WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => jumpToEstimator()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-white/25 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#D9A300] hover:text-[#D9A300]"
                >
                  <span>Ajustar orden en estimador</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.aside>
        </div>
      </section>

      {/* 3. 4 Pillars Trust Strip — bold amber bar with deep navy ink */}
      <section
        aria-label="Pilares de servicio RST Automotriz"
        className="w-full border-y border-[#072257]/15 bg-[#D9A300] text-[#072257]"
      >
        <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 divide-y divide-[#072257]/20 px-4 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:divide-x lg:px-8">
          {TRUST_PILLARS.map((pillar, idx) => (
            <motion.div
              key={pillar.index}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.35,
                delay: idx * 0.06,
                ease: EASE_SNAPPY,
              }}
              className={`py-6 sm:px-5 lg:py-7 ${
                idx === 0 ? "lg:pl-0" : ""
              } ${idx === TRUST_PILLARS.length - 1 ? "lg:pr-0" : ""} ${
                idx >= 2 ? "sm:border-t sm:border-[#072257]/20 lg:border-t-0" : ""
              } ${idx % 2 === 1 ? "sm:border-l sm:border-[#072257]/20" : ""}`}
            >
              <div className="flex items-start gap-3">
                <span
                  className="mt-0.5 text-[11px] font-bold tracking-[0.12em] text-[#072257]/75"
                  style={MONO_FONT}
                >
                  {pillar.index}
                </span>
                <div>
                  <h2
                    className="text-base font-bold leading-tight text-[#072257]"
                    style={DISPLAY_FONT}
                  >
                    {pillar.title}
                  </h2>
                  <p className="mt-1.5 text-[13px] leading-snug text-[#072257]/85">
                    {pillar.detail}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. Multi-Brand Specialty Showcase — real marcas.webp + 8 clickable system cards */}
      <section
        id="servicios"
        className="w-full bg-[#FFFFFF] py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#072257]/12 pb-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p
                className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#072257]/70"
                style={MONO_FONT}
              >
                Servicios Pro · Especialidades multimarca
              </p>
              <h2
                className="mt-2.5 text-3xl font-bold leading-[1.08] tracking-[-0.025em] text-[#072257] sm:text-4xl lg:text-[2.75rem]"
                style={DISPLAY_FONT}
              >
                Selecciona los sistemas y arma tu orden al instante
              </h2>
              <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-[#334155]">
                Cada tarjeta agrega o retira el servicio directamente en el
                estimador de taller. Trabajamos marcas europeas, japonesas,
                coreanas y americanas con equipo de diagnóstico multimarca.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className="inline-flex items-center gap-2 rounded-sm border border-[#072257]/15 bg-[#F2F4F8] px-3.5 py-2 text-xs font-semibold text-[#072257]"
                style={MONO_FONT}
              >
                <span className="h-2 w-2 rounded-full bg-[#D9A300]" />
                <span className="tabular-nums">{selectedSystems.length}</span>{" "}
                {selectedSystems.length === 1
                  ? "sistema en orden"
                  : "sistemas en orden"}
              </span>
              <button
                type="button"
                onClick={() => jumpToEstimator()}
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#072257] px-4 py-2 text-xs font-bold tracking-[0.04em] uppercase text-white transition-colors hover:bg-[#0c3178]"
                style={MONO_FONT}
              >
                <span>Ver presupuesto</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#D9A300]" />
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Framed real multi-brand collage plate */}
            <div id="marcas" className="lg:sticky lg:top-24 lg:col-span-5">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, ease: EASE_SNAPPY }}
                className="overflow-hidden rounded-sm border-2 border-[#072257]/15 bg-white shadow-[0_18px_40px_-24px_rgba(7,34,87,0.3)]"
              >
                <div className="flex items-center justify-between border-b border-[#072257]/12 bg-[#072257] px-4 py-3 text-white">
                  <span
                    className="text-[10px] font-semibold tracking-[0.16em] uppercase"
                    style={MONO_FONT}
                  >
                    Marcas que atendemos
                  </span>
                  <span
                    className="text-[10px] font-semibold tracking-[0.1em] uppercase text-[#D9A300]"
                    style={MONO_FONT}
                  >
                    Surquillo · Multimarca
                  </span>
                </div>

                <div className="bg-white p-4 sm:p-6">
                  <img
                    src={MEDIA.marcas}
                    alt="Marcas atendidas en RST Automotriz: Mercedes-Benz, BMW, Audi, Porsche, Land Rover, MINI, Volkswagen, Jeep, Honda, Ford, Toyota, Volvo, Nissan, Chevrolet, Subaru, Renault, SEAT, Citroën, Peugeot, Hyundai, Mazda, Kia, Suzuki, Mitsubishi y RAM"
                    width={800}
                    height={628}
                    className="h-auto w-full object-contain"
                  />
                </div>

                <div className="border-t border-[#072257]/12 bg-[#F2F4F8] px-4 py-3.5 sm:px-5">
                  <p className="text-xs leading-relaxed text-[#334155]">
                    Soporte técnico para líneas alemanas, británicas,
                    japonesas, coreanas y americanas. ¿Tu marca no figura?
                    Consúltanos directamente al{" "}
                    <a
                      href={CONTACT.phonePrimaryHref}
                      className="font-bold text-[#072257] underline decoration-[#D9A300] underline-offset-2"
                    >
                      {CONTACT.phonePrimary}
                    </a>
                    .
                  </p>
                </div>
              </motion.div>

              {/* Compact live dock connected to the 8 system cards */}
              <div className="mt-4 rounded-sm border border-[#072257]/15 bg-[#091326] p-4 text-white">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#D9A300]"
                    style={MONO_FONT}
                  >
                    Orden rápida · {orderCode}
                  </span>
                  {selectedSystems.length > 0 && (
                    <button
                      type="button"
                      onClick={clearSystems}
                      className="text-[10px] font-medium underline decoration-white/30 underline-offset-2 text-[#CBD5E1] hover:text-white"
                    >
                      Limpiar
                    </button>
                  )}
                </div>

                <p className="mt-2 text-sm font-semibold text-white">
                  {selectedSystemObjects.length > 0
                    ? selectedSystemObjects.map((s) => s.label).join(" · ")
                    : "Ningún sistema seleccionado (evaluación general)"}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-3">
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.12em] text-[#CBD5E1]">
                      Estimado ({clientMode === "flota" ? `${effectiveUnits} unid.` : "1 auto"})
                    </span>
                    <span
                      className="text-base font-bold tabular-nums text-[#D9A300]"
                      style={MONO_FONT}
                    >
                      {formatPEN(estimate.min)} – {formatPEN(estimate.max)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToEstimator()}
                    className="rounded-sm bg-[#D9A300] px-3.5 py-2 text-xs font-bold text-[#072257] transition-colors hover:bg-[#c59300]"
                  >
                    Continuar
                  </button>
                </div>
              </div>
            </div>

            {/* 8 interactive brand-system cards */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {WORKSHOP_SYSTEMS.map((system, index) => {
                  const active = selectedSystems.includes(system.id);
                  return (
                    <motion.button
                      key={system.id}
                      type="button"
                      onClick={() => toggleSystem(system.id)}
                      aria-pressed={active}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.35,
                        delay: Math.min(index * 0.04, 0.24),
                        ease: EASE_SNAPPY,
                      }}
                      className={`group relative flex h-full flex-col justify-between rounded-sm border-2 p-5 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#072257] focus-visible:ring-offset-2 ${
                        active
                          ? "border-[#072257] bg-[#F2F4F8] shadow-[0_10px_28px_-18px_rgba(7,34,87,0.45)]"
                          : "border-[#072257]/12 bg-white hover:border-[#072257]/45 hover:bg-[#F8FAFC]"
                      }`}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-1 bg-[#D9A300]"
                        />
                      )}

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`inline-flex h-9 w-9 items-center justify-center rounded-sm transition-colors ${
                                active
                                  ? "bg-[#072257] text-[#D9A300]"
                                  : "bg-[#F2F4F8] text-[#072257] group-hover:bg-[#072257]/10"
                              }`}
                            >
                              <SystemIcon id={system.id} className="h-4 w-4" />
                            </span>
                            <span
                              className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#475569]"
                              style={MONO_FONT}
                            >
                              {system.bayCode}
                            </span>
                          </div>

                          <span
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-sm border transition-colors ${
                              active
                                ? "border-[#072257] bg-[#072257] text-white"
                                : "border-[#072257]/25 bg-white text-transparent group-hover:border-[#072257]/55"
                            }`}
                            aria-hidden="true"
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                          </span>
                        </div>

                        <h3
                          className="mt-4 text-lg font-bold leading-snug text-[#072257]"
                          style={DISPLAY_FONT}
                        >
                          {system.label}
                        </h3>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-[#475569]">
                          {system.description}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#072257]/10 pt-3.5">
                        <span
                          className="text-xs font-bold tabular-nums text-[#072257]"
                          style={MONO_FONT}
                        >
                          Desde {formatPEN(system.minPrice)}
                        </span>
                        <span
                          className={`text-[11px] font-bold uppercase tracking-[0.06em] ${
                            active
                              ? "text-[#072257]"
                              : "text-[#475569] group-hover:text-[#072257]"
                          }`}
                          style={MONO_FONT}
                        >
                          {active ? "Agregado" : "+ Agregar"}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Dedicated Fleet Callout Banner */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, ease: EASE_SNAPPY }}
                className="mt-6 flex flex-col justify-between gap-5 rounded-sm border-l-4 border-[#D9A300] bg-[#072257] p-6 text-white sm:flex-row sm:items-center"
              >
                <div className="max-w-lg">
                  <p
                    className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#D9A300]"
                    style={MONO_FONT}
                  >
                    Servicio corporativo · 1 a 25 unidades
                  </p>
                  <h3
                    className="mt-1.5 text-xl font-bold text-white"
                    style={DISPLAY_FONT}
                  >
                    Atención a flotas empresariales
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#E2E8F0]">
                    Programamos ingresos escalonados, historial por placa y
                    descuentos por volumen desde 4 vehículos para mantener tu
                    operación activa.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToEstimator("flota")}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-[#D9A300] px-5 py-3 text-xs font-bold uppercase tracking-[0.04em] text-[#072257] transition-colors hover:bg-[#c59300]"
                  style={MONO_FONT}
                >
                  <Building2 className="h-4 w-4" />
                  <span>Cotizar flotas</span>
                </button>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Interactive Work-Order & Fleet Estimator (#091326 dark chassis band) */}
      <section
        id="reservas"
        className="relative w-full overflow-x-clip border-y border-white/10 bg-[#091326] py-16 text-white sm:py-20 lg:py-24"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      >
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p
              className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#D9A300]"
              style={MONO_FONT}
            >
              <span className="h-1.5 w-1.5 bg-[#D9A300]" aria-hidden="true" />
              Reservas · Estimador de orden y flotas
            </p>
            <h2
              className="mt-2.5 text-3xl font-bold leading-[1.08] tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.75rem]"
              style={DISPLAY_FONT}
            >
              Calcula un rango estimado y genera tu orden {orderCode}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#CBD5E1]">
              Los valores en soles (S/) son referenciales para orientar tu
              presupuesto antes de visitar el taller. La cotización final se
              confirma tras diagnóstico en {CONTACT.addressLine}.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left controls column */}
            <div className="min-w-0 space-y-6 rounded-sm border border-white/15 bg-[#072257]/55 p-5 sm:p-7 lg:col-span-7">
              {/* Step 1: Mode switcher with layoutId */}
              <div>
                <p
                  className="mb-3 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#CBD5E1]"
                  style={MONO_FONT}
                >
                  01 / Modalidad de atención
                </p>
                <div
                  className="grid grid-cols-2 gap-1 rounded-sm border border-white/15 bg-[#091326] p-1"
                  role="tablist"
                  aria-label="Modalidad del estimador"
                >
                  {(
                    [
                      {
                        id: "particular",
                        label: "Particular",
                        sub: "1 vehículo",
                        icon: Car,
                      },
                      {
                        id: "flota",
                        label: "Flota empresarial",
                        sub: "1 a 25 unidades",
                        icon: Building2,
                      },
                    ] as const
                  ).map((item) => {
                    const active = clientMode === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setClientMode(item.id)}
                        className={`relative flex items-center justify-center gap-2.5 rounded-sm px-3 py-3 text-left transition-colors sm:px-4 ${
                          active
                            ? "text-[#072257]"
                            : "text-white/80 hover:text-white"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="estimator-mode-pill"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 34,
                            }}
                            className="absolute inset-0 rounded-sm bg-[#D9A300]"
                          />
                        )}
                        <Icon className="relative z-10 h-4 w-4 shrink-0" />
                        <span className="relative z-10 min-w-0">
                          <span className="block truncate text-xs font-bold sm:text-sm">
                            {item.label}
                          </span>
                          <span
                            className={`hidden text-[10px] sm:block ${
                              active ? "text-[#072257]/80" : "text-[#CBD5E1]"
                            }`}
                            style={MONO_FONT}
                          >
                            {item.sub}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Vehicle type */}
              <div>
                <p
                  className="mb-3 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#CBD5E1]"
                  style={MONO_FONT}
                >
                  02 / Tipo de vehículo
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {VEHICLE_OPTIONS.map((option) => {
                    const active = vehicleType === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setVehicleType(option.id)}
                        aria-pressed={active}
                        className={`flex flex-col items-start rounded-sm border p-3.5 text-left transition-all ${
                          active
                            ? "border-[#D9A300] bg-[#D9A300]/12 text-white"
                            : "border-white/15 bg-[#091326]/70 text-[#CBD5E1] hover:border-white/40 hover:text-white"
                        }`}
                      >
                        <VehicleIcon
                          id={option.id}
                          className={`h-4 w-4 ${
                            active ? "text-[#D9A300]" : "text-[#CBD5E1]"
                          }`}
                        />
                        <span className="mt-2.5 text-xs font-bold text-white sm:text-[13px]">
                          {option.label}
                        </span>
                        <span className="mt-0.5 text-[11px] text-[#CBD5E1]">
                          {option.detail}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Fleet unit slider (1–25) */}
              <AnimatePresence initial={false}>
                {clientMode === "flota" ? (
                  <motion.div
                    key="fleet-slider-panel"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25, ease: EASE_SNAPPY }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-sm border border-[#D9A300]/45 bg-[#091326] p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p
                            className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#D9A300]"
                            style={MONO_FONT}
                          >
                            03 / Unidades de tu flota (1 – 25)
                          </p>
                          <p className="mt-1 text-xs text-[#CBD5E1]">
                            {discountRate > 0
                              ? `Descuento estimado por volumen aplicado: -${Math.round(
                                  discountRate * 100
                                )}%`
                              : "Desde 4 unidades aplica beneficio por volumen (5% – 15%)."}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleFleetStep(-1)}
                            aria-label="Reducir unidades"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-white/20 text-white hover:border-[#D9A300] hover:text-[#D9A300]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span
                            className="min-w-[3.2rem] text-center text-lg font-bold tabular-nums text-[#D9A300]"
                            style={MONO_FONT}
                          >
                            {fleetUnits}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFleetStep(1)}
                            aria-label="Aumentar unidades"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-white/20 text-white hover:border-[#D9A300] hover:text-[#D9A300]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4">
                        <input
                          type="range"
                          min={1}
                          max={25}
                          step={1}
                          value={fleetUnits}
                          onChange={(e) => setFleetUnits(Number(e.target.value))}
                          aria-label="Cantidad de unidades en flota"
                          className="h-2 w-full cursor-pointer appearance-none rounded-sm bg-white/15 accent-[#D9A300]"
                        />
                        <div className="mt-3 flex flex-wrap gap-2">
                          {FLEET_PRESETS.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setFleetUnits(preset)}
                              className={`rounded-sm border px-2.5 py-1 text-[11px] font-semibold tabular-nums transition-colors ${
                                fleetUnits === preset
                                  ? "border-[#D9A300] bg-[#D9A300] text-[#072257]"
                                  : "border-white/20 text-[#CBD5E1] hover:border-white/45 hover:text-white"
                              }`}
                              style={MONO_FONT}
                            >
                              {preset} unid.
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="particular-unit-bar"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-white/12 bg-[#091326]/70 px-4 py-3 text-xs text-[#CBD5E1]"
                  >
                    <span>
                      Calculando para <strong className="text-white">1 vehículo particular</strong>.
                    </span>
                    <button
                      type="button"
                      onClick={() => setClientMode("flota")}
                      className="font-semibold text-[#D9A300] underline decoration-[#D9A300]/50 underline-offset-2 hover:text-white"
                    >
                      ¿Gestionas una flota?
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Step 4: Service Checkboxes */}
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p
                    className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#CBD5E1]"
                    style={MONO_FONT}
                  >
                    04 / Sistemas a intervenir ({selectedSystems.length})
                  </p>
                  <div className="flex items-center gap-3 text-[11px]">
                    <button
                      type="button"
                      onClick={selectAllCore}
                      className="font-semibold text-[#D9A300] hover:underline"
                    >
                      Pack preventivo
                    </button>
                    <button
                      type="button"
                      onClick={clearSystems}
                      className="text-[#CBD5E1] hover:text-white hover:underline"
                    >
                      Limpiar
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {WORKSHOP_SYSTEMS.map((service) => {
                    const checked = selectedSystems.includes(service.id);
                    return (
                      <label
                        key={service.id}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-sm border px-3.5 py-2.5 transition-colors ${
                          checked
                            ? "border-[#D9A300] bg-[#D9A300]/14 text-white"
                            : "border-white/15 bg-[#091326]/65 text-[#CBD5E1] hover:border-white/35 hover:text-white"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSystem(service.id)}
                            className="h-4 w-4 shrink-0 rounded-sm accent-[#D9A300]"
                          />
                          <span className="truncate text-xs font-semibold sm:text-[13px]">
                            {service.label}
                          </span>
                        </span>
                        <span
                          className="shrink-0 text-[10px] tabular-nums text-[#CBD5E1]"
                          style={MONO_FONT}
                        >
                          {service.bayCode}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Step 5: Slot & Vehicle note */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p
                    className="mb-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#CBD5E1]"
                    style={MONO_FONT}
                  >
                    05 / Turno preferido
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {SLOT_OPTIONS.map((slot) => {
                      const active = preferredSlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setPreferredSlot(slot.id)}
                          aria-pressed={active}
                          className={`rounded-sm border px-2 py-2 text-center transition-colors ${
                            active
                              ? "border-[#D9A300] bg-[#D9A300] text-[#072257]"
                              : "border-white/15 bg-[#091326]/70 text-[#CBD5E1] hover:border-white/40 hover:text-white"
                          }`}
                        >
                          <span className="block text-[11px] font-bold">
                            {slot.label}
                          </span>
                          <span
                            className={`mt-0.5 block text-[9px] tabular-nums ${
                              active ? "text-[#072257]/85" : "text-[#CBD5E1]/80"
                            }`}
                            style={MONO_FONT}
                          >
                            {slot.window.split(" – ")[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rst-vehicle-note"
                    className="mb-2.5 block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#CBD5E1]"
                    style={MONO_FONT}
                  >
                    Marca / modelo / síntoma
                  </label>
                  <input
                    id="rst-vehicle-note"
                    type="text"
                    value={vehicleNote}
                    onChange={(e) => setVehicleNote(e.target.value)}
                    placeholder="Ej. Hyundai Tucson 2020, ruido al frenar"
                    maxLength={140}
                    className="w-full rounded-sm border border-white/20 bg-[#091326] px-3.5 py-2.5 text-xs text-white placeholder:text-[#94A3B8] focus:border-[#D9A300] focus:outline-none sm:text-[13px]"
                  />
                </div>
              </div>
            </div>

            {/* Right crisp Work Order Ticket (RST-XXXX) */}
            <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-5">
              <div className="overflow-hidden rounded-sm border-2 border-[#D9A300] bg-white text-[#091326] shadow-[0_24px_50px_-20px_rgba(0,0,0,0.55)]">
                {/* White logo manifest header */}
                <div className="flex items-center justify-between gap-3 border-b-2 border-[#072257] bg-white px-5 py-4">
                  <img
                    src={MEDIA.logo}
                    alt="RST Automotriz"
                    width={250}
                    height={64}
                    className="h-7 w-auto object-contain"
                  />
                  <span
                    className="rounded-sm bg-[#D9A300] px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] uppercase text-[#072257]"
                    style={MONO_FONT}
                  >
                    {orderCode}
                  </span>
                </div>

                {/* Budget total readout */}
                <div className="border-b border-[#072257]/12 bg-[#F2F4F8] px-5 py-5">
                  <p
                    className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#475569]"
                    style={MONO_FONT}
                  >
                    Presupuesto referencial estimado
                  </p>
                  <p
                    className="mt-1.5 text-3xl font-bold leading-none tracking-[-0.02em] tabular-nums text-[#072257] sm:text-[2.15rem]"
                    style={DISPLAY_FONT}
                  >
                    {formatPEN(estimate.min)} – {formatPEN(estimate.max)}
                  </p>
                  {discountRate > 0 && (
                    <p
                      className="mt-2 inline-flex items-center gap-1.5 rounded-sm bg-[#072257] px-2 py-0.5 text-[10px] font-semibold text-[#D9A300]"
                      style={MONO_FONT}
                    >
                      AHORRO FLOTA -{Math.round(discountRate * 100)}% (
                      {formatPEN(estimate.savingsMin)} –{" "}
                      {formatPEN(estimate.savingsMax)})
                    </p>
                  )}
                </div>

                {/* Logistics summary */}
                <div className="space-y-3 px-5 py-5">
                  <div className="grid grid-cols-2 gap-3 border-b border-[#072257]/10 pb-3.5 text-xs">
                    <div>
                      <span
                        className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#64748B]"
                        style={MONO_FONT}
                      >
                        <Clock className="h-3 w-3 text-[#072257]" />
                        Tiempo en taller
                      </span>
                      <p className="mt-1 font-bold text-[#072257]">
                        {estimate.leadTime}
                      </p>
                    </div>
                    <div>
                      <span
                        className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#64748B]"
                        style={MONO_FONT}
                      >
                        Bahía sugerida
                      </span>
                      <p
                        className="mt-1 font-bold text-[#072257]"
                        style={MONO_FONT}
                      >
                        {recommendedBays}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 border-b border-[#072257]/10 pb-3.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#475569]">Modalidad</span>
                      <span className="font-semibold text-[#072257]">
                        {clientMode === "flota"
                          ? `Flota (${effectiveUnits} unid.)`
                          : "Particular (1 unid.)"}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#475569]">Vehículo</span>
                      <span className="font-semibold text-[#072257]">
                        {activeVehicle.label}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#475569]">Turno sugerido</span>
                      <span className="font-semibold text-[#072257]">
                        {activeSlot.label} ({activeSlot.window})
                      </span>
                    </div>
                  </div>

                  <div>
                    <p
                      className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#64748B]"
                      style={MONO_FONT}
                    >
                      Detalle de orden
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#334155]">
                      {selectedSystemObjects.length > 0 ? (
                        selectedSystemObjects.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-2"
                          >
                            <span className="flex items-center gap-1.5">
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#072257]" />
                              {item.label}
                            </span>
                            <span
                              className="shrink-0 text-[10px] text-[#64748B]"
                              style={MONO_FONT}
                            >
                              {item.bayCode}
                            </span>
                          </li>
                        ))
                      ) : (
                        <li className="italic text-[#64748B]">
                          Evaluación general e inspección con escáner.
                        </li>
                      )}
                    </ul>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2.5 pt-3">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#25D366] px-4 py-3.5 text-xs font-bold tracking-[0.02em] text-[#072257] transition-colors hover:bg-[#1fc05b] sm:text-sm"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      <span>Reservar por WhatsApp ({CONTACT.phonePrimary})</span>
                    </a>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(workOrderText, "order")}
                        className="inline-flex items-center justify-center gap-2 rounded-sm border-2 border-[#072257] bg-white px-3 py-2.5 text-xs font-bold text-[#072257] transition-colors hover:bg-[#072257] hover:text-white"
                      >
                        {copiedTarget === "order" ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Orden copiada</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copiar {orderCode}</span>
                          </>
                        )}
                      </button>

                      <a
                        href={mailtoHref}
                        className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#072257] px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0c3178]"
                      >
                        <Mail className="h-3.5 w-3.5 text-[#D9A300]" />
                        <span>Enviar correo</span>
                      </a>
                    </div>

                    <p
                      className="pt-1 text-center text-[10px] text-[#64748B]"
                      style={MONO_FONT}
                    >
                      {CONTACT.emailPrimary} · {CONTACT.addressDistrict}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Why RST / Process Timeline + Workshop Proof (#F2F4F8) */}
      <section
        id="conocenos"
        className="w-full bg-[#F2F4F8] py-16 text-[#091326] sm:py-20 lg:py-24"
      >
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p
              className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#072257]/70"
              style={MONO_FONT}
            >
              Conócenos · Proceso de taller
            </p>
            <h2
              className="mt-2.5 text-3xl font-bold leading-[1.08] tracking-[-0.025em] text-[#072257] sm:text-4xl lg:text-[2.6rem]"
              style={DISPLAY_FONT}
            >
              Orden técnico de principio a fin, sin sorpresas al recoger tu
              auto
            </h2>
          </div>

          {/* 4 horizontal steps + animated scroll progress rail */}
          <div ref={processRef} className="relative mt-10">
            <div
              aria-hidden="true"
              className="mb-6 hidden h-1 w-full overflow-hidden rounded-sm bg-[#072257]/12 lg:block"
            >
              <motion.div
                style={{ scaleX: railScaleX, transformOrigin: "left" }}
                className="h-full w-full bg-[#D9A300]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((step, idx) => (
                <motion.article
                  key={step.num}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.38,
                    delay: idx * 0.06,
                    ease: EASE_SNAPPY,
                  }}
                  className="flex flex-col rounded-sm border border-[#072257]/12 bg-white p-6"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-[#072257] text-xs font-bold text-[#D9A300]"
                      style={MONO_FONT}
                    >
                      {step.num}
                    </span>
                    <span
                      className="h-[2px] w-10 bg-[#D9A300]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3
                    className="mt-5 text-lg font-bold leading-snug text-[#072257]"
                    style={DISPLAY_FONT}
                  >
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {step.detail}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>

          {/* Workshop Proof Split using real workshop image */}
          <div className="mt-12 grid grid-cols-1 items-center gap-8 rounded-sm border border-[#072257]/15 bg-white p-5 sm:p-8 lg:grid-cols-12 lg:gap-10">
            <motion.figure
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: EASE_SNAPPY }}
              className="overflow-hidden rounded-sm border border-[#072257]/15 bg-[#091326] lg:col-span-6"
            >
              <img
                src={MEDIA.workshopPhoto}
                alt="Vehículo en bahía técnica con elevador hidráulico y estación de diagnóstico en RST Automotriz"
                width={1280}
                height={720}
                className="aspect-[16/10] w-full object-cover"
              />
              <figcaption
                className="flex items-center justify-between gap-2 bg-[#072257] px-4 py-2.5 text-[10px] tracking-[0.12em] uppercase text-[#E2E8F0]"
                style={MONO_FONT}
              >
                <span>Bahía técnica · Barrio Médico</span>
                <span className="text-[#D9A300]">Surquillo</span>
              </figcaption>
            </motion.figure>

            <div className="lg:col-span-6">
              <p
                className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#072257]/70"
                style={MONO_FONT}
              >
                Respaldo técnico real
              </p>
              <h3
                className="mt-2 text-2xl font-bold leading-tight text-[#072257] sm:text-3xl"
                style={DISPLAY_FONT}
              >
                Un taller preparado tanto para tu auto diario como para toda tu
                flota
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#475569]">
                En {CONTACT.fullAddress}, combinamos mecánica general,
                diagnóstico electrónico, aire acondicionado, carrocería y
                mantenimiento programado para empresas. Sin intermediarios ni
                cambios innecesarios.
              </p>

              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#072257]/12 pt-5">
                <div>
                  <p
                    className="text-2xl font-bold tabular-nums text-[#072257] sm:text-3xl"
                    style={DISPLAY_FONT}
                  >
                    +25
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">
                    Marcas atendidas
                  </p>
                </div>
                <div className="border-l border-[#072257]/12 pl-4">
                  <p
                    className="text-2xl font-bold tabular-nums text-[#072257] sm:text-3xl"
                    style={DISPLAY_FONT}
                  >
                    8
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">
                    Sistemas integrados
                  </p>
                </div>
                <div className="border-l border-[#072257]/12 pl-4">
                  <p
                    className="text-2xl font-bold tabular-nums text-[#072257] sm:text-3xl"
                    style={DISPLAY_FONT}
                  >
                    1–25
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">
                    Unidades por flota
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Google 5-star review style cards (pure static UI, no fake widget scripts) */}
          <div className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex items-center gap-0.5 text-[#D9A300]"
                  aria-label="5 de 5 estrellas"
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-[#D9A300] text-[#D9A300]"
                    />
                  ))}
                </div>
                <span
                  className="text-xs font-bold tracking-[0.04em] uppercase text-[#072257]"
                  style={MONO_FONT}
                >
                  5.0 · Experiencias de clientes
                </span>
              </div>
              <span
                className="text-[11px] text-[#64748B]"
                style={MONO_FONT}
              >
                Tarjetas referenciales para vista previa
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {REVIEW_CARDS.map((review, idx) => (
                <motion.article
                  key={review.name}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.36,
                    delay: idx * 0.06,
                    ease: EASE_SNAPPY,
                  }}
                  className="flex flex-col justify-between rounded-sm border border-[#072257]/12 bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-3.5 w-3.5 fill-[#D9A300] text-[#D9A300]"
                          />
                        ))}
                      </div>
                      <span
                        className="rounded-sm bg-[#F2F4F8] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#475569]"
                        style={MONO_FONT}
                      >
                        Google
                      </span>
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-[#334155]">
                      “{review.quote}”
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#072257]/10 pt-3.5">
                    <div>
                      <p className="text-sm font-bold text-[#072257]">
                        {review.name}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {review.zone} · {review.vehicle}
                      </p>
                    </div>
                    <span
                      className="text-[10px] text-[#64748B]"
                      style={MONO_FONT}
                    >
                      {review.date}
                    </span>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Surquillo Location, Dual Phones & Navy Footer (pb-28 for floating bar) */}
      <footer
        id="contacto"
        className="w-full border-t-4 border-[#D9A300] bg-[#072257] pb-28 pt-16 text-white sm:pt-20"
      >
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Stylized Architectural Map Block for Surquillo */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: EASE_SNAPPY }}
              className="overflow-hidden rounded-sm border border-white/20 bg-[#091326] lg:col-span-6"
            >
              <div className="flex items-center justify-between border-b border-white/15 px-5 py-3">
                <span
                  className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#D9A300]"
                  style={MONO_FONT}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Barrio Médico · Surquillo
                </span>
                <a
                  href={CONTACT.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-white transition-colors hover:text-[#D9A300]"
                >
                  <span>Abrir mapa</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Clean architectural street schematic SVG */}
              <div className="relative h-[260px] w-full bg-[#0a1a3d] sm:h-[300px]">
                <svg
                  viewBox="0 0 600 320"
                  role="img"
                  aria-label="Mapa esquemático de Av. Víctor Alzamora 256, Barrio Médico, Surquillo"
                  className="h-full w-full"
                >
                  {/* City blocks */}
                  <rect width="600" height="320" fill="#091632" />
                  <g fill="#0f2552" stroke="rgba(255,255,255,0.06)" strokeWidth="1">
                    <rect x="20" y="20" width="120" height="65" rx="2" />
                    <rect x="165" y="20" width="140" height="65" rx="2" />
                    <rect x="330" y="20" width="130" height="65" rx="2" />
                    <rect x="485" y="20" width="95" height="65" rx="2" />

                    <rect x="20" y="115" width="120" height="75" rx="2" />
                    <rect x="165" y="115" width="140" height="75" rx="2" />
                    <rect x="330" y="115" width="130" height="75" rx="2" />
                    <rect x="485" y="115" width="95" height="75" rx="2" />

                    <rect x="20" y="220" width="120" height="80" rx="2" />
                    <rect x="165" y="220" width="140" height="80" rx="2" />
                    <rect x="330" y="220" width="130" height="80" rx="2" />
                    <rect x="485" y="220" width="95" height="80" rx="2" />
                  </g>

                  {/* Primary arterial avenues */}
                  <line
                    x1="0"
                    y1="100"
                    x2="600"
                    y2="100"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="12"
                  />
                  <line
                    x1="0"
                    y1="205"
                    x2="600"
                    y2="205"
                    stroke="rgba(217,163,0,0.45)"
                    strokeWidth="14"
                  />
                  <line
                    x1="152"
                    y1="0"
                    x2="152"
                    y2="320"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="12"
                  />
                  <line
                    x1="317"
                    y1="0"
                    x2="317"
                    y2="320"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="10"
                  />
                  <line
                    x1="472"
                    y1="0"
                    x2="472"
                    y2="320"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="12"
                  />

                  {/* Dashed center lane on Av. Víctor Alzamora */}
                  <line
                    x1="0"
                    y1="205"
                    x2="600"
                    y2="205"
                    stroke="#D9A300"
                    strokeWidth="1.5"
                    strokeDasharray="10 10"
                  />

                  {/* Street labels */}
                  <text
                    x="166"
                    y="93"
                    fill="#CBD5E1"
                    fontSize="10"
                    fontFamily="var(--font-mono), monospace"
                    letterSpacing="1"
                  >
                    AV. ANGAMOS ESTE
                  </text>
                  <text
                    x="28"
                    y="196"
                    fill="#D9A300"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="var(--font-mono), monospace"
                    letterSpacing="0.8"
                  >
                    AV. VÍCTOR ALZAMORA
                  </text>
                  <text
                    x="146"
                    y="270"
                    fill="#94A3B8"
                    fontSize="9.5"
                    fontFamily="var(--font-mono), monospace"
                    transform="rotate(-90 146 270)"
                  >
                    REP. DE PANAMÁ
                  </text>
                  <text
                    x="466"
                    y="175"
                    fill="#94A3B8"
                    fontSize="9.5"
                    fontFamily="var(--font-mono), monospace"
                    transform="rotate(-90 466 175)"
                  >
                    TOMÁS MARSANO
                  </text>

                  {/* RST Pin at Av. Víctor Alzamora 256 */}
                  <g transform="translate(278, 198)">
                    <circle r="22" fill="rgba(217,163,0,0.2)" />
                    <circle r="11" fill="#D9A300" stroke="#072257" strokeWidth="3" />
                    <circle r="3.5" fill="#072257" />
                  </g>

                  {/* Callout badge */}
                  <g transform="translate(298, 146)">
                    <rect
                      width="156"
                      height="38"
                      rx="3"
                      fill="#FFFFFF"
                      stroke="#072257"
                      strokeWidth="1.5"
                    />
                    <text
                      x="10"
                      y="16"
                      fill="#072257"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="var(--font-space), sans-serif"
                    >
                      RST Automotriz
                    </text>
                    <text
                      x="10"
                      y="30"
                      fill="#475569"
                      fontSize="9"
                      fontFamily="var(--font-mono), monospace"
                    >
                      Víctor Alzamora 256
                    </text>
                  </g>
                </svg>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 bg-[#091326] px-5 py-3.5 text-xs">
                <span className="text-[#E2E8F0]">{CONTACT.fullAddress}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(CONTACT.fullAddress, "address")}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#D9A300] hover:text-white"
                  style={MONO_FONT}
                >
                  {copiedTarget === "address" ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copiada</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copiar dirección</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>

            {/* Right Contact Directory */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p
                  className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#D9A300]"
                  style={MONO_FONT}
                >
                  Contacto directo · Surquillo
                </p>
                <h2
                  className="mt-2.5 text-3xl font-bold leading-tight tracking-[-0.02em] text-white sm:text-4xl"
                  style={DISPLAY_FONT}
                >
                  Agenda tu ingreso o solicita propuesta para flota
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#E2E8F0]">
                  Atendemos consultas técnicas, reservas de bahía y convenios
                  para empresas con respuesta rápida por teléfono, correo o
                  WhatsApp.
                </p>

                <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {/* Dual Phone Card */}
                  <div className="rounded-sm border border-white/20 bg-white/6 p-5">
                    <p
                      className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#D9A300]"
                      style={MONO_FONT}
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Teléfonos de taller
                    </p>
                    <div className="mt-3 space-y-2">
                      <a
                        href={CONTACT.phonePrimaryHref}
                        className="block text-lg font-bold tabular-nums text-white transition-colors hover:text-[#D9A300]"
                        style={MONO_FONT}
                      >
                        {CONTACT.phonePrimary}
                      </a>
                      <a
                        href={CONTACT.phoneSecondaryHref}
                        className="block text-lg font-bold tabular-nums text-white transition-colors hover:text-[#D9A300]"
                        style={MONO_FONT}
                      >
                        {CONTACT.phoneSecondary}
                      </a>
                    </div>
                  </div>

                  {/* Dual Email Card */}
                  <div className="rounded-sm border border-white/20 bg-white/6 p-5">
                    <p
                      className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#D9A300]"
                      style={MONO_FONT}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Correos directos
                    </p>
                    <div className="mt-3 space-y-2">
                      <a
                        href={`mailto:${CONTACT.emailPrimary}`}
                        className="block break-all text-sm font-semibold text-white transition-colors hover:text-[#D9A300]"
                      >
                        {CONTACT.emailPrimary}
                      </a>
                      <a
                        href={`mailto:${CONTACT.emailSecondary}`}
                        className="block break-all text-xs font-medium text-[#CBD5E1] transition-colors hover:text-[#D9A300]"
                      >
                        {CONTACT.emailSecondary}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#25D366] px-5 py-3.5 text-sm font-bold text-[#072257] transition-colors hover:bg-[#1fc05b]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Reservar por WhatsApp</span>
                </a>
                <a
                  href={mailtoHref}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm border border-white/30 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#D9A300] hover:text-[#D9A300]"
                >
                  <Mail className="h-4 w-4" />
                  <span>Enviar orden {orderCode}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Footer Identity Bar with real RST logo on crisp white badge */}
          <div className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-white/15 pt-8 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center rounded-sm bg-white px-4 py-2 shadow-sm">
                <img
                  src={MEDIA.logo}
                  alt="RST Automotriz — Tu taller de confianza"
                  width={250}
                  height={64}
                  className="h-8 w-auto object-contain"
                />
              </div>
              <div className="text-xs text-[#CBD5E1]">
                <p className="font-semibold text-white">
                  {CONTACT.addressLine}
                </p>
                <p>{CONTACT.addressDistrict}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#E2E8F0]">
              <a href="#servicios" className="hover:text-[#D9A300]">
                Servicios Pro
              </a>
              <a href="#marcas" className="hover:text-[#D9A300]">
                Marcas
              </a>
              <button
                type="button"
                onClick={() => jumpToEstimator("flota")}
                className="hover:text-[#D9A300]"
              >
                Flotas
              </button>
              <a href="#reservas" className="hover:text-[#D9A300]">
                Reservas
              </a>
              <a href="#conocenos" className="hover:text-[#D9A300]">
                Conócenos
              </a>
              <a href="#contacto" className="hover:text-[#D9A300]">
                Contacto
              </a>
            </div>
          </div>

          <div
            className="mt-6 flex flex-col justify-between gap-2 text-[11px] text-[#CBD5E1] sm:flex-row"
            style={MONO_FONT}
          >
            <span>© 2026 {CONTACT.brand} · Surquillo, Lima</span>
            <a
              href={CONTACT.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#D9A300]"
            >
              <span>{CONTACT.website}</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
