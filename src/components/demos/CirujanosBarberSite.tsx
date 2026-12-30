"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  MapPin,
  Menu,
  Phone,
  RotateCcw,
  Scissors,
  X,
} from "lucide-react";

const FONT_DISPLAY: React.CSSProperties = {
  fontFamily: "var(--font-instrument), Georgia, serif",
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
  diagram: "side-part" | "taper-fade" | "pompadour" | "skin-fade" | "square-beard" | "natural-jaw";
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
    visagismoNote: "Equilibra frentes amplias y suaviza ángulos laterales mediante peso controlado.",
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
    visagismoNote: "La altura del desvanecido se calibra según la línea del hueso occipital y la sien.",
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
    visagismoNote: "Mapeo completo en tres tercios faciales para definir altura de raya y largo superior.",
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
    visagismoNote: "Mantiene la geometría original del corte sin recortar altura ni textura.",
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
    visagismoNote: "Ajusta simetría entre ambos lados y define la altura exacta sobre la nuez.",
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
    visagismoNote: "Evalúa la dirección de remolinos en cuello para evitar irritación o vello encarnado.",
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
    visagismoNote: "Conserva el largo frontal reduciendo peso lateral bajo los pómulos.",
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
    visagismoNote: "Conecta patilla, gradación lateral y línea mandibular como una sola pieza.",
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
    visagismoNote: "Prioriza texturas ligeras que liberan tensión y dan volumen real sin pesadez.",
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
    visagismoNote: "Diseño total de perfil lateral, línea frontal y textura de acabado fotográfico.",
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
    summary: "Ideal para rostros ovalados y rectangulares. Mantiene autoridad sin rigidez.",
  },
  {
    id: "look-02",
    plate: "LÁMINA 02",
    category: "Fade",
    title: "Taper Fade Arquitectónico",
    subtitle: "Contracción sobria en patillas y nuca conservando silueta llena.",
    diagram: "taper-fade",
    linkedServiceId: "fade-contemporaneo",
    notes: [
      { label: "Plano", value: "0.5–4.5 mm local" },
      { label: "Tensión", value: "Patilla media" },
      { label: "Ciclo", value: "Cada 2–3 sem." },
    ],
    summary: "Resuelve crecimiento denso alrededor del oído sin exponer en exceso el lateral.",
  },
  {
    id: "look-03",
    plate: "LÁMINA 03",
    category: "Clásico",
    title: "Pompadour de Eje Medio",
    subtitle: "Elevación frontal mesurada con contorno nucal desvanecido a mano.",
    diagram: "pompadour",
    linkedServiceId: "corte-visagismo",
    notes: [
      { label: "Frente", value: "5.5–7.0 cm" },
      { label: "Acabado", value: "Satinado seco" },
      { label: "Ciclo", value: "Cada 3–4 sem." },
    ],
    summary: "Alarga verticalmente rostros redondos con volumen limpio y cero efecto acartonado.",
  },
  {
    id: "look-04",
    plate: "LÁMINA 04",
    category: "Fade",
    title: "Skin Fade de Transición Corta",
    subtitle: "Gradación precisa desde piel hasta estructura media sin marcas.",
    diagram: "skin-fade",
    linkedServiceId: "fade-contemporaneo",
    notes: [
      { label: "Base", value: "Navaja / 0.0 mm" },
      { label: "Eje", value: "Arco occipital" },
      { label: "Ciclo", value: "Cada 2 sem." },
    ],
    summary: "Lectura geométrica nítida. Diseñado para clima húmedo y bajo tiempo de peinado.",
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
    summary: "Aporta estructura firme a mandíbulas suaves respetando la densidad real del vello.",
  },
  {
    id: "look-06",
    plate: "LÁMINA 06",
    category: "Barba",
    title: "Perfilado Natural de Mandíbula",
    subtitle: "Caída limpia en dos planos con desconexión controlada bajo la oreja.",
    diagram: "natural-jaw",
    linkedServiceId: "ritual-completo",
    notes: [
      { label: "Cuello", value: "2 dedos sobre eje" },
      { label: "Textura", value: "Aceite seco mate" },
      { label: "Ciclo", value: "Cada 2 sem." },
    ],
    summary: "Orden quirúrgico sin parecer artificial. Se integra a cortes clásicos o taper.",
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
  const suffix = ((hash >>> 0) % 46656).toString(36).toUpperCase().padStart(3, "0");
  return `CIR-${cleanCode}-${barberInitials}-${datePart}-${timePart}-${suffix}`;
}

function buildBarcodeBars(code: string): readonly { x: number; w: number; h: number }[] {
  const bars: { x: number; w: number; h: number }[] = [];
  let cursor = 0;
  for (let i = 0; i < 44; i += 1) {
    const ch = code.charCodeAt(i % code.length);
    const width = ((ch + i * 7) % 3) === 0 ? 3 : ((ch + i) % 2 === 0 ? 2 : 1);
    const gap = (ch + i * 3) % 2 === 0 ? 2 : 3;
    const height = i % 9 === 0 ? 30 : 24;
    bars.push({ x: cursor, w: width, h: height });
    cursor += width + gap;
    if (cursor > 196) break;
  }
  return bars;
}

function ProportionDiagram({ variant }: { variant: LookbookItem["diagram"] }) {
  const specs: Record<
    LookbookItem["diagram"],
    {
      index: string;
      axis: string;
      primaryMetric: string;
      metricLabel: string;
      zones: readonly { label: string; mm: string; pct: number; tone: string }[];
    }
  > = {
    "side-part": {
      index: "SPEC · 01",
      axis: "EJE 70 / 30",
      primaryMetric: "18 mm",
      metricLabel: "Coronilla a lateral",
      zones: [
        { label: "Nuca", mm: "3 mm", pct: 22, tone: "#3E3B35" },
        { label: "Lateral", mm: "9 mm", pct: 52, tone: "#7A623E" },
        { label: "Superior", mm: "18 mm", pct: 92, tone: "#B08D57" },
      ],
    },
    "taper-fade": {
      index: "SPEC · 02",
      axis: "SIEN / NUCA",
      primaryMetric: "0.5 mm",
      metricLabel: "Degradado localizado",
      zones: [
        { label: "Sien", mm: "0.5 mm", pct: 18, tone: "#B08D57" },
        { label: "Transición", mm: "3 mm", pct: 46, tone: "#7A623E" },
        { label: "Volumen", mm: "14 mm", pct: 84, tone: "#F2EFE9" },
      ],
    },
    pompadour: {
      index: "SPEC · 03",
      axis: "ÁNGULO 22°",
      primaryMetric: "6.5 cm",
      metricLabel: "Elevación frontal",
      zones: [
        { label: "Perímetro", mm: "4 mm", pct: 24, tone: "#4D4841" },
        { label: "Anclaje", mm: "22 mm", pct: 58, tone: "#7A623E" },
        { label: "Cresta", mm: "65 mm", pct: 96, tone: "#B08D57" },
      ],
    },
    "skin-fade": {
      index: "SPEC · 04",
      axis: "Z-1 / Z-2 / Z-3",
      primaryMetric: "0.0 mm",
      metricLabel: "Fundido a piel",
      zones: [
        { label: "Z-1 Piel", mm: "0.0 mm", pct: 10, tone: "#2A2927" },
        { label: "Z-2 Media", mm: "1.5 mm", pct: 38, tone: "#7A623E" },
        { label: "Z-3 Alta", mm: "6.0 mm", pct: 78, tone: "#B08D57" },
      ],
    },
    "square-beard": {
      index: "SPEC · 05",
      axis: "LÍNEA 90°",
      primaryMetric: "12 mm",
      metricLabel: "Arquitectura mandibular",
      zones: [
        { label: "Mejilla", mm: "3 mm", pct: 28, tone: "#4D4841" },
        { label: "Ángulo", mm: "9 mm", pct: 68, tone: "#B08D57" },
        { label: "Mentón", mm: "12 mm", pct: 88, tone: "#F2EFE9" },
      ],
    },
    "natural-jaw": {
      index: "SPEC · 06",
      axis: "PL.1 / PL.2",
      primaryMetric: "+2 D",
      metricLabel: "Contorno de crecimiento",
      zones: [
        { label: "Cuello", mm: "0.5 mm", pct: 20, tone: "#4D4841" },
        { label: "PL.1", mm: "4 mm", pct: 48, tone: "#7A623E" },
        { label: "PL.2", mm: "8 mm", pct: 74, tone: "#B08D57" },
      ],
    },
  };

  const spec = specs[variant];

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between bg-[#141312] p-3.5"
      aria-hidden="true"
    >
      <span className="pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 border-t border-l border-[#B08D57]/60" />
      <span className="pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 border-t border-r border-[#B08D57]/60" />
      <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 border-b border-l border-[#B08D57]/60" />
      <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2 w-2 border-b border-r border-[#B08D57]/60" />

      <div className="flex items-start justify-between gap-2 border-b border-[#2A2927] pb-2">
        <div>
          <p className="text-[8.5px] tracking-[0.2em] text-[#8F897D] uppercase" style={FONT_MONO}>
            {spec.index}
          </p>
          <p className="mt-0.5 text-[9.5px] tracking-[0.14em] text-[#B08D57] uppercase" style={FONT_MONO}>
            {spec.axis}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[22px] leading-none font-normal italic text-[#F2EFE9]" style={FONT_DISPLAY}>
            {spec.primaryMetric}
          </p>
          <p className="mt-0.5 text-[8.5px] text-[#8F897D]" style={FONT_MONO}>
            {spec.metricLabel}
          </p>
        </div>
      </div>

      <div className="mt-2 space-y-2">
        {spec.zones.map((zone) => (
          <div key={zone.label} className="grid grid-cols-[54px_1fr_38px] items-center gap-2">
            <span className="truncate text-[8.5px] tracking-[0.1em] text-[#A8A297] uppercase" style={FONT_MONO}>
              {zone.label}
            </span>
            <div className="relative h-[5px] bg-[#242320]">
              <div
                className="absolute inset-y-0 left-0"
                style={{ width: `${zone.pct}%`, backgroundColor: zone.tone }}
              />
            </div>
            <span className="text-right text-[8.5px] tabular-nums text-[#E3DED5]" style={FONT_MONO}>
              {zone.mm}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-[#2A2927] pt-1.5">
        {Array.from({ length: 13 }).map((_, idx) => (
          <span
            key={idx}
            className="w-px bg-[#4D4841]"
            style={{ height: idx % 4 === 0 ? "6px" : "3px" }}
          />
        ))}
      </div>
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
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>("Cortes");
  const [selectedServiceId, setSelectedServiceId] = useState<string>("corte-clasico");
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
    () => SERVICES.find((service) => service.id === selectedServiceId) ?? SERVICES[0],
    [selectedServiceId],
  );

  const selectedBarber = useMemo(
    () => BARBERS.find((barber) => barber.id === selectedBarberId) ?? BARBERS[0],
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
      setFormError("Ingresa un teléfono o WhatsApp válido (mínimo 7 dígitos).");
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
      className="relative min-h-screen w-full overflow-x-clip bg-[#141414] text-[#F2EFE9] selection:bg-[#B08D57] selection:text-[#141414]"
      style={FONT_BODY}
    >
      {/* Subtle tactile film grain overlay scoped strictly to the studio canvas */}
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none absolute inset-0 z-10 opacity-[0.04]"
      />

      {/* Sticky Editorial Header */}
      <header className="sticky top-0 z-30 border-b border-[#2A2927] bg-[#141414]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("inicio");
            }}
            className="flex items-baseline gap-2.5 whitespace-nowrap focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B08D57]"
          >
            <span
              className="text-lg tracking-[0.22em] text-[#F2EFE9] uppercase sm:text-xl"
              style={FONT_DISPLAY}
            >
              CIRUJANOS
            </span>
            <span
              className="hidden text-[10px] tracking-[0.2em] text-[#B08D57] uppercase sm:inline"
              style={FONT_MONO}
            >
              BARBER STUDIO
            </span>
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-8 md:flex"
          >
            <a
              href="#estudio"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("estudio");
              }}
              className="text-[11px] tracking-[0.18em] text-[#B5AEA2] uppercase transition-colors hover:text-[#F2EFE9]"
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
              className="text-[11px] tracking-[0.18em] text-[#B5AEA2] uppercase transition-colors hover:text-[#F2EFE9]"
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
              className="text-[11px] tracking-[0.18em] text-[#B5AEA2] uppercase transition-colors hover:text-[#F2EFE9]"
              style={FONT_MONO}
            >
              Lookbook
            </a>
            <a
              href="#reserva"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("reserva");
              }}
              className="text-[11px] tracking-[0.18em] text-[#B5AEA2] uppercase transition-colors hover:text-[#F2EFE9]"
              style={FONT_MONO}
            >
              Reserva
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection("reserva")}
              className="hidden cursor-pointer border border-[#B08D57] bg-[#B08D57] px-4 py-2 text-[11px] font-medium tracking-[0.18em] text-[#141414] uppercase transition-colors hover:bg-transparent hover:text-[#F2EFE9] sm:inline-flex"
              style={FONT_MONO}
            >
              RESERVAR CITA
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="cirujanos-mobile-menu"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#2A2927] text-[#F2EFE9] transition-colors hover:border-[#B08D57] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            id="cirujanos-mobile-menu"
            className="border-t border-[#2A2927] bg-[#141414] px-5 py-6 md:hidden"
          >
            <nav aria-label="Menú móvil" className="flex flex-col">
              {[
                { id: "estudio", index: "01", label: "Estudio" },
                { id: "servicios", index: "02", label: "Servicios & Visagismo" },
                { id: "lookbook", index: "03", label: "Lookbook" },
                { id: "reserva", index: "04", label: "Reserva Privada" },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="flex cursor-pointer items-center justify-between border-b border-[#2A2927] py-4 text-left text-[#F2EFE9] transition-colors hover:text-[#B08D57]"
                >
                  <span className="text-2xl italic" style={FONT_DISPLAY}>
                    {link.label}
                  </span>
                  <span className="text-[11px] tracking-[0.16em] text-[#B08D57]" style={FONT_MONO}>
                    {link.index}
                  </span>
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => scrollToSection("reserva")}
              className="mt-6 w-full cursor-pointer border border-[#B08D57] bg-[#B08D57] py-3.5 text-[11px] font-medium tracking-[0.2em] text-[#141414] uppercase"
              style={FONT_MONO}
            >
              RESERVAR CITA
            </button>
            <p className="mt-4 text-[11px] tracking-[0.12em] text-[#9C968A]" style={FONT_MONO}>
              Av. Gral. Trinidad Morán 498, Lince
            </p>
          </div>
        )}
      </header>

      <main className="relative z-20">
        {/* SECTION 1 — FULL-BLEED DARK EDITORIAL HERO */}
        <section
          id="inicio"
          className="relative flex min-h-[max(600px,calc(100svh-4rem))] flex-col justify-between overflow-hidden border-b border-[#2A2927]"
        >
          {/* Full-bleed monochrome photograph */}
          <img
            src={HERO_IMAGE}
            alt="Sillón de cuero clásico, tijeras japonesas, navaja libre y brocha en Cirujanos Barber Studio, Lince"
            className="absolute inset-0 h-full w-full object-cover object-[58%_45%] grayscale contrast-[1.08] brightness-[0.62]"
          />
          {/* Directional nocturnal scrims preserving right-side tools */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(95deg, rgba(20,20,20,0.94) 0%, rgba(20,20,20,0.78) 44%, rgba(20,20,20,0.34) 76%, rgba(20,20,20,0.52) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(20,20,20,0.42) 0%, rgba(20,20,20,0.08) 38%, rgba(20,20,20,0.94) 100%)",
            }}
          />

          <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
            <div className="max-w-3xl">
              <div className="mb-7 flex items-center gap-3.5">
                <span className="h-px w-8 bg-[#B08D57]" aria-hidden="true" />
                <span
                  className="text-[11px] tracking-[0.26em] text-[#B08D57] uppercase"
                  style={FONT_MONO}
                >
                  LINCE · PARQUE CASTILLA
                </span>
              </div>

              <h1
                className="text-[2.75rem] leading-[0.95] font-normal italic tracking-[-0.015em] text-[#F2EFE9] sm:text-6xl lg:text-[5.5rem]"
                style={FONT_DISPLAY}
              >
                Precisión de navaja, silencio de estudio
              </h1>

              <p className="mt-7 max-w-xl text-[15px] leading-relaxed text-[#D0CAC0] sm:text-base">
                Barbería boutique privada en Lima. Visagismo capilar, corte clásico de
                tijera, fade contemporáneo y rituales de barba con toalla caliente —
                siempre una silla a la vez.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection("reserva")}
                  className="inline-flex cursor-pointer items-center justify-center gap-3 border border-[#B08D57] bg-[#B08D57] px-7 py-3.5 text-[11px] font-medium tracking-[0.2em] text-[#141414] uppercase transition-colors hover:bg-[#F2EFE9] hover:border-[#F2EFE9]"
                  style={FONT_MONO}
                >
                  <span>Reservar cita privada</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("servicios")}
                  className="inline-flex cursor-pointer items-center justify-center gap-3 border border-[#F2EFE9]/35 bg-[#141414]/45 px-7 py-3.5 text-[11px] tracking-[0.2em] text-[#F2EFE9] uppercase backdrop-blur-[2px] transition-colors hover:border-[#F2EFE9] hover:bg-[#141414]/80"
                  style={FONT_MONO}
                >
                  <span>Explorar carta</span>
                  <ArrowDownRight className="h-3.5 w-3.5 text-[#B08D57]" />
                </button>
              </div>
            </div>
          </div>

          {/* Grounded bottom hero strip */}
          <div className="relative border-t border-[#2A2927]/90 bg-[#141414]/75 backdrop-blur-[2px]">
            <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#2A2927] px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 lg:px-12">
              <div className="py-3.5 sm:pr-6">
                <p
                  className="text-[10px] tracking-[0.2em] text-[#9C968A] uppercase"
                  style={FONT_MONO}
                >
                  Dirección
                </p>
                <p className="mt-0.5 text-[13px] text-[#F2EFE9]">
                  Av. Gral. Trinidad Morán 498, Lince
                </p>
              </div>
              <div className="py-3.5 sm:px-6">
                <p
                  className="text-[10px] tracking-[0.2em] text-[#9C968A] uppercase"
                  style={FONT_MONO}
                >
                  Horario de estudio
                </p>
                <p className="mt-0.5 text-[13px] text-[#F2EFE9]">
                  Mar – Sáb · 10:00 a 20:00
                </p>
              </div>
              <div className="py-3.5 sm:pl-6">
                <p
                  className="text-[10px] tracking-[0.2em] text-[#9C968A] uppercase"
                  style={FONT_MONO}
                >
                  Modalidad
                </p>
                <p className="mt-0.5 text-[13px] text-[#B08D57]">
                  Atención exclusiva con cita previa
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 — PHILOSOPHY / EL ESTUDIO */}
        <section
          id="estudio"
          className="scroll-mt-16 border-b border-[#2A2927] bg-[#141414]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <p
                  className="text-[11px] tracking-[0.24em] text-[#B08D57] uppercase"
                  style={FONT_MONO}
                >
                  01 — El Estudio
                </p>
                <h2
                  className="mt-4 text-4xl leading-[1.02] font-normal text-[#F2EFE9] sm:text-5xl"
                  style={FONT_DISPLAY}
                >
                  Un oficio que exige{" "}
                  <span className="italic text-[#B08D57]">tiempo y quietud.</span>
                </h2>
              </div>

              <div className="flex flex-col justify-end lg:col-span-7">
                <p className="max-w-2xl text-[16px] leading-[1.7] text-[#C8C2B7]">
                  A pasos del Parque Castilla, Cirujanos nace como antítesis de la
                  barbería de tránsito rápido. Sin televisores, sin turnos
                  encimados ni música estridente: cada reserva bloquea un sillón de
                  cuero clásico dedicado al diagnóstico craneal, la tijera japonesa y
                  el cuidado real de la piel.
                </p>
                <p className="mt-4 max-w-2xl text-[15px] leading-[1.7] text-[#9C968A]">
                  Trabajamos con hojas selladas de un solo uso, toallas de algodón
                  vaporizadas con eucalipto natural y fórmulas mate de bajo residuo
                  pensadas para el clima costero de Lima.
                </p>
              </div>
            </div>

            {/* 3 Key Specifications */}
            <div className="mt-16 grid grid-cols-1 border border-[#2A2927] sm:grid-cols-3">
              {[
                {
                  metric: "100%",
                  label: "Cita previa",
                  desc: "Cero filas y privacidad asegurada. Tu horario se respeta de principio a fin.",
                },
                {
                  metric: "45–75 min",
                  label: "Sesión",
                  desc: "Ejecución pausada en cada plano, lavado tibio y acabado limpio a navaja libre.",
                },
                {
                  metric: "Incluido",
                  label: "Visagismo",
                  desc: "Evaluación de proporción facial, remolinos y crecimiento en cada visita.",
                },
              ].map((spec, index) => (
                <div
                  key={spec.label}
                  className={`p-7 sm:p-9 ${
                    index !== 0 ? "border-t border-[#2A2927] sm:border-l sm:border-t-0" : ""
                  }`}
                >
                  <p
                    className="text-[10px] tracking-[0.22em] text-[#9C968A] uppercase"
                    style={FONT_MONO}
                  >
                    Spec 0{index + 1}
                  </p>
                  <p
                    className="mt-4 text-4xl leading-none font-normal italic text-[#F2EFE9] sm:text-5xl"
                    style={FONT_DISPLAY}
                  >
                    {spec.metric}
                  </p>
                  <p
                    className="mt-3 text-[12px] tracking-[0.18em] text-[#B08D57] uppercase"
                    style={FONT_MONO}
                  >
                    {spec.label}
                  </p>
                  <p className="mt-3 text-[14px] leading-relaxed text-[#A8A297]">
                    {spec.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3 — INTERACTIVE SERVICE & VISAGISMO SELECTOR */}
        <section
          id="servicios"
          className="scroll-mt-16 border-b border-[#2A2927] bg-[#171615]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p
                  className="text-[11px] tracking-[0.24em] text-[#B08D57] uppercase"
                  style={FONT_MONO}
                >
                  02 — Carta &amp; Visagismo
                </p>
                <h2
                  className="mt-4 text-4xl leading-[1.02] font-normal text-[#F2EFE9] sm:text-5xl"
                  style={FONT_DISPLAY}
                >
                  Servicios de <span className="italic">precisión.</span>
                </h2>
              </div>

              <p className="max-w-sm text-[14px] leading-relaxed text-[#9C968A]">
                Selecciona una categoría y haz clic en un servicio para inspeccionar
                su protocolo técnico y precargarlo en tu reserva.
              </p>
            </div>

            {/* Category Tabs */}
            <div
              role="tablist"
              aria-label="Categorías de servicio"
              className="mt-12 flex flex-wrap gap-0 border-b border-[#2A2927]"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                const count = SERVICES.filter((s) => s.category === category).length;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveCategory(category);
                      const firstInCat = SERVICES.find((s) => s.category === category);
                      if (
                        firstInCat &&
                        selectedService.category !== category
                      ) {
                        setSelectedServiceId(firstInCat.id);
                      }
                    }}
                    className={`relative mr-6 cursor-pointer border-b-2 pb-4 pt-2 text-[12px] tracking-[0.16em] uppercase transition-colors sm:mr-10 ${
                      isActive
                        ? "border-[#B08D57] text-[#F2EFE9]"
                        : "border-transparent text-[#8F897D] hover:text-[#D0CAC0]"
                    }`}
                    style={FONT_MONO}
                  >
                    <span>{category}</span>
                    <span className="ml-2 text-[10px] text-[#B08D57]">
                      0{count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Split Ledger: Clickable Rows + Technical Readout */}
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7">
                <div className="divide-y divide-[#2A2927] border-b border-t border-[#2A2927]">
                  {servicesInCategory.map((service) => {
                    const isSelected = service.id === selectedService.id;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => handleSelectService(service.id, false)}
                        aria-pressed={isSelected}
                        className={`group flex w-full cursor-pointer flex-col gap-3 px-4 py-5 text-left transition-colors sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-6 ${
                          isSelected
                            ? "border-l-2 border-l-[#B08D57] bg-[#1F1D1B]"
                            : "border-l-2 border-l-transparent bg-transparent hover:bg-[#1B1A18]"
                        }`}
                      >
                        <div className="min-w-0 flex-1 pr-2">
                          <div className="flex flex-wrap items-center gap-3">
                            <span
                              className="text-[10px] tracking-[0.18em] text-[#B08D57]"
                              style={FONT_MONO}
                            >
                              {service.code}
                            </span>
                            {isSelected && (
                              <span
                                className="inline-flex items-center gap-1 border border-[#B08D57]/60 px-1.5 py-0.5 text-[9px] tracking-[0.16em] text-[#B08D57] uppercase"
                                style={FONT_MONO}
                              >
                                <Check className="h-2.5 w-2.5" />
                                Activo en reserva
                              </span>
                            )}
                          </div>
                          <h3
                            className="mt-1.5 text-2xl leading-snug font-normal text-[#F2EFE9] sm:text-[1.65rem]"
                            style={FONT_DISPLAY}
                          >
                            {service.name}
                          </h3>
                          <p className="mt-1 text-[13.5px] leading-relaxed text-[#A8A297]">
                            {service.shortDesc}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-baseline justify-between gap-6 border-t border-[#2A2927]/70 pt-3 sm:flex-col sm:items-end sm:gap-1 sm:border-t-0 sm:pt-0">
                          <span
                            className="text-xl tracking-tight text-[#F2EFE9]"
                            style={FONT_MONO}
                          >
                            S/ {service.price}
                          </span>
                          <span
                            className="text-[11px] tracking-[0.12em] text-[#9C968A]"
                            style={FONT_MONO}
                          >
                            {service.durationMin} min
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sticky Selected Service Technical Detail Panel */}
              <aside
                aria-label="Detalle técnico del servicio seleccionado"
                className="lg:col-span-5"
              >
                <div className="border border-[#2A2927] bg-[#141414] p-6 sm:p-8 lg:sticky lg:top-24">
                  <div className="flex items-center justify-between border-b border-[#2A2927] pb-4">
                    <span
                      className="text-[10px] tracking-[0.22em] text-[#B08D57] uppercase"
                      style={FONT_MONO}
                    >
                      Ficha · {selectedService.code}
                    </span>
                    <span
                      className="text-[10px] tracking-[0.18em] text-[#9C968A] uppercase"
                      style={FONT_MONO}
                    >
                      {selectedService.category}
                    </span>
                  </div>

                  <h3
                    className="mt-6 text-3xl leading-[1.08] font-normal italic text-[#F2EFE9]"
                    style={FONT_DISPLAY}
                  >
                    {selectedService.name}
                  </h3>

                  <p className="mt-4 text-[14px] leading-[1.7] text-[#C8C2B7]">
                    {selectedService.fullDesc}
                  </p>

                  <div className="mt-6 border-l border-[#B08D57] pl-4">
                    <p
                      className="text-[10px] tracking-[0.18em] text-[#B08D57] uppercase"
                      style={FONT_MONO}
                    >
                      Criterio de visagismo
                    </p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#A8A297]">
                      {selectedService.visagismoNote}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[#2A2927] pt-5">
                    <p
                      className="text-[10px] tracking-[0.18em] text-[#9C968A] uppercase"
                      style={FONT_MONO}
                    >
                      Secuencia en sillón
                    </p>
                    <ol className="mt-3 space-y-2.5">
                      {selectedService.steps.map((step, idx) => (
                        <li key={step} className="flex gap-3 text-[13px] text-[#D0CAC0]">
                          <span
                            className="shrink-0 pt-0.5 text-[10px] text-[#B08D57]"
                            style={FONT_MONO}
                          >
                            0{idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="mt-7 flex items-end justify-between border-t border-[#2A2927] pt-5">
                    <div>
                      <p
                        className="text-[10px] tracking-[0.18em] text-[#9C968A] uppercase"
                        style={FONT_MONO}
                      >
                        Inversión · {selectedService.durationMin} min
                      </p>
                      <p
                        className="mt-1 text-2xl font-medium text-[#F2EFE9]"
                        style={FONT_MONO}
                      >
                        S/ {selectedService.price}
                      </p>
                    </div>
                    <p
                      className="max-w-[140px] text-right text-[10px] leading-snug tracking-[0.1em] text-[#9C968A]"
                      style={FONT_MONO}
                    >
                      {selectedService.idealFor}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToSection("reserva")}
                    className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2.5 border border-[#B08D57] bg-[#B08D57] py-3.5 text-[11px] font-medium tracking-[0.2em] text-[#141414] uppercase transition-colors hover:bg-[#F2EFE9] hover:border-[#F2EFE9]"
                    style={FONT_MONO}
                  >
                    <span>Agendar este servicio</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* SECTION 4 — INTERACTIVE LOOKBOOK FILTER */}
        <section
          id="lookbook"
          className="scroll-mt-16 border-b border-[#2A2927] bg-[#141414]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p
                  className="text-[11px] tracking-[0.24em] text-[#B08D57] uppercase"
                  style={FONT_MONO}
                >
                  03 — Lookbook &amp; Proporciones
                </p>
                <h2
                  className="mt-4 text-4xl leading-[1.02] font-normal text-[#F2EFE9] sm:text-5xl"
                  style={FONT_DISPLAY}
                >
                  Láminas de <span className="italic">arquitectura capilar.</span>
                </h2>
              </div>

              {/* Filter Bar */}
              <div
                role="tablist"
                aria-label="Filtrar lookbook por estilo"
                className="flex flex-wrap border border-[#2A2927]"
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
                      className={`cursor-pointer px-4 py-2.5 text-[11px] tracking-[0.16em] uppercase transition-colors ${
                        idx !== 0 ? "border-l border-[#2A2927]" : ""
                      } ${
                        isActive
                          ? "bg-[#F2EFE9] text-[#141414]"
                          : "bg-transparent text-[#A8A297] hover:bg-[#1C1B19] hover:text-[#F2EFE9]"
                      }`}
                      style={FONT_MONO}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sharp Editorial Grid with 1px hairline seams */}
            <div className="mt-12 grid grid-cols-1 gap-px border border-[#2A2927] bg-[#2A2927] md:grid-cols-2 lg:grid-cols-3">
              {filteredLookbook.map((item) => (
                <article
                  key={item.id}
                  className="flex h-full flex-col justify-between bg-[#141414] p-6 transition-colors hover:bg-[#181716]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-[10px] tracking-[0.2em] text-[#9C968A] uppercase"
                        style={FONT_MONO}
                      >
                        {item.plate}
                      </span>
                      <span
                        className="border border-[#2A2927] px-2 py-0.5 text-[9px] tracking-[0.18em] text-[#B08D57] uppercase"
                        style={FONT_MONO}
                      >
                        {item.category}
                      </span>
                    </div>

                    {/* Geometric Proportion Diagram */}
                    <div className="mt-5 aspect-[280/160] w-full border border-[#2A2927] bg-[#171615] p-2">
                      <ProportionDiagram variant={item.diagram} />
                    </div>

                    <h3
                      className="mt-5 text-[1.75rem] leading-[1.08] font-normal italic text-[#F2EFE9]"
                      style={FONT_DISPLAY}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#A8A297]">
                      {item.subtitle}
                    </p>

                    <dl className="mt-5 grid grid-cols-3 gap-2 border-y border-[#2A2927] py-3">
                      {item.notes.map((note) => (
                        <div key={note.label}>
                          <dt
                            className="text-[9px] tracking-[0.14em] text-[#8F897D] uppercase"
                            style={FONT_MONO}
                          >
                            {note.label}
                          </dt>
                          <dd
                            className="mt-1 text-[10.5px] leading-tight text-[#E3DED5]"
                            style={FONT_MONO}
                          >
                            {note.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <p className="mt-4 text-[12.5px] leading-relaxed text-[#9C968A]">
                      {item.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectService(item.linkedServiceId, true)}
                    className="mt-6 inline-flex cursor-pointer items-center justify-between border-t border-[#2A2927] pt-4 text-[10.5px] tracking-[0.18em] text-[#B08D57] uppercase transition-colors hover:text-[#F2EFE9]"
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

        {/* SECTION 5 — INTERACTIVE APPOINTMENT BOOKING FORM */}
        <section
          id="reserva"
          className="scroll-mt-16 border-b border-[#2A2927] bg-[#171615]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
            <div className="mb-12">
              <p
                className="text-[11px] tracking-[0.24em] text-[#B08D57] uppercase"
                style={FONT_MONO}
              >
                04 — Reserva Privada
              </p>
              <h2
                className="mt-4 text-4xl leading-[1.02] font-normal text-[#F2EFE9] sm:text-5xl"
                style={FONT_DISPLAY}
              >
                Agenda tu <span className="italic">sillón.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Rail: Live Booking Ledger */}
              <div className="lg:col-span-4">
                <div className="border border-[#2A2927] bg-[#141414] p-6 sm:p-7">
                  <div className="flex items-center justify-between border-b border-[#2A2927] pb-4">
                    <span
                      className="text-[10px] tracking-[0.2em] text-[#B08D57] uppercase"
                      style={FONT_MONO}
                    >
                      Resumen de sesión
                    </span>
                    <Scissors className="h-3.5 w-3.5 text-[#B08D57]" />
                  </div>

                  <dl className="mt-5 space-y-4">
                    <div className="flex items-start justify-between gap-4 border-b border-[#2A2927]/70 pb-3.5">
                      <dt
                        className="text-[10px] tracking-[0.16em] text-[#9C968A] uppercase"
                        style={FONT_MONO}
                      >
                        Servicio
                      </dt>
                      <dd className="text-right text-[13.5px] text-[#F2EFE9]">
                        <span className="block">{selectedService.name}</span>
                        <span
                          className="mt-0.5 block text-[10px] text-[#B08D57]"
                          style={FONT_MONO}
                        >
                          {selectedService.code} · {selectedService.durationMin} min
                        </span>
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-b border-[#2A2927]/70 pb-3.5">
                      <dt
                        className="text-[10px] tracking-[0.16em] text-[#9C968A] uppercase"
                        style={FONT_MONO}
                      >
                        Barbero
                      </dt>
                      <dd className="text-right text-[13.5px] text-[#F2EFE9]">
                        {selectedBarber.name}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-b border-[#2A2927]/70 pb-3.5">
                      <dt
                        className="text-[10px] tracking-[0.16em] text-[#9C968A] uppercase"
                        style={FONT_MONO}
                      >
                        Fecha
                      </dt>
                      <dd
                        className="text-right text-[12.5px] text-[#F2EFE9]"
                        style={FONT_MONO}
                      >
                        {formatIsoDateEs(selectedDate)}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-b border-[#2A2927]/70 pb-3.5">
                      <dt
                        className="text-[10px] tracking-[0.16em] text-[#9C968A] uppercase"
                        style={FONT_MONO}
                      >
                        Hora
                      </dt>
                      <dd
                        className="text-right text-[12.5px] text-[#F2EFE9]"
                        style={FONT_MONO}
                      >
                        {selectedTime} h
                      </dd>
                    </div>

                    <div className="flex items-baseline justify-between pt-2">
                      <dt
                        className="text-[10px] tracking-[0.2em] text-[#9C968A] uppercase"
                        style={FONT_MONO}
                      >
                        Total en estudio
                      </dt>
                      <dd
                        className="text-2xl font-medium text-[#B08D57]"
                        style={FONT_MONO}
                      >
                        S/ {selectedService.price}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 border-t border-[#2A2927] pt-5 text-[12px] leading-relaxed text-[#9C968A]">
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B08D57]" />
                      <span>Av. Gral. Trinidad Morán 498, Lince · cerca del Parque Castilla</span>
                    </p>
                    <p className="mt-2.5 flex items-start gap-2">
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B08D57]" />
                      <span>Tolerancia de 10 minutos. El pago se realiza en recepción al finalizar.</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Panel: Booking Form or Digital Ticket */}
              <div className="lg:col-span-8">
                {ticket ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="relative border border-[#B08D57] bg-[#141414] p-6 sm:p-10"
                  >
                    {/* Crisp drafting corner brackets */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-px -top-px h-3 w-3 border-l-2 border-t-2 border-[#F2EFE9]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-px -top-px h-3 w-3 border-r-2 border-t-2 border-[#F2EFE9]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-[#F2EFE9]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-[#F2EFE9]"
                    />

                    <div className="flex flex-col gap-4 border-b border-[#2A2927] pb-6 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p
                          className="inline-flex items-center gap-2 text-[10px] tracking-[0.22em] text-[#B08D57] uppercase"
                          style={FONT_MONO}
                        >
                          <Check className="h-3.5 w-3.5" />
                          Turno confirmado · Boleto digital
                        </p>
                        <h3
                          className="mt-3 text-3xl leading-tight font-normal italic text-[#F2EFE9] sm:text-4xl"
                          style={FONT_DISPLAY}
                        >
                          Te esperamos en el estudio, {ticket.clientName}.
                        </h3>
                      </div>

                      <span
                        className="self-start border border-[#B08D57] bg-[#B08D57]/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-[#B08D57] uppercase"
                        style={FONT_MONO}
                      >
                        Pago en local
                      </span>
                    </div>

                    {/* Ticket Code + Barcode */}
                    <div className="mt-6 flex flex-col justify-between gap-5 border-b border-dashed border-[#2A2927] pb-6 sm:flex-row sm:items-center">
                      <div>
                        <p
                          className="text-[10px] tracking-[0.2em] text-[#9C968A] uppercase"
                          style={FONT_MONO}
                        >
                          Código de reserva
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3">
                          <span
                            className="break-all text-base tracking-[0.08em] text-[#F2EFE9] sm:text-lg"
                            style={FONT_MONO}
                          >
                            {ticket.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(ticket.code)}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-[#2A2927] px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#C8C2B7] uppercase transition-colors hover:border-[#B08D57] hover:text-[#F2EFE9]"
                            style={FONT_MONO}
                          >
                            {copiedCode ? (
                              <>
                                <Check className="h-3 w-3 text-[#B08D57]" />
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
                            fill={i % 7 === 0 ? "#B08D57" : "#F2EFE9"}
                          />
                        ))}
                      </svg>
                    </div>

                    {/* Details grid */}
                    <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#9C968A] uppercase"
                          style={FONT_MONO}
                        >
                          Servicio
                        </dt>
                        <dd className="mt-1 text-[14px] text-[#F2EFE9]">
                          {ticket.service.name}
                        </dd>
                        <dd
                          className="text-[11px] text-[#9C968A]"
                          style={FONT_MONO}
                        >
                          {ticket.service.durationMin} min
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#9C968A] uppercase"
                          style={FONT_MONO}
                        >
                          Especialista
                        </dt>
                        <dd className="mt-1 text-[14px] text-[#F2EFE9]">
                          {ticket.barber.name}
                        </dd>
                        <dd
                          className="text-[11px] text-[#9C968A]"
                          style={FONT_MONO}
                        >
                          {ticket.barber.chair}
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#9C968A] uppercase"
                          style={FONT_MONO}
                        >
                          Fecha y hora
                        </dt>
                        <dd
                          className="mt-1 text-[13.5px] text-[#F2EFE9]"
                          style={FONT_MONO}
                        >
                          {formatIsoDateEs(ticket.dateIso)}
                        </dd>
                        <dd
                          className="text-[11px] text-[#B08D57]"
                          style={FONT_MONO}
                        >
                          {ticket.time} h
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#9C968A] uppercase"
                          style={FONT_MONO}
                        >
                          Contacto
                        </dt>
                        <dd
                          className="mt-1 text-[13.5px] text-[#F2EFE9]"
                          style={FONT_MONO}
                        >
                          {ticket.clientPhone}
                        </dd>
                      </div>
                      <div className="sm:col-span-2 md:col-span-1">
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#9C968A] uppercase"
                          style={FONT_MONO}
                        >
                          Sede
                        </dt>
                        <dd className="mt-1 text-[13px] text-[#D0CAC0]">
                          Av. Gral. Trinidad Morán 498, Lince
                        </dd>
                      </div>
                      <div>
                        <dt
                          className="text-[10px] tracking-[0.18em] text-[#9C968A] uppercase"
                          style={FONT_MONO}
                        >
                          Total a pagar
                        </dt>
                        <dd
                          className="mt-1 text-2xl font-medium text-[#B08D57]"
                          style={FONT_MONO}
                        >
                          S/ {ticket.service.price}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-8 flex flex-col gap-3 border-t border-[#2A2927] pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[12px] text-[#9C968A]">
                        Presenta este código en recepción al llegar al estudio.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetBooking}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#F2EFE9]/40 px-5 py-2.5 text-[11px] tracking-[0.18em] text-[#F2EFE9] uppercase transition-colors hover:border-[#B08D57] hover:text-[#B08D57]"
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
                    className="space-y-8 border border-[#2A2927] bg-[#141414] p-6 sm:p-8"
                  >
                    {/* 1. Service */}
                    <div>
                      <label
                        htmlFor="cirujanos-service-select"
                        className="block text-[10px] tracking-[0.22em] text-[#B08D57] uppercase"
                        style={FONT_MONO}
                      >
                        01 / Servicio seleccionado
                      </label>
                      <div className="relative mt-2.5">
                        <select
                          id="cirujanos-service-select"
                          value={selectedServiceId}
                          onChange={(e) => handleSelectService(e.target.value, false)}
                          className="w-full cursor-pointer appearance-none border border-[#2A2927] bg-[#171615] px-4 py-3.5 pr-10 text-[14px] text-[#F2EFE9] transition-colors focus:border-[#B08D57] focus:outline-none"
                        >
                          {CATEGORIES.map((category) => (
                            <optgroup key={category} label={category} className="bg-[#141414]">
                              {SERVICES.filter((s) => s.category === category).map((service) => (
                                <option
                                  key={service.id}
                                  value={service.id}
                                  className="bg-[#141414] text-[#F2EFE9]"
                                >
                                  {service.code} — {service.name} ({service.durationMin} min · S/ {service.price})
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                        <ChevronDown
                          aria-hidden="true"
                          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B08D57]"
                        />
                      </div>
                    </div>

                    {/* 2. Barber */}
                    <fieldset>
                      <legend
                        className="text-[10px] tracking-[0.22em] text-[#B08D57] uppercase"
                        style={FONT_MONO}
                      >
                        02 / Barbero
                      </legend>
                      <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {BARBERS.map((barber) => {
                          const isActive = selectedBarberId === barber.id;
                          return (
                            <button
                              key={barber.id}
                              type="button"
                              onClick={() => setSelectedBarberId(barber.id)}
                              aria-pressed={isActive}
                              className={`cursor-pointer border p-4 text-left transition-colors ${
                                isActive
                                  ? "border-[#B08D57] bg-[#1E1C19]"
                                  : "border-[#2A2927] bg-transparent hover:border-[#4D4841]"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className="text-[10px] tracking-[0.16em] text-[#9C968A] uppercase"
                                  style={FONT_MONO}
                                >
                                  {barber.chair}
                                </span>
                                {isActive && (
                                  <span className="h-2 w-2 bg-[#B08D57]" aria-hidden="true" />
                                )}
                              </div>
                              <p
                                className="mt-2 text-xl font-normal text-[#F2EFE9]"
                                style={FONT_DISPLAY}
                              >
                                {barber.name}
                              </p>
                              <p className="mt-1 text-[11.5px] leading-snug text-[#9C968A]">
                                {barber.specialty}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* 3. Date & Time */}
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <label
                          htmlFor="cirujanos-date-input"
                          className="block text-[10px] tracking-[0.22em] text-[#B08D57] uppercase"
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
                          className="mt-2.5 w-full border border-[#2A2927] bg-[#171615] px-4 py-3 text-[13.5px] text-[#F2EFE9] [color-scheme:dark] focus:border-[#B08D57] focus:outline-none"
                          style={FONT_MONO}
                        />
                      </div>

                      <fieldset className="sm:col-span-7">
                        <legend
                          className="text-[10px] tracking-[0.22em] text-[#B08D57] uppercase"
                          style={FONT_MONO}
                        >
                          04 / Horario disponible
                        </legend>
                        <div className="mt-2.5 grid grid-cols-3 gap-2">
                          {TIME_SLOTS.map((slot) => {
                            const isActive = selectedTime === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setSelectedTime(slot)}
                                aria-pressed={isActive}
                                className={`cursor-pointer border py-3 text-[12px] tracking-[0.1em] transition-colors ${
                                  isActive
                                    ? "border-[#B08D57] bg-[#B08D57] font-medium text-[#141414]"
                                    : "border-[#2A2927] bg-transparent text-[#D0CAC0] hover:border-[#B08D57]/60"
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

                    {/* 4. Client Details */}
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="cirujanos-client-name"
                          className="block text-[10px] tracking-[0.22em] text-[#B08D57] uppercase"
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
                          className="mt-2.5 w-full border border-[#2A2927] bg-[#171615] px-4 py-3 text-[14px] text-[#F2EFE9] placeholder:text-[#6E6960] focus:border-[#B08D57] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="cirujanos-client-phone"
                          className="block text-[10px] tracking-[0.22em] text-[#B08D57] uppercase"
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
                          className="mt-2.5 w-full border border-[#2A2927] bg-[#171615] px-4 py-3 text-[14px] text-[#F2EFE9] placeholder:text-[#6E6960] focus:border-[#B08D57] focus:outline-none"
                          style={FONT_MONO}
                        />
                      </div>
                    </div>

                    {formError && (
                      <p
                        role="alert"
                        className="border-l-2 border-[#B08D57] bg-[#1F1A15] px-4 py-3 text-[13px] text-[#F2EFE9]"
                      >
                        {formError}
                      </p>
                    )}

                    <div className="flex flex-col gap-4 border-t border-[#2A2927] pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <p
                        className="text-[11px] tracking-[0.12em] text-[#9C968A]"
                        style={FONT_MONO}
                      >
                        Sin cargo adelantado · Cancelación libre hasta 4 h antes
                      </p>
                      <button
                        type="submit"
                        className="inline-flex cursor-pointer items-center justify-center gap-3 border border-[#B08D57] bg-[#B08D57] px-8 py-3.5 text-[11px] font-medium tracking-[0.2em] text-[#141414] uppercase transition-colors hover:bg-[#F2EFE9] hover:border-[#F2EFE9]"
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

      {/* Editorial Footer (pb-24 keeps text clear of the floating portfolio bar) */}
      <footer className="relative z-20 bg-[#141414] pb-24 pt-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 border-b border-[#2A2927] pb-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <p
                className="text-3xl tracking-[0.18em] text-[#F2EFE9] uppercase"
                style={FONT_DISPLAY}
              >
                CIRUJANOS
              </p>
              <p
                className="mt-1.5 text-[10px] tracking-[0.24em] text-[#B08D57] uppercase"
                style={FONT_MONO}
              >
                Barber Studio · Lince, Lima
              </p>
              <p className="mt-5 max-w-sm text-[13.5px] leading-relaxed text-[#9C968A]">
                Cortes clásicos de tijera, fade contemporáneo y afeitado tradicional
                con toalla caliente. Exclusivamente con cita previa.
              </p>
            </div>

            <div className="md:col-span-4">
              <p
                className="text-[10px] tracking-[0.22em] text-[#B08D57] uppercase"
                style={FONT_MONO}
              >
                Ubicación &amp; Contacto
              </p>
              <address className="mt-4 space-y-2.5 not-italic text-[13.5px] text-[#D0CAC0]">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B08D57]" />
                  <span>
                    Av. Gral. Trinidad Morán 498, Lince, Lima
                    <span className="block text-[12px] text-[#9C968A]">
                      A dos cuadras del Parque Castilla
                    </span>
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#B08D57]" />
                  <span style={FONT_MONO} className="text-[12.5px]">
                    +51 987 412 030
                  </span>
                </p>
              </address>
            </div>

            <div className="md:col-span-3">
              <p
                className="text-[10px] tracking-[0.22em] text-[#B08D57] uppercase"
                style={FONT_MONO}
              >
                Horario
              </p>
              <ul className="mt-4 space-y-2 text-[13px] text-[#D0CAC0]">
                <li className="flex justify-between gap-4 border-b border-[#2A2927]/70 pb-2">
                  <span>Mar – Sáb</span>
                  <span style={FONT_MONO} className="text-[12px]">
                    10:00 – 20:00
                  </span>
                </li>
                <li className="flex justify-between gap-4 pb-1 text-[#9C968A]">
                  <span>Dom – Lun</span>
                  <span style={FONT_MONO} className="text-[12px]">
                    Cerrado
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-7 text-[11px] text-[#8F897D] sm:flex-row sm:items-center sm:justify-between">
            <p style={FONT_MONO}>
              © CIRUJANOS BARBER STUDIO · LINCE, LIMA
            </p>
            <p className="tracking-[0.06em]">
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default CirujanosBarberSite;
