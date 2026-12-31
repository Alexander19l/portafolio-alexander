"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  MapPin,
  Menu,
  Minus,
  Plus,
  RotateCcw,
  ShieldAlert,
  X,
} from "lucide-react";

type SectorId = "placa" | "15" | "30" | "desplome";
type GradeBand = "Todos" | "V0–V2" | "V3–V5" | "V6–V8";
type ClassLevel = "Todos" | "Principiante" | "Intermedio" | "Niños / Jóvenes";
type PlanId = "diario" | "pack10" | "ilimitada";

interface BoulderRoute {
  id: string;
  sector: SectorId;
  name: string;
  grade: string;
  gradeBand: Exclude<GradeBand, "Todos">;
  holdColorLabel: string;
  holdHex: string;
  holdTextDark: boolean;
  setter: string;
  cycle: string;
  styleTag: string;
  note: string;
  wallPosition: number;
}

interface SectorSpec {
  id: SectorId;
  label: string;
  shortLabel: string;
  angleDeg: number;
  heightLabel: string;
  areaM2: number;
  focus: string;
  setters: string;
  description: string;
}

interface ClassSession {
  id: string;
  code: string;
  day: string;
  time: string;
  title: string;
  level: Exclude<ClassLevel, "Todos">;
  coach: string;
  sectorFocus: string;
  capacity: number;
  initialRemaining: number;
  note: string;
}

interface BookingRecord {
  sessionId: string;
  code: string;
  name: string;
  phone: string;
  firstTime: boolean;
}

interface PlanCalculation {
  id: PlanId;
  name: string;
  tagline: string;
  unitLabel: string;
  upfrontNote: string;
  climbingMonthly: number;
  shoesMonthly: number;
  classMonthly: number;
  totalMonthly: number;
  perVisit: number;
  features: string[];
}

const HERO_IMAGE = "/images/projects/vertical-escalada.webp";

const OPERATING_HOURS = [
  { days: "Lun–Vie", hours: "10:00–22:00" },
  { days: "Sáb", hours: "09:00–20:00" },
  { days: "Dom", hours: "10:00–19:00" },
] as const;

const SECTORS: readonly SectorSpec[] = [
  {
    id: "placa",
    label: "Placa",
    shortLabel: "0°",
    angleDeg: 0,
    heightLabel: "4.2 m",
    areaM2: 34,
    focus: "Equilibrio y precisión de pies",
    setters: "R. Quispe · V. Ramos",
    description:
      "Pared vertical de fricción y microapoyos. Ideal para interiorizar el centro de gravedad y ahorrar brazos en tus primeros bloques.",
  },
  {
    id: "15",
    label: "15°",
    shortLabel: "15°",
    angleDeg: 15,
    heightLabel: "4.3 m",
    areaM2: 32,
    focus: "Transición técnica y pinzas",
    setters: "M. Paredes · C. Huamán",
    description:
      "Inclinación moderada que premia la cadera pegada al muro, taloneos limpios y secuencias encadenadas de canto medio.",
  },
  {
    id: "30",
    label: "30°",
    shortLabel: "30°",
    angleDeg: 30,
    heightLabel: "4.4 m",
    areaM2: 31,
    focus: "Tensión corporal y regletas",
    setters: "M. Paredes · D. Flores",
    description:
      "Sector principal de progresión. Exige abdomen firme, lectura previa de secuencias y transiciones dinámicas controladas.",
  },
  {
    id: "desplome",
    label: "Desplome",
    shortLabel: "45°",
    angleDeg: 45,
    heightLabel: "4.5 m",
    areaM2: 28,
    focus: "Potencia, compresión y talones",
    setters: "D. Flores · R. Quispe",
    description:
      "Sección empinada para entrenar fuerza de contacto, empeines y cierres explosivos hacia volúmenes de salida.",
  },
];

const GRADE_BANDS: readonly GradeBand[] = ["Todos", "V0–V2", "V3–V5", "V6–V8"];

const ROUTES: readonly BoulderRoute[] = [
  {
    id: "p-01",
    sector: "placa",
    name: "Calentamiento Nazca",
    grade: "V0",
    gradeBand: "V0–V2",
    holdColorLabel: "Presas Lima",
    holdHex: "#E1FA38",
    holdTextDark: true,
    setter: "R. Quispe",
    cycle: "Ciclo A",
    styleTag: "Equilibrio",
    note: "Apoyos grandes y escalonados. Mantén brazos extendidos y traslada el peso sobre la puntera antes de buscar el top.",
    wallPosition: 0.22,
  },
  {
    id: "p-02",
    sector: "placa",
    name: "Sombra de la FDPN",
    grade: "V2",
    gradeBand: "V0–V2",
    holdColorLabel: "Presas Azules",
    holdHex: "#1D4ED8",
    holdTextDark: false,
    setter: "V. Ramos",
    cycle: "Ciclo A",
    styleTag: "Fricción",
    note: "El paso clave cruza a la izquierda por un volumen plano. Confía en la goma del pie derecho sin tirarte hacia atrás.",
    wallPosition: 0.48,
  },
  {
    id: "p-03",
    sector: "placa",
    name: "Lectura Fría",
    grade: "V4",
    gradeBand: "V3–V5",
    holdColorLabel: "Presas Blancas",
    holdHex: "#F5F5F0",
    holdTextDark: true,
    setter: "R. Quispe",
    cycle: "Ciclo B",
    styleTag: "Microapoyos",
    note: "Inicio en estático con manos juntas. Sube el talón alto al lado de la cadera y bloquea con el hombro pegado al tablero.",
    wallPosition: 0.68,
  },
  {
    id: "p-04",
    sector: "placa",
    name: "Filo de Concreto",
    grade: "V6",
    gradeBand: "V6–V8",
    holdColorLabel: "Presas Negras",
    holdHex: "#171717",
    holdTextDark: false,
    setter: "V. Ramos",
    cycle: "Ciclo B",
    styleTag: "Dual-tex",
    note: "Dos pasos sobre textura lisa antes de la regleta vertical. Exige paciencia absoluta en el cambio de pie interior.",
    wallPosition: 0.86,
  },
  {
    id: "15-01",
    sector: "15",
    name: "Entrada al Parque",
    grade: "V1",
    gradeBand: "V0–V2",
    holdColorLabel: "Presas Naranjas",
    holdHex: "#FF5A1F",
    holdTextDark: true,
    setter: "C. Huamán",
    cycle: "Ciclo A",
    styleTag: "Canto",
    note: "Secuencia fluida pensada para practicar giros de cadera. Respira al marcar cada reposo antes del remate.",
    wallPosition: 0.25,
  },
  {
    id: "15-02",
    sector: "15",
    name: "Pinza de Jesús María",
    grade: "V3",
    gradeBand: "V3–V5",
    holdColorLabel: "Presas Amarillas",
    holdHex: "#FACC15",
    holdTextDark: true,
    setter: "M. Paredes",
    cycle: "Ciclo A",
    styleTag: "Pinzas",
    note: "Aprovecha el pulgar activo en la tercera pinza. Un empeine izquierdo evita que el cuerpo se abra hacia el exterior.",
    wallPosition: 0.46,
  },
  {
    id: "15-03",
    sector: "15",
    name: "Eje Diagonal",
    grade: "V5",
    gradeBand: "V3–V5",
    holdColorLabel: "Volúmenes Grises",
    holdHex: "#737373",
    holdTextDark: false,
    setter: "C. Huamán",
    cycle: "Ciclo B",
    styleTag: "Compresión",
    note: "Aprieta ambos volúmenes con palma abierta y mete la rodilla derecha. Salida técnica hacia canto invertido.",
    wallPosition: 0.67,
  },
  {
    id: "15-04",
    sector: "15",
    name: "Pulso Seco",
    grade: "V7",
    gradeBand: "V6–V8",
    holdColorLabel: "Presas Rojas",
    holdHex: "#DC2626",
    holdTextDark: false,
    setter: "M. Paredes",
    cycle: "Ciclo B",
    styleTag: "Regletas",
    note: "Tres movimientos consecutivos en regleta plana. Marca los pies en el mismo instante en que cierras el arqueo.",
    wallPosition: 0.85,
  },
  {
    id: "30-01",
    sector: "30",
    name: "Primer Despegue",
    grade: "V2",
    gradeBand: "V0–V2",
    holdColorLabel: "Presas Lima",
    holdHex: "#E1FA38",
    holdTextDark: true,
    setter: "M. Paredes",
    cycle: "Ciclo A",
    styleTag: "Básico 30°",
    note: "Ideal para estrenar los 30°. Pisa firme con los dedos y acelera en la subida para no sobrecargar antebrazos.",
    wallPosition: 0.24,
  },
  {
    id: "30-02",
    sector: "30",
    name: "Travesía Campo de Marte",
    grade: "V4",
    gradeBand: "V3–V5",
    holdColorLabel: "Presas Naranjas",
    holdHex: "#FF5A1F",
    holdTextDark: true,
    setter: "D. Flores",
    cycle: "Ciclo A",
    styleTag: "Resistencia",
    note: "Seis movimientos cruzados con talón derecho obligatorio antes de emparejar en el top rojo de la arista.",
    wallPosition: 0.48,
  },
  {
    id: "30-03",
    sector: "30",
    name: "Lanzamiento de Turno",
    grade: "V5",
    gradeBand: "V3–V5",
    holdColorLabel: "Presas Blancas",
    holdHex: "#F5F5F0",
    holdTextDark: true,
    setter: "M. Paredes",
    cycle: "Ciclo B",
    styleTag: "Dinámico",
    note: "Genera péndulo desde la cadera en lugar de jalar con bíceps. Al atrapar el romo, flexiona codos para amortiguar.",
    wallPosition: 0.68,
  },
  {
    id: "30-04",
    sector: "30",
    name: "Tensión Cero",
    grade: "V7",
    gradeBand: "V6–V8",
    holdColorLabel: "Presas Negras",
    holdHex: "#171717",
    holdTextDark: false,
    setter: "D. Flores",
    cycle: "Ciclo B",
    styleTag: "Core",
    note: "Inicio sentado bajo el quiebre. Mantén ambos empeines activos para evitar el corte de pies antes del paso final.",
    wallPosition: 0.87,
  },
  {
    id: "d-01",
    sector: "desplome",
    name: "Prueba de Agarre",
    grade: "V2",
    gradeBand: "V0–V2",
    holdColorLabel: "Presas Azules",
    holdHex: "#1D4ED8",
    holdTextDark: false,
    setter: "R. Quispe",
    cycle: "Ciclo A",
    styleTag: "Iniciación 45°",
    note: "Buenos buzones de entrada para perder el miedo a la inclinación. Gira cada rodilla hacia adentro en cada cruce.",
    wallPosition: 0.24,
  },
  {
    id: "d-02",
    sector: "desplome",
    name: "Bicicleta de Nazca",
    grade: "V4",
    gradeBand: "V3–V5",
    holdColorLabel: "Presas Amarillas",
    holdHex: "#FACC15",
    holdTextDark: true,
    setter: "D. Flores",
    cycle: "Ciclo A",
    styleTag: "Bicicleta",
    note: "Bloquea el volumen bajo con puntera y talón opuestos para liberar la mano izquierda en el cruce al canto.",
    wallPosition: 0.47,
  },
  {
    id: "d-03",
    sector: "desplome",
    name: "Péndulo Naranja",
    grade: "V6",
    gradeBand: "V6–V8",
    holdColorLabel: "Presas Naranjas",
    holdHex: "#FF5A1F",
    holdTextDark: true,
    setter: "D. Flores",
    cycle: "Ciclo B",
    styleTag: "Potencia",
    note: "Movimiento explosivo hacia la pinza superior. Usa magnesio ligero en yemas antes del pegue final.",
    wallPosition: 0.69,
  },
  {
    id: "d-04",
    sector: "desplome",
    name: "Línea Roja 45°",
    grade: "V8",
    gradeBand: "V6–V8",
    holdColorLabel: "Presas Rojas",
    holdHex: "#DC2626",
    holdTextDark: false,
    setter: "R. Quispe",
    cycle: "Ciclo B",
    styleTag: "Proyecto",
    note: "Secuencia física de compresión en techos bajos. Cruce invertido y gancho de talón alto para estabilizar la salida.",
    wallPosition: 0.86,
  },
];

const CLASS_LEVELS: readonly ClassLevel[] = [
  "Todos",
  "Principiante",
  "Intermedio",
  "Niños / Jóvenes",
];

const INITIAL_CLASSES: readonly ClassSession[] = [
  {
    id: "c-vb-lun",
    code: "VB-101",
    day: "LUN",
    time: "19:00–20:30",
    title: "Vertical Base — Desde Cero",
    level: "Principiante",
    coach: "Mateo Paredes",
    sectorFocus: "Placa & 15°",
    capacity: 10,
    initialRemaining: 4,
    note: "Caída segura en colchoneta, técnica básica de pies y lectura de primeros bloques V0–V1.",
  },
  {
    id: "c-int-mar",
    code: "TE-204",
    day: "MAR",
    time: "20:00–21:30",
    title: "Técnica en 30° & Taloneos",
    level: "Intermedio",
    coach: "Diego Flores",
    sectorFocus: "15° & 30°",
    capacity: 8,
    initialRemaining: 3,
    note: "Para escaladores que encadenan V2–V4 y buscan precisión en pies y ahorro de energía.",
  },
  {
    id: "c-nj-mie",
    code: "CA-012",
    day: "MIÉ",
    time: "17:00–18:15",
    title: "Cantera Vertical (7–11 años)",
    level: "Niños / Jóvenes",
    coach: "Valeria Ramos",
    sectorFocus: "Placa",
    capacity: 10,
    initialRemaining: 5,
    note: "Coordinación, equilibrio y juegos guiados sobre colchoneta supervisada.",
  },
  {
    id: "c-vb-mie",
    code: "VB-103",
    day: "MIÉ",
    time: "19:30–21:00",
    title: "Vertical Base — Desde Cero",
    level: "Principiante",
    coach: "Renato Quispe",
    sectorFocus: "Placa & 15°",
    capacity: 10,
    initialRemaining: 6,
    note: "No requiere experiencia ni equipo propio. Se recomienda traer ropa cómoda y agua.",
  },
  {
    id: "c-int-jue",
    code: "FU-208",
    day: "JUE",
    time: "19:30–21:00",
    title: "Fuerza de Dedos & Desplome",
    level: "Intermedio",
    coach: "Diego Flores",
    sectorFocus: "30° & Desplome",
    capacity: 8,
    initialRemaining: 2,
    note: "Circuitos de tensión abdominal, trabajo progresivo de regletas y salida en 45°.",
  },
  {
    id: "c-nj-vie",
    code: "JU-019",
    day: "VIE",
    time: "17:30–19:00",
    title: "Juveniles Boulder (12–16 años)",
    level: "Niños / Jóvenes",
    coach: "Camila Huamán",
    sectorFocus: "Placa & 15°",
    capacity: 10,
    initialRemaining: 4,
    note: "Progresión técnica, lectura grupal de bloques y prevención de lesiones.",
  },
  {
    id: "c-vb-sab",
    code: "VB-106",
    day: "SÁB",
    time: "10:30–12:00",
    title: "Vertical Base — Fin de Semana",
    level: "Principiante",
    coach: "Mateo Paredes",
    sectorFocus: "Placa & 15°",
    capacity: 12,
    initialRemaining: 5,
    note: "Sesión matutina para quienes vienen por primera vez a nuestra sede frente a la piscina de la FDPN.",
  },
  {
    id: "c-nj-sab",
    code: "CA-015",
    day: "SÁB",
    time: "12:30–13:45",
    title: "Cantera Vertical (7–11 años)",
    level: "Niños / Jóvenes",
    coach: "Valeria Ramos",
    sectorFocus: "Placa",
    capacity: 10,
    initialRemaining: 1,
    note: "Último cupo disponible para el bloque sabatino infantil.",
  },
  {
    id: "c-vb-dom",
    code: "VB-108",
    day: "DOM",
    time: "11:00–12:30",
    title: "Vertical Base — Inducción + Búlder",
    level: "Principiante",
    coach: "Camila Huamán",
    sectorFocus: "Placa & 15°",
    capacity: 10,
    initialRemaining: 7,
    note: "Una hora guiada más treinta minutos de práctica libre supervisada.",
  },
];

interface FirstVisitStep {
  step: string;
  title: string;
  kicker: string;
  description: string;
  tip: string;
}

interface SafetyRule {
  code: string;
  title: string;
  detail: string;
}

interface FaqItem {
  id: string;
  tag: string;
  question: string;
  answer: string;
}

const DISPLAY_FONT = {
  fontFamily: "var(--font-archivo), sans-serif",
} as const;

const HEADING_FONT = {
  fontFamily: "var(--font-space), sans-serif",
} as const;

const FIRST_VISIT_STEPS: readonly FirstVisitStep[] = [
  {
    step: "01",
    title: "Ropa cómoda",
    kicker: "Equipo base",
    description:
      "Ven con polo respirable y buzo o short elástico que te deje subir la rodilla sin tirón. Trae medias cortas si vas a alquilar calzado.",
    tip: "Retira anillos, relojes y pulseras antes de entrar al muro.",
  },
  {
    step: "02",
    title: "Alquiler de pies de gato",
    kicker: "Tallas 34–45",
    description:
      "Entregamos pies de gato en recepción (S/ 15 por sesión) higienizados y listos para fricción. El ajuste debe ser firme sin doblar en exceso los dedos.",
    tip: "Para tus primeros bloques V0–V2, prioriza comodidad sobre presión.",
  },
  {
    step: "03",
    title: "Caída controlada",
    kicker: "Colchoneta 40 cm",
    description:
      "Desciende usando presas bajas siempre que puedas. Al soltarte, flexiona rodillas, recoge brazos al pecho y rueda suavemente sobre la cadera.",
    tip: "Nunca bloquees los codos ni apoyes las muñecas hacia atrás.",
  },
  {
    step: "04",
    title: "Preferencia en muro",
    kicker: "Convivencia",
    description:
      "Antes de iniciar un bloque, verifica que nadie esté escalando encima ni cruzando tu línea. Quien ya está en la pared siempre tiene prioridad.",
    tip: "Descansa y deja mochilas fuera del perímetro de colchonetas.",
  },
];

const PREP_CHECKLIST = [
  { id: "prep-ropa", label: "Ropa elástica" },
  { id: "prep-medias", label: "Medias cortas" },
  { id: "prep-joyas", label: "Sin anillos ni reloj" },
  { id: "prep-agua", label: "Tomatodo con agua" },
  { id: "prep-unas", label: "Uñas recortadas" },
] as const;

const SAFETY_RULES: readonly SafetyRule[] = [
  {
    code: "N-01",
    title: "Calzado obligatorio de escalada",
    detail:
      "No se permite subir descalzo ni con zapatillas de calle para cuidar la higiene y el agarre de las presas.",
  },
  {
    code: "N-02",
    title: "Uso de magnesio líquido",
    detail:
      "Priorizamos magnesio líquido en sala cerrada. Las bolsas de polvo deben permanecer cerradas fuera de la zona de caída.",
  },
  {
    code: "N-03",
    title: "Colchoneta libre de objetos",
    detail:
      "Está prohibido sentarse, caminar bajo un escalador o dejar celulares, mochilas o botellas sobre la colchoneta.",
  },
  {
    code: "N-04",
    title: "Menores supervisados",
    detail:
      "Menores de 14 años escalan siempre con autorización firmada y bajo supervisión directa de un coach o apoderado.",
  },
];

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "faq-experiencia",
    tag: "Principiantes",
    question: "¿Necesito experiencia previa para empezar?",
    answer:
      "No necesitas haber escalado antes ni saber hacer nudos. En búlder trabajamos sobre muros de hasta 4.5 m con colchonetas continuas de 40 cm y bloques armados desde V0. Si quieres arrancar con base técnica y práctica de caída segura, apúntate a una sesión de Vertical Base (90 minutos).",
  },
  {
    id: "faq-edad",
    tag: "Edades",
    question: "¿Cuál es la edad mínima para escalar en la sede?",
    answer:
      "Atendemos a niños y niñas desde los 7 años en el grupo Cantera Vertical (7–11 años) y Juveniles Boulder (12–16 años). Para escalada libre, todo menor de 14 años requiere autorización firmada por padre, madre o tutor y supervisión en sala durante toda la visita.",
  },
  {
    id: "faq-magnesio",
    tag: "Normas",
    question: "¿Se permite magnesio en polvo o solo magnesio líquido?",
    answer:
      "Trabajamos prioritariamente con magnesio líquido para reducir el polvo en suspensión dentro de nuestra sala techada y proteger la respiración de todos. Tenemos frascos y recargas disponibles en recepción. Si ya usas bolsa con bola de magnesio, mantenla bien cerrada.",
  },
  {
    id: "faq-congelamiento",
    tag: "Membresía",
    question: "¿Puedo congelar mi membresía si viajo o me lesiono?",
    answer:
      "Sí. La Membresía Ilimitada Mensual (S/ 249) permite un congelamiento por ciclo de entre 7 y 30 días continuos sin costo administrativo. Solo avísanos en recepción o por WhatsApp antes de iniciar tu pausa para extender tu fecha de corte por el mismo número de días.",
  },
  {
    id: "faq-ingreso",
    tag: "Ubicación",
    question: "¿Dónde queda exactamente el ingreso frente a la piscina de la FDPN?",
    answer:
      "Estamos en Jr. Nazca Cdra. 6 s/n, dentro de Depor Plaza Campo de Marte, justo frente a la piscina de la Federación Deportiva Peruana de Natación (FDPN), en Jesús María. Ingresa por el acceso peatonal principal de Depor Plaza y avanza hacia la derecha antes de las canchas.",
  },
  {
    id: "faq-servicios",
    tag: "Sede",
    question: "¿Hay casilleros, vestidor o estacionamiento cerca?",
    answer:
      "Contamos con casilleros de uso diario (puedes traer un candado pequeño o solicitar uno en recepción dejando tu DNI), baño con vestidor para cambiarte después del trabajo y rack para bicicletas en la entrada. En los alrededores de Jr. Nazca hay estacionamiento tarifado.",
  },
];

const NAV_LINKS = [
  { href: "#muro", label: "Muro" },
  { href: "#horarios", label: "Horarios" },
  { href: "#tarifas", label: "Tarifas" },
  { href: "#primera-visita", label: "1.ª Visita" },
  { href: "#faq", label: "FAQ" },
  { href: "#ubicacion", label: "Ubicación" },
] as const;

function WallCrossSection({
  sector,
  visibleRoutes,
  completedIds,
  allSectorRoutes,
}: {
  sector: SectorSpec;
  visibleRoutes: readonly BoulderRoute[];
  completedIds: ReadonlySet<string>;
  allSectorRoutes: readonly BoulderRoute[];
}) {
  const startX = 116;
  const startY = 228;
  const wallLength = 172;
  const wallThickness = 20;
  const rad = (sector.angleDeg * Math.PI) / 180;
  const sinA = Math.sin(rad);
  const cosA = Math.cos(rad);

  const endX = startX + wallLength * sinA;
  const endY = startY - wallLength * cosA;
  const normalX = -cosA;
  const normalY = -sinA;

  const backTopX = endX + wallThickness * normalX;
  const backTopY = endY + wallThickness * normalY;
  const backBottomX = startX + wallThickness * normalX;
  const backBottomY = startY + wallThickness * normalY;

  const arcRadius = 74;
  const arcEndX = startX + arcRadius * sinA;
  const arcEndY = startY - arcRadius * cosA;
  const arcMidRad = rad / 2;
  const arcLabelX =
    startX +
    (arcRadius + 18) * Math.sin(arcMidRad) -
    (sector.angleDeg === 30 ? 9 : 0);
  const arcLabelY =
    startY -
    (arcRadius + 18) * Math.cos(arcMidRad) +
    (sector.angleDeg === 30 ? 2 : 0);

  const visibleIdSet = new Set(visibleRoutes.map((route) => route.id));

  const gridLinesX = [40, 80, 120, 160, 200, 240, 280, 320];
  const gridLinesY = [40, 80, 120, 160, 200];

  const wallPolygon = `${startX.toFixed(1)},${startY.toFixed(1)} ${endX.toFixed(1)},${endY.toFixed(1)} ${backTopX.toFixed(1)},${backTopY.toFixed(1)} ${backBottomX.toFixed(1)},${backBottomY.toFixed(1)}`;

  const braceMidX = backBottomX + (backTopX - backBottomX) * 0.56;
  const braceMidY = backBottomY + (backTopY - backBottomY) * 0.56;

  return (
    <div className="bg-[#F7F6F2] border-b-2 border-[#111111] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] font-semibold text-[#111111]">
          CORTE TRANSVERSAL · {sector.label.toUpperCase()}
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.06em] px-2 py-0.5 bg-[#111111] text-[#E1FA38] font-semibold tabular-nums">
          {sector.angleDeg}° INCL.
        </span>
      </div>

      <svg
        viewBox="0 0 360 288"
        className="w-full h-auto block border-2 border-[#111111] bg-[#F0EFEA]"
        role="img"
        aria-label={`Diagrama transversal de pared en ángulo de ${sector.angleDeg} grados para el sector ${sector.label}`}
      >
        <defs>
          <pattern
            id="crashpad-hatch"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="8"
              stroke="#111111"
              strokeWidth="1.2"
              strokeOpacity="0.28"
            />
          </pattern>
        </defs>

        {/* Drafting grid */}
        {gridLinesX.map((gx) => (
          <line
            key={`gx-${gx}`}
            x1={gx}
            y1={0}
            x2={gx}
            y2={252}
            stroke="#111111"
            strokeOpacity="0.09"
            strokeWidth="1"
          />
        ))}
        {gridLinesY.map((gy) => (
          <line
            key={`gy-${gy}`}
            x1={0}
            y1={gy}
            x2={360}
            y2={gy}
            stroke="#111111"
            strokeOpacity="0.09"
            strokeWidth="1"
          />
        ))}

        {/* Height indicator line */}
        <line
          x1="28"
          y1={endY}
          x2="28"
          y2={startY}
          stroke="#111111"
          strokeWidth="1.2"
        />
        <line x1="22" y1={endY} x2="34" y2={endY} stroke="#111111" strokeWidth="1.2" />
        <line x1="22" y1={startY} x2="34" y2={startY} stroke="#111111" strokeWidth="1.2" />
        <text
          x="22"
          y={(endY + startY) / 2}
          fill="#111111"
          fontSize="10"
          fontFamily="var(--font-mono), monospace"
          fontWeight="600"
          textAnchor="middle"
          transform={`rotate(-90 22 ${(endY + startY) / 2})`}
        >
          {sector.heightLabel}
        </text>

        {/* Vertical plumb line (0° reference) */}
        <line
          x1={startX}
          y1={startY}
          x2={startX}
          y2={42}
          stroke="#111111"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <text
          x={startX}
          y={34}
          fill="#111111"
          fontSize="9"
          fontFamily="var(--font-mono), monospace"
          fontWeight="600"
          textAnchor="middle"
        >
          0° PLOMADA
        </text>

        {/* Steel rear truss */}
        <line
          x1="58"
          y1="228"
          x2="58"
          y2="78"
          stroke="#111111"
          strokeWidth="3"
        />
        <line
          x1="58"
          y1={backTopY + 12}
          x2={backTopX}
          y2={backTopY}
          stroke="#111111"
          strokeWidth="2"
          strokeDasharray="3 2"
        />
        <line
          x1="58"
          y1="158"
          x2={braceMidX}
          y2={braceMidY}
          stroke="#111111"
          strokeWidth="2"
        />

        {/* Inclination angle sector wedge */}
        {sector.angleDeg > 0 ? (
          <g>
            <path
              d={`M ${startX} ${startY} L ${startX} ${startY - arcRadius} A ${arcRadius} ${arcRadius} 0 0 1 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)} Z`}
              fill="#E1FA38"
              fillOpacity="0.88"
              stroke="#111111"
              strokeWidth="1.5"
            />
            {sector.angleDeg === 15 ? (
              <g>
                <line
                  x1={startX + 10}
                  y1={startY - 62}
                  x2={startX - 18}
                  y2={startY - 94}
                  stroke="#111111"
                  strokeWidth="1"
                />
                <rect
                  x={startX - 48}
                  y={startY - 108}
                  width="34"
                  height="16"
                  fill="#111111"
                />
                <text
                  x={startX - 31}
                  y={startY - 97}
                  fill="#E1FA38"
                  fontSize="10"
                  fontFamily="var(--font-mono), monospace"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  15°
                </text>
              </g>
            ) : (
              <g>
                <rect
                  x={arcLabelX - 16}
                  y={arcLabelY - 9}
                  width="32"
                  height="16"
                  fill="#111111"
                />
                <text
                  x={arcLabelX}
                  y={arcLabelY + 2}
                  fill="#E1FA38"
                  fontSize="10"
                  fontFamily="var(--font-mono), monospace"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {sector.angleDeg}°
                </text>
              </g>
            )}
          </g>
        ) : (
          <g>
            <rect
              x={startX + 86}
              y={startY - 150}
              width="78"
              height="20"
              fill="#E1FA38"
              stroke="#111111"
              strokeWidth="1.5"
            />
            <text
              x={startX + 125}
              y={startY - 137}
              fill="#111111"
              fontSize="9.5"
              fontFamily="var(--font-mono), monospace"
              fontWeight="700"
              textAnchor="middle"
            >
              0° VERTICAL
            </text>
          </g>
        )}

        {/* Structural climbing wall mass */}
        <polygon
          points={wallPolygon}
          fill="#111111"
          stroke="#111111"
          strokeWidth="2"
        />
        {/* Active climbing surface highlight edge */}
        <line
          x1={startX}
          y1={startY}
          x2={endX}
          y2={endY}
          stroke="#FF5A1F"
          strokeWidth="4"
        />

        {/* Route holds along the climbing surface */}
        {allSectorRoutes.map((route) => {
          const isVisible = visibleIdSet.has(route.id);
          const isDone = completedIds.has(route.id);
          const px = startX + wallLength * route.wallPosition * sinA;
          const py = startY - wallLength * route.wallPosition * cosA;
          const offsetX = cosA * 10;
          const offsetY = sinA * 10;
          const markerX = px + offsetX;
          const markerY = py + offsetY;
          const labelX = markerX + 16;
          const labelY = markerY + 4;

          return (
            <g
              key={route.id}
              opacity={isVisible ? 1 : 0.25}
            >
              {isDone && (
                <rect
                  x={markerX - 9}
                  y={markerY - 9}
                  width="18"
                  height="18"
                  fill="none"
                  stroke="#E1FA38"
                  strokeWidth="2.5"
                />
              )}
              <rect
                x={markerX - 6}
                y={markerY - 6}
                width="12"
                height="12"
                fill={route.holdHex}
                stroke="#111111"
                strokeWidth="1.8"
              />
              {isVisible && (
                <g>
                  <line
                    x1={markerX + 7}
                    y1={markerY}
                    x2={labelX - 2}
                    y2={markerY}
                    stroke="#111111"
                    strokeWidth="1"
                  />
                  <rect
                    x={labelX}
                    y={labelY - 11}
                    width="26"
                    height="14"
                    fill={isDone ? "#E1FA38" : "#111111"}
                    stroke="#111111"
                    strokeWidth="1"
                  />
                  <text
                    x={labelX + 13}
                    y={labelY - 1}
                    fill={isDone ? "#111111" : "#F0EFEA"}
                    fontSize="8.5"
                    fontFamily="var(--font-mono), monospace"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {route.grade}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Crash pad */}
        <rect
          x="44"
          y="228"
          width="284"
          height="24"
          fill="url(#crashpad-hatch)"
          stroke="#111111"
          strokeWidth="2"
        />
        <rect
          x="164"
          y="232"
          width="116"
          height="16"
          fill="#F0EFEA"
          stroke="#111111"
          strokeWidth="1"
        />
        <text
          x="222"
          y="243"
          fill="#111111"
          fontSize="8.5"
          fontFamily="var(--font-mono), monospace"
          fontWeight="700"
          textAnchor="middle"
        >
          COLCHONETA 40 CM
        </text>

        {/* Concrete slab base */}
        <rect x="0" y="252" width="360" height="36" fill="#111111" />
        <text
          x="16"
          y="274"
          fill="#F0EFEA"
          fontSize="9.5"
          fontFamily="var(--font-mono), monospace"
          fontWeight="600"
        >
          SECTOR: {sector.label.toUpperCase()} ({sector.areaM2} M²)
        </text>
        <text
          x="344"
          y="274"
          fill="#E1FA38"
          fontSize="9.5"
          fontFamily="var(--font-mono), monospace"
          fontWeight="600"
          textAnchor="end"
        >
          ESCALA 1:40
        </text>
      </svg>
    </div>
  );
}

export function VerticalEscaladaSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Section 3: Wall Sector & Boulder Grade Explorer
  const [activeSectorId, setActiveSectorId] = useState<SectorId>("30");
  const [activeGradeBand, setActiveGradeBand] = useState<GradeBand>("Todos");
  const [completedRoutes, setCompletedRoutes] = useState<string[]>(["p-01"]);

  // Section 4: Weekly Class Schedule
  const [activeLevel, setActiveLevel] = useState<ClassLevel>("Todos");
  const [bookings, setBookings] = useState<Record<string, BookingRecord>>({});
  const [bookingModalSessionId, setBookingModalSessionId] = useState<string | null>(
    null,
  );
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [isFirstTime, setIsFirstTime] = useState(true);
  const [formError, setFormError] = useState("");
  const [lastConfirmation, setLastConfirmation] = useState<BookingRecord | null>(
    null,
  );

  // Section 5: Pass & Membership Calculator
  const [visitsPerWeek, setVisitsPerWeek] = useState<number>(3);
  const [includeShoes, setIncludeShoes] = useState<boolean>(false);
  const [includeGuidedClass, setIncludeGuidedClass] = useState<boolean>(false);
  const [selectedPlanNotice, setSelectedPlanNotice] = useState<PlanId | null>(null);

  // Section 6: First Visit Checklist
  const [checkedPrep, setCheckedPrep] = useState<string[]>(["prep-ropa"]);

  // Section 7: FAQ Accordion
  const [openFaqId, setOpenFaqId] = useState<string | null>("faq-experiencia");

  const togglePrepItem = (prepId: string) => {
    setCheckedPrep((prev) =>
      prev.includes(prepId)
        ? prev.filter((id) => id !== prepId)
        : [...prev, prepId],
    );
  };

  const completedSet = useMemo(
    () => new Set(completedRoutes),
    [completedRoutes],
  );

  const activeSector = useMemo(
    () => SECTORS.find((item) => item.id === activeSectorId) ?? SECTORS[0],
    [activeSectorId],
  );

  const allSectorRoutes = useMemo(
    () => ROUTES.filter((route) => route.sector === activeSectorId),
    [activeSectorId],
  );

  const filteredRoutes = useMemo(() => {
    if (activeGradeBand === "Todos") {
      return allSectorRoutes;
    }
    return allSectorRoutes.filter((route) => route.gradeBand === activeGradeBand);
  }, [allSectorRoutes, activeGradeBand]);

  const totalCompletedCount = completedRoutes.length;
  const totalRoutesCount = ROUTES.length;
  const completionPct = Math.round((totalCompletedCount / totalRoutesCount) * 100);

  const filteredClasses = useMemo(() => {
    if (activeLevel === "Todos") {
      return INITIAL_CLASSES;
    }
    return INITIAL_CLASSES.filter((item) => item.level === activeLevel);
  }, [activeLevel]);

  const activeModalSession = useMemo(
    () =>
      bookingModalSessionId
        ? INITIAL_CLASSES.find((item) => item.id === bookingModalSessionId) ?? null
        : null,
    [bookingModalSessionId],
  );

  const calculator = useMemo(() => {
    const monthlyVisits = visitsPerWeek * 4;
    const shoeMonthly = includeShoes ? monthlyVisits * 15 : 0;

    // 4 Vertical Base sessions per month when toggled ON
    const diarioClass = includeGuidedClass ? 100 : 0; // S/ 25 x 4
    const packClass = includeGuidedClass ? 80 : 0; // S/ 20 x 4
    const ilimitadaClass = 0; // 4 sesiones Vertical Base incluidas con membresía

    const diarioClimbing = monthlyVisits * 35;
    const packClimbing = monthlyVisits * 28; // Paquete 10 pases S/ 280 -> S/ 28/visita
    const ilimitadaClimbing = 249;

    const plans: PlanCalculation[] = [
      {
        id: "diario",
        name: "Pase Diario",
        tagline: "Ideal para probar o venir de forma ocasional sin compromiso.",
        unitLabel: "S/ 35 / visita",
        upfrontNote: "Pago en recepción por cada ingreso",
        climbingMonthly: diarioClimbing,
        shoesMonthly: shoeMonthly,
        classMonthly: diarioClass,
        totalMonthly: diarioClimbing + shoeMonthly + diarioClass,
        perVisit: (diarioClimbing + shoeMonthly + diarioClass) / monthlyVisits,
        features: [
          "Acceso libre al muro todo el día",
          "Reingreso permitido el mismo día",
          "Clase Vertical Base opcional: S/ 25/sesión",
        ],
      },
      {
        id: "pack10",
        name: "Paquete 10 pases",
        tagline: "Flexibilidad total con vigencia de 90 días y tarifa rebajada.",
        unitLabel: "S/ 280 · S/ 28 / visita",
        upfrontNote: `Equiv. prorrateado (${monthlyVisits} vis/mes)`,
        climbingMonthly: packClimbing,
        shoesMonthly: shoeMonthly,
        classMonthly: packClass,
        totalMonthly: packClimbing + shoeMonthly + packClass,
        perVisit: (packClimbing + shoeMonthly + packClass) / monthlyVisits,
        features: [
          "10 ingresos flexibles (vigencia 90 días)",
          "Transferible en recepción hasta 1 vez",
          "Clase Vertical Base opcional: S/ 20/sesión",
        ],
      },
      {
        id: "ilimitada",
        name: "Membresía Ilimitada Mensual",
        tagline: "Sube todos los días que quieras con sesiones guiadas incluidas.",
        unitLabel: "S/ 249 / mes",
        upfrontNote: "Facturación mensual sin matrícula oculta",
        climbingMonthly: ilimitadaClimbing,
        shoesMonthly: shoeMonthly,
        classMonthly: ilimitadaClass,
        totalMonthly: ilimitadaClimbing + shoeMonthly + ilimitadaClass,
        perVisit: (ilimitadaClimbing + shoeMonthly + ilimitadaClass) / monthlyVisits,
        features: [
          "Acceso ilimitado Lun–Dom en todo horario",
          "4 clases Vertical Base incluidas al mes",
          "Evaluación de progresión mensual con coach",
        ],
      },
    ];

    const sortedByTotal = [...plans].sort((a, b) => a.totalMonthly - b.totalMonthly);
    const bestPlan = sortedByTotal[0];
    const secondBest = sortedByTotal[1];
    const dailyPlan = plans[0];

    return {
      monthlyVisits,
      plans,
      bestPlan,
      secondBest,
      savingsVsDaily: Math.max(0, dailyPlan.totalMonthly - bestPlan.totalMonthly),
      savingsVsSecond: Math.max(0, secondBest.totalMonthly - bestPlan.totalMonthly),
      maxMonthlyCost: Math.max(...plans.map((plan) => plan.totalMonthly)),
    };
  }, [visitsPerWeek, includeShoes, includeGuidedClass]);

  useEffect(() => {
    if (!bookingModalSessionId) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setBookingModalSessionId(null);
        setFormError("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [bookingModalSessionId]);

  const toggleRouteCompleted = (routeId: string) => {
    setCompletedRoutes((prev) =>
      prev.includes(routeId)
        ? prev.filter((id) => id !== routeId)
        : [...prev, routeId],
    );
  };

  const openBookingModal = (session: ClassSession) => {
    setBookingModalSessionId(session.id);
    setFormError("");
    const existing = bookings[session.id];
    if (existing) {
      setGuestName(existing.name);
      setGuestPhone(existing.phone);
      setIsFirstTime(existing.firstTime);
    } else {
      setGuestName("");
      setGuestPhone("");
      setIsFirstTime(session.level === "Principiante");
    }
  };

  const handleConfirmBooking = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeModalSession) {
      return;
    }
    const trimmedName = guestName.trim();
    if (trimmedName.length < 2) {
      setFormError("Ingresa tu nombre para apartar el cupo.");
      return;
    }

    const record: BookingRecord = {
      sessionId: activeModalSession.id,
      code: activeModalSession.code,
      name: trimmedName,
      phone: guestPhone.trim() || "Sin WhatsApp indicado",
      firstTime: isFirstTime,
    };

    setBookings((prev) => ({
      ...prev,
      [activeModalSession.id]: record,
    }));
    setLastConfirmation(record);
    setBookingModalSessionId(null);
    setFormError("");
  };

  const handleCancelBooking = (sessionId: string) => {
    setBookings((prev) => {
      const next = { ...prev };
      delete next[sessionId];
      return next;
    });
    if (lastConfirmation?.sessionId === sessionId) {
      setLastConfirmation(null);
    }
  };

  const jumpToBaseClass = () => {
    setActiveLevel("Principiante");
    setMobileMenuOpen(false);
    const el = document.getElementById("horarios");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const getRemainingSpots = (session: ClassSession) => {
    return Math.max(0, session.initialRemaining - (bookings[session.id] ? 1 : 0));
  };

  const getLevelBadgeClasses = (level: Exclude<ClassLevel, "Todos">) => {
    if (level === "Principiante") {
      return "bg-[#E1FA38] text-[#111111] border-[#111111]";
    }
    if (level === "Intermedio") {
      return "bg-[#FF5A1F] text-[#111111] border-[#111111]";
    }
    return "bg-[#111111] text-[#F0EFEA] border-[#111111]";
  };

  return (
    <div
      className="min-h-screen w-full bg-[#F0EFEA] text-[#111111] font-dm-sans overflow-x-clip selection:bg-[#E1FA38] selection:text-[#111111]"
      style={{ fontFamily: "var(--font-dm-sans), sans-serif" }}
    >
      {/* 1. RAW UTILITARIAN HEADER */}
      <header className="sticky top-0 z-40 w-full bg-[#F0EFEA] border-b-2 border-[#111111]">
        <div className="max-w-[1440px] mx-auto flex items-stretch justify-between">
          <a
            href="#inicio"
            className="flex items-center gap-3 px-4 sm:px-6 py-3.5 border-r-2 border-[#111111] shrink-0 hover:bg-[#E1FA38] transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6 shrink-0"
              aria-hidden="true"
            >
              <rect x="0" y="0" width="24" height="24" fill="#111111" />
              <polygon points="4,20 12,4 20,20" fill="#E1FA38" />
              <rect x="10.5" y="13" width="3" height="7" fill="#111111" />
            </svg>
            <div className="flex flex-col leading-none">
              <span
                className="font-archivo font-normal text-lg sm:text-xl tracking-[-0.015em] uppercase"
                style={DISPLAY_FONT}
              >
                VERTICAL
              </span>
              <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-[#111111]/80 mt-0.5">
                CAMPO DE MARTE · JM
              </span>
            </div>
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-stretch flex-1 justify-center"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="flex items-center px-3 xl:px-5 font-mono text-xs font-semibold uppercase tracking-[0.05em] border-r border-[#111111]/20 last:border-r-0 hover:bg-[#111111] hover:text-[#F0EFEA] transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-stretch shrink-0">
            <button
              type="button"
              onClick={jumpToBaseClass}
              className="hidden sm:flex items-center gap-2 px-5 bg-[#E1FA38] text-[#111111] border-l-2 border-[#111111] font-mono text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#111111] hover:text-[#E1FA38] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>CLASE BASE</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="lg:hidden flex items-center justify-center px-4 border-l-2 border-[#111111] bg-[#F0EFEA] hover:bg-[#E1FA38] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t-2 border-[#111111] bg-[#F0EFEA]">
            <nav aria-label="Menú móvil" className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3.5 border-b border-[#111111] font-mono text-xs font-bold uppercase tracking-[0.08em] flex items-center justify-between hover:bg-[#111111] hover:text-[#F0EFEA] transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowDownRight className="w-4 h-4" />
                </a>
              ))}
              <button
                type="button"
                onClick={jumpToBaseClass}
                className="px-4 py-4 bg-[#E1FA38] text-[#111111] font-mono text-xs font-bold uppercase tracking-[0.08em] flex items-center justify-between cursor-pointer"
              >
                <span>CLASE BASE — DESDE CERO</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </nav>
          </div>
        )}
      </header>

      <main id="inicio">
        {/* 2. BOLD BRUTALIST HERO */}
        <section className="w-full border-b-2 border-[#111111]">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
            {/* Hero Copy & Hard Metrics */}
            <div className="lg:col-span-7 flex flex-col justify-between border-b-2 lg:border-b-0 lg:border-r-2 border-[#111111] min-w-0">
              {/* Top Spec Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 py-3 border-b-2 border-[#111111] bg-[#E4E3DC] font-mono text-[11px] uppercase tracking-[0.06em]">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <span
                    className="inline-block w-2.5 h-2.5 bg-[#FF5A1F] border border-[#111111]"
                    aria-hidden="true"
                  />
                  BOULDER GYM · JESÚS MARÍA
                </span>
                <span className="text-[#111111]/80">
                  DEPOR PLAZA CAMPO DE MARTE
                </span>
              </div>

              {/* Headline Body */}
              <div className="px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16 flex-1 flex flex-col justify-center">
                <h1
                  className="font-archivo font-normal text-[1.75rem] sm:text-5xl lg:text-[3.45rem] xl:text-[4rem] leading-[0.98] tracking-[-0.015em] uppercase break-words"
                  style={DISPLAY_FONT}
                >
                  Sube al bloque.
                  <br />
                  <span className="inline-block mt-2.5 bg-[#E1FA38] px-3 py-1 border-2 border-[#111111] shadow-[4px_4px_0px_#111111]">
                    Sin excusas.
                  </span>
                </h1>

                <p className="mt-7 max-w-[54ch] text-base sm:text-lg leading-relaxed text-[#111111]/90">
                  Gimnasio de escalada y búlder en{" "}
                  <strong className="font-semibold text-[#111111]">
                    Jr. Nazca Cdra. 6 s/n
                  </strong>
                  , frente a la piscina de la FDPN. Cuatro secciones progresivas
                  con más de 125 m² escalables y{" "}
                  <em className="not-italic font-semibold border-b-2 border-[#FF5A1F]">
                    Vertical Base
                  </em>{" "}
                  para empezar desde cero.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <a
                    href="#muro"
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#111111] text-[#F0EFEA] border-2 border-[#111111] font-mono text-xs font-bold uppercase tracking-[0.06em] shadow-[4px_4px_0px_#FF5A1F] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_#FF5A1F] transition-all"
                  >
                    <span>Explorar sectores & bloques</span>
                    <ArrowDownRight className="w-4 h-4 shrink-0" />
                  </a>
                  <button
                    type="button"
                    onClick={jumpToBaseClass}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#F0EFEA] text-[#111111] border-2 border-[#111111] font-mono text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#E1FA38] transition-colors cursor-pointer"
                  >
                    <span>Reservar Vertical Base</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Hard Metric Cells */}
              <div className="grid grid-cols-1 sm:grid-cols-3 border-t-2 border-[#111111]">
                <div className="px-4 sm:px-6 py-5 border-b-2 sm:border-b-0 sm:border-r-2 border-[#111111] bg-[#F0EFEA]">
                  <p
                    className="font-archivo font-normal text-2xl sm:text-3xl tracking-[-0.015em] leading-none tabular-nums"
                    style={DISPLAY_FONT}
                  >
                    125+ m²
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.07em] mt-1.5 text-[#111111]/80">
                    Muro escalable
                  </p>
                </div>
                <div className="px-4 sm:px-6 py-5 border-b-2 sm:border-b-0 sm:border-r-2 border-[#111111] bg-[#F0EFEA]">
                  <p
                    className="font-archivo font-normal text-2xl sm:text-3xl tracking-[-0.015em] leading-none tabular-nums"
                    style={DISPLAY_FONT}
                  >
                    V0—V8
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.07em] mt-1.5 text-[#111111]/80">
                    Grados activos
                  </p>
                </div>
                <div className="px-4 sm:px-6 py-5 bg-[#111111] text-[#F0EFEA]">
                  <p
                    className="font-space font-bold text-lg sm:text-xl tracking-[-0.015em] leading-tight"
                    style={HEADING_FONT}
                  >
                    15° / 30° / Desplome
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.07em] mt-1 text-[#E1FA38]">
                    + Sección de placa 0°
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Photo Frame */}
            <div className="lg:col-span-5 bg-[#E4E3DC] p-4 sm:p-6 flex flex-col justify-between min-w-0">
              <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#111111] text-[#F0EFEA] font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.07em]">
                <span>DOC · 01 / MURO PRINCIPAL</span>
                <span className="text-[#E1FA38]">FDPN · LIMA</span>
              </div>

              <div className="relative border-2 border-[#111111] border-t-0 bg-[#111111] flex-1 overflow-hidden aspect-[4/5] lg:aspect-auto lg:min-h-[420px]">
                <img
                  src={HERO_IMAGE}
                  alt="Muro de escalada interior y búlder en Vertical Escalada, Jesús María, Lima"
                  className="w-full h-full object-cover object-center contrast-[1.06] saturate-[0.92]"
                />
              </div>

              <div className="border-2 border-t-0 border-[#111111] bg-[#F0EFEA] px-3 py-2.5 flex items-center justify-between gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.05em]">
                <span className="font-semibold truncate">
                  JR. NAZCA CDRA. 6 S/N
                </span>
                <span className="shrink-0 bg-[#FF5A1F] text-[#111111] px-2 py-0.5 border border-[#111111] font-bold">
                  ABIERTO HOY
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE WALL SECTOR & BOULDER GRADE EXPLORER */}
        <section
          id="muro"
          className="w-full border-b-2 border-[#111111] bg-[#F0EFEA] scroll-mt-16"
        >
          <div className="max-w-[1440px] mx-auto">
            {/* Section Header */}
            <div className="grid grid-cols-1 lg:grid-cols-12 border-b-2 border-[#111111]">
              <div className="lg:col-span-8 px-4 sm:px-6 lg:px-8 py-8 sm:py-10 border-b-2 lg:border-b-0 lg:border-r-2 border-[#111111]">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#FF5A1F]">
                  01 / MURO & GRADOS
                </p>
                <h2
                  className="font-archivo font-normal text-3xl sm:text-4xl lg:text-[2.85rem] leading-[0.98] tracking-[-0.015em] uppercase mt-2"
                  style={DISPLAY_FONT}
                >
                  Explorador de sectores
                </h2>
                <p className="mt-3 max-w-[60ch] text-sm sm:text-base text-[#111111]/85">
                  Elige la inclinación para ver el corte real del tablero, filtra
                  por rango de grado y marca tus bloques encadenados durante la
                  sesión.
                </p>
              </div>

              {/* Completion Tracker Box */}
              <div className="lg:col-span-4 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 bg-[#E4E3DC] flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-[#111111]/80">
                      Registro de sesión
                    </p>
                    <p
                      className="font-archivo font-normal text-2xl sm:text-3xl tracking-[-0.015em] leading-none tabular-nums mt-1.5"
                      style={DISPLAY_FONT}
                    >
                      {totalCompletedCount} / {totalRoutesCount}{" "}
                      <span
                        className="font-mono text-xs uppercase font-bold"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        bloques
                      </span>
                    </p>
                  </div>
                  {totalCompletedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setCompletedRoutes([])}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border-2 border-[#111111] bg-[#F0EFEA] font-mono text-[10px] font-bold uppercase hover:bg-[#111111] hover:text-[#F0EFEA] transition-colors cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reiniciar
                    </button>
                  )}
                </div>

                <div>
                  <div className="h-4 w-full border-2 border-[#111111] bg-[#F0EFEA] overflow-hidden">
                    <div
                      className="h-full bg-[#E1FA38] border-r-2 border-[#111111] transition-all duration-200"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between font-mono text-[10px] uppercase tracking-[0.06em]">
                    <span>Progreso total</span>
                    <span className="font-bold tabular-nums">{completionPct}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sector Selector Tabs */}
            <div
              role="tablist"
              aria-label="Sectores del muro"
              className="grid grid-cols-2 md:grid-cols-4 border-b-2 border-[#111111]"
            >
              {SECTORS.map((sector, index) => {
                const isActive = sector.id === activeSectorId;
                const sectorDoneCount = ROUTES.filter(
                  (route) =>
                    route.sector === sector.id && completedSet.has(route.id),
                ).length;

                return (
                  <button
                    key={sector.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSectorId(sector.id)}
                    className={[
                      "px-3 sm:px-6 py-4 text-left border-[#111111] transition-colors cursor-pointer flex items-center justify-between gap-2 min-w-0",
                      index % 2 === 0 ? "border-r-2" : "md:border-r-2",
                      index < 2 ? "border-b-2 md:border-b-0" : "",
                      index === 3 ? "md:border-r-0" : "",
                      isActive
                        ? "bg-[#111111] text-[#E1FA38]"
                        : "bg-[#F0EFEA] text-[#111111] hover:bg-[#E1FA38]",
                    ].join(" ")}
                  >
                    <div className="min-w-0">
                      <span
                        className="block font-space font-bold text-base sm:text-xl uppercase tracking-[-0.015em] truncate"
                        style={HEADING_FONT}
                      >
                        {sector.label}
                      </span>
                      <span
                        className={`block font-mono text-[10px] uppercase tracking-[0.06em] mt-0.5 ${
                          isActive ? "text-[#F0EFEA]" : "text-[#111111]/75"
                        }`}
                      >
                        {sector.angleDeg}° · {sector.areaM2} m²
                      </span>
                    </div>
                    <span
                      className={`font-mono text-[11px] font-bold px-1.5 py-0.5 border shrink-0 tabular-nums ${
                        isActive
                          ? "border-[#E1FA38] text-[#E1FA38]"
                          : "border-[#111111] bg-[#F7F6F2] text-[#111111]"
                      }`}
                    >
                      {sectorDoneCount}/4
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Explorer Split Body */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left: Dynamic Cross-Section SVG & Specs */}
              <div className="lg:col-span-5 border-b-2 lg:border-b-0 lg:border-r-2 border-[#111111] flex flex-col justify-between min-w-0">
                <WallCrossSection
                  sector={activeSector}
                  visibleRoutes={filteredRoutes}
                  completedIds={completedSet}
                  allSectorRoutes={allSectorRoutes}
                />

                <div className="p-4 sm:p-6 flex-1 bg-[#F0EFEA]">
                  <p className="text-sm leading-relaxed text-[#111111]/90 mb-5">
                    {activeSector.description}
                  </p>

                  <dl className="grid grid-cols-2 border-2 border-[#111111]">
                    <div className="p-3 border-b-2 border-r-2 border-[#111111]">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#111111]/70">
                        Inclinación
                      </dt>
                      <dd
                        className="font-space font-bold text-lg mt-0.5 tabular-nums"
                        style={HEADING_FONT}
                      >
                        {activeSector.angleDeg}°
                      </dd>
                    </div>
                    <div className="p-3 border-b-2 border-[#111111]">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#111111]/70">
                        Altura máx.
                      </dt>
                      <dd
                        className="font-space font-bold text-lg mt-0.5 tabular-nums"
                        style={HEADING_FONT}
                      >
                        {activeSector.heightLabel}
                      </dd>
                    </div>
                    <div className="p-3 border-r-2 border-[#111111] col-span-2 border-b-2">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#111111]/70">
                        Técnica principal
                      </dt>
                      <dd className="font-semibold text-sm mt-0.5">
                        {activeSector.focus}
                      </dd>
                    </div>
                    <div className="p-3 col-span-2 bg-[#E4E3DC]">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#111111]/70">
                        Equipadores responsables
                      </dt>
                      <dd className="font-mono text-xs font-semibold mt-0.5">
                        {activeSector.setters}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Right: Grade Filter + Route List */}
              <div className="lg:col-span-7 flex flex-col min-w-0 bg-[#F0EFEA]">
                {/* Grade Filter Bar */}
                <div className="px-4 sm:px-6 py-4 border-b-2 border-[#111111] bg-[#F7F6F2] flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.07em]">
                    Filtrar por grado
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {GRADE_BANDS.map((band) => {
                      const isActive = band === activeGradeBand;
                      const count =
                        band === "Todos"
                          ? allSectorRoutes.length
                          : allSectorRoutes.filter((r) => r.gradeBand === band)
                              .length;

                      return (
                        <button
                          key={band}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => setActiveGradeBand(band)}
                          className={`px-3 py-1.5 border-2 border-[#111111] font-mono text-[11px] font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[#E1FA38] text-[#111111] shadow-[2px_2px_0px_#111111]"
                              : "bg-[#F0EFEA] text-[#111111] hover:bg-[#111111] hover:text-[#F0EFEA]"
                          }`}
                        >
                          {band}{" "}
                          <span className="opacity-75 tabular-nums">({count})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Route Cards */}
                <div className="divide-y-2 divide-[#111111] flex-1">
                  {filteredRoutes.map((route) => {
                    const isDone = completedSet.has(route.id);

                    return (
                      <article
                        key={route.id}
                        className={`p-4 sm:p-5 transition-colors ${
                          isDone ? "bg-[#F7F6F2]" : "bg-[#F0EFEA]"
                        }`}
                      >
                        <div className="flex items-start gap-3 sm:gap-4">
                          {/* Accessible brutalist checkbox */}
                          <label className="mt-0.5 flex items-center cursor-pointer shrink-0">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => toggleRouteCompleted(route.id)}
                              className="sr-only peer"
                              aria-label={`Marcar ${route.name} (${route.grade}) como encadenado`}
                            />
                            <span className="w-7 h-7 border-2 border-[#111111] bg-[#F0EFEA] flex items-center justify-center peer-checked:bg-[#E1FA38] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#FF5A1F] transition-colors">
                              {isDone && (
                                <Check
                                  className="w-4 h-4 text-[#111111]"
                                  strokeWidth={3}
                                />
                              )}
                            </span>
                          </label>

                          {/* Grade Stamp */}
                          <div className="w-12 h-12 sm:w-14 sm:h-14 border-2 border-[#111111] bg-[#111111] text-[#F0EFEA] flex flex-col items-center justify-center shrink-0">
                            <span
                              className="font-archivo font-normal text-base sm:text-lg leading-none tabular-nums"
                              style={DISPLAY_FONT}
                            >
                              {route.grade}
                            </span>
                            <span className="font-mono text-[9px] uppercase text-[#E1FA38] mt-0.5">
                              {route.cycle.replace("Ciclo ", "C-")}
                            </span>
                          </div>

                          {/* Route Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3
                                className="font-space font-bold text-lg sm:text-xl tracking-[-0.015em] leading-snug"
                                style={HEADING_FONT}
                              >
                                {route.name}
                              </h3>
                              {isDone && (
                                <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#E1FA38] border border-[#111111] text-[#111111]">
                                  Encadenado
                                </span>
                              )}
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2 py-0.5 border border-[#111111] font-mono text-[10px] font-bold uppercase ${
                                  route.holdTextDark
                                    ? "text-[#111111]"
                                    : "text-[#F0EFEA]"
                                }`}
                                style={{ backgroundColor: route.holdHex }}
                              >
                                {route.holdColorLabel}
                              </span>
                              <span className="px-2 py-0.5 border border-[#111111] bg-[#E4E3DC] font-mono text-[10px] font-semibold uppercase">
                                {route.styleTag}
                              </span>
                              <span className="font-mono text-[11px] text-[#111111]/75">
                                Equip. {route.setter}
                              </span>
                            </div>

                            <p className="mt-3 text-sm leading-relaxed text-[#111111]/85 border-l-2 border-[#111111] pl-3">
                              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] mr-1.5 text-[#FF5A1F]">
                                Nota:
                              </span>
                              {route.note}
                            </p>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. INTERACTIVE WEEKLY CLASS SCHEDULE */}
        <section
          id="horarios"
          className="w-full border-b-2 border-[#111111] bg-[#E4E3DC] scroll-mt-16"
        >
          <div className="max-w-[1440px] mx-auto">
            {/* Header & Real Operating Hours */}
            <div className="grid grid-cols-1 lg:grid-cols-12 border-b-2 border-[#111111] bg-[#F0EFEA]">
              <div className="lg:col-span-7 px-4 sm:px-6 lg:px-8 py-8 sm:py-10 border-b-2 lg:border-b-0 lg:border-r-2 border-[#111111]">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#FF5A1F]">
                  02 / CLASES & HORARIOS
                </p>
                <h2
                  className="font-archivo font-normal text-3xl sm:text-4xl lg:text-[2.85rem] leading-[0.98] tracking-[-0.015em] uppercase mt-2"
                  style={DISPLAY_FONT}
                >
                  Horario semanal
                </h2>
                <p className="mt-3 max-w-[58ch] text-sm sm:text-base text-[#111111]/85">
                  Las sesiones <strong className="font-semibold">Vertical Base</strong>{" "}
                  están diseñadas para empezar desde cero. Aparta tu cupo aquí y el
                  contador se actualiza al instante.
                </p>
              </div>

              <div className="lg:col-span-5 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 bg-[#111111] text-[#F0EFEA] flex flex-col justify-center">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#E1FA38] mb-3">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>Horario de muro libre</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {OPERATING_HOURS.map((slot) => (
                    <div
                      key={slot.days}
                      className="border border-[#F0EFEA]/40 px-3 py-2.5 bg-[#191919]"
                    >
                      <span className="block font-mono text-[10px] uppercase tracking-[0.08em] text-[#E1FA38]">
                        {slot.days}
                      </span>
                      <span
                        className="block font-space font-bold text-sm mt-0.5 tabular-nums"
                        style={HEADING_FONT}
                      >
                        {slot.hours}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Level Filter Bar */}
            <div className="px-4 sm:px-6 lg:px-8 py-4 border-b-2 border-[#111111] bg-[#F0EFEA] flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.07em]">
                Filtrar por nivel
              </span>
              <div className="flex flex-wrap gap-2">
                {CLASS_LEVELS.map((level) => {
                  const isActive = level === activeLevel;
                  return (
                    <button
                      key={level}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveLevel(level)}
                      className={`px-3.5 py-2 border-2 border-[#111111] font-mono text-[11px] font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#111111] text-[#E1FA38]"
                          : "bg-[#F0EFEA] text-[#111111] hover:bg-[#E1FA38]"
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Confirmation Banner */}
            {lastConfirmation && (
              <div
                role="status"
                className="px-4 sm:px-6 lg:px-8 py-4 bg-[#E1FA38] border-b-2 border-[#111111] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <span className="w-6 h-6 bg-[#111111] text-[#E1FA38] flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" strokeWidth={3} />
                  </span>
                  <p className="text-sm font-medium">
                    <strong className="font-mono text-xs uppercase mr-2">
                      Cupo reservado ({lastConfirmation.code}):
                    </strong>
                    {lastConfirmation.name}
                    {lastConfirmation.firstTime ? " · Primera vez en muro" : ""}.
                    Te esperamos 10 min antes en Depor Plaza Campo de Marte.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLastConfirmation(null)}
                  className="font-mono text-[11px] font-bold uppercase px-3 py-1 border-2 border-[#111111] bg-[#F0EFEA] hover:bg-[#111111] hover:text-[#F0EFEA] transition-colors self-start sm:self-auto cursor-pointer shrink-0"
                >
                  Ocultar
                </button>
              </div>
            )}

            {/* Schedule Rows */}
            <div className="divide-y-2 divide-[#111111] bg-[#F0EFEA]">
              {/* Desktop Column Header */}
              <div className="hidden lg:grid lg:grid-cols-12 px-8 py-3 bg-[#E4E3DC] font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#111111]/80">
                <div className="col-span-2">Día & Hora</div>
                <div className="col-span-4">Clase & Nota</div>
                <div className="col-span-2">Nivel</div>
                <div className="col-span-2">Cupos libres</div>
                <div className="col-span-2 text-right">Reserva</div>
              </div>

              {filteredClasses.map((session) => {
                const remaining = getRemainingSpots(session);
                const booking = bookings[session.id];
                const isFull = remaining === 0 && !booking;
                const fillRatio = Math.round(
                  ((session.capacity - remaining) / session.capacity) * 100,
                );

                return (
                  <div
                    key={session.id}
                    className={`px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center transition-colors ${
                      booking ? "bg-[#F7F6F2]" : "bg-[#F0EFEA] hover:bg-[#F7F6F2]"
                    }`}
                  >
                    {/* Day & Time */}
                    <div className="lg:col-span-2">
                      <span className="inline-block font-mono text-xs font-bold uppercase px-2 py-0.5 bg-[#111111] text-[#F0EFEA] mr-2 lg:mr-0 lg:mb-1">
                        {session.day}
                      </span>
                      <span className="font-mono text-xs font-semibold tabular-nums lg:block">
                        {session.time}
                      </span>
                    </div>

                    {/* Title & Coach */}
                    <div className="lg:col-span-4 min-w-0">
                      <h3
                        className="font-space font-bold text-lg leading-snug tracking-[-0.015em]"
                        style={HEADING_FONT}
                      >
                        {session.title}
                      </h3>
                      <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#111111]/75 mt-1">
                        Coach: {session.coach} · {session.sectorFocus}
                      </p>
                      <p className="text-sm text-[#111111]/85 mt-1.5 leading-snug">
                        {session.note}
                      </p>
                    </div>

                    {/* Level Badge */}
                    <div className="lg:col-span-2">
                      <span
                        className={`inline-block px-2.5 py-1 border-2 font-mono text-[10px] font-bold uppercase tracking-[0.05em] ${getLevelBadgeClasses(
                          session.level,
                        )}`}
                      >
                        {session.level}
                      </span>
                    </div>

                    {/* Spots Bar */}
                    <div className="lg:col-span-2">
                      <div className="flex items-center justify-between font-mono text-[11px] uppercase mb-1">
                        <span className="font-bold tabular-nums">
                          {remaining} {remaining === 1 ? "cupo" : "cupos"}
                        </span>
                        <span className="text-[#111111]/65 tabular-nums">
                          de {session.capacity}
                        </span>
                      </div>
                      <div className="h-2.5 w-full border border-[#111111] bg-[#F0EFEA]">
                        <div
                          className={`h-full transition-all duration-200 ${
                            remaining <= 2 ? "bg-[#FF5A1F]" : "bg-[#111111]"
                          }`}
                          style={{ width: `${fillRatio}%` }}
                        />
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="lg:col-span-2 flex flex-row lg:flex-col lg:items-end gap-2">
                      {booking ? (
                        <>
                          <span className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#E1FA38] border-2 border-[#111111] font-mono text-[11px] font-bold uppercase">
                            <Check className="w-3.5 h-3.5" strokeWidth={3} />
                            Reservado
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCancelBooking(session.id)}
                            className="font-mono text-[10px] font-bold uppercase underline underline-offset-4 hover:text-[#FF5A1F] cursor-pointer"
                          >
                            Liberar cupo
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={isFull}
                          onClick={() => openBookingModal(session)}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 border-2 border-[#111111] bg-[#111111] text-[#F0EFEA] font-mono text-[11px] font-bold uppercase tracking-[0.05em] hover:bg-[#E1FA38] hover:text-[#111111] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          <span>{isFull ? "Sin cupos" : "Reservar cupo"}</span>
                          {!isFull && <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. INTERACTIVE PASS & MEMBERSHIP SAVINGS CALCULATOR */}
        <section
          id="tarifas"
          className="w-full border-b-2 border-[#111111] bg-[#F0EFEA] scroll-mt-16"
        >
          <div className="max-w-[1440px] mx-auto">
            {/* Header */}
            <div className="px-4 sm:px-6 lg:px-8 py-8 sm:py-10 border-b-2 border-[#111111]">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#FF5A1F]">
                03 / TARIFAS & CALCULADORA
              </p>
              <h2
                className="font-archivo font-normal text-3xl sm:text-4xl lg:text-[2.85rem] leading-[0.98] tracking-[-0.015em] uppercase mt-2"
                style={DISPLAY_FONT}
              >
                Calcula tu mejor pase
              </h2>
              <p className="mt-3 max-w-[62ch] text-sm sm:text-base text-[#111111]/85">
                Ajusta cuántas veces escalas por semana y si necesitas equipo o
                clase guiada. Comparamos el costo mensual efectivo en soles (S/)
                con base de 4 semanas al mes.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Controls Panel */}
              <div className="lg:col-span-5 border-b-2 lg:border-b-0 lg:border-r-2 border-[#111111] bg-[#F7F6F2] p-4 sm:p-6 lg:p-8 flex flex-col justify-between gap-8 min-w-0">
                <div className="space-y-7">
                  {/* Slider Control */}
                  <div className="border-2 border-[#111111] bg-[#F0EFEA] p-4 sm:p-5">
                    <div className="flex items-end justify-between gap-3 mb-4">
                      <div>
                        <label
                          htmlFor="visits-slider"
                          className="font-mono text-[11px] font-bold uppercase tracking-[0.07em] block"
                        >
                          Visitas por semana
                        </label>
                        <span className="font-mono text-[11px] text-[#111111]/75">
                          {calculator.monthlyVisits} visitas al mes
                        </span>
                      </div>
                      <div className="flex items-center border-2 border-[#111111] bg-[#111111]">
                        <button
                          type="button"
                          aria-label="Restar una visita semanal"
                          onClick={() =>
                            setVisitsPerWeek((value) => Math.max(1, value - 1))
                          }
                          className="p-2 text-[#F0EFEA] hover:bg-[#E1FA38] hover:text-[#111111] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span
                          className="px-3 py-1 font-archivo font-normal text-lg text-[#E1FA38] tabular-nums min-w-[2.5rem] text-center"
                          style={DISPLAY_FONT}
                        >
                          {visitsPerWeek}
                        </span>
                        <button
                          type="button"
                          aria-label="Sumar una visita semanal"
                          onClick={() =>
                            setVisitsPerWeek((value) => Math.min(6, value + 1))
                          }
                          className="p-2 text-[#F0EFEA] hover:bg-[#E1FA38] hover:text-[#111111] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <input
                      id="visits-slider"
                      type="range"
                      min={1}
                      max={6}
                      step={1}
                      value={visitsPerWeek}
                      onChange={(event) =>
                        setVisitsPerWeek(Number(event.target.value))
                      }
                      className="w-full h-3 bg-[#E4E3DC] border-2 border-[#111111] appearance-none cursor-pointer accent-[#111111]"
                    />

                    <div className="grid grid-cols-6 mt-2 font-mono text-[10px] font-bold">
                      {[1, 2, 3, 4, 5, 6].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setVisitsPerWeek(num)}
                          className={`py-1 text-center cursor-pointer transition-colors ${
                            visitsPerWeek === num
                              ? "bg-[#E1FA38] border border-[#111111] text-[#111111]"
                              : "text-[#111111]/70 hover:text-[#111111]"
                          }`}
                        >
                          {num}×
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Toggle Controls */}
                  <div className="space-y-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={includeShoes}
                      onClick={() => setIncludeShoes((prev) => !prev)}
                      className={`w-full text-left p-4 border-2 border-[#111111] flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                        includeShoes
                          ? "bg-[#111111] text-[#F0EFEA]"
                          : "bg-[#F0EFEA] text-[#111111] hover:bg-[#E4E3DC]"
                      }`}
                    >
                      <div className="min-w-0">
                        <span
                          className="block font-space font-bold text-base"
                          style={HEADING_FONT}
                        >
                          Alquiler de pies de gato
                        </span>
                        <span
                          className={`block font-mono text-[11px] uppercase mt-0.5 ${
                            includeShoes ? "text-[#E1FA38]" : "text-[#111111]/75"
                          }`}
                        >
                          +S/ 15 / visita ({includeShoes ? `+S/ ${calculator.monthlyVisits * 15}/mes` : "No incluido"})
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`w-12 h-7 border-2 shrink-0 flex items-center px-0.5 transition-colors ${
                          includeShoes
                            ? "border-[#E1FA38] bg-[#E1FA38] justify-end"
                            : "border-[#111111] bg-[#F0EFEA] justify-start"
                        }`}
                      >
                        <span className="w-4 h-4 bg-[#111111] block" />
                      </span>
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={includeGuidedClass}
                      onClick={() => setIncludeGuidedClass((prev) => !prev)}
                      className={`w-full text-left p-4 border-2 border-[#111111] flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                        includeGuidedClass
                          ? "bg-[#111111] text-[#F0EFEA]"
                          : "bg-[#F0EFEA] text-[#111111] hover:bg-[#E4E3DC]"
                      }`}
                    >
                      <div className="min-w-0">
                        <span
                          className="block font-space font-bold text-base"
                          style={HEADING_FONT}
                        >
                          Clase guiada Vertical Base
                        </span>
                        <span
                          className={`block font-mono text-[11px] uppercase mt-0.5 ${
                            includeGuidedClass
                              ? "text-[#E1FA38]"
                              : "text-[#111111]/75"
                          }`}
                        >
                          4 sesiones/mes (Incl. en Membresía)
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`w-12 h-7 border-2 shrink-0 flex items-center px-0.5 transition-colors ${
                          includeGuidedClass
                            ? "border-[#E1FA38] bg-[#E1FA38] justify-end"
                            : "border-[#111111] bg-[#F0EFEA] justify-start"
                        }`}
                      >
                        <span className="w-4 h-4 bg-[#111111] block" />
                      </span>
                    </button>
                  </div>
                </div>

                {/* Recommended Savings Summary */}
                <div className="border-2 border-[#111111] bg-[#E1FA38] p-5 shadow-[4px_4px_0px_#111111]">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.08em]">
                    Recomendación automática
                  </p>
                  <p
                    className="font-archivo font-normal text-xl sm:text-2xl tracking-[-0.015em] leading-[1.08] mt-1.5"
                    style={DISPLAY_FONT}
                  >
                    {calculator.bestPlan.name}
                  </p>
                  <div className="mt-3 pt-3 border-t-2 border-[#111111] space-y-1 font-mono text-xs">
                    <div className="flex justify-between gap-2">
                      <span>Ahorro vs. Pase Diario:</span>
                      <strong className="tabular-nums">
                        S/ {calculator.savingsVsDaily}/mes
                      </strong>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span>Vs. {calculator.secondBest.name}:</span>
                      <strong className="tabular-nums">
                        −S/ {calculator.savingsVsSecond}/mes
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Comparison Cards */}
              <div className="lg:col-span-7 p-4 sm:p-6 lg:p-8 flex flex-col gap-5 min-w-0">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                  {calculator.plans.map((plan) => {
                    const isBest = plan.id === calculator.bestPlan.id;
                    const diffVsBest = plan.totalMonthly - calculator.bestPlan.totalMonthly;
                    const barWidth =
                      calculator.maxMonthlyCost > 0
                        ? Math.round((plan.totalMonthly / calculator.maxMonthlyCost) * 100)
                        : 0;

                    return (
                      <article
                        key={plan.id}
                        className={`flex flex-col border-2 border-[#111111] transition-all ${
                          isBest
                            ? "bg-[#FFFFFF] shadow-[6px_6px_0px_#111111]"
                            : "bg-[#F0EFEA]"
                        }`}
                      >
                        <div
                          className={`px-3 py-2 border-b-2 border-[#111111] font-mono text-[10px] font-bold uppercase tracking-[0.07em] flex items-center justify-between gap-2 ${
                            isBest
                              ? "bg-[#E1FA38] text-[#111111]"
                              : "bg-[#E4E3DC] text-[#111111]/80"
                          }`}
                        >
                          <span>{isBest ? "Mejor valor" : "Comparativa"}</span>
                          {isBest && (
                            <span className="bg-[#111111] text-[#E1FA38] px-1.5 py-0.5">
                              #1
                            </span>
                          )}
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between gap-5">
                          <div>
                            <h3
                              className="font-space font-bold text-xl leading-tight tracking-[-0.015em]"
                              style={HEADING_FONT}
                            >
                              {plan.name}
                            </h3>
                            <p className="font-mono text-[11px] uppercase mt-1 text-[#111111]/75">
                              {plan.unitLabel}
                            </p>

                            <div className="mt-4 pb-4 border-b-2 border-[#111111]">
                              <p
                                className="font-archivo font-normal text-2xl sm:text-[1.9rem] tracking-[-0.015em] leading-none tabular-nums"
                                style={DISPLAY_FONT}
                              >
                                S/ {plan.totalMonthly}
                              </p>
                              <p className="font-mono text-[10px] uppercase mt-1.5 text-[#111111]/75 tabular-nums">
                                S/ {plan.perVisit.toFixed(1)} por visita ·{" "}
                                {plan.upfrontNote}
                              </p>

                              {/* Proportional Cost Bar */}
                              <div className="mt-3 h-2.5 w-full border border-[#111111] bg-[#F0EFEA]">
                                <div
                                  className={`h-full transition-all duration-200 ${
                                    isBest ? "bg-[#E1FA38]" : "bg-[#FF5A1F]"
                                  }`}
                                  style={{ width: `${barWidth}%` }}
                                />
                              </div>
                            </div>

                            {/* Itemized Breakdown */}
                            <dl className="mt-3 space-y-1.5 font-mono text-[11px]">
                              <div className="flex justify-between gap-2">
                                <dt className="text-[#111111]/75">Muro:</dt>
                                <dd className="font-bold tabular-nums">
                                  S/ {plan.climbingMonthly}
                                </dd>
                              </div>
                              <div className="flex justify-between gap-2">
                                <dt className="text-[#111111]/75">Pies de gato:</dt>
                                <dd className="font-bold tabular-nums">
                                  S/ {plan.shoesMonthly}
                                </dd>
                              </div>
                              <div className="flex justify-between gap-2">
                                <dt className="text-[#111111]/75">Vertical Base:</dt>
                                <dd className="font-bold tabular-nums">
                                  {includeGuidedClass && plan.classMonthly === 0
                                    ? "INCLUIDA"
                                    : `S/ ${plan.classMonthly}`}
                                </dd>
                              </div>
                            </dl>

                            <ul className="mt-4 space-y-1.5 text-xs leading-snug text-[#111111]/85">
                              {plan.features.map((feature) => (
                                <li key={feature} className="flex items-start gap-2">
                                  <span
                                    className="inline-block w-1.5 h-1.5 bg-[#111111] mt-1.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>{feature}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-2.5 pt-2">
                            <p
                              className={`font-mono text-[10px] font-bold uppercase text-center px-2 py-1 border border-[#111111] ${
                                isBest
                                  ? "bg-[#111111] text-[#E1FA38]"
                                  : "bg-[#E4E3DC] text-[#111111]"
                              }`}
                            >
                              {isBest
                                ? calculator.savingsVsDaily > 0
                                  ? `Ahorras S/ ${calculator.savingsVsDaily}/mes vs. diario`
                                  : "Opción óptima para esta frecuencia"
                                : `+S/ ${diffVsBest}/mes sobre mejor opción`}
                            </p>

                            <button
                              type="button"
                              onClick={() => setSelectedPlanNotice(plan.id)}
                              className={`w-full py-2.5 px-3 border-2 border-[#111111] font-mono text-[11px] font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer ${
                                isBest
                                  ? "bg-[#111111] text-[#F0EFEA] hover:bg-[#FF5A1F] hover:text-[#111111]"
                                  : "bg-[#F0EFEA] text-[#111111] hover:bg-[#111111] hover:text-[#F0EFEA]"
                              }`}
                            >
                              Elegir {plan.id === "ilimitada" ? "membresía" : "pase"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {selectedPlanNotice && (
                  <div
                    role="status"
                    className="border-2 border-[#111111] bg-[#111111] text-[#F0EFEA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <p className="text-sm">
                      <span className="font-mono text-[11px] font-bold uppercase text-[#E1FA38] mr-2">
                        Selección lista:
                      </span>
                      {
                        calculator.plans.find((p) => p.id === selectedPlanNotice)
                          ?.name
                      }{" "}
                      ({visitsPerWeek}×/sem
                      {includeShoes ? " + alquiler pies de gato" : ""}
                      {includeGuidedClass ? " + Vertical Base" : ""}). Acércate a
                      recepción en Jr. Nazca Cdra. 6 s/n para activarlo.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedPlanNotice(null)}
                      className="font-mono text-[10px] font-bold uppercase px-3 py-1.5 border border-[#E1FA38] text-[#E1FA38] hover:bg-[#E1FA38] hover:text-[#111111] transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
                    >
                      Cerrar
                    </button>
                  </div>
                )}

                <p className="font-mono text-[11px] text-[#111111]/70 leading-relaxed">
                  * Tarifas referenciales en soles (S/) para simulación de la
                  calculadora. Si eliges Vertical Base, en Pase Diario se suma
                  S/ 25 por sesión y en Paquete 10 pases S/ 20 por sesión (4 al
                  mes).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FIRST VISIT GUIDE (4 CONCRETE STEPS + PREP CHECKLIST) */}
        <section
          id="primera-visita"
          className="w-full border-b-2 border-[#111111] bg-[#F0EFEA] scroll-mt-16"
        >
          <div className="max-w-[1440px] mx-auto">
            {/* High-Impact Acid Volt Band Header */}
            <div className="grid grid-cols-1 lg:grid-cols-12 border-b-2 border-[#111111] bg-[#E1FA38]">
              <div className="lg:col-span-8 px-4 sm:px-6 lg:px-8 py-8 sm:py-10 border-b-2 lg:border-b-0 lg:border-r-2 border-[#111111]">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111111]">
                  04 / PRIMERA VISITA
                </p>
                <h2
                  className="font-archivo font-normal text-3xl sm:text-4xl lg:text-[2.85rem] leading-[0.98] tracking-[-0.015em] uppercase mt-2 text-[#111111]"
                  style={DISPLAY_FONT}
                >
                  Guía para tu primera visita
                </h2>
                <p className="mt-3 max-w-[60ch] text-sm sm:text-base text-[#111111]/90">
                  No necesitas experiencia previa, cuerda ni arnés. Sigue estos
                  cuatro pasos al llegar a nuestra sede en Campo de Marte y
                  empieza a escalar sobre bloques V0–V1 desde el primer día.
                </p>
              </div>

              <div className="lg:col-span-4 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 bg-[#111111] text-[#F0EFEA] flex flex-col justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#E1FA38]">
                    Duración sugerida · 1.ª sesión
                  </p>
                  <p
                    className="font-archivo font-normal text-3xl sm:text-4xl tracking-[-0.015em] leading-none mt-2 tabular-nums"
                    style={DISPLAY_FONT}
                  >
                    75–90 MIN
                  </p>
                </div>
                <p className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#F0EFEA]/80 border-t border-[#F0EFEA]/25 pt-3">
                  Incluye inducción breve en colchoneta y recorrido inicial en Placa 0°
                </p>
              </div>
            </div>

            {/* 4 Concrete Steps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-b-2 border-[#111111]">
              {FIRST_VISIT_STEPS.map((item, idx) => (
                <article
                  key={item.step}
                  className={[
                    "p-5 sm:p-6 flex flex-col justify-between gap-6 bg-[#F0EFEA] border-[#111111] min-w-0",
                    idx < 3 ? "border-b-2 lg:border-b-0" : "",
                    idx === 2 ? "md:border-b-0" : "",
                    idx % 2 === 0 ? "md:border-r-2" : "",
                    idx < 3 ? "lg:border-r-2" : "",
                  ].join(" ")}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <span
                        className="inline-flex items-center justify-center w-12 h-12 bg-[#111111] text-[#E1FA38] border-2 border-[#111111] font-archivo font-normal text-xl leading-none tabular-nums shadow-[3px_3px_0px_#FF5A1F]"
                        style={DISPLAY_FONT}
                      >
                        {item.step}
                      </span>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.07em] px-2 py-1 border border-[#111111] bg-[#F7F6F2]">
                        {item.kicker}
                      </span>
                    </div>

                    <h3
                      className="font-space font-bold text-xl tracking-[-0.015em] leading-snug"
                      style={HEADING_FONT}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#111111]/85">
                      {item.description}
                    </p>
                  </div>

                  <p className="font-mono text-[11px] leading-snug border-l-2 border-[#FF5A1F] pl-3 py-0.5 text-[#111111]/90">
                    {item.tip}
                  </p>
                </article>
              ))}
            </div>

            {/* Interactive Pre-Session Checklist Strip */}
            <div className="bg-[#111111] text-[#F0EFEA] px-4 sm:px-6 lg:px-8 py-6 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#E1FA38]">
                    Checklist antes de salir
                  </span>
                  <span className="font-mono text-[11px] px-2 py-0.5 border border-[#E1FA38] text-[#E1FA38] tabular-nums">
                    {checkedPrep.length}/{PREP_CHECKLIST.length} listo
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {PREP_CHECKLIST.map((prep) => {
                    const isChecked = checkedPrep.includes(prep.id);
                    return (
                      <button
                        key={prep.id}
                        type="button"
                        aria-pressed={isChecked}
                        onClick={() => togglePrepItem(prep.id)}
                        className={`inline-flex items-center gap-2 px-3 py-2 border-2 font-mono text-[11px] font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer ${
                          isChecked
                            ? "bg-[#E1FA38] border-[#E1FA38] text-[#111111]"
                            : "bg-[#191919] border-[#F0EFEA]/40 text-[#F0EFEA] hover:border-[#E1FA38]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-3.5 h-3.5 border flex items-center justify-center shrink-0 ${
                            isChecked
                              ? "border-[#111111] bg-[#111111] text-[#E1FA38]"
                              : "border-[#F0EFEA]/60"
                          }`}
                        >
                          {isChecked && <Check className="w-2.5 h-2.5" strokeWidth={3.5} />}
                        </span>
                        <span>{prep.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={jumpToBaseClass}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#E1FA38] text-[#111111] border-2 border-[#E1FA38] font-mono text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#FF5A1F] hover:border-[#FF5A1F] transition-colors cursor-pointer shrink-0 self-start xl:self-auto"
              >
                <span>Reservar Vertical Base</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </section>

        {/* 7. FAQ & SAFETY RULES */}
        <section
          id="faq"
          className="w-full border-b-2 border-[#111111] bg-[#E4E3DC] scroll-mt-16"
        >
          <div className="max-w-[1440px] mx-auto">
            {/* Section Header */}
            <div className="px-4 sm:px-6 lg:px-8 py-8 sm:py-10 border-b-2 border-[#111111] bg-[#F0EFEA]">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#FF5A1F]">
                05 / PREGUNTAS & SEGURIDAD
              </p>
              <h2
                className="font-archivo font-normal text-3xl sm:text-4xl lg:text-[2.85rem] leading-[0.98] tracking-[-0.015em] uppercase mt-2"
                style={DISPLAY_FONT}
              >
                Preguntas frecuentes & normas
              </h2>
              <p className="mt-3 max-w-[62ch] text-sm sm:text-base text-[#111111]/85">
                Resolvemos las dudas clave sobre experiencia previa, edades,
                magnesio líquido, congelamiento de membresía e ingreso frente a
                la piscina de la FDPN.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Column: Mandatory Wall Safety Rules */}
              <aside className="lg:col-span-4 bg-[#111111] text-[#F0EFEA] p-5 sm:p-6 lg:p-8 border-b-2 lg:border-b-0 lg:border-r-2 border-[#111111] flex flex-col justify-between gap-6 min-w-0">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#E1FA38]">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>Normas de seguridad en sala</span>
                  </div>
                  <h3
                    className="font-space font-bold text-2xl tracking-[-0.015em] mt-2"
                    style={HEADING_FONT}
                  >
                    Reglas obligatorias del muro
                  </h3>

                  <ul className="mt-6 divide-y divide-[#F0EFEA]/20 border-y border-[#F0EFEA]/20">
                    {SAFETY_RULES.map((rule) => (
                      <li key={rule.code} className="py-4 flex items-start gap-3">
                        <span className="font-mono text-[10px] font-bold px-1.5 py-1 bg-[#E1FA38] text-[#111111] shrink-0 tabular-nums">
                          {rule.code}
                        </span>
                        <div className="min-w-0">
                          <p
                            className="font-space font-bold text-sm leading-snug text-[#F0EFEA]"
                            style={HEADING_FONT}
                          >
                            {rule.title}
                          </p>
                          <p className="text-xs leading-relaxed text-[#F0EFEA]/75 mt-1">
                            {rule.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-2 border-[#FF5A1F] bg-[#191919] p-4 font-mono text-[11px] uppercase tracking-[0.05em]">
                  <span className="block text-[#FF5A1F] font-bold">
                    ¿Vienes con grupo o empresa?
                  </span>
                  <span className="block text-[#F0EFEA]/85 mt-1 normal-case font-dm-sans text-xs leading-relaxed">
                    Coordinamos sesiones privadas con coach asignado fuera de
                    hora punta. Consúltanos en recepción en Depor Plaza.
                  </span>
                </div>
              </aside>

              {/* Right Column: Expandable FAQ Accordion */}
              <div className="lg:col-span-8 bg-[#F0EFEA] divide-y-2 divide-[#111111] min-w-0">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqId === item.id;
                  const panelId = `faq-panel-${item.id}`;
                  const buttonId = `faq-trigger-${item.id}`;

                  return (
                    <div
                      key={item.id}
                      className={isOpen ? "bg-[#F7F6F2]" : "bg-[#F0EFEA]"}
                    >
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() =>
                          setOpenFaqId((current) =>
                            current === item.id ? null : item.id,
                          )
                        }
                        className="w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 text-left flex items-start justify-between gap-4 hover:bg-[#F7F6F2] transition-colors cursor-pointer"
                      >
                        <div className="flex items-start gap-3 sm:gap-4 min-w-0">
                          <span
                            className={`font-mono text-[11px] font-bold px-2 py-1 border-2 border-[#111111] shrink-0 tabular-nums mt-0.5 ${
                              isOpen
                                ? "bg-[#E1FA38] text-[#111111]"
                                : "bg-[#E4E3DC] text-[#111111]"
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.07em] text-[#FF5A1F]">
                              {item.tag}
                            </span>
                            <span
                              className="block font-space font-bold text-lg sm:text-xl tracking-[-0.015em] leading-snug mt-1"
                              style={HEADING_FONT}
                            >
                              {item.question}
                            </span>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`w-9 h-9 border-2 border-[#111111] flex items-center justify-center shrink-0 mt-1 transition-colors ${
                            isOpen
                              ? "bg-[#111111] text-[#E1FA38]"
                              : "bg-[#F0EFEA] text-[#111111]"
                          }`}
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </span>
                      </button>

                      {isOpen && (
                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          className="px-4 sm:px-6 lg:px-8 pb-6 pt-0"
                        >
                          <div className="ml-0 sm:ml-14 border-l-2 border-[#111111] bg-[#F0EFEA] p-4 sm:p-5 text-sm sm:text-[15px] leading-relaxed text-[#111111]/90">
                            {item.answer}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 6. UTILITARIAN BLACK FOOTER */}
      <footer
        id="ubicacion"
        className="w-full bg-[#111111] text-[#F0EFEA] pb-24 scroll-mt-16"
      >
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 border-b border-[#F0EFEA]/25">
            {/* Brand Column */}
            <div className="md:col-span-5 px-4 sm:px-6 lg:px-8 py-12 border-b md:border-b-0 md:border-r border-[#F0EFEA]/25">
              <div className="flex items-center gap-3">
                <svg
                  viewBox="0 0 24 24"
                  className="w-7 h-7 shrink-0"
                  aria-hidden="true"
                >
                  <rect x="0" y="0" width="24" height="24" fill="#E1FA38" />
                  <polygon points="4,20 12,4 20,20" fill="#111111" />
                  <rect x="10.5" y="13" width="3" height="7" fill="#E1FA38" />
                </svg>
                <span
                  className="font-archivo font-normal text-xl sm:text-2xl tracking-[-0.015em] uppercase"
                  style={DISPLAY_FONT}
                >
                  Vertical Escalada
                </span>
              </div>
              <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-[#F0EFEA]/75">
                Gimnasio de escalada y búlder con más de 125 m² de superficie
                escalable en Jesús María. Placa, 15°, 30° y desplome para
                escaladores principiantes y avanzados.
              </p>
              <div className="mt-6 inline-block border border-[#E1FA38] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#E1FA38]">
                Alquiler de pies de gato y magnesio en sala
              </div>
            </div>

            {/* Address & Hours */}
            <div className="md:col-span-4 px-4 sm:px-6 lg:px-8 py-12 border-b md:border-b-0 md:border-r border-[#F0EFEA]/25">
              <h3 className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#E1FA38] flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                Dirección
              </h3>
              <address className="not-italic mt-3 text-sm leading-relaxed text-[#F0EFEA]/90">
                Jr. Nazca Cdra. 6 s/n
                <br />
                Depor Plaza Campo de Marte
                <br />
                (frente a la piscina de la FDPN)
                <br />
                Jesús María, Lima — Perú
              </address>

              <h3 className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#E1FA38] mt-7">
                Horario operativo
              </h3>
              <ul className="mt-2.5 space-y-1 font-mono text-xs text-[#F0EFEA]/85 tabular-nums">
                {OPERATING_HOURS.map((slot) => (
                  <li key={slot.days} className="flex justify-between max-w-[240px]">
                    <span>{slot.days}</span>
                    <span>{slot.hours}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3 px-4 sm:px-6 lg:px-8 py-12 flex flex-col justify-between gap-6">
              <div>
                <h3 className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#E1FA38]">
                  Navegación
                </h3>
                <ul className="mt-3 space-y-2.5 font-mono text-xs uppercase tracking-[0.05em]">
                  <li>
                    <a
                      href="#muro"
                      className="hover:text-[#E1FA38] transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>Muro & Grados</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="#horarios"
                      className="hover:text-[#E1FA38] transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>Horarios & Clases</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="#tarifas"
                      className="hover:text-[#E1FA38] transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>Calculadora de Pases</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="#primera-visita"
                      className="hover:text-[#E1FA38] transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>Guía 1.ª Visita</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="#faq"
                      className="hover:text-[#E1FA38] transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>FAQ & Normas</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={jumpToBaseClass}
                className="w-full py-3 px-4 bg-[#E1FA38] text-[#111111] font-mono text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#FF5A1F] transition-colors cursor-pointer text-center"
              >
                Reservar Clase Base
              </button>
            </div>
          </div>

          {/* Discreet Study Credit Strip */}
          <div className="px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[11px] text-[#F0EFEA]/60">
            <p>
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </p>
            <p>Vertical Escalada · Jesús María, Lima</p>
          </div>
        </div>
      </footer>

      {/* BOOKING MODAL */}
      {activeModalSession && (
        <div
          className="fixed inset-0 z-50 bg-[#111111]/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setBookingModalSessionId(null);
              setFormError("");
            }
          }}
        >
          <div className="w-full max-w-md bg-[#F0EFEA] border-2 border-[#111111] shadow-[8px_8px_0px_#E1FA38]">
            <div className="px-5 py-4 bg-[#111111] text-[#F0EFEA] flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#E1FA38]">
                  {activeModalSession.code} · {activeModalSession.day}{" "}
                  {activeModalSession.time}
                </p>
                <h3
                  id="booking-modal-title"
                  className="font-space font-bold text-lg leading-tight mt-0.5"
                  style={HEADING_FONT}
                >
                  Reservar cupo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBookingModalSessionId(null);
                  setFormError("");
                }}
                aria-label="Cerrar ventana de reserva"
                className="p-1.5 border border-[#F0EFEA]/40 hover:bg-[#E1FA38] hover:text-[#111111] hover:border-[#E1FA38] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmBooking} className="p-5 space-y-4">
              <div className="p-3 border-2 border-[#111111] bg-[#E4E3DC] text-sm">
                <p
                  className="font-space font-bold"
                  style={HEADING_FONT}
                >
                  {activeModalSession.title}
                </p>
                <p className="font-mono text-[11px] uppercase mt-1 text-[#111111]/80">
                  Coach: {activeModalSession.coach} ·{" "}
                  {getRemainingSpots(activeModalSession)} cupos disponibles
                </p>
              </div>

              <div>
                <label
                  htmlFor="booking-name"
                  className="block font-mono text-[11px] font-bold uppercase tracking-[0.06em] mb-1.5"
                >
                  Nombre completo *
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={guestName}
                  onChange={(event) => setGuestName(event.target.value)}
                  placeholder="Ej. Andrea Salazar"
                  className="w-full px-3 py-2.5 border-2 border-[#111111] bg-[#FFFFFF] text-sm focus:outline-none focus:bg-[#E1FA38]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="block font-mono text-[11px] font-bold uppercase tracking-[0.06em] mb-1.5"
                >
                  WhatsApp (opcional)
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  value={guestPhone}
                  onChange={(event) => setGuestPhone(event.target.value)}
                  placeholder="Ej. 999 000 000"
                  className="w-full px-3 py-2.5 border-2 border-[#111111] bg-[#FFFFFF] text-sm focus:outline-none focus:bg-[#E1FA38]/20"
                />
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFirstTime}
                  onChange={(event) => setIsFirstTime(event.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#111111]"
                />
                <span className="text-xs leading-snug">
                  Es mi primera vez escalando (incluir orientación de seguridad
                  en colchoneta).
                </span>
              </label>

              {formError && (
                <p
                  role="alert"
                  className="font-mono text-[11px] font-bold bg-[#FF5A1F] text-[#111111] border-2 border-[#111111] px-3 py-2"
                >
                  {formError}
                </p>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setBookingModalSessionId(null);
                    setFormError("");
                  }}
                  className="px-4 py-3 border-2 border-[#111111] bg-[#F0EFEA] font-mono text-xs font-bold uppercase hover:bg-[#E4E3DC] transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 border-2 border-[#111111] bg-[#E1FA38] text-[#111111] font-mono text-xs font-bold uppercase hover:bg-[#111111] hover:text-[#E1FA38] transition-colors cursor-pointer"
                >
                  Confirmar cupo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default VerticalEscaladaSite;
