"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  motion,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  Scissors,
  X,
} from "lucide-react";

const FONT_DISPLAY: React.CSSProperties = {
  fontFamily: "var(--font-playfair), Georgia, serif",
};

const FONT_BODY: React.CSSProperties = {
  fontFamily: "var(--font-dm-sans), sans-serif",
};

const FONT_MONO: React.CSSProperties = {
  fontFamily: "var(--font-mono), monospace",
};

type ServiceCategory = "Cortes" | "Barba & Afeitado" | "Rituales";
type LookbookFilter = "Todos" | "Clásico" | "Fade" | "Barba";
type BarberId = "mateo" | "diego" | "renato";

interface ServiceItem {
  id: string;
  code: string;
  category: ServiceCategory;
  name: string;
  shortDesc: string;
  fullDesc: string;
  durationMin: number;
  price: number;
  visagismoNote: string;
  idealFor: string;
  steps: readonly string[];
}

interface BarberProfile {
  id: BarberId;
  name: string;
  firstName: string;
  initials: string;
  role: string;
  chair: string;
  experience: string;
  specialty: string;
  quote: string;
  nextSlots: readonly string[];
  plateTone: "oxblood" | "obsidian";
}

interface LookbookItem {
  id: string;
  plate: string;
  category: Exclude<LookbookFilter, "Todos">;
  title: string;
  subtitle: string;
  diagram:
    | "side-part"
    | "taper-fade"
    | "pompadour"
    | "skin-fade"
    | "square-beard"
    | "natural-jaw";
  linkedServiceId: string;
  notes: readonly { label: string; value: string }[];
  summary: string;
}

interface CraftPillar {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  specLabel: string;
  specValue: string;
  icon: "caliper" | "towel" | "blade";
}

interface MembershipTier {
  id: string;
  badge?: string;
  name: string;
  cadence: string;
  price: string;
  equivalent: string;
  summary: string;
  benefits: readonly string[];
  linkedServiceId: string;
  ctaLabel: string;
  featured?: boolean;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const HERO_IMAGE = "/images/projects/cirujanos-barber-studio.webp";
const HERO_VIDEO = "/videos/demo-cirujanos.mp4";

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const VIEWPORT_REVEAL = { once: true, amount: 0.15 } as const;
const SLOT_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 28,
  mass: 0.7,
} as const;
const RULER_LABELS: readonly string[] = ["0.5mm", "45°", "90°", "mm"];

const CATEGORIES: readonly ServiceCategory[] = [
  "Cortes",
  "Barba & Afeitado",
  "Rituales",
];

const LOOKBOOK_FILTERS: readonly LookbookFilter[] = [
  "Todos",
  "Clásico",
  "Fade",
  "Barba",
];

const TIME_SLOTS: readonly string[] = [
  "10:00",
  "11:30",
  "14:00",
  "16:00",
  "17:30",
  "19:00",
];

const DEFAULT_DATE = "2027-01-04";

const MONTHS_ES: readonly string[] = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

const SERVICES: readonly ServiceItem[] = [
  {
    id: "corte-clasico",
    code: "C-01",
    category: "Cortes",
    name: "Corte Clásico de Tijera",
    shortDesc: "Construcción de volumen a peine y tijera japonesa.",
    fullDesc:
      "Estructura atemporal esculpida principalmente a mano alzada para respetar el remolino, la densidad y la caída natural del cabello durante semanas.",
    durationMin: 55,
    price: 70,
    visagismoNote:
      "Equilibra frentes amplias y suaviza ángulos laterales mediante peso controlado.",
    idealFor: "Cabello lacio u ondulado · acabado natural",
    steps: [
      "Lectura de crecimiento y proporción frontal",
      "Lavado tibio y seccionado estructural",
      "Pulido a tijera, nuca a navaja y peinado seco",
    ],
  },
  {
    id: "fade-contemporaneo",
    code: "C-02",
    category: "Cortes",
    name: "Fade Contemporáneo de Precisión",
    shortDesc: "Gradación baja, media o alta con transición imperceptible.",
    fullDesc:
      "Desvanecido limpio trabajado en tres planos de densidad. Contornos sobrios y superiores conectados para que el corte crezca con orden.",
    durationMin: 50,
    price: 65,
    visagismoNote:
      "La altura del desvanecido se calibra según la línea del hueso occipital y la sien.",
    idealFor: "Todo tipo de densidad · perfil definido",
    steps: [
      "Diagnóstico de eje lateral y zona temporal",
      "Degradado escalonado y conexión superior",
      "Limpieza de patillas, nuca y sellado ligero",
    ],
  },
  {
    id: "corte-visagismo",
    code: "C-03",
    category: "Cortes",
    name: "Corte & Visagismo Integral",
    shortDesc: "Rediseño de imagen con diagnóstico geométrico previo.",
    fullDesc:
      "Pensado para cambiar de estilo o corregir un corte anterior. Evaluamos óvalo facial, postura de cuello y rutina diaria de mantenimiento antes del primer tijeretazo.",
    durationMin: 65,
    price: 85,
    visagismoNote:
      "Mapeo completo en tres tercios faciales para definir altura de raya y largo superior.",
    idealFor: "Primera visita o transición de largo",
    steps: [
      "Consulta pausada de proporciones y rutina",
      "Ejecución combinada tijera / máquina / navaja",
      "Guía práctica de peinado para casa",
    ],
  },
  {
    id: "perfilado-contorno",
    code: "C-04",
    category: "Cortes",
    name: "Perfilado de Contorno & Cuello",
    shortDesc: "Mantenimiento preciso entre citas completas.",
    fullDesc:
      "Refresco sobrio de patillas, contorno auricular y línea de nuca a navaja libre con emulsión calmante, conservando intacto el cuerpo del corte.",
    durationMin: 25,
    price: 35,
    visagismoNote:
      "Mantiene la geometría original del corte sin recortar altura ni textura.",
    idealFor: "Entre las semanas 2 y 3 posteriores al corte",
    steps: [
      "Delimitación de contornos naturales",
      "Repaso a navaja con hoja sellada nueva",
      "Compresa fría y bálsamo sin brillo",
    ],
  },
  {
    id: "diseno-barba",
    code: "B-01",
    category: "Barba & Afeitado",
    name: "Diseño de Barba con Toalla Caliente",
    shortDesc: "Geometría de mejilla y mandíbula más ritual térmico.",
    fullDesc:
      "Definimos la línea de caída para proyectar mentón y afinar mejillas. Incluye doble toalla caliente con eucalipto, delineado a navaja libre y aceite seco botánico.",
    durationMin: 45,
    price: 55,
    visagismoNote:
      "Ajusta simetría entre ambos lados y define la altura exacta sobre la nuez.",
    idealFor: "Barba corta, media o estructurada",
    steps: [
      "Balance de volumen y simetría mandibular",
      "Vapor tibio y toalla caliente aromática",
      "Perfilado a navaja y cierre calmante",
    ],
  },
  {
    id: "afeitado-clasico",
    code: "B-02",
    category: "Barba & Afeitado",
    name: "Afeitado Clásico a Navaja Libre",
    shortDesc: "Rasurado tradicional al ras en dos pasadas.",
    fullDesc:
      "Preparación minuciosa de la piel con aceite preafeitado, espuma batida en brocha, toallas calientes alternadas y dos pasadas controladas a favor y en contra según tolerancia.",
    durationMin: 50,
    price: 65,
    visagismoNote:
      "Evalúa la dirección de remolinos en cuello para evitar irritación o vello encarnado.",
    idealFor: "Acabado pulcro o evento formal",
    steps: [
      "Exfoliación suave y toalla caliente inicial",
      "Doble enjabonado tibio y afeitado de precisión",
      "Toalla fría, piedra de alumbre y loción sin alcohol",
    ],
  },
  {
    id: "mantenimiento-barba",
    code: "B-03",
    category: "Barba & Afeitado",
    name: "Mantenimiento de Barba & Vapor",
    shortDesc: "Rebaje uniforme, hidratación y contornos limpios.",
    fullDesc:
      "Ideal para barbas cuidadas que solo requieren emparejar densidad, despejar la línea del labio y devolver suavidad a la fibra con vapor ligero.",
    durationMin: 35,
    price: 45,
    visagismoNote:
      "Conserva el largo frontal reduciendo peso lateral bajo los pómulos.",
    idealFor: "Rutina quincenal de barba",
    steps: [
      "Descarga controlada por planos",
      "Bruma tibia y peinado de alineación",
      "Contorno rápido y sérum nutritivo",
    ],
  },
  {
    id: "ritual-completo",
    code: "R-01",
    category: "Rituales",
    name: "Ritual Cirujanos Completo",
    shortDesc: "Corte a medida, visagismo y diseño de barba con vapor.",
    fullDesc:
      "Nuestra sesión insignia. Combina arquitectura capilar y diseño de barba bajo una misma lógica proporcional, sin prisas y con doble transición térmica.",
    durationMin: 75,
    price: 120,
    visagismoNote:
      "Conecta patilla, gradación lateral y línea mandibular como una sola pieza.",
    idealFor: "Experiencia integral · alta precisión",
    steps: [
      "Diagnóstico de proporciones cabello–barba",
      "Corte de precisión y lavado relajante",
      "Diseño de barba, toalla caliente y toalla fría",
    ],
  },
  {
    id: "recuperacion-capilar",
    code: "R-02",
    category: "Rituales",
    name: "Protocolo de Recuperación Capilar",
    shortDesc: "Corte estructurado, exfoliación dérmica y tónico frío.",
    fullDesc:
      "Pensado para cuero cabelludo fatigado o con exceso de residuo de styling. Une corte sobrio con limpieza profunda, masaje craneal seco y sellado tonificante.",
    durationMin: 60,
    price: 95,
    visagismoNote:
      "Prioriza texturas ligeras que liberan tensión y dan volumen real sin pesadez.",
    idealFor: "Fatiga urbana · cuero cabelludo sensible",
    steps: [
      "Corte arquitectónico a tijera o fade",
      "Limpieza dérmica con vapor y masaje focal",
      "Tónico botánico frío y peinado mate",
    ],
  },
  {
    id: "sesion-privada",
    code: "R-03",
    category: "Rituales",
    name: "Sesión Reserva Privada",
    shortDesc: "Bloque extendido con corte, barba y cuidado facial mate.",
    fullDesc:
      "Noventa minutos a puerta cerrada para preparar una ocasión clave o desconectar del ritmo de Lima. Incluye visagismo completo, barba a navaja y descongestión facial.",
    durationMin: 90,
    price: 145,
    visagismoNote:
      "Diseño total de perfil lateral, línea frontal y textura de acabado fotográfico.",
    idealFor: "Bodas, directorios o sesiones editoriales",
    steps: [
      "Diagnóstico integral y bebida de cortesía",
      "Corte de precisión más ritual completo de barba",
      "Compresa fría, máscara descongestiva y acabado",
    ],
  },
];

const BARBERS: readonly BarberProfile[] = [
  {
    id: "mateo",
    name: "Mateo Salazar",
    firstName: "Mateo",
    initials: "MS",
    role: "Director de Estudio",
    chair: "Sillón 01",
    experience: "14 años de oficio",
    specialty: "Tijera japonesa & visagismo",
    quote:
      "Un buen corte no llama la atención el primer día: se ordena solo a la tercera semana.",
    nextSlots: ["11:30", "16:00"],
    plateTone: "oxblood",
  },
  {
    id: "diego",
    name: "Diego Quispe",
    firstName: "Diego",
    initials: "DQ",
    role: "Barbero Senior",
    chair: "Sillón 02",
    experience: "9 años de oficio",
    specialty: "Fade arquitectónico & gradación",
    quote:
      "La transición se lee de perfil. Cada milímetro cerca de la sien debe obedecer al hueso.",
    nextSlots: ["14:00", "17:30"],
    plateTone: "obsidian",
  },
  {
    id: "renato",
    name: "Renato Huamán",
    firstName: "Renato",
    initials: "RH",
    role: "Especialista en Navaja",
    chair: "Sillón 03",
    experience: "11 años de oficio",
    specialty: "Barba, vapor & afeitado clásico",
    quote:
      "Toalla caliente, brocha firme y dos pasadas pacientes. La piel recuerda cómo se le trata.",
    nextSlots: ["10:00", "19:00"],
    plateTone: "oxblood",
  },
];

const CRAFT_PILLARS: readonly CraftPillar[] = [
  {
    index: "01",
    title: "Visagismo craneal",
    subtitle: "Lectura geométrica previa",
    description:
      "Antes de mojar el cabello medimos tercios faciales, eje occipital y dirección de remolinos para fijar una silueta coherente con tu rutina real en Lima.",
    specLabel: "Diagnóstico",
    specValue: "10 min incluidos",
    icon: "caliper",
  },
  {
    index: "02",
    title: "Toalla caliente & eucalipto",
    subtitle: "Doble transición térmica",
    description:
      "Compresas gruesas de algodón tratadas al vapor con esencia natural de eucalipto preparan la fibra, abren el poro y rematan con cierre frío calmante.",
    specLabel: "Protocolo",
    specValue: "62 °C · Cierre frío",
    icon: "towel",
  },
  {
    index: "03",
    title: "Acero japonés sellado",
    subtitle: "Instrumento de corte limpio",
    description:
      "Tijeras de cobalto balanceadas a mano y hojas de afeitar selladas de un único uso abiertas frente a cada cliente, junto a desinfección clínica entre turnos.",
    specLabel: "Higiene",
    specValue: "Hoja nueva / 1 uso",
    icon: "blade",
  },
];

const LOOKBOOK_ITEMS: readonly LookbookItem[] = [
  {
    id: "look-01",
    plate: "LÁMINA 01",
    category: "Clásico",
    title: "Side Part de Peso Bajo",
    subtitle: "Separación lateral limpia con caída pesada sobre la sien.",
    diagram: "side-part",
    linkedServiceId: "corte-clasico",
    notes: [
      { label: "Gradación", value: "Tijera 3–18 mm" },
      { label: "Eje", value: "Raya 70 / 30" },
      { label: "Ciclo", value: "Cada 4 sem." },
    ],
    summary:
      "Ideal para rostros ovalados y rectangulares. Mantiene autoridad sin rigidez.",
  },
  {
    id: "look-02",
    plate: "LÁMINA 02",
    category: "Fade",
    title: "Taper Fade Arquitectónico",
    subtitle:
      "Contracción sobria en patillas y nuca conservando silueta llena.",
    diagram: "taper-fade",
    linkedServiceId: "fade-contemporaneo",
    notes: [
      { label: "Plano", value: "0.5–4.5 mm local" },
      { label: "Tensión", value: "Patilla media" },
      { label: "Ciclo", value: "Cada 2–3 sem." },
    ],
    summary:
      "Resuelve crecimiento denso alrededor del oído sin exponer en exceso el lateral.",
  },
  {
    id: "look-03",
    plate: "LÁMINA 03",
    category: "Clásico",
    title: "Pompadour de Eje Medio",
    subtitle:
      "Elevación frontal mesurada con contorno nucal desvanecido a mano.",
    diagram: "pompadour",
    linkedServiceId: "corte-visagismo",
    notes: [
      { label: "Frente", value: "5.5–7.0 cm" },
      { label: "Acabado", value: "Satinado seco" },
      { label: "Ciclo", value: "Cada 3–4 sem." },
    ],
    summary:
      "Alarga verticalmente rostros redondos con volumen limpio y cero efecto acartonado.",
  },
  {
    id: "look-04",
    plate: "LÁMINA 04",
    category: "Fade",
    title: "Skin Fade de Transición Corta",
    subtitle:
      "Gradación precisa desde piel hasta estructura media sin marcas.",
    diagram: "skin-fade",
    linkedServiceId: "fade-contemporaneo",
    notes: [
      { label: "Base", value: "Navaja / 0.0 mm" },
      { label: "Eje", value: "Arco occipital" },
      { label: "Ciclo", value: "Cada 2 sem." },
    ],
    summary:
      "Lectura geométrica nítida. Diseñado para clima húmedo y bajo tiempo de peinado.",
  },
  {
    id: "look-05",
    plate: "LÁMINA 05",
    category: "Barba",
    title: "Barba Cuadrada de Mejilla Alta",
    subtitle: "Línea recta ascendente que proyecta el ángulo mandibular.",
    diagram: "square-beard",
    linkedServiceId: "diseno-barba",
    notes: [
      { label: "Mejilla", value: "Trazado natural+" },
      { label: "Mentón", value: "Densidad media" },
      { label: "Navaja", value: "Doble paso" },
    ],
    summary:
      "Aporta estructura firme a mandíbulas suaves respetando la densidad real del vello.",
  },
  {
    id: "look-06",
    plate: "LÁMINA 06",
    category: "Barba",
    title: "Perfilado Natural de Mandíbula",
    subtitle:
      "Caída limpia en dos planos con desconexión controlada bajo la oreja.",
    diagram: "natural-jaw",
    linkedServiceId: "ritual-completo",
    notes: [
      { label: "Cuello", value: "2 dedos sobre eje" },
      { label: "Textura", value: "Aceite seco mate" },
      { label: "Ciclo", value: "Cada 2 sem." },
    ],
    summary:
      "Orden quirúrgico sin parecer artificial. Se integra a cortes clásicos o taper.",
  },
];

const MEMBERSHIP_TIERS: readonly MembershipTier[] = [
  {
    id: "sillon-mensual",
    name: "Sillón Mensual",
    cadence: "Pase mensual · Sin permanencia",
    price: "120",
    equivalent: "S/ 120 / mes",
    summary:
      "Para mantener la silueta pulcra durante todo el mes con corte de tijera o fade y refresco de contornos.",
    benefits: [
      "1 corte completo (Clásico o Fade)",
      "1 perfilado de contorno y cuello quincenal",
      "Lavado tibio y bebida de cortesía",
      "Reprogramación libre hasta 4 h antes",
    ],
    linkedServiceId: "corte-clasico",
    ctaLabel: "Agendar con este pase",
  },
  {
    id: "duo-corte-barba",
    badge: "Más elegido",
    name: "Dúo Corte & Barba",
    cadence: "Pase mensual · Sillón asignado",
    price: "210",
    equivalent: "S/ 210 / mes · ahorra S/ 45",
    summary:
      "Nuestro ritmo completo para quienes cuidan cabello y barba bajo un mismo criterio de proporción.",
    benefits: [
      "1 Ritual Cirujanos Completo al mes",
      "1 mantenimiento de barba, vapor y nuca",
      "Sillón y barbero fijo con prioridad semanal",
      "10% de descuento en bálsamos y aceites secos",
    ],
    linkedServiceId: "ritual-completo",
    ctaLabel: "Reservar Dúo",
    featured: true,
  },
  {
    id: "socio-anual",
    name: "Socio Anual",
    cadence: "Membresía 12 meses · Cupos limitados",
    price: "2,160",
    equivalent: "Equivale a S/ 180 / mes",
    summary:
      "Atención preferente durante todo el año con ficha de visagismo archivada y una sesión privada.",
    benefits: [
      "12 Rituales Cirujanos Completos al año",
      "12 mantenimientos de barba y contorno",
      "1 Sesión Reserva Privada (90 min) incluida",
      "Acceso a turnos tempranos y sábado prioritario",
    ],
    linkedServiceId: "sesion-privada",
    ctaLabel: "Solicitar membresía",
  },
];

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "cancelacion",
    question: "¿Cuál es la política de cancelación o reprogramación?",
    answer:
      "Puedes cambiar o cancelar tu cita sin costo hasta 4 horas antes de la hora reservada. Como trabajamos únicamente con tres sillones y sin turnos encimados, avisar con tiempo permite liberar ese espacio a otro socio.",
  },
  {
    id: "tolerancia",
    question: "¿Qué tolerancia de espera manejan al llegar?",
    answer:
      "Ofrecemos una tolerancia máxima de 10 minutos sobre tu hora confirmada. Pasado ese margen ajustaremos el servicio al tiempo restante disponible o reprogramaremos tu turno para no retrasar al siguiente cliente.",
  },
  {
    id: "primera-visita",
    question: "¿Cómo funciona la primera visita con visagismo?",
    answer:
      "Dedicamos los primeros 10 minutos a conversar frente al espejo sobre tu rutina de peinado, crecimiento natural, remolinos y forma craneal. No empezamos a cortar hasta que la proporción y el mantenimiento queden claros.",
  },
  {
    id: "estacionamiento",
    question: "¿Dónde puedo estacionar cerca del Parque Castilla?",
    answer:
      "Estamos en Av. Gral. Trinidad Morán 498, a dos cuadras del Parque Castilla en Lince. Hay bahías de estacionamiento público en la misma avenida y cocheras vigiladas en Jr. Manuel Segura y Av. César Vallejo.",
  },
  {
    id: "pagos",
    question: "¿El pago se realiza en línea o en recepción?",
    answer:
      "No cobramos adelantos al reservar. Al terminar tu sesión puedes pagar en recepción con Yape, Plin, tarjeta de débito o crédito y efectivo, con boleta electrónica.",
  },
];

function formatIsoDateEs(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = parts[2];
  const monthLabel = MONTHS_ES[monthIdx] ?? parts[1];
  return `${day} ${monthLabel} ${year}`;
}

function buildReservationCode(
  serviceCode: string,
  barberInitials: string,
  dateIso: string,
  time: string,
  clientName: string,
  clientPhone: string,
): string {
  const cleanCode = serviceCode.replace(/-/g, "");
  const datePart = dateIso.replace(/-/g, "").slice(4);
  const timePart = time.replace(":", "");
  const seed = `${serviceCode}|${barberInitials}|${dateIso}|${time}|${clientName.trim().toUpperCase()}|${clientPhone.replace(/\D/g, "")}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = ((hash >>> 0) % 46656)
    .toString(36)
    .toUpperCase()
    .padStart(3, "0");
  return `CIR-${cleanCode}-${barberInitials}-${datePart}-${timePart}-${suffix}`;
}

function buildBarcodeBars(
  code: string,
): readonly { x: number; w: number; h: number }[] {
  const bars: { x: number; w: number; h: number }[] = [];
  let cursor = 0;
  for (let i = 0; i < 44; i += 1) {
    const ch = code.charCodeAt(i % code.length);
    const width = (ch + i * 7) % 3 === 0 ? 3 : (ch + i) % 2 === 0 ? 2 : 1;
    const gap = (ch + i * 3) % 2 === 0 ? 2 : 3;
    const height = i % 9 === 0 ? 30 : 24;
    bars.push({ x: cursor, w: width, h: height });
    cursor += width + gap;
    if (cursor > 196) break;
  }
  return bars;
}

function ClubMonogram({ dark = false }: { dark?: boolean }) {
  const strokeMain = dark ? "#F3EFE7" : "#161513";
  const accent = dark ? "#D6CFC2" : "#5C1D24";
  return (
    <svg
      viewBox="0 0 36 36"
      className="h-9 w-9 shrink-0"
      aria-hidden="true"
      shapeRendering="geometricPrecision"
    >
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        fill="none"
        stroke={strokeMain}
        strokeWidth="1.2"
      />
      <rect
        x="5"
        y="5"
        width="26"
        height="26"
        fill="none"
        stroke={accent}
        strokeWidth="0.7"
      />
      {/* Caliper legs */}
      <path
        d="M18 8 L10.5 27 M18 8 L25.5 27"
        fill="none"
        stroke={strokeMain}
        strokeWidth="1.35"
        strokeLinecap="square"
      />
      {/* Straight razor bar crossing caliper */}
      <line
        x1="9"
        y1="21.5"
        x2="27"
        y2="14.5"
        stroke={accent}
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <circle cx="18" cy="18" r="1.9" fill={accent} />
      <line
        x1="12.5"
        y1="25"
        x2="23.5"
        y2="25"
        stroke={strokeMain}
        strokeWidth="0.85"
      />
    </svg>
  );
}

function CraftIcon({ variant }: { variant: CraftPillar["icon"] }) {
  if (variant === "caliper") {
    return (
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7 text-[#5C1D24]"
        aria-hidden="true"
        fill="none"
      >
        <path d="M16 4 L7 28 M16 4 L25 28" stroke="#161513" strokeWidth="1.3" />
        <path
          d="M10.5 20 A8 8 0 0 1 21.5 20"
          stroke="#5C1D24"
          strokeWidth="1.2"
        />
        <circle cx="16" cy="5.5" r="1.6" fill="#5C1D24" />
        <line x1="6" y1="28" x2="26" y2="28" stroke="#8A8D8F" strokeWidth="0.8" />
      </svg>
    );
  }
  if (variant === "towel") {
    return (
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7"
        aria-hidden="true"
        fill="none"
      >
        <rect
          x="5"
          y="15"
          width="22"
          height="11"
          stroke="#161513"
          strokeWidth="1.3"
        />
        <line x1="5" y1="19" x2="27" y2="19" stroke="#5C1D24" strokeWidth="1" />
        <line x1="5" y1="22.5" x2="27" y2="22.5" stroke="#D6CFC2" strokeWidth="0.9" />
        <path
          d="M11 11 C11 9.2 12.2 8.2 12.2 6.5 M16 12 C16 9.6 17.3 8.4 17.3 5.8 M21 11 C21 9.2 22.2 8.2 22.2 6.5"
          stroke="#5C1D24"
          strokeWidth="1.15"
          strokeLinecap="square"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 32 32"
      className="h-7 w-7"
      aria-hidden="true"
      fill="none"
    >
      <path d="M5 23 L19 9 L27 9 L11 25 Z" stroke="#161513" strokeWidth="1.25" />
      <line x1="8.5" y1="21" x2="22" y2="7.5" stroke="#5C1D24" strokeWidth="1.2" />
      <circle cx="8" cy="23.5" r="1.5" fill="#5C1D24" />
      <line x1="4" y1="27" x2="28" y2="27" stroke="#8A8D8F" strokeWidth="0.8" />
    </svg>
  );
}

const DIAGRAM_META: Record<
  LookbookItem["diagram"],
  { index: string; axis: string; primaryMetric: string; metricLabel: string }
> = {
  "side-part": {
    index: "SPEC · 01",
    axis: "EJE 70 / 30",
    primaryMetric: "18 mm",
    metricLabel: "Coronilla a lateral",
  },
  "taper-fade": {
    index: "SPEC · 02",
    axis: "SIEN / NUCA",
    primaryMetric: "0.5 mm",
    metricLabel: "Degradado local",
  },
  pompadour: {
    index: "SPEC · 03",
    axis: "ÁNGULO 22°",
    primaryMetric: "6.5 cm",
    metricLabel: "Elevación frontal",
  },
  "skin-fade": {
    index: "SPEC · 04",
    axis: "Z-1 / Z-2 / Z-3",
    primaryMetric: "0.0 mm",
    metricLabel: "Fundido a piel",
  },
  "square-beard": {
    index: "SPEC · 05",
    axis: "LÍNEA 90°",
    primaryMetric: "12 mm",
    metricLabel: "Arquitectura mandibular",
  },
  "natural-jaw": {
    index: "SPEC · 06",
    axis: "PL.1 / PL.2",
    primaryMetric: "+2 D",
    metricLabel: "Contorno natural",
  },
};

function ProportionDiagram({ variant }: { variant: LookbookItem["diagram"] }) {
  const meta = DIAGRAM_META[variant];

  return (
    <svg
      viewBox="0 0 280 160"
      className="block h-full w-full bg-[#FAF8F4]"
      aria-hidden="true"
      shapeRendering="geometricPrecision"
    >
      {/* Registration corner marks */}
      <path
        d="M8 14 V8 H14 M266 8 H272 V14 M8 146 V152 H14 M266 152 H272 V146"
        fill="none"
        stroke="#5C1D24"
        strokeWidth="0.9"
      />

      {/* Top metadata header */}
      <text
        x="16"
        y="24"
        fill="#161513" fillOpacity="0.62"
        fontSize="7.5"
        letterSpacing="1.6"
        style={FONT_MONO}
      >
        {meta.index}
      </text>
      <text
        x="16"
        y="36"
        fill="#161513"
        fontSize="8.5"
        letterSpacing="1.2"
        style={FONT_MONO}
      >
        {meta.axis}
      </text>
      <text
        x="264"
        y="27"
        textAnchor="end"
        fill="#5C1D24"
        fontSize="15"
        fontWeight="600"
        letterSpacing="-0.4"
        style={FONT_DISPLAY}
      >
        {meta.primaryMetric}
      </text>
      <text
        x="264"
        y="37"
        textAnchor="end"
        fill="#161513" fillOpacity="0.62"
        fontSize="6.8"
        letterSpacing="0.8"
        style={FONT_MONO}
      >
        {meta.metricLabel}
      </text>

      <line x1="16" y1="44" x2="264" y2="44" stroke="#D6CFC2" strokeWidth="1" />

      {/* Technical proportion geometry per variant */}
      {variant === "side-part" && (
        <g>
          <ellipse
            cx="140"
            cy="92"
            rx="56"
            ry="32"
            fill="none"
            stroke="#8A8D8F"
            strokeWidth="0.9"
          />
          <line
            x1="74"
            y1="92"
            x2="206"
            y2="92"
            stroke="#8A8D8F"
            strokeWidth="0.75"
            strokeDasharray="2 3"
          />
          <line
            x1="120"
            y1="56"
            x2="120"
            y2="128"
            stroke="#5C1D24"
            strokeWidth="1.5"
          />
          <line
            x1="120"
            y1="68"
            x2="184"
            y2="68"
            stroke="#161513"
            strokeWidth="0.85"
          />
          <line
            x1="120"
            y1="64"
            x2="120"
            y2="72"
            stroke="#5C1D24"
            strokeWidth="0.85"
          />
          <line
            x1="184"
            y1="64"
            x2="184"
            y2="72"
            stroke="#161513"
            strokeWidth="0.85"
          />
          <circle cx="120" cy="92" r="2.4" fill="#5C1D24" />
          <text x="16" y="74" fill="#161513" fillOpacity="0.62" fontSize="6.8" style={FONT_MONO}>
            NUCA 3 MM
          </text>
          <text x="16" y="94" fill="#161513" fillOpacity="0.62" fontSize="6.8" style={FONT_MONO}>
            LATERAL 9 MM
          </text>
          <text x="192" y="71" fill="#161513" fontSize="6.8" style={FONT_MONO}>
            SUP. 18 MM
          </text>
          <text x="108" y="135" fill="#5C1D24" fontSize="6.5" style={FONT_MONO}>
            70 / 30
          </text>
        </g>
      )}

      {variant === "taper-fade" && (
        <g>
          <path
            d="M84 126 C84 102 88 78 106 65 C126 52 162 56 178 72 C192 86 192 108 184 126"
            fill="none"
            stroke="#161513"
            strokeWidth="1.4"
          />
          <line
            x1="68"
            y1="112"
            x2="212"
            y2="112"
            stroke="#5C1D24"
            strokeWidth="0.9"
            strokeDasharray="3 2"
          />
          <line
            x1="68"
            y1="90"
            x2="212"
            y2="90"
            stroke="#8A8D8F"
            strokeWidth="0.75"
            strokeDasharray="2 3"
          />
          <line
            x1="68"
            y1="68"
            x2="212"
            y2="68"
            stroke="#8A8D8F"
            strokeWidth="0.75"
            strokeDasharray="2 3"
          />
          <circle cx="88" cy="112" r="2.3" fill="#5C1D24" />
          <circle cx="187" cy="112" r="2.3" fill="#5C1D24" />
          <text x="16" y="71" fill="#161513" fillOpacity="0.62" fontSize="6.8" style={FONT_MONO}>
            VOL. 14 MM
          </text>
          <text x="16" y="93" fill="#161513" fillOpacity="0.62" fontSize="6.8" style={FONT_MONO}>
            TRANS. 3 MM
          </text>
          <text x="16" y="115" fill="#5C1D24" fontSize="6.8" style={FONT_MONO}>
            SIEN 0.5 MM
          </text>
          <text x="218" y="115" fill="#161513" fontSize="6.8" style={FONT_MONO}>
            NUCA
          </text>
        </g>
      )}

      {variant === "pompadour" && (
        <g>
          <line
            x1="64"
            y1="116"
            x2="218"
            y2="116"
            stroke="#8A8D8F"
            strokeWidth="0.9"
          />
          <line
            x1="82"
            y1="116"
            x2="206"
            y2="66"
            stroke="#161513"
            strokeWidth="1.45"
          />
          <path
            d="M126 116 A44 44 0 0 0 122 100"
            fill="none"
            stroke="#5C1D24"
            strokeWidth="1.1"
          />
          <line
            x1="206"
            y1="66"
            x2="206"
            y2="116"
            stroke="#5C1D24"
            strokeWidth="0.85"
            strokeDasharray="2 3"
          />
          <path
            d="M203 66 H209 M203 116 H209"
            fill="none"
            stroke="#161513"
            strokeWidth="0.9"
          />
          <circle cx="206" cy="66" r="2.4" fill="#5C1D24" />
          <text x="132" y="109" fill="#5C1D24" fontSize="7.2" style={FONT_MONO}>
            22°
          </text>
          <text x="214" y="93" fill="#161513" fontSize="6.8" style={FONT_MONO}>
            65 MM
          </text>
          <text x="16" y="74" fill="#161513" fillOpacity="0.62" fontSize="6.8" style={FONT_MONO}>
            ANCLAJE 22 MM
          </text>
          <text x="16" y="118" fill="#161513" fillOpacity="0.62" fontSize="6.8" style={FONT_MONO}>
            PERÍM. 4 MM
          </text>
        </g>
      )}

      {variant === "skin-fade" && (
        <g>
          <line
            x1="48"
            y1="120"
            x2="232"
            y2="120"
            stroke="#161513"
            strokeWidth="1"
          />
          {[0, 1, 2, 3, 4].map((idx) => (
            <line
              key={`z1-${idx}`}
              x1={60 + idx * 11}
              y1="120"
              x2={60 + idx * 11}
              y2="112"
              stroke="#8A8D8F"
              strokeWidth="0.85"
            />
          ))}
          {[0, 1, 2, 3, 4].map((idx) => (
            <line
              key={`z2-${idx}`}
              x1={118 + idx * 11}
              y1="120"
              x2={118 + idx * 11}
              y2={101 - idx * 3}
              stroke="#5C1D24"
              strokeWidth="1.15"
            />
          ))}
          {[0, 1, 2, 3, 4].map((idx) => (
            <line
              key={`z3-${idx}`}
              x1={176 + idx * 11}
              y1="120"
              x2={176 + idx * 11}
              y2={84 - idx * 3}
              stroke="#161513"
              strokeWidth="1.4"
            />
          ))}
          <line
            x1="111"
            y1="54"
            x2="111"
            y2="124"
            stroke="#D6CFC2"
            strokeWidth="0.8"
            strokeDasharray="2 3"
          />
          <line
            x1="169"
            y1="54"
            x2="169"
            y2="124"
            stroke="#D6CFC2"
            strokeWidth="0.8"
            strokeDasharray="2 3"
          />
          <text x="58" y="61" fill="#161513" fillOpacity="0.62" fontSize="6.8" style={FONT_MONO}>
            Z-1 · 0.0 MM
          </text>
          <text x="116" y="61" fill="#5C1D24" fontSize="6.8" style={FONT_MONO}>
            Z-2 · 1.5 MM
          </text>
          <text x="174" y="61" fill="#161513" fontSize="6.8" style={FONT_MONO}>
            Z-3 · 6.0 MM
          </text>
        </g>
      )}

      {variant === "square-beard" && (
        <g>
          <path
            d="M84 62 L84 114 L196 114 L196 74"
            fill="none"
            stroke="#161513"
            strokeWidth="1.4"
          />
          <path
            d="M84 102 H96 V114"
            fill="none"
            stroke="#5C1D24"
            strokeWidth="1"
          />
          <path
            d="M184 114 V102 H196"
            fill="none"
            stroke="#5C1D24"
            strokeWidth="1"
          />
          <line
            x1="140"
            y1="56"
            x2="140"
            y2="126"
            stroke="#D6CFC2"
            strokeWidth="0.85"
            strokeDasharray="2 3"
          />
          <line
            x1="84"
            y1="78"
            x2="196"
            y2="88"
            stroke="#5C1D24"
            strokeWidth="1"
          />
          <circle cx="84" cy="114" r="2.3" fill="#5C1D24" />
          <circle cx="196" cy="114" r="2.3" fill="#5C1D24" />
          <text x="16" y="79" fill="#161513" fillOpacity="0.62" fontSize="6.8" style={FONT_MONO}>
            MEJ. 3 MM
          </text>
          <text x="16" y="114" fill="#5C1D24" fontSize="6.8" style={FONT_MONO}>
            ÁNG. 90°
          </text>
          <text x="204" y="88" fill="#161513" fillOpacity="0.62" fontSize="6.8" style={FONT_MONO}>
            ÁNG. 9 MM
          </text>
          <text x="122" y="132" fill="#161513" fontSize="6.8" style={FONT_MONO}>
            MENTÓN 12 MM
          </text>
        </g>
      )}

      {variant === "natural-jaw" && (
        <g>
          <path
            d="M78 64 C84 96 108 118 148 118 C178 118 194 106 202 82"
            fill="none"
            stroke="#161513"
            strokeWidth="1.45"
          />
          <path
            d="M90 64 C96 90 116 108 148 108 C172 108 184 98 191 80"
            fill="none"
            stroke="#5C1D24"
            strokeWidth="0.95"
            strokeDasharray="3 2"
          />
          <line
            x1="148"
            y1="108"
            x2="148"
            y2="132"
            stroke="#5C1D24"
            strokeWidth="0.9"
          />
          <circle cx="148" cy="118" r="2.3" fill="#5C1D24" />
          <text x="16" y="75" fill="#161513" fillOpacity="0.62" fontSize="6.8" style={FONT_MONO}>
            CUELLO 0.5
          </text>
          <text x="16" y="102" fill="#5C1D24" fontSize="6.8" style={FONT_MONO}>
            PL.1 · 4 MM
          </text>
          <text x="204" y="102" fill="#161513" fontSize="6.8" style={FONT_MONO}>
            PL.2 · 8 MM
          </text>
          <text x="155" y="131" fill="#5C1D24" fontSize="6.8" style={FONT_MONO}>
            +2 DEDOS
          </text>
        </g>
      )}

      {/* Calibrated bottom ruler scale */}
      <line
        x1="16"
        y1="140"
        x2="264"
        y2="140"
        stroke="#D6CFC2"
        strokeWidth="0.75"
      />
      {Array.from({ length: 25 }).map((_, idx) => {
        const x = 16 + idx * (248 / 24);
        const major = idx % 6 === 0;
        return (
          <line
            key={idx}
            x1={x}
            y1={major ? 140 : 142}
            x2={x}
            y2={major ? 148 : 146}
            stroke={major ? "#5C1D24" : "#8A8D8F"}
            strokeWidth={major ? "0.95" : "0.6"}
          />
        );
      })}
    </svg>
  );
}

function HorizontalCalibrationRuler({
  motionX,
  datumLabel,
  className = "",
}: {
  motionX: MotionValue<number>;
  datumLabel: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden border-y border-[#D6CFC2] bg-[#FAF8F4]/90 py-2 ${className}`}
    >
      {/* Fixed center surgical datum needle */}
      <span className="pointer-events-none absolute bottom-0 left-1/2 top-0 z-10 w-px -translate-x-1/2 bg-[#5C1D24]" />
      <span
        className="pointer-events-none absolute left-1/2 top-1 z-10 -translate-x-1/2 bg-[#FAF8F4] px-1.5 text-[7.5px] tracking-[0.18em] text-[#5C1D24] uppercase"
        style={FONT_MONO}
      >
        {datumLabel}
      </span>

      {/* Scrolling hairline calibration track */}
      <div className="flex justify-center overflow-hidden pt-2.5">
        <motion.div
          style={{ x: motionX }}
          className="flex shrink-0 items-end will-change-transform"
        >
          {Array.from({ length: 97 }).map((_, idx) => {
            const isLabeled = idx % 4 === 0;
            const isMid = !isLabeled && idx % 2 === 0;
            const label = isLabeled
              ? RULER_LABELS[(idx / 4) % RULER_LABELS.length]
              : null;

            return (
              <div
                key={`h-tick-${idx}`}
                className="flex w-5 shrink-0 flex-col items-center justify-end"
              >
                {label && (
                  <span
                    className={`mb-1 whitespace-nowrap text-[7.5px] tabular-nums tracking-[0.06em] ${
                      label === "90°" || label === "0.5mm"
                        ? "text-[#5C1D24]"
                        : "text-[#8A8D8F]"
                    }`}
                    style={FONT_MONO}
                  >
                    {label}
                  </span>
                )}
                <span
                  className={
                    isLabeled
                      ? "block h-3.5 w-px bg-[#5C1D24]"
                      : isMid
                        ? "block h-2.5 w-px bg-[#8A8D8F]"
                        : "block h-1.5 w-px bg-[#D6CFC2]"
                  }
                />
              </div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}

function VerticalCalibrationRuler({
  motionY,
  className = "",
}: {
  motionY: MotionValue<number>;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-8 right-1.5 z-10 hidden w-8 flex-col items-end justify-center overflow-hidden xl:flex 2xl:right-4 ${className}`}
    >
      {/* Fixed horizontal datum hairline */}
      <span className="pointer-events-none absolute left-0 right-0 top-1/2 z-10 h-px -translate-y-1/2 bg-[#5C1D24]" />

      {/* Vertical hairline rail */}
      <span className="pointer-events-none absolute bottom-0 right-0 top-0 w-px bg-[#D6CFC2]" />

      <motion.div
        style={{ y: motionY }}
        className="flex shrink-0 flex-col items-end will-change-transform"
      >
        {Array.from({ length: 49 }).map((_, idx) => {
          const isLabeled = idx % 4 === 0;
          const isMid = !isLabeled && idx % 2 === 0;
          const label = isLabeled
            ? RULER_LABELS[(idx / 4) % RULER_LABELS.length]
            : null;

          return (
            <div
              key={`v-tick-${idx}`}
              className="flex h-4 w-full items-center justify-end gap-1"
            >
              {label && (
                <span
                  className={`whitespace-nowrap text-[7px] leading-none tabular-nums tracking-[0.04em] ${
                    label === "90°" || label === "0.5mm"
                      ? "text-[#5C1D24]"
                      : "text-[#8A8D8F]"
                  }`}
                  style={FONT_MONO}
                >
                  {label}
                </span>
              )}
              <span
                className={
                  isLabeled
                    ? "block h-px w-2.5 shrink-0 bg-[#5C1D24]"
                    : isMid
                      ? "block h-px w-2 shrink-0 bg-[#8A8D8F]"
                      : "block h-px w-1 shrink-0 bg-[#D6CFC2]"
                }
              />
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

interface BookingTicket {
  code: string;
  service: ServiceItem;
  barber: BarberProfile;
  dateIso: string;
  time: string;
  clientName: string;
  clientPhone: string;
}

export function CirujanosBarberSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] =
    useState<ServiceCategory>("Cortes");
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(
    "corte-clasico",
  );
  const [selectedServiceId, setSelectedServiceId] =
    useState<string>("corte-clasico");
  const [lookbookFilter, setLookbookFilter] = useState<LookbookFilter>("Todos");
  const [openFaqId, setOpenFaqId] = useState<string | null>("cancelacion");

  const [selectedBarberId, setSelectedBarberId] = useState<BarberId>("mateo");
  const [selectedDate, setSelectedDate] = useState<string>(DEFAULT_DATE);
  const [selectedTime, setSelectedTime] = useState<string>("16:00");
  const [clientName, setClientName] = useState<string>("");
  const [clientPhone, setClientPhone] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<BookingTicket | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const heroSectionRef = useRef<HTMLElement>(null);
  const lookbookSectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress: pageScrollProgress } = useScroll();
  const navProgressScaleX = useSpring(pageScrollProgress, {
    stiffness: 280,
    damping: 36,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end start"],
  });
  const heroRulerX = useTransform(heroScrollProgress, [0, 1], [0, -72]);
  const heroRulerY = useTransform(heroScrollProgress, [0, 1], [-20, 56]);
  const heroVideoY = useTransform(heroScrollProgress, [0, 1], [-10, 22]);

  const { scrollYProgress: lookbookScrollProgress } = useScroll({
    target: lookbookSectionRef,
    offset: ["start end", "end start"],
  });
  const platesRulerX = useTransform(lookbookScrollProgress, [0, 1], [-56, 56]);
  const platesRulerY = useTransform(lookbookScrollProgress, [0, 1], [-44, 44]);

  const servicesInCategory = useMemo(
    () => SERVICES.filter((service) => service.category === activeCategory),
    [activeCategory],
  );

  const selectedService = useMemo(
    () =>
      SERVICES.find((service) => service.id === selectedServiceId) ??
      SERVICES[0],
    [selectedServiceId],
  );

  const selectedBarber = useMemo(
    () =>
      BARBERS.find((barber) => barber.id === selectedBarberId) ?? BARBERS[0],
    [selectedBarberId],
  );

  const filteredLookbook = useMemo(() => {
    if (lookbookFilter === "Todos") return LOOKBOOK_ITEMS;
    return LOOKBOOK_ITEMS.filter((item) => item.category === lookbookFilter);
  }, [lookbookFilter]);

  const barcodeBars = useMemo(
    () => (ticket ? buildBarcodeBars(ticket.code) : []),
    [ticket],
  );

  function scrollToSection(id: string) {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleSelectService(serviceId: string, jumpToBooking = false) {
    const found = SERVICES.find((s) => s.id === serviceId);
    if (found) {
      setSelectedServiceId(found.id);
      setActiveCategory(found.category);
      setExpandedServiceId(found.id);
      if (ticket) {
        setTicket(null);
        setCopiedCode(false);
      }
    }
    if (jumpToBooking) {
      scrollToSection("reserva");
    }
  }

  function handleSelectBarber(
    barberId: BarberId,
    slot?: string,
    jumpToBooking = false,
  ) {
    setSelectedBarberId(barberId);
    if (slot) {
      setSelectedTime(slot);
    } else {
      const profile = BARBERS.find((b) => b.id === barberId);
      if (profile && profile.nextSlots[0]) {
        setSelectedTime(profile.nextSlots[0]);
      }
    }
    if (ticket) {
      setTicket(null);
      setCopiedCode(false);
    }
    setFormError(null);
    if (jumpToBooking) {
      scrollToSection("reserva");
    }
  }

  function handleBookingSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = clientName.trim();
    const cleanPhoneDigits = clientPhone.replace(/\D/g, "");

    if (trimmedName.length < 2) {
      setFormError("Ingresa tu nombre completo para registrar el turno.");
      return;
    }
    if (cleanPhoneDigits.length < 7) {
      setFormError(
        "Ingresa un teléfono o WhatsApp válido (mínimo 7 dígitos).",
      );
      return;
    }
    if (!selectedDate) {
      setFormError("Selecciona una fecha disponible para la sesión.");
      return;
    }

    setFormError(null);
    const code = buildReservationCode(
      selectedService.code,
      selectedBarber.initials,
      selectedDate,
      selectedTime,
      trimmedName,
      clientPhone,
    );
    setTicket({
      code,
      service: selectedService,
      barber: selectedBarber,
      dateIso: selectedDate,
      time: selectedTime,
      clientName: trimmedName,
      clientPhone: clientPhone.trim(),
    });
    setCopiedCode(false);
  }

  function handleResetBooking() {
    setTicket(null);
    setCopiedCode(false);
    setFormError(null);
  }

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
    } catch {
      setCopiedCode(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#F3EFE7] text-[#161513] selection:bg-[#5C1D24] selection:text-[#F3EFE7]"
      style={FONT_BODY}
    >
      {/* Top Heritage Utility Strip */}
      <div className="w-full border-b border-[#161513] bg-[#161513] text-[#F3EFE7]">
        <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-2 text-center sm:px-8 lg:justify-between lg:px-12">
          <p
            className="text-[10px] tracking-[0.2em] text-[#D6CFC2] uppercase sm:text-[10.5px]"
            style={FONT_MONO}
          >
            EST. LINCE · AV. TRINIDAD MORÁN 498 · SOLO CON CITA PREVIA
          </p>
          <p
            className="hidden text-[10px] tabular-nums tracking-[0.18em] text-[#8A8D8F] uppercase lg:block"
            style={FONT_MONO}
          >
            MAR – SÁB · 10:00 – 20:00 · +51 987 412 030
          </p>
        </div>
      </div>

      {/* Centered Flat Heritage Masthead */}
      <header className="sticky top-0 z-30 border-b border-[#D6CFC2] bg-[#F3EFE7]">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-5 sm:h-[72px] sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:px-12">
          {/* Left Quiet Nav (Desktop) */}
          <nav
            aria-label="Navegación izquierda"
            className="hidden items-center gap-7 lg:flex"
          >
            {[
              { id: "club", label: "Club" },
              { id: "servicios", label: "Servicios" },
              { id: "barberos", label: "Barberos" },
            ].map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.id);
                }}
                className="whitespace-nowrap text-[11px] tracking-[0.16em] text-[#161513]/75 uppercase transition-colors hover:text-[#5C1D24]"
                style={FONT_MONO}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Center Brand Monogram & Wordmark */}
          <a
            href="#estudio"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("estudio");
            }}
            className="inline-flex min-w-0 items-center gap-3 justify-self-start focus:outline-none focus-visible:underline lg:justify-self-center"
          >
            <ClubMonogram />
            <span className="flex flex-col leading-none">
              <span
                className="whitespace-nowrap text-[19px] font-bold tracking-[0.22em] text-[#161513] uppercase sm:text-[21px]"
                style={FONT_DISPLAY}
              >
                CIRUJANOS
              </span>
              <span
                className="mt-1 hidden text-[8.5px] tracking-[0.26em] text-[#5C1D24] uppercase sm:block"
                style={FONT_MONO}
              >
                Club de Barbería · Lima
              </span>
            </span>
          </a>

          {/* Right Quiet Nav + Solid Oxblood CTA */}
          <div className="flex items-center justify-end gap-5 lg:gap-7">
            <nav
              aria-label="Navegación derecha"
              className="hidden items-center gap-7 lg:flex"
            >
              {[
                { id: "lookbook", label: "Lookbook" },
                { id: "reserva", label: "Reserva" },
              ].map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.id);
                  }}
                  className="whitespace-nowrap text-[11px] tracking-[0.16em] text-[#161513]/75 uppercase transition-colors hover:text-[#5C1D24]"
                  style={FONT_MONO}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => scrollToSection("reserva")}
              className="hidden cursor-pointer items-center justify-center rounded-none border border-[#5C1D24] bg-[#5C1D24] px-5 py-2.5 text-[10.5px] tracking-[0.18em] text-[#F3EFE7] uppercase transition-colors hover:bg-[#161513] hover:border-[#161513] sm:inline-flex"
              style={FONT_MONO}
            >
              Reservar
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="cirujanos-mobile-menu"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-none border border-[#D6CFC2] bg-[#FAF8F4] text-[#161513] transition-colors hover:border-[#5C1D24] lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Flat Warm Bone Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            id="cirujanos-mobile-menu"
            className="border-t border-[#D6CFC2] bg-[#F3EFE7] px-5 py-6 lg:hidden"
          >
            <nav aria-label="Menú móvil" className="flex flex-col">
              {[
                { id: "estudio", index: "00", label: "Estudio" },
                { id: "club", index: "01", label: "Club & Técnica" },
                { id: "servicios", index: "02", label: "Servicios" },
                { id: "barberos", index: "03", label: "Barberos" },
                { id: "lookbook", index: "04", label: "Lookbook" },
                { id: "membresia", index: "05", label: "Membresía & FAQ" },
                { id: "reserva", index: "06", label: "Reserva" },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="flex cursor-pointer items-center justify-between border-b border-[#D6CFC2] py-3.5 text-left text-[#161513] transition-colors hover:text-[#5C1D24]"
                >
                  <span
                    className="text-xl font-semibold tracking-[-0.01em]"
                    style={FONT_DISPLAY}
                  >
                    {link.label}
                  </span>
                  <span
                    className="text-[11px] tabular-nums tracking-[0.16em] text-[#161513]/65"
                    style={FONT_MONO}
                  >
                    {link.index}
                  </span>
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => scrollToSection("reserva")}
              className="mt-6 w-full cursor-pointer rounded-none border border-[#5C1D24] bg-[#5C1D24] py-3.5 text-[11px] tracking-[0.2em] text-[#F3EFE7] uppercase transition-colors hover:border-[#161513] hover:bg-[#161513]"
              style={FONT_MONO}
            >
              Reservar sillón
            </button>
            <p
              className="mt-4 text-[10.5px] tracking-[0.08em] text-[#161513]/70"
              style={FONT_MONO}
            >
              Av. Gral. Trinidad Morán 498, Lince · Mar–Sáb 10:00–20:00
            </p>
          </div>
        )}
        {/* Thin Oxblood Scroll Progress Rule */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: navProgressScaleX }}
          className="pointer-events-none absolute inset-x-0 -bottom-px h-[2px] origin-left bg-[#5C1D24]"
        />
      </header>

      <main>
        {/* SECTION 1 — ASYMMETRIC 3-COLUMN TRIPTYCH HERO (#estudio) */}
        <section
          id="estudio"
          ref={heroSectionRef}
          className="relative scroll-mt-20 border-b border-[#D6CFC2] bg-[#F3EFE7]"
        >
          <VerticalCalibrationRuler
            motionY={heroRulerY}
            className="inset-y-12"
          />

          <div className="mx-auto max-w-7xl px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-14 lg:px-12 lg:pb-16 lg:pt-16">
            {/* Broadsheet Masthead Kicker */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              className="flex flex-wrap items-center justify-between gap-2 pb-5 text-[10.5px] tracking-[0.2em] text-[#5C1D24] uppercase"
              style={FONT_MONO}
            >
              <span>Edición Lince · Parque Castilla</span>
              <span className="text-[#161513]/65">
                Tres sillones privados · Visagismo craneal
              </span>
            </motion.div>

            {/* Full-Width Commanding Roman Display Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05, ease: EDITORIAL_EASE }}
              className="max-w-5xl text-[2.65rem] leading-[1.02] font-bold tracking-[-0.025em] text-[#161513] sm:text-6xl lg:text-[4.85rem] xl:text-[5.35rem]"
              style={FONT_DISPLAY}
            >
              Precisión quirúrgica en cada sillón.
            </motion.h1>

            {/* 1px Rule Separating Headline from 3-Column Editorial Triptych */}
            <div className="mt-9 grid grid-cols-1 items-stretch gap-y-8 border-t border-[#D6CFC2] pt-9 lg:grid-cols-12 lg:gap-x-7">
              {/* Col 1 on desktop (4 cols): Studio Manifesto & Actions */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  delay: 0.14,
                  ease: EDITORIAL_EASE,
                }}
                className="order-2 flex flex-col justify-between border-t border-[#D6CFC2] pt-6 lg:order-1 lg:col-span-4 lg:border-t-0 lg:pr-1 lg:pt-0"
              >
                <div>
                  <p
                    className="text-[10.5px] tracking-[0.2em] text-[#5C1D24] uppercase"
                    style={FONT_MONO}
                  >
                    Manifiesto del Club
                  </p>
                  <h2
                    className="mt-3 text-2xl leading-[1.2] font-semibold tracking-[-0.015em] text-[#161513] sm:text-[1.75rem]"
                    style={FONT_DISPLAY}
                  >
                    Un sillón a la vez, a pasos del Parque Castilla.
                  </h2>
                  <p className="mt-4 text-[14.5px] leading-[1.7] text-[#161513]/80">
                    Cirujanos nació para devolverle calma y rigor al oficio
                    clásico de la barbería limeña. Sin filas, sin música
                    estruendosa ni turnos encimados: tijera japonesa, toalla
                    caliente con eucalipto y lectura geométrica antes del primer
                    corte.
                  </p>

                  <dl className="mt-6 grid grid-cols-3 gap-3 border-y border-[#D6CFC2] py-4">
                    <div>
                      <dt
                        className="text-[9px] tracking-[0.14em] text-[#161513]/65 uppercase"
                        style={FONT_MONO}
                      >
                        Capacidad
                      </dt>
                      <dd
                        className="mt-1 text-base font-bold tabular-nums text-[#161513]"
                        style={FONT_DISPLAY}
                      >
                        3 sillas
                      </dd>
                    </div>
                    <div>
                      <dt
                        className="text-[9px] tracking-[0.14em] text-[#161513]/65 uppercase"
                        style={FONT_MONO}
                      >
                        Sesión
                      </dt>
                      <dd
                        className="mt-1 text-base font-bold tabular-nums text-[#161513]"
                        style={FONT_DISPLAY}
                      >
                        45–90 m
                      </dd>
                    </div>
                    <div>
                      <dt
                        className="text-[9px] tracking-[0.14em] text-[#161513]/65 uppercase"
                        style={FONT_MONO}
                      >
                        Navaja
                      </dt>
                      <dd
                        className="mt-1 text-base font-bold tabular-nums text-[#161513]"
                        style={FONT_DISPLAY}
                      >
                        1 uso
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <motion.button
                    type="button"
                    whileHover={{ y: -1.5 }}
                    whileTap={{ scale: 0.97 }}
                    transition={SLOT_SPRING}
                    onClick={() => scrollToSection("reserva")}
                    className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-none border border-[#5C1D24] bg-[#5C1D24] px-6 py-3 text-[10.5px] tracking-[0.18em] text-[#F3EFE7] uppercase transition-colors hover:border-[#161513] hover:bg-[#161513]"
                    style={FONT_MONO}
                  >
                    <span>Reservar sillón</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </motion.button>

                  <a
                    href="#servicios"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection("servicios");
                    }}
                    className="border-b border-[#161513] pb-1 text-[10.5px] tracking-[0.16em] text-[#161513] uppercase transition-colors hover:border-[#5C1D24] hover:text-[#5C1D24]"
                    style={FONT_MONO}
                  >
                    Ver carta
                  </a>
                </div>
              </motion.div>

              {/* Col 2 Center Visual Frame (5 cols): Looping Studio Film */}
              <motion.figure
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.08,
                  ease: EDITORIAL_EASE,
                }}
                className="order-1 flex flex-col justify-center lg:order-2 lg:col-span-5 lg:border-x lg:border-[#D6CFC2] lg:px-5 xl:px-7"
              >
                <div className="relative border border-[#D6CFC2] bg-[#FAF8F4] p-2.5">
                  {/* Editorial Hairline Corner Registration Marks */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-px -top-px h-3 w-3 border-l border-t border-[#5C1D24]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-px -top-px h-3 w-3 border-r border-t border-[#5C1D24]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-px -left-px h-3 w-3 border-b border-l border-[#5C1D24]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b border-r border-[#5C1D24]"
                  />

                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#161513]">
                    <motion.video
                      src={HERO_VIDEO}
                      poster={HERO_IMAGE}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      aria-label="Sillón de cuero oscuro, tijeras japonesas y ritual en movimiento en Cirujanos Barber Studio, Lince"
                      style={{ y: heroVideoY, scale: 1.08 }}
                      className="block h-full w-full object-cover object-[56%_48%] will-change-transform"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[#161513]/25"
                    />
                  </div>
                </div>
                <figcaption
                  className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[0.14em] text-[#161513]/70 uppercase"
                  style={FONT_MONO}
                >
                  <span>Sala principal · Lince</span>
                  <span className="tabular-nums text-[#5C1D24]">
                    Escena 01 · En movimiento
                  </span>
                </figcaption>
              </motion.figure>

              {/* Col 3 (3 cols): Live Chair Availability Board */}
              <motion.aside
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  delay: 0.2,
                  ease: EDITORIAL_EASE,
                }}
                aria-label="Disponibilidad de sillones hoy"
                className="order-3 flex flex-col justify-between border border-[#D6CFC2] border-t-2 border-t-[#5C1D24] bg-[#FAF8F4] p-5 lg:col-span-3"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#D6CFC2] pb-3.5">
                    <div>
                      <p
                        className="text-[10px] tracking-[0.18em] text-[#5C1D24] uppercase"
                        style={FONT_MONO}
                      >
                        Disponibilidad hoy
                      </p>
                      <p
                        className="mt-1 text-lg font-semibold leading-tight text-[#161513]"
                        style={FONT_DISPLAY}
                      >
                        Tablero de sillones
                      </p>
                    </div>
                    <Clock
                      className="h-4 w-4 shrink-0 text-[#5C1D24]"
                      aria-hidden="true"
                    />
                  </div>

                  <ul className="divide-y divide-[#D6CFC2]">
                    {BARBERS.map((barber) => (
                      <li key={barber.id} className="py-4">
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            className="text-[10px] tracking-[0.14em] text-[#161513]/65 uppercase"
                            style={FONT_MONO}
                          >
                            {barber.chair}
                          </span>
                          <span
                            className="text-[9.5px] tracking-[0.1em] text-[#5C1D24] uppercase"
                            style={FONT_MONO}
                          >
                            Libre
                          </span>
                        </div>
                        <p
                          className="mt-0.5 text-[15.5px] font-semibold text-[#161513]"
                          style={FONT_DISPLAY}
                        >
                          {barber.name}
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {barber.nextSlots.map((slot) => (
                            <motion.button
                              key={`${barber.id}-${slot}`}
                              type="button"
                              whileHover={{ y: -1.5 }}
                              whileTap={{ scale: 0.96 }}
                              transition={SLOT_SPRING}
                              onClick={() =>
                                handleSelectBarber(barber.id, slot, true)
                              }
                              className="cursor-pointer rounded-none border border-[#D6CFC2] bg-[#F3EFE7] px-3 py-1.5 text-[11px] tabular-nums tracking-[0.06em] text-[#161513] transition-colors hover:border-[#5C1D24] hover:bg-[#5C1D24] hover:text-[#F3EFE7]"
                              style={FONT_MONO}
                            >
                              {slot} h
                            </motion.button>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <p
                  className="border-t border-[#D6CFC2] pt-3 text-[10px] leading-relaxed tracking-[0.06em] text-[#161513]/70"
                  style={FONT_MONO}
                >
                  Elige una hora para precargar tu barbero en la reserva.
                </p>
              </motion.aside>
            </div>
          </div>

          {/* Horizontal Hairline Calibration Ruler (Scroll-linked) */}
          <HorizontalCalibrationRuler
            motionX={heroRulerX}
            datumLabel="Eje Visagismo · 0.0 mm"
            className="border-b-0"
          />
        </section>

        {/* SECTION 2 — EL CLUB & LA TÉCNICA (#club) */}
        <section
          id="club"
          className="scroll-mt-20 border-b border-[#D6CFC2] bg-[#FAF8F4]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_REVEAL}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-7">
                <p
                  className="text-[10.5px] tracking-[0.22em] text-[#5C1D24] uppercase"
                  style={FONT_MONO}
                >
                  01 — El Club &amp; La Técnica
                </p>
                <h2
                  className="mt-3 text-3xl leading-[1.08] font-bold tracking-[-0.02em] text-[#161513] sm:text-5xl"
                  style={FONT_DISPLAY}
                >
                  Tres fundamentos de mesa y navaja.
                </h2>
              </div>
              <p className="text-[14.5px] leading-[1.7] text-[#161513]/75 lg:col-span-5">
                Trabajamos con método repetible y tiempo holgado. Cada sesión
                sigue el mismo protocolo clínico de preparación, corte y
                acabado, ya sea un mantenimiento quincenal o un cambio integral.
              </p>
            </motion.div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {CRAFT_PILLARS.map((pillar, idx) => (
                <motion.article
                  key={pillar.index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_REVEAL}
                  transition={{
                    duration: 0.48,
                    delay: idx * 0.08,
                    ease: EDITORIAL_EASE,
                  }}
                  className={`flex h-full flex-col justify-between border border-[#D6CFC2] bg-[#F3EFE7] p-6 sm:p-7 ${
                    idx === 0 ? "border-t-2 border-t-[#5C1D24]" : "border-t-2 border-t-[#161513]"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between border-b border-[#D6CFC2] pb-5">
                      <span
                        className="text-[11px] tabular-nums tracking-[0.2em] text-[#5C1D24]"
                        style={FONT_MONO}
                      >
                        LÁM. {pillar.index}
                      </span>
                      <CraftIcon variant={pillar.icon} />
                    </div>

                    <p
                      className="mt-6 text-[10px] tracking-[0.18em] text-[#161513]/65 uppercase"
                      style={FONT_MONO}
                    >
                      {pillar.subtitle}
                    </p>
                    <h3
                      className="mt-2 text-2xl leading-[1.16] font-bold tracking-[-0.015em] text-[#161513]"
                      style={FONT_DISPLAY}
                    >
                      {pillar.title}
                    </h3>
                    <p className="mt-4 text-[14px] leading-[1.7] text-[#161513]/80">
                      {pillar.description}
                    </p>
                  </div>

                  <dl className="mt-8 flex items-baseline justify-between gap-3 border-t border-[#D6CFC2] pt-4">
                    <dt
                      className="text-[10px] tracking-[0.16em] text-[#161513]/65 uppercase"
                      style={FONT_MONO}
                    >
                      {pillar.specLabel}
                    </dt>
                    <dd
                      className="text-[11px] font-medium tabular-nums tracking-[0.06em] text-[#5C1D24]"
                      style={FONT_MONO}
                    >
                      {pillar.specValue}
                    </dd>
                  </dl>
                </motion.article>
              ))}
            </div>

            {/* Quiet Club Ledger Bar */}
            <div className="mt-10 grid grid-cols-2 divide-y divide-[#D6CFC2] border-y border-[#D6CFC2] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {[
                { label: "Ubicación", value: "Trinidad Morán 498" },
                { label: "Atención", value: "100% Cita previa" },
                { label: "Instrumentos", value: "Acero japonés" },
                { label: "Cortesía", value: "Café pasado o agua" },
              ].map((item, idx) => (
                <div
                  key={item.label}
                  className={`py-4 sm:px-5 ${idx === 0 ? "sm:pl-0" : ""} ${idx === 3 ? "sm:pr-0" : ""}`}
                >
                  <p
                    className="text-[9.5px] tracking-[0.18em] text-[#161513]/65 uppercase"
                    style={FONT_MONO}
                  >
                    {item.label}
                  </p>
                  <p
                    className="mt-1 text-sm font-semibold text-[#161513]"
                    style={FONT_DISPLAY}
                  >
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3 — CARTA DE SERVICIOS & RITUALES (#servicios) */}
        <section
          id="servicios"
          className="scroll-mt-20 border-b border-[#D6CFC2] bg-[#F3EFE7]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_REVEAL}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
            >
              <div>
                <p
                  className="text-[10.5px] tracking-[0.22em] text-[#5C1D24] uppercase"
                  style={FONT_MONO}
                >
                  02 — Carta &amp; Rituales
                </p>
                <h2
                  className="mt-3 text-3xl leading-[1.08] font-bold tracking-[-0.02em] text-[#161513] sm:text-5xl"
                  style={FONT_DISPLAY}
                >
                  Servicios de precisión.
                </h2>
              </div>

              <p className="max-w-sm text-[14px] leading-[1.65] text-[#161513]/75">
                Despliega cada fila para revisar el criterio de visagismo, la
                secuencia en sillón y cargarlo directamente en tu reserva.
              </p>
            </motion.div>

            {/* Category Tabs */}
            <div
              role="tablist"
              aria-label="Categorías de servicio"
              className="mt-12 flex flex-wrap gap-x-8 gap-y-2 border-b border-[#D6CFC2] sm:gap-x-12"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                const count = SERVICES.filter(
                  (s) => s.category === category,
                ).length;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveCategory(category);
                      const firstInCat = SERVICES.find(
                        (s) => s.category === category,
                      );
                      if (firstInCat) {
                        setExpandedServiceId(firstInCat.id);
                      }
                    }}
                    className={`-mb-px cursor-pointer border-b-2 pb-4 pt-2 text-[11.5px] tracking-[0.16em] uppercase transition-colors ${
                      isActive
                        ? "border-[#5C1D24] text-[#5C1D24]"
                        : "border-transparent text-[#161513]/65 hover:text-[#161513]"
                    }`}
                    style={FONT_MONO}
                  >
                    <span>{category}</span>
                    <span className="ml-2 text-[10px] tabular-nums text-[#161513]/65">
                      0{count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Hairline Directory Accordion Rows */}
            <div className="divide-y divide-[#D6CFC2] border-b border-[#D6CFC2]">
              {servicesInCategory.map((service) => {
                const isExpanded = expandedServiceId === service.id;
                const isSelected = selectedServiceId === service.id;
                const panelId = `service-panel-${service.id}`;

                return (
                  <div key={service.id} className="bg-[#F3EFE7]">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedServiceId((prev) =>
                          prev === service.id ? null : service.id,
                        )
                      }
                      aria-expanded={isExpanded}
                      aria-controls={panelId}
                      className="group flex w-full cursor-pointer flex-col gap-4 py-6 text-left transition-colors hover:bg-[#FAF8F4] sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-7"
                    >
                      <div className="flex min-w-0 flex-1 items-baseline gap-4 sm:gap-8">
                        <span
                          className="w-10 shrink-0 text-[11px] tabular-nums tracking-[0.14em] text-[#5C1D24]"
                          style={FONT_MONO}
                        >
                          {service.code}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <h3
                              className="text-xl leading-snug font-semibold tracking-[-0.015em] text-[#161513] sm:text-[1.6rem]"
                              style={FONT_DISPLAY}
                            >
                              {service.name}
                            </h3>
                            {isSelected && (
                              <span
                                className="inline-flex items-center gap-1 border border-[#5C1D24] bg-[#5C1D24] px-2 py-0.5 text-[9.5px] tracking-[0.14em] text-[#F3EFE7] uppercase"
                                style={FONT_MONO}
                              >
                                <Check className="h-2.5 w-2.5" />
                                Seleccionado
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[13.5px] leading-relaxed text-[#161513]/75">
                            {service.shortDesc}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-6 pl-14 sm:justify-end sm:gap-8 sm:pl-0">
                        <div className="flex items-baseline gap-5 sm:flex-col sm:items-end sm:gap-0.5">
                          <span
                            className="text-[17px] font-medium tabular-nums tracking-[-0.01em] text-[#161513]"
                            style={FONT_MONO}
                          >
                            S/ {service.price}
                          </span>
                          <span
                            className="text-[11px] tabular-nums tracking-[0.08em] text-[#161513]/65"
                            style={FONT_MONO}
                          >
                            {service.durationMin} min
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center border transition-colors ${
                            isExpanded
                              ? "border-[#5C1D24] bg-[#5C1D24] text-[#F3EFE7]"
                              : "border-[#D6CFC2] bg-[#FAF8F4] text-[#161513] group-hover:border-[#5C1D24]"
                          }`}
                        >
                          {isExpanded ? (
                            <Minus className="h-3.5 w-3.5" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </div>
                    </button>

                    {isExpanded && (
                      <div
                        id={panelId}
                        className="border-t border-[#D6CFC2] bg-[#FAF8F4] px-5 py-7 sm:px-8 sm:py-8 lg:pl-[5rem]"
                      >
                        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
                          <div className="lg:col-span-5">
                            <p className="text-[14px] leading-[1.7] text-[#161513]">
                              {service.fullDesc}
                            </p>
                            <div className="mt-5 border-l-2 border-[#5C1D24] pl-4">
                              <p
                                className="text-[10px] tracking-[0.18em] text-[#5C1D24] uppercase"
                                style={FONT_MONO}
                              >
                                Criterio de visagismo
                              </p>
                              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#161513]/85">
                                {service.visagismoNote}
                              </p>
                            </div>
                          </div>

                          <div className="lg:col-span-4">
                            <p
                              className="text-[10px] tracking-[0.18em] text-[#161513]/65 uppercase"
                              style={FONT_MONO}
                            >
                              Secuencia en sillón
                            </p>
                            <ol className="mt-3 space-y-2.5">
                              {service.steps.map((step, idx) => (
                                <li
                                  key={step}
                                  className="flex gap-3 text-[13.5px] text-[#161513]"
                                >
                                  <span
                                    className="shrink-0 pt-0.5 text-[10.5px] tabular-nums text-[#5C1D24]"
                                    style={FONT_MONO}
                                  >
                                    0{idx + 1}
                                  </span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ol>
                            <p
                              className="mt-4 text-[10.5px] tracking-[0.06em] text-[#161513]/65"
                              style={FONT_MONO}
                            >
                              {service.idealFor}
                            </p>
                          </div>

                          <div className="flex flex-col items-start justify-end gap-3 lg:col-span-3 lg:items-end">
                            <button
                              type="button"
                              onClick={() =>
                                handleSelectService(service.id, false)
                              }
                              aria-pressed={isSelected}
                              className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-none border px-5 py-3 text-[10.5px] tracking-[0.18em] uppercase transition-colors lg:w-auto ${
                                isSelected
                                  ? "border-[#5C1D24] bg-[#5C1D24] text-[#F3EFE7] hover:border-[#161513] hover:bg-[#161513]"
                                  : "border-[#161513] bg-[#F3EFE7] text-[#161513] hover:border-[#5C1D24] hover:bg-[#5C1D24] hover:text-[#F3EFE7]"
                              }`}
                              style={FONT_MONO}
                            >
                              {isSelected ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Seleccionado</span>
                                </>
                              ) : (
                                <span>Seleccionar</span>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleSelectService(service.id, true)
                              }
                              className="cursor-pointer border-b border-[#5C1D24] pb-0.5 text-[10.5px] tracking-[0.16em] text-[#5C1D24] uppercase transition-colors hover:border-[#161513] hover:text-[#161513]"
                              style={FONT_MONO}
                            >
                              Ir a reserva
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4 — LOS 3 BARBEROS MAESTROS (#barberos) */}
        <section
          id="barberos"
          className="scroll-mt-20 border-b border-[#D6CFC2] bg-[#FAF8F4]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_REVEAL}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
            >
              <div>
                <p
                  className="text-[10.5px] tracking-[0.22em] text-[#5C1D24] uppercase"
                  style={FONT_MONO}
                >
                  03 — Barberos Maestros
                </p>
                <h2
                  className="mt-3 text-3xl leading-[1.08] font-bold tracking-[-0.02em] text-[#161513] sm:text-5xl"
                  style={FONT_DISPLAY}
                >
                  Tres manos, una misma escuela.
                </h2>
              </div>
              <p className="max-w-sm text-[14px] leading-[1.65] text-[#161513]/75">
                Cada sillón tiene un titular fijo. Conoce la especialidad de
                cada barbero y agenda directo con quien mejor calza con tu
                estilo.
              </p>
            </motion.div>

            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {BARBERS.map((barber, idx) => {
                const isSelectedBarber = selectedBarberId === barber.id;
                return (
                  <motion.article
                    key={barber.id}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -3 }}
                    viewport={VIEWPORT_REVEAL}
                    transition={{
                      duration: 0.48,
                      delay: idx * 0.08,
                      ease: EDITORIAL_EASE,
                    }}
                    className={`flex h-full flex-col justify-between border bg-[#F3EFE7] transition-colors ${
                      isSelectedBarber
                        ? "border-[#5C1D24]"
                        : "border-[#D6CFC2]"
                    }`}
                  >
                    <div>
                      {/* Monogram Crest Plate */}
                      <div
                        className={`flex items-center justify-between border-b border-[#D6CFC2] px-6 py-7 ${
                          barber.plateTone === "oxblood"
                            ? "bg-[#5C1D24] text-[#F3EFE7]"
                            : "bg-[#161513] text-[#F3EFE7]"
                        }`}
                      >
                        <div className="flex h-16 w-16 items-center justify-center border border-[#F3EFE7]/35">
                          <span
                            className="text-2xl font-bold tracking-[0.06em]"
                            style={FONT_DISPLAY}
                          >
                            {barber.initials}
                          </span>
                        </div>
                        <div className="text-right">
                          <p
                            className="text-[10px] tracking-[0.2em] text-[#D6CFC2] uppercase"
                            style={FONT_MONO}
                          >
                            {barber.chair}
                          </p>
                          <p
                            className="mt-1 text-[11px] tracking-[0.08em] text-[#F3EFE7]"
                            style={FONT_MONO}
                          >
                            {barber.experience}
                          </p>
                        </div>
                      </div>

                      <div className="p-6">
                        <p
                          className="text-[10px] tracking-[0.18em] text-[#5C1D24] uppercase"
                          style={FONT_MONO}
                        >
                          {barber.role}
                        </p>
                        <h3
                          className="mt-2 text-2xl font-bold tracking-[-0.015em] text-[#161513]"
                          style={FONT_DISPLAY}
                        >
                          {barber.name}
                        </h3>
                        <p
                          className="mt-1.5 text-[11px] tracking-[0.06em] text-[#161513]/65"
                          style={FONT_MONO}
                        >
                          {barber.specialty}
                        </p>

                        <blockquote className="mt-5 border-l-2 border-[#5C1D24] pl-4 text-[14px] leading-[1.65] text-[#161513]/85">
                          “{barber.quote}”
                        </blockquote>
                      </div>
                    </div>

                    <div className="border-t border-[#D6CFC2] p-6 pt-5">
                      <div className="mb-4 flex items-center justify-between text-[10.5px]" style={FONT_MONO}>
                        <span className="tracking-[0.14em] text-[#161513]/65 uppercase">
                          Próximos turnos
                        </span>
                        <span className="tabular-nums text-[#161513]">
                          {barber.nextSlots.join(" · ")} h
                        </span>
                      </div>

                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        transition={SLOT_SPRING}
                        onClick={() =>
                          handleSelectBarber(
                            barber.id,
                            barber.nextSlots[0],
                            true,
                          )
                        }
                        className="inline-flex w-full cursor-pointer items-center justify-between rounded-none border border-[#161513] bg-[#FAF8F4] px-5 py-3 text-[10.5px] tracking-[0.16em] text-[#161513] uppercase transition-colors hover:border-[#5C1D24] hover:bg-[#5C1D24] hover:text-[#F3EFE7]"
                        style={FONT_MONO}
                      >
                        <span>Reservar con {barber.firstName}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </motion.button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 5 — LÁMINAS DE PROPORCIÓN (#lookbook) */}
        <section
          id="lookbook"
          ref={lookbookSectionRef}
          className="relative scroll-mt-20 border-b border-[#D6CFC2] bg-[#F3EFE7]"
        >
          <VerticalCalibrationRuler
            motionY={platesRulerY}
            className="inset-y-16"
          />

          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_REVEAL}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"
            >
              <div>
                <p
                  className="text-[10.5px] tracking-[0.22em] text-[#5C1D24] uppercase"
                  style={FONT_MONO}
                >
                  04 — Láminas de Proporción
                </p>
                <h2
                  className="mt-3 text-3xl leading-[1.08] font-bold tracking-[-0.02em] text-[#161513] sm:text-5xl"
                  style={FONT_DISPLAY}
                >
                  Archivo de arquitectura capilar.
                </h2>
              </div>

              {/* Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filtrar lookbook por estilo"
                className="flex flex-wrap border border-[#161513]"
              >
                {LOOKBOOK_FILTERS.map((filter, idx) => {
                  const isActive = lookbookFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setLookbookFilter(filter)}
                      className={`cursor-pointer rounded-none px-4 py-2.5 text-[10.5px] tracking-[0.16em] uppercase transition-colors ${
                        idx !== 0 ? "border-l border-[#161513]" : ""
                      } ${
                        isActive
                          ? "bg-[#5C1D24] text-[#F3EFE7]"
                          : "bg-[#FAF8F4] text-[#161513] hover:bg-[#F3EFE7]"
                      }`}
                      style={FONT_MONO}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* Horizontal Visagismo Plates Ruler Parallax */}
            <HorizontalCalibrationRuler
              motionX={platesRulerX}
              datumLabel="Calibración Láminas · 90°"
              className="mt-10 border-x border-[#D6CFC2]"
            />

            {/* 3-Column Specimen Plates */}
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredLookbook.map((item, idx) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_REVEAL}
                  transition={{
                    duration: 0.42,
                    delay: (idx % 3) * 0.06,
                    ease: EDITORIAL_EASE,
                  }}
                  className="flex h-full flex-col justify-between border border-[#D6CFC2] bg-[#FAF8F4] p-5 sm:p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-[10px] tabular-nums tracking-[0.2em] text-[#5C1D24] uppercase"
                        style={FONT_MONO}
                      >
                        {item.plate}
                      </span>
                      <span
                        className="border border-[#D6CFC2] bg-[#F3EFE7] px-2 py-0.5 text-[9.5px] tracking-[0.16em] text-[#161513] uppercase"
                        style={FONT_MONO}
                      >
                        {item.category}
                      </span>
                    </div>

                    {/* Flat Oxblood & Obsidian SVG Plate */}
                    <div className="mt-4 aspect-[280/160] w-full border border-[#D6CFC2] bg-[#FAF8F4]">
                      <ProportionDiagram variant={item.diagram} />
                    </div>

                    <h3
                      className="mt-5 text-[1.45rem] leading-[1.16] font-bold tracking-[-0.015em] text-[#161513]"
                      style={FONT_DISPLAY}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#161513]/75">
                      {item.subtitle}
                    </p>

                    <dl className="mt-5 grid grid-cols-3 gap-2 border-y border-[#D6CFC2] py-3">
                      {item.notes.map((note) => (
                        <div key={note.label} className="min-w-0">
                          <dt
                            className="text-[9px] tracking-[0.12em] text-[#161513]/65 uppercase"
                            style={FONT_MONO}
                          >
                            {note.label}
                          </dt>
                          <dd
                            className="mt-1 text-[10.5px] leading-tight tabular-nums text-[#161513]"
                            style={FONT_MONO}
                          >
                            {note.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <p className="mt-4 text-[12.5px] leading-relaxed text-[#161513]/75">
                      {item.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleSelectService(item.linkedServiceId, true)
                    }
                    className="mt-6 inline-flex cursor-pointer items-center justify-between border-t border-[#D6CFC2] pt-4 text-[10.5px] tracking-[0.16em] text-[#5C1D24] uppercase transition-colors hover:text-[#161513]"
                    style={FONT_MONO}
                  >
                    <span>Solicitar esta referencia</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6 — MEMBRESÍA CLUB CIRUJANOS & FAQ (#membresia) */}
        <section
          id="membresia"
          className="scroll-mt-20 border-b border-[#D6CFC2] bg-[#FAF8F4]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_REVEAL}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
            >
              <div>
                <p
                  className="text-[10.5px] tracking-[0.22em] text-[#5C1D24] uppercase"
                  style={FONT_MONO}
                >
                  05 — Membresía &amp; Preguntas
                </p>
                <h2
                  className="mt-3 text-3xl leading-[1.08] font-bold tracking-[-0.02em] text-[#161513] sm:text-5xl"
                  style={FONT_DISPLAY}
                >
                  Club Cirujanos.
                </h2>
              </div>
              <p className="max-w-sm text-[14px] leading-[1.65] text-[#161513]/75">
                Pases pensados para quienes mantienen una agenda constante y
                prefieren reservar el mismo sillón todo el año.
              </p>
            </motion.div>

            {/* 3 Membership Tiers */}
            <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
              {MEMBERSHIP_TIERS.map((tier, idx) => (
                <motion.article
                  key={tier.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_REVEAL}
                  transition={{
                    duration: 0.48,
                    delay: idx * 0.08,
                    ease: EDITORIAL_EASE,
                  }}
                  className={`flex h-full flex-col justify-between border bg-[#F3EFE7] p-6 sm:p-8 ${
                    tier.featured
                      ? "border-[#5C1D24] border-t-4 border-t-[#5C1D24]"
                      : "border-[#D6CFC2] border-t-2 border-t-[#161513]"
                  }`}
                >
                  <div>
                    <div className="flex min-h-[24px] items-center justify-between gap-2">
                      <span
                        className="text-[10px] tracking-[0.16em] text-[#161513]/65 uppercase"
                        style={FONT_MONO}
                      >
                        {tier.cadence}
                      </span>
                      {tier.badge && (
                        <span
                          className="shrink-0 bg-[#5C1D24] px-2.5 py-0.5 text-[9.5px] tracking-[0.14em] text-[#F3EFE7] uppercase"
                          style={FONT_MONO}
                        >
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    <h3
                      className="mt-4 text-2xl font-bold tracking-[-0.015em] text-[#161513]"
                      style={FONT_DISPLAY}
                    >
                      {tier.name}
                    </h3>

                    <div className="mt-4 border-y border-[#D6CFC2] py-4">
                      <p className="flex items-baseline gap-2">
                        <span
                          className="text-[13px] tracking-[0.06em] text-[#5C1D24]"
                          style={FONT_MONO}
                        >
                          S/
                        </span>
                        <span
                          className="text-4xl font-bold tabular-nums tracking-[-0.02em] text-[#161513]"
                          style={FONT_DISPLAY}
                        >
                          {tier.price}
                        </span>
                      </p>
                      <p
                        className="mt-1 text-[10.5px] tracking-[0.08em] text-[#161513]/70"
                        style={FONT_MONO}
                      >
                        {tier.equivalent}
                      </p>
                    </div>

                    <p className="mt-5 text-[13.5px] leading-[1.65] text-[#161513]/80">
                      {tier.summary}
                    </p>

                    <ul className="mt-6 space-y-3">
                      {tier.benefits.map((benefit) => (
                        <li
                          key={benefit}
                          className="flex items-start gap-2.5 text-[13.5px] leading-snug text-[#161513]"
                        >
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5C1D24]"
                            aria-hidden="true"
                          />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleSelectService(tier.linkedServiceId, true)
                    }
                    className={`mt-8 inline-flex w-full cursor-pointer items-center justify-between rounded-none border px-5 py-3.5 text-[10.5px] tracking-[0.18em] uppercase transition-colors ${
                      tier.featured
                        ? "border-[#5C1D24] bg-[#5C1D24] text-[#F3EFE7] hover:border-[#161513] hover:bg-[#161513]"
                        : "border-[#161513] bg-[#FAF8F4] text-[#161513] hover:border-[#5C1D24] hover:bg-[#5C1D24] hover:text-[#F3EFE7]"
                    }`}
                    style={FONT_MONO}
                  >
                    <span>{tier.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </motion.article>
              ))}
            </div>

            {/* Expandable FAQ Accordion */}
            <div className="mt-20 grid grid-cols-1 gap-10 border-t border-[#D6CFC2] pt-14 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <p
                  className="text-[10.5px] tracking-[0.2em] text-[#5C1D24] uppercase"
                  style={FONT_MONO}
                >
                  Antes de tu visita
                </p>
                <h3
                  className="mt-3 text-3xl leading-[1.12] font-bold tracking-[-0.015em] text-[#161513]"
                  style={FONT_DISPLAY}
                >
                  Preguntas frecuentes.
                </h3>
                <p className="mt-4 text-[14px] leading-[1.7] text-[#161513]/75">
                  Si preparas una boda, sesión fotográfica o necesitas un bloque
                  temprano fuera de carta, escríbenos directo al estudio.
                </p>
                <p
                  className="mt-5 inline-flex items-center gap-2 text-[12px] tabular-nums text-[#5C1D24]"
                  style={FONT_MONO}
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  +51 987 412 030
                </p>
              </div>

              <div className="divide-y divide-[#D6CFC2] border-y border-[#D6CFC2] lg:col-span-8">
                {FAQ_ITEMS.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  const answerId = `faq-answer-${faq.id}`;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenFaqId((prev) =>
                            prev === faq.id ? null : faq.id,
                          )
                        }
                        aria-expanded={isOpen}
                        aria-controls={answerId}
                        className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left transition-colors hover:text-[#5C1D24]"
                      >
                        <span
                          className="text-lg font-semibold leading-snug text-[#161513] sm:text-[1.2rem]"
                          style={FONT_DISPLAY}
                        >
                          {faq.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center border ${
                            isOpen
                              ? "border-[#5C1D24] bg-[#5C1D24] text-[#F3EFE7]"
                              : "border-[#D6CFC2] bg-[#F3EFE7] text-[#161513]"
                          }`}
                        >
                          {isOpen ? (
                            <Minus className="h-3 w-3" />
                          ) : (
                            <Plus className="h-3 w-3" />
                          )}
                        </span>
                      </button>
                      {isOpen && (
                        <div id={answerId} className="pb-6 pr-10">
                          <p className="text-[14px] leading-[1.7] text-[#161513]/80">
                            {faq.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 7 — RESERVA PRIVADA DE SILLÓN (#reserva) */}
        <section id="reserva" className="scroll-mt-20 bg-[#F3EFE7]">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_REVEAL}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              className="mb-12"
            >
              <p
                className="text-[10.5px] tracking-[0.22em] text-[#5C1D24] uppercase"
                style={FONT_MONO}
              >
                06 — Reserva Privada
              </p>
              <h2
                className="mt-3 text-3xl leading-[1.08] font-bold tracking-[-0.02em] text-[#161513] sm:text-5xl"
                style={FONT_DISPLAY}
              >
                Agenda tu sillón.
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Left Rail: Live Booking Slip Summary */}
              <div className="lg:col-span-4">
                <div className="border border-[#D6CFC2] border-t-2 border-t-[#5C1D24] bg-[#FAF8F4] p-6 sm:p-7">
                  <div className="flex items-center justify-between border-b border-[#D6CFC2] pb-4">
                    <span
                      className="text-[10px] tracking-[0.2em] text-[#5C1D24] uppercase"
                      style={FONT_MONO}
                    >
                      Resumen de sesión
                    </span>
                    <Scissors
                      className="h-3.5 w-3.5 text-[#5C1D24]"
                      aria-hidden="true"
                    />
                  </div>

                  <dl className="mt-5 space-y-4">
                    <div className="flex items-start justify-between gap-4 border-b border-[#D6CFC2] pb-3.5">
                      <dt
                        className="text-[10px] tracking-[0.16em] text-[#161513]/65 uppercase"
                        style={FONT_MONO}
                      >
                        Servicio
                      </dt>
                      <dd className="text-right text-[13.5px] text-[#161513]">
                        <span className="block font-medium">
                          {selectedService.name}
                        </span>
                        <span
                          className="mt-0.5 block text-[10px] tabular-nums text-[#161513]/65"
                          style={FONT_MONO}
                        >
                          {selectedService.code} · {selectedService.durationMin}{" "}
                          min
                        </span>
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-b border-[#D6CFC2] pb-3.5">
                      <dt
                        className="text-[10px] tracking-[0.16em] text-[#161513]/65 uppercase"
                        style={FONT_MONO}
                      >
                        Barbero
                      </dt>
                      <dd className="text-right text-[13.5px] font-medium text-[#161513]">
                        {selectedBarber.name}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-b border-[#D6CFC2] pb-3.5">
                      <dt
                        className="text-[10px] tracking-[0.16em] text-[#161513]/65 uppercase"
                        style={FONT_MONO}
                      >
                        Fecha
                      </dt>
                      <dd
                        className="text-right text-[12.5px] tabular-nums text-[#161513]"
                        style={FONT_MONO}
                      >
                        {formatIsoDateEs(selectedDate)}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-b border-[#D6CFC2] pb-3.5">
                      <dt
                        className="text-[10px] tracking-[0.16em] text-[#161513]/65 uppercase"
                        style={FONT_MONO}
                      >
                        Hora
                      </dt>
                      <dd
                        className="text-right text-[12.5px] tabular-nums text-[#161513]"
                        style={FONT_MONO}
                      >
                        {selectedTime} h
                      </dd>
                    </div>

                    <div className="flex items-baseline justify-between pt-2">
                      <dt
                        className="text-[10px] tracking-[0.2em] text-[#161513]/65 uppercase"
                        style={FONT_MONO}
                      >
                        Total en estudio
                      </dt>
                      <dd
                        className="text-2xl font-semibold tabular-nums text-[#5C1D24]"
                        style={FONT_MONO}
                      >
                        S/ {selectedService.price}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 border-t border-[#D6CFC2] pt-5 text-[12.5px] leading-relaxed text-[#161513]/75">
                    <p className="flex items-start gap-2">
                      <MapPin
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5C1D24]"
                        aria-hidden="true"
                      />
                      <span>
                        Av. Gral. Trinidad Morán 498, Lince · cerca del Parque
                        Castilla
                      </span>
                    </p>
                    <p className="mt-2.5 flex items-start gap-2">
                      <Clock
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5C1D24]"
                        aria-hidden="true"
                      />
                      <span>
                        Tolerancia de 10 minutos. El pago se realiza en
                        recepción al finalizar.
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Booking Form or Confirmed Ticket */}
              <div className="lg:col-span-8">
                {ticket ? (
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                    role="status"
                    aria-live="polite"
                    className="relative border border-[#5C1D24] bg-[#FAF8F4] p-6 sm:p-10"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-px -top-px h-3.5 w-3.5 border-l-2 border-t-2 border-[#5C1D24]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-px -top-px h-3.5 w-3.5 border-r-2 border-t-2 border-[#5C1D24]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-px -left-px h-3.5 w-3.5 border-b-2 border-l-2 border-[#5C1D24]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-px -right-px h-3.5 w-3.5 border-b-2 border-r-2 border-[#5C1D24]"
                    />

                    <div className="flex flex-col gap-4 border-b border-[#D6CFC2] pb-6 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p
                          className="inline-flex items-center gap-2 text-[10px] tracking-[0.22em] text-[#5C1D24] uppercase"
                          style={FONT_MONO}
                        >
                          <Check className="h-3.5 w-3.5" />
                          Turno confirmado · Boleto digital
                        </p>
                        <h3
                          className="mt-3 text-3xl leading-tight font-bold tracking-[-0.02em] text-[#161513] sm:text-4xl"
                          style={FONT_DISPLAY}
                        >
                          Te esperamos en el estudio, {ticket.clientName}.
                        </h3>
                      </div>

                      <span
                        className="self-start border border-[#5C1D24] bg-[#5C1D24] px-3 py-1.5 text-[10px] tracking-[0.18em] text-[#F3EFE7] uppercase"
                        style={FONT_MONO}
                      >
                        Pago en local
                      </span>
                    </div>

                    {/* Ticket Code + Barcode */}
                    <div className="mt-6 flex flex-col justify-between gap-5 border-b border-dashed border-[#5C1D24] pb-6 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <p
                          className="text-[10px] tracking-[0.2em] text-[#161513]/65 uppercase"
                          style={FONT_MONO}
                        >
                          Código de reserva
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3">
                          <span
                            className="break-all text-base font-medium tabular-nums tracking-[0.06em] text-[#161513] sm:text-lg"
                            style={FONT_MONO}
                          >
                            {ticket.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(ticket.code)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-none border border-[#161513] bg-[#F3EFE7] px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#161513] uppercase transition-colors hover:border-[#5C1D24] hover:bg-[#5C1D24] hover:text-[#F3EFE7]"
                            style={FONT_MONO}
                          >
                            {copiedCode ? (
                              <>
                                <Check className="h-3 w-3" />
                                Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copiar
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <svg
                        viewBox="0 0 200 32"
                        className="h-8 w-44 shrink-0"
                        aria-hidden="true"
                      >
                        {barcodeBars.map((bar, i) => (
                          <rect
                            key={`${bar.x}-${i}`}
                            x={bar.x}
                            y={32 - bar.h}
                            width={bar.w}
                            height={bar.h}
                            fill="#161513"
                          />
                        ))}
                      </svg>
                    </div>

                    {/* Details Grid */}
                    <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#161513]/65 uppercase"
                          style={FONT_MONO}
                        >
                          Servicio
                        </dt>
                        <dd className="mt-1 text-[14px] font-medium text-[#161513]">
                          {ticket.service.name}
                        </dd>
                        <dd
                          className="text-[11px] tabular-nums text-[#161513]/70"
                          style={FONT_MONO}
                        >
                          {ticket.service.durationMin} min
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#161513]/65 uppercase"
                          style={FONT_MONO}
                        >
                          Especialista
                        </dt>
                        <dd className="mt-1 text-[14px] font-medium text-[#161513]">
                          {ticket.barber.name}
                        </dd>
                        <dd
                          className="text-[11px] text-[#161513]/70"
                          style={FONT_MONO}
                        >
                          {ticket.barber.chair}
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#161513]/65 uppercase"
                          style={FONT_MONO}
                        >
                          Fecha y hora
                        </dt>
                        <dd
                          className="mt-1 text-[13.5px] tabular-nums text-[#161513]"
                          style={FONT_MONO}
                        >
                          {formatIsoDateEs(ticket.dateIso)}
                        </dd>
                        <dd
                          className="text-[11px] tabular-nums text-[#161513]/70"
                          style={FONT_MONO}
                        >
                          {ticket.time} h
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#161513]/65 uppercase"
                          style={FONT_MONO}
                        >
                          Contacto
                        </dt>
                        <dd
                          className="mt-1 text-[13.5px] tabular-nums text-[#161513]"
                          style={FONT_MONO}
                        >
                          {ticket.clientPhone}
                        </dd>
                      </div>
                      <div className="sm:col-span-2 md:col-span-1">
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#161513]/65 uppercase"
                          style={FONT_MONO}
                        >
                          Sede
                        </dt>
                        <dd className="mt-1 text-[13px] text-[#161513]">
                          Av. Gral. Trinidad Morán 498, Lince
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#161513]/65 uppercase"
                          style={FONT_MONO}
                        >
                          Total a pagar
                        </dt>
                        <dd
                          className="mt-1 text-2xl font-semibold tabular-nums text-[#5C1D24]"
                          style={FONT_MONO}
                        >
                          S/ {ticket.service.price}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-8 flex flex-col gap-3 border-t border-[#D6CFC2] pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[12.5px] text-[#161513]/75">
                        Presenta este código en recepción al llegar al estudio.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetBooking}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-none border border-[#161513] bg-[#F3EFE7] px-5 py-2.5 text-[10.5px] tracking-[0.18em] text-[#161513] uppercase transition-colors hover:border-[#5C1D24] hover:bg-[#5C1D24] hover:text-[#F3EFE7]"
                        style={FONT_MONO}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Modificar o agendar nueva cita</span>
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <form
                    onSubmit={handleBookingSubmit}
                    noValidate
                    className="space-y-9 border border-[#D6CFC2] bg-[#FAF8F4] p-6 sm:p-9"
                  >
                    {/* 1. Service */}
                    <div>
                      <label
                        htmlFor="cirujanos-service-select"
                        className="block text-[10px] tracking-[0.22em] text-[#5C1D24] uppercase"
                        style={FONT_MONO}
                      >
                        01 / Servicio seleccionado
                      </label>
                      <div className="relative mt-2.5">
                        <select
                          id="cirujanos-service-select"
                          value={selectedServiceId}
                          onChange={(e) =>
                            handleSelectService(e.target.value, false)
                          }
                          className="w-full cursor-pointer appearance-none rounded-none border-0 border-b border-[#161513] bg-transparent py-3 pr-10 text-[15px] text-[#161513] focus:border-[#5C1D24] focus:outline-none"
                        >
                          {CATEGORIES.map((category) => (
                            <optgroup
                              key={category}
                              label={category}
                              className="bg-[#FAF8F4] text-[#161513]"
                            >
                              {SERVICES.filter(
                                (s) => s.category === category,
                              ).map((service) => (
                                <option
                                  key={service.id}
                                  value={service.id}
                                  className="bg-[#FAF8F4] text-[#161513]"
                                >
                                  {service.code} — {service.name} (
                                  {service.durationMin} min · S/ {service.price}
                                  )
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                        <ChevronDown
                          aria-hidden="true"
                          className="pointer-events-none absolute right-1 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C1D24]"
                        />
                      </div>
                    </div>

                    {/* 2. Barber Selection */}
                    <fieldset>
                      <legend
                        className="text-[10px] tracking-[0.22em] text-[#5C1D24] uppercase"
                        style={FONT_MONO}
                      >
                        02 / Barbero
                      </legend>
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {BARBERS.map((barber) => {
                          const isActive = selectedBarberId === barber.id;
                          return (
                            <motion.button
                              key={barber.id}
                              type="button"
                              whileHover={{ y: -1.5 }}
                              whileTap={{ scale: 0.985 }}
                              transition={SLOT_SPRING}
                              onClick={() => handleSelectBarber(barber.id)}
                              aria-pressed={isActive}
                              className={`cursor-pointer rounded-none border p-4 text-left transition-colors ${
                                isActive
                                  ? "border-[#5C1D24] bg-[#5C1D24] text-[#F3EFE7]"
                                  : "border-[#D6CFC2] bg-[#F3EFE7] text-[#161513] hover:border-[#5C1D24]"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className={`text-[10px] tabular-nums tracking-[0.16em] uppercase ${
                                    isActive
                                      ? "text-[#D6CFC2]"
                                      : "text-[#161513]/65"
                                  }`}
                                  style={FONT_MONO}
                                >
                                  {barber.chair}
                                </span>
                                {isActive && (
                                  <Check
                                    className="h-3.5 w-3.5 text-[#F3EFE7]"
                                    aria-hidden="true"
                                  />
                                )}
                              </div>
                              <p
                                className={`mt-2 text-lg font-bold tracking-[-0.015em] ${
                                  isActive ? "text-[#F3EFE7]" : "text-[#161513]"
                                }`}
                                style={FONT_DISPLAY}
                              >
                                {barber.name}
                              </p>
                              <p
                                className={`mt-1 text-[11.5px] leading-snug ${
                                  isActive
                                    ? "text-[#D6CFC2]"
                                    : "text-[#161513]/70"
                                }`}
                              >
                                {barber.specialty}
                              </p>
                            </motion.button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* 3. Date & Time Slots */}
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <label
                          htmlFor="cirujanos-date-input"
                          className="block text-[10px] tracking-[0.22em] text-[#5C1D24] uppercase"
                          style={FONT_MONO}
                        >
                          03 / Fecha
                        </label>
                        <input
                          id="cirujanos-date-input"
                          type="date"
                          value={selectedDate}
                          min="2027-01-01"
                          max="2027-12-31"
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="mt-2.5 w-full rounded-none border-0 border-b border-[#161513] bg-transparent py-3 text-[13.5px] tabular-nums text-[#161513] [color-scheme:light] focus:border-[#5C1D24] focus:outline-none"
                          style={FONT_MONO}
                        />
                      </div>

                      <fieldset className="sm:col-span-7">
                        <legend
                          className="text-[10px] tracking-[0.22em] text-[#5C1D24] uppercase"
                          style={FONT_MONO}
                        >
                          04 / Horario disponible
                        </legend>
                        <div className="mt-3 grid grid-cols-3 gap-2">
                          {TIME_SLOTS.map((slot) => {
                            const isActive = selectedTime === slot;
                            return (
                              <motion.button
                                key={slot}
                                type="button"
                                whileHover={{ y: -1.5 }}
                                whileTap={{ scale: 0.96 }}
                                transition={SLOT_SPRING}
                                onClick={() => setSelectedTime(slot)}
                                aria-pressed={isActive}
                                className={`cursor-pointer rounded-none border py-2.5 text-[12px] tabular-nums tracking-[0.08em] transition-colors ${
                                  isActive
                                    ? "border-[#5C1D24] bg-[#5C1D24] text-[#F3EFE7]"
                                    : "border-[#D6CFC2] bg-[#F3EFE7] text-[#161513] hover:border-[#5C1D24]"
                                }`}
                                style={FONT_MONO}
                              >
                                {slot}
                              </motion.button>
                            );
                          })}
                        </div>
                      </fieldset>
                    </div>

                    {/* 4. Client Details */}
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="cirujanos-client-name"
                          className="block text-[10px] tracking-[0.22em] text-[#5C1D24] uppercase"
                          style={FONT_MONO}
                        >
                          05 / Nombre completo
                        </label>
                        <input
                          id="cirujanos-client-name"
                          type="text"
                          value={clientName}
                          onChange={(e) => {
                            setClientName(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="Ej. Sebastián Vargas"
                          autoComplete="name"
                          className="mt-2.5 w-full rounded-none border-0 border-b border-[#161513] bg-transparent py-3 text-[14.5px] text-[#161513] placeholder:text-[#161513]/45 focus:border-[#5C1D24] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="cirujanos-client-phone"
                          className="block text-[10px] tracking-[0.22em] text-[#5C1D24] uppercase"
                          style={FONT_MONO}
                        >
                          06 / Teléfono / WhatsApp
                        </label>
                        <input
                          id="cirujanos-client-phone"
                          type="tel"
                          value={clientPhone}
                          onChange={(e) => {
                            setClientPhone(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="Ej. 987 412 030"
                          autoComplete="tel"
                          className="mt-2.5 w-full rounded-none border-0 border-b border-[#161513] bg-transparent py-3 text-[14.5px] tabular-nums text-[#161513] placeholder:text-[#161513]/45 focus:border-[#5C1D24] focus:outline-none"
                          style={FONT_MONO}
                        />
                      </div>
                    </div>

                    {formError && (
                      <p
                        role="alert"
                        className="border-l-2 border-[#5C1D24] bg-[#F3EFE7] px-4 py-3 text-[13px] text-[#5C1D24]"
                      >
                        {formError}
                      </p>
                    )}

                    <div className="flex flex-col gap-4 border-t border-[#D6CFC2] pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <p
                        className="text-[11px] tracking-[0.06em] text-[#161513]/70"
                        style={FONT_MONO}
                      >
                        Sin cargo adelantado · Cancelación libre hasta 4 h antes
                      </p>
                      <button
                        type="submit"
                        className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-none border border-[#5C1D24] bg-[#5C1D24] px-8 py-3.5 text-[10.5px] tracking-[0.2em] text-[#F3EFE7] uppercase transition-colors hover:border-[#161513] hover:bg-[#161513]"
                        style={FONT_MONO}
                      >
                        <span>Confirmar reserva</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Obsidian Ink Heritage Colophon Footer (pb-24 clears ShowcaseFloatingBar) */}
      <footer className="bg-[#161513] pb-24 pt-16 text-[#F3EFE7]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 border-b border-[#D6CFC2]/20 pb-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3.5">
                <ClubMonogram dark />
                <div>
                  <p
                    className="text-2xl font-bold tracking-[0.22em] text-[#F3EFE7] uppercase"
                    style={FONT_DISPLAY}
                  >
                    CIRUJANOS
                  </p>
                  <p
                    className="mt-0.5 text-[9.5px] tracking-[0.22em] text-[#D6CFC2] uppercase"
                    style={FONT_MONO}
                  >
                    Club de Barbería &amp; Visagismo · Lince
                  </p>
                </div>
              </div>
              <p className="mt-5 max-w-sm text-[13.5px] leading-relaxed text-[#D6CFC2]">
                Cortes clásicos de tijera, fade contemporáneo y afeitado
                tradicional con toalla caliente. Exclusivamente con cita previa.
              </p>
            </div>

            <div className="md:col-span-4">
              <p
                className="text-[10px] tracking-[0.22em] text-[#8A8D8F] uppercase"
                style={FONT_MONO}
              >
                Ubicación &amp; Contacto
              </p>
              <address className="mt-4 space-y-2.5 not-italic text-[13.5px] text-[#F3EFE7]">
                <p className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D6CFC2]"
                    aria-hidden="true"
                  />
                  <span>
                    Av. Gral. Trinidad Morán 498, Lince, Lima
                    <span className="block text-[12px] text-[#D6CFC2]">
                      A dos cuadras del Parque Castilla
                    </span>
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone
                    className="h-3.5 w-3.5 shrink-0 text-[#D6CFC2]"
                    aria-hidden="true"
                  />
                  <span
                    style={FONT_MONO}
                    className="text-[12.5px] tabular-nums"
                  >
                    +51 987 412 030
                  </span>
                </p>
              </address>
            </div>

            <div className="md:col-span-3">
              <p
                className="text-[10px] tracking-[0.22em] text-[#8A8D8F] uppercase"
                style={FONT_MONO}
              >
                Horario
              </p>
              <ul className="mt-4 space-y-2 text-[13px] text-[#F3EFE7]">
                <li className="flex justify-between gap-4 border-b border-[#D6CFC2]/15 pb-2">
                  <span>Mar – Sáb</span>
                  <span style={FONT_MONO} className="text-[12px] tabular-nums">
                    10:00 – 20:00
                  </span>
                </li>
                <li className="flex justify-between gap-4 pb-1 text-[#8A8D8F]">
                  <span>Dom – Lun</span>
                  <span style={FONT_MONO} className="text-[12px]">
                    Cerrado
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-7 text-[11px] text-[#8A8D8F] sm:flex-row sm:items-center sm:justify-between">
            <p style={FONT_MONO}>© CIRUJANOS BARBER STUDIO · LINCE, LIMA</p>
            <p className="tracking-[0.04em] text-[#D6CFC2]">
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </p>
          </div>
        </div>
      </footer>
    </div>
    </MotionConfig>
  );
}

export default CirujanosBarberSite;
