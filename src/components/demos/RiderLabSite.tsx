"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crosshair,
  Gauge,
  MapPin,
  Menu,
  RotateCcw,
  ShieldCheck,
  Timer,
  Wrench,
  X,
} from "lucide-react";

type DisciplineId = "mtb" | "ruta" | "gravel" | "ebike";

type ServiceCategory =
  | "MECÁNICA GENERAL"
  | "HIDRÁULICA & FRENOS"
  | "SUSPENSIÓN & CHASIS"
  | "RUEDAS & TENSIONADO"
  | "BIOMEK / FIT 3D"
  | "SISTEMAS E-BIKE";

type FitPhaseId = "flexibility" | "cleats" | "saddle" | "cockpit";

interface DisciplineSpec {
  id: DisciplineId;
  label: string;
  shortCode: string;
  multiplier: number;
  torqueBadge: string;
  torqueDetail: string;
  exampleBike: string;
  specNote: string;
}

interface WorkshopService {
  id: string;
  code: string;
  name: string;
  category: ServiceCategory;
  basePrice: number;
  hours: number;
  fixedPrice?: boolean;
  scope: string;
  recommendedFor?: DisciplineId[];
  disciplineNote: Record<DisciplineId, string>;
}

interface FitPhase {
  id: FitPhaseId;
  index: string;
  shortLabel: string;
  title: string;
  duration: string;
  coord: string;
  summary: string;
  tool: string;
  tolerance: string;
  metrics: { label: string; value: string }[];
  checklist: string[];
  targetPoint: { x: number; y: number; tag: string };
}

interface DropOffSlot {
  id: string;
  day: string;
  window: string;
  capacityLabel: string;
  bay: string;
}

interface ConfirmedTicket {
  code: string;
  clientName: string;
  bikeModel: string;
  phone: string;
  notes: string;
  slot: DropOffSlot;
  discipline: DisciplineSpec;
  services: { code: string; name: string; price: number }[];
  subtotal: number;
  turnaroundDays: number;
  torqueBadge: string;
}

const DISCIPLINES: DisciplineSpec[] = [
  {
    id: "mtb",
    label: "MTB",
    shortCode: "MTB-XC/TR",
    multiplier: 1.18,
    torqueBadge: "TORQUE 10–40 Nm · PIVOTES",
    torqueDetail: "Verificación de bieletas, ejes pasantes Boost y pinzas de 4 pistones.",
    exampleBike: "Trek Fuel EX / Orbea Oiz",
    specNote: "Factor ×1.18 por desmontaje de pivotes, barro y purga de mayor volumen.",
  },
  {
    id: "ruta",
    label: "Ruta",
    shortCode: "RTA-AERO",
    multiplier: 1.0,
    torqueBadge: "TORQUE 4–6 Nm · CARBONO",
    torqueDetail: "Pasta de fricción calibrada en tija, potencia y abrazaderas de carbono.",
    exampleBike: "Specialized Tarmac / Canyon Aeroad",
    specNote: "Factor base ×1.00 con control crítico de cableado integrado y par fino.",
  },
  {
    id: "gravel",
    label: "Gravel",
    shortCode: "GRV-ALL",
    multiplier: 1.08,
    torqueBadge: "TORQUE 5–12 Nm · MIXTO",
    torqueDetail: "Sellado de rodamientos contra polvo fino y revisión de válvulas tubeless.",
    exampleBike: "Specialized Diverge / Canyon Grail",
    specNote: "Factor ×1.08 por sellado adicional de transmisión y centrado bajo carga.",
  },
  {
    id: "ebike",
    label: "E-Bike",
    shortCode: "EBK-PWR",
    multiplier: 1.32,
    torqueBadge: "TORQUE 35–45 Nm · MOTOR",
    torqueDetail: "Protocolo de corte eléctrico, par de anclaje del motor y lectura de sensores.",
    exampleBike: "Specialized Turbo Levo / Orbea Rise",
    specNote: "Factor ×1.32 por protocolo eléctrico, peso en banco y refuerzo de chasis.",
  },
];

const SERVICES: WorkshopService[] = [
  {
    id: "full-maintenance",
    code: "SRV-01",
    name: "Mantenimiento completo",
    category: "MECÁNICA GENERAL",
    basePrice: 260,
    hours: 4.5,
    scope:
      "Desarme integral, limpieza en frío, engrase de dirección y pedalier, calibración de transmisión y chequeo de par.",
    recommendedFor: ["mtb", "ruta", "gravel", "ebike"],
    disciplineNote: {
      mtb: "Incluye revisión de holguras en basculante",
      ruta: "Incluye control de par en cockpit de carbono",
      gravel: "Incluye purga de polvo en sellos y dirección",
      ebike: "Incluye inspección visual de arnés interno",
    },
  },
  {
    id: "drivetrain-ultrasonic",
    code: "SRV-02",
    name: "Transmisión & ultrasonido",
    category: "MECÁNICA GENERAL",
    basePrice: 120,
    hours: 2.0,
    scope:
      "Limpieza en tina ultrasónica de 40 kHz para cadena, cassette y roldanas; medición de elongación y lubricación seca o con cera.",
    disciplineNote: {
      mtb: "Desincrustación profunda para 1×12",
      ruta: "Preparación de baja fricción en cera",
      gravel: "Sellado seco para tierra y arena",
      ebike: "Evaluación de torque sobre cadena reforzada",
    },
  },
  {
    id: "hydraulic-bleed",
    code: "SRV-03",
    name: "Purga de frenos hidráulicos",
    category: "HIDRÁULICA & FRENOS",
    basePrice: 95,
    hours: 1.2,
    scope:
      "Sustitución total de fluido (mineral Shimano o DOT 5.1), purga por vacío, centrado de cálipers y descontaminación de pastillas.",
    recommendedFor: ["mtb", "gravel", "ebike"],
    disciplineNote: {
      mtb: "Delantero + posterior (2 o 4 pistones)",
      ruta: "Purga específica de manetas integradas STI/SRAM",
      gravel: "Calibración fina para discos de 160 mm",
      ebike: "Revisión de pastillas metálicas y disipación",
    },
  },
  {
    id: "front-suspension",
    code: "SRV-04",
    name: "Servicio de suspensión delantera",
    category: "SUSPENSIÓN & CHASIS",
    basePrice: 210,
    hours: 3.0,
    scope:
      "Cambio de retenes y esponjas, limpieza de botellas, aceite hidráulico calibrado y ajuste inicial de sag y rebote.",
    recommendedFor: ["mtb"],
    disciplineNote: {
      mtb: "Recomendado cada 50–100 h de trail",
      ruta: "Solo cuadros con micro-suspensión",
      gravel: "Aplica horquilla gravel o cartucho Future Shock",
      ebike: "Especificación de retenes para carga E-MTB",
    },
  },
  {
    id: "wheel-truing",
    code: "SRV-05",
    name: "Centrado de ruedas",
    category: "RUEDAS & TENSIONADO",
    basePrice: 85,
    hours: 1.5,
    scope:
      "Corrección radial y lateral (±0.2 mm), balance de tensión con tensiómetro digital y verificación de núcleo libre.",
    disciplineNote: {
      mtb: "Alineación de llanta ancha tras impactos",
      ruta: "Balance de tensión para perfil alto de carbono",
      gravel: "Control de radios con carga de bikepacking",
      ebike: "Verificación de cabecillas y eje trasero",
    },
  },
  {
    id: "bike-fit-3d",
    code: "SRV-06",
    name: "Bike Fit Biomecánico 3D",
    category: "BIOMEK / FIT 3D",
    basePrice: 380,
    hours: 2.0,
    fixedPrice: true,
    scope:
      "Sesión clínica en 4 fases con captura lateral a 120 fps, alineación plantar, ajuste de sillín y cockpit, más ficha PDF milimétrica.",
    recommendedFor: ["ruta", "gravel"],
    disciplineNote: {
      mtb: "Tarifa fija · Optimiza ascenso y control técnico",
      ruta: "Tarifa fija · Enfoque en eficiencia y fondo largo",
      gravel: "Tarifa fija · Balance entre confort y tracción",
      ebike: "Tarifa fija · Postura neutra para rutas mixtas",
    },
  },
  {
    id: "ebike-diagnostics",
    code: "SRV-07",
    name: "Diagnóstico E-Bike",
    category: "SISTEMAS E-BIKE",
    basePrice: 145,
    hours: 1.5,
    fixedPrice: true,
    scope:
      "Lectura de estado de batería y ciclos, actualización de firmware (Bosch, Shimano, Brose), revisión de conectores y sensor de velocidad.",
    recommendedFor: ["ebike"],
    disciplineNote: {
      mtb: "Opcional · solo si monta kit o asistencia",
      ruta: "Opcional · solo bicicletas con asistencia eléctrica",
      gravel: "Opcional · revisión e-gravel / range extender",
      ebike: "Recomendado · informe digital de batería y motor",
    },
  },
];

const FIT_PHASES: FitPhase[] = [
  {
    id: "flexibility",
    index: "01",
    shortLabel: "Entrevista & Flexibilidad",
    title: "Entrevista & evaluación de flexibilidad",
    duration: "20 min",
    coord: "AX-01 // BIOMETRÍA BASE",
    summary:
      "Mapeo de historial de lesiones, volumen semanal en Costa Verde o sierra, movilidad pélvica, dorsiflexión de tobillo y asimetrías funcionales fuera de la bici.",
    tool: "Goniómetro digital + camilla clínica",
    tolerance: "±2° simetría articular",
    metrics: [
      { label: "DURACIÓN", value: "20 min" },
      { label: "ÁNGULO CADERA", value: "42°–48°" },
      { label: "EVALUACIÓN", value: "6 tests" },
    ],
    checklist: [
      "Revisión de molestias en rodilla, zona lumbar o cervical.",
      "Medición de ancho de isquiones y longitud real de piernas.",
      "Test funcional de isquiotibiales y estabilidad de core.",
    ],
    targetPoint: { x: 252, y: 74, tag: "CADERA / EJE PÉLVICO" },
  },
  {
    id: "cleats",
    index: "02",
    shortLabel: "Calas & Apoyo",
    title: "Posicionamiento de calas y apoyo plantar",
    duration: "25 min",
    coord: "AX-02 // EJE PEDALIER",
    summary:
      "Alineación longitudinal, lateral (Q-factor) y rotacional de cada cala sobre el primer y quinto metatarso para estabilizar el tracking de rodilla bajo carga.",
    tool: "Plomada láser + plantilla de presión",
    tolerance: "±1.5° rotación plantar",
    metrics: [
      { label: "DURACIÓN", value: "25 min" },
      { label: "Q-FACTOR", value: "±2 mm" },
      { label: "EJE METATARSO", value: "±1 mm" },
    ],
    checklist: [
      "Localización exacta del eje metatarsiano en zapatilla.",
      "Control de valgo/varo con cuñas internas o plantillas.",
      "Verificación de plomada vertical rodilla-eje (KOPS base).",
    ],
    targetPoint: { x: 328, y: 254, tag: "CALA / EJE PEDAL" },
  },
  {
    id: "saddle",
    index: "03",
    shortLabel: "Geometría Dinámica",
    title: "Geometría dinámica: sillín y ángulo de rodilla",
    duration: "35 min",
    coord: "AX-03 // TRIÁNGULO POSTERIOR",
    summary:
      "Ajuste fino sobre rodillo con captura cinemática lateral a 120 fps. Definimos altura, retroceso y nivelación de sillín según cadencia real y zona de potencia.",
    tool: "Captura 120 fps + nivel láser",
    tolerance: "±1 mm altura / retroceso",
    metrics: [
      { label: "DURACIÓN", value: "35 min" },
      { label: "EXTENSIÓN RODILLA", value: "140°–148°" },
      { label: "TOLERANCIA", value: "±1 mm" },
    ],
    checklist: [
      "Eliminación de balanceo pélvico en pedaleo sostenido.",
      "Validación de inclinación de sillín (0° a -2° según disciplina).",
      "Comparativa angular antes/después en cadencia de crucero.",
    ],
    targetPoint: { x: 235, y: 80, tag: "SILLÍN / RETROCESO" },
  },
  {
    id: "cockpit",
    index: "04",
    shortLabel: "Reporte milimétrico",
    title: "Cockpit, reach/stack y reporte milimétrico",
    duration: "15 min",
    coord: "AX-04 // FICHA FINAL PDF",
    summary:
      "Calibración de longitud e inclinación de potencia, espaciadores de dirección y ángulo de manetas. Entrega de plano X/Y reproducible para cualquier futura bicicleta.",
    tool: "Dinamómetro Wera + plantilla X/Y",
    tolerance: "±1 mm stack & reach",
    metrics: [
      { label: "DURACIÓN", value: "15 min" },
      { label: "STACK / REACH", value: "±1 mm" },
      { label: "ENTREGABLE", value: "Ficha X/Y" },
    ],
    checklist: [
      "Ajuste de alcance neutro para hombros y muñecas sin bloqueo.",
      "Apriete final con torquímetro calibrado según fabricante.",
      "Entrega de tabla de coordenadas X/Y para réplica en viajes.",
    ],
    targetPoint: { x: 446, y: 98, tag: "COCKPIT / REACH" },
  },
];

const DROP_OFF_SLOTS: DropOffSlot[] = [
  { id: "lun-am", day: "Lun", window: "09:00–12:00", capacityLabel: "2 cupos", bay: "BANCO A" },
  { id: "mar-am", day: "Mar", window: "09:00–12:00", capacityLabel: "1 cupo", bay: "BANCO B" },
  { id: "mie-pm", day: "Mié", window: "14:00–18:00", capacityLabel: "3 cupos", bay: "BANCO A" },
  { id: "jue-am", day: "Jue", window: "09:00–12:00", capacityLabel: "2 cupos", bay: "BANCO C" },
  { id: "vie-pm", day: "Vie", window: "14:00–18:00", capacityLabel: "1 cupo", bay: "BANCO B" },
  { id: "sab-am", day: "Sáb", window: "09:00–13:00", capacityLabel: "2 cupos", bay: "BANCO A" },
];

const WORKSHOP_STANDARDS = [
  { code: "STD-01", label: "TORQUÍMETROS", value: "Calibración ±2% (1–60 Nm)" },
  { code: "STD-02", label: "ULTRASONIDO", value: "Baño térmico 40 kHz" },
  { code: "STD-03", label: "HIDRÁULICA", value: "Fluido mineral / DOT 5.1" },
  { code: "STD-04", label: "BIKE FIT", value: "Registro óptico 120 fps" },
];

function computeServicePrice(service: WorkshopService, discipline: DisciplineSpec): number {
  if (service.fixedPrice) {
    return service.basePrice;
  }
  return Math.round((service.basePrice * discipline.multiplier) / 5) * 5;
}

function computeTurnaroundDays(totalHours: number): number {
  if (totalHours <= 0) return 0;
  if (totalHours <= 2.2) return 1;
  if (totalHours <= 4.8) return 2;
  if (totalHours <= 7.5) return 3;
  return 4;
}

function computeTorqueBadge(
  discipline: DisciplineSpec,
  selectedIds: string[],
): string {
  if (selectedIds.includes("ebike-diagnostics") || discipline.id === "ebike") {
    return "TORQUE 35–45 Nm · MOTOR";
  }
  if (selectedIds.includes("front-suspension")) {
    return "TORQUE 5–12 Nm · RETENES & EJE";
  }
  if (selectedIds.length === 1 && selectedIds[0] === "wheel-truing") {
    return "TENSIÓN 95–120 kgf · RADIOS";
  }
  return discipline.torqueBadge;
}

function generateWorkOrderCode(
  clientName: string,
  bikeModel: string,
  slotId: string,
  phone: string,
  disciplineId: DisciplineId,
  serviceIds: string[],
): string {
  const payload = [
    clientName.trim().toLowerCase(),
    bikeModel.trim().toLowerCase(),
    slotId,
    phone.replace(/\D/g, ""),
    disciplineId,
    [...serviceIds].sort().join(","),
  ].join("|");

  let hash = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const num = 1000 + ((hash >>> 0) % 9000);
  return `RL-2027-${String(num).padStart(4, "0")}`;
}

function buildBarcodeBars(code: string): { x: number; width: number }[] {
  const bars: { x: number; width: number }[] = [];
  let cursor = 0;
  for (let i = 0; i < code.length; i += 1) {
    const val = code.charCodeAt(i);
    const w1 = (val % 3) + 1;
    bars.push({ x: cursor, width: w1 });
    cursor += w1 + 2;
    const w2 = ((val >> 2) % 2) + 1;
    bars.push({ x: cursor, width: w2 });
    cursor += w2 + ((val % 2) + 1);
  }
  return bars;
}

function formatSoles(amount: number): string {
  return `S/ ${amount.toLocaleString("es-PE")}`;
}

function BicycleBlueprintSvg({ phase }: { phase: FitPhase }) {
  const isFlex = phase.id === "flexibility";
  const isCleats = phase.id === "cleats";
  const isSaddle = phase.id === "saddle";
  const isCockpit = phase.id === "cockpit";

  return (
    <svg
      viewBox="0 0 640 380"
      className="block h-auto w-full select-none"
      role="img"
      aria-label={`Diagrama técnico de geometría de bicicleta destacando: ${phase.title}`}
    >
      <defs>
        <pattern
          id="rl-cad-minor"
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke="#CBD0CB"
            strokeWidth="0.6"
            strokeOpacity="0.65"
          />
        </pattern>
      </defs>

      <rect x="0" y="0" width="640" height="380" fill="#F4F5F3" />
      <rect x="0" y="0" width="640" height="380" fill="url(#rl-cad-minor)" />

      {/* Outer CAD border ticks */}
      <g stroke="#9AA2A7" strokeWidth="1" fill="none">
        <line x1="20" y1="20" x2="620" y2="20" strokeOpacity="0.5" />
        <line x1="20" y1="356" x2="620" y2="356" strokeOpacity="0.5" />
        <line x1="20" y1="20" x2="20" y2="356" strokeOpacity="0.5" />
        <line x1="620" y1="20" x2="620" y2="356" strokeOpacity="0.5" />
      </g>

      {/* Coordinate labels */}
      <g
        fill="#525A60"
        fontSize="9"
        fontFamily="var(--font-mono), monospace"
        letterSpacing="0.08em"
      >
        <text x="30" y="36">
          FIG. 02 // PLANO DE AJUSTE BIOMECÁNICO
        </text>
        <text x="610" y="36" textAnchor="end">
          {phase.coord}
        </text>
        <text x="30" y="346">
          ESCALA 1:12 · TOLERANCIA {phase.tolerance.toUpperCase()}
        </text>
        <text x="610" y="346" textAnchor="end">
          REF: X-0 / Y-0 (BB)
        </text>
      </g>

      {/* Ground datum line */}
      <line
        x1="44"
        y1="324"
        x2="596"
        y2="324"
        stroke="#14181B"
        strokeWidth="1.1"
        strokeOpacity="0.5"
      />
      {/* Hub datum */}
      <line
        x1="70"
        y1="238"
        x2="570"
        y2="238"
        stroke="#7E868C"
        strokeWidth="0.7"
        strokeDasharray="4 4"
      />
      {/* BB vertical reference */}
      <line
        x1="288"
        y1="52"
        x2="288"
        y2="330"
        stroke="#7E868C"
        strokeWidth="0.7"
        strokeDasharray="3 4"
      />

      {/* Wheels (rear: 180,238 / front: 466,238 / r=86) */}
      <g fill="none">
        {/* Rear wheel */}
        <circle cx="180" cy="238" r="86" stroke="#14181B" strokeWidth="2.4" />
        <circle cx="180" cy="238" r="78" stroke="#14181B" strokeWidth="0.9" strokeOpacity="0.6" />
        <circle cx="180" cy="238" r="14" stroke="#525A60" strokeWidth="1" />
        <circle cx="180" cy="238" r="4" fill="#14181B" />
        {/* Front wheel */}
        <circle cx="466" cy="238" r="86" stroke="#14181B" strokeWidth="2.4" />
        <circle cx="466" cy="238" r="78" stroke="#14181B" strokeWidth="0.9" strokeOpacity="0.6" />
        <circle cx="466" cy="238" r="7" stroke="#525A60" strokeWidth="1" />
        <circle cx="466" cy="238" r="4" fill="#14181B" />

        {/* Minimal drafting spokes */}
        {[0, 30, 60, 90, 120, 150].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const dx = Math.cos(rad) * 78;
          const dy = Math.sin(rad) * 78;
          return (
            <g key={deg} stroke="#9AA2A7" strokeWidth="0.6" strokeOpacity="0.55">
              <line x1={180 - dx} y1={238 - dy} x2={180 + dx} y2={238 + dy} />
              <line x1={466 - dx} y1={238 - dy} x2={466 + dx} y2={238 + dy} />
            </g>
          );
        })}
      </g>

      {/* Chain & drivetrain hint */}
      <g stroke="#525A60" strokeWidth="1" fill="none">
        <line x1="180" y1="224" x2="288" y2="232" strokeDasharray="3 2" />
        <line x1="180" y1="252" x2="288" y2="276" strokeDasharray="3 2" />
        <circle cx="288" cy="254" r="22" stroke="#14181B" strokeWidth="1.2" />
        <circle cx="288" cy="254" r="8" stroke="#14181B" strokeWidth="1" />
      </g>

      {/* Bike Frame Geometry */}
      <g
        fill="none"
        stroke="#14181B"
        strokeWidth="3.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {/* Chainstay */}
        <line x1="180" y1="238" x2="288" y2="254" strokeWidth="2.8" />
        {/* Seatstay (dropped modern junction) */}
        <line x1="180" y1="238" x2="256" y2="147" strokeWidth="2.2" />
        {/* Seat tube */}
        <line x1="288" y1="254" x2="252" y2="134" />
        {/* Down tube */}
        <line x1="288" y1="254" x2="425" y2="152" strokeWidth="4.4" />
        {/* Top tube */}
        <line x1="252" y1="134" x2="416" y2="122" strokeWidth="3.4" />
        {/* Head tube */}
        <line x1="414" y1="117" x2="428" y2="160" strokeWidth="4.6" />
        {/* Fork blade */}
        <path d="M 426 158 L 466 238" strokeWidth="3.2" />
      </g>

      {/* Seatpost & Saddle */}
      <g fill="none" stroke="#14181B" strokeLinecap="square">
        <line x1="252" y1="134" x2="236" y2="85" strokeWidth="2.6" />
        <path d="M 197 80 L 269 80 L 254 85 L 210 85 Z" fill="#14181B" strokeWidth="1" />
      </g>

      {/* Stem & Drop Handlebar */}
      <g fill="none" stroke="#14181B" strokeWidth="2.6" strokeLinecap="square">
        <line x1="414" y1="117" x2="409" y2="100" strokeWidth="3" />
        <line x1="409" y1="100" x2="446" y2="98" strokeWidth="3" />
        <path d="M 446 98 L 462 94 C 472 95 470 116 456 122 L 438 122" strokeWidth="2.6" />
        {/* Brake hood */}
        <path d="M 456 94 L 462 82 L 466 84 L 463 95" strokeWidth="2.2" />
      </g>

      {/* Horizontal crank & cleat/shoe outline */}
      <g>
        <line
          x1="288"
          y1="254"
          x2="328"
          y2="254"
          stroke="#14181B"
          strokeWidth="2.8"
        />
        <rect
          x="321"
          y="251"
          width="14"
          height="6"
          fill="#ECEEEB"
          stroke="#14181B"
          strokeWidth="1.2"
        />
        <path
          d="M 304 246 L 340 246 L 346 251 L 304 251 Z"
          fill="none"
          stroke="#525A60"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
      </g>

      {/* Faint Rider Biomechanical Kinematic Skeleton */}
      <g
        fill="none"
        stroke="#525A60"
        strokeWidth="1.2"
        strokeDasharray="4 4"
        strokeOpacity="0.45"
      >
        <line x1="234" y1="72" x2="328" y2="184" />
        <line x1="328" y1="184" x2="328" y2="251" />
        <line x1="234" y1="72" x2="378" y2="42" />
        <line x1="378" y1="42" x2="424" y2="70" />
        <line x1="424" y1="70" x2="460" y2="90" />
        <circle cx="234" cy="72" r="4" fill="#F4F5F3" />
        <circle cx="328" cy="184" r="4" fill="#F4F5F3" />
        <circle cx="378" cy="42" r="4" fill="#F4F5F3" />
      </g>

      {/* Phase 01: Flexibility / Pelvic Envelope Highlight */}
      {isFlex && (
        <g>
          <polygon
            points="234,72 378,42 328,184"
            fill="#1F4FE0"
            fillOpacity="0.1"
            stroke="#1F4FE0"
            strokeWidth="1.8"
          />
          <path
            d="M 272 64 A 40 40 0 0 1 258 101"
            fill="none"
            stroke="#1F4FE0"
            strokeWidth="2"
          />
          <circle cx="234" cy="72" r="14" fill="none" stroke="#1F4FE0" strokeWidth="1.2" strokeDasharray="3 2" />
          <circle cx="234" cy="72" r="5" fill="#1F4FE0" />
          <circle cx="378" cy="42" r="4" fill="#1F4FE0" />
          <circle cx="328" cy="184" r="4" fill="#1F4FE0" />
          <rect x="74" y="54" width="128" height="36" fill="#1F4FE0" />
          <text
            x="84"
            y="69"
            fill="#FFFFFF"
            fontSize="9"
            fontFamily="var(--font-mono), monospace"
            fontWeight="700"
          >
            ÁNGULO CADERA
          </text>
          <text
            x="84"
            y="82"
            fill="#DCE5FC"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
          >
            42°–48° · TEST BASE
          </text>
          <line x1="202" y1="72" x2="220" y2="72" stroke="#1F4FE0" strokeWidth="1.4" />
        </g>
      )}

      {/* Phase 02: Cleat & KOPS Plumb Line Highlight */}
      {isCleats && (
        <g>
          <line
            x1="328"
            y1="170"
            x2="328"
            y2="296"
            stroke="#1F4FE0"
            strokeWidth="2"
            strokeDasharray="5 3"
          />
          <circle cx="328" cy="254" r="22" fill="#1F4FE0" fillOpacity="0.14" stroke="#1F4FE0" strokeWidth="1.8" />
          <circle cx="328" cy="254" r="6" fill="#1F4FE0" />
          <circle cx="328" cy="184" r="5" fill="#1F4FE0" />
          {/* Q-factor horizontal bracket */}
          <line x1="296" y1="290" x2="360" y2="290" stroke="#1F4FE0" strokeWidth="1.5" />
          <line x1="296" y1="284" x2="296" y2="296" stroke="#1F4FE0" strokeWidth="1.5" />
          <line x1="360" y1="284" x2="360" y2="296" stroke="#1F4FE0" strokeWidth="1.5" />
          <rect x="372" y="274" width="144" height="36" fill="#1F4FE0" />
          <text
            x="382"
            y="289"
            fill="#FFFFFF"
            fontSize="9"
            fontFamily="var(--font-mono), monospace"
            fontWeight="700"
          >
            KOPS + CALA ±1 mm
          </text>
          <text
            x="382"
            y="302"
            fill="#DCE5FC"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
          >
            ROTACIÓN ±1.5°
          </text>
          <line x1="350" y1="254" x2="386" y2="274" stroke="#1F4FE0" strokeWidth="1.4" />
        </g>
      )}

      {/* Phase 03: Saddle Height, Setback & Knee Angle */}
      {isSaddle && (
        <g>
          {/* Saddle height line from BB to saddle */}
          <line
            x1="288"
            y1="254"
            x2="236"
            y2="86"
            stroke="#1F4FE0"
            strokeWidth="2.2"
          />
          {/* Setback bracket at top */}
          <line x1="234" y1="58" x2="288" y2="58" stroke="#1F4FE0" strokeWidth="1.8" />
          <line x1="234" y1="52" x2="234" y2="66" stroke="#1F4FE0" strokeWidth="1.5" />
          <line x1="288" y1="52" x2="288" y2="66" stroke="#1F4FE0" strokeWidth="1.5" />
          {/* Highlighted saddle target */}
          <circle cx="235" cy="80" r="16" fill="#1F4FE0" fillOpacity="0.14" stroke="#1F4FE0" strokeWidth="1.8" />
          <circle cx="235" cy="80" r="5" fill="#1F4FE0" />
          {/* Knee flexion angle arc */}
          <path
            d="M 310 165 A 28 28 0 0 1 328 212"
            fill="none"
            stroke="#1F4FE0"
            strokeWidth="2.2"
          />
          <circle cx="328" cy="184" r="5" fill="#1F4FE0" />
          <rect x="66" y="64" width="142" height="36" fill="#1F4FE0" />
          <text
            x="76"
            y="79"
            fill="#FFFFFF"
            fontSize="9"
            fontFamily="var(--font-mono), monospace"
            fontWeight="700"
          >
            SILLÍN ±1 mm
          </text>
          <text
            x="76"
            y="92"
            fill="#DCE5FC"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
          >
            RODILLA 140°–148°
          </text>
          <line x1="208" y1="80" x2="219" y2="80" stroke="#1F4FE0" strokeWidth="1.4" />
        </g>
      )}

      {/* Phase 04: Cockpit, Stack & Reach */}
      {isCockpit && (
        <g>
          {/* Stack vertical guide from BB y=254 to HTT y=122 */}
          <line
            x1="416"
            y1="122"
            x2="416"
            y2="254"
            stroke="#1F4FE0"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
          {/* Reach horizontal guide from BB x=288 to HTT x=416 */}
          <line
            x1="288"
            y1="122"
            x2="416"
            y2="122"
            stroke="#1F4FE0"
            strokeWidth="2"
          />
          <circle cx="288" cy="122" r="3.5" fill="#1F4FE0" />
          <circle cx="416" cy="122" r="4.5" fill="#1F4FE0" />
          {/* Cockpit target reticle */}
          <circle cx="446" cy="98" r="20" fill="#1F4FE0" fillOpacity="0.14" stroke="#1F4FE0" strokeWidth="1.8" />
          <circle cx="446" cy="98" r="5" fill="#1F4FE0" />
          <line x1="420" y1="98" x2="472" y2="98" stroke="#1F4FE0" strokeWidth="0.9" />
          <line x1="446" y1="72" x2="446" y2="124" stroke="#1F4FE0" strokeWidth="0.9" />
          <rect x="478" y="62" width="128" height="36" fill="#1F4FE0" />
          <text
            x="488"
            y="77"
            fill="#FFFFFF"
            fontSize="9"
            fontFamily="var(--font-mono), monospace"
            fontWeight="700"
          >
            STACK / REACH
          </text>
          <text
            x="488"
            y="90"
            fill="#DCE5FC"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
          >
            REPORTE ±1 mm
          </text>
          <line x1="464" y1="88" x2="478" y2="80" stroke="#1F4FE0" strokeWidth="1.4" />
          <text
            x="352"
            y="114"
            textAnchor="middle"
            fill="#1F4FE0"
            fontSize="9"
            fontWeight="700"
            fontFamily="var(--font-mono), monospace"
          >
            REACH
          </text>
          <text
            x="424"
            y="192"
            fill="#1F4FE0"
            fontSize="9"
            fontWeight="700"
            fontFamily="var(--font-mono), monospace"
          >
            STACK
          </text>
        </g>
      )}
    </svg>
  );
}

export function RiderLabSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDiscipline, setSelectedDiscipline] = useState<DisciplineId>("mtb");
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([
    "full-maintenance",
    "hydraulic-bleed",
  ]);
  const [activePhaseIndex, setActivePhaseIndex] = useState<number>(2);

  // Drop-off scheduler state
  const [clientName, setClientName] = useState("");
  const [bikeModel, setBikeModel] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedSlotId, setSelectedSlotId] = useState<string>(DROP_OFF_SLOTS[0].id);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedTicket, setConfirmedTicket] = useState<ConfirmedTicket | null>(null);
  const [attachedFromQuote, setAttachedFromQuote] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const activeDiscipline = useMemo(
    () => DISCIPLINES.find((d) => d.id === selectedDiscipline) ?? DISCIPLINES[0],
    [selectedDiscipline],
  );

  const itemizedServices = useMemo(() => {
    return SERVICES.filter((service) => selectedServiceIds.includes(service.id)).map(
      (service) => ({
        service,
        price: computeServicePrice(service, activeDiscipline),
      }),
    );
  }, [selectedServiceIds, activeDiscipline]);

  const subtotal = useMemo(
    () => itemizedServices.reduce((acc, item) => acc + item.price, 0),
    [itemizedServices],
  );

  const totalHours = useMemo(
    () => itemizedServices.reduce((acc, item) => acc + item.service.hours, 0),
    [itemizedServices],
  );

  const turnaroundDays = useMemo(() => computeTurnaroundDays(totalHours), [totalHours]);

  const torqueBadge = useMemo(
    () => computeTorqueBadge(activeDiscipline, selectedServiceIds),
    [activeDiscipline, selectedServiceIds],
  );

  const activePhase = FIT_PHASES[activePhaseIndex] ?? FIT_PHASES[0];

  const groupedServices = useMemo(() => {
    const groups: { category: ServiceCategory; items: WorkshopService[] }[] = [];
    for (const service of SERVICES) {
      const existing = groups.find((g) => g.category === service.category);
      if (existing) {
        existing.items.push(service);
      } else {
        groups.push({ category: service.category, items: [service] });
      }
    }
    return groups;
  }, []);

  const selectedSlot = useMemo(
    () => DROP_OFF_SLOTS.find((s) => s.id === selectedSlotId) ?? DROP_OFF_SLOTS[0],
    [selectedSlotId],
  );

  const previewTicketCode = useMemo(
    () =>
      generateWorkOrderCode(
        clientName || "CLIENTE",
        bikeModel || activeDiscipline.exampleBike,
        selectedSlotId,
        phone || "000000000",
        selectedDiscipline,
        selectedServiceIds,
      ),
    [
      clientName,
      bikeModel,
      activeDiscipline.exampleBike,
      selectedSlotId,
      phone,
      selectedDiscipline,
      selectedServiceIds,
    ],
  );

  const barcodeBars = useMemo(
    () => buildBarcodeBars(confirmedTicket ? confirmedTicket.code : previewTicketCode),
    [confirmedTicket, previewTicketCode],
  );

  function toggleService(serviceId: string) {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
    setConfirmedTicket(null);
  }

  function selectDiscipline(disciplineId: DisciplineId) {
    setSelectedDiscipline(disciplineId);
    setConfirmedTicket(null);
  }

  function scrollToSection(sectionId: string) {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleSendOrderToScheduler() {
    if (selectedServiceIds.length === 0) {
      setSelectedServiceIds(["full-maintenance"]);
    }
    if (!bikeModel.trim()) {
      setBikeModel(activeDiscipline.exampleBike.split(" / ")[0] ?? "");
    }
    setAttachedFromQuote(true);
    setFormError(null);
    setConfirmedTicket(null);
    scrollToSection("rl-agenda");
  }

  function handleAddBikeFitFromStepper() {
    setSelectedServiceIds((prev) =>
      prev.includes("bike-fit-3d") ? prev : [...prev, "bike-fit-3d"],
    );
    setConfirmedTicket(null);
    scrollToSection("rl-cotizador");
  }

  function handleResetQuote() {
    setSelectedServiceIds([]);
    setAttachedFromQuote(false);
    setConfirmedTicket(null);
  }

  function handleApplyRacePreset() {
    setSelectedServiceIds(
      selectedDiscipline === "ebike"
        ? ["full-maintenance", "hydraulic-bleed", "ebike-diagnostics"]
        : ["full-maintenance", "drivetrain-ultrasonic", "wheel-truing"],
    );
    setConfirmedTicket(null);
  }

  function handleSchedulerSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = clientName.trim();
    const trimmedBike = bikeModel.trim();
    const digitsPhone = phone.replace(/\D/g, "");

    if (!trimmedName || trimmedName.length < 3) {
      setFormError("ERROR // Ingresa el nombre completo del titular.");
      return;
    }
    if (!trimmedBike || trimmedBike.length < 2) {
      setFormError("ERROR // Indica la marca y modelo de la bicicleta.");
      return;
    }
    if (digitsPhone.length < 7) {
      setFormError("ERROR // Ingresa un teléfono o WhatsApp válido (mín. 7 dígitos).");
      return;
    }
    if (itemizedServices.length === 0) {
      setFormError("ERROR // Selecciona al menos un servicio técnico en el cotizador.");
      return;
    }

    setFormError(null);
    const code = generateWorkOrderCode(
      trimmedName,
      trimmedBike,
      selectedSlot.id,
      digitsPhone,
      activeDiscipline.id,
      selectedServiceIds,
    );

    setConfirmedTicket({
      code,
      clientName: trimmedName,
      bikeModel: trimmedBike,
      phone: phone.trim(),
      notes: notes.trim(),
      slot: selectedSlot,
      discipline: activeDiscipline,
      services: itemizedServices.map(({ service, price }) => ({
        code: service.code,
        name: service.name,
        price,
      })),
      subtotal,
      turnaroundDays,
      torqueBadge,
    });
    setCopiedCode(false);
  }

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
    } catch {
      setCopiedCode(true);
    }
  }

  const hasBikeFitSelected = selectedServiceIds.includes("bike-fit-3d");

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#ECEEEB] font-sans text-[#14181B] selection:bg-[#1F4FE0] selection:text-white">
      {/* SECTION 01: TECHNICAL SPEC-SHEET HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#CBD0CB] bg-[#ECEEEB]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-4 lg:gap-6">
            <a
              href="#rl-top"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("rl-top");
              }}
              className="flex shrink-0 items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4FE0]"
            >
              <span
                className="flex h-6 w-6 items-center justify-center bg-[#14181B] font-mono text-[10px] font-bold tracking-tight text-[#ECEEEB]"
                aria-hidden="true"
              >
                RL
              </span>
              <span className="font-space text-[15px] font-bold uppercase tracking-[0.06em] text-[#14181B]">
                RIDER LAB
              </span>
            </a>

            <div className="hidden h-7 w-px bg-[#CBD0CB] md:block" aria-hidden="true" />

            <div className="hidden items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-[#4A5258] md:flex">
              <span className="inline-block h-1.5 w-1.5 bg-[#1F4FE0]" aria-hidden="true" />
              <span className="tabular-nums">MIRAFLORES / 12°06&apos;S</span>
            </div>
          </div>

          <nav
            className="hidden items-center gap-6 lg:flex xl:gap-8"
            aria-label="Navegación principal"
          >
            <button
              type="button"
              onClick={() => scrollToSection("rl-cotizador")}
              className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.08em] text-[#4A5258] transition-colors hover:text-[#14181B]"
            >
              01 Servicios
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("rl-bikefit")}
              className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.08em] text-[#4A5258] transition-colors hover:text-[#14181B]"
            >
              02 Bike Fit
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("rl-agenda")}
              className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.08em] text-[#4A5258] transition-colors hover:text-[#14181B]"
            >
              03 Agenda
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("rl-footer")}
              className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.08em] text-[#4A5258] transition-colors hover:text-[#14181B]"
            >
              04 Taller
            </button>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToSection("rl-cotizador")}
              className="cursor-pointer border border-[#1F4FE0] bg-[#1F4FE0] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:border-[#183FB8] hover:bg-[#183FB8] sm:px-5"
            >
              COTIZAR
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#CBD0CB] bg-[#F4F5F3] text-[#14181B] transition-colors hover:border-[#14181B] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {mobileMenuOpen && (
          <div className="border-t border-[#CBD0CB] bg-[#F4F5F3] lg:hidden">
            <div className="mx-auto max-w-[1440px] divide-y divide-[#CBD0CB] px-4 py-2 sm:px-6">
              <div className="flex items-center justify-between py-3 font-mono text-[10px] tracking-[0.08em] text-[#4A5258]">
                <span>MIRAFLORES / 12°06&apos;S</span>
                <span className="text-[#1F4FE0]">● BANCO ACTIVO</span>
              </div>
              <button
                type="button"
                onClick={() => scrollToSection("rl-cotizador")}
                className="flex w-full cursor-pointer items-center justify-between py-3.5 text-left font-mono text-xs uppercase tracking-[0.08em] text-[#14181B]"
              >
                <span>01 Servicios & Cotizador</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("rl-bikefit")}
                className="flex w-full cursor-pointer items-center justify-between py-3.5 text-left font-mono text-xs uppercase tracking-[0.08em] text-[#14181B]"
              >
                <span>02 Protocolo Bike Fit 3D</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("rl-agenda")}
                className="flex w-full cursor-pointer items-center justify-between py-3.5 text-left font-mono text-xs uppercase tracking-[0.08em] text-[#14181B]"
              >
                <span>03 Programar Ingreso</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("rl-footer")}
                className="flex w-full cursor-pointer items-center justify-between py-3.5 text-left font-mono text-xs uppercase tracking-[0.08em] text-[#14181B]"
              >
                <span>04 Dirección & Horarios</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* SECTION 02: SWISS ARCHITECTURAL HERO */}
      <section
        id="rl-top"
        className="border-b border-[#CBD0CB]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(20, 24, 27, 0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(20, 24, 27, 0.035) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      >
        <div className="mx-auto w-full max-w-[1440px] border-x-0 border-[#CBD0CB] xl:border-x">
          {/* Exposed grid coordinate rail */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CBD0CB] bg-[#ECEEEB]/90 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.09em] text-[#4A5258] sm:px-6 lg:px-10">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-[#14181B]">DOC // RL-01</span>
              <span className="hidden text-[#CBD0CB] sm:inline">|</span>
              <span className="hidden sm:inline">AV. SANTA CRUZ 843 · LIMA</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="tabular-nums">MTB · RUTA · GRAVEL · E-BIKE</span>
              <span className="hidden text-[#CBD0CB] sm:inline">|</span>
              <span className="hidden font-semibold text-[#1F4FE0] sm:inline">
                REV. 2027.04
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left typographic sheet */}
            <div className="flex flex-col justify-between border-b border-[#CBD0CB] px-4 py-10 sm:px-6 sm:py-12 lg:col-span-7 lg:border-b-0 lg:border-r lg:px-10 lg:py-14">
              <div>
                <div className="mb-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#1F4FE0]">
                  <Crosshair className="h-3.5 w-3.5 shrink-0" />
                  <span>Laboratorio Técnico &amp; Biomecánica</span>
                </div>

                <h1 className="max-w-3xl font-space text-[2.25rem] font-bold leading-[0.98] tracking-[-0.04em] text-[#14181B] sm:text-5xl lg:text-[4.1rem] xl:text-[4.65rem]">
                  Mecánica de precisión y ajuste biomecánico
                </h1>

                <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-[#4A5258] sm:text-base">
                  Taller especializado en mantenimiento integral, purga hidráulica,
                  suspensiones y <span className="font-medium text-[#14181B]">Bike Fitting 3D</span>{" "}
                  en Miraflores. Cada bicicleta sale con hoja de torque verificada y registro
                  milimétrico de postura.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => scrollToSection("rl-cotizador")}
                    className="inline-flex cursor-pointer items-center justify-center gap-2.5 border border-[#1F4FE0] bg-[#1F4FE0] px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.09em] text-white transition-colors hover:border-[#183FB8] hover:bg-[#183FB8]"
                  >
                    <span>Calcular orden de servicio</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection("rl-bikefit")}
                    className="inline-flex cursor-pointer items-center justify-center gap-2.5 border border-[#14181B] bg-transparent px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.09em] text-[#14181B] transition-colors hover:bg-[#14181B] hover:text-[#ECEEEB]"
                  >
                    <span>Ver protocolo Bike Fit</span>
                    <ArrowDownRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Live metric strip */}
              <div className="mt-10 grid grid-cols-3 border border-[#CBD0CB] bg-[#F4F5F3]">
                <div className="min-w-0 border-r border-[#CBD0CB] p-3.5 sm:p-5">
                  <div className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#4A5258] sm:text-[10px]">
                    M-01
                  </div>
                  <div className="mt-1 font-space text-2xl font-bold tracking-[-0.03em] text-[#14181B] tabular-nums sm:text-3xl lg:text-[2.25rem]">
                    48h
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-[#4A5258] sm:text-xs">
                    Entrega estándar
                  </div>
                </div>
                <div className="min-w-0 border-r border-[#CBD0CB] p-3.5 sm:p-5">
                  <div className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#4A5258] sm:text-[10px]">
                    M-02
                  </div>
                  <div className="mt-1 font-space text-2xl font-bold tracking-[-0.03em] text-[#1F4FE0] tabular-nums sm:text-3xl lg:text-[2.25rem]">
                    ±1mm
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-[#4A5258] sm:text-xs">
                    Tolerancia Fit
                  </div>
                </div>
                <div className="min-w-0 p-3.5 sm:p-5">
                  <div className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#4A5258] sm:text-[10px]">
                    M-03
                  </div>
                  <div className="mt-1 font-space text-2xl font-bold tracking-[-0.03em] text-[#14181B] tabular-nums sm:text-3xl lg:text-[2.25rem]">
                    4
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-[#4A5258] sm:text-xs">
                    Disciplinas
                  </div>
                </div>
              </div>
            </div>

            {/* Right unrounded workshop photography plate */}
            <div className="flex flex-col bg-[#E4E7E3] lg:col-span-5">
              <div className="flex items-center justify-between border-b border-[#CBD0CB] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#4A5258] sm:px-6">
                <span>FIG. 01 // BANCO PRINCIPAL</span>
                <span className="tabular-nums">12°06&apos;52&quot;S 77°02&apos;14&quot;O</span>
              </div>

              <div className="relative flex-1 overflow-hidden bg-[#14181B]">
                <img
                  src="/images/projects/rider-lab.webp"
                  alt="Taller técnico Rider Lab en Miraflores con bicicleta en banco de calibración"
                  className="aspect-[4/3] h-full w-full object-cover object-center lg:aspect-auto"
                />
                {/* Crisp Swiss drafting corner ticks */}
                <div
                  className="pointer-events-none absolute left-3 top-3 border-l border-t border-white/75 p-2"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute right-3 top-3 border-r border-t border-white/75 p-2"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute bottom-3 left-3 border-b border-l border-white/75 p-2"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute bottom-3 right-3 border-b border-r border-white/75 p-2"
                  aria-hidden="true"
                />
              </div>

              <div className="grid grid-cols-2 border-t border-[#CBD0CB] bg-[#ECEEEB] font-mono text-[10px] uppercase tracking-[0.06em]">
                <div className="border-r border-[#CBD0CB] px-4 py-3 sm:px-6">
                  <div className="text-[#4A5258]">CAPACIDAD</div>
                  <div className="mt-0.5 font-semibold text-[#14181B] tabular-nums">
                    3 bancos Park Tool
                  </div>
                </div>
                <div className="px-4 py-3 sm:px-6">
                  <div className="text-[#4A5258]">PRÓXIMO INGRESO</div>
                  <div className="mt-0.5 font-semibold text-[#1F4FE0] tabular-nums">
                    {DROP_OFF_SLOTS[0].day} · {DROP_OFF_SLOTS[0].window}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Technical standards strip anchored inside Hero footer rail */}
          <div className="grid grid-cols-2 border-t border-[#CBD0CB] bg-[#ECEEEB] md:grid-cols-4">
            {WORKSHOP_STANDARDS.map((std, index) => (
              <div
                key={std.code}
                className={[
                  "min-w-0 px-4 py-3.5 sm:px-6",
                  index % 2 === 0 ? "border-r border-[#CBD0CB]" : "",
                  index < 2 ? "border-b border-[#CBD0CB] md:border-b-0" : "",
                  index === 1 ? "md:border-r md:border-[#CBD0CB]" : "",
                ].join(" ")}
              >
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#4A5258]">
                  <span className="font-semibold text-[#1F4FE0]">{std.code}</span>
                  <span className="truncate">{std.label}</span>
                </div>
                <div className="mt-1 text-xs font-medium text-[#14181B]">
                  {std.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 03: INTERACTIVE MAINTENANCE & BIKE FIT QUOTE CALCULATOR */}
      <section id="rl-cotizador" className="scroll-mt-16 border-b border-[#CBD0CB]">
        <div className="mx-auto w-full max-w-[1440px] border-x-0 border-[#CBD0CB] xl:border-x">
          {/* Section Header Rail */}
          <div className="grid grid-cols-1 border-b border-[#CBD0CB] lg:grid-cols-12">
            <div className="border-b border-[#CBD0CB] px-4 py-8 sm:px-6 lg:col-span-8 lg:border-b-0 lg:border-r lg:px-10 lg:py-10">
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#1F4FE0]">
                SEC. 01 // COTIZADOR INTERACTIVO
              </div>
              <h2 className="mt-2 font-space text-3xl font-bold tracking-[-0.03em] text-[#14181B] sm:text-4xl">
                Configura tu orden de taller
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4A5258] sm:text-[15px]">
                Selecciona tu disciplina para calibrar el factor de complejidad mecánica y
                marca los servicios requeridos. El resumen lateral actualiza el subtotal en
                soles (<span className="font-mono text-[#14181B]">S/</span>), días hábiles
                y recomendación de torque al instante.
              </p>
            </div>

            <div className="flex flex-col justify-between bg-[#F4F5F3] px-4 py-6 sm:px-6 lg:col-span-4 lg:px-8 lg:py-10">
              <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#4A5258]">
                ACCIONES RÁPIDAS DE BANCO
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleApplyRacePreset}
                  className="cursor-pointer border border-[#14181B] bg-[#ECEEEB] px-3 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#14181B] transition-colors hover:bg-[#14181B] hover:text-white"
                >
                  Preset Race Day
                </button>
                <button
                  type="button"
                  onClick={handleResetQuote}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#CBD0CB] bg-transparent px-3 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#4A5258] transition-colors hover:border-[#14181B] hover:text-[#14181B]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Limpiar
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left column: Discipline selector + Checkable services */}
            <div className="min-w-0 border-b border-[#CBD0CB] px-4 py-8 sm:px-6 lg:col-span-7 lg:border-b-0 lg:border-r lg:px-10 lg:py-10 xl:col-span-8">
              {/* Step 1: Discipline selector */}
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#14181B]">
                    01. Disciplina de bicicleta
                  </span>
                  <span className="font-mono text-[11px] text-[#1F4FE0] tabular-nums">
                    FACTOR ACTIVO: ×{activeDiscipline.multiplier.toFixed(2)}
                  </span>
                </div>

                <div
                  className="mt-3 grid grid-cols-2 border border-[#CBD0CB] bg-[#F4F5F3] sm:grid-cols-4"
                  role="radiogroup"
                  aria-label="Seleccionar disciplina"
                >
                  {DISCIPLINES.map((discipline, index) => {
                    const isActive = discipline.id === selectedDiscipline;
                    return (
                      <button
                        key={discipline.id}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        onClick={() => selectDiscipline(discipline.id)}
                        className={[
                          "min-w-0 cursor-pointer px-3.5 py-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1F4FE0]",
                          index < 3 ? "sm:border-r sm:border-[#CBD0CB]" : "",
                          index % 2 === 0 ? "border-r border-[#CBD0CB]" : "",
                          index < 2 ? "border-b border-[#CBD0CB] sm:border-b-0" : "",
                          isActive
                            ? "bg-[#14181B] text-[#ECEEEB]"
                            : "bg-[#F4F5F3] text-[#14181B] hover:bg-[#E4E7E3]",
                        ].join(" ")}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={[
                              "font-mono text-[10px] uppercase tracking-[0.06em]",
                              isActive ? "text-[#90ABFF]" : "text-[#4A5258]",
                            ].join(" ")}
                          >
                            {discipline.shortCode}
                          </span>
                          <span
                            className={[
                              "h-2 w-2 shrink-0",
                              isActive ? "bg-[#1F4FE0]" : "bg-[#CBD0CB]",
                            ].join(" ")}
                            aria-hidden="true"
                          />
                        </div>
                        <div className="mt-2 font-space text-lg font-bold tracking-[-0.02em]">
                          {discipline.label}
                        </div>
                        <div
                          className={[
                            "mt-1 font-mono text-[11px] tabular-nums",
                            isActive ? "text-[#CBD0CB]" : "text-[#4A5258]",
                          ].join(" ")}
                        >
                          {discipline.multiplier === 1
                            ? "Base ×1.00"
                            : `×${discipline.multiplier.toFixed(2)}`}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex items-start gap-2 border-l-2 border-[#1F4FE0] bg-[#E4E7E3]/60 px-3 py-2 text-xs text-[#4A5258]">
                  <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1F4FE0]" />
                  <span>{activeDiscipline.specNote}</span>
                </div>
              </div>

              {/* Step 2: Grouped Technical Services */}
              <div className="mt-10 space-y-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#14181B]">
                    02. Servicios técnicos disponibles
                  </span>
                  <span className="font-mono text-[11px] text-[#4A5258] tabular-nums">
                    {selectedServiceIds.length} / {SERVICES.length} SELECCIONADOS
                  </span>
                </div>

                {groupedServices.map((group) => (
                  <div key={group.category}>
                    <div className="flex items-center justify-between border-b border-[#14181B] pb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#14181B]">
                      <span>{group.category}</span>
                      <span className="text-[#4A5258] tabular-nums">
                        {group.items.length} {group.items.length === 1 ? "ÍTEM" : "ÍTEMS"}
                      </span>
                    </div>

                    <div className="divide-y divide-[#CBD0CB] border-b border-[#CBD0CB]">
                      {group.items.map((service) => {
                        const checked = selectedServiceIds.includes(service.id);
                        const price = computeServicePrice(service, activeDiscipline);
                        const isRecommended =
                          service.recommendedFor?.includes(activeDiscipline.id) ?? false;

                        return (
                          <button
                            key={service.id}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            onClick={() => toggleService(service.id)}
                            className={[
                              "group flex w-full cursor-pointer items-start gap-3.5 px-3 py-4 text-left transition-colors sm:gap-4 sm:px-4",
                              checked
                                ? "bg-[#E2E7F5]"
                                : "bg-transparent hover:bg-[#F4F5F3]",
                            ].join(" ")}
                          >
                            {/* Sharp 0px checkbox */}
                            <span
                              className={[
                                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border transition-colors",
                                checked
                                  ? "border-[#1F4FE0] bg-[#1F4FE0] text-white"
                                  : "border-[#14181B]/40 bg-[#F4F5F3] group-hover:border-[#14181B]",
                              ].join(" ")}
                              aria-hidden="true"
                            >
                              {checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[10px] font-semibold tracking-[0.06em] text-[#4A5258]">
                                  {service.code}
                                </span>
                                <span className="font-space text-[15px] font-bold tracking-[-0.015em] text-[#14181B] sm:text-base">
                                  {service.name}
                                </span>
                                {isRecommended && (
                                  <span className="border border-[#1F4FE0]/40 bg-[#DCE5FC] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-[#183FB8]">
                                    REC. {activeDiscipline.label}
                                  </span>
                                )}
                                {service.fixedPrice && (
                                  <span className="border border-[#CBD0CB] bg-[#ECEEEB] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-[#4A5258]">
                                    Tarifa fija
                                  </span>
                                )}
                              </div>

                              <p className="mt-1 text-xs leading-relaxed text-[#4A5258] sm:text-[13px]">
                                {service.scope}
                              </p>

                              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#4A5258]">
                                <span className="tabular-nums">
                                  EST. {service.hours.toFixed(1)} h banco
                                </span>
                                <span>{service.disciplineNote[activeDiscipline.id]}</span>
                              </div>
                            </div>

                            <div className="shrink-0 text-right">
                              <div className="font-mono text-sm font-bold text-[#14181B] tabular-nums sm:text-base">
                                {formatSoles(price)}
                              </div>
                              {!service.fixedPrice && activeDiscipline.multiplier !== 1 && (
                                <div className="font-mono text-[10px] text-[#4A5258] line-through tabular-nums">
                                  {formatSoles(service.basePrice)}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right column: Sticky Work Order Summary */}
            <div className="min-w-0 bg-[#E4E7E3]/70 px-4 py-8 sm:px-6 lg:col-span-5 lg:px-8 lg:py-10 xl:col-span-4">
              <div className="border border-[#14181B] bg-[#F4F5F3] lg:sticky lg:top-24">
                {/* Summary Spec Header */}
                <div className="flex items-center justify-between border-b border-[#14181B] bg-[#14181B] px-4 py-3 text-[#ECEEEB] sm:px-5">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#90ABFF]">
                      ORDEN PRELIMINAR
                    </div>
                    <div className="font-space text-base font-bold tracking-[-0.01em]">
                      Resumen de trabajo
                    </div>
                  </div>
                  <div className="border border-[#ECEEEB]/30 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] tabular-nums">
                    {activeDiscipline.label}
                  </div>
                </div>

                {/* Itemized list */}
                <div className="divide-y divide-[#CBD0CB] border-b border-[#CBD0CB]">
                  {itemizedServices.length === 0 ? (
                    <div className="px-5 py-8 text-center">
                      <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#4A5258]">
                        SIN SERVICIOS SELECCIONADOS
                      </div>
                      <p className="mt-2 text-xs text-[#4A5258]">
                        Marca uno o más procedimientos a la izquierda para calcular
                        presupuesto y tiempo estimado.
                      </p>
                    </div>
                  ) : (
                    itemizedServices.map(({ service, price }) => (
                      <div
                        key={service.id}
                        className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-mono text-[10px] text-[#4A5258]">
                            {service.code}
                          </div>
                          <div className="truncate text-sm font-medium text-[#14181B]">
                            {service.name}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2.5">
                          <span className="font-mono text-sm font-semibold text-[#14181B] tabular-nums">
                            {formatSoles(price)}
                          </span>
                          <button
                            type="button"
                            aria-label={`Quitar ${service.name}`}
                            onClick={() => toggleService(service.id)}
                            className="cursor-pointer border border-transparent p-0.5 text-[#4A5258] transition-colors hover:border-[#CBD0CB] hover:text-[#14181B]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Technical metrics inside summary */}
                <div className="grid grid-cols-2 divide-x divide-[#CBD0CB] border-b border-[#CBD0CB] bg-[#ECEEEB]">
                  <div className="p-4 sm:px-5">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#4A5258]">
                      <Timer className="h-3 w-3 text-[#1F4FE0]" />
                      <span>Entrega est.</span>
                    </div>
                    <div className="mt-1 font-space text-xl font-bold text-[#14181B] tabular-nums">
                      {turnaroundDays === 0
                        ? "—"
                        : `${turnaroundDays} ${turnaroundDays === 1 ? "día" : "días"}`}
                    </div>
                    <div className="font-mono text-[10px] text-[#4A5258] tabular-nums">
                      {totalHours > 0 ? `${totalHours.toFixed(1)} h mano de obra` : "En espera"}
                    </div>
                  </div>
                  <div className="p-4 sm:px-5">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#4A5258]">
                      <Gauge className="h-3 w-3 text-[#1F4FE0]" />
                      <span>Factor</span>
                    </div>
                    <div className="mt-1 font-space text-xl font-bold text-[#14181B] tabular-nums">
                      ×{activeDiscipline.multiplier.toFixed(2)}
                    </div>
                    <div className="font-mono text-[10px] text-[#4A5258]">
                      {activeDiscipline.shortCode}
                    </div>
                  </div>
                </div>

                {/* Torque check recommendation badge */}
                <div className="border-b border-[#CBD0CB] px-4 py-3.5 sm:px-5">
                  <div className="flex items-center gap-2 border border-[#1F4FE0]/40 bg-[#DCE5FC] px-3 py-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#1F4FE0]" />
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-[0.07em] text-[#183FB8]">
                        {torqueBadge}
                      </div>
                      <div className="text-[11px] leading-snug text-[#14181B]">
                        {activeDiscipline.torqueDetail}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Subtotal */}
                <div className="border-b border-[#CBD0CB] px-4 py-4 sm:px-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#4A5258]">
                      Subtotal estimado
                    </span>
                    <span className="font-space text-3xl font-bold tracking-[-0.03em] text-[#14181B] tabular-nums">
                      {formatSoles(subtotal)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#4A5258]">
                    Incluye insumos de taller y limpieza base. Repuestos mayores se
                    cotizan antes de instalar.
                  </p>
                </div>

                {/* Prefill Drop-off CTA */}
                <div className="p-4 sm:p-5">
                  <button
                    type="button"
                    onClick={handleSendOrderToScheduler}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 border border-[#1F4FE0] bg-[#1F4FE0] px-4 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.09em] text-white transition-colors hover:border-[#183FB8] hover:bg-[#183FB8]"
                  >
                    <span>Prellenar cita de ingreso</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <div className="mt-2.5 text-center font-mono text-[10px] uppercase tracking-[0.06em] text-[#4A5258] tabular-nums">
                    REF: {previewTicketCode}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04: INTERACTIVE BIKE FIT PROTOCOL STEPPER */}
      <section id="rl-bikefit" className="scroll-mt-16 border-b border-[#CBD0CB]">
        <div className="mx-auto w-full max-w-[1440px] border-x-0 border-[#CBD0CB] xl:border-x">
          {/* Header Rail */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#CBD0CB] px-4 py-8 sm:px-6 lg:flex-row lg:items-end lg:px-10 lg:py-10">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#1F4FE0]">
                SEC. 02 // PROTOCOLO CLÍNICO 3D
              </div>
              <h2 className="mt-2 font-space text-3xl font-bold tracking-[-0.03em] text-[#14181B] sm:text-4xl">
                Bike Fit en 4 fases verificables
              </h2>
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[#4A5258]">
              <span>FASE {activePhase.index} / 04</span>
              <div className="flex border border-[#CBD0CB]">
                <button
                  type="button"
                  aria-label="Fase anterior"
                  onClick={() =>
                    setActivePhaseIndex((prev) =>
                      prev === 0 ? FIT_PHASES.length - 1 : prev - 1,
                    )
                  }
                  className="cursor-pointer border-r border-[#CBD0CB] bg-[#F4F5F3] p-2 text-[#14181B] transition-colors hover:bg-[#14181B] hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Siguiente fase"
                  onClick={() =>
                    setActivePhaseIndex((prev) => (prev + 1) % FIT_PHASES.length)
                  }
                  className="cursor-pointer bg-[#F4F5F3] p-2 text-[#14181B] transition-colors hover:bg-[#14181B] hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 4-step clickable selector bar */}
          <div
            className="grid grid-cols-1 border-b border-[#CBD0CB] sm:grid-cols-2 lg:grid-cols-4"
            role="tablist"
            aria-label="Fases del protocolo Bike Fit"
          >
            {FIT_PHASES.map((phase, index) => {
              const isActive = index === activePhaseIndex;
              return (
                <button
                  key={phase.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActivePhaseIndex(index)}
                  className={[
                    "min-w-0 cursor-pointer border-b border-[#CBD0CB] px-4 py-4 text-left transition-colors sm:px-6 lg:border-b-0",
                    index < 3 ? "lg:border-r lg:border-[#CBD0CB]" : "",
                    index % 2 === 0 ? "sm:border-r sm:border-[#CBD0CB]" : "",
                    index >= 2 ? "sm:border-b-0" : "",
                    isActive
                      ? "bg-[#14181B] text-[#ECEEEB]"
                      : "bg-[#ECEEEB] text-[#14181B] hover:bg-[#F4F5F3]",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.09em]">
                    <span className={isActive ? "text-[#90ABFF]" : "text-[#1F4FE0]"}>
                      FASE {phase.index}
                    </span>
                    <span
                      className={[
                        "tabular-nums",
                        isActive ? "text-[#CBD0CB]" : "text-[#4A5258]",
                      ].join(" ")}
                    >
                      {phase.duration}
                    </span>
                  </div>
                  <div className="mt-1.5 font-space text-base font-bold tracking-[-0.015em]">
                    {phase.index} {phase.shortLabel}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive blueprint + technical detail panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Blueprint SVG side */}
            <div className="min-w-0 border-b border-[#CBD0CB] bg-[#F4F5F3] p-4 sm:p-6 lg:col-span-7 lg:border-b-0 lg:border-r lg:p-8">
              <div className="border border-[#CBD0CB] bg-[#F4F5F3]">
                <BicycleBlueprintSvg phase={activePhase} />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-[#CBD0CB] bg-[#ECEEEB] px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em]">
                <div className="flex items-center gap-2 text-[#14181B]">
                  <span className="h-2.5 w-2.5 bg-[#1F4FE0]" aria-hidden="true" />
                  <span>PUNTO ACTIVO: {activePhase.targetPoint.tag}</span>
                </div>
                <span className="text-[#4A5258] tabular-nums">
                  {activePhase.tool}
                </span>
              </div>
            </div>

            {/* Active Phase Specification */}
            <div className="flex min-w-0 flex-col justify-between px-4 py-8 sm:px-6 lg:col-span-5 lg:px-10 lg:py-10">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#4A5258]">
                  {activePhase.coord}
                </div>
                <h3 className="mt-2 font-space text-2xl font-bold tracking-[-0.025em] text-[#14181B] sm:text-3xl">
                  {activePhase.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#4A5258] sm:text-[15px]">
                  {activePhase.summary}
                </p>

                <div className="mt-6 grid grid-cols-3 border border-[#CBD0CB] bg-[#F4F5F3]">
                  {activePhase.metrics.map((metric, idx) => (
                    <div
                      key={metric.label}
                      className={[
                        "min-w-0 p-3",
                        idx < 2 ? "border-r border-[#CBD0CB]" : "",
                      ].join(" ")}
                    >
                      <div className="truncate font-mono text-[9px] uppercase tracking-[0.08em] text-[#4A5258]">
                        {metric.label}
                      </div>
                      <div className="mt-1 font-mono text-xs font-bold text-[#14181B] tabular-nums sm:text-sm">
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#14181B]">
                    Verificaciones en protocolo
                  </div>
                  <ul className="mt-3 divide-y divide-[#CBD0CB] border-y border-[#CBD0CB]">
                    {activePhase.checklist.map((item, idx) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 py-3 text-sm text-[#14181B]"
                      >
                        <span className="mt-0.5 font-mono text-[11px] font-semibold text-[#1F4FE0] tabular-nums">
                          0{idx + 1}
                        </span>
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4A5258]">
                    Sesión completa (95 min)
                  </div>
                  <div className="font-space text-xl font-bold text-[#14181B] tabular-nums">
                    S/ 380
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddBikeFitFromStepper}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#14181B] bg-[#14181B] px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.09em] text-[#ECEEEB] transition-colors hover:border-[#1F4FE0] hover:bg-[#1F4FE0]"
                >
                  <span>
                    {hasBikeFitSelected
                      ? "Bike Fit en tu orden"
                      : "Añadir Bike Fit 3D"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 05: WORKSHOP DROP-OFF SCHEDULER */}
      <section id="rl-agenda" className="scroll-mt-16 border-b border-[#CBD0CB]">
        <div className="mx-auto w-full max-w-[1440px] border-x-0 border-[#CBD0CB] xl:border-x">
          <div className="border-b border-[#CBD0CB] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#1F4FE0]">
              SEC. 03 // AGENDA DE RECEPCIÓN
            </div>
            <h2 className="mt-2 font-space text-3xl font-bold tracking-[-0.03em] text-[#14181B] sm:text-4xl">
              Programa el ingreso a taller
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4A5258] sm:text-[15px]">
              Reserva una ventana en Av. Santa Cruz 843, Miraflores. Al confirmar se
              genera tu orden técnica determinista{" "}
              <span className="font-mono text-[#14181B]">RL-2027-XXXX</span> para
              recepción inmediata en banco.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Form Side */}
            <div className="min-w-0 border-b border-[#CBD0CB] px-4 py-8 sm:px-6 lg:col-span-7 lg:border-b-0 lg:border-r lg:px-10 lg:py-10">
              {attachedFromQuote && itemizedServices.length > 0 && (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border border-[#1F4FE0] bg-[#DCE5FC] px-4 py-3">
                  <div className="font-mono text-[11px] text-[#183FB8]">
                    <span className="font-bold">ORDEN VINCULADA:</span>{" "}
                    {activeDiscipline.label} · {itemizedServices.length}{" "}
                    {itemizedServices.length === 1 ? "servicio" : "servicios"} ·{" "}
                    <span className="tabular-nums">{formatSoles(subtotal)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToSection("rl-cotizador")}
                    className="cursor-pointer font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#14181B] underline underline-offset-4 hover:text-[#1F4FE0]"
                  >
                    Editar servicios
                  </button>
                </div>
              )}

              <form onSubmit={handleSchedulerSubmit} noValidate className="space-y-6">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="rl-client-name"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#14181B]"
                    >
                      Nombre completo *
                    </label>
                    <input
                      id="rl-client-name"
                      type="text"
                      value={clientName}
                      onChange={(e) => {
                        setClientName(e.target.value);
                        setFormError(null);
                      }}
                      placeholder="Ej. Diego Salazar"
                      className="mt-2 w-full border border-[#CBD0CB] bg-[#F4F5F3] px-3.5 py-3 text-sm text-[#14181B] placeholder:text-[#7A8288] focus:border-[#1F4FE0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rl-phone"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#14181B]"
                    >
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      id="rl-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setFormError(null);
                      }}
                      placeholder="+51 984 000 000"
                      className="mt-2 w-full border border-[#CBD0CB] bg-[#F4F5F3] px-3.5 py-3 font-mono text-sm text-[#14181B] tabular-nums placeholder:text-[#7A8288] focus:border-[#1F4FE0] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rl-bike-model"
                    className="block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#14181B]"
                  >
                    Marca / modelo de bicicleta *
                  </label>
                  <input
                    id="rl-bike-model"
                    type="text"
                    value={bikeModel}
                    onChange={(e) => {
                      setBikeModel(e.target.value);
                      setFormError(null);
                    }}
                    placeholder={`Ej. ${activeDiscipline.exampleBike.split(" / ")[0] ?? "Trek Fuel EX"}`}
                    className="mt-2 w-full border border-[#CBD0CB] bg-[#F4F5F3] px-3.5 py-3 text-sm text-[#14181B] placeholder:text-[#7A8288] focus:border-[#1F4FE0] focus:outline-none"
                  />
                </div>

                {/* Drop-off slot picker */}
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#14181B]">
                      Ventana de recepción *
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#4A5258]">
                      Sede Miraflores
                    </span>
                  </div>

                  <div
                    className="mt-2 grid grid-cols-2 gap-px border border-[#CBD0CB] bg-[#CBD0CB] sm:grid-cols-3"
                    role="radiogroup"
                    aria-label="Seleccionar día y hora de recepción"
                  >
                    {DROP_OFF_SLOTS.map((slot) => {
                      const active = slot.id === selectedSlotId;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => {
                            setSelectedSlotId(slot.id);
                            setConfirmedTicket(null);
                          }}
                          className={[
                            "cursor-pointer px-3 py-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1F4FE0]",
                            active
                              ? "bg-[#14181B] text-[#ECEEEB]"
                              : "bg-[#F4F5F3] text-[#14181B] hover:bg-[#E4E7E3]",
                          ].join(" ")}
                        >
                          <div className="flex items-center justify-between gap-1 font-mono text-[10px] uppercase tracking-[0.06em]">
                            <span className={active ? "text-[#90ABFF]" : "text-[#4A5258]"}>
                              {slot.bay}
                            </span>
                            <span className={active ? "text-[#CBD0CB]" : "text-[#1F4FE0]"}>
                              {slot.capacityLabel}
                            </span>
                          </div>
                          <div className="mt-1 font-space text-base font-bold">
                            {slot.day}
                          </div>
                          <div
                            className={[
                              "font-mono text-[11px] tabular-nums",
                              active ? "text-[#ECEEEB]" : "text-[#4A5258]",
                            ].join(" ")}
                          >
                            {slot.window}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rl-notes"
                    className="block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#14181B]"
                  >
                    Síntoma u observación técnica (opcional)
                  </label>
                  <textarea
                    id="rl-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ej. Roce leve en disco delantero en subidas paradas, preferencia de cera seca."
                    className="mt-2 w-full resize-none border border-[#CBD0CB] bg-[#F4F5F3] px-3.5 py-3 text-sm text-[#14181B] placeholder:text-[#7A8288] focus:border-[#1F4FE0] focus:outline-none"
                  />
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="border border-[#14181B] border-l-4 border-l-[#B42318] bg-[#FBE9E7] px-4 py-3 font-mono text-xs text-[#7A1D16]"
                  >
                    {formError}
                  </div>
                )}

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#1F4FE0] bg-[#1F4FE0] px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.09em] text-white transition-colors hover:border-[#183FB8] hover:bg-[#183FB8]"
                  >
                    <span>Generar orden de ingreso</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#4A5258]">
                    Confirmación inmediata sin prepago
                  </span>
                </div>
              </form>
            </div>

            {/* Printed Ticket Side */}
            <div className="min-w-0 bg-[#E4E7E3]/70 px-4 py-8 sm:px-6 lg:col-span-5 lg:px-10 lg:py-10">
              <div className="border-2 border-[#14181B] bg-[#FAFBF9]">
                {/* Ticket top band */}
                <div className="flex items-center justify-between border-b border-[#14181B] bg-[#14181B] px-5 py-3 text-[#ECEEEB]">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em]">
                    {confirmedTicket ? "ETIQUETA CONFIRMADA" : "VISTA PREVIA DE TICKET"}
                  </span>
                  <span
                    className={[
                      "px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.08em]",
                      confirmedTicket
                        ? "bg-[#1F4FE0] text-white"
                        : "border border-[#ECEEEB]/40 text-[#CBD0CB]",
                    ].join(" ")}
                  >
                    {confirmedTicket ? "EMITIDA" : "BORRADOR"}
                  </span>
                </div>

                {/* Work Order Code Header */}
                <div className="border-b border-dashed border-[#14181B]/45 px-5 py-5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#4A5258]">
                    Código de orden técnica
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold tracking-[0.04em] text-[#14181B] tabular-nums sm:text-[1.85rem]">
                    {confirmedTicket ? confirmedTicket.code : previewTicketCode}
                  </div>

                  {/* Deterministic vector barcode */}
                  <div className="mt-3 overflow-hidden" aria-hidden="true">
                    <svg
                      viewBox="0 0 180 28"
                      className="h-7 w-full max-w-[260px]"
                      preserveAspectRatio="none"
                    >
                      {barcodeBars.map((bar, idx) => (
                        <rect
                          key={`${bar.x}-${idx}`}
                          x={bar.x}
                          y={0}
                          width={bar.width}
                          height={28}
                          fill="#14181B"
                        />
                      ))}
                    </svg>
                  </div>
                </div>

                {/* Metadata matrix */}
                <div className="grid grid-cols-2 divide-x divide-[#CBD0CB] border-b border-[#CBD0CB] font-mono text-[11px]">
                  <div className="p-4">
                    <div className="text-[9px] uppercase tracking-[0.08em] text-[#4A5258]">
                      Titular
                    </div>
                    <div className="mt-1 truncate font-semibold text-[#14181B]">
                      {confirmedTicket
                        ? confirmedTicket.clientName
                        : clientName.trim() || "Por completar"}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-[9px] uppercase tracking-[0.08em] text-[#4A5258]">
                      Teléfono
                    </div>
                    <div className="mt-1 truncate font-semibold text-[#14181B] tabular-nums">
                      {confirmedTicket
                        ? confirmedTicket.phone
                        : phone.trim() || "—"}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 divide-x divide-[#CBD0CB] border-b border-[#CBD0CB] font-mono text-[11px]">
                  <div className="p-4">
                    <div className="text-[9px] uppercase tracking-[0.08em] text-[#4A5258]">
                      Bicicleta
                    </div>
                    <div className="mt-1 truncate font-semibold text-[#14181B]">
                      {confirmedTicket
                        ? confirmedTicket.bikeModel
                        : bikeModel.trim() || activeDiscipline.label}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-[9px] uppercase tracking-[0.08em] text-[#4A5258]">
                      Ventana de ingreso
                    </div>
                    <div className="mt-1 font-semibold text-[#1F4FE0] tabular-nums">
                      {confirmedTicket
                        ? `${confirmedTicket.slot.day} · ${confirmedTicket.slot.window}`
                        : `${selectedSlot.day} · ${selectedSlot.window}`}
                    </div>
                  </div>
                </div>

                {/* Ticket itemized services */}
                <div className="border-b border-dashed border-[#14181B]/45 px-5 py-4">
                  <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-[#4A5258]">
                    <span>Detalle de servicios</span>
                    <span>Importe</span>
                  </div>

                  {(confirmedTicket
                    ? confirmedTicket.services
                    : itemizedServices.map(({ service, price }) => ({
                        code: service.code,
                        name: service.name,
                        price,
                      }))
                  ).length === 0 ? (
                    <div className="py-2 font-mono text-xs text-[#4A5258]">
                      — Sin ítems cargados —
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(confirmedTicket
                        ? confirmedTicket.services
                        : itemizedServices.map(({ service, price }) => ({
                            code: service.code,
                            name: service.name,
                            price,
                          }))
                      ).map((item) => (
                        <div
                          key={item.code}
                          className="flex items-baseline justify-between gap-2 text-xs"
                        >
                          <span className="truncate text-[#14181B]">
                            <span className="mr-1.5 font-mono text-[10px] text-[#4A5258]">
                              {item.code}
                            </span>
                            {item.name}
                          </span>
                          <span className="shrink-0 font-mono font-semibold text-[#14181B] tabular-nums">
                            {formatSoles(item.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {confirmedTicket?.notes && (
                    <div className="mt-3 border-t border-[#CBD0CB] pt-2.5 text-[11px] text-[#4A5258]">
                      <span className="font-mono font-semibold uppercase text-[#14181B]">
                        Nota:{" "}
                      </span>
                      {confirmedTicket.notes}
                    </div>
                  )}
                </div>

                {/* Totals + Torque badge */}
                <div className="space-y-3 px-5 py-4">
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4A5258]">
                      Total estimado
                    </span>
                    <span className="font-space text-2xl font-bold tracking-[-0.02em] text-[#14181B] tabular-nums">
                      {formatSoles(
                        confirmedTicket ? confirmedTicket.subtotal : subtotal,
                      )}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.06em]">
                    <span className="text-[#4A5258] tabular-nums">
                      Entrega:{" "}
                      {(confirmedTicket
                        ? confirmedTicket.turnaroundDays
                        : turnaroundDays) || 0}{" "}
                      {((confirmedTicket
                        ? confirmedTicket.turnaroundDays
                        : turnaroundDays) || 0) === 1
                        ? "día hábil"
                        : "días hábiles"}
                    </span>
                    <span className="font-semibold text-[#1F4FE0]">
                      {confirmedTicket ? confirmedTicket.torqueBadge : torqueBadge}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 border-t border-[#CBD0CB] pt-3 font-mono text-[10px] text-[#4A5258]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1F4FE0]" />
                    <span>Av. Santa Cruz 843, Miraflores, Lima</span>
                  </div>

                  {confirmedTicket && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyCode(confirmedTicket.code)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 border border-[#14181B] bg-[#14181B] px-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#ECEEEB] transition-colors hover:border-[#1F4FE0] hover:bg-[#1F4FE0]"
                      >
                        {copiedCode ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Código copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copiar código</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmedTicket(null)}
                        className="cursor-pointer border border-[#CBD0CB] bg-transparent px-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#14181B] transition-colors hover:border-[#14181B]"
                      >
                        Editar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 06: INDUSTRIAL FOOTER */}
      <footer
        id="rl-footer"
        className="scroll-mt-16 bg-[#14181B] pb-24 pt-12 text-[#ECEEEB] lg:pt-16"
      >
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 border-b border-[#2B3136] pb-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center bg-[#1F4FE0] font-mono text-[11px] font-bold text-white">
                  RL
                </span>
                <span className="font-space text-xl font-bold uppercase tracking-[0.06em]">
                  RIDER LAB
                </span>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A8B0B5]">
                Taller técnico independiente dedicado a bicicletas de alto rendimiento,
                suspensión, frenos hidráulicos y ajuste biomecánico milimétrico en Lima.
              </p>
              <div className="mt-5 font-mono text-[11px] tracking-[0.08em] text-[#90ABFF] tabular-nums">
                12°06&apos;52&quot;S · 77°02&apos;14&quot;O // MIRAFLORES
              </div>
            </div>

            <div className="md:col-span-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#A8B0B5]">
                Sede &amp; Horarios
              </div>
              <div className="mt-3 text-sm font-medium text-[#ECEEEB]">
                Av. Santa Cruz 843, Miraflores, Lima
              </div>
              <div className="mt-2 space-y-1 font-mono text-xs text-[#A8B0B5] tabular-nums">
                <div>Lun – Vie · 09:00 – 19:00</div>
                <div>Sáb · 09:00 – 14:00</div>
                <div className="pt-2 text-[#ECEEEB]">taller@riderlab.pe</div>
              </div>
            </div>

            <div className="md:col-span-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#A8B0B5]">
                Índice de sección
              </div>
              <ul className="mt-3 space-y-2.5 font-mono text-xs uppercase tracking-[0.07em]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("rl-cotizador")}
                    className="cursor-pointer text-[#ECEEEB] transition-colors hover:text-[#90ABFF]"
                  >
                    01 Cotizador técnico
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("rl-bikefit")}
                    className="cursor-pointer text-[#ECEEEB] transition-colors hover:text-[#90ABFF]"
                  >
                    02 Protocolo Bike Fit
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("rl-agenda")}
                    className="cursor-pointer text-[#ECEEEB] transition-colors hover:text-[#90ABFF]"
                  >
                    03 Agenda de taller
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 pt-6 font-mono text-[11px] text-[#A8B0B5] sm:flex-row sm:items-center">
            <span>© Rider Lab · Miraflores, Lima</span>
            <span>Concepto de rediseño funcional — Caso de estudio de portafolio</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default RiderLabSite;
