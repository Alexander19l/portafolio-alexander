"use client";

import React, { useMemo, useState } from "react";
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
  fontFamily: "var(--font-jakarta), sans-serif",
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
  initials: string;
  role: string;
  chair: string;
  specialty: string;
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

const HERO_IMAGE = "/images/projects/cirujanos-barber-studio.webp";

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
    initials: "MS",
    role: "Director de Estudio",
    chair: "Sillón 01",
    specialty: "Tijera japonesa & visagismo",
  },
  {
    id: "diego",
    name: "Diego Quispe",
    initials: "DQ",
    role: "Barbero Senior",
    chair: "Sillón 02",
    specialty: "Fade arquitectónico & gradación",
  },
  {
    id: "renato",
    name: "Renato Huamán",
    initials: "RH",
    role: "Especialista en Navaja",
    chair: "Sillón 03",
    specialty: "Barba, vapor & afeitado clásico",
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
      className="block h-full w-full bg-[#FFFFFF]"
      aria-hidden="true"
      shapeRendering="geometricPrecision"
    >
      {/* Registration corner marks */}
      <path
        d="M8 14 V8 H14 M266 8 H272 V14 M8 146 V152 H14 M266 152 H272 V146"
        fill="none"
        stroke="#737370"
        strokeWidth="0.75"
      />

      {/* Top metadata header */}
      <text
        x="16"
        y="24"
        fill="#737370"
        fontSize="7.5"
        letterSpacing="1.6"
        style={FONT_MONO}
      >
        {meta.index}
      </text>
      <text
        x="16"
        y="36"
        fill="#0A0A0A"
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
        fill="#0A0A0A"
        fontSize="15"
        fontWeight="300"
        letterSpacing="-0.5"
        style={FONT_DISPLAY}
      >
        {meta.primaryMetric}
      </text>
      <text
        x="264"
        y="37"
        textAnchor="end"
        fill="#737370"
        fontSize="6.8"
        letterSpacing="0.8"
        style={FONT_MONO}
      >
        {meta.metricLabel}
      </text>

      <line x1="16" y1="44" x2="264" y2="44" stroke="#E5E5E2" strokeWidth="1" />

      {/* Technical proportion geometry per variant */}
      {variant === "side-part" && (
        <g>
          <ellipse
            cx="140"
            cy="92"
            rx="56"
            ry="32"
            fill="none"
            stroke="#737370"
            strokeWidth="0.9"
          />
          <line
            x1="74"
            y1="92"
            x2="206"
            y2="92"
            stroke="#737370"
            strokeWidth="0.75"
            strokeDasharray="2 3"
          />
          <line
            x1="120"
            y1="56"
            x2="120"
            y2="128"
            stroke="#0A0A0A"
            strokeWidth="1.4"
          />
          <line
            x1="120"
            y1="68"
            x2="184"
            y2="68"
            stroke="#0A0A0A"
            strokeWidth="0.75"
          />
          <line
            x1="120"
            y1="64"
            x2="120"
            y2="72"
            stroke="#0A0A0A"
            strokeWidth="0.75"
          />
          <line
            x1="184"
            y1="64"
            x2="184"
            y2="72"
            stroke="#0A0A0A"
            strokeWidth="0.75"
          />
          <circle cx="120" cy="92" r="2.2" fill="#0A0A0A" />
          <text x="16" y="74" fill="#737370" fontSize="6.8" style={FONT_MONO}>
            NUCA 3 MM
          </text>
          <text x="16" y="94" fill="#737370" fontSize="6.8" style={FONT_MONO}>
            LATERAL 9 MM
          </text>
          <text x="192" y="71" fill="#0A0A0A" fontSize="6.8" style={FONT_MONO}>
            SUP. 18 MM
          </text>
          <text x="108" y="135" fill="#0A0A0A" fontSize="6.5" style={FONT_MONO}>
            70 / 30
          </text>
        </g>
      )}

      {variant === "taper-fade" && (
        <g>
          <path
            d="M84 126 C84 102 88 78 106 65 C126 52 162 56 178 72 C192 86 192 108 184 126"
            fill="none"
            stroke="#0A0A0A"
            strokeWidth="1.35"
          />
          <line
            x1="68"
            y1="112"
            x2="212"
            y2="112"
            stroke="#0A0A0A"
            strokeWidth="0.75"
            strokeDasharray="3 2"
          />
          <line
            x1="68"
            y1="90"
            x2="212"
            y2="90"
            stroke="#737370"
            strokeWidth="0.75"
            strokeDasharray="2 3"
          />
          <line
            x1="68"
            y1="68"
            x2="212"
            y2="68"
            stroke="#737370"
            strokeWidth="0.75"
            strokeDasharray="2 3"
          />
          <circle cx="88" cy="112" r="2" fill="#0A0A0A" />
          <circle cx="187" cy="112" r="2" fill="#0A0A0A" />
          <text x="16" y="71" fill="#737370" fontSize="6.8" style={FONT_MONO}>
            VOL. 14 MM
          </text>
          <text x="16" y="93" fill="#737370" fontSize="6.8" style={FONT_MONO}>
            TRANS. 3 MM
          </text>
          <text x="16" y="115" fill="#0A0A0A" fontSize="6.8" style={FONT_MONO}>
            SIEN 0.5 MM
          </text>
          <text x="218" y="115" fill="#0A0A0A" fontSize="6.8" style={FONT_MONO}>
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
            stroke="#737370"
            strokeWidth="0.9"
          />
          <line
            x1="82"
            y1="116"
            x2="206"
            y2="66"
            stroke="#0A0A0A"
            strokeWidth="1.4"
          />
          <path
            d="M126 116 A44 44 0 0 0 122 100"
            fill="none"
            stroke="#0A0A0A"
            strokeWidth="0.85"
          />
          <line
            x1="206"
            y1="66"
            x2="206"
            y2="116"
            stroke="#737370"
            strokeWidth="0.75"
            strokeDasharray="2 3"
          />
          <path
            d="M203 66 H209 M203 116 H209"
            fill="none"
            stroke="#0A0A0A"
            strokeWidth="0.85"
          />
          <circle cx="206" cy="66" r="2.2" fill="#0A0A0A" />
          <text x="132" y="109" fill="#0A0A0A" fontSize="7.2" style={FONT_MONO}>
            22°
          </text>
          <text x="214" y="93" fill="#0A0A0A" fontSize="6.8" style={FONT_MONO}>
            65 MM
          </text>
          <text x="16" y="74" fill="#737370" fontSize="6.8" style={FONT_MONO}>
            ANCLAJE 22 MM
          </text>
          <text x="16" y="118" fill="#737370" fontSize="6.8" style={FONT_MONO}>
            PERÍM. 4 MM
          </text>
        </g>
      )}

      {variant === "skin-fade" && (
        <g>
          {/* Three calibrated hatch bands showing progressive density */}
          <line
            x1="48"
            y1="120"
            x2="232"
            y2="120"
            stroke="#0A0A0A"
            strokeWidth="1"
          />
          {[0, 1, 2, 3, 4].map((idx) => (
            <line
              key={`z1-${idx}`}
              x1={60 + idx * 11}
              y1="120"
              x2={60 + idx * 11}
              y2="112"
              stroke="#737370"
              strokeWidth="0.8"
            />
          ))}
          {[0, 1, 2, 3, 4].map((idx) => (
            <line
              key={`z2-${idx}`}
              x1={118 + idx * 11}
              y1="120"
              x2={118 + idx * 11}
              y2={101 - idx * 3}
              stroke="#737370"
              strokeWidth="1.05"
            />
          ))}
          {[0, 1, 2, 3, 4].map((idx) => (
            <line
              key={`z3-${idx}`}
              x1={176 + idx * 11}
              y1="120"
              x2={176 + idx * 11}
              y2={84 - idx * 3}
              stroke="#0A0A0A"
              strokeWidth="1.35"
            />
          ))}
          <line
            x1="111"
            y1="54"
            x2="111"
            y2="124"
            stroke="#737370"
            strokeWidth="0.7"
            strokeDasharray="2 3"
          />
          <line
            x1="169"
            y1="54"
            x2="169"
            y2="124"
            stroke="#737370"
            strokeWidth="0.7"
            strokeDasharray="2 3"
          />
          <text x="58" y="61" fill="#737370" fontSize="6.8" style={FONT_MONO}>
            Z-1 · 0.0 MM
          </text>
          <text x="116" y="61" fill="#737370" fontSize="6.8" style={FONT_MONO}>
            Z-2 · 1.5 MM
          </text>
          <text x="174" y="61" fill="#0A0A0A" fontSize="6.8" style={FONT_MONO}>
            Z-3 · 6.0 MM
          </text>
        </g>
      )}

      {variant === "square-beard" && (
        <g>
          <path
            d="M84 62 L84 114 L196 114 L196 74"
            fill="none"
            stroke="#0A0A0A"
            strokeWidth="1.35"
          />
          <path
            d="M84 102 H96 V114"
            fill="none"
            stroke="#0A0A0A"
            strokeWidth="0.9"
          />
          <path
            d="M184 114 V102 H196"
            fill="none"
            stroke="#0A0A0A"
            strokeWidth="0.9"
          />
          <line
            x1="140"
            y1="56"
            x2="140"
            y2="126"
            stroke="#737370"
            strokeWidth="0.75"
            strokeDasharray="2 3"
          />
          <line
            x1="84"
            y1="78"
            x2="196"
            y2="88"
            stroke="#737370"
            strokeWidth="0.9"
          />
          <circle cx="84" cy="114" r="2.2" fill="#0A0A0A" />
          <circle cx="196" cy="114" r="2.2" fill="#0A0A0A" />
          <text x="16" y="79" fill="#737370" fontSize="6.8" style={FONT_MONO}>
            MEJ. 3 MM
          </text>
          <text x="16" y="114" fill="#0A0A0A" fontSize="6.8" style={FONT_MONO}>
            ÁNG. 90°
          </text>
          <text x="204" y="88" fill="#737370" fontSize="6.8" style={FONT_MONO}>
            ÁNG. 9 MM
          </text>
          <text x="122" y="132" fill="#0A0A0A" fontSize="6.8" style={FONT_MONO}>
            MENTÓN 12 MM
          </text>
        </g>
      )}

      {variant === "natural-jaw" && (
        <g>
          <path
            d="M78 64 C84 96 108 118 148 118 C178 118 194 106 202 82"
            fill="none"
            stroke="#0A0A0A"
            strokeWidth="1.4"
          />
          <path
            d="M90 64 C96 90 116 108 148 108 C172 108 184 98 191 80"
            fill="none"
            stroke="#737370"
            strokeWidth="0.85"
            strokeDasharray="3 2"
          />
          <line
            x1="148"
            y1="108"
            x2="148"
            y2="132"
            stroke="#0A0A0A"
            strokeWidth="0.8"
          />
          <circle cx="148" cy="118" r="2.2" fill="#0A0A0A" />
          <text x="16" y="75" fill="#737370" fontSize="6.8" style={FONT_MONO}>
            CUELLO 0.5
          </text>
          <text x="16" y="102" fill="#737370" fontSize="6.8" style={FONT_MONO}>
            PL.1 · 4 MM
          </text>
          <text x="204" y="102" fill="#0A0A0A" fontSize="6.8" style={FONT_MONO}>
            PL.2 · 8 MM
          </text>
          <text x="155" y="131" fill="#0A0A0A" fontSize="6.8" style={FONT_MONO}>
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
        stroke="#E5E5E2"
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
            stroke={major ? "#0A0A0A" : "#737370"}
            strokeWidth={major ? "0.9" : "0.6"}
          />
        );
      })}
    </svg>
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

  const [selectedBarberId, setSelectedBarberId] = useState<BarberId>("mateo");
  const [selectedDate, setSelectedDate] = useState<string>(DEFAULT_DATE);
  const [selectedTime, setSelectedTime] = useState<string>("16:00");
  const [clientName, setClientName] = useState<string>("");
  const [clientPhone, setClientPhone] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<BookingTicket | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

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
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#FFFFFF] text-[#0A0A0A] selection:bg-[#0A0A0A] selection:text-[#FFFFFF]"
      style={FONT_BODY}
    >
      {/* Flat Monochrome Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[#E5E5E2] bg-[#FFFFFF]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <a
            href="#estudio"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("estudio");
            }}
            className="whitespace-nowrap text-[15px] font-medium tracking-[0.28em] text-[#0A0A0A] uppercase focus:outline-none focus-visible:underline"
            style={FONT_DISPLAY}
          >
            CIRUJANOS
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-10 md:flex"
          >
            <a
              href="#estudio"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("estudio");
              }}
              className="text-[11px] tracking-[0.18em] text-[#666662] uppercase transition-colors hover:text-[#0A0A0A]"
              style={FONT_MONO}
            >
              Estudio
            </a>
            <a
              href="#servicios"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("servicios");
              }}
              className="text-[11px] tracking-[0.18em] text-[#666662] uppercase transition-colors hover:text-[#0A0A0A]"
              style={FONT_MONO}
            >
              Servicios
            </a>
            <a
              href="#lookbook"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("lookbook");
              }}
              className="text-[11px] tracking-[0.18em] text-[#666662] uppercase transition-colors hover:text-[#0A0A0A]"
              style={FONT_MONO}
            >
              Lookbook
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection("reserva")}
              className="hidden cursor-pointer rounded-none border border-[#0A0A0A] bg-[#FFFFFF] px-5 py-2 text-[11px] tracking-[0.18em] text-[#0A0A0A] uppercase transition-colors hover:bg-[#0A0A0A] hover:text-white sm:inline-flex"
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
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-none border border-[#E5E5E2] bg-[#FFFFFF] text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Flat Monochrome Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            id="cirujanos-mobile-menu"
            className="border-t border-[#E5E5E2] bg-[#FFFFFF] px-5 py-6 md:hidden"
          >
            <nav aria-label="Menú móvil" className="flex flex-col">
              {[
                { id: "estudio", index: "01", label: "Estudio" },
                { id: "servicios", index: "02", label: "Servicios" },
                { id: "lookbook", index: "03", label: "Lookbook" },
                { id: "reserva", index: "04", label: "Reserva" },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="flex cursor-pointer items-center justify-between border-b border-[#E5E5E2] py-4 text-left text-[#0A0A0A] transition-colors hover:text-[#666662]"
                >
                  <span
                    className="text-2xl font-light tracking-[-0.03em]"
                    style={FONT_DISPLAY}
                  >
                    {link.label}
                  </span>
                  <span
                    className="text-[11px] tabular-nums tracking-[0.16em] text-[#666662]"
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
              className="mt-6 w-full cursor-pointer rounded-none border border-[#0A0A0A] bg-[#0A0A0A] py-3.5 text-[11px] tracking-[0.2em] text-[#FFFFFF] uppercase transition-colors hover:bg-[#FFFFFF] hover:text-[#0A0A0A]"
              style={FONT_MONO}
            >
              Reservar cita
            </button>
            <p
              className="mt-4 text-[11px] tracking-[0.08em] text-[#666662]"
              style={FONT_MONO}
            >
              Av. Gral. Trinidad Morán 498, Lince
            </p>
          </div>
        )}
      </header>

      <main>
        {/* SECTION 1 — ASYMMETRIC GALLERY HERO (#estudio) */}
        <section
          id="estudio"
          className="scroll-mt-16 border-b border-[#E5E5E2] bg-[#FFFFFF]"
        >
          <div className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16 lg:px-12 lg:pb-28 lg:pt-20">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left 5 Columns: Gallery Headline & Primary Actions */}
              <div className="flex flex-col justify-between lg:col-span-5 lg:min-h-[420px] lg:pt-6">
                <div>
                  <p
                    className="text-[11px] tracking-[0.22em] text-[#666662] uppercase"
                    style={FONT_MONO}
                  >
                    LINCE · PARQUE CASTILLA
                  </p>

                  <h1
                    className="mt-6 text-[2.75rem] leading-[1.04] font-light tracking-[-0.015em] text-[#0A0A0A] sm:text-6xl lg:text-[4.25rem]"
                    style={FONT_DISPLAY}
                  >
                    Corte, proporción y silencio.
                  </h1>

                  <p className="mt-6 max-w-md text-[15px] leading-[1.65] text-[#666662]">
                    Barbería boutique privada en Lima. Visagismo capilar, tijera
                    japonesa y rituales de barba — una silla a la vez.
                  </p>
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    onClick={() => scrollToSection("reserva")}
                    className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-none border border-[#0A0A0A] bg-[#0A0A0A] px-7 py-3.5 text-[11px] tracking-[0.2em] text-[#FFFFFF] uppercase transition-colors hover:bg-[#FFFFFF] hover:text-[#0A0A0A]"
                    style={FONT_MONO}
                  >
                    <span>Reservar cita</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>

                  <a
                    href="#servicios"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection("servicios");
                    }}
                    className="border-b border-[#0A0A0A] pb-1 text-[11px] tracking-[0.18em] text-[#0A0A0A] uppercase transition-colors hover:border-[#666662] hover:text-[#666662]"
                    style={FONT_MONO}
                  >
                    Explorar carta
                  </a>
                </div>
              </div>

              {/* Right 7 Columns: Unobstructed Monochrome Photograph + Metadata Strip */}
              <div className="lg:col-span-7">
                <div className="overflow-hidden border border-[#E5E5E2] bg-[#F4F4F2]">
                  <img
                    src={HERO_IMAGE}
                    alt="Sillón de cuero clásico, tijeras japonesas, navaja libre y brocha en Cirujanos Barber Studio, Lince"
                    className="block aspect-[16/10] w-full object-cover object-[58%_45%] grayscale contrast-[1.08]"
                  />
                </div>
                <div className="mt-0 flex flex-col gap-1 border-b border-[#E5E5E2] py-3.5 text-[11px] tracking-[0.06em] text-[#666662] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between" style={FONT_MONO}>
                  <span>Av. Gral. Trinidad Morán 498</span>
                  <span className="hidden text-[#E5E5E2] sm:inline" aria-hidden="true">
                    |
                  </span>
                  <span>Mar–Sáb 10:00–20:00</span>
                  <span className="hidden text-[#E5E5E2] sm:inline" aria-hidden="true">
                    |
                  </span>
                  <span className="text-[#0A0A0A]">Solo con cita previa</span>
                </div>
              </div>
            </div>

            {/* Quiet Gallery Principles & Specification Ledger */}
            <div className="mt-20 grid grid-cols-1 gap-10 border-t border-[#E5E5E2] pt-12 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <p
                  className="text-[11px] tracking-[0.2em] text-[#666662] uppercase"
                  style={FONT_MONO}
                >
                  01 — El Estudio
                </p>
                <p className="mt-4 max-w-md text-[14.5px] leading-[1.7] text-[#666662]">
                  A pasos del Parque Castilla, cada reserva bloquea un sillón
                  dedicado al diagnóstico craneal, hojas selladas de un solo uso
                  y toallas de algodón con eucalipto natural.
                </p>
              </div>

              <div className="grid grid-cols-1 divide-y divide-[#E5E5E2] border-y border-[#E5E5E2] sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-7">
                {[
                  {
                    index: "01",
                    metric: "100%",
                    label: "Cita previa",
                    note: "Sin filas ni turnos encimados.",
                  },
                  {
                    index: "02",
                    metric: "45–75 min",
                    label: "Sesión",
                    note: "Lavado tibio y navaja libre.",
                  },
                  {
                    index: "03",
                    metric: "Incluido",
                    label: "Visagismo",
                    note: "Proporción facial en cada visita.",
                  },
                ].map((spec, idx) => (
                  <div
                    key={spec.label}
                    className={`py-6 sm:px-6 ${idx === 0 ? "sm:pl-0" : ""} ${idx === 2 ? "sm:pr-0" : ""}`}
                  >
                    <p
                      className="text-[10px] tabular-nums tracking-[0.18em] text-[#666662] uppercase"
                      style={FONT_MONO}
                    >
                      Spec {spec.index}
                    </p>
                    <p
                      className="mt-3 text-2xl leading-none font-light tabular-nums tracking-[-0.03em] text-[#0A0A0A] sm:text-[1.75rem]"
                      style={FONT_DISPLAY}
                    >
                      {spec.metric}
                    </p>
                    <p
                      className="mt-2.5 text-[11px] tracking-[0.14em] text-[#0A0A0A] uppercase"
                      style={FONT_MONO}
                    >
                      {spec.label}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-snug text-[#666662]">
                      {spec.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 — SERVICIOS (HAIRLINE DIRECTORY LEDGER & ACCORDION) */}
        <section
          id="servicios"
          className="scroll-mt-16 border-b border-[#E5E5E2] bg-[#FFFFFF]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p
                  className="text-[11px] tracking-[0.22em] text-[#666662] uppercase"
                  style={FONT_MONO}
                >
                  02 — Carta &amp; Visagismo
                </p>
                <h2
                  className="mt-4 text-4xl leading-[1.04] font-light tracking-[-0.035em] text-[#0A0A0A] sm:text-5xl"
                  style={FONT_DISPLAY}
                >
                  Servicios de precisión.
                </h2>
              </div>

              <p className="max-w-sm text-[14px] leading-relaxed text-[#666662]">
                Despliega cada fila para consultar el criterio de visagismo, la
                secuencia en sillón y cargarlo en tu reserva.
              </p>
            </div>

            {/* Category Tabs */}
            <div
              role="tablist"
              aria-label="Categorías de servicio"
              className="mt-12 flex flex-wrap gap-x-8 gap-y-2 border-b border-[#E5E5E2] sm:gap-x-12"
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
                        ? "border-[#0A0A0A] text-[#0A0A0A]"
                        : "border-transparent text-[#666662] hover:text-[#0A0A0A]"
                    }`}
                    style={FONT_MONO}
                  >
                    <span>{category}</span>
                    <span className="ml-2 text-[10px] tabular-nums text-[#666662]">
                      0{count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Hairline Directory Accordion Rows */}
            <div className="divide-y divide-[#E5E5E2] border-b border-[#E5E5E2]">
              {servicesInCategory.map((service) => {
                const isExpanded = expandedServiceId === service.id;
                const isSelected = selectedServiceId === service.id;
                const panelId = `service-panel-${service.id}`;

                return (
                  <div key={service.id} className="bg-[#FFFFFF]">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedServiceId((prev) =>
                          prev === service.id ? null : service.id,
                        )
                      }
                      aria-expanded={isExpanded}
                      aria-controls={panelId}
                      className="group flex w-full cursor-pointer flex-col gap-4 py-6 text-left transition-colors hover:bg-[#F4F4F2]/50 sm:flex-row sm:items-center sm:justify-between sm:px-3 sm:py-7"
                    >
                      <div className="flex min-w-0 flex-1 items-baseline gap-4 sm:gap-8">
                        <span
                          className="w-10 shrink-0 text-[11px] tabular-nums tracking-[0.14em] text-[#666662]"
                          style={FONT_MONO}
                        >
                          {service.code}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <h3
                              className="text-xl leading-snug font-light tracking-[-0.025em] text-[#0A0A0A] sm:text-[1.6rem]"
                              style={FONT_DISPLAY}
                            >
                              {service.name}
                            </h3>
                            {isSelected && (
                              <span
                                className="inline-flex items-center gap-1 border border-[#0A0A0A] bg-[#0A0A0A] px-2 py-0.5 text-[9.5px] tracking-[0.14em] text-[#FFFFFF] uppercase"
                                style={FONT_MONO}
                              >
                                <Check className="h-2.5 w-2.5" />
                                Seleccionado
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[13.5px] leading-relaxed text-[#666662]">
                            {service.shortDesc}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-6 pl-14 sm:justify-end sm:gap-8 sm:pl-0">
                        <div className="flex items-baseline gap-5 sm:flex-col sm:items-end sm:gap-0.5">
                          <span
                            className="text-[17px] tabular-nums tracking-[-0.01em] text-[#0A0A0A]"
                            style={FONT_MONO}
                          >
                            S/ {service.price}
                          </span>
                          <span
                            className="text-[11px] tabular-nums tracking-[0.08em] text-[#666662]"
                            style={FONT_MONO}
                          >
                            {service.durationMin} min
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#E5E5E2] text-[#0A0A0A] transition-colors group-hover:border-[#0A0A0A]"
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
                        className="border-t border-[#E5E5E2] bg-[#F4F4F2] px-5 py-7 sm:px-8 sm:py-8 lg:pl-[4.75rem]"
                      >
                        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
                          <div className="lg:col-span-5">
                            <p className="text-[14px] leading-[1.7] text-[#0A0A0A]">
                              {service.fullDesc}
                            </p>
                            <div className="mt-5 border-l-2 border-[#0A0A0A] pl-4">
                              <p
                                className="text-[10px] tracking-[0.18em] text-[#666662] uppercase"
                                style={FONT_MONO}
                              >
                                Criterio de visagismo
                              </p>
                              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#0A0A0A]">
                                {service.visagismoNote}
                              </p>
                            </div>
                          </div>

                          <div className="lg:col-span-4">
                            <p
                              className="text-[10px] tracking-[0.18em] text-[#666662] uppercase"
                              style={FONT_MONO}
                            >
                              Secuencia en sillón
                            </p>
                            <ol className="mt-3 space-y-2.5">
                              {service.steps.map((step, idx) => (
                                <li
                                  key={step}
                                  className="flex gap-3 text-[13.5px] text-[#0A0A0A]"
                                >
                                  <span
                                    className="shrink-0 pt-0.5 text-[10.5px] tabular-nums text-[#666662]"
                                    style={FONT_MONO}
                                  >
                                    0{idx + 1}
                                  </span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ol>
                            <p
                              className="mt-4 text-[10.5px] tracking-[0.06em] text-[#666662]"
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
                              className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-none border border-[#0A0A0A] px-5 py-3 text-[11px] tracking-[0.18em] uppercase transition-colors lg:w-auto ${
                                isSelected
                                  ? "bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#0A0A0A]"
                                  : "bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF]"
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
                              className="cursor-pointer border-b border-[#0A0A0A] pb-0.5 text-[10.5px] tracking-[0.16em] text-[#0A0A0A] uppercase transition-colors hover:border-[#666662] hover:text-[#666662]"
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

        {/* SECTION 3 — LOOKBOOK (ARCHITECTURAL SPECIMEN PLATES) */}
        <section
          id="lookbook"
          className="scroll-mt-16 border-b border-[#E5E5E2] bg-[#FFFFFF]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p
                  className="text-[11px] tracking-[0.22em] text-[#666662] uppercase"
                  style={FONT_MONO}
                >
                  03 — Lookbook &amp; Proporciones
                </p>
                <h2
                  className="mt-4 text-4xl leading-[1.04] font-light tracking-[-0.035em] text-[#0A0A0A] sm:text-5xl"
                  style={FONT_DISPLAY}
                >
                  Láminas de arquitectura capilar.
                </h2>
              </div>

              {/* Monochrome Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filtrar lookbook por estilo"
                className="flex flex-wrap border border-[#0A0A0A]"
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
                      className={`cursor-pointer rounded-none px-4 py-2.5 text-[11px] tracking-[0.16em] uppercase transition-colors ${
                        idx !== 0 ? "border-l border-[#0A0A0A]" : ""
                      } ${
                        isActive
                          ? "bg-[#0A0A0A] text-[#FFFFFF]"
                          : "bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#F4F4F2]"
                      }`}
                      style={FONT_MONO}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3-Column Stone Plinth Specimen Grid */}
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredLookbook.map((item) => (
                <article
                  key={item.id}
                  className="flex h-full flex-col justify-between border border-[#E5E5E2] bg-[#F4F4F2] p-5 sm:p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-[10px] tabular-nums tracking-[0.2em] text-[#666662] uppercase"
                        style={FONT_MONO}
                      >
                        {item.plate}
                      </span>
                      <span
                        className="border border-[#E5E5E2] bg-[#FFFFFF] px-2 py-0.5 text-[9.5px] tracking-[0.16em] text-[#0A0A0A] uppercase"
                        style={FONT_MONO}
                      >
                        {item.category}
                      </span>
                    </div>

                    {/* Crisp Monochrome SVG Plate on Flat #FFFFFF Ground */}
                    <div className="mt-4 aspect-[280/160] w-full border border-[#E5E5E2] bg-[#FFFFFF]">
                      <ProportionDiagram variant={item.diagram} />
                    </div>

                    <h3
                      className="mt-5 text-[1.5rem] leading-[1.12] font-light tracking-[-0.03em] text-[#0A0A0A]"
                      style={FONT_DISPLAY}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#666662]">
                      {item.subtitle}
                    </p>

                    <dl className="mt-5 grid grid-cols-3 gap-2 border-y border-[#E5E5E2] py-3">
                      {item.notes.map((note) => (
                        <div key={note.label} className="min-w-0">
                          <dt
                            className="text-[9px] tracking-[0.12em] text-[#666662] uppercase"
                            style={FONT_MONO}
                          >
                            {note.label}
                          </dt>
                          <dd
                            className="mt-1 text-[10.5px] leading-tight tabular-nums text-[#0A0A0A]"
                            style={FONT_MONO}
                          >
                            {note.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <p className="mt-4 text-[12.5px] leading-relaxed text-[#666662]">
                      {item.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleSelectService(item.linkedServiceId, true)
                    }
                    className="mt-6 inline-flex cursor-pointer items-center justify-between border-t border-[#E5E5E2] pt-4 text-[10.5px] tracking-[0.18em] text-[#0A0A0A] uppercase transition-colors hover:text-[#666662]"
                    style={FONT_MONO}
                  >
                    <span>Solicitar esta referencia</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4 — RESERVA (MINIMAL 2-COLUMN STUDIO SLIP) */}
        <section
          id="reserva"
          className="scroll-mt-16 bg-[#FFFFFF]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
            <div className="mb-12">
              <p
                className="text-[11px] tracking-[0.22em] text-[#666662] uppercase"
                style={FONT_MONO}
              >
                04 — Reserva Privada
              </p>
              <h2
                className="mt-4 text-4xl leading-[1.04] font-light tracking-[-0.035em] text-[#0A0A0A] sm:text-5xl"
                style={FONT_DISPLAY}
              >
                Agenda tu sillón.
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Left Rail: Live Booking Slip Summary */}
              <div className="lg:col-span-4">
                <div className="border border-[#E5E5E2] bg-[#F4F4F2] p-6 sm:p-7">
                  <div className="flex items-center justify-between border-b border-[#E5E5E2] pb-4">
                    <span
                      className="text-[10px] tracking-[0.2em] text-[#0A0A0A] uppercase"
                      style={FONT_MONO}
                    >
                      Resumen de sesión
                    </span>
                    <Scissors
                      className="h-3.5 w-3.5 text-[#0A0A0A]"
                      aria-hidden="true"
                    />
                  </div>

                  <dl className="mt-5 space-y-4">
                    <div className="flex items-start justify-between gap-4 border-b border-[#E5E5E2] pb-3.5">
                      <dt
                        className="text-[10px] tracking-[0.16em] text-[#666662] uppercase"
                        style={FONT_MONO}
                      >
                        Servicio
                      </dt>
                      <dd className="text-right text-[13.5px] text-[#0A0A0A]">
                        <span className="block">{selectedService.name}</span>
                        <span
                          className="mt-0.5 block text-[10px] tabular-nums text-[#666662]"
                          style={FONT_MONO}
                        >
                          {selectedService.code} · {selectedService.durationMin}{" "}
                          min
                        </span>
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-b border-[#E5E5E2] pb-3.5">
                      <dt
                        className="text-[10px] tracking-[0.16em] text-[#666662] uppercase"
                        style={FONT_MONO}
                      >
                        Barbero
                      </dt>
                      <dd className="text-right text-[13.5px] text-[#0A0A0A]">
                        {selectedBarber.name}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-b border-[#E5E5E2] pb-3.5">
                      <dt
                        className="text-[10px] tracking-[0.16em] text-[#666662] uppercase"
                        style={FONT_MONO}
                      >
                        Fecha
                      </dt>
                      <dd
                        className="text-right text-[12.5px] tabular-nums text-[#0A0A0A]"
                        style={FONT_MONO}
                      >
                        {formatIsoDateEs(selectedDate)}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-b border-[#E5E5E2] pb-3.5">
                      <dt
                        className="text-[10px] tracking-[0.16em] text-[#666662] uppercase"
                        style={FONT_MONO}
                      >
                        Hora
                      </dt>
                      <dd
                        className="text-right text-[12.5px] tabular-nums text-[#0A0A0A]"
                        style={FONT_MONO}
                      >
                        {selectedTime} h
                      </dd>
                    </div>

                    <div className="flex items-baseline justify-between pt-2">
                      <dt
                        className="text-[10px] tracking-[0.2em] text-[#666662] uppercase"
                        style={FONT_MONO}
                      >
                        Total en estudio
                      </dt>
                      <dd
                        className="text-2xl font-medium tabular-nums text-[#0A0A0A]"
                        style={FONT_MONO}
                      >
                        S/ {selectedService.price}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 border-t border-[#E5E5E2] pt-5 text-[12.5px] leading-relaxed text-[#666662]">
                    <p className="flex items-start gap-2">
                      <MapPin
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0A0A0A]"
                        aria-hidden="true"
                      />
                      <span>
                        Av. Gral. Trinidad Morán 498, Lince · cerca del Parque
                        Castilla
                      </span>
                    </p>
                    <p className="mt-2.5 flex items-start gap-2">
                      <Clock
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0A0A0A]"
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

              {/* Right Column: Minimal Form or Confirmed Ticket */}
              <div className="lg:col-span-8">
                {ticket ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="relative border border-[#0A0A0A] bg-[#FFFFFF] p-6 sm:p-10"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-px -top-px h-3 w-3 border-l-2 border-t-2 border-[#0A0A0A]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-px -top-px h-3 w-3 border-r-2 border-t-2 border-[#0A0A0A]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-[#0A0A0A]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-[#0A0A0A]"
                    />

                    <div className="flex flex-col gap-4 border-b border-[#E5E5E2] pb-6 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p
                          className="inline-flex items-center gap-2 text-[10px] tracking-[0.22em] text-[#0A0A0A] uppercase"
                          style={FONT_MONO}
                        >
                          <Check className="h-3.5 w-3.5" />
                          Turno confirmado · Boleto digital
                        </p>
                        <h3
                          className="mt-3 text-3xl leading-tight font-light tracking-[-0.03em] text-[#0A0A0A] sm:text-4xl"
                          style={FONT_DISPLAY}
                        >
                          Te esperamos en el estudio, {ticket.clientName}.
                        </h3>
                      </div>

                      <span
                        className="self-start border border-[#0A0A0A] bg-[#0A0A0A] px-3 py-1.5 text-[10px] tracking-[0.18em] text-[#FFFFFF] uppercase"
                        style={FONT_MONO}
                      >
                        Pago en local
                      </span>
                    </div>

                    {/* Ticket Code + Monochrome Barcode */}
                    <div className="mt-6 flex flex-col justify-between gap-5 border-b border-dashed border-[#0A0A0A] pb-6 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <p
                          className="text-[10px] tracking-[0.2em] text-[#666662] uppercase"
                          style={FONT_MONO}
                        >
                          Código de reserva
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3">
                          <span
                            className="break-all text-base tabular-nums tracking-[0.06em] text-[#0A0A0A] sm:text-lg"
                            style={FONT_MONO}
                          >
                            {ticket.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(ticket.code)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-none border border-[#0A0A0A] bg-[#FFFFFF] px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#0A0A0A] uppercase transition-colors hover:bg-[#0A0A0A] hover:text-[#FFFFFF]"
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
                            fill="#0A0A0A"
                          />
                        ))}
                      </svg>
                    </div>

                    {/* Details Grid */}
                    <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#666662] uppercase"
                          style={FONT_MONO}
                        >
                          Servicio
                        </dt>
                        <dd className="mt-1 text-[14px] text-[#0A0A0A]">
                          {ticket.service.name}
                        </dd>
                        <dd
                          className="text-[11px] tabular-nums text-[#666662]"
                          style={FONT_MONO}
                        >
                          {ticket.service.durationMin} min
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#666662] uppercase"
                          style={FONT_MONO}
                        >
                          Especialista
                        </dt>
                        <dd className="mt-1 text-[14px] text-[#0A0A0A]">
                          {ticket.barber.name}
                        </dd>
                        <dd
                          className="text-[11px] text-[#666662]"
                          style={FONT_MONO}
                        >
                          {ticket.barber.chair}
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#666662] uppercase"
                          style={FONT_MONO}
                        >
                          Fecha y hora
                        </dt>
                        <dd
                          className="mt-1 text-[13.5px] tabular-nums text-[#0A0A0A]"
                          style={FONT_MONO}
                        >
                          {formatIsoDateEs(ticket.dateIso)}
                        </dd>
                        <dd
                          className="text-[11px] tabular-nums text-[#666662]"
                          style={FONT_MONO}
                        >
                          {ticket.time} h
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#666662] uppercase"
                          style={FONT_MONO}
                        >
                          Contacto
                        </dt>
                        <dd
                          className="mt-1 text-[13.5px] tabular-nums text-[#0A0A0A]"
                          style={FONT_MONO}
                        >
                          {ticket.clientPhone}
                        </dd>
                      </div>
                      <div className="sm:col-span-2 md:col-span-1">
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#666662] uppercase"
                          style={FONT_MONO}
                        >
                          Sede
                        </dt>
                        <dd className="mt-1 text-[13px] text-[#0A0A0A]">
                          Av. Gral. Trinidad Morán 498, Lince
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#666662] uppercase"
                          style={FONT_MONO}
                        >
                          Total a pagar
                        </dt>
                        <dd
                          className="mt-1 text-2xl font-medium tabular-nums text-[#0A0A0A]"
                          style={FONT_MONO}
                        >
                          S/ {ticket.service.price}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-8 flex flex-col gap-3 border-t border-[#E5E5E2] pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[12.5px] text-[#666662]">
                        Presenta este código en recepción al llegar al estudio.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetBooking}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-none border border-[#0A0A0A] bg-[#FFFFFF] px-5 py-2.5 text-[11px] tracking-[0.18em] text-[#0A0A0A] uppercase transition-colors hover:bg-[#0A0A0A] hover:text-[#FFFFFF]"
                        style={FONT_MONO}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Modificar o agendar nueva cita</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleBookingSubmit}
                    noValidate
                    className="space-y-9 bg-[#FFFFFF]"
                  >
                    {/* 1. Service */}
                    <div>
                      <label
                        htmlFor="cirujanos-service-select"
                        className="block text-[10px] tracking-[0.22em] text-[#666662] uppercase"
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
                          className="w-full cursor-pointer appearance-none rounded-none border-0 border-b border-[#0A0A0A] bg-transparent py-3 pr-10 text-[15px] text-[#0A0A0A] focus:outline-none"
                        >
                          {CATEGORIES.map((category) => (
                            <optgroup
                              key={category}
                              label={category}
                              className="bg-[#FFFFFF] text-[#0A0A0A]"
                            >
                              {SERVICES.filter(
                                (s) => s.category === category,
                              ).map((service) => (
                                <option
                                  key={service.id}
                                  value={service.id}
                                  className="bg-[#FFFFFF] text-[#0A0A0A]"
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
                          className="pointer-events-none absolute right-1 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0A0A0A]"
                        />
                      </div>
                    </div>

                    {/* 2. Barber Selection */}
                    <fieldset>
                      <legend
                        className="text-[10px] tracking-[0.22em] text-[#666662] uppercase"
                        style={FONT_MONO}
                      >
                        02 / Barbero
                      </legend>
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {BARBERS.map((barber) => {
                          const isActive = selectedBarberId === barber.id;
                          return (
                            <button
                              key={barber.id}
                              type="button"
                              onClick={() => setSelectedBarberId(barber.id)}
                              aria-pressed={isActive}
                              className={`cursor-pointer rounded-none border p-4 text-left transition-colors ${
                                isActive
                                  ? "border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]"
                                  : "border-[#E5E5E2] bg-[#FFFFFF] text-[#0A0A0A] hover:border-[#0A0A0A]"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className={`text-[10px] tabular-nums tracking-[0.16em] uppercase ${
                                    isActive
                                      ? "text-[#E5E5E2]"
                                      : "text-[#666662]"
                                  }`}
                                  style={FONT_MONO}
                                >
                                  {barber.chair}
                                </span>
                                {isActive && (
                                  <Check
                                    className="h-3.5 w-3.5 text-[#FFFFFF]"
                                    aria-hidden="true"
                                  />
                                )}
                              </div>
                              <p
                                className={`mt-2 text-lg font-light tracking-[-0.02em] ${
                                  isActive ? "text-[#FFFFFF]" : "text-[#0A0A0A]"
                                }`}
                                style={FONT_DISPLAY}
                              >
                                {barber.name}
                              </p>
                              <p
                                className={`mt-1 text-[11.5px] leading-snug ${
                                  isActive
                                    ? "text-[#E5E5E2]"
                                    : "text-[#666662]"
                                }`}
                              >
                                {barber.specialty}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* 3. Date & Time Slots */}
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <label
                          htmlFor="cirujanos-date-input"
                          className="block text-[10px] tracking-[0.22em] text-[#666662] uppercase"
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
                          className="mt-2.5 w-full rounded-none border-0 border-b border-[#0A0A0A] bg-transparent py-3 text-[13.5px] tabular-nums text-[#0A0A0A] [color-scheme:light] focus:outline-none"
                          style={FONT_MONO}
                        />
                      </div>

                      <fieldset className="sm:col-span-7">
                        <legend
                          className="text-[10px] tracking-[0.22em] text-[#666662] uppercase"
                          style={FONT_MONO}
                        >
                          04 / Horario disponible
                        </legend>
                        <div className="mt-3 grid grid-cols-3 gap-2">
                          {TIME_SLOTS.map((slot) => {
                            const isActive = selectedTime === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setSelectedTime(slot)}
                                aria-pressed={isActive}
                                className={`cursor-pointer rounded-none border py-2.5 text-[12px] tabular-nums tracking-[0.08em] transition-colors ${
                                  isActive
                                    ? "border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]"
                                    : "border-[#E5E5E2] bg-[#FFFFFF] text-[#0A0A0A] hover:border-[#0A0A0A]"
                                }`}
                                style={FONT_MONO}
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                    </div>

                    {/* 4. Client Details (Bottom-border Inputs) */}
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="cirujanos-client-name"
                          className="block text-[10px] tracking-[0.22em] text-[#666662] uppercase"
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
                          className="mt-2.5 w-full rounded-none border-0 border-b border-[#0A0A0A] bg-transparent py-3 text-[14.5px] text-[#0A0A0A] placeholder:text-[#666662] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="cirujanos-client-phone"
                          className="block text-[10px] tracking-[0.22em] text-[#666662] uppercase"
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
                          className="mt-2.5 w-full rounded-none border-0 border-b border-[#0A0A0A] bg-transparent py-3 text-[14.5px] tabular-nums text-[#0A0A0A] placeholder:text-[#666662] focus:outline-none"
                          style={FONT_MONO}
                        />
                      </div>
                    </div>

                    {formError && (
                      <p
                        role="alert"
                        className="border-l-2 border-[#0A0A0A] bg-[#F4F4F2] px-4 py-3 text-[13px] text-[#0A0A0A]"
                      >
                        {formError}
                      </p>
                    )}

                    <div className="flex flex-col gap-4 border-t border-[#E5E5E2] pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <p
                        className="text-[11px] tracking-[0.06em] text-[#666662]"
                        style={FONT_MONO}
                      >
                        Sin cargo adelantado · Cancelación libre hasta 4 h antes
                      </p>
                      <button
                        type="submit"
                        className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-none border border-[#0A0A0A] bg-[#0A0A0A] px-8 py-3.5 text-[11px] tracking-[0.2em] text-[#FFFFFF] uppercase transition-colors hover:bg-[#FFFFFF] hover:text-[#0A0A0A]"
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

      {/* Inverted Monochrome Colophon Footer (pb-24 clears ShowcaseFloatingBar) */}
      <footer className="bg-[#0A0A0A] pb-24 pt-16 text-[#FFFFFF]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 border-b border-[#FFFFFF]/20 pb-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <p
                className="text-2xl font-light tracking-[0.26em] text-[#FFFFFF] uppercase"
                style={FONT_DISPLAY}
              >
                CIRUJANOS
              </p>
              <p
                className="mt-2 text-[10px] tracking-[0.22em] text-[#E5E5E2] uppercase"
                style={FONT_MONO}
              >
                Barber Studio · Lince, Lima
              </p>
              <p className="mt-5 max-w-sm text-[13.5px] leading-relaxed text-[#E5E5E2]">
                Cortes clásicos de tijera, fade contemporáneo y afeitado
                tradicional con toalla caliente. Exclusivamente con cita previa.
              </p>
            </div>

            <div className="md:col-span-4">
              <p
                className="text-[10px] tracking-[0.22em] text-[#E5E5E2] uppercase"
                style={FONT_MONO}
              >
                Ubicación &amp; Contacto
              </p>
              <address className="mt-4 space-y-2.5 not-italic text-[13.5px] text-[#FFFFFF]">
                <p className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFFFFF]"
                    aria-hidden="true"
                  />
                  <span>
                    Av. Gral. Trinidad Morán 498, Lince, Lima
                    <span className="block text-[12px] text-[#E5E5E2]">
                      A dos cuadras del Parque Castilla
                    </span>
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone
                    className="h-3.5 w-3.5 shrink-0 text-[#FFFFFF]"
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
                className="text-[10px] tracking-[0.22em] text-[#E5E5E2] uppercase"
                style={FONT_MONO}
              >
                Horario
              </p>
              <ul className="mt-4 space-y-2 text-[13px] text-[#FFFFFF]">
                <li className="flex justify-between gap-4 border-b border-[#FFFFFF]/15 pb-2">
                  <span>Mar – Sáb</span>
                  <span style={FONT_MONO} className="text-[12px] tabular-nums">
                    10:00 – 20:00
                  </span>
                </li>
                <li className="flex justify-between gap-4 pb-1 text-[#E5E5E2]">
                  <span>Dom – Lun</span>
                  <span style={FONT_MONO} className="text-[12px]">
                    Cerrado
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-7 text-[11px] text-[#E5E5E2] sm:flex-row sm:items-center sm:justify-between">
            <p style={FONT_MONO}>© CIRUJANOS BARBER STUDIO · LINCE, LIMA</p>
            <p className="tracking-[0.04em]">
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default CirujanosBarberSite;
