"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowDownRight,
  Check,
  Clock,
  Droplets,
  Leaf,
  MapPin,
  Menu,
  Minus,
  Plus,
  RefreshCw,
  Scissors,
  ShoppingBag,
  Sun,
  Thermometer,
  X,
} from "lucide-react";

type OccasionId = "aniversario" | "cumpleanos" | "agradecimiento" | "porque-si";
type SizeId = "petite" | "clasico" | "autor" | "escultorico";
type PaletteId = "rubor-lino" | "verde-cal" | "tierra-ocre" | "silvestre-costeno";
type ExtraId = "florero-gres" | "vela-soya" | "lazo-seda";
type CareTabId = "rosas" | "ranunculos" | "eucalipto" | "secas";
type DeliveryWindowId = "express" | "manana" | "tarde";
type CollectionCategory =
  | "Todos"
  | "Romántico"
  | "Editorial"
  | "Secas"
  | "Condolencias / Sobrio";
type EventFormatId = "suscripcion" | "mesa-evento" | "boda-intima";

interface OccasionOption {
  id: OccasionId;
  label: string;
  note: string;
}

interface SizeOption {
  id: SizeId;
  label: string;
  price: number;
  stems: string;
  height: string;
  heightCm: number;
  scale: number;
  bloomTier: 1 | 2 | 3 | 4;
}

interface PaletteColors {
  primary: string;
  secondary: string;
  light: string;
  accent: string;
  foliage: string;
  foliageSoft: string;
  dried: string;
  ribbon: string;
}

interface PaletteOption {
  id: PaletteId;
  code: string;
  label: string;
  description: string;
  species: string[];
  colors: PaletteColors;
}

interface ExtraOption {
  id: ExtraId;
  label: string;
  price: number;
  detail: string;
}

interface DistrictOption {
  name: string;
  fee: number;
  eta: string;
  zone: string;
}

interface DeliveryWindowOption {
  id: DeliveryWindowId;
  label: string;
  range: string;
}

interface CollectionPreset {
  id: string;
  edition: string;
  name: string;
  category: Exclude<CollectionCategory, "Todos">;
  subtitle: string;
  notes: string;
  occasion: OccasionId;
  size: SizeId;
  palette: PaletteId;
  extras: ExtraId[];
}

interface EventFormat {
  id: EventFormatId;
  code: string;
  eyebrow: string;
  title: string;
  priceLabel: string;
  cadence: string;
  audience: string;
  description: string;
  includes: string[];
}

interface CareMetric {
  label: string;
  valueLabel: string;
  percent: number;
  tone: "cypress" | "clay";
}

interface CareGuideEntry {
  id: CareTabId;
  num: string;
  abbr: string;
  label: string;
  latin: string;
  summary: string;
  watering: string;
  stemCut: string;
  light: string;
  changeCycle: string;
  climate: string;
  limaTip: string;
  metrics: CareMetric[];
  steps: { index: string; title: string; detail: string }[];
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface OrderConfirmation {
  code: string;
  occasion: string;
  size: string;
  palette: string;
  extras: string[];
  district: string;
  windowLabel: string;
  windowRange: string;
  recipient: string;
  message: string;
  subtotal: number;
  shipping: number;
  total: number;
}

interface EventConfirmation {
  code: string;
  formatTitle: string;
  contactName: string;
  district: string;
  date: string;
  email: string;
}

const COLLECTION_CATEGORIES: CollectionCategory[] = [
  "Todos",
  "Romántico",
  "Editorial",
  "Secas",
  "Condolencias / Sobrio",
];

const OCCASIONS: OccasionOption[] = [
  { id: "aniversario", label: "Aniversario", note: "Tonos íntimos y silueta pausada" },
  { id: "cumpleanos", label: "Cumpleaños", note: "Mayor ritmo y tallos luminosos" },
  { id: "agradecimiento", label: "Agradecimiento", note: "Gesto sereno de mesa y estudio" },
  { id: "porque-si", label: "Porque sí", note: "Follaje libre, aire de jardín" },
];

const SIZES: SizeOption[] = [
  {
    id: "petite",
    label: "Petite",
    price: 95,
    stems: "12 tallos aprox.",
    height: "32 cm",
    heightCm: 32,
    scale: 0.86,
    bloomTier: 1,
  },
  {
    id: "clasico",
    label: "Clásico",
    price: 165,
    stems: "20 tallos aprox.",
    height: "42 cm",
    heightCm: 42,
    scale: 0.94,
    bloomTier: 2,
  },
  {
    id: "autor",
    label: "Autor",
    price: 245,
    stems: "30 tallos aprox.",
    height: "52 cm",
    heightCm: 52,
    scale: 1.0,
    bloomTier: 3,
  },
  {
    id: "escultorico",
    label: "Escultórico",
    price: 340,
    stems: "42 tallos aprox.",
    height: "65 cm",
    heightCm: 65,
    scale: 1.06,
    bloomTier: 4,
  },
];

const PALETTES: PaletteOption[] = [
  {
    id: "rubor-lino",
    code: "PL. I",
    label: "Rubor & Lino",
    description: "Rosas de jardín en arcilla suave, lisianthus crema y eucalipto mate.",
    species: ["Rosa inglesa", "Lisianthus lino", "Ranúnculo crema", "Eucalipto plata"],
    colors: {
      primary: "#C87D6F",
      secondary: "#DFB2A6",
      light: "#F4EDE3",
      accent: "#965347",
      foliage: "#3F4E42",
      foliageSoft: "#758877",
      dried: "#CBB99F",
      ribbon: "#E0D4C3",
    },
  },
  {
    id: "verde-cal",
    code: "PL. II",
    label: "Verde & Cal",
    description: "Arquitectura monocroma de follajes plateados, ramas de olivo y flores marfil.",
    species: ["Ranúnculo marfil", "Olivo limeño", "Eucalipto cinerea", "Trigo pálido"],
    colors: {
      primary: "#E6DFD2",
      secondary: "#B7C2B2",
      light: "#F7F3EC",
      accent: "#60725E",
      foliage: "#2E3D32",
      foliageSoft: "#7E9384",
      dried: "#D5CCB8",
      ribbon: "#CECABF",
    },
  },
  {
    id: "tierra-ocre",
    code: "PL. III",
    label: "Tierra & Ocre",
    description: "Terracota mineral, rosas té, espigas secas y acentos de corteza tibia.",
    species: ["Rosa toffee", "Crisantemo ocre", "Stipa dorada", "Rama de eucalipto"],
    colors: {
      primary: "#B4654A",
      secondary: "#D39A67",
      light: "#EAD7C1",
      accent: "#7A4230",
      foliage: "#4F5A45",
      foliageSoft: "#8D8B68",
      dried: "#C5A173",
      ribbon: "#C8B197",
    },
  },
  {
    id: "silvestre-costeno",
    code: "PL. IV",
    label: "Silvestre Costeño",
    description: "Bruma azul grisácea, camomila tibia, delphinium pálido y avena de playa.",
    species: ["Camomila fresca", "Escabiosa bruma", "Avena costeña", "Romero florido"],
    colors: {
      primary: "#7D8E94",
      secondary: "#DFC996",
      light: "#F3EFE8",
      accent: "#4E635B",
      foliage: "#3E5148",
      foliageSoft: "#8FA198",
      dried: "#D2C1A5",
      ribbon: "#C9C3B9",
    },
  },
];

const EXTRAS: ExtraOption[] = [
  {
    id: "florero-gres",
    label: "Florero de gres",
    price: 55,
    detail: "Cerámica torneada a mano, esmalte mate crudo",
  },
  {
    id: "vela-soya",
    label: "Vela de soya botánica",
    price: 45,
    detail: "180 g · notas de higo verde, cedro y geranio",
  },
  {
    id: "lazo-seda",
    label: "Lazo de seda cruda",
    price: 20,
    detail: "Cinta de seda cruda tejida y deshilachada a mano",
  },
];

const DISTRICTS: DistrictOption[] = [
  { name: "Miraflores", fee: 15, eta: "90–120 min", zone: "Zona taller" },
  { name: "San Isidro", fee: 15, eta: "90–120 min", zone: "Zona cercana" },
  { name: "Barranco", fee: 15, eta: "90–120 min", zone: "Zona cercana" },
  { name: "Lince", fee: 18, eta: "2 h aprox.", zone: "Lima Centro" },
  { name: "Magdalena", fee: 18, eta: "2 h aprox.", zone: "Eje costero" },
  { name: "San Borja", fee: 18, eta: "2 h aprox.", zone: "Lima Moderna" },
  { name: "Surco", fee: 22, eta: "2–3 h aprox.", zone: "Lima Sur" },
  { name: "La Molina", fee: 28, eta: "3 h aprox.", zone: "Lima Este" },
];

const DELIVERY_WINDOWS: DeliveryWindowOption[] = [
  { id: "express", label: "Express hoy", range: "Próximos 120 min" },
  { id: "manana", label: "Mañana", range: "09:00 – 12:00" },
  { id: "tarde", label: "Tarde", range: "13:00 – 17:00" },
];

const COLLECTION: CollectionPreset[] = [
  {
    id: "malecon",
    edition: "ED. 01",
    name: "Mañana en el Malecón",
    category: "Romántico",
    subtitle: "Clásico · Rubor & Lino",
    notes: "Rosas de jardín en arcilla rosa, lisianthus crema y eucalipto plata atado en seda cruda.",
    occasion: "aniversario",
    size: "clasico",
    palette: "rubor-lino",
    extras: ["lazo-seda"],
  },
  {
    id: "jardin-piedra",
    edition: "ED. 02",
    name: "Jardín de Piedra",
    category: "Editorial",
    subtitle: "Autor · Verde & Cal",
    notes: "Composición de calma botánica con ranúnculos marfil y olivo en florero de gres.",
    occasion: "agradecimiento",
    size: "autor",
    palette: "verde-cal",
    extras: ["florero-gres"],
  },
  {
    id: "arcilla-otono",
    edition: "ED. 03",
    name: "Arcilla de Verano",
    category: "Editorial",
    subtitle: "Escultórico · Tierra & Ocre",
    notes: "Tallos altos en terracota y ocre mineral acompañados de vela de soya botánica.",
    occasion: "cumpleanos",
    size: "escultorico",
    palette: "tierra-ocre",
    extras: ["vela-soya"],
  },
  {
    id: "brisa-barranco",
    edition: "ED. 04",
    name: "Brisa de Barranco",
    category: "Secas",
    subtitle: "Petite · Silvestre Costeño",
    notes: "Gesto ligero de camomila, escabiosa bruma y espigas secas envuelto en papel algodón.",
    occasion: "porque-si",
    size: "petite",
    palette: "silvestre-costeno",
    extras: [],
  },
  {
    id: "silencio-marfil",
    edition: "ED. 05",
    name: "Silencio en Marfil",
    category: "Condolencias / Sobrio",
    subtitle: "Clásico · Verde & Cal",
    notes: "Arreglo sobrio en tonos hueso, olivo limeño y follaje mate sin adornos estridentes.",
    occasion: "agradecimiento",
    size: "clasico",
    palette: "verde-cal",
    extras: [],
  },
  {
    id: "espiga-acantilado",
    edition: "ED. 06",
    name: "Espiga de Acantilado",
    category: "Secas",
    subtitle: "Autor · Tierra & Ocre",
    notes: "Curaduría de stipa dorada, siempreviva ocre y eucalipto curado para larga conservación.",
    occasion: "porque-si",
    size: "autor",
    palette: "tierra-ocre",
    extras: ["florero-gres"],
  },
];

const EVENT_FORMATS: EventFormat[] = [
  {
    id: "suscripcion",
    code: "01",
    eyebrow: "Recurrente",
    title: "Suscripción semanal",
    priceLabel: "Desde S/ 320 / mes",
    cadence: "4 entregas · martes o viernes",
    audience: "Hogares, hoteles boutique y estudios",
    description:
      "Renovación floral periódica para salas, recepciones de hotel boutique y restaurantes de Miraflores, Barranco y San Isidro.",
    includes: [
      "Rotación semanal de florero de gres limpio",
      "Selección fresca del mercado de estación",
      "Ficha breve de conservación por especie",
      "Pausa o reprogramación con 24 h de aviso",
    ],
  },
  {
    id: "mesa-evento",
    code: "02",
    eyebrow: "Hospitalidad",
    title: "Mesa de comedor / Evento",
    priceLabel: "Desde S/ 680",
    cadence: "8 a 40 invitados · montaje incluido",
    audience: "Cenas privadas, galerías y restaurantes",
    description:
      "Centros bajos pensados para conversar sobre la mesa sin bloquear la mirada, coordinados con la cerámica y mantelería de tu espacio.",
    includes: [
      "Propuesta de paleta según luz y vajilla",
      "Vasijas bajas de cerámica mate en préstamo",
      "Montaje previo y recojo al día siguiente",
      "Opción de velas altas de cera natural",
    ],
  },
  {
    id: "boda-intima",
    code: "03",
    eyebrow: "Celebración",
    title: "Boda íntima",
    priceLabel: "Desde S/ 2,400",
    cadence: "Hasta 60 personas · reserva 4 semanas antes",
    audience: "Ceremonias civiles y almuerzos de jardín",
    description:
      "Dirección floral completa para celebraciones pequeñas en casas de Barranco, jardines de San Isidro o terrazas cerca del malecón.",
    includes: [
      "Ramo de novia orgánico y boutonniere",
      "Arreglo de ceremonia y mesas largas",
      "Boceto cromático impreso en papel algodón",
      "Supervisión en locación durante el montaje",
    ],
  },
];

const CARE_GUIDES: CareGuideEntry[] = [
  {
    id: "rosas",
    num: "01",
    abbr: "ROS",
    label: "Rosas de jardín",
    latin: "Rosa × hybrida",
    summary:
      "Pétalos densos y fragancia sutil que se abren lentamente en 48 horas. Retirar los pétalos protectores exteriores ayuda a revelar su copa real.",
    watering: "1/3 de florero con agua fría",
    stemCut: "2 cm en bisel con tijera limpia",
    light: "Luz indirecta fresca",
    changeCycle: "Cada 2 días",
    climate: "16° – 22° C",
    limaTip:
      "En tardes húmedas de verano en Lima, llena solo un tercio del florero para evitar que el tallo se ablande y mantén el arreglo lejos de la fruta madura.",
    metrics: [
      { label: "Vida en florero", valueLabel: "7 – 10 días", percent: 72, tone: "cypress" },
      { label: "Demanda de agua", valueLabel: "Alta", percent: 86, tone: "clay" },
      { label: "Tolerancia al calor costero", valueLabel: "Media", percent: 56, tone: "cypress" },
    ],
    steps: [
      {
        index: "01",
        title: "Corte limpio en bisel",
        detail: "Recorta 2 cm en diagonal con tijera de podar bien limpia antes de hidratar.",
      },
      {
        index: "02",
        title: "Retiro de hojas bajas",
        detail: "Ninguna hoja debe tocar el agua; eso prolonga la frescura del ramo hasta 3 días.",
      },
      {
        index: "03",
        title: "Recarga y aireado",
        detail: "Lava el florero con agua tibia cada 48 horas y ubícalo lejos del sol de la tarde.",
      },
    ],
  },
  {
    id: "ranunculos",
    num: "02",
    abbr: "RAN",
    label: "Ranúnculos",
    latin: "Ranunculus asiaticus",
    summary:
      "Capas concéntricas finas como papel de seda sobre tallos huecos muy sensibles al exceso de agua y al calor directo.",
    watering: "Columna baja: 4 a 6 cm",
    stemCut: "1 cm recto con navaja",
    light: "Luz suave o semisombra",
    changeCycle: "Cada 2 días · poca agua",
    climate: "14° – 19° C",
    limaTip:
      "Si el tallo se arquea en un día caluroso, recorta 1 cm y envuelve el ramo en papel húmedo durante 20 minutos antes de devolverlo al agua fría.",
    metrics: [
      { label: "Vida en florero", valueLabel: "8 – 12 días", percent: 80, tone: "cypress" },
      { label: "Demanda de agua", valueLabel: "Moderada", percent: 48, tone: "clay" },
      { label: "Tolerancia al calor costero", valueLabel: "Delicada", percent: 42, tone: "cypress" },
    ],
    steps: [
      {
        index: "01",
        title: "Columna baja de agua",
        detail: "Basta con 4 a 6 cm de agua fría en el fondo del florero; los tallos huecos lo agradecen.",
      },
      {
        index: "02",
        title: "Corte recto con navaja",
        detail: "Evita aplastar el tallo con tijeras romas para asegurar una absorción pareja.",
      },
      {
        index: "03",
        title: "Lugar fresco nocturno",
        detail: "Cambiar el florero a un rincón fresco por la noche multiplica su firmeza.",
      },
    ],
  },
  {
    id: "eucalipto",
    num: "03",
    abbr: "EUC",
    label: "Eucalipto",
    latin: "Eucalyptus cinerea",
    summary:
      "Follaje escultórico de tono plateado y aroma balsámico que sostiene la estructura del ramo y seca de forma impecable.",
    watering: "Agua limpia a mitad de base",
    stemCut: "Hendidura vertical de 1 cm",
    light: "Luz natural difusa",
    changeCycle: "Cada 4 días",
    climate: "15° – 25° C",
    limaTip:
      "Cuando las demás flores cumplan su ciclo, separa las ramas de eucalipto y cuélgalas boca abajo en un baño bien ventilado para aprovechar el vapor.",
    metrics: [
      { label: "Vida en florero", valueLabel: "18 – 25 días", percent: 94, tone: "cypress" },
      { label: "Demanda de agua", valueLabel: "Baja", percent: 34, tone: "clay" },
      { label: "Potencial de secado", valueLabel: "Excelente", percent: 96, tone: "cypress" },
    ],
    steps: [
      {
        index: "01",
        title: "Despunte de corteza",
        detail: "Retira las hojas inferiores y realiza una pequeña hendidura vertical de 1 cm en la base.",
      },
      {
        index: "02",
        title: "Agua limpia y templada",
        detail: "Cambiar el agua cada 4 días evita que el aceite esencial enturbie el vidrio o el gres.",
      },
      {
        index: "03",
        title: "Segunda vida en seco",
        detail: "Pasadas dos semanas puedes retirar el agua y conservar el follaje en un florero seco.",
      },
    ],
  },
  {
    id: "secas",
    num: "04",
    abbr: "SEC",
    label: "Flores secas",
    latin: "Helichrysum & Stipa",
    summary:
      "Espigas de avena, siempreviva y stipa curadas lentamente en el estudio. No requieren agua y envejecen con tonos cálidos de papel.",
    watering: "Sin agua · nunca",
    stemCut: "Solo si ajustas altura al florero",
    light: "Luz indirecta seca",
    changeCycle: "Limpieza mensual con aire frío",
    climate: "Ambiente ventilado",
    limaTip:
      "En distritos cercanos al malecón, mantenlas alejadas de ventanas abiertas a la neblina marina para conservar la rigidez y el color mineral.",
    metrics: [
      { label: "Longevidad en casa", valueLabel: "8 – 18 meses", percent: 98, tone: "cypress" },
      { label: "Demanda de agua", valueLabel: "0% (Seco)", percent: 6, tone: "clay" },
      { label: "Cuidado requerido", valueLabel: "Mínimo", percent: 18, tone: "cypress" },
    ],
    steps: [
      {
        index: "01",
        title: "Cerámica o vidrio seco",
        detail: "Asegúrate de que el florero esté completamente limpio y sin humedad residual.",
      },
      {
        index: "02",
        title: "Limpieza con aire suave",
        detail: "Para quitar el polvo, usa un secador en aire frío a baja potencia y a 35 cm de distancia.",
      },
      {
        index: "03",
        title: "Sombra luminosa",
        detail: "Evita el sol directo para que los ocres y arcillas no se decoloren prematuramente.",
      },
    ],
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "horarios",
    question: "¿Cuáles son los horarios de entrega por distrito en Lima?",
    answer:
      "Los pedidos confirmados antes de las 16:00 salen el mismo día en la franja express: 90–120 min en Miraflores, San Isidro y Barranco; alrededor de 2 horas en Lince, Magdalena y San Borja; y entre 2 y 3 horas en Surco y La Molina. También puedes programar franja de mañana (09:00–12:00) o tarde (13:00–17:00).",
  },
  {
    id: "temporada",
    question: "¿Con qué flores peruanas de temporada trabajan durante el año?",
    answer:
      "Priorizamos tallos cortados de productores del valle de Cañete, Huaral, Caraz y Arequipa según disponibilidad semanal: lisianthus, rosas de jardín, ranúnculos en temporada fresca, camomila, astromelia, eucalipto cinerea, olivo y espigas secas. Si una especie específica escasea, mantenemos la paleta y textura editorial con un tallo equivalente.",
  },
  {
    id: "corporativos",
    question: "¿Atienden pedidos corporativos, hoteles y restaurantes?",
    answer:
      "Sí. Ofrecemos suscripciones semanales con rotación de florero en gres para hoteles boutique, estudios creativos, clínicas estéticas y restaurantes en Miraflores, San Isidro y Barranco, además de arreglos de regalo con facturación electrónica y tarjetas personalizadas en algodón.",
  },
  {
    id: "retiro",
    question: "¿Puedo retirar mi ramo directamente en el taller de Miraflores?",
    answer:
      "Sí. Atendemos retiros en taller sin costo de envío de lunes a sábado (09:30–19:00) y domingos (10:00–15:00), siempre con pedido previo confirmado para que los tallos esperen hidratados y empacados en papel kraft y seda.",
  },
  {
    id: "bodas-reserva",
    question: "¿Cuánto tiempo antes debo reservar una boda íntima o evento?",
    answer:
      "Para mesas privadas o eventos pequeños recomendamos escribir con 10 días de anticipación. Para bodas íntimas (hasta 60 personas), lo ideal es coordinar con al menos 4 semanas para preparar el boceto cromático y reservar floraciones de estación.",
  },
  {
    id: "empaque",
    question: "¿Qué incluye la tarjeta impresa y el empaque de cada ramo?",
    answer:
      "Todos los ramos incluyen envoltura en papel algodón/kraft sin plásticos brillantes, reserva de hidratación en la base para el traslado, tarjeta de algodón de 300 g con tu dedicatoria y una guía impresa de conservación adaptada al clima de Lima.",
  },
];

function formatPEN(amount: number): string {
  return `S/ ${amount}`;
}

function getExtrasTotal(ids: ExtraId[]): number {
  return ids.reduce((sum, id) => {
    const found = EXTRAS.find((item) => item.id === id);
    return sum + (found ? found.price : 0);
  }, 0);
}

function buildOrderCode(
  occasion: OccasionId,
  size: SizeId,
  palette: PaletteId,
  district: string,
  seq: number
): string {
  const seed = `${occasion}-${size}-${palette}-${district}-${seq}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 900;
  }
  const num = String(100 + hash);
  const distTag = district
    .replace(/\s+/g, "")
    .slice(0, 2)
    .toUpperCase();
  const sizeTag = size.slice(0, 1).toUpperCase();
  return `ALR-${num}-${sizeTag}${distTag}`;
}

function buildEventCode(formatId: EventFormatId, name: string, seq: number): string {
  const seed = `${formatId}-${name}-${seq}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 37 + seed.charCodeAt(i)) % 899;
  }
  const prefix = formatId.slice(0, 1).toUpperCase();
  return `EVT-${100 + hash}-${prefix}`;
}

/**
 * Flat botanical print plate composition preview using solid layered pigment
 * paper swatches matching the chosen bouquet palette, stem proportion tier,
 * and optional studio extras.
 */
function BotanicalSwatchPlate({
  palette,
  bloomTier,
  heightLabel,
  heightCm,
  showVase,
  showCandle,
  showRibbon,
  compact = false,
}: {
  palette: PaletteOption;
  bloomTier: 1 | 2 | 3 | 4;
  heightLabel: string;
  heightCm: number;
  showVase: boolean;
  showCandle: boolean;
  showRibbon: boolean;
  compact?: boolean;
}) {
  const { colors } = palette;
  const stemHeightPct = Math.min(92, Math.max(46, Math.round((heightCm / 65) * 88)));
  const extrasTags = [
    showVase ? "Florero gres" : null,
    showCandle ? "Vela soya" : null,
    showRibbon ? "Lazo seda" : null,
  ].filter(Boolean) as string[];

  return (
    <div
      className={`w-full border border-[#D9D0C3] bg-[#F6F2EA] ${
        compact ? "p-3" : "p-4 sm:p-5"
      }`}
      aria-label={`Composición cromática de lámina botánica en paleta ${palette.label}`}
    >
      {/* Top plate header */}
      <div className="mb-3 flex items-center justify-between border-b border-[#D9D0C3] pb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#26211C]/70">
        <span>{palette.code} · {palette.label}</span>
        <span className="tabular-nums">{heightLabel}</span>
      </div>

      {/* Layered flat solid pigment composition canvas */}
      <div
        className={`relative flex w-full items-stretch border border-[#D9D0C3] bg-[#FFFFFF] ${
          compact ? "h-[168px]" : "h-[248px]"
        }`}
      >
        {/* Left botanical foliage & stem proportion column */}
        <div
          className="relative flex w-[34%] flex-col justify-end border-r border-[#D9D0C3]"
          style={{ backgroundColor: colors.light }}
        >
          <div
            className="w-full transition-all duration-300"
            style={{
              height: `${stemHeightPct}%`,
              backgroundColor: colors.foliage,
            }}
          />
          <div
            className="absolute top-3 left-3 h-2.5 w-8 border border-[#26211C]/15"
            style={{ backgroundColor: colors.dried }}
          />
          {!compact && (
            <div className="absolute right-2 bottom-2 bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[9px] tabular-nums text-[#26211C] border border-[#D9D0C3]">
              {heightCm} cm
            </div>
          )}
        </div>

        {/* Center primary & secondary floral pigment blocks */}
        <div className="flex w-[44%] flex-col">
          <div
            className="flex-[1.35] border-b border-[#D9D0C3] transition-colors duration-300"
            style={{ backgroundColor: colors.primary }}
          />
          <div className="flex flex-1">
            <div
              className="flex-1 border-r border-[#D9D0C3] transition-colors duration-300"
              style={{ backgroundColor: colors.secondary }}
            />
            <div
              className="w-[34%] transition-colors duration-300"
              style={{ backgroundColor: colors.accent }}
            />
          </div>
        </div>

        {/* Right secondary foliage & accent note strips */}
        <div className="flex w-[22%] flex-col border-l border-[#D9D0C3]">
          <div
            className="flex-1 border-b border-[#D9D0C3] transition-colors duration-300"
            style={{ backgroundColor: colors.foliageSoft }}
          />
          <div
            className="flex-[0.75] border-b border-[#D9D0C3] transition-colors duration-300"
            style={{ backgroundColor: colors.dried }}
          />
          <div
            className="flex-[0.55] transition-colors duration-300"
            style={{ backgroundColor: showRibbon ? colors.ribbon : "#F6F2EA" }}
          />
        </div>
      </div>

      {/* Bottom density & extras strip */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4].map((dot) => (
            <span
              key={dot}
              className="h-2 w-4 border border-[#26211C]/20 transition-colors"
              style={{
                backgroundColor: dot <= bloomTier ? "#233329" : "#FFFFFF",
              }}
            />
          ))}
          <span className="ml-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#26211C]/70">
            Vol. {bloomTier}/4
          </span>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.09em] text-[#233329]">
          {extrasTags.length > 0 ? extrasTags.join(" · ") : "Atado en kraft"}
        </span>
      </div>
    </div>
  );
}

const BOTANICAL_EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT_ONCE = { once: true, amount: 0.15 } as const;

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PetalParticle {
  x: number;
  y: number;
  size: number;
  aspect: number;
  angle: number;
  spin: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  depth: number;
  isRose: boolean;
  alpha: number;
  lineWidth: number;
}

interface PollenSpeck {
  x: number;
  y: number;
  radius: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  depth: number;
  isRose: boolean;
  alpha: number;
}

interface BotanicalStem {
  anchorX: number;
  anchorY: number;
  ctrlX: number;
  ctrlY: number;
  endX: number;
  endY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  depth: number;
  isRose: boolean;
  alpha: number;
  leaves: { t: number; side: 1 | -1; length: number; width: number; tilt: number }[];
}

/**
 * 60fps DPR-scaled ambient botanical linework canvas for the cypress hero panel.
 * Renders thin-stroke pressed-petal outlines, arching botanical stems, and tiny
 * pollen specks in warm linen (#F6F2EA) and dried rose (#B36A5E) with subtle
 * pointer parallax and a static reduced-motion composition.
 */
function BotanicalHeroCanvas({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = mediaQuery.matches;
    let isVisible = true;
    let rafId = 0;
    let lastTs = 0;
    let elapsed = 0;
    let width = 640;
    let height = 700;

    const pointer = { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };

    const rand = createSeededRandom(20260418);

    // Pressed petals distributed delicately around the frame, leaning airy near copy
    const petals: PetalParticle[] = Array.from({ length: 14 }, (_, idx) => {
      const edgeBias = idx % 3 === 0;
      const x = edgeBias
        ? rand() < 0.5
          ? 0.04 + rand() * 0.2
          : 0.76 + rand() * 0.2
        : 0.06 + rand() * 0.88;
      const isRose = idx % 3 === 1;
      return {
        x,
        y: rand(),
        size: 13 + rand() * 19,
        aspect: 0.42 + rand() * 0.24,
        angle: rand() * Math.PI * 2,
        spin: (rand() < 0.5 ? -1 : 1) * (0.08 + rand() * 0.14),
        vy: 0.008 + rand() * 0.011,
        swayAmp: 8 + rand() * 14,
        swayFreq: 0.28 + rand() * 0.26,
        phase: rand() * Math.PI * 2,
        depth: 0.35 + rand() * 0.75,
        isRose,
        alpha: isRose ? 0.19 + rand() * 0.09 : 0.11 + rand() * 0.06,
        lineWidth: isRose ? 0.9 : 0.75,
      };
    });

    const specks: PollenSpeck[] = Array.from({ length: 26 }, (_, idx) => {
      const isRose = idx % 4 === 0;
      return {
        x: 0.04 + rand() * 0.92,
        y: rand(),
        radius: 0.75 + rand() * 0.9,
        vy: 0.006 + rand() * 0.012,
        swayAmp: 4 + rand() * 9,
        swayFreq: 0.35 + rand() * 0.4,
        phase: rand() * Math.PI * 2,
        depth: 0.25 + rand() * 0.85,
        isRose,
        alpha: isRose ? 0.18 + rand() * 0.09 : 0.11 + rand() * 0.06,
      };
    });

    const stems: BotanicalStem[] = [
      {
        anchorX: -0.02,
        anchorY: 0.94,
        ctrlX: 0.14,
        ctrlY: 0.66,
        endX: 0.28,
        endY: 0.44,
        swayAmp: 10,
        swayFreq: 0.32,
        phase: 0.4,
        depth: 0.5,
        isRose: false,
        alpha: 0.14,
        leaves: [
          { t: 0.28, side: 1, length: 18, width: 7, tilt: -0.55 },
          { t: 0.46, side: -1, length: 20, width: 8, tilt: 0.58 },
          { t: 0.64, side: 1, length: 16, width: 6.5, tilt: -0.48 },
          { t: 0.82, side: -1, length: 13, width: 5.5, tilt: 0.42 },
        ],
      },
      {
        anchorX: 1.03,
        anchorY: 0.16,
        ctrlX: 0.86,
        ctrlY: 0.22,
        endX: 0.7,
        endY: 0.06,
        swayAmp: 8,
        swayFreq: 0.28,
        phase: 1.9,
        depth: 0.7,
        isRose: true,
        alpha: 0.24,
        leaves: [
          { t: 0.32, side: -1, length: 17, width: 6.5, tilt: 0.5 },
          { t: 0.56, side: 1, length: 15, width: 6, tilt: -0.45 },
          { t: 0.78, side: -1, length: 12, width: 5, tilt: 0.38 },
        ],
      },
      {
        anchorX: 1.02,
        anchorY: 0.86,
        ctrlX: 0.85,
        ctrlY: 0.68,
        endX: 0.79,
        endY: 0.46,
        swayAmp: 9,
        swayFreq: 0.25,
        phase: 3.1,
        depth: 0.45,
        isRose: false,
        alpha: 0.12,
        leaves: [
          { t: 0.3, side: -1, length: 15, width: 6, tilt: 0.55 },
          { t: 0.54, side: 1, length: 17, width: 6.5, tilt: -0.52 },
          { t: 0.77, side: -1, length: 13, width: 5, tilt: 0.44 },
        ],
      },
      {
        anchorX: 0.06,
        anchorY: -0.02,
        ctrlX: 0.12,
        ctrlY: 0.14,
        endX: 0.26,
        endY: 0.22,
        swayAmp: 7,
        swayFreq: 0.34,
        phase: 4.5,
        depth: 0.6,
        isRose: true,
        alpha: 0.21,
        leaves: [
          { t: 0.38, side: 1, length: 13, width: 5, tilt: -0.42 },
          { t: 0.68, side: -1, length: 11, width: 4.5, tilt: 0.46 },
        ],
      },
    ];

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(240, rect.width);
      height = Math.max(320, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawStem = (stem: BotanicalStem, t: number) => {
      const px = pointer.currentX * 14 * stem.depth;
      const py = pointer.currentY * 10 * stem.depth;
      const sway = Math.sin(t * stem.swayFreq + stem.phase) * stem.swayAmp;

      const x0 = stem.anchorX * width + px * 0.3;
      const y0 = stem.anchorY * height + py * 0.3;
      const cx = stem.ctrlX * width + px * 0.65 + sway * 0.55;
      const cy = stem.ctrlY * height + py * 0.65 - sway * 0.18;
      const x1 = stem.endX * width + px + sway;
      const y1 = stem.endY * height + py - sway * 0.25;

      const strokeColor = stem.isRose
        ? `rgba(179, 106, 94, ${stem.alpha})`
        : `rgba(246, 242, 234, ${stem.alpha})`;

      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = stem.isRose ? 0.95 : 0.8;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();

      for (const leaf of stem.leaves) {
        const u = 1 - leaf.t;
        const lx = u * u * x0 + 2 * u * leaf.t * cx + leaf.t * leaf.t * x1;
        const ly = u * u * y0 + 2 * u * leaf.t * cy + leaf.t * leaf.t * y1;
        const dx = 2 * u * (cx - x0) + 2 * leaf.t * (x1 - cx);
        const dy = 2 * u * (cy - y0) + 2 * leaf.t * (y1 - cy);
        const tangent = Math.atan2(dy, dx);
        const angle =
          tangent +
          leaf.side * (0.68 + Math.abs(leaf.tilt) * 0.3) +
          Math.sin(t * (stem.swayFreq * 1.4) + stem.phase + leaf.t * 5) * 0.05;

        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(leaf.length * 0.5, -leaf.width, leaf.length, 0);
        ctx.quadraticCurveTo(leaf.length * 0.5, leaf.width, 0, 0);
        ctx.stroke();

        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(leaf.length * 0.84, 0);
        ctx.stroke();
        ctx.restore();
      }
    };

    const drawPetal = (petal: PetalParticle, t: number) => {
      const sway = Math.sin(t * petal.swayFreq + petal.phase) * petal.swayAmp;
      const x = petal.x * width + sway + pointer.currentX * 18 * petal.depth;
      const y = petal.y * height + pointer.currentY * 14 * petal.depth;
      const angle = petal.angle + Math.sin(t * 0.4 + petal.phase) * 0.12;
      const s = petal.size;
      const w = s * petal.aspect;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.strokeStyle = petal.isRose
        ? `rgba(179, 106, 94, ${petal.alpha})`
        : `rgba(246, 242, 234, ${petal.alpha})`;
      ctx.lineWidth = petal.lineWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Asymmetric pressed petal contour
      ctx.beginPath();
      ctx.moveTo(0, s * 0.52);
      ctx.bezierCurveTo(-w * 1.15, s * 0.18, -w * 1.05, -s * 0.46, -w * 0.18, -s * 0.52);
      ctx.quadraticCurveTo(0, -s * 0.44, w * 0.22, -s * 0.5);
      ctx.bezierCurveTo(w * 1.1, -s * 0.4, w * 1.12, s * 0.2, 0, s * 0.52);
      ctx.stroke();

      // Delicate midrib vein
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.44);
      ctx.quadraticCurveTo(w * 0.08, -s * 0.02, 0, -s * 0.34);
      ctx.stroke();
      ctx.restore();
    };

    const drawSpeck = (speck: PollenSpeck, t: number) => {
      const sway = Math.sin(t * speck.swayFreq + speck.phase) * speck.swayAmp;
      const x = speck.x * width + sway + pointer.currentX * 11 * speck.depth;
      const y = speck.y * height + pointer.currentY * 9 * speck.depth;
      ctx.fillStyle = speck.isRose
        ? `rgba(179, 106, 94, ${speck.alpha})`
        : `rgba(246, 242, 234, ${speck.alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, speck.radius, 0, Math.PI * 2);
      ctx.fill();
    };

    const renderFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);

      pointer.currentX += (pointer.targetX - pointer.currentX) * (reducedMotion ? 1 : 0.045);
      pointer.currentY += (pointer.targetY - pointer.currentY) * (reducedMotion ? 1 : 0.045);

      if (!reducedMotion && dt > 0) {
        elapsed += dt;
        for (const petal of petals) {
          petal.y -= petal.vy * dt;
          petal.angle += petal.spin * dt;
          if (petal.y < -0.09) {
            petal.y = 1.09;
          }
        }
        for (const speck of specks) {
          speck.y -= speck.vy * dt;
          if (speck.y < -0.04) {
            speck.y = 1.04;
          }
        }
      }

      for (const stem of stems) drawStem(stem, elapsed);
      for (const petal of petals) drawPetal(petal, elapsed);
      for (const speck of specks) drawSpeck(speck, elapsed);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (ts: number) => {
      if (reducedMotion || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      const dt = lastTs === 0 ? 0.016 : Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      renderFrame(dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion || !isVisible || document.hidden || rafId !== 0) return;
      lastTs = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    renderFrame(0);

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion) renderFrame(0);
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotion) return;
      const rect = container.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      pointer.targetX = Math.max(-1, Math.min(1, nx));
      pointer.targetY = Math.max(-1, Math.min(1, ny));
    };

    const onPointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        stopLoop();
        pointer.targetX = 0;
        pointer.targetY = 0;
        pointer.currentX = 0;
        pointer.currentY = 0;
        renderFrame(0);
      } else {
        startLoop();
      }
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    mediaQuery.addEventListener("change", onMotionChange);

    startLoop();

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      mediaQuery.removeEventListener("change", onMotionChange);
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

export function AloreFloralSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Collection filter state
  const [activeCategory, setActiveCategory] = useState<CollectionCategory>("Todos");

  // Configurator state
  const [occasion, setOccasion] = useState<OccasionId>("aniversario");
  const [size, setSize] = useState<SizeId>("clasico");
  const [paletteId, setPaletteId] = useState<PaletteId>("rubor-lino");
  const [extras, setExtras] = useState<ExtraId[]>(["lazo-seda"]);
  const [districtName, setDistrictName] = useState<string>("Miraflores");
  const [deliveryWindow, setDeliveryWindow] = useState<DeliveryWindowId>("express");
  const [recipient, setRecipient] = useState<string>("");
  const [cardMessage, setCardMessage] = useState<string>(
    "Para que esta semana huela un poco más a jardín abierto."
  );
  const [loadedPresetLabel, setLoadedPresetLabel] = useState<string | null>(null);
  const [submissionCount, setSubmissionCount] = useState<number>(0);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  // Events inquiry state
  const [selectedEventFormat, setSelectedEventFormat] =
    useState<EventFormatId>("suscripcion");
  const [eventName, setEventName] = useState<string>("");
  const [eventDistrict, setEventDistrict] = useState<string>("Miraflores");
  const [eventDate, setEventDate] = useState<string>("");
  const [eventEmail, setEventEmail] = useState<string>("");
  const [eventSeq, setEventSeq] = useState<number>(0);
  const [eventConfirmation, setEventConfirmation] =
    useState<EventConfirmation | null>(null);

  // Care guide & FAQ state
  const [activeCareTab, setActiveCareTab] = useState<CareTabId>("rosas");
  const [openFaqId, setOpenFaqId] = useState<string>("horarios");

  // Scroll & hero media refs
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroLeftPanelRef = useRef<HTMLDivElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);

  const { scrollYProgress: pageScrollProgress } = useScroll();
  const scrollHairlineScaleX = useSpring(pageScrollProgress, {
    stiffness: 200,
    damping: 34,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end start"],
  });
  const heroVideoY = useTransform(heroScrollProgress, [0, 1], ["-2%", "6%"]);
  const heroVideoScale = useTransform(heroScrollProgress, [0, 1], [1.06, 1.12]);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPlayback = (reduce: boolean) => {
      if (reduce) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };
    syncPlayback(mq.matches);
    const onChange = (event: MediaQueryListEvent) => syncPlayback(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const activeOccasion = OCCASIONS.find((item) => item.id === occasion) ?? OCCASIONS[0];
  const activeSize = SIZES.find((item) => item.id === size) ?? SIZES[1];
  const activePalette = PALETTES.find((item) => item.id === paletteId) ?? PALETTES[0];
  const activeDistrict = DISTRICTS.find((item) => item.name === districtName) ?? DISTRICTS[0];
  const activeWindow =
    DELIVERY_WINDOWS.find((item) => item.id === deliveryWindow) ?? DELIVERY_WINDOWS[0];
  const activeCare = CARE_GUIDES.find((item) => item.id === activeCareTab) ?? CARE_GUIDES[0];
  const activeEventFormat =
    EVENT_FORMATS.find((item) => item.id === selectedEventFormat) ?? EVENT_FORMATS[0];

  const filteredCollection =
    activeCategory === "Todos"
      ? COLLECTION
      : COLLECTION.filter((item) => item.category === activeCategory);

  const extrasSubtotal = getExtrasTotal(extras);
  const bouquetSubtotal = activeSize.price + extrasSubtotal;
  const grandTotal = bouquetSubtotal + activeDistrict.fee;

  function scrollToSection(id: string) {
    setMobileMenuOpen(false);
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function toggleExtra(id: ExtraId) {
    setConfirmation(null);
    setLoadedPresetLabel(null);
    setExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function loadPreset(preset: CollectionPreset) {
    setOccasion(preset.occasion);
    setSize(preset.size);
    setPaletteId(preset.palette);
    setExtras(preset.extras);
    setConfirmation(null);
    setLoadedPresetLabel(`${preset.edition} — ${preset.name}`);
    scrollToSection("taller");
  }

  function confirmOrder() {
    const nextCount = submissionCount + 1;
    setSubmissionCount(nextCount);
    const code = buildOrderCode(
      occasion,
      size,
      paletteId,
      activeDistrict.name,
      nextCount
    );
    const extraLabels = extras
      .map((id) => EXTRAS.find((item) => item.id === id)?.label)
      .filter((label): label is string => Boolean(label));

    setConfirmation({
      code,
      occasion: activeOccasion.label,
      size: `${activeSize.label} (${activeSize.stems})`,
      palette: activePalette.label,
      extras: extraLabels,
      district: activeDistrict.name,
      windowLabel: activeWindow.label,
      windowRange:
        activeWindow.id === "express" ? activeDistrict.eta : activeWindow.range,
      recipient: recipient.trim() || "Destinatario por confirmar",
      message:
        cardMessage.trim() || "Sin nota escrita — tarjeta en blanco de algodón.",
      subtotal: bouquetSubtotal,
      shipping: activeDistrict.fee,
      total: grandTotal,
    });
  }

  function handleSubmitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    confirmOrder();
  }

  function handleEventInquiry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextSeq = eventSeq + 1;
    setEventSeq(nextSeq);
    const nameValue = eventName.trim() || "Consulta de estudio";
    setEventConfirmation({
      code: buildEventCode(selectedEventFormat, nameValue, nextSeq),
      formatTitle: activeEventFormat.title,
      contactName: nameValue,
      district: eventDistrict,
      date: eventDate || "Fecha por definir",
      email: eventEmail.trim() || "Correo por confirmar",
    });
  }

  const navItems = [
    { label: "Colección", target: "coleccion" },
    { label: "Taller", target: "taller" },
    { label: "Eventos", target: "eventos" },
    { label: "Cuidado", target: "cuidado" },
  ];

  return (
    <MotionConfig reducedMotion="user">
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#F6F2EA] text-[#26211C] selection:bg-[#233329] selection:text-[#F6F2EA]"
      style={{ fontFamily: "var(--font-jakarta), sans-serif" }}
    >
      {/* Crisp Flat Header */}
      <header className="sticky top-0 z-40 border-b border-[#D9D0C3] bg-[#FFFFFF]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-10">
          <button
            type="button"
            onClick={() => scrollToSection("inicio")}
            className="flex items-baseline gap-2.5 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#233329] shrink-0"
            aria-label="Alore Diseño Floral — Inicio"
          >
            <span
              className="italic text-[25px] sm:text-[28px] leading-none tracking-[-0.02em] text-[#233329]"
              style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
            >
              Alore
            </span>
            <span
              className="hidden sm:inline text-[10px] uppercase tracking-[0.16em] text-[#26211C]/65"
              style={{ fontFamily: "var(--font-mono), monospace" }}
            >
              · Diseño Floral
            </span>
          </button>

          <nav
            className="hidden md:flex items-center gap-8"
            aria-label="Navegación principal"
          >
            {navItems.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => scrollToSection(item.target)}
                className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#26211C]/80 transition hover:text-[#233329] whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 border border-[#233329] bg-[#233329] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.1em] text-[#F6F2EA] transition hover:bg-[#26211C] whitespace-nowrap"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
              <span>Pedido</span>
              <span
                className="border-l border-[#F6F2EA]/30 pl-2 text-[10px] tabular-nums"
                style={{ fontFamily: "var(--font-mono), monospace" }}
              >
                {formatPEN(grandTotal)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex md:hidden h-9 w-9 items-center justify-center border border-[#D9D0C3] bg-[#FFFFFF] text-[#26211C] transition hover:border-[#233329]"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Subtle editorial scroll-progress hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollHairlineScaleX }}
          className="pointer-events-none absolute right-0 -bottom-px left-0 h-[2px] origin-left bg-[#B36A5E]"
        />

        {/* Mobile navigation drawer */}
        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.div
              key="alore-mobile-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: BOTANICAL_EASE }}
              className="overflow-hidden md:hidden border-t border-[#D9D0C3] bg-[#FFFFFF]"
            >
              <div className="px-5 py-4">
                <nav
                  className="flex flex-col divide-y divide-[#D9D0C3]"
                  aria-label="Menú móvil"
                >
                  {navItems.map((item) => (
                    <button
                      key={item.target}
                      type="button"
                      onClick={() => scrollToSection(item.target)}
                      className="flex items-center justify-between py-3.5 text-left text-[13px] font-medium uppercase tracking-[0.08em] text-[#26211C]"
                    >
                      <span>{item.label}</span>
                      <ArrowDownRight className="h-4 w-4 text-[#233329]" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => scrollToSection("estudio")}
                    className="flex items-center justify-between py-3.5 text-left text-[13px] font-medium uppercase tracking-[0.08em] text-[#26211C]"
                  >
                    <span>Estudio y cobertura</span>
                    <ArrowDownRight className="h-4 w-4 text-[#233329]" />
                  </button>
                </nav>
                <p
                  className="mt-3 pt-3 border-t border-[#D9D0C3] text-[10px] uppercase tracking-[0.14em] text-[#26211C]/60"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Miraflores · Delivery express Lima
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>
        {/* 1. Full-Viewport 50/50 Vertical Book Cover Hero */}
        <section
          id="inicio"
          ref={heroSectionRef}
          className="w-full border-b border-[#D9D0C3]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[600px] lg:min-h-[700px]">
            {/* Left 50%: Solid Deep Cypress Book Cover Canvas + Floating Botanical Linework */}
            <div
              ref={heroLeftPanelRef}
              className="relative flex flex-col justify-between overflow-hidden bg-[#233329] px-6 py-14 text-[#F6F2EA] sm:px-12 lg:px-14 xl:px-20 lg:py-16 min-w-0"
            >
              <BotanicalHeroCanvas containerRef={heroLeftPanelRef} />

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: BOTANICAL_EASE }}
                className="relative z-10 flex items-center gap-3"
              >
                <span className="h-px w-8 bg-[#B36A5E]" aria-hidden="true" />
                <span
                  className="text-[11px] uppercase tracking-[0.18em] text-[#F6F2EA]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Estudio botánico · Miraflores
                </span>
              </motion.div>

              <div className="relative z-10 my-12 lg:my-0">
                <motion.h1
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.08, ease: BOTANICAL_EASE }}
                  className="font-normal text-[40px] sm:text-[54px] xl:text-[64px] leading-[1.03] tracking-[-0.025em] text-[#F6F2EA]"
                  style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                >
                  Flores de estación compuestas con{" "}
                  <em className="italic text-[#F6F2EA]">calma editorial</em>.
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.16, ease: BOTANICAL_EASE }}
                  className="mt-6 max-w-md text-[15px] sm:text-[16px] leading-[1.68] text-[#F6F2EA]/85"
                >
                  Arreglos orgánicos armados a pedido en Miraflores con tallos de corte
                  local, cerámica en gres y tarjetas de algodón de 300 g para Lima.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.24, ease: BOTANICAL_EASE }}
                  className="mt-9 flex flex-wrap items-center gap-5"
                >
                  <button
                    type="button"
                    onClick={() => scrollToSection("taller")}
                    className="inline-flex items-center gap-2.5 border border-[#F6F2EA] bg-[#F6F2EA] px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.11em] text-[#233329] transition hover:bg-[#FFFFFF]"
                  >
                    <span>Armar mi ramo</span>
                    <ArrowDownRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection("coleccion")}
                    className="inline-flex items-center border-b border-[#F6F2EA]/70 pb-1 text-[12px] font-medium uppercase tracking-[0.1em] text-[#F6F2EA] transition hover:border-[#B36A5E]"
                  >
                    Ver colección
                  </button>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.34, ease: BOTANICAL_EASE }}
                className="relative z-10 flex items-center justify-between gap-4 border-t border-[#F6F2EA]/20 pt-5 text-[10px] uppercase tracking-[0.16em] text-[#F6F2EA]/70"
                style={{ fontFamily: "var(--font-mono), monospace" }}
              >
                <span>Edición de temporada · Lima, Perú</span>
                <span>Lám. 00</span>
              </motion.div>
            </div>

            {/* Right 50%: Edge-to-edge looping botanical film with scroll-linked parallax (zero overlays!) */}
            <div className="relative h-[380px] sm:h-[460px] lg:h-auto lg:min-h-[700px] w-full bg-[#233329] overflow-hidden min-w-0">
              <motion.div
                style={{ y: heroVideoY, scale: heroVideoScale }}
                className="absolute inset-x-0 -top-[10%] h-[120%] w-full will-change-transform"
              >
                <video
                  ref={heroVideoRef}
                  src="/videos/demo-alore.mp4"
                  poster="/images/projects/alore-diseno-floral.webp"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Arreglo floral de temporada en movimiento compuesto en el taller de Alore Diseño Floral en Miraflores"
                  className="h-full w-full object-cover object-center"
                />
              </motion.div>
            </div>
          </div>

          {/* 3-column Hairline Dispatch Strip directly underneath hero */}
          <div className="border-t border-[#D9D0C3] bg-[#FFFFFF]">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.55, ease: BOTANICAL_EASE }}
              className="mx-auto grid max-w-7xl grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#D9D0C3]"
            >
              <div className="px-5 py-5 md:px-10">
                <p
                  className="text-[10px] uppercase tracking-[0.16em] text-[#B36A5E]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Despacho hoy
                </p>
                <p
                  className="mt-1 text-[19px] text-[#26211C]"
                  style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                >
                  Hasta 16:00
                </p>
              </div>
              <div className="px-5 py-5 md:px-10">
                <p
                  className="text-[10px] uppercase tracking-[0.16em] text-[#B36A5E]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Desde
                </p>
                <p
                  className="mt-1 text-[19px] text-[#26211C] tabular-nums"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  S/ 95
                </p>
              </div>
              <div className="px-5 py-5 md:px-10">
                <p
                  className="text-[10px] uppercase tracking-[0.16em] text-[#B36A5E]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Tarjetas
                </p>
                <p
                  className="mt-1 text-[19px] text-[#26211C]"
                  style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                >
                  Algodón 300 g
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. Colección de Estación */}
        <section
          id="coleccion"
          className="scroll-mt-16 border-b border-[#D9D0C3] bg-[#F6F2EA]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-24">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, ease: BOTANICAL_EASE }}
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#D9D0C3] pb-8"
            >
              <div>
                <p
                  className="text-[11px] uppercase tracking-[0.18em] text-[#B36A5E]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  01 · Edición de estación
                </p>
                <h2
                  className="mt-2 font-normal text-[36px] sm:text-[46px] leading-[1.06] tracking-[-0.02em] text-[#26211C]"
                  style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                >
                  Colección de <em className="italic text-[#233329]">temporada</em>
                </h2>
              </div>
              <p className="max-w-md text-[14px] leading-[1.7] text-[#26211C]/75">
                Arreglos catalogados como láminas botánicas de archivo. Filtra por estilo
                y carga cualquier composición directamente en el taller para ajustar
                tamaño, dedicatoria o distrito de entrega.
              </p>
            </motion.div>

            {/* Filter controls with sliding layoutId highlight */}
            <div
              className="mt-8 flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filtrar colección por categoría"
            >
              {COLLECTION_CATEGORIES.map((category) => {
                const active = category === activeCategory;
                const count =
                  category === "Todos"
                    ? COLLECTION.length
                    : COLLECTION.filter((item) => item.category === category).length;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(category)}
                    className={`relative inline-flex items-center gap-2 border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.1em] transition-colors whitespace-nowrap ${
                      active
                        ? "border-[#233329] text-[#F6F2EA]"
                        : "border-[#D9D0C3] bg-[#FFFFFF] text-[#26211C] hover:border-[#233329]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="alore-collection-tab-bg"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        aria-hidden="true"
                        className="absolute inset-0 bg-[#233329]"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                    <span
                      className={`relative z-10 text-[10px] tabular-nums ${
                        active ? "text-[#F6F2EA]/75" : "text-[#26211C]/50"
                      }`}
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Botanical print plate cards */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.26, ease: BOTANICAL_EASE }}
                className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-l border-t border-[#D9D0C3]"
              >
                {filteredCollection.map((preset, idx) => {
                  const pal =
                    PALETTES.find((p) => p.id === preset.palette) ?? PALETTES[0];
                  const sz = SIZES.find((s) => s.id === preset.size) ?? SIZES[1];
                  const price = sz.price + getExtrasTotal(preset.extras);
                  return (
                    <motion.article
                      key={preset.id}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={VIEWPORT_ONCE}
                      transition={{
                        duration: 0.42,
                        delay: Math.min(idx * 0.05, 0.2),
                        ease: BOTANICAL_EASE,
                      }}
                      className="flex flex-col justify-between border-r border-b border-[#D9D0C3] bg-[#FFFFFF] p-6 transition hover:bg-[#F6F2EA]/50 min-w-0"
                    >
                      <div>
                        <div
                          className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.14em] text-[#26211C]/65"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          <span>
                            {preset.edition} · {preset.category}
                          </span>
                          <span className="font-medium text-[#233329] tabular-nums">
                            {formatPEN(price)}
                          </span>
                        </div>

                        <div className="mt-4">
                          <BotanicalSwatchPlate
                            palette={pal}
                            bloomTier={sz.bloomTier}
                            heightLabel={sz.height}
                            heightCm={sz.heightCm}
                            showVase={preset.extras.includes("florero-gres")}
                            showCandle={preset.extras.includes("vela-soya")}
                            showRibbon={preset.extras.includes("lazo-seda")}
                            compact
                          />
                        </div>

                        <h3
                          className="mt-5 text-[24px] leading-[1.18] text-[#26211C]"
                          style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                        >
                          {preset.name}
                        </h3>
                        <p
                          className="mt-1 text-[10px] uppercase tracking-[0.13em] text-[#B36A5E]"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          {preset.subtitle} · {sz.stems}
                        </p>
                        <p className="mt-3 text-[13px] leading-[1.65] text-[#26211C]/80">
                          {preset.notes}
                        </p>

                        {/* Stem composition list */}
                        <div className="mt-4 border-t border-[#D9D0C3] pt-3">
                          <p
                            className="mb-2 text-[9px] uppercase tracking-[0.16em] text-[#26211C]/55"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            Composición de tallos
                          </p>
                          <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[12px] text-[#26211C]/80">
                            {pal.species.map((sp, idxSp) => {
                              const swatchColor = [
                                pal.colors.primary,
                                pal.colors.secondary,
                                pal.colors.light,
                                pal.colors.foliage,
                              ][idxSp];
                              return (
                                <li key={sp} className="flex items-center gap-2 min-w-0">
                                  <span
                                    className="h-2 w-2 shrink-0 border border-[#26211C]/25"
                                    style={{ backgroundColor: swatchColor }}
                                  />
                                  <span className="truncate">{sp}</span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => loadPreset(preset)}
                        className="mt-6 flex w-full items-center justify-between border border-[#233329] bg-[#FFFFFF] px-4 py-3 text-[11px] font-medium uppercase tracking-[0.11em] text-[#233329] transition hover:bg-[#233329] hover:text-[#F6F2EA]"
                      >
                        <span>Cargar en taller</span>
                        <ArrowDownRight className="h-3.5 w-3.5 shrink-0" />
                      </button>
                    </motion.article>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* 3. Taller Interactivo de Armado de Ramo */}
        <section
          id="taller"
          className="scroll-mt-16 border-b border-[#D9D0C3] bg-[#FFFFFF]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-24">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, ease: BOTANICAL_EASE }}
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#D9D0C3] pb-8"
            >
              <div>
                <p
                  className="text-[11px] uppercase tracking-[0.18em] text-[#B36A5E]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  02 · Configurador en vivo
                </p>
                <h2
                  className="mt-2 font-normal text-[36px] sm:text-[46px] leading-[1.06] tracking-[-0.02em] text-[#26211C]"
                  style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                >
                  Taller de <em className="italic text-[#233329]">Ramo</em>
                </h2>
              </div>
              <p className="max-w-md text-[14px] leading-[1.7] text-[#26211C]/75">
                Define ocasión, volumen, paleta botánica y dedicatoria impresa en algodón
                de 300 g. El costo total y la tarifa por distrito en Lima se actualizan al
                instante.
              </p>
            </motion.div>

            <AnimatePresence initial={false}>
              {loadedPresetLabel && !confirmation && (
                <motion.div
                  key="alore-preset-banner"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: BOTANICAL_EASE }}
                  className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[#233329] bg-[#F6F2EA] px-4 py-3 text-[13px] text-[#233329]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Leaf className="h-3.5 w-3.5 shrink-0 text-[#B36A5E]" />
                    <span>
                      Lámina cargada en el taller: <strong>{loadedPresetLabel}</strong>
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setLoadedPresetLabel(null)}
                    className="text-[10px] uppercase tracking-[0.14em] underline underline-offset-4 hover:text-[#B36A5E]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    Ocultar aviso
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <form
              onSubmit={handleSubmitOrder}
              className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
            >
              {/* Left Builder Steps */}
              <div className="lg:col-span-7 min-w-0 space-y-10">
                {/* I. Occasion */}
                <fieldset>
                  <legend className="mb-4 flex w-full flex-wrap items-baseline justify-between gap-2 border-b border-[#D9D0C3] pb-2">
                    <span
                      className="text-[11px] uppercase tracking-[0.16em] text-[#26211C]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      I. Ocasión
                    </span>
                    <span
                      className="text-[13px] italic text-[#233329]"
                      style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                    >
                      {activeOccasion.note}
                    </span>
                  </legend>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {OCCASIONS.map((item) => {
                      const active = item.id === occasion;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setOccasion(item.id);
                            setConfirmation(null);
                            setLoadedPresetLabel(null);
                          }}
                          className={`border px-3 py-3.5 text-left text-[13px] transition ${
                            active
                              ? "border-[#233329] bg-[#233329] text-[#F6F2EA]"
                              : "border-[#D9D0C3] bg-[#F6F2EA] text-[#26211C] hover:border-[#233329]"
                          }`}
                        >
                          <span className="block font-medium">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* II. Size */}
                <fieldset>
                  <legend className="mb-4 flex w-full flex-wrap items-baseline justify-between gap-2 border-b border-[#D9D0C3] pb-2">
                    <span
                      className="text-[11px] uppercase tracking-[0.16em] text-[#26211C]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      II. Tamaño y volumen
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-[0.14em] text-[#26211C]/65 tabular-nums"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Altura aprox. {activeSize.height}
                    </span>
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SIZES.map((item) => {
                      const active = item.id === size;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSize(item.id);
                            setConfirmation(null);
                            setLoadedPresetLabel(null);
                          }}
                          className={`border p-4 text-left transition ${
                            active
                              ? "border-[#233329] bg-[#F6F2EA]"
                              : "border-[#D9D0C3] bg-[#FFFFFF] hover:border-[#233329]"
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-3">
                            <span
                              className="text-[22px] text-[#26211C]"
                              style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                            >
                              {item.label}
                            </span>
                            <span
                              className="text-[12px] font-medium text-[#233329] tabular-nums"
                              style={{ fontFamily: "var(--font-mono), monospace" }}
                            >
                              {formatPEN(item.price)}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center justify-between text-[12px] text-[#26211C]/70">
                            <span>{item.stems}</span>
                            <span
                              className="text-[10px] tabular-nums"
                              style={{ fontFamily: "var(--font-mono), monospace" }}
                            >
                              {item.height}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* III. Botanical Palette */}
                <fieldset>
                  <legend className="mb-4 flex w-full flex-wrap items-baseline justify-between gap-2 border-b border-[#D9D0C3] pb-2">
                    <span
                      className="text-[11px] uppercase tracking-[0.16em] text-[#26211C]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      III. Paleta botánica
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-[0.14em] text-[#233329]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      {activePalette.code}
                    </span>
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PALETTES.map((pal) => {
                      const active = pal.id === paletteId;
                      return (
                        <button
                          key={pal.id}
                          type="button"
                          onClick={() => {
                            setPaletteId(pal.id);
                            setConfirmation(null);
                            setLoadedPresetLabel(null);
                          }}
                          className={`border p-4 text-left transition ${
                            active
                              ? "border-[#233329] bg-[#F6F2EA]"
                              : "border-[#D9D0C3] bg-[#FFFFFF] hover:border-[#233329]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-[19px] text-[#26211C]"
                              style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                            >
                              {pal.label}
                            </span>
                            <span
                              className="text-[10px] tracking-[0.12em] text-[#26211C]/60"
                              style={{ fontFamily: "var(--font-mono), monospace" }}
                            >
                              {pal.code}
                            </span>
                          </div>
                          {/* Solid flat swatch strip */}
                          <div className="mt-3 flex h-4 w-full border border-[#D9D0C3]">
                            <span
                              className="flex-1"
                              style={{ backgroundColor: pal.colors.primary }}
                            />
                            <span
                              className="flex-1"
                              style={{ backgroundColor: pal.colors.secondary }}
                            />
                            <span
                              className="flex-1"
                              style={{ backgroundColor: pal.colors.light }}
                            />
                            <span
                              className="flex-1"
                              style={{ backgroundColor: pal.colors.foliage }}
                            />
                          </div>
                          <p className="mt-2.5 text-[12px] leading-[1.55] text-[#26211C]/75">
                            {pal.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* IV. Extras */}
                <fieldset>
                  <legend className="mb-4 flex w-full flex-wrap items-baseline justify-between gap-2 border-b border-[#D9D0C3] pb-2">
                    <span
                      className="text-[11px] uppercase tracking-[0.16em] text-[#26211C]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      IV. Detalles opcionales
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-[0.14em] text-[#26211C]/65"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      {extras.length}{" "}
                      {extras.length === 1 ? "seleccionado" : "seleccionados"}
                    </span>
                  </legend>
                  <div className="divide-y divide-[#D9D0C3] border border-[#D9D0C3] bg-[#FFFFFF]">
                    {EXTRAS.map((item) => {
                      const checked = extras.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className={`flex cursor-pointer items-center justify-between gap-4 px-4 py-4 transition ${
                            checked ? "bg-[#F6F2EA]" : "hover:bg-[#F6F2EA]/50"
                          }`}
                        >
                          <span className="flex items-start gap-3 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleExtra(item.id)}
                              className="sr-only"
                            />
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border transition ${
                                checked
                                  ? "border-[#233329] bg-[#233329] text-[#F6F2EA]"
                                  : "border-[#26211C]/40 bg-[#FFFFFF]"
                              }`}
                            >
                              {checked && <Check className="h-3 w-3 stroke-[2.5]" />}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[14px] font-medium text-[#26211C]">
                                {item.label}
                              </span>
                              <span className="block text-[12px] text-[#26211C]/65">
                                {item.detail}
                              </span>
                            </span>
                          </span>
                          <span
                            className="text-[12px] font-medium text-[#233329] whitespace-nowrap tabular-nums"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            +{formatPEN(item.price)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {/* V. Delivery District & Cotton Card Note */}
                <div className="space-y-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D9D0C3] pb-2">
                    <span
                      className="text-[11px] uppercase tracking-[0.16em] text-[#26211C]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      V. Despacho y dedicatoria
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-[0.14em] text-[#26211C]/60"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Lima Metropolitana
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="alore-district"
                        className="mb-1.5 block text-[10px] uppercase tracking-[0.14em] text-[#26211C]/75"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Distrito de entrega
                      </label>
                      <select
                        id="alore-district"
                        value={districtName}
                        onChange={(event) => {
                          setDistrictName(event.target.value);
                          setConfirmation(null);
                        }}
                        className="w-full border border-[#D9D0C3] bg-[#F6F2EA] px-3.5 py-3 text-[14px] text-[#26211C] focus:border-[#233329] focus:outline-none"
                      >
                        {DISTRICTS.map((dist) => (
                          <option key={dist.name} value={dist.name}>
                            {dist.name} — {formatPEN(dist.fee)} ({dist.eta})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="alore-recipient"
                        className="mb-1.5 block text-[10px] uppercase tracking-[0.14em] text-[#26211C]/75"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Para (opcional)
                      </label>
                      <input
                        id="alore-recipient"
                        type="text"
                        maxLength={48}
                        value={recipient}
                        onChange={(event) => {
                          setRecipient(event.target.value);
                          setConfirmation(null);
                        }}
                        placeholder="Ej. Valeria"
                        className="w-full border border-[#D9D0C3] bg-[#F6F2EA] px-3.5 py-3 text-[14px] text-[#26211C] placeholder:text-[#26211C]/40 focus:border-[#233329] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <p
                      className="mb-2 text-[10px] uppercase tracking-[0.14em] text-[#26211C]/75"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Franja horaria
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {DELIVERY_WINDOWS.map((win) => {
                        const active = win.id === deliveryWindow;
                        return (
                          <button
                            key={win.id}
                            type="button"
                            onClick={() => {
                              setDeliveryWindow(win.id);
                              setConfirmation(null);
                            }}
                            className={`border px-3.5 py-3 text-left transition ${
                              active
                                ? "border-[#233329] bg-[#233329] text-[#F6F2EA]"
                                : "border-[#D9D0C3] bg-[#F6F2EA] text-[#26211C] hover:border-[#233329]"
                            }`}
                          >
                            <span className="block text-[12px] font-medium">
                              {win.label}
                            </span>
                            <span
                              className={`mt-0.5 block text-[10px] ${
                                active ? "text-[#F6F2EA]/80" : "text-[#26211C]/65"
                              }`}
                              style={{ fontFamily: "var(--font-mono), monospace" }}
                            >
                              {win.id === "express" ? activeDistrict.eta : win.range}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label
                        htmlFor="alore-message"
                        className="text-[10px] uppercase tracking-[0.14em] text-[#26211C]/75"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Mensaje para la tarjeta de algodón
                      </label>
                      <span
                        className="text-[10px] text-[#26211C]/55 tabular-nums"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {cardMessage.length}/140
                      </span>
                    </div>
                    <textarea
                      id="alore-message"
                      rows={3}
                      maxLength={140}
                      value={cardMessage}
                      onChange={(event) => {
                        setCardMessage(event.target.value);
                        setConfirmation(null);
                      }}
                      placeholder="Escribe una dedicatoria breve..."
                      className="w-full resize-none border border-[#D9D0C3] bg-[#F6F2EA] px-3.5 py-3 text-[14px] leading-[1.6] text-[#26211C] placeholder:text-[#26211C]/40 focus:border-[#233329] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Right Preview Column */}
              <div className="lg:col-span-5 min-w-0 lg:sticky lg:top-24 space-y-6">
                {/* Flat pigment composition plate preview */}
                <div className="border border-[#D9D0C3] bg-[#FFFFFF] p-4 sm:p-5">
                  <div
                    className="mb-3 flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[#26211C]/65"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    <span>Vista de paleta activa</span>
                    <span className="tabular-nums">{activeSize.stems}</span>
                  </div>

                  <BotanicalSwatchPlate
                    palette={activePalette}
                    bloomTier={activeSize.bloomTier}
                    heightLabel={activeSize.height}
                    heightCm={activeSize.heightCm}
                    showVase={extras.includes("florero-gres")}
                    showCandle={extras.includes("vela-soya")}
                    showRibbon={extras.includes("lazo-seda")}
                  />

                  {/* Species legend */}
                  <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#D9D0C3] pt-3">
                    {activePalette.species.map((sp, idx) => {
                      const dotColor = [
                        activePalette.colors.primary,
                        activePalette.colors.secondary,
                        activePalette.colors.light,
                        activePalette.colors.foliage,
                      ][idx];
                      return (
                        <div
                          key={sp}
                          className="flex items-center gap-2 text-[12px] text-[#26211C]/80"
                        >
                          <span
                            className="h-2.5 w-2.5 shrink-0 border border-[#26211C]/25"
                            style={{ backgroundColor: dotColor }}
                          />
                          <span className="truncate">{sp}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live cotton letterpress card preview */}
                <div className="border border-[#D9D0C3] bg-[#F6F2EA] p-4">
                  <div className="border border-[#D9D0C3] bg-[#FFFFFF] px-5 py-7 text-center">
                    <div className="flex items-center justify-center gap-2 text-[#233329]">
                      <span className="h-px w-6 bg-[#D9D0C3]" aria-hidden="true" />
                      <Leaf className="h-3.5 w-3.5" />
                      <span className="h-px w-6 bg-[#D9D0C3]" aria-hidden="true" />
                    </div>
                    <p
                      className="mt-3 text-[9px] uppercase tracking-[0.2em] text-[#B36A5E]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      {recipient.trim()
                        ? `Para ${recipient.trim()}`
                        : "Tarjeta en algodón 300 g"}
                    </p>
                    <p
                      className="mt-3 min-h-[52px] italic text-[18px] leading-[1.45] text-[#26211C] break-words"
                      style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                    >
                      “{cardMessage.trim() || "Tu dedicatoria impresa aparecerá aquí."}”
                    </p>
                    <p
                      className="mt-4 italic text-[13px] text-[#26211C]/55"
                      style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                    >
                      — Alore, Miraflores
                    </p>
                  </div>
                </div>

                {/* Order total / confirmation */}
                <AnimatePresence mode="wait">
                {confirmation ? (
                  <motion.div
                    key="alore-order-confirmed"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: BOTANICAL_EASE }}
                    role="status"
                    aria-live="polite"
                    className="border border-[#233329] bg-[#F6F2EA] p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-[#D9D0C3] pb-3">
                      <div>
                        <p
                          className="text-[10px] uppercase tracking-[0.18em] text-[#B36A5E]"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          Despacho registrado
                        </p>
                        <p
                          className="mt-1 text-[23px] text-[#26211C]"
                          style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                        >
                          Pedido {confirmation.code}
                        </p>
                      </div>
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center bg-[#233329] text-[#F6F2EA]">
                        <Check className="h-4 w-4" />
                      </span>
                    </div>

                    <dl className="space-y-2 text-[13px]">
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#26211C]/65">Composición</dt>
                        <dd className="text-right font-medium text-[#26211C]">
                          {confirmation.size} · {confirmation.palette}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#26211C]/65">Ocasión</dt>
                        <dd className="text-right text-[#26211C]">
                          {confirmation.occasion}
                        </dd>
                      </div>
                      {confirmation.extras.length > 0 && (
                        <div className="flex justify-between gap-3">
                          <dt className="text-[#26211C]/65">Extras</dt>
                          <dd className="text-right text-[#26211C]">
                            {confirmation.extras.join(", ")}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#26211C]/65">Destino</dt>
                        <dd className="text-right text-[#26211C]">
                          {confirmation.district} · {confirmation.windowLabel} (
                          {confirmation.windowRange})
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#26211C]/65">Destinatario</dt>
                        <dd className="text-right text-[#26211C]">
                          {confirmation.recipient}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 border-t border-[#D9D0C3] pt-2.5 font-medium">
                        <dt className="text-[#26211C]">Total estimado</dt>
                        <dd
                          className="text-[20px] text-[#233329] tabular-nums"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          {formatPEN(confirmation.total)}
                        </dd>
                      </div>
                    </dl>

                    <p className="text-[11px] leading-[1.55] text-[#26211C]/65">
                      Simulación de despacho express para este caso de estudio. No se ha
                      realizado ningún cobro real.
                    </p>

                    <button
                      type="button"
                      onClick={() => setConfirmation(null)}
                      className="w-full border border-[#233329] bg-[#FFFFFF] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#233329] transition hover:bg-[#233329] hover:text-[#F6F2EA]"
                    >
                      Editar composición
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="alore-order-summary"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: BOTANICAL_EASE }}
                    className="border border-[#D9D0C3] bg-[#F6F2EA] p-5 space-y-4"
                  >
                    <dl className="space-y-2.5 text-[13px]">
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#26211C]/70">
                          Ramo {activeSize.label} ({activeOccasion.label})
                        </dt>
                        <dd
                          className="text-[#26211C] tabular-nums"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          {formatPEN(activeSize.price)}
                        </dd>
                      </div>
                      {extras.length > 0 && (
                        <div className="flex justify-between gap-3">
                          <dt className="text-[#26211C]/70">
                            Extras ({extras.length})
                          </dt>
                          <dd
                            className="text-[#26211C] tabular-nums"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            {formatPEN(extrasSubtotal)}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#26211C]/70">
                          Delivery · {activeDistrict.name}
                        </dt>
                        <dd
                          className="text-[#26211C] tabular-nums"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          {formatPEN(activeDistrict.fee)}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between border-t border-[#D9D0C3] pt-3">
                        <dt
                          className="text-[11px] uppercase tracking-[0.16em] text-[#26211C]"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          Total
                        </dt>
                        <dd
                          className="text-[28px] leading-none text-[#233329] tabular-nums"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          {formatPEN(grandTotal)}
                        </dd>
                      </div>
                    </dl>

                    <button
                      type="submit"
                      className="w-full border border-[#233329] bg-[#233329] px-5 py-3.5 text-[12px] font-medium uppercase tracking-[0.12em] text-[#F6F2EA] transition hover:bg-[#26211C]"
                    >
                      Confirmar pedido express · {formatPEN(grandTotal)}
                    </button>

                    <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#26211C]/65">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#B36A5E]" />
                      <span>
                        {activeWindow.label}:{" "}
                        {activeWindow.id === "express"
                          ? activeDistrict.eta
                          : activeWindow.range}
                      </span>
                    </p>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
            </form>
          </div>
        </section>

        {/* 4. Bodas Íntimas, Eventos & Suscripciones Florales */}
        <section
          id="eventos"
          className="scroll-mt-16 border-b border-[#D9D0C3] bg-[#F6F2EA]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-24">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, ease: BOTANICAL_EASE }}
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#D9D0C3] pb-8"
            >
              <div>
                <p
                  className="text-[11px] uppercase tracking-[0.18em] text-[#B36A5E]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  03 · Residencias, restaurantes y bodas
                </p>
                <h2
                  className="mt-2 font-normal text-[36px] sm:text-[46px] leading-[1.06] tracking-[-0.02em] text-[#26211C]"
                  style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                >
                  Bodas íntimas, eventos y{" "}
                  <em className="italic text-[#233329]">suscripciones</em>
                </h2>
              </div>
              <p className="max-w-md text-[14px] leading-[1.7] text-[#26211C]/75">
                Diseñamos dirección floral a escala humana para casas, hoteles boutique
                y mesas de comedor en Miraflores, Barranco y San Isidro.
              </p>
            </motion.div>

            {/* 3 Formats Grid */}
            <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 border-l border-t border-[#D9D0C3]">
              {EVENT_FORMATS.map((fmt, idx) => {
                const selected = fmt.id === selectedEventFormat;
                return (
                  <motion.article
                    key={fmt.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{
                      duration: 0.48,
                      delay: idx * 0.06,
                      ease: BOTANICAL_EASE,
                    }}
                    className={`relative flex flex-col justify-between border-r border-b border-[#D9D0C3] p-6 sm:p-8 transition-colors duration-300 ${
                      selected ? "bg-[#233329] text-[#F6F2EA]" : "bg-[#FFFFFF] text-[#26211C]"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="alore-event-active-bar"
                        transition={{ type: "spring", stiffness: 380, damping: 34 }}
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[3px] bg-[#B36A5E]"
                      />
                    )}
                    <div>
                      <div
                        className={`flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] ${
                          selected ? "text-[#F6F2EA]/75" : "text-[#B36A5E]"
                        }`}
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        <span>
                          {fmt.code} · {fmt.eyebrow}
                        </span>
                      </div>

                      <h3
                        className="mt-4 text-[26px] leading-[1.16]"
                        style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                      >
                        {fmt.title}
                      </h3>

                      <p
                        className={`mt-2 text-[16px] font-medium tabular-nums ${
                          selected ? "text-[#F6F2EA]" : "text-[#233329]"
                        }`}
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {fmt.priceLabel}
                      </p>

                      <p
                        className={`mt-1 text-[11px] uppercase tracking-[0.1em] ${
                          selected ? "text-[#F6F2EA]/70" : "text-[#26211C]/60"
                        }`}
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {fmt.cadence}
                      </p>

                      <p
                        className={`mt-5 text-[14px] leading-[1.68] ${
                          selected ? "text-[#F6F2EA]/85" : "text-[#26211C]/80"
                        }`}
                      >
                        {fmt.description}
                      </p>

                      <ul
                        className={`mt-6 space-y-2.5 border-t pt-5 text-[13px] ${
                          selected
                            ? "border-[#F6F2EA]/20 text-[#F6F2EA]/90"
                            : "border-[#D9D0C3] text-[#26211C]/80"
                        }`}
                      >
                        {fmt.includes.map((line) => (
                          <li key={line} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className={`mt-1.5 h-1.5 w-1.5 shrink-0 ${
                                selected ? "bg-[#B36A5E]" : "bg-[#233329]"
                              }`}
                            />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedEventFormat(fmt.id);
                        setEventConfirmation(null);
                      }}
                      className={`mt-8 flex w-full items-center justify-between border px-4 py-3 text-[11px] font-medium uppercase tracking-[0.11em] transition ${
                        selected
                          ? "border-[#F6F2EA] bg-[#F6F2EA] text-[#233329]"
                          : "border-[#233329] bg-[#FFFFFF] text-[#233329] hover:bg-[#233329] hover:text-[#F6F2EA]"
                      }`}
                    >
                      <span>
                        {selected ? "Formato seleccionado" : "Solicitar consulta"}
                      </span>
                      <ArrowDownRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  </motion.article>
                );
              })}
            </div>

            {/* Direct consultation strip */}
            <div className="mt-8 border border-[#D9D0C3] bg-[#FFFFFF] p-6 sm:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-4 min-w-0">
                  <p
                    className="text-[10px] uppercase tracking-[0.18em] text-[#B36A5E]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    Consulta directa
                  </p>
                  <h3
                    className="mt-2 text-[24px] leading-[1.2] text-[#26211C]"
                    style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                  >
                    {activeEventFormat.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-[1.65] text-[#26211C]/75">
                    Déjanos tus datos de referencia para preparar una propuesta de paleta
                    y presupuesto sin compromiso. Ideal para{" "}
                    {activeEventFormat.audience.toLowerCase()}.
                  </p>
                </div>

                <div className="lg:col-span-8 min-w-0">
                  <AnimatePresence mode="wait">
                  {eventConfirmation ? (
                    <motion.div
                      key="alore-event-confirmed"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25, ease: BOTANICAL_EASE }}
                      role="status"
                      aria-live="polite"
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#233329] bg-[#F6F2EA] p-5"
                    >
                      <div>
                        <p
                          className="text-[10px] uppercase tracking-[0.16em] text-[#B36A5E]"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          Solicitud registrada · {eventConfirmation.code}
                        </p>
                        <p className="mt-1 text-[14px] text-[#26211C]">
                          <strong>{eventConfirmation.formatTitle}</strong> para{" "}
                          {eventConfirmation.contactName} ({eventConfirmation.district} ·{" "}
                          {eventConfirmation.date}). Te responderemos a{" "}
                          <span className="underline">{eventConfirmation.email}</span>.
                        </p>
                        <p className="mt-1 text-[11px] text-[#26211C]/60">
                          Simulación de contacto para este caso de estudio.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEventConfirmation(null)}
                        className="shrink-0 border border-[#233329] bg-[#FFFFFF] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.1em] text-[#233329] hover:bg-[#233329] hover:text-[#F6F2EA]"
                      >
                        Nueva consulta
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="alore-event-form"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: BOTANICAL_EASE }}
                      onSubmit={handleEventInquiry}
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
                    >
                      <div>
                        <label
                          htmlFor="alore-event-name"
                          className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#26211C]/70"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          Nombre o marca
                        </label>
                        <input
                          id="alore-event-name"
                          type="text"
                          required
                          value={eventName}
                          onChange={(event) => setEventName(event.target.value)}
                          placeholder="Ej. Casa Barranco"
                          className="w-full border border-[#D9D0C3] bg-[#F6F2EA] px-3 py-2.5 text-[13px] text-[#26211C] placeholder:text-[#26211C]/40 focus:border-[#233329] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="alore-event-district"
                          className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#26211C]/70"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          Distrito
                        </label>
                        <select
                          id="alore-event-district"
                          value={eventDistrict}
                          onChange={(event) => setEventDistrict(event.target.value)}
                          className="w-full border border-[#D9D0C3] bg-[#F6F2EA] px-3 py-2.5 text-[13px] text-[#26211C] focus:border-[#233329] focus:outline-none"
                        >
                          {DISTRICTS.map((dist) => (
                            <option key={dist.name} value={dist.name}>
                              {dist.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="alore-event-date"
                          className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#26211C]/70"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          Fecha estimada
                        </label>
                        <input
                          id="alore-event-date"
                          type="text"
                          value={eventDate}
                          onChange={(event) => setEventDate(event.target.value)}
                          placeholder="Ej. 18 de mayo"
                          className="w-full border border-[#D9D0C3] bg-[#F6F2EA] px-3 py-2.5 text-[13px] text-[#26211C] placeholder:text-[#26211C]/40 focus:border-[#233329] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="alore-event-email"
                          className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#26211C]/70"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          Correo
                        </label>
                        <input
                          id="alore-event-email"
                          type="email"
                          required
                          value={eventEmail}
                          onChange={(event) => setEventEmail(event.target.value)}
                          placeholder="hola@ejemplo.pe"
                          className="w-full border border-[#D9D0C3] bg-[#F6F2EA] px-3 py-2.5 text-[13px] text-[#26211C] placeholder:text-[#26211C]/40 focus:border-[#233329] focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 pt-2">
                        <p className="text-[11px] text-[#26211C]/60">
                          Atención de bodas y suscripciones:{" "}
                          <span className="font-medium text-[#26211C]">
                            hola@alorefloral.pe
                          </span>
                        </p>
                        <button
                          type="submit"
                          className="border border-[#233329] bg-[#233329] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#F6F2EA] transition hover:bg-[#26211C]"
                        >
                          Solicitar propuesta
                        </button>
                      </div>
                    </motion.form>
                  )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Manual de Conservación Botánica & Preguntas Frecuentes */}
        <section
          id="cuidado"
          className="scroll-mt-16 border-b border-[#D9D0C3] bg-[#FFFFFF]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-24">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, ease: BOTANICAL_EASE }}
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#D9D0C3] pb-8"
            >
              <div>
                <p
                  className="text-[11px] uppercase tracking-[0.18em] text-[#B36A5E]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  04 · Archivo post-entrega
                </p>
                <h2
                  className="mt-2 font-normal text-[36px] sm:text-[46px] leading-[1.06] tracking-[-0.02em] text-[#26211C]"
                  style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                >
                  Manual de <em className="italic text-[#233329]">conservación</em>
                </h2>
              </div>
              <p className="max-w-md text-[14px] leading-[1.7] text-[#26211C]/75">
                Cada flor responde distinto a la humedad y la luz de Lima. Consulta agua,
                corte de tallo, iluminación y ritmo de cambio por especie.
              </p>
            </motion.div>

            {/* Care Guide Tabs with sliding hairline */}
            <div
              role="tablist"
              aria-label="Guía de cuidado por especie"
              className="mt-8 flex flex-wrap gap-0 border-b border-[#D9D0C3]"
            >
              {CARE_GUIDES.map((guide) => {
                const selected = guide.id === activeCareTab;
                return (
                  <button
                    key={guide.id}
                    type="button"
                    role="tab"
                    id={`tab-${guide.id}`}
                    aria-selected={selected}
                    aria-controls={`panel-${guide.id}`}
                    onClick={() => setActiveCareTab(guide.id)}
                    className={`relative -mb-px px-4 sm:px-6 py-3.5 text-[13px] transition-colors whitespace-nowrap ${
                      selected
                        ? "text-[#233329] font-medium"
                        : "text-[#26211C]/60 hover:text-[#26211C]"
                    }`}
                  >
                    {guide.label}
                    {selected && (
                      <motion.span
                        layoutId="alore-care-tab-indicator"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#233329]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Tab Panel */}
            <AnimatePresence mode="wait">
            <motion.div
              key={activeCare.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: BOTANICAL_EASE }}
              role="tabpanel"
              id={`panel-${activeCare.id}`}
              aria-labelledby={`tab-${activeCare.id}`}
              className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
            >
              <div className="lg:col-span-5 min-w-0 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center border border-[#233329] bg-[#F6F2EA] text-[#233329]">
                    <span
                      className="text-[9px] tracking-[0.18em] text-[#B36A5E]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      {activeCare.num}
                    </span>
                    <span
                      className="mt-0.5 italic text-[18px] leading-none"
                      style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                    >
                      {activeCare.abbr}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h3
                      className="text-[28px] leading-[1.15] text-[#26211C]"
                      style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                    >
                      {activeCare.label}
                    </h3>
                    <p
                      className="mt-1 italic text-[15px] text-[#B36A5E]"
                      style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                    >
                      {activeCare.latin}
                    </p>
                  </div>
                </div>

                <p className="text-[14px] leading-[1.7] text-[#26211C]/80">
                  {activeCare.summary}
                </p>

                {/* 4 key care specs: agua, tallo, luz, cambio + clima */}
                <div className="divide-y divide-[#D9D0C3] border-t border-b border-[#D9D0C3]">
                  <div className="flex items-center gap-3 py-3">
                    <Droplets className="h-4 w-4 shrink-0 text-[#233329]" />
                    <div className="min-w-0">
                      <span
                        className="block text-[9px] uppercase tracking-[0.14em] text-[#26211C]/55"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Agua
                      </span>
                      <span className="block text-[13px] font-medium text-[#26211C]">
                        {activeCare.watering}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 py-3">
                    <Scissors className="h-4 w-4 shrink-0 text-[#B36A5E]" />
                    <div className="min-w-0">
                      <span
                        className="block text-[9px] uppercase tracking-[0.14em] text-[#26211C]/55"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Tallo
                      </span>
                      <span className="block text-[13px] font-medium text-[#26211C]">
                        {activeCare.stemCut}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 py-3">
                    <Sun className="h-4 w-4 shrink-0 text-[#233329]" />
                    <div className="min-w-0">
                      <span
                        className="block text-[9px] uppercase tracking-[0.14em] text-[#26211C]/55"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Luz
                      </span>
                      <span className="block text-[13px] font-medium text-[#26211C]">
                        {activeCare.light}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 py-3">
                    <RefreshCw className="h-4 w-4 shrink-0 text-[#B36A5E]" />
                    <div className="min-w-0">
                      <span
                        className="block text-[9px] uppercase tracking-[0.14em] text-[#26211C]/55"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Cambio
                      </span>
                      <span className="block text-[13px] font-medium text-[#26211C]">
                        {activeCare.changeCycle}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 py-3">
                    <Thermometer className="h-4 w-4 shrink-0 text-[#233329]" />
                    <div className="min-w-0">
                      <span
                        className="block text-[9px] uppercase tracking-[0.14em] text-[#26211C]/55"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Temperatura
                      </span>
                      <span className="block text-[13px] font-medium text-[#26211C]">
                        {activeCare.climate}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 min-w-0 space-y-8">
                {/* Conservation indicators */}
                <div className="border border-[#D9D0C3] bg-[#F6F2EA] p-6 space-y-5">
                  <p
                    className="text-[10px] uppercase tracking-[0.16em] text-[#26211C]/65"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    Indicadores de conservación
                  </p>
                  {activeCare.metrics.map((metric) => (
                    <div key={metric.label} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-4 text-[13px]">
                        <span className="text-[#26211C]/85">{metric.label}</span>
                        <span
                          className="text-[11px] text-[#233329] tabular-nums"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          {metric.valueLabel}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden bg-[#FFFFFF] border border-[#D9D0C3]">
                        <motion.div
                          initial={{ width: "0%" }}
                          animate={{ width: `${metric.percent}%` }}
                          transition={{ duration: 0.65, ease: BOTANICAL_EASE }}
                          className="h-full"
                          style={{
                            backgroundColor:
                              metric.tone === "cypress" ? "#233329" : "#B36A5E",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* 3 ritual steps */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {activeCare.steps.map((step) => (
                    <div key={step.index} className="border-t border-[#233329] pt-3">
                      <span
                        className="text-[10px] tracking-[0.16em] text-[#B36A5E]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {step.index}
                      </span>
                      <h4
                        className="mt-1.5 text-[19px] leading-[1.25] text-[#26211C]"
                        style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                      >
                        {step.title}
                      </h4>
                      <p className="mt-2 text-[13px] leading-[1.6] text-[#26211C]/75">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-l-2 border-[#B36A5E] bg-[#F6F2EA] px-5 py-4 text-[13px] leading-[1.65] text-[#26211C]/85">
                  <strong className="font-semibold text-[#233329]">Nota de Lima: </strong>
                  {activeCare.limaTip}
                </div>
              </div>
            </motion.div>
            </AnimatePresence>

            {/* Accordion FAQ */}
            <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#D9D0C3] pt-16">
              <div className="lg:col-span-4 min-w-0">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[#B36A5E]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Dudas habituales
                </p>
                <h3
                  className="mt-2 text-[30px] sm:text-[34px] leading-[1.1] text-[#26211C]"
                  style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                >
                  Preguntas <em className="italic text-[#233329]">frecuentes</em>
                </h3>
                <p className="mt-4 text-[14px] leading-[1.68] text-[#26211C]/75">
                  Respuestas claras sobre franjas de envío en Lima, flores peruanas de
                  estación, pedidos para empresas y retiro en taller.
                </p>
              </div>

              <div className="lg:col-span-8 min-w-0 divide-y divide-[#D9D0C3] border-t border-b border-[#D9D0C3]">
                {FAQ_ITEMS.map((item) => {
                  const isOpen = openFaqId === item.id;
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? "" : item.id)}
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${item.id}`}
                        className="flex w-full items-center justify-between gap-4 py-5 text-left transition hover:text-[#233329]"
                      >
                        <span
                          className="text-[18px] sm:text-[19px] leading-[1.3] text-[#26211C]"
                          style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                        >
                          {item.question}
                        </span>
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-[#D9D0C3] text-[#233329]">
                          {isOpen ? (
                            <Minus className="h-3.5 w-3.5" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            key={`faq-panel-${item.id}`}
                            id={`faq-panel-${item.id}`}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.28, ease: BOTANICAL_EASE }}
                            className="overflow-hidden"
                          >
                            <div className="pb-5 pr-8 text-[14px] leading-[1.7] text-[#26211C]/80">
                              {item.answer}
                            </div>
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

        {/* 6. El Estudio en Miraflores & Pedido Express */}
        <section
          id="estudio"
          className="scroll-mt-16 bg-[#F6F2EA]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left: Hours & Lima coverage zones */}
              <div className="lg:col-span-7 min-w-0 space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_ONCE}
                  transition={{ duration: 0.6, ease: BOTANICAL_EASE }}
                >
                  <p
                    className="text-[11px] uppercase tracking-[0.18em] text-[#B36A5E]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    05 · Visitas y despacho
                  </p>
                  <h2
                    className="mt-2 font-normal text-[36px] sm:text-[44px] leading-[1.08] tracking-[-0.02em] text-[#26211C]"
                    style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                  >
                    El estudio en <em className="italic text-[#233329]">Miraflores</em>
                  </h2>
                  <p className="mt-4 max-w-xl text-[14px] leading-[1.7] text-[#26211C]/80">
                    Preparamos cada pedido a mano en nuestro taller de Miraflores. Elige
                    un distrito de cobertura para actualizar al instante el estimado de
                    envío en tu resumen express.
                  </p>
                </motion.div>

                {/* Hours */}
                <div className="grid grid-cols-1 sm:grid-cols-2 border border-[#D9D0C3] bg-[#FFFFFF] divide-y sm:divide-y-0 sm:divide-x divide-[#D9D0C3]">
                  <div className="p-5">
                    <p
                      className="text-[10px] uppercase tracking-[0.16em] text-[#B36A5E]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Horario de taller
                    </p>
                    <p className="mt-2 text-[14px] text-[#26211C]">
                      Lunes a sábado · 09:30 – 19:00
                    </p>
                    <p className="mt-1 text-[14px] text-[#26211C]">
                      Domingos · 10:00 – 15:00
                    </p>
                  </div>
                  <div className="p-5">
                    <p
                      className="text-[10px] uppercase tracking-[0.16em] text-[#B36A5E]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Retiro y consultas
                    </p>
                    <p className="mt-2 text-[14px] text-[#26211C]">
                      Pedidos express hoy hasta las 16:00
                    </p>
                    <p className="mt-1 text-[13px] text-[#26211C]/70">
                      hola@alorefloral.pe
                    </p>
                  </div>
                </div>

                {/* Interactive Lima Coverage Table */}
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p
                      className="text-[10px] uppercase tracking-[0.16em] text-[#26211C]/70"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Cobertura de reparto en Lima (haz clic para elegir)
                    </p>
                    <MapPin className="h-3.5 w-3.5 text-[#233329] shrink-0" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 border-l border-t border-[#D9D0C3]">
                    {DISTRICTS.map((dist) => {
                      const active = dist.name === districtName;
                      return (
                        <button
                          key={dist.name}
                          type="button"
                          onClick={() => {
                            setDistrictName(dist.name);
                            setConfirmation(null);
                          }}
                          className={`flex items-center justify-between gap-3 border-r border-b border-[#D9D0C3] px-4 py-3.5 text-left transition ${
                            active
                              ? "bg-[#233329] text-[#F6F2EA]"
                              : "bg-[#FFFFFF] text-[#26211C] hover:bg-[#F6F2EA]"
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="block text-[14px] font-medium">
                              {dist.name}
                            </span>
                            <span
                              className={`block text-[10px] uppercase tracking-[0.1em] ${
                                active ? "text-[#F6F2EA]/75" : "text-[#26211C]/55"
                              }`}
                              style={{ fontFamily: "var(--font-mono), monospace" }}
                            >
                              {dist.eta}
                            </span>
                          </div>
                          <span
                            className={`text-[12px] font-medium tabular-nums whitespace-nowrap ${
                              active ? "text-[#F6F2EA]" : "text-[#233329]"
                            }`}
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            {formatPEN(dist.fee)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Flat Summary Card */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.6, delay: 0.08, ease: BOTANICAL_EASE }}
                className="lg:col-span-5 min-w-0"
              >
                <div className="border border-[#233329] bg-[#FFFFFF] p-6 sm:p-8 space-y-6">
                  <div className="border-b border-[#D9D0C3] pb-4">
                    <p
                      className="text-[10px] uppercase tracking-[0.18em] text-[#B36A5E]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Pedido express activo
                    </p>
                    <h3
                      className="mt-1.5 text-[26px] leading-[1.2] text-[#26211C]"
                      style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                    >
                      Ramo {activeSize.label} · {activePalette.label}
                    </h3>
                  </div>

                  {/* Flat swatch preview strip */}
                  <div className="flex h-5 w-full border border-[#D9D0C3]">
                    <span
                      className="flex-1"
                      style={{ backgroundColor: activePalette.colors.primary }}
                    />
                    <span
                      className="flex-1"
                      style={{ backgroundColor: activePalette.colors.secondary }}
                    />
                    <span
                      className="flex-1"
                      style={{ backgroundColor: activePalette.colors.light }}
                    />
                    <span
                      className="flex-1"
                      style={{ backgroundColor: activePalette.colors.foliage }}
                    />
                  </div>

                  <dl className="space-y-2.5 text-[13px]">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#26211C]/65">Ocasión</dt>
                      <dd className="text-right font-medium text-[#26211C]">
                        {activeOccasion.label}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#26211C]/65">Volumen</dt>
                      <dd className="text-right text-[#26211C]">
                        {activeSize.stems} · {activeSize.height}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#26211C]/65">Distrito y envío</dt>
                      <dd
                        className="text-right text-[#26211C] tabular-nums"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {activeDistrict.name} · {formatPEN(activeDistrict.fee)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#26211C]/65">Franja</dt>
                      <dd className="text-right text-[#26211C]">
                        {activeWindow.label}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-[#D9D0C3] pt-3">
                      <dt
                        className="text-[11px] uppercase tracking-[0.16em] text-[#26211C]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Total estimado
                      </dt>
                      <dd
                        className="text-[28px] leading-none text-[#233329] tabular-nums"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {formatPEN(grandTotal)}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(true)}
                      className="flex-1 border border-[#233329] bg-[#233329] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#F6F2EA] transition hover:bg-[#26211C]"
                    >
                      Revisar pedido
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection("taller")}
                      className="flex-1 border border-[#233329] bg-[#FFFFFF] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#233329] transition hover:bg-[#F6F2EA]"
                    >
                      Ir al taller
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      {/* Solid Deep Cypress Footer with pb-24 clearance for ShowcaseFloatingBar */}
      <footer className="bg-[#233329] text-[#F6F2EA] pb-24">
        <div className="mx-auto max-w-7xl px-5 pt-16 pb-10 md:px-10 md:pt-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 border-b border-[#F6F2EA]/20 pb-14">
            <div className="md:col-span-5 min-w-0">
              <span
                className="italic text-[38px] leading-none text-[#F6F2EA]"
                style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
              >
                Alore
              </span>
              <p className="mt-4 max-w-sm text-[14px] leading-[1.7] text-[#F6F2EA]/80">
                Estudio botánico contemporáneo en Miraflores. Arreglos de estación,
                dirección floral para bodas íntimas, suscripciones y detalles en
                cerámica utilitaria.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 min-w-0">
              <h3
                className="text-[10px] uppercase tracking-[0.18em] text-[#B36A5E]"
                style={{ fontFamily: "var(--font-mono), monospace" }}
              >
                Horario de estudio
              </h3>
              <p className="text-[13px] text-[#F6F2EA]/85">
                Lunes a sábado · 09:30 – 19:00
              </p>
              <p className="text-[13px] text-[#F6F2EA]/85">
                Domingos · 10:00 – 15:00
              </p>
              <p
                className="pt-1 text-[10px] uppercase tracking-[0.12em] text-[#F6F2EA]/70"
                style={{ fontFamily: "var(--font-mono), monospace" }}
              >
                Pedidos hoy hasta las 16:00
              </p>
            </div>

            <div className="md:col-span-4 space-y-2.5 min-w-0">
              <h3
                className="text-[10px] uppercase tracking-[0.18em] text-[#B36A5E]"
                style={{ fontFamily: "var(--font-mono), monospace" }}
              >
                Delivery express en Lima
              </h3>
              <p className="flex items-start gap-2 text-[13px] leading-[1.6] text-[#F6F2EA]/85">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F6F2EA]" />
                <span>
                  Miraflores, San Isidro, Barranco, Surco, Lince, Magdalena, San Borja
                  y La Molina. Otros distritos bajo coordinación previa.
                </span>
              </p>
              <p className="text-[12px] text-[#F6F2EA]/75">
                Consultas de bodas y suscripciones: hola@alorefloral.pe
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-[#F6F2EA]/65">
            <p
              className="uppercase tracking-[0.12em]"
              style={{ fontFamily: "var(--font-mono), monospace" }}
            >
              Alore Diseño Floral · Miraflores, Lima
            </p>
            <p>
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </p>
          </div>
        </div>
      </footer>

      {/* Flat Slide-Over Order Summary Drawer */}
      <AnimatePresence>
      {drawerOpen && (
        <motion.div
          key="alore-drawer-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: BOTANICAL_EASE }}
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Resumen de pedido Alore"
        >
          <button
            type="button"
            className="flex-1 bg-[#26211C]/60"
            onClick={() => setDrawerOpen(false)}
            aria-label="Cerrar resumen de pedido"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.34, ease: BOTANICAL_EASE }}
            className="flex h-full w-full max-w-md flex-col border-l border-[#D9D0C3] bg-[#FFFFFF] text-[#26211C]"
          >
            <div className="flex items-center justify-between border-b border-[#D9D0C3] px-6 py-5">
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[#B36A5E]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Resumen de pedido
                </p>
                <h2
                  className="text-[22px] leading-tight text-[#26211C]"
                  style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                >
                  Tu ramo Alore
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-9 w-9 items-center justify-center border border-[#D9D0C3] text-[#26211C] hover:border-[#233329]"
                aria-label="Cerrar panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <div className="border border-[#D9D0C3] bg-[#F6F2EA] p-4 space-y-3">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-[#26211C]">
                    Ramo {activeSize.label} ({activeSize.stems})
                  </span>
                  <span
                    className="tabular-nums text-[#233329]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    {formatPEN(activeSize.price)}
                  </span>
                </div>
                <div className="flex h-3.5 w-full border border-[#D9D0C3]">
                  <span
                    className="flex-1"
                    style={{ backgroundColor: activePalette.colors.primary }}
                  />
                  <span
                    className="flex-1"
                    style={{ backgroundColor: activePalette.colors.secondary }}
                  />
                  <span
                    className="flex-1"
                    style={{ backgroundColor: activePalette.colors.light }}
                  />
                  <span
                    className="flex-1"
                    style={{ backgroundColor: activePalette.colors.foliage }}
                  />
                </div>
                <p
                  className="text-[10px] uppercase tracking-[0.12em] text-[#26211C]/70"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  {activePalette.code} · {activePalette.label} · {activeOccasion.label}
                </p>
              </div>

              {/* Quick extras toggles */}
              <div>
                <p
                  className="mb-2.5 text-[10px] uppercase tracking-[0.16em] text-[#26211C]/70"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Detalles adicionales
                </p>
                <div className="divide-y divide-[#D9D0C3] border border-[#D9D0C3]">
                  {EXTRAS.map((item) => {
                    const checked = extras.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className="flex cursor-pointer items-center justify-between gap-3 px-3.5 py-3 text-[13px] hover:bg-[#F6F2EA]"
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleExtra(item.id)}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`flex h-4 w-4 shrink-0 items-center justify-center border ${
                              checked
                                ? "border-[#233329] bg-[#233329] text-[#F6F2EA]"
                                : "border-[#26211C]/40 bg-[#FFFFFF]"
                            }`}
                          >
                            {checked && <Check className="h-3 w-3 stroke-[2.5]" />}
                          </span>
                          <span>{item.label}</span>
                        </span>
                        <span
                          className="text-[11px] tabular-nums text-[#233329]"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          +{formatPEN(item.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Cotton note snippet */}
              <div className="border border-[#D9D0C3] bg-[#F6F2EA] p-4">
                <p
                  className="text-[9px] uppercase tracking-[0.18em] text-[#B36A5E]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  {recipient.trim()
                    ? `Tarjeta para ${recipient.trim()}`
                    : "Tarjeta de algodón 300 g"}
                </p>
                <p
                  className="mt-2 italic text-[15px] leading-[1.45] text-[#26211C]"
                  style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                >
                  “{cardMessage.trim() || "Sin dedicatoria escrita."}”
                </p>
              </div>

              {/* Confirmation inside drawer if confirmed */}
              <AnimatePresence initial={false}>
                {confirmation && (
                  <motion.div
                    key="alore-drawer-confirmation"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.24, ease: BOTANICAL_EASE }}
                    role="status"
                    aria-live="polite"
                    className="border border-[#233329] bg-[#F6F2EA] p-4 space-y-1.5"
                  >
                    <p
                      className="text-[10px] uppercase tracking-[0.16em] text-[#B36A5E]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Pedido confirmado · {confirmation.code}
                    </p>
                    <p className="text-[12px] leading-[1.55] text-[#26211C]/80">
                      Simulación registrada para {confirmation.district} (
                      {confirmation.windowRange}). No se realizó ningún cobro real.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="border-t border-[#D9D0C3] bg-[#F6F2EA] px-6 py-5 space-y-3">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#26211C]/70">
                  Delivery · {activeDistrict.name}
                </span>
                <span
                  className="tabular-nums text-[#26211C]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  {formatPEN(activeDistrict.fee)}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#D9D0C3] pt-3">
                <span
                  className="text-[11px] uppercase tracking-[0.16em] text-[#26211C]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Total estimado
                </span>
                <span
                  className="text-[26px] leading-none text-[#233329] tabular-nums"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  {formatPEN(grandTotal)}
                </span>
              </div>

              <button
                type="button"
                onClick={confirmOrder}
                className="w-full border border-[#233329] bg-[#233329] px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#F6F2EA] transition hover:bg-[#26211C]"
              >
                {confirmation ? "Registrar nuevo pedido" : "Confirmar pedido express"}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("taller")}
                className="w-full border border-[#D9D0C3] bg-[#FFFFFF] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.11em] text-[#26211C] transition hover:border-[#233329]"
              >
                Personalizar en taller
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}

export default AloreFloralSite;
