'use client';

import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Menu,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';

type CategoryId = 'todas' | 'mesa' | 'vasijas' | 'servicio';
type GlazeId = 'hueso' | 'arena' | 'oxido' | 'basalto';
type PieceId =
  | 'bowl-marea'
  | 'plato-llano-sal'
  | 'jarra-pacifico'
  | 'vasija-duna'
  | 'taza-ceniza'
  | 'fuente-costa';
type StudioTab = 'talleres' | 'restaurantes';
type WorkshopId = 'torno-inicial' | 'modelado-mano' | 'esmaltes-minerales';
type DeliveryMode = 'recojo' | 'envio';
type VenueType = 'degustacion' | 'cafeteria' | 'barra';
type ProgramId = 'barra-marina' | 'cafe-especialidad' | 'cocina-autor';

interface ProcessStage {
  roman: string;
  code: string;
  title: string;
  duration: string;
  tempLabel: string;
  summary: string;
  detail: string;
}

interface KilnPhase {
  label: string;
  temp: string;
  note: string;
  widthPercent: number;
  tone: string;
}

interface TablewareProgram {
  id: ProgramId;
  code: string;
  title: string;
  subtitle: string;
  venueType: VenueType;
  recommendedGlaze: GlazeId;
  recommendedPieces: number;
  minRun: number;
  firingTime: string;
  leadTime: string;
  piecesList: string;
  summary: string;
  prefillNote: string;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface GlazeSpec {
  id: GlazeId;
  name: string;
  formula: string;
  swatch: string;
  swatchBorder: string;
  bodyLight: string;
  bodyMid: string;
  bodyDark: string;
  innerLight: string;
  innerDark: string;
  rim: string;
  speckle: string;
  speckleOpacity: number;
  footLight: string;
  footDark: string;
}

interface PieceSpec {
  id: PieceId;
  code: string;
  name: string;
  category: Exclude<CategoryId, 'todas'>;
  categoryLabel: string;
  dimensions: string;
  dimensionCallout: string;
  capacity?: string;
  temp: string;
  price: number;
  defaultGlaze: GlazeId;
  description: string;
  clayNote: string;
}

interface CartItem {
  key: string;
  pieceId: PieceId;
  glazeId: GlazeId;
  quantity: number;
}

interface WorkshopSlot {
  id: string;
  label: string;
  dateCode: string;
  timeRange: string;
  available: number;
}

interface WorkshopSpec {
  id: WorkshopId;
  code: string;
  title: string;
  schedule: string;
  duration: string;
  capacityLabel: string;
  price: number;
  summary: string;
  includes: string;
  slots: WorkshopSlot[];
}

interface OrderConfirmation {
  folio: string;
  customerName: string;
  contact: string;
  deliveryMode: DeliveryMode;
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
  lines: Array<{
    name: string;
    glazeName: string;
    quantity: number;
    lineTotal: number;
  }>;
}

interface WorkshopConfirmation {
  folio: string;
  workshopTitle: string;
  slotLabel: string;
  timeRange: string;
  seats: number;
  total: number;
  name: string;
  contact: string;
}

interface CommissionConfirmation {
  folio: string;
  restaurantName: string;
  contact: string;
  district: string;
  venueLabel: string;
  pieceCount: number;
  glazeName: string;
  estimatedWeeks: number;
  notes: string;
}

const SERIF_FONT = {
  fontFamily: 'var(--font-cormorant), Georgia, serif',
} as const;

const SANS_FONT = {
  fontFamily: 'var(--font-jakarta), sans-serif',
} as const;

const MONO_FONT = {
  fontFamily: 'var(--font-mono), monospace',
} as const;

const SHIPPING_FEE_LIMA = 18;
const FREE_SHIPPING_THRESHOLD = 320;
const MIN_B2B_PIECES = 24;

const GLAZES: readonly GlazeSpec[] = [
  {
    id: 'hueso',
    name: 'Hueso',
    formula: 'Caolín y feldespato mate',
    swatch: '#EAE4D7',
    swatchBorder: '#C7BFA9',
    bodyLight: '#F4F0E7',
    bodyMid: '#E4DDD0',
    bodyDark: '#C4BAAA',
    innerLight: '#D8D1C3',
    innerDark: '#A59B8C',
    rim: '#FBF9F5',
    speckle: '#6E6458',
    speckleOpacity: 0.42,
    footLight: '#CEB89A',
    footDark: '#9A8062',
  },
  {
    id: 'arena',
    name: 'Arena',
    formula: 'Ceniza de pino y sílice',
    swatch: '#C7BBA3',
    swatchBorder: '#A99B81',
    bodyLight: '#DAD0BC',
    bodyMid: '#C0B399',
    bodyDark: '#95856B',
    innerLight: '#B6A88F',
    innerDark: '#786A55',
    rim: '#E9E2D2',
    speckle: '#4A3E31',
    speckleOpacity: 0.56,
    footLight: '#BA9872',
    footDark: '#826344',
  },
  {
    id: 'oxido',
    name: 'Óxido',
    formula: 'Hierro rojo de la costa',
    swatch: '#8C543A',
    swatchBorder: '#6F402B',
    bodyLight: '#B37857',
    bodyMid: '#8C543A',
    bodyDark: '#59301F',
    innerLight: '#73412B',
    innerDark: '#422215',
    rim: '#CC9779',
    speckle: '#311910',
    speckleOpacity: 0.5,
    footLight: '#A87C5B',
    footDark: '#6C4930',
  },
  {
    id: 'basalto',
    name: 'Basalto',
    formula: 'Manganeso y ceniza oscura',
    swatch: '#3A3531',
    swatchBorder: '#282522',
    bodyLight: '#5D564F',
    bodyMid: '#3A3531',
    bodyDark: '#201D1A',
    innerLight: '#2F2B27',
    innerDark: '#161412',
    rim: '#787169',
    speckle: '#C0B4A2',
    speckleOpacity: 0.36,
    footLight: '#8E745A',
    footDark: '#5D4835',
  },
];

const GLAZE_MAP: Record<GlazeId, GlazeSpec> = {
  hueso: GLAZES[0],
  arena: GLAZES[1],
  oxido: GLAZES[2],
  basalto: GLAZES[3],
};

const CATEGORY_TABS: readonly { id: CategoryId; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'mesa', label: 'Mesa' },
  { id: 'vasijas', label: 'Vasijas' },
  { id: 'servicio', label: 'Servicio' },
];

const PIECES: readonly PieceSpec[] = [
  {
    id: 'bowl-marea',
    code: 'AM-01',
    name: 'Bowl Marea',
    category: 'mesa',
    categoryLabel: 'Mesa',
    dimensions: 'Ø 15.5 × 7.5 cm',
    dimensionCallout: 'Ø 15.5 cm',
    capacity: '520 ml',
    temp: '1240°C',
    price: 95,
    defaultGlaze: 'arena',
    description:
      'Torneado en gres con hierro fino, perfil curvo y pie alto sin esmaltar para equilibrar caldos, granos o desayunos.',
    clayNote: 'Pasta gres con chamota fina',
  },
  {
    id: 'plato-llano-sal',
    code: 'AM-02',
    name: 'Plato Llano Sal',
    category: 'mesa',
    categoryLabel: 'Mesa',
    dimensions: 'Ø 26 × 2.8 cm',
    dimensionCallout: 'Ø 26 cm',
    temp: '1240°C',
    price: 110,
    defaultGlaze: 'hueso',
    description:
      'Base amplia levemente cóncava y borde pellizcado a mano que conserva la huella orgánica del modelado en cada unidad.',
    clayNote: 'Apto para lavavajillas y horno bajo',
  },
  {
    id: 'jarra-pacifico',
    code: 'AM-03',
    name: 'Jarra Pacífico',
    category: 'servicio',
    categoryLabel: 'Servicio',
    dimensions: 'Ø 11 × 21 cm',
    dimensionCallout: 'h 21 cm',
    capacity: '950 ml',
    temp: '1240°C',
    price: 165,
    defaultGlaze: 'oxido',
    description:
      'Hombro ahusado, pico vertedor preciso y asa plana tirada a mano. Pensada para agua fría, infusiones o ramas secas.',
    clayNote: 'Torneado manual · Asa integrada',
  },
  {
    id: 'vasija-duna',
    code: 'AM-04',
    name: 'Vasija Duna',
    category: 'vasijas',
    categoryLabel: 'Vasijas',
    dimensions: 'Ø 16.5 × 22 cm',
    dimensionCallout: 'h 22 cm',
    temp: '1240°C',
    price: 240,
    defaultGlaze: 'oxido',
    description:
      'Pieza escultórica construida por rollos y golpeada con paleta de madera. Superficie mineral con asimetría serena y boca recogida.',
    clayNote: 'Serie corta numerada · Esmalte interior',
  },
  {
    id: 'taza-ceniza',
    code: 'AM-05',
    name: 'Taza Ceniza',
    category: 'mesa',
    categoryLabel: 'Mesa',
    dimensions: 'Ø 8.5 × 9.2 cm',
    dimensionCallout: '280 ml',
    capacity: '280 ml',
    temp: '1240°C',
    price: 68,
    defaultGlaze: 'basalto',
    description:
      'Cilindro suave de pared calibrada que retiene el calor sin quemar el borde. Base expuesta con hierro tostado al tacto.',
    clayNote: 'Doble quema de vitrificación',
  },
  {
    id: 'fuente-costa',
    code: 'AM-06',
    name: 'Fuente Costa',
    category: 'servicio',
    categoryLabel: 'Servicio',
    dimensions: '34 × 24 × 4.5 cm',
    dimensionCallout: '34 × 24 cm',
    temp: '1240°C',
    price: 215,
    defaultGlaze: 'arena',
    description:
      'Bandeja oval de placa estirada con ala inclinada para compartir pescados curados, vegetales asados o pan de masa madre.',
    clayNote: 'Modelado en placa · Borde biselado',
  },
];

const PIECE_MAP: Record<PieceId, PieceSpec> = {
  'bowl-marea': PIECES[0],
  'plato-llano-sal': PIECES[1],
  'jarra-pacifico': PIECES[2],
  'vasija-duna': PIECES[3],
  'taza-ceniza': PIECES[4],
  'fuente-costa': PIECES[5],
};

const WORKSHOPS: readonly WorkshopSpec[] = [
  {
    id: 'torno-inicial',
    code: 'T-01',
    title: 'Torno inicial',
    schedule: 'Sábados por la mañana',
    duration: '3 horas',
    capacityLabel: 'Máx. 6 personas',
    price: 220,
    summary:
      'Centrado, apertura y levantamiento de cilindros y cuencos básicos en torno eléctrico con acompañamiento individual.',
    includes: '2 kg de gres, esmalte de paleta y doble quema a 1240°C.',
    slots: [
      {
        id: 'torno-01',
        label: 'Sáb 09 Ene',
        dateCode: '09.01',
        timeRange: '10:00 – 13:00',
        available: 2,
      },
      {
        id: 'torno-02',
        label: 'Sáb 16 Ene',
        dateCode: '16.01',
        timeRange: '10:00 – 13:00',
        available: 4,
      },
      {
        id: 'torno-03',
        label: 'Sáb 23 Ene',
        dateCode: '23.01',
        timeRange: '10:00 – 13:00',
        available: 5,
      },
    ],
  },
  {
    id: 'modelado-mano',
    code: 'T-02',
    title: 'Modelado a mano',
    schedule: 'Sábados por la tarde',
    duration: '3 horas',
    capacityLabel: 'Máx. 8 personas',
    price: 190,
    summary:
      'Construcción pausada mediante pellizco, rollo y placa para elaborar un plato orgánico, un vaso y un cuenco de mesa.',
    includes: 'Arcillas locales, engobes minerales, horneado y mandil.',
    slots: [
      {
        id: 'modelado-01',
        label: 'Sáb 09 Ene',
        dateCode: '09.01',
        timeRange: '15:00 – 18:00',
        available: 3,
      },
      {
        id: 'modelado-02',
        label: 'Sáb 16 Ene',
        dateCode: '16.01',
        timeRange: '15:00 – 18:00',
        available: 6,
      },
      {
        id: 'modelado-03',
        label: 'Sáb 23 Ene',
        dateCode: '23.01',
        timeRange: '15:00 – 18:00',
        available: 4,
      },
    ],
  },
  {
    id: 'esmaltes-minerales',
    code: 'T-03',
    title: 'Esmaltes minerales',
    schedule: 'Domingos por la mañana',
    duration: '3.5 horas',
    capacityLabel: 'Máx. 6 personas',
    price: 260,
    summary:
      'Introducción práctica a la formulación de baños mate: proporciones de sílice, caolín, ceniza vegetal y óxido de hierro.',
    includes: '6 probetas cocidas, recetario impreso y cuaderno de pruebas.',
    slots: [
      {
        id: 'esmalte-01',
        label: 'Dom 10 Ene',
        dateCode: '10.01',
        timeRange: '10:30 – 14:00',
        available: 2,
      },
      {
        id: 'esmalte-02',
        label: 'Dom 17 Ene',
        dateCode: '17.01',
        timeRange: '10:30 – 14:00',
        available: 5,
      },
      {
        id: 'esmalte-03',
        label: 'Dom 24 Ene',
        dateCode: '24.01',
        timeRange: '10:30 – 14:00',
        available: 3,
      },
    ],
  },
];

const VENUE_OPTIONS: readonly { id: VenueType; label: string; note: string }[] = [
  {
    id: 'degustacion',
    label: 'Menú degustación',
    note: 'Platos hondos, soportes y piezas de pase',
  },
  {
    id: 'cafeteria',
    label: 'Cafetería de especialidad',
    note: 'Tazas espresso, flat white y platillos',
  },
  {
    id: 'barra',
    label: 'Barra / Servicio',
    note: 'Cuencos, fuentes y jarras de mesa',
  },
];

const B2B_TIERS: readonly number[] = [24, 48, 72, 120];

const PROCESS_STAGES: readonly ProcessStage[] = [
  {
    roman: 'I',
    code: 'Materia',
    title: 'Arcilla mineral y ceniza vegetal',
    duration: 'Reposado 14 días',
    tempLabel: 'Humedad controlada',
    summary:
      'Mezclamos gres nacional con arena de sílice, hierro fino de la costa y ceniza lavada de pino y huarango tamizada en el taller.',
    detail: 'Chamota fina 0–0.4 mm · Cero esmaltes con plomo ni cadmio',
  },
  {
    roman: 'II',
    code: 'Oficio',
    title: 'Torneado y modelado a mano',
    duration: 'Secado 5 – 7 días',
    tempLabel: 'Bajo lino húmedo',
    summary:
      'Cada forma nace en torno eléctrico o por rollo y placa estirada. Retorneamos el pie crudo y secamos lentamente para evitar deformaciones.',
    detail: 'Pared calibrada · Pie expuesto al hierro tostado',
  },
  {
    roman: 'III',
    code: 'Fuego',
    title: 'Doble quema en horno de gas',
    duration: 'Ciclo 36 horas',
    tempLabel: '980°C → 1240°C',
    summary:
      'Primera quema de bizcocho para consolidar la pasta, baño mineral por inmersión y vitrificación final en reducción suave a 1240°C.',
    detail: 'Absorción de agua < 0.5% · Enfriamiento natural de 24 h',
  },
];

const KILN_PHASES: readonly KilnPhase[] = [
  {
    label: 'Bizcocho',
    temp: '980°C',
    note: '9 h de subida lenta',
    widthPercent: 26,
    tone: '#D9D2C5',
  },
  {
    label: 'Inmersión mineral',
    temp: 'Ambiente',
    note: 'Hueso · Arena · Óxido · Basalto',
    widthPercent: 18,
    tone: '#C7BBA3',
  },
  {
    label: 'Vitrificación',
    temp: '1240°C',
    note: 'Atmósfera de gas · Cono 8',
    widthPercent: 32,
    tone: '#8C543A',
  },
  {
    label: 'Enfriamiento',
    temp: '45°C',
    note: '24 h con compuertas cerradas',
    widthPercent: 24,
    tone: '#282522',
  },
];

const TABLEWARE_PROGRAMS: readonly TablewareProgram[] = [
  {
    id: 'barra-marina',
    code: 'P-01',
    title: 'Barra Marina',
    subtitle: 'Cevicherías & cocinas de producto marino',
    venueType: 'barra',
    recommendedGlaze: 'hueso',
    recommendedPieces: 48,
    minRun: 24,
    firingTime: '48 h de quema · 2 ciclos',
    leadTime: '6 semanas',
    piecesList: 'Plato hondo de tiradito, cuenco de leche de tigre, fuente oval y jarra de mesa',
    summary:
      'Superficies mate vitrificadas resistentes a la acidez del limón, la sal y el servicio en frío. Piezas apilables diseñadas para despachos continuos en barra.',
    prefillNote:
      'Programa Barra Marina: plato hondo para tiradito, cuenco frío para leche de tigre y fuente oval apilable.',
  },
  {
    id: 'cafe-especialidad',
    code: 'P-02',
    title: 'Café de Especialidad',
    subtitle: 'Tostadurías & barras de espresso en Lima',
    venueType: 'cafeteria',
    recommendedGlaze: 'basalto',
    recommendedPieces: 72,
    minRun: 36,
    firingTime: '36 h de quema · 2 ciclos',
    leadTime: '7 semanas',
    piecesList: 'Taza espresso 80 ml, flat white 180 ml, latte 240 ml y platillo desplazado',
    summary:
      'Paredes gruesas de gres que conservan la temperatura sin calentar el borde y geometría interior curva pensada para verter leche con precisión.',
    prefillNote:
      'Programa Café de Especialidad: set apilable espresso 80 ml, flat white 180 ml y platillos con cavidad.',
  },
  {
    id: 'cocina-autor',
    code: 'P-03',
    title: 'Cocina de Autor',
    subtitle: 'Menú degustación & comedores contemporáneos',
    venueType: 'degustacion',
    recommendedGlaze: 'oxido',
    recommendedPieces: 48,
    minRun: 24,
    firingTime: '60 h de quema · con pruebas',
    leadTime: '8 semanas',
    piecesList: 'Plato de pase, cuenco asimétrico, soporte de cubiertos y vasija de centro',
    summary:
      'Desarrollo conjunto con cocina a partir de bocetos y prototipos en bizcocho. Formulamos una variación mineral propia y archivamos la receta para reposiciones.',
    prefillNote:
      'Programa Cocina de Autor: secuencia de platos de pase, cuencos asimétricos y prueba de esmalte propia.',
  },
];

const CARE_HIGHLIGHTS: readonly { label: string; value: string }[] = [
  { label: 'Limpieza', value: 'Lavavajillas doméstico y comercial' },
  { label: 'Horno', value: 'Térmico hasta 180°C (sin llama directa)' },
  { label: 'Despacho', value: 'Barranco, Lima Metropolitana y provincias' },
];

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'lavavajillas',
    question: '¿Las piezas son aptas para lavavajillas y microondas?',
    answer:
      'Sí. Todo el gres de Altamar se vitrifica a 1240°C con esmaltes libres de plomo y cadmio, aptos para lavavajillas y microondas en uso diario. En vasijas escultóricas grandes recomendamos lavado manual con esponja suave y secar bien el pie crudo sin esmaltar antes de apoyarlas sobre madera.',
  },
  {
    id: 'tolerancia-termica',
    question: '¿Qué tolerancia térmica tiene la vajilla?',
    answer:
      'Resiste caldos calientes, café, vapor de máquinas de espresso y calentamiento moderado en horno hasta 180°C. Para evitar choque térmico, no expongas las piezas a llama directa ni viertas líquido hirviendo sobre cerámica recién salida del refrigerador.',
  },
  {
    id: 'variaciones',
    question: '¿Por qué hay ligeras variaciones de tono o motas entre piezas?',
    answer:
      'Al trabajar con hierro mineral, ceniza vegetal y torneado manual, cada horneada produce pequeños matices propios del fuego y la atmósfera del horno. Dos platos del mismo lote comparten diámetro y peso equilibrado, pero conservan el gesto vivo del taller.',
  },
  {
    id: 'tiempos',
    question: '¿Cuánto tiempo toma la producción de un pedido?',
    answer:
      'Las piezas en stock del catálogo se preparan en 2 a 4 días hábiles. Los juegos hechos bajo pedido toman entre 3 y 4 semanas. Para restaurantes (desde 24 piezas), el plazo estimado va de 5 a 12 semanas e incluye 2 semanas iniciales para prototipos y probetas de esmalte.',
  },
  {
    id: 'despacho',
    question: '¿Cómo coordinan el despacho en Barranco, Lima y provincias?',
    answer:
      'Puedes recoger sin costo en nuestro taller de Jr. Domeyer 214, Barranco (miércoles a sábado, 11:00 a 19:00). En Lima Metropolitana despachamos con courier protegido (S/ 18, gratis desde S/ 320). Para provincias y hoteles fuera de Lima embalamos en caja de madera con separadores de cartón corrugado.',
  },
  {
    id: 'reposiciones',
    question: '¿Puedo reponer piezas de un programa para restaurante más adelante?',
    answer:
      'Sí. Archivamos las plantillas de medida, el peso de pasta húmeda y la fórmula de esmalte de cada restaurante durante al menos 18 meses. Así puedes solicitar lotes de reposición desde 12 unidades manteniendo coherencia con la vajilla en servicio.',
  },
];

// Deterministic mineral speckle positions (zero Math.random)
const SPECKLE_POINTS: readonly [number, number, number][] = [
  [82, 118, 1.15],
  [96, 134, 0.9],
  [109, 108, 1.3],
  [118, 152, 0.85],
  [131, 124, 1.1],
  [142, 168, 0.95],
  [154, 114, 1.25],
  [167, 146, 0.8],
  [176, 178, 1.1],
  [189, 122, 0.95],
  [202, 156, 1.35],
  [216, 131, 0.85],
  [228, 162, 1.05],
  [241, 140, 0.9],
  [101, 165, 1.05],
  [124, 182, 0.8],
  [148, 138, 0.7],
  [161, 190, 1.2],
  [183, 159, 0.75],
  [196, 184, 0.95],
  [211, 111, 1.15],
  [224, 179, 0.75],
  [138, 96, 0.85],
  [171, 99, 1.05],
  [115, 130, 0.7],
  [158, 161, 0.9],
  [192, 139, 1.2],
  [233, 119, 0.8],
  [90, 149, 0.85],
  [146, 197, 0.9],
  [179, 202, 0.7],
  [207, 195, 0.85],
  [129, 147, 1.25],
  [164, 128, 0.75],
  [198, 102, 0.9],
  [246, 166, 1.1],
  [76, 136, 0.75],
  [136, 172, 1.0],
  [173, 133, 0.85],
  [218, 149, 1.2],
  [152, 86, 0.8],
  [188, 113, 0.75],
  [112, 176, 0.9],
  [229, 190, 0.85],
];

function formatPEN(amount: number): string {
  return `S/ ${amount.toLocaleString('es-PE')}`;
}

function computeEstimatedWeeks(pieceCount: number, venue: VenueType): number {
  const base = venue === 'degustacion' ? 4 : 3;
  if (pieceCount <= 24) return base + 1;
  if (pieceCount <= 48) return base + 3;
  if (pieceCount <= 72) return base + 5;
  return base + 8;
}

interface CeramicSilhouetteProps {
  pieceId: PieceId;
  glaze: GlazeSpec;
  title: string;
  compact?: boolean;
}

function CeramicSilhouette({
  pieceId,
  glaze,
  title,
  compact = false,
}: CeramicSilhouetteProps) {
  const reactId = useId();
  const safeId = reactId.replace(/:/g, '');
  const clipId = `${safeId}-clip`;

  const speckles = (
    <g clipPath={`url(#${clipId})`} aria-hidden="true">
      {SPECKLE_POINTS.map(([cx, cy, r], index) => (
        <circle
          key={index}
          cx={cx}
          cy={cy}
          r={compact ? r * 1.15 : r}
          fill={glaze.speckle}
          opacity={index % 3 === 0 ? glaze.speckleOpacity : glaze.speckleOpacity * 0.65}
        />
      ))}
    </g>
  );

  return (
    <svg
      viewBox="0 0 320 240"
      className="h-full w-full select-none"
      role="img"
      aria-label={`${title} en esmalte ${glaze.name}`}
    >
      <defs>
        {pieceId === 'bowl-marea' && (
          <clipPath id={clipId}>
            <path d="M 68 97 C 69 149, 98 182, 121 190 L 199 190 C 222 182, 251 149, 252 97 Q 160 118, 68 97 Z" />
          </clipPath>
        )}
        {pieceId === 'plato-llano-sal' && (
          <clipPath id={clipId}>
            <path d="M 38 142 C 42 121, 96 108, 160 108 C 224 108, 278 121, 282 142 C 283 160, 240 176, 160 176 C 80 176, 37 160, 38 142 Z" />
          </clipPath>
        )}
        {pieceId === 'jarra-pacifico' && (
          <clipPath id={clipId}>
            <path d="M 118 54 C 122 50, 134 52, 140 52 C 156 52, 168 48, 178 44 C 184 42, 191 44, 187 52 C 181 64, 176 76, 179 92 C 185 118, 206 140, 204 176 C 203 189, 194 198, 186 202 L 122 202 C 113 196, 108 184, 108 168 C 108 138, 126 116, 128 90 C 130 74, 126 62, 118 54 Z" />
          </clipPath>
        )}
        {pieceId === 'vasija-duna' && (
          <clipPath id={clipId}>
            <path d="M 129 64 C 128 73, 126 81, 118 89 C 95 108, 84 134, 92 162 C 98 183, 112 197, 123 203 L 197 203 C 212 194, 224 177, 228 153 C 232 128, 221 103, 201 86 C 193 79, 192 71, 190 64 Q 160 72, 129 64 Z" />
          </clipPath>
        )}
        {pieceId === 'taza-ceniza' && (
          <clipPath id={clipId}>
            <path d="M 101 82 C 102 118, 104 152, 109 180 C 111 190, 118 197, 126 199 L 180 199 C 189 197, 195 190, 197 180 C 202 152, 204 118, 205 82 Q 153 95, 101 82 Z" />
          </clipPath>
        )}
        {pieceId === 'fuente-costa' && (
          <clipPath id={clipId}>
            <path d="M 28 138 C 30 112, 89 96, 160 96 C 231 96, 290 112, 292 138 C 294 162, 240 183, 160 183 C 80 183, 26 162, 28 138 Z" />
          </clipPath>
        )}
      </defs>

      {/* Subtle travertine horizon line */}
      <line
        x1="28"
        y1="205"
        x2="292"
        y2="205"
        stroke="#D4CCB9"
        strokeWidth="1"
      />

      {pieceId === 'bowl-marea' && (
        <g>
          {/* Soft morning cast shadow */}
          <ellipse cx="170" cy="205" rx="64" ry="6" fill="#282522" opacity="0.09" />
          {/* Unglazed raw clay foot ring (flat two-tone) */}
          <path
            d="M 121 189 L 125 203 C 145 206, 175 206, 195 203 L 199 189 Z"
            fill={glaze.footLight}
          />
          <path
            d="M 164 190 L 164 205 C 176 205, 188 204, 195 203 L 199 189 Z"
            fill={glaze.footDark}
            opacity="0.58"
          />
          <path
            d="M 125 203 C 145 206, 175 206, 195 203"
            fill="none"
            stroke="#594737"
            strokeWidth="0.7"
            opacity="0.35"
          />
          {/* Outer glazed body (flat matte layers) */}
          <path
            d="M 68 97 C 69 149, 98 182, 121 190 C 146 195, 174 195, 199 190 C 222 182, 251 149, 252 97 Q 160 118, 68 97 Z"
            fill={glaze.bodyMid}
          />
          <g clipPath={`url(#${clipId})`} aria-hidden="true">
            <path
              d="M 64 90 L 138 90 C 122 132, 124 170, 134 196 L 64 196 Z"
              fill={glaze.bodyLight}
              opacity="0.55"
            />
            <path
              d="M 186 90 L 258 90 L 258 196 L 172 196 C 194 166, 200 130, 186 90 Z"
              fill={glaze.bodyDark}
              opacity="0.46"
            />
          </g>
          {/* Glaze wave band near base */}
          <path
            d="M 118 184 C 138 189, 178 188, 202 182"
            fill="none"
            stroke={glaze.rim}
            strokeWidth="1.2"
            opacity="0.22"
          />
          {speckles}
          {/* Interior bowl cavity */}
          <ellipse cx="160" cy="97" rx="92" ry="18" fill={glaze.innerDark} />
          <ellipse cx="168" cy="99" rx="76" ry="13" fill={glaze.innerLight} opacity="0.62" />
          {/* Sunlit hand-turned rim */}
          <ellipse
            cx="160"
            cy="97"
            rx="92"
            ry="18"
            fill="none"
            stroke={glaze.rim}
            strokeWidth="2.1"
            opacity="0.84"
          />
          {/* Subtle throwing rings */}
          <path
            d="M 85 132 Q 160 148, 234 131"
            fill="none"
            stroke={glaze.bodyDark}
            strokeWidth="0.75"
            opacity="0.22"
          />
          <path
            d="M 98 158 Q 160 172, 222 157"
            fill="none"
            stroke={glaze.bodyDark}
            strokeWidth="0.75"
            opacity="0.2"
          />
        </g>
      )}

      {pieceId === 'plato-llano-sal' && (
        <g>
          <ellipse cx="168" cy="186" rx="98" ry="8" fill="#282522" opacity="0.09" />
          {/* Lower resting plate rim shadow hint */}
          <path
            d="M 46 154 C 52 171, 98 184, 160 184 C 222 184, 268 171, 274 154 C 254 166, 212 176, 160 176 C 108 176, 66 166, 46 154 Z"
            fill={glaze.footLight}
          />
          <path
            d="M 164 176 C 214 175, 255 166, 274 154 C 268 171, 222 184, 164 184 Z"
            fill={glaze.footDark}
            opacity="0.56"
          />
          {/* Organic slightly undulating rim & body */}
          <path
            d="M 38 142 C 42 121, 96 108, 160 108 C 224 108, 278 121, 282 142 C 283 160, 240 176, 160 176 C 80 176, 37 160, 38 142 Z"
            fill={glaze.bodyMid}
          />
          <g clipPath={`url(#${clipId})`} aria-hidden="true">
            <path
              d="M 32 104 L 154 104 C 118 126, 110 156, 134 180 L 32 180 Z"
              fill={glaze.bodyLight}
              opacity="0.5"
            />
            <path
              d="M 206 104 L 290 104 L 290 180 L 180 180 C 214 158, 224 128, 206 104 Z"
              fill={glaze.bodyDark}
              opacity="0.4"
            />
          </g>
          {speckles}
          {/* Recessed flat eating well */}
          <path
            d="M 65 141 C 69 127, 108 117, 160 117 C 212 117, 251 127, 255 141 C 254 154, 214 164, 160 164 C 106 164, 66 154, 65 141 Z"
            fill={glaze.innerDark}
            opacity="0.42"
          />
          <path
            d="M 80 142 C 86 130, 118 122, 162 122 C 206 122, 238 130, 242 142 C 238 153, 206 160, 162 160 C 118 160, 86 153, 80 142 Z"
            fill={glaze.innerLight}
            opacity="0.48"
          />
          {/* Hand-pinched rim highlight */}
          <path
            d="M 40 139 C 56 122, 102 109, 160 109 C 218 109, 264 122, 280 139"
            fill="none"
            stroke={glaze.rim}
            strokeWidth="2.2"
            opacity="0.86"
          />
          {/* Soft lip ridge */}
          <path
            d="M 42 145 C 62 162, 106 171, 160 171 C 214 171, 258 162, 278 145"
            fill="none"
            stroke={glaze.bodyDark}
            strokeWidth="0.9"
            opacity="0.3"
          />
        </g>
      )}

      {pieceId === 'jarra-pacifico' && (
        <g>
          <ellipse cx="164" cy="205" rx="54" ry="5.5" fill="#282522" opacity="0.1" />
          {/* Curved strap handle (drawn cleanly behind shoulder overlap) */}
          <path
            d="M 128 84 C 92 86, 86 138, 114 156"
            fill="none"
            stroke={glaze.bodyDark}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 128 84 C 93 86, 87 137, 114 155"
            fill="none"
            stroke={glaze.bodyMid}
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path
            d="M 124 85 C 97 88, 91 124, 103 142"
            fill="none"
            stroke={glaze.rim}
            strokeWidth="1.3"
            opacity="0.45"
          />
          {/* Raw clay foot */}
          <path
            d="M 122 194 L 125 204 C 145 206, 169 206, 184 204 L 186 194 Z"
            fill={glaze.footLight}
          />
          <path
            d="M 158 195 L 158 205 C 169 206, 178 205, 184 204 L 186 194 Z"
            fill={glaze.footDark}
            opacity="0.56"
          />
          {/* Sculptural pitcher body with pinched pouring spout */}
          <path
            d="M 118 54 C 122 50, 134 52, 140 52 C 156 52, 168 48, 178 44 C 184 42, 191 44, 187 52 C 181 64, 176 76, 179 92 C 185 118, 206 140, 204 176 C 203 189, 194 198, 186 202 L 122 202 C 113 196, 108 184, 108 168 C 108 138, 126 116, 128 90 C 130 74, 126 62, 118 54 Z"
            fill={glaze.bodyMid}
          />
          <g clipPath={`url(#${clipId})`} aria-hidden="true">
            <path
              d="M 102 42 L 150 42 C 140 94, 136 144, 146 206 L 102 206 Z"
              fill={glaze.bodyLight}
              opacity="0.54"
            />
            <path
              d="M 168 42 L 214 42 L 214 206 L 166 206 C 182 170, 186 112, 168 42 Z"
              fill={glaze.bodyDark}
              opacity="0.46"
            />
          </g>
          {speckles}
          {/* Spout mouth interior */}
          <path
            d="M 121 54 C 132 58, 162 56, 182 47 C 174 44, 154 50, 140 50 C 132 50, 123 49, 121 54 Z"
            fill={glaze.innerDark}
          />
          {/* Rim sheen */}
          <path
            d="M 119 54 C 134 59, 166 56, 186 47"
            fill="none"
            stroke={glaze.rim}
            strokeWidth="1.8"
            opacity="0.8"
          />
          {/* Subtle belly ridge */}
          <path
            d="M 122 114 Q 156 122, 188 113"
            fill="none"
            stroke={glaze.bodyDark}
            strokeWidth="0.75"
            opacity="0.22"
          />
          <path
            d="M 112 162 Q 156 171, 201 161"
            fill="none"
            stroke={glaze.bodyDark}
            strokeWidth="0.7"
            opacity="0.18"
          />
        </g>
      )}

      {pieceId === 'vasija-duna' && (
        <g>
          <ellipse cx="168" cy="205" rx="64" ry="6.5" fill="#282522" opacity="0.11" />
          {/* Thin unglazed base ring */}
          <path
            d="M 123 197 L 126 204 C 149 206, 171 206, 194 204 L 197 197 Z"
            fill={glaze.footLight}
          />
          <path
            d="M 164 198 L 164 205 C 176 205, 187 205, 194 204 L 197 197 Z"
            fill={glaze.footDark}
            opacity="0.56"
          />
          {/* Hand-built globular vessel silhouette with slight wabi-sabi asymmetry */}
          <path
            d="M 129 64 C 128 73, 126 81, 118 89 C 95 108, 84 134, 92 162 C 98 183, 112 197, 123 203 C 148 206, 172 206, 197 203 C 212 194, 224 177, 228 153 C 232 128, 221 103, 201 86 C 193 79, 192 71, 190 64 Q 160 72, 129 64 Z"
            fill={glaze.bodyMid}
          />
          <g clipPath={`url(#${clipId})`} aria-hidden="true">
            <path
              d="M 80 60 L 146 60 C 124 102, 122 158, 140 208 L 80 208 Z"
              fill={glaze.bodyLight}
              opacity="0.5"
            />
            <path
              d="M 178 60 L 238 60 L 238 208 L 172 208 C 196 172, 202 110, 178 60 Z"
              fill={glaze.bodyDark}
              opacity="0.46"
            />
          </g>
          {speckles}
          {/* Subtle hand-pinched facet light planes */}
          <path
            d="M 115 118 C 122 106, 134 102, 140 112 C 143 125, 131 140, 118 139 C 109 138, 108 128, 115 118 Z"
            fill={glaze.rim}
            opacity="0.14"
          />
          <path
            d="M 125 148 C 138 142, 154 148, 152 164 C 148 178, 130 183, 120 172 C 114 164, 116 153, 125 148 Z"
            fill={glaze.rim}
            opacity="0.1"
          />
          {/* Deep dark mouth opening */}
          <ellipse cx="160" cy="64" rx="30.5" ry="7.2" fill={glaze.innerDark} />
          <ellipse cx="163" cy="65" rx="22" ry="4.5" fill={glaze.innerLight} opacity="0.5" />
          <ellipse
            cx="160"
            cy="64"
            rx="30.5"
            ry="7.2"
            fill="none"
            stroke={glaze.rim}
            strokeWidth="2"
            opacity="0.72"
          />
          {/* Coil contour shadow lines */}
          <path
            d="M 98 128 Q 160 144, 222 126"
            fill="none"
            stroke={glaze.bodyDark}
            strokeWidth="0.7"
            opacity="0.18"
          />
          <path
            d="M 96 160 Q 160 174, 223 158"
            fill="none"
            stroke={glaze.bodyDark}
            strokeWidth="0.7"
            opacity="0.18"
          />
        </g>
      )}

      {pieceId === 'taza-ceniza' && (
        <g>
          <ellipse cx="162" cy="205" rx="54" ry="5.5" fill="#282522" opacity="0.1" />
          {/* Ear handle */}
          <path
            d="M 201 108 C 235 106, 238 158, 198 160"
            fill="none"
            stroke={glaze.bodyDark}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 201 108 C 233 106, 236 157, 198 159"
            fill="none"
            stroke={glaze.bodyMid}
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path
            d="M 203 109 C 228 109, 231 136, 221 148"
            fill="none"
            stroke={glaze.rim}
            strokeWidth="1.2"
            opacity="0.4"
          />
          {/* Raw unglazed iron-clay lower band */}
          <path
            d="M 111 180 C 113 194, 118 201, 127 203 L 179 203 C 188 201, 193 194, 195 180 Z"
            fill={glaze.footLight}
          />
          <path
            d="M 156 183 L 156 203 L 179 203 C 188 201, 193 194, 195 180 Z"
            fill={glaze.footDark}
            opacity="0.56"
          />
          {/* Mug body */}
          <path
            d="M 101 82 C 102 118, 104 152, 109 180 C 111 186, 118 189, 153 189 C 188 189, 195 186, 197 180 C 202 152, 204 118, 205 82 Q 153 95, 101 82 Z"
            fill={glaze.bodyMid}
          />
          <g clipPath={`url(#${clipId})`} aria-hidden="true">
            <path
              d="M 96 76 L 136 76 C 134 124, 134 166, 140 202 L 96 202 Z"
              fill={glaze.bodyLight}
              opacity="0.48"
            />
            <path
              d="M 176 76 L 210 76 L 210 202 L 172 202 C 180 162, 180 120, 176 76 Z"
              fill={glaze.bodyDark}
              opacity="0.48"
            />
          </g>
          {speckles}
          {/* Glaze dip line above exposed base */}
          <path
            d="M 109 179 Q 153 189, 197 179"
            fill="none"
            stroke={glaze.rim}
            strokeWidth="1.6"
            opacity="0.45"
          />
          {/* Interior rim opening */}
          <ellipse cx="153" cy="82" rx="52" ry="11.5" fill={glaze.innerDark} />
          <ellipse cx="158" cy="84" rx="40" ry="7.8" fill={glaze.innerLight} opacity="0.56" />
          <ellipse
            cx="153"
            cy="82"
            rx="52"
            ry="11.5"
            fill="none"
            stroke={glaze.rim}
            strokeWidth="2"
            opacity="0.82"
          />
        </g>
      )}

      {pieceId === 'fuente-costa' && (
        <g>
          <ellipse cx="166" cy="193" rx="112" ry="8" fill="#282522" opacity="0.09" />
          {/* Exposed slab foot edge */}
          <path
            d="M 46 157 C 56 177, 104 191, 160 191 C 216 191, 264 177, 274 157 C 248 172, 208 182, 160 182 C 112 182, 72 172, 46 157 Z"
            fill={glaze.footLight}
          />
          <path
            d="M 164 182 C 210 181, 249 172, 274 157 C 264 177, 216 191, 164 191 Z"
            fill={glaze.footDark}
            opacity="0.54"
          />
          {/* Broad oval serving platter */}
          <path
            d="M 28 138 C 30 112, 89 96, 160 96 C 231 96, 290 112, 292 138 C 294 162, 240 183, 160 183 C 80 183, 26 162, 28 138 Z"
            fill={glaze.bodyMid}
          />
          <g clipPath={`url(#${clipId})`} aria-hidden="true">
            <path
              d="M 22 92 L 148 92 C 110 120, 104 156, 128 188 L 22 188 Z"
              fill={glaze.bodyLight}
              opacity="0.48"
            />
            <path
              d="M 210 92 L 298 92 L 298 188 L 184 188 C 218 160, 228 124, 210 92 Z"
              fill={glaze.bodyDark}
              opacity="0.4"
            />
          </g>
          {speckles}
          {/* Deepened platter well */}
          <path
            d="M 52 137 C 56 119, 102 108, 160 108 C 218 108, 264 119, 268 137 C 266 156, 218 169, 160 169 C 102 169, 54 156, 52 137 Z"
            fill={glaze.innerDark}
            opacity="0.42"
          />
          <path
            d="M 68 138 C 74 123, 114 114, 162 114 C 210 114, 248 123, 252 138 C 248 153, 210 163, 162 163 C 114 163, 74 153, 68 138 Z"
            fill={glaze.innerLight}
            opacity="0.48"
          />
          {/* Sunlit chamfered oval rim */}
          <path
            d="M 30 136 C 46 112, 98 97, 160 97 C 222 97, 274 112, 290 136"
            fill="none"
            stroke={glaze.rim}
            strokeWidth="2.3"
            opacity="0.86"
          />
          <path
            d="M 33 144 C 55 166, 103 177, 160 177 C 217 177, 265 166, 287 144"
            fill="none"
            stroke={glaze.bodyDark}
            strokeWidth="0.9"
            opacity="0.28"
          />
        </g>
      )}
    </svg>
  );
}

interface ProgramVesselGroupProps {
  programId: ProgramId;
  glaze: GlazeSpec;
  title: string;
}

function ProgramVesselGroup({ programId, glaze, title }: ProgramVesselGroupProps) {
  return (
    <svg
      viewBox="0 0 320 140"
      className="h-full w-full select-none"
      role="img"
      aria-label={`Composición de vajilla para ${title} en esmalte ${glaze.name}`}
    >
      <line x1="20" y1="118" x2="300" y2="118" stroke="#D4CCB9" strokeWidth="1" />

      {programId === 'barra-marina' && (
        <g>
          {/* Oval sharing plate */}
          <ellipse cx="110" cy="113" rx="68" ry="6" fill="#282522" opacity="0.08" />
          <path
            d="M 38 92 C 44 76, 80 68, 114 68 C 148 68, 184 76, 190 92 C 190 105, 158 114, 114 114 C 70 114, 38 105, 38 92 Z"
            fill={glaze.bodyMid}
          />
          <path
            d="M 52 92 C 58 81, 86 75, 114 75 C 142 75, 170 81, 176 92 C 174 101, 146 107, 114 107 C 82 107, 54 101, 52 92 Z"
            fill={glaze.innerDark}
            opacity="0.22"
          />
          <path
            d="M 40 90 C 56 76, 86 69, 114 69 C 142 69, 172 76, 188 90"
            fill="none"
            stroke={glaze.rim}
            strokeWidth="1.6"
          />
          {/* Deep tiradito bowl */}
          <ellipse cx="222" cy="117" rx="44" ry="4" fill="#282522" opacity="0.08" />
          <path d="M 198 110 L 201 118 L 243 118 L 246 110 Z" fill={glaze.footLight} />
          <path
            d="M 176 74 C 178 96, 190 109, 200 112 L 244 112 C 254 109, 266 96, 268 74 Q 222 84, 176 74 Z"
            fill={glaze.bodyMid}
          />
          <path
            d="M 222 79 C 228 92, 228 104, 224 112 L 244 112 C 254 109, 266 96, 268 74 Q 246 78, 222 79 Z"
            fill={glaze.bodyDark}
            opacity="0.26"
          />
          <ellipse cx="222" cy="74" rx="46" ry="8" fill={glaze.innerDark} opacity="0.5" />
          <ellipse cx="222" cy="74" rx="46" ry="8" fill="none" stroke={glaze.rim} strokeWidth="1.6" />
          {/* Carafe */}
          <path d="M 276 111 L 278 118 L 296 118 L 298 111 Z" fill={glaze.footLight} />
          <path
            d="M 279 34 L 296 34 C 294 50, 304 68, 304 94 C 304 104, 300 110, 296 112 L 278 112 C 274 110, 270 104, 270 94 C 270 68, 280 50, 279 34 Z"
            fill={glaze.bodyMid}
          />
          <path
            d="M 288 34 L 296 34 C 294 50, 304 68, 304 94 C 304 104, 300 110, 296 112 L 288 112 Z"
            fill={glaze.bodyDark}
            opacity="0.22"
          />
          <ellipse cx="287.5" cy="34" rx="8.5" ry="2.2" fill={glaze.innerDark} />
        </g>
      )}

      {programId === 'cafe-especialidad' && (
        <g>
          {/* Saucer with flat white cup */}
          <ellipse cx="116" cy="117" rx="58" ry="4" fill="#282522" opacity="0.09" />
          <path
            d="M 56 106 C 64 98, 92 94, 116 94 C 140 94, 168 98, 176 106 C 174 113, 148 117, 116 117 C 84 117, 58 113, 56 106 Z"
            fill={glaze.bodyLight}
          />
          <path d="M 116 94 C 140 94, 168 98, 176 106 C 174 113, 148 117, 116 117 Z" fill={glaze.bodyDark} opacity="0.22" />
          <path d="M 148 64 C 166 64, 168 90, 146 92" fill="none" stroke={glaze.bodyDark} strokeWidth="6" strokeLinecap="round" />
          <path d="M 86 58 C 86 80, 92 100, 102 104 L 132 104 C 142 100, 148 80, 148 58 Z" fill={glaze.bodyMid} />
          <path d="M 118 58 L 148 58 C 148 80, 142 100, 132 104 L 118 104 Z" fill={glaze.bodyDark} opacity="0.28" />
          <ellipse cx="117" cy="58" rx="31" ry="6" fill={glaze.innerDark} />
          <ellipse cx="117" cy="58" rx="31" ry="6" fill="none" stroke={glaze.rim} strokeWidth="1.4" />
          {/* Espresso cup */}
          <path d="M 224 80 C 237 80, 238 100, 222 102" fill="none" stroke={glaze.bodyDark} strokeWidth="5" strokeLinecap="round" />
          <path d="M 192 108 L 194 117 L 220 117 L 222 108 Z" fill={glaze.footLight} />
          <path d="M 186 76 C 186 92, 189 105, 194 110 L 220 110 C 225 105, 228 92, 228 76 Z" fill={glaze.bodyMid} />
          <ellipse cx="207" cy="76" rx="21" ry="4.5" fill={glaze.innerDark} />
          <ellipse cx="207" cy="76" rx="21" ry="4.5" fill="none" stroke={glaze.rim} strokeWidth="1.3" />
          {/* Tall filter cup */}
          <path d="M 254 108 L 256 117 L 284 117 L 286 108 Z" fill={glaze.footLight} />
          <path d="M 248 48 L 292 48 C 291 74, 289 96, 285 110 L 255 110 C 251 96, 249 74, 248 48 Z" fill={glaze.bodyMid} />
          <path d="M 270 48 L 292 48 C 291 74, 289 96, 285 110 L 270 110 Z" fill={glaze.bodyDark} opacity="0.28" />
          <ellipse cx="270" cy="48" rx="22" ry="4.8" fill={glaze.innerDark} />
          <ellipse cx="270" cy="48" rx="22" ry="4.8" fill="none" stroke={glaze.rim} strokeWidth="1.4" />
        </g>
      )}

      {programId === 'cocina-autor' && (
        <g>
          {/* Low asymmetric tasting plate */}
          <ellipse cx="106" cy="116" rx="68" ry="4.5" fill="#282522" opacity="0.09" />
          <path
            d="M 38 102 C 42 90, 74 84, 108 84 C 142 84, 174 90, 178 102 C 176 111, 146 116, 108 116 C 70 116, 40 111, 38 102 Z"
            fill={glaze.bodyMid}
          />
          <path
            d="M 56 102 C 62 94, 86 90, 108 90 C 130 90, 154 94, 160 102 C 156 108, 134 111, 108 111 C 82 111, 60 108, 56 102 Z"
            fill={glaze.innerDark}
            opacity="0.34"
          />
          <path d="M 40 100 C 58 88, 86 84, 108 84 C 130 84, 158 88, 176 100" fill="none" stroke={glaze.rim} strokeWidth="1.5" />
          {/* Pinch vessel */}
          <path d="M 192 110 L 194 117 L 222 117 L 224 110 Z" fill={glaze.footLight} />
          <path
            d="M 186 78 C 178 88, 178 102, 192 112 L 224 112 C 238 102, 238 88, 230 78 Z"
            fill={glaze.bodyMid}
          />
          <path d="M 208 78 L 230 78 C 238 88, 238 102, 224 112 L 208 112 Z" fill={glaze.bodyDark} opacity="0.28" />
          <ellipse cx="208" cy="78" rx="22" ry="5" fill={glaze.innerDark} />
          <ellipse cx="208" cy="78" rx="22" ry="5" fill="none" stroke={glaze.rim} strokeWidth="1.4" />
          {/* Sculptural center vase */}
          <path d="M 256 111 L 258 118 L 284 118 L 286 111 Z" fill={glaze.footLight} />
          <path
            d="M 258 40 C 256 50, 244 64, 245 84 C 246 98, 252 108, 256 112 L 286 112 C 290 108, 297 98, 298 84 C 299 64, 286 50, 284 40 Z"
            fill={glaze.bodyMid}
          />
          <path
            d="M 271 40 L 284 40 C 286 50, 299 64, 298 84 C 297 98, 290 108, 286 112 L 271 112 Z"
            fill={glaze.bodyDark}
            opacity="0.3"
          />
          <ellipse cx="271" cy="40" rx="13" ry="3" fill={glaze.innerDark} />
          <ellipse cx="271" cy="40" rx="13" ry="3" fill="none" stroke={glaze.rim} strokeWidth="1.3" />
        </g>
      )}
    </svg>
  );
}

export function AltamarCeramicsSite() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('todas');
  const [selectedGlazes, setSelectedGlazes] = useState<Record<PieceId, GlazeId>>({
    'bowl-marea': 'arena',
    'plato-llano-sal': 'hueso',
    'jarra-pacifico': 'oxido',
    'vasija-duna': 'oxido',
    'taza-ceniza': 'basalto',
    'fuente-costa': 'arena',
  });
  const [globalGlaze, setGlobalGlaze] = useState<GlazeId | null>(null);
  const [addedKey, setAddedKey] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('recojo');
  const [checkoutName, setCheckoutName] = useState('');
  const [checkoutContact, setCheckoutContact] = useState('');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [orderConfirmation, setOrderConfirmation] = useState<OrderConfirmation | null>(null);

  const [studioTab, setStudioTab] = useState<StudioTab>('talleres');
  const [selectedWorkshopId, setSelectedWorkshopId] = useState<WorkshopId>('torno-inicial');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('torno-01');
  const [workshopSeats, setWorkshopSeats] = useState<number>(1);
  const [workshopName, setWorkshopName] = useState('');
  const [workshopContact, setWorkshopContact] = useState('');
  const [workshopError, setWorkshopError] = useState<string | null>(null);
  const [workshopConfirmation, setWorkshopConfirmation] =
    useState<WorkshopConfirmation | null>(null);
  const [bookedSeatsBySlot, setBookedSeatsBySlot] = useState<Record<string, number>>({});

  const [venueType, setVenueType] = useState<VenueType>('degustacion');
  const [b2bPieces, setB2bPieces] = useState<number>(48);
  const [b2bGlaze, setB2bGlaze] = useState<GlazeId>('arena');
  const [b2bName, setB2bName] = useState('');
  const [b2bContact, setB2bContact] = useState('');
  const [b2bDistrict, setB2bDistrict] = useState('Barranco, Lima');
  const [b2bNotes, setB2bNotes] = useState('');
  const [b2bError, setB2bError] = useState<string | null>(null);
  const [commissionConfirmation, setCommissionConfirmation] =
    useState<CommissionConfirmation | null>(null);
  const [prefilledProgramTitle, setPrefilledProgramTitle] = useState<string | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsCartOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!isCartOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isCartOpen]);

  const filteredPieces = useMemo(() => {
    if (activeCategory === 'todas') return PIECES;
    return PIECES.filter((piece) => piece.category === activeCategory);
  }, [activeCategory]);

  const cartSummary = useMemo(() => {
    const items = cart.map((entry) => {
      const piece = PIECE_MAP[entry.pieceId];
      const glaze = GLAZE_MAP[entry.glazeId];
      return {
        ...entry,
        piece,
        glaze,
        lineTotal: piece.price * entry.quantity,
      };
    });
    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const shipping =
      totalCount === 0 || deliveryMode === 'recojo' || subtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : SHIPPING_FEE_LIMA;
    return {
      items,
      totalCount,
      subtotal,
      shipping,
      total: subtotal + shipping,
    };
  }, [cart, deliveryMode]);

  const activeWorkshop = useMemo(
    () => WORKSHOPS.find((item) => item.id === selectedWorkshopId) ?? WORKSHOPS[0],
    [selectedWorkshopId]
  );

  const activeSlot = useMemo(() => {
    return (
      activeWorkshop.slots.find((slot) => slot.id === selectedSlotId) ??
      activeWorkshop.slots[0]
    );
  }, [activeWorkshop, selectedSlotId]);

  const activeSlotRemaining = Math.max(
    0,
    activeSlot.available - (bookedSeatsBySlot[activeSlot.id] ?? 0)
  );

  const estimatedB2bWeeks = useMemo(
    () => computeEstimatedWeeks(b2bPieces, venueType),
    [b2bPieces, venueType]
  );

  function handleSelectPieceGlaze(pieceId: PieceId, glazeId: GlazeId) {
    setGlobalGlaze(null);
    setSelectedGlazes((prev) => ({ ...prev, [pieceId]: glazeId }));
  }

  function handleApplyGlobalGlaze(glazeId: GlazeId) {
    setGlobalGlaze(glazeId);
    setSelectedGlazes({
      'bowl-marea': glazeId,
      'plato-llano-sal': glazeId,
      'jarra-pacifico': glazeId,
      'vasija-duna': glazeId,
      'taza-ceniza': glazeId,
      'fuente-costa': glazeId,
    });
  }

  function handleAddToCart(pieceId: PieceId) {
    const glazeId = selectedGlazes[pieceId];
    const key = `${pieceId}::${glazeId}`;
    setOrderConfirmation(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { key, pieceId, glazeId, quantity: 1 }];
    });
    setAddedKey(key);
  }

  function handleUpdateQuantity(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function handleRemoveItem(key: string) {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }

  function handleOrderSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (cartSummary.totalCount === 0) return;
    const trimmedName = checkoutName.trim();
    const trimmedContact = checkoutContact.trim();
    if (!trimmedName || !trimmedContact) {
      setCheckoutError('Ingresa tu nombre y un correo o número de WhatsApp.');
      return;
    }
    setCheckoutError(null);
    const folioCode = `ALT-${String(cartSummary.totalCount).padStart(2, '0')}-${String(
      (cartSummary.subtotal * 3 + 17) % 900 + 100
    )}`;
    setOrderConfirmation({
      folio: folioCode,
      customerName: trimmedName,
      contact: trimmedContact,
      deliveryMode,
      itemCount: cartSummary.totalCount,
      subtotal: cartSummary.subtotal,
      shipping: cartSummary.shipping,
      total: cartSummary.total,
      lines: cartSummary.items.map((item) => ({
        name: item.piece.name,
        glazeName: item.glaze.name,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
      })),
    });
    setCart([]);
    setAddedKey(null);
    setCheckoutName('');
    setCheckoutContact('');
  }

  function handleSelectWorkshop(id: WorkshopId) {
    setSelectedWorkshopId(id);
    const target = WORKSHOPS.find((item) => item.id === id) ?? WORKSHOPS[0];
    setSelectedSlotId(target.slots[0].id);
    setWorkshopSeats(1);
    setWorkshopError(null);
    setWorkshopConfirmation(null);
  }

  function handleWorkshopSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = workshopName.trim();
    const trimmedContact = workshopContact.trim();
    if (activeSlotRemaining === 0) {
      setWorkshopError('Esta fecha no tiene cupos disponibles. Elige otro horario.');
      return;
    }
    if (!trimmedName || !trimmedContact) {
      setWorkshopError('Completa tu nombre y correo o WhatsApp para apartar tu cupo.');
      return;
    }
    const seatsBooked = Math.min(workshopSeats, activeSlotRemaining);
    setWorkshopError(null);
    setBookedSeatsBySlot((prev) => ({
      ...prev,
      [activeSlot.id]: (prev[activeSlot.id] ?? 0) + seatsBooked,
    }));
    const folio = `TL-${activeSlot.dateCode.replace('.', '')}-${String(
      seatsBooked * 14 + activeWorkshop.price % 83
    ).padStart(2, '0')}`;
    setWorkshopConfirmation({
      folio,
      workshopTitle: activeWorkshop.title,
      slotLabel: activeSlot.label,
      timeRange: activeSlot.timeRange,
      seats: seatsBooked,
      total: seatsBooked * activeWorkshop.price,
      name: trimmedName,
      contact: trimmedContact,
    });
    setWorkshopSeats(1);
    setWorkshopName('');
    setWorkshopContact('');
  }

  function handleB2bSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = b2bName.trim();
    const trimmedContact = b2bContact.trim();
    if (b2bPieces < MIN_B2B_PIECES) {
      setB2bError(`El tiraje mínimo para restaurantes es de ${MIN_B2B_PIECES} piezas.`);
      return;
    }
    if (!trimmedName || !trimmedContact) {
      setB2bError('Indica el nombre del restaurante o chef y un contacto directo.');
      return;
    }
    setB2bError(null);
    const venueObj = VENUE_OPTIONS.find((item) => item.id === venueType) ?? VENUE_OPTIONS[0];
    const glazeObj = GLAZE_MAP[b2bGlaze];
    const folio = `B2B-${String(b2bPieces).padStart(3, '0')}-${glazeObj.name
      .slice(0, 2)
      .toUpperCase()}`;
    setCommissionConfirmation({
      folio,
      restaurantName: trimmedName,
      contact: trimmedContact,
      district: b2bDistrict.trim() || 'Lima',
      venueLabel: venueObj.label,
      pieceCount: b2bPieces,
      glazeName: glazeObj.name,
      estimatedWeeks: estimatedB2bWeeks,
      notes: b2bNotes.trim(),
    });
    setB2bName('');
    setB2bContact('');
    setB2bNotes('');
    setPrefilledProgramTitle(null);
  }

  function jumpToTab(tab: StudioTab) {
    setStudioTab(tab);
    setIsMobileMenuOpen(false);
  }

  function handleSelectProgram(program: TablewareProgram) {
    setStudioTab('restaurantes');
    setVenueType(program.venueType);
    setB2bPieces(program.recommendedPieces);
    setB2bGlaze(program.recommendedGlaze);
    setB2bNotes(program.prefillNote);
    setB2bError(null);
    setCommissionConfirmation(null);
    setPrefilledProgramTitle(program.title);
    setIsMobileMenuOpen(false);
    document.getElementById('talleres')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleToggleFaq(id: string) {
    setOpenFaqId((prev) => (prev === id ? null : id));
  }

  const lastAddedPiece = addedKey
    ? PIECE_MAP[addedKey.split('::')[0] as PieceId]
    : null;
  const lastAddedGlaze = addedKey
    ? GLAZE_MAP[addedKey.split('::')[1] as GlazeId]
    : null;

  return (
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#F1EFEA] text-[#282522] selection:bg-[#8C543A] selection:text-[#F1EFEA]"
      style={SANS_FONT}
    >
      {/* 1. Ultra-quiet gallery header (solid opaque flat surface) */}
      <header className="sticky top-0 z-40 border-b border-[#D9D2C5] bg-[#F1EFEA]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:h-[72px] sm:px-8 lg:px-14">
          <a
            href="#inicio"
            className="min-w-0 shrink-0 text-[16px] font-medium uppercase tracking-[0.28em] text-[#282522] transition-colors hover:text-[#8C543A] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-4 sm:text-[18px]"
            style={SERIF_FONT}
          >
            ALTAMAR
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-5 md:flex lg:gap-8"
          >
            <a
              href="#catalogo"
              className="whitespace-nowrap text-[11px] uppercase tracking-[0.16em] text-[#5A534B] transition-colors hover:text-[#282522] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-4"
              style={MONO_FONT}
            >
              Catálogo
            </a>
            <a
              href="#proceso"
              className="whitespace-nowrap text-[11px] uppercase tracking-[0.16em] text-[#5A534B] transition-colors hover:text-[#282522] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-4"
              style={MONO_FONT}
            >
              Proceso
            </a>
            <a
              href="#vajilla-lima"
              className="whitespace-nowrap text-[11px] uppercase tracking-[0.16em] text-[#5A534B] transition-colors hover:text-[#282522] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-4"
              style={MONO_FONT}
            >
              Vajilla B2B
            </a>
            <a
              href="#talleres"
              onClick={() => jumpToTab('talleres')}
              className="whitespace-nowrap text-[11px] uppercase tracking-[0.16em] text-[#5A534B] transition-colors hover:text-[#282522] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-4"
              style={MONO_FONT}
            >
              Talleres
            </a>
            <a
              href="#cuidado"
              className="whitespace-nowrap text-[11px] uppercase tracking-[0.16em] text-[#5A534B] transition-colors hover:text-[#282522] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-4"
              style={MONO_FONT}
            >
              Cuidado
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsCartOpen(true);
              }}
              aria-label={`Abrir bolsa de pedido (${cartSummary.totalCount} ${cartSummary.totalCount === 1 ? 'pieza' : 'piezas'})`}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#D9D2C5] px-3 py-2 text-[11px] uppercase tracking-[0.16em] text-[#282522] transition-colors hover:border-[#282522] hover:bg-[#EAE6DE] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-2 sm:px-4"
              style={MONO_FONT}
            >
              <ShoppingBag className="h-3.5 w-3.5 stroke-[1.5]" aria-hidden="true" />
              <span className="tabular-nums">Bolsa ({cartSummary.totalCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={isMobileMenuOpen}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#D9D2C5] text-[#282522] transition-colors hover:border-[#282522] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-2 md:hidden"
            >
              {isMobileMenuOpen ? (
                <X className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile dropdown navigation */}
        {isMobileMenuOpen && (
          <nav
            aria-label="Menú móvil"
            className="border-t border-[#D9D2C5] bg-[#F1EFEA] px-5 py-5 md:hidden"
          >
            <div className="flex flex-col divide-y divide-[#D9D2C5]">
              <a
                href="#catalogo"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-3.5 text-[12px] uppercase tracking-[0.18em] text-[#282522]"
                style={MONO_FONT}
              >
                <span>Catálogo</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[1.5] text-[#8C543A]" />
              </a>
              <a
                href="#proceso"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-3.5 text-[12px] uppercase tracking-[0.18em] text-[#282522]"
                style={MONO_FONT}
              >
                <span>Pastas y cocción</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[1.5] text-[#8C543A]" />
              </a>
              <a
                href="#vajilla-lima"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-3.5 text-[12px] uppercase tracking-[0.18em] text-[#282522]"
                style={MONO_FONT}
              >
                <span>Vajilla para restaurantes</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[1.5] text-[#8C543A]" />
              </a>
              <a
                href="#talleres"
                onClick={() => jumpToTab('talleres')}
                className="flex items-center justify-between py-3.5 text-[12px] uppercase tracking-[0.18em] text-[#282522]"
                style={MONO_FONT}
              >
                <span>Talleres</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[1.5] text-[#8C543A]" />
              </a>
              <a
                href="#cuidado"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-3.5 text-[12px] uppercase tracking-[0.18em] text-[#282522]"
                style={MONO_FONT}
              >
                <span>Cuidado y FAQ</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[1.5] text-[#8C543A]" />
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="inicio">
        {/* 2. Gallery-white sunlit hero */}
        <section className="pt-8 sm:pt-12 lg:pt-14">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
            <div className="grid grid-cols-1 items-end gap-8 pb-8 sm:pb-10 lg:grid-cols-12 lg:gap-12 lg:pb-10">
              <div className="min-w-0 lg:col-span-8">
                <p
                  className="mb-4 text-[11px] uppercase tracking-[0.22em] text-[#8C543A] sm:mb-5"
                  style={MONO_FONT}
                >
                  Estudio de cerámica utilitaria · Barranco, Lima
                </p>
                <h1
                  className="max-w-[19ch] text-[38px] font-normal leading-[1.04] tracking-[-0.02em] text-[#282522] sm:text-[52px] lg:text-[64px]"
                  style={SERIF_FONT}
                >
                  Gres de alta temperatura modelado en Barranco
                </h1>
              </div>

              <div className="min-w-0 lg:col-span-4 lg:pb-2">
                <p className="max-w-[38ch] text-[14px] leading-[1.78] text-[#554E46] sm:text-[15px]">
                  Desde 2017 trabajamos pastas locales con hierro, ceniza vegetal y
                  esmalte mate cocido a 1240°C. Piezas serenas para la mesa diaria,
                  vajilla a medida para restaurantes y talleres de fin de semana.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
                  <a
                    href="#catalogo"
                    className="inline-flex items-center gap-2 border-b border-[#282522] pb-1.5 text-[11px] uppercase tracking-[0.18em] text-[#282522] transition-colors hover:border-[#8C543A] hover:text-[#8C543A] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-4"
                    style={MONO_FONT}
                  >
                    <span>Explorar catálogo</span>
                    <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" aria-hidden="true" />
                  </a>
                  <a
                    href="#talleres"
                    onClick={() => jumpToTab('restaurantes')}
                    className="inline-flex items-center gap-1.5 pb-1.5 text-[11px] uppercase tracking-[0.18em] text-[#5A534B] transition-colors hover:text-[#8C543A] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-4"
                    style={MONO_FONT}
                  >
                    <span>Encargos restaurantes</span>
                    <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.5]" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width cropped hero photograph resting cleanly on the horizon */}
          <div className="w-full border-y border-[#D9D2C5] bg-[#E8E3DA]">
            <div className="mx-auto max-w-[1680px]">
              <img
                src="/images/projects/altamar-ceramics.webp"
                alt="Cuencos de gres moteado, platos llanos hueso y vasija de óxido sobre bloque de travertino iluminado por la luz de la mañana en Altamar Ceramics, Barranco"
                className="block h-[300px] w-full object-cover object-[50%_78%] sm:h-[400px] lg:h-[460px] xl:h-[520px]"
              />
            </div>
          </div>

          {/* Calm museum plate caption + archival index */}
          <div
            id="estudio"
            className="scroll-mt-20 border-b border-[#D9D2C5] bg-[#F1EFEA]"
          >
            <div className="mx-auto max-w-[1440px] px-5 py-6 sm:px-8 sm:py-8 lg:px-14">
              <div className="flex flex-col gap-3 border-b border-[#D9D2C5] pb-6 sm:flex-row sm:items-center sm:justify-between">
                <p
                  className="text-[11px] uppercase tracking-[0.15em] text-[#5A534B]"
                  style={MONO_FONT}
                >
                  Lám. 01 — Gres moteado y vasija de terracota sobre travertino, taller Jr. Domeyer 214
                </p>
                <p
                  className="text-[11px] uppercase tracking-[0.15em] text-[#6B6359] tabular-nums"
                  style={MONO_FONT}
                >
                  Est. 2017 · 12.1489° S, 77.0218° W
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-x-6 gap-y-6 pt-6 sm:pt-8 lg:grid-cols-4 lg:gap-x-10">
                <div>
                  <dt
                    className="text-[10px] uppercase tracking-[0.2em] text-[#6B6359]"
                    style={MONO_FONT}
                  >
                    Quema
                  </dt>
                  <dd
                    className="mt-1.5 text-[22px] font-normal leading-tight text-[#282522] tabular-nums sm:text-[26px]"
                    style={SERIF_FONT}
                  >
                    1240°C
                  </dd>
                </div>
                <div>
                  <dt
                    className="text-[10px] uppercase tracking-[0.2em] text-[#6B6359]"
                    style={MONO_FONT}
                  >
                    Esmaltes
                  </dt>
                  <dd
                    className="mt-1.5 text-[22px] font-normal leading-tight text-[#282522] sm:text-[26px]"
                    style={SERIF_FONT}
                  >
                    4 minerales
                  </dd>
                </div>
                <div>
                  <dt
                    className="text-[10px] uppercase tracking-[0.2em] text-[#6B6359]"
                    style={MONO_FONT}
                  >
                    Producción
                  </dt>
                  <dd
                    className="mt-1.5 text-[22px] font-normal leading-tight text-[#282522] sm:text-[26px]"
                    style={SERIF_FONT}
                  >
                    Series cortas
                  </dd>
                </div>
                <div>
                  <dt
                    className="text-[10px] uppercase tracking-[0.2em] text-[#6B6359]"
                    style={MONO_FONT}
                  >
                    Vajilla B2B
                  </dt>
                  <dd
                    className="mt-1.5 text-[22px] font-normal leading-tight text-[#282522] tabular-nums sm:text-[26px]"
                    style={SERIF_FONT}
                  >
                    Desde 24 pzas.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* 3. Interactive Piece Catalog + Glaze Switcher */}
        <section
          id="catalogo"
          className="scroll-mt-20 py-20 sm:py-28 lg:py-36"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
            <div className="grid grid-cols-1 items-end gap-8 pb-12 sm:pb-16 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <p
                  className="text-[11px] uppercase tracking-[0.22em] text-[#8C543A]"
                  style={MONO_FONT}
                >
                  01 / Colección permanente
                </p>
                <h2
                  className="mt-4 text-[36px] font-normal leading-[1.06] tracking-[-0.015em] text-[#282522] sm:text-[48px] lg:text-[56px]"
                  style={SERIF_FONT}
                >
                  Piezas y esmaltes de taller
                </h2>
              </div>
              <div className="min-w-0 lg:col-span-5">
                <p className="max-w-[44ch] text-[14px] leading-[1.75] text-[#554E46]">
                  Cada silueta admite cuatro baños formulados en el taller. Selecciona un
                  esmalte individual o prueba toda la mesa en un mismo mineral antes de
                  reservar tus piezas.
                </p>
              </div>
            </div>

            {/* Filter tabs + optional collection glaze switch */}
            <div className="flex flex-col gap-6 border-y border-[#D9D2C5] py-5 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="tablist"
                aria-label="Filtrar piezas por categoría"
                className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-x-8"
              >
                {CATEGORY_TABS.map((tab) => {
                  const isActive = activeCategory === tab.id;
                  const count =
                    tab.id === 'todas'
                      ? PIECES.length
                      : PIECES.filter((piece) => piece.category === tab.id).length;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(tab.id)}
                      className={`cursor-pointer border-b pb-1 text-[11px] uppercase tracking-[0.18em] transition-colors focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-4 ${
                        isActive
                          ? 'border-[#8C543A] text-[#282522]'
                          : 'border-transparent text-[#665F56] hover:text-[#282522]'
                      }`}
                      style={MONO_FONT}
                    >
                      {tab.label}{' '}
                      <span className="tabular-nums text-[#7C7368]">({count})</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="text-[10px] uppercase tracking-[0.18em] text-[#665F56]"
                  style={MONO_FONT}
                >
                  Unificar esmalte:
                </span>
                <div className="flex items-center gap-2">
                  {GLAZES.map((glaze) => {
                    const isGlobal = globalGlaze === glaze.id;
                    return (
                      <button
                        key={glaze.id}
                        type="button"
                        onClick={() => handleApplyGlobalGlaze(glaze.id)}
                        aria-label={`Aplicar esmalte ${glaze.name} a todas las piezas`}
                        aria-pressed={isGlobal}
                        title={`Ver colección en ${glaze.name}`}
                        className={`inline-flex cursor-pointer items-center gap-1.5 border px-2 py-1 text-[10px] uppercase tracking-[0.12em] transition-colors focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-2 ${
                          isGlobal
                            ? 'border-[#282522] bg-[#EAE6DE] text-[#282522]'
                            : 'border-[#D9D2C5] text-[#5A534B] hover:border-[#282522]'
                        }`}
                        style={MONO_FONT}
                      >
                        <span
                          className="block h-2.5 w-2.5 border"
                          style={{
                            backgroundColor: glaze.swatch,
                            borderColor: glaze.swatchBorder,
                          }}
                          aria-hidden="true"
                        />
                        <span className="hidden sm:inline">{glaze.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Catalog grid (asymmetric spotlight if a filter yields 1 vessel) */}
            <div
              className={
                filteredPieces.length === 1
                  ? 'mt-12 grid grid-cols-1 border-b border-[#D9D2C5] pb-14 lg:grid-cols-12 lg:gap-12'
                  : filteredPieces.length === 2
                    ? 'mt-12 grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2'
                    : 'mt-12 grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-20'
              }
            >
              {filteredPieces.map((piece) => {
                const activeGlazeId = selectedGlazes[piece.id];
                const glaze = GLAZE_MAP[activeGlazeId];
                const itemKey = `${piece.id}::${activeGlazeId}`;
                const existingInCart = cart.find((item) => item.key === itemKey);
                const isSingleSpotlight = filteredPieces.length === 1;

                return (
                  <article
                    key={piece.id}
                    className={
                      isSingleSpotlight
                        ? 'contents'
                        : 'flex min-w-0 flex-col border-b border-[#D9D2C5] pb-8'
                    }
                  >
                    {/* Minimalist ceramic SVG plate */}
                    <div
                      className={`relative border border-[#D9D2C5] bg-[#EAE6DE] transition-colors ${
                        isSingleSpotlight
                          ? 'aspect-[4/3] w-full p-6 sm:p-12 lg:col-span-7'
                          : 'aspect-[4/3] w-full p-5 sm:p-7'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#6B6359]">
                        <span style={MONO_FONT}>{piece.code}</span>
                        <span className="tabular-nums" style={MONO_FONT}>
                          {piece.dimensionCallout}
                        </span>
                      </div>

                      <div className="h-[calc(100%-24px)] w-full">
                        <CeramicSilhouette
                          pieceId={piece.id}
                          glaze={glaze}
                          title={piece.name}
                        />
                      </div>
                    </div>

                    {/* Details & interactive glaze controls */}
                    <div
                      className={`flex min-w-0 flex-1 flex-col ${
                        isSingleSpotlight ? 'pt-8 lg:col-span-5 lg:justify-center lg:pt-0' : 'pt-6'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <h3
                          className={`font-normal leading-tight text-[#282522] ${
                            isSingleSpotlight ? 'text-[34px] sm:text-[42px]' : 'text-[28px] sm:text-[31px]'
                          }`}
                          style={SERIF_FONT}
                        >
                          {piece.name}
                        </h3>
                        <span
                          className="shrink-0 text-[15px] font-medium text-[#282522] tabular-nums"
                          style={MONO_FONT}
                        >
                          {formatPEN(piece.price)}
                        </span>
                      </div>

                      <p className="mt-2.5 text-[13.5px] leading-[1.68] text-[#554E46]">
                        {piece.description}
                      </p>

                      {/* Technical specs */}
                      <div
                        className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#D9D2C5] pt-3.5 text-[11px] uppercase tracking-[0.12em] text-[#5A534B] tabular-nums"
                        style={MONO_FONT}
                      >
                        <span>{piece.dimensions}</span>
                        <span aria-hidden="true" className="text-[#C4BCB0]">
                          ·
                        </span>
                        <span>{piece.temp}</span>
                        {piece.capacity && (
                          <>
                            <span aria-hidden="true" className="text-[#C4BCB0]">
                              ·
                            </span>
                            <span>{piece.capacity}</span>
                          </>
                        )}
                      </div>

                      {/* Glaze swatches */}
                      <div className="mt-5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span
                            className="text-[10px] uppercase tracking-[0.18em] text-[#665F56]"
                            style={MONO_FONT}
                          >
                            Esmalte:{' '}
                            <span className="text-[#282522]">{glaze.name}</span>
                          </span>
                          <span className="text-[11px] text-[#6B6359]">
                            {glaze.formula}
                          </span>
                        </div>

                        <div
                          className="mt-2.5 flex items-center gap-2.5"
                          role="group"
                          aria-label={`Seleccionar esmalte para ${piece.name}`}
                        >
                          {GLAZES.map((option) => {
                            const selected = option.id === activeGlazeId;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                onClick={() => handleSelectPieceGlaze(piece.id, option.id)}
                                aria-label={`${piece.name} en esmalte ${option.name}`}
                                aria-pressed={selected}
                                className={`group flex h-8 w-8 cursor-pointer items-center justify-center border p-1 transition-colors focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-2 ${
                                  selected
                                    ? 'border-[#282522] bg-[#F1EFEA]'
                                    : 'border-[#D9D2C5] bg-transparent hover:border-[#8C543A]'
                                }`}
                              >
                                <span
                                  className="block h-full w-full border"
                                  style={{
                                    backgroundColor: option.swatch,
                                    borderColor: option.swatchBorder,
                                  }}
                                  aria-hidden="true"
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Add to bag button */}
                      <div className="mt-6 flex items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => handleAddToCart(piece.id)}
                          className="flex-1 cursor-pointer border border-[#282522] bg-transparent px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-[#282522] transition-colors hover:bg-[#282522] hover:text-[#F1EFEA] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-2"
                          style={MONO_FONT}
                        >
                          Agregar a bolsa
                        </button>
                        {existingInCart && (
                          <button
                            type="button"
                            onClick={() => setIsCartOpen(true)}
                            aria-label={`Ver ${existingInCart.quantity} ${existingInCart.quantity === 1 ? 'unidad' : 'unidades'} en la bolsa`}
                            className="shrink-0 cursor-pointer border border-[#8C543A] bg-[#EAE6DE] px-3 py-3 text-[11px] uppercase tracking-[0.14em] text-[#8C543A] tabular-nums transition-colors hover:bg-[#8C543A] hover:text-[#F1EFEA] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-2"
                            style={MONO_FONT}
                          >
                            +{existingInCart.quantity}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Quiet inline notification bar after adding a piece */}
            {lastAddedPiece && lastAddedGlaze && (
              <div
                role="status"
                aria-live="polite"
                className="mt-10 flex flex-col items-start justify-between gap-4 border border-[#D9D2C5] bg-[#EAE6DE] px-5 py-4 sm:flex-row sm:items-center sm:px-6"
              >
                <div className="flex items-center gap-3 text-[13px] text-[#282522]">
                  <Check
                    className="h-4 w-4 shrink-0 stroke-[1.75] text-[#8C543A]"
                    aria-hidden="true"
                  />
                  <span>
                    Se añadió <strong>{lastAddedPiece.name}</strong> ({lastAddedGlaze.name}
                    ) a tu bolsa.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-2 border-b border-[#282522] pb-0.5 text-[11px] uppercase tracking-[0.16em] text-[#282522] transition-colors hover:border-[#8C543A] hover:text-[#8C543A] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-4"
                  style={MONO_FONT}
                >
                  <span className="tabular-nums">
                    Ver bolsa ({cartSummary.totalCount})
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 3. Local Clay & 1240°C Firing Process */}
        <section
          id="proceso"
          className="scroll-mt-20 border-t border-[#D9D2C5] bg-[#EAE6DE] py-20 sm:py-28 lg:py-32"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
            <div className="grid grid-cols-1 items-end gap-8 pb-12 sm:pb-16 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <p
                  className="text-[11px] uppercase tracking-[0.22em] text-[#8C543A]"
                  style={MONO_FONT}
                >
                  02 / Materia &amp; fuego
                </p>
                <h2
                  className="mt-4 text-[34px] font-normal leading-[1.06] tracking-[-0.015em] text-[#282522] sm:text-[48px] lg:text-[56px]"
                  style={SERIF_FONT}
                >
                  Pastas locales &amp; cocción a 1240°C
                </h2>
              </div>
              <div className="min-w-0 lg:col-span-5">
                <p className="max-w-[44ch] text-[14px] leading-[1.78] text-[#554E46]">
                  Trabajamos un ritmo lento de tres semanas entre la preparación del gres
                  mineral y la apertura fría del horno. Ninguna etapa usa moldes de
                  inyección ni barnices sintéticos.
                </p>
              </div>
            </div>

            {/* 3-stage tactile process */}
            <div className="grid grid-cols-1 border-y border-[#D9D2C5] md:grid-cols-3 md:divide-x md:divide-[#D9D2C5]">
              {PROCESS_STAGES.map((stage, idx) => (
                <article
                  key={stage.roman}
                  className={`flex min-w-0 flex-col justify-between py-8 sm:py-10 ${
                    idx === 0
                      ? 'md:pr-8 lg:pr-10'
                      : idx === 1
                        ? 'border-t border-[#D9D2C5] md:border-t-0 md:px-8 lg:px-10'
                        : 'border-t border-[#D9D2C5] md:border-t-0 md:pl-8 lg:pl-10'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span
                        className="text-[36px] font-normal leading-none text-[#8C543A] sm:text-[42px]"
                        style={SERIF_FONT}
                      >
                        {stage.roman}
                      </span>
                      <span
                        className="text-[10px] uppercase tracking-[0.2em] text-[#665F56]"
                        style={MONO_FONT}
                      >
                        {stage.code} · {stage.duration}
                      </span>
                    </div>

                    <h3
                      className="mt-6 text-[26px] font-normal leading-[1.15] text-[#282522] sm:text-[29px]"
                      style={SERIF_FONT}
                    >
                      {stage.title}
                    </h3>

                    <p className="mt-3.5 text-[14px] leading-[1.72] text-[#554E46]">
                      {stage.summary}
                    </p>
                  </div>

                  <div className="mt-8 border-t border-[#D9D2C5] pt-4">
                    <p
                      className="text-[10px] uppercase tracking-[0.18em] text-[#8C543A] tabular-nums"
                      style={MONO_FONT}
                    >
                      {stage.tempLabel}
                    </p>
                    <p className="mt-1.5 text-[12px] leading-[1.55] text-[#5A534B]">
                      {stage.detail}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {/* Architectural kiln firing bar + mineral glaze strip */}
            <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
              <div className="min-w-0 lg:col-span-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
                  <p
                    className="text-[11px] uppercase tracking-[0.2em] text-[#282522]"
                    style={MONO_FONT}
                  >
                    Curva de cocción en horno de gas
                  </p>
                  <p
                    className="text-[10px] uppercase tracking-[0.16em] text-[#665F56] tabular-nums"
                    style={MONO_FONT}
                  >
                    Cono 8 · Atmósfera reductora ligera
                  </p>
                </div>

                {/* Solid flat proportional kiln bar */}
                <div
                  className="flex h-3 w-full overflow-hidden border border-[#282522]"
                  aria-hidden="true"
                >
                  {KILN_PHASES.map((phase) => (
                    <div
                      key={phase.label}
                      style={{
                        width: `${phase.widthPercent}%`,
                        backgroundColor: phase.tone,
                      }}
                      className="h-full border-r border-[#F1EFEA] last:border-r-0"
                    />
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
                  {KILN_PHASES.map((phase) => (
                    <div key={phase.label} className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="block h-2.5 w-2.5 shrink-0 border border-[#282522]"
                          style={{ backgroundColor: phase.tone }}
                          aria-hidden="true"
                        />
                        <span
                          className="truncate text-[10px] uppercase tracking-[0.14em] text-[#5A534B]"
                          style={MONO_FONT}
                        >
                          {phase.label}
                        </span>
                      </div>
                      <p
                        className="mt-1.5 text-[22px] font-normal leading-none text-[#282522] tabular-nums"
                        style={SERIF_FONT}
                      >
                        {phase.temp}
                      </p>
                      <p className="mt-1 text-[11.5px] leading-[1.45] text-[#665F56]">
                        {phase.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="min-w-0 border-t border-[#D9D2C5] pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
                <p
                  className="text-[11px] uppercase tracking-[0.2em] text-[#282522]"
                  style={MONO_FONT}
                >
                  Paleta de 4 esmaltes propios
                </p>
                <div className="mt-4 divide-y divide-[#D9D2C5] border-y border-[#D9D2C5]">
                  {GLAZES.map((glaze) => (
                    <div
                      key={glaze.id}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="block h-4 w-4 shrink-0 border"
                          style={{
                            backgroundColor: glaze.swatch,
                            borderColor: glaze.swatchBorder,
                          }}
                          aria-hidden="true"
                        />
                        <span
                          className="text-[18px] font-normal text-[#282522]"
                          style={SERIF_FONT}
                        >
                          {glaze.name}
                        </span>
                      </div>
                      <span className="truncate text-right text-[12px] text-[#5A534B]">
                        {glaze.formula}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Bespoke Tableware Programs for Lima Restaurants */}
        <section
          id="vajilla-lima"
          className="scroll-mt-20 border-t border-[#D9D2C5] bg-[#F1EFEA] py-20 sm:py-28 lg:py-32"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
            <div className="grid grid-cols-1 items-end gap-8 pb-12 sm:pb-16 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <p
                  className="text-[11px] uppercase tracking-[0.22em] text-[#8C543A]"
                  style={MONO_FONT}
                >
                  03 / Programas gastronómicos
                </p>
                <h2
                  className="mt-4 text-[34px] font-normal leading-[1.06] tracking-[-0.015em] text-[#282522] sm:text-[48px] lg:text-[56px]"
                  style={SERIF_FONT}
                >
                  Vajilla a medida para restaurantes de Lima
                </h2>
              </div>
              <div className="min-w-0 lg:col-span-5">
                <p className="max-w-[44ch] text-[14px] leading-[1.78] text-[#554E46]">
                  Tres programas de desarrollo pensados para cocinas, barras marinas y
                  cafeterías de especialidad. Cada selección pre-carga el formulario de
                  encargo con tiraje, esmalte sugerido y especificaciones de servicio.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-x-8 gap-y-12 lg:grid-cols-3 lg:gap-x-10">
              {TABLEWARE_PROGRAMS.map((program) => {
                const glaze = GLAZE_MAP[program.recommendedGlaze];
                return (
                  <article
                    key={program.id}
                    className="flex min-w-0 flex-col border-y border-[#D9D2C5] py-7 sm:py-8"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="text-[11px] uppercase tracking-[0.2em] text-[#8C543A]"
                        style={MONO_FONT}
                      >
                        {program.code}
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#665F56]"
                        style={MONO_FONT}
                      >
                        <span
                          className="inline-block h-2.5 w-2.5 border"
                          style={{
                            backgroundColor: glaze.swatch,
                            borderColor: glaze.swatchBorder,
                          }}
                          aria-hidden="true"
                        />
                        <span>Base {glaze.name}</span>
                      </span>
                    </div>

                    {/* Flat SVG vessel family study */}
                    <div className="mt-5 border border-[#D9D2C5] bg-[#EAE6DE] px-4 py-5">
                      <div className="h-[116px] w-full">
                        <ProgramVesselGroup
                          programId={program.id}
                          glaze={glaze}
                          title={program.title}
                        />
                      </div>
                    </div>

                    <div className="mt-6 flex-1">
                      <p
                        className="text-[10px] uppercase tracking-[0.18em] text-[#665F56]"
                        style={MONO_FONT}
                      >
                        {program.subtitle}
                      </p>
                      <h3
                        className="mt-2 text-[30px] font-normal leading-tight text-[#282522] sm:text-[32px]"
                        style={SERIF_FONT}
                      >
                        {program.title}
                      </h3>
                      <p className="mt-3 text-[13.5px] leading-[1.7] text-[#554E46]">
                        {program.summary}
                      </p>

                      <dl className="mt-6 space-y-2.5 border-t border-[#D9D2C5] pt-4 text-[12px]">
                        <div className="flex justify-between gap-4">
                          <dt
                            className="shrink-0 text-[10px] uppercase tracking-[0.16em] text-[#665F56]"
                            style={MONO_FONT}
                          >
                            Tiraje mínimo
                          </dt>
                          <dd className="text-right text-[#282522] tabular-nums">
                            {program.minRun} piezas
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt
                            className="shrink-0 text-[10px] uppercase tracking-[0.16em] text-[#665F56]"
                            style={MONO_FONT}
                          >
                            Horno y quema
                          </dt>
                          <dd className="text-right text-[#282522] tabular-nums">
                            {program.firingTime}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt
                            className="shrink-0 text-[10px] uppercase tracking-[0.16em] text-[#665F56]"
                            style={MONO_FONT}
                          >
                            Entrega aprox.
                          </dt>
                          <dd
                            className="text-right text-[#8C543A] tabular-nums"
                            style={MONO_FONT}
                          >
                            {program.leadTime}
                          </dd>
                        </div>
                        <div className="pt-1.5">
                          <dt
                            className="text-[10px] uppercase tracking-[0.16em] text-[#665F56]"
                            style={MONO_FONT}
                          >
                            Piezas incluidas
                          </dt>
                          <dd className="mt-1 text-[12.5px] leading-[1.55] text-[#554E46]">
                            {program.piecesList}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectProgram(program)}
                      className="mt-7 inline-flex w-full cursor-pointer items-center justify-between border border-[#282522] bg-transparent px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-[#282522] transition-colors hover:bg-[#282522] hover:text-[#F1EFEA] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-2"
                      style={MONO_FONT}
                    >
                      <span>Cotizar {program.recommendedPieces} pzas.</span>
                      <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" aria-hidden="true" />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Workshop Schedule & Restaurant B2B Commission Inquiry */}
        <section
          id="talleres"
          className="scroll-mt-20 border-t border-[#D9D2C5] bg-[#EAE6DE] py-20 sm:py-28 lg:py-32"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
            <div className="grid grid-cols-1 items-end gap-8 pb-10 sm:pb-14 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <p
                  className="text-[11px] uppercase tracking-[0.22em] text-[#8C543A]"
                  style={MONO_FONT}
                >
                  04 / Taller abierto &amp; encargos
                </p>
                <h2
                  className="mt-4 text-[36px] font-normal leading-[1.06] tracking-[-0.015em] text-[#282522] sm:text-[48px] lg:text-[56px]"
                  style={SERIF_FONT}
                >
                  Aprender el oficio o vestir una mesa
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Cambiar entre talleres y vajilla para restaurantes"
                className="flex flex-wrap items-center gap-6 border-b border-[#D9D2C5] lg:col-span-5 lg:justify-end"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={studioTab === 'talleres'}
                  onClick={() => setStudioTab('talleres')}
                  className={`cursor-pointer border-b-2 pb-3 text-[11px] uppercase tracking-[0.18em] transition-colors focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-4 ${
                    studioTab === 'talleres'
                      ? 'border-[#8C543A] text-[#282522]'
                      : 'border-transparent text-[#665F56] hover:text-[#282522]'
                  }`}
                  style={MONO_FONT}
                >
                  Talleres de fin de semana
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={studioTab === 'restaurantes'}
                  onClick={() => setStudioTab('restaurantes')}
                  className={`cursor-pointer border-b-2 pb-3 text-[11px] uppercase tracking-[0.18em] transition-colors focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-4 ${
                    studioTab === 'restaurantes'
                      ? 'border-[#8C543A] text-[#282522]'
                      : 'border-transparent text-[#665F56] hover:text-[#282522]'
                  }`}
                  style={MONO_FONT}
                >
                  Vajilla para restaurantes
                </button>
              </div>
            </div>

            {studioTab === 'talleres' ? (
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
                {/* Discipline & slot selection */}
                <div className="min-w-0 lg:col-span-7">
                  <div className="divide-y divide-[#D9D2C5] border-y border-[#D9D2C5]">
                    {WORKSHOPS.map((workshop) => {
                      const isSelected = workshop.id === selectedWorkshopId;
                      return (
                        <button
                          key={workshop.id}
                          type="button"
                          onClick={() => handleSelectWorkshop(workshop.id)}
                          aria-pressed={isSelected}
                          className={`block w-full cursor-pointer px-4 py-6 text-left transition-colors focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-[-1px] sm:px-6 ${
                            isSelected ? 'bg-[#F1EFEA]' : 'bg-transparent hover:bg-[#F1EFEA]'
                          }`}
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
                            <div className="flex items-baseline gap-4">
                              <span
                                className="text-[11px] uppercase tracking-[0.18em] text-[#8C543A]"
                                style={MONO_FONT}
                              >
                                {workshop.code}
                              </span>
                              <h3
                                className="text-[28px] font-normal leading-tight text-[#282522] sm:text-[32px]"
                                style={SERIF_FONT}
                              >
                                {workshop.title}
                              </h3>
                            </div>
                            <span
                              className="text-[14px] text-[#282522] tabular-nums"
                              style={MONO_FONT}
                            >
                              {formatPEN(workshop.price)}
                            </span>
                          </div>

                          <p className="mt-2.5 max-w-[58ch] text-[13.5px] leading-[1.68] text-[#554E46]">
                            {workshop.summary}
                          </p>

                          <div
                            className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] uppercase tracking-[0.12em] text-[#665F56]"
                            style={MONO_FONT}
                          >
                            <span>{workshop.schedule}</span>
                            <span aria-hidden="true">·</span>
                            <span>{workshop.duration}</span>
                            <span aria-hidden="true">·</span>
                            <span>{workshop.capacityLabel}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Weekend date slots */}
                  <div className="mt-10">
                    <p
                      className="text-[11px] uppercase tracking-[0.18em] text-[#5A534B]"
                      style={MONO_FONT}
                    >
                      Elige fecha — {activeWorkshop.title}
                    </p>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {activeWorkshop.slots.map((slot) => {
                        const remaining = Math.max(
                          0,
                          slot.available - (bookedSeatsBySlot[slot.id] ?? 0)
                        );
                        const isPicked = slot.id === activeSlot.id;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            disabled={remaining === 0}
                            onClick={() => {
                              setSelectedSlotId(slot.id);
                              setWorkshopSeats((prev) =>
                                Math.min(prev, Math.max(1, remaining))
                              );
                              setWorkshopError(null);
                              setWorkshopConfirmation(null);
                            }}
                            aria-pressed={isPicked}
                            className={`cursor-pointer border px-4 py-4 text-left transition-colors focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-45 ${
                              isPicked
                                ? 'border-[#282522] bg-[#282522] text-[#F1EFEA]'
                                : 'border-[#D9D2C5] bg-[#F1EFEA] text-[#282522] hover:border-[#8C543A]'
                            }`}
                          >
                            <div
                              className="text-[12px] uppercase tracking-[0.14em]"
                              style={MONO_FONT}
                            >
                              {slot.label}
                            </div>
                            <div
                              className={`mt-1 text-[12px] tabular-nums ${
                                isPicked ? 'text-[#EAE6DE]' : 'text-[#5A534B]'
                              }`}
                            >
                              {slot.timeRange}
                            </div>
                            <div
                              className={`mt-3 text-[10px] uppercase tracking-[0.16em] tabular-nums ${
                                isPicked ? 'text-[#D9D2C5]' : 'text-[#8C543A]'
                              }`}
                              style={MONO_FONT}
                            >
                              {remaining === 0
                                ? 'Agotado'
                                : `${remaining} ${remaining === 1 ? 'cupo libre' : 'cupos libres'}`}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Workshop booking summary & form */}
                <div className="min-w-0 border border-[#D9D2C5] bg-[#F1EFEA] p-6 sm:p-8 lg:col-span-5 lg:self-start">
                  {workshopConfirmation ? (
                    <div>
                      <div className="flex items-center gap-2 text-[#8C543A]">
                        <Check className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                        <span
                          className="text-[11px] uppercase tracking-[0.2em]"
                          style={MONO_FONT}
                        >
                          Cupo solicitado
                        </span>
                      </div>
                      <h3
                        className="mt-4 text-[30px] font-normal leading-tight text-[#282522]"
                        style={SERIF_FONT}
                      >
                        Nos vemos en el torno, {workshopConfirmation.name}
                      </h3>
                      <p className="mt-3 text-[13.5px] leading-[1.7] text-[#554E46]">
                        Guardamos tu solicitud en el taller de Barranco. Te escribiremos
                        a <strong>{workshopConfirmation.contact}</strong> para confirmar
                        tu ingreso.
                      </p>

                      <dl className="mt-6 space-y-3 border-y border-[#D9D2C5] py-5 text-[12px]">
                        <div className="flex justify-between gap-4">
                          <dt className="uppercase tracking-[0.14em] text-[#665F56]" style={MONO_FONT}>
                            Folio
                          </dt>
                          <dd className="text-[#282522] tabular-nums" style={MONO_FONT}>
                            {workshopConfirmation.folio}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="uppercase tracking-[0.14em] text-[#665F56]" style={MONO_FONT}>
                            Taller
                          </dt>
                          <dd className="text-right text-[#282522]">
                            {workshopConfirmation.workshopTitle}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="uppercase tracking-[0.14em] text-[#665F56]" style={MONO_FONT}>
                            Fecha
                          </dt>
                          <dd className="text-right text-[#282522] tabular-nums">
                            {workshopConfirmation.slotLabel} · {workshopConfirmation.timeRange}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="uppercase tracking-[0.14em] text-[#665F56]" style={MONO_FONT}>
                            Participantes
                          </dt>
                          <dd className="text-[#282522] tabular-nums">
                            {workshopConfirmation.seats}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4 pt-1">
                          <dt className="uppercase tracking-[0.14em] text-[#282522]" style={MONO_FONT}>
                            Total
                          </dt>
                          <dd className="text-[#282522] tabular-nums" style={MONO_FONT}>
                            {formatPEN(workshopConfirmation.total)}
                          </dd>
                        </div>
                      </dl>

                      <button
                        type="button"
                        onClick={() => setWorkshopConfirmation(null)}
                        className="mt-6 w-full cursor-pointer border border-[#282522] px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-[#282522] transition-colors hover:bg-[#282522] hover:text-[#F1EFEA]"
                        style={MONO_FONT}
                      >
                        Ver otras fechas
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleWorkshopSubmit} noValidate>
                      <p
                        className="text-[10px] uppercase tracking-[0.2em] text-[#8C543A]"
                        style={MONO_FONT}
                      >
                        Reserva de plaza · Barranco
                      </p>
                      <h3
                        className="mt-3 text-[30px] font-normal leading-tight text-[#282522]"
                        style={SERIF_FONT}
                      >
                        {activeWorkshop.title}
                      </h3>
                      <p className="mt-2 text-[13px] leading-[1.65] text-[#554E46]">
                        Incluye: {activeWorkshop.includes}
                      </p>

                      <div className="mt-6 space-y-3 border-y border-[#D9D2C5] py-4 text-[12px]">
                        <div className="flex items-center justify-between gap-3">
                          <span className="uppercase tracking-[0.14em] text-[#665F56]" style={MONO_FONT}>
                            Fecha
                          </span>
                          <span className="text-[#282522] tabular-nums">
                            {activeSlot.label} · {activeSlot.timeRange}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <span className="uppercase tracking-[0.14em] text-[#665F56]" style={MONO_FONT}>
                            Cupos
                          </span>
                          <div className="flex items-center border border-[#D9D2C5]">
                            <button
                              type="button"
                              onClick={() =>
                                setWorkshopSeats((prev) => Math.max(1, prev - 1))
                              }
                              disabled={workshopSeats <= 1}
                              aria-label="Reducir cantidad de cupos"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#282522] hover:bg-[#EAE6DE] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Minus className="h-3 w-3 stroke-[1.5]" />
                            </button>
                            <span
                              className="w-9 text-center text-[12px] tabular-nums"
                              style={MONO_FONT}
                            >
                              {workshopSeats}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setWorkshopSeats((prev) =>
                                  Math.min(Math.max(1, activeSlotRemaining), prev + 1)
                                )
                              }
                              disabled={workshopSeats >= activeSlotRemaining}
                              aria-label="Aumentar cantidad de cupos"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#282522] hover:bg-[#EAE6DE] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Plus className="h-3 w-3 stroke-[1.5]" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-1">
                          <span className="uppercase tracking-[0.14em] text-[#282522]" style={MONO_FONT}>
                            Total
                          </span>
                          <span
                            className="text-[15px] text-[#282522] tabular-nums"
                            style={MONO_FONT}
                          >
                            {formatPEN(activeWorkshop.price * workshopSeats)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-6 space-y-4">
                        <div>
                          <label
                            htmlFor="workshop-name"
                            className="block text-[10px] uppercase tracking-[0.18em] text-[#5A534B]"
                            style={MONO_FONT}
                          >
                            Nombre completo
                          </label>
                          <input
                            id="workshop-name"
                            type="text"
                            value={workshopName}
                            onChange={(event) => setWorkshopName(event.target.value)}
                            placeholder="Ej. Valeria Mendoza"
                            className="mt-2 w-full border-b border-[#C8C0B2] bg-transparent py-2 text-[14px] text-[#282522] placeholder:text-[#8E867B] focus:border-[#8C543A] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="workshop-contact"
                            className="block text-[10px] uppercase tracking-[0.18em] text-[#5A534B]"
                            style={MONO_FONT}
                          >
                            Correo o WhatsApp
                          </label>
                          <input
                            id="workshop-contact"
                            type="text"
                            value={workshopContact}
                            onChange={(event) => setWorkshopContact(event.target.value)}
                            placeholder="valeria@correo.pe / 999 000 000"
                            className="mt-2 w-full border-b border-[#C8C0B2] bg-transparent py-2 text-[14px] text-[#282522] placeholder:text-[#8E867B] focus:border-[#8C543A] focus:outline-none"
                          />
                        </div>
                      </div>

                      {workshopError && (
                        <p className="mt-4 text-[12px] text-[#8C543A]" role="alert">
                          {workshopError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={activeSlotRemaining === 0}
                        className="mt-7 w-full cursor-pointer border border-[#282522] bg-[#282522] px-4 py-3.5 text-[11px] uppercase tracking-[0.18em] text-[#F1EFEA] transition-colors hover:border-[#8C543A] hover:bg-[#8C543A] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-45"
                        style={MONO_FONT}
                      >
                        {activeSlotRemaining === 0
                          ? 'Fecha completa'
                          : 'Apartar cupo'}
                      </button>

                      <p className="mt-3 text-[11.5px] leading-[1.55] text-[#665F56]">
                        Las piezas se recogen 14 días después tras las dos quemas de
                        vitrificación.
                      </p>
                    </form>
                  )}
                </div>
              </div>
            ) : (
              /* Restaurant B2B bespoke dinnerware tab */
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
                <div className="min-w-0 lg:col-span-6">
                  <p className="max-w-[48ch] text-[14.5px] leading-[1.78] text-[#554E46]">
                    Desarrollamos vajilla utilitaria pensada para el ritmo real de
                    cocina: apilable, resistente al lavado frecuente y con pruebas de
                    esmalte exclusivas para cada carta. Trabajamos desde un{' '}
                    <strong className="font-medium text-[#282522]">
                      tiraje mínimo de 24 piezas
                    </strong>
                    .
                  </p>

                  {/* Venue profile selector */}
                  <div className="mt-9">
                    <span
                      className="text-[10px] uppercase tracking-[0.2em] text-[#665F56]"
                      style={MONO_FONT}
                    >
                      Tipo de servicio
                    </span>
                    <div className="mt-3 divide-y divide-[#D9D2C5] border-y border-[#D9D2C5]">
                      {VENUE_OPTIONS.map((option) => {
                        const selected = venueType === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => {
                              setVenueType(option.id);
                              setCommissionConfirmation(null);
                            }}
                            aria-pressed={selected}
                            className={`flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-4 text-left transition-colors ${
                              selected ? 'bg-[#F1EFEA]' : 'hover:bg-[#F1EFEA]'
                            }`}
                          >
                            <div>
                              <div
                                className="text-[22px] font-normal text-[#282522]"
                                style={SERIF_FONT}
                              >
                                {option.label}
                              </div>
                              <div className="mt-0.5 text-[12.5px] text-[#5A534B]">
                                {option.note}
                              </div>
                            </div>
                            <span
                              className={`h-3 w-3 shrink-0 border ${
                                selected
                                  ? 'border-[#8C543A] bg-[#8C543A]'
                                  : 'border-[#B8B0A2] bg-transparent'
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quantity & glaze controls */}
                  <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
                    <div>
                      <span
                        className="block text-[10px] uppercase tracking-[0.2em] text-[#665F56]"
                        style={MONO_FONT}
                      >
                        Cantidad estimada
                      </span>
                      <div className="mt-3 grid grid-cols-4 gap-2">
                        {B2B_TIERS.map((tier) => {
                          const active = b2bPieces === tier;
                          return (
                            <button
                              key={tier}
                              type="button"
                              onClick={() => {
                                setB2bPieces(tier);
                                setB2bError(null);
                                setCommissionConfirmation(null);
                              }}
                              aria-pressed={active}
                              className={`cursor-pointer border py-2.5 text-[12px] tabular-nums transition-colors ${
                                active
                                  ? 'border-[#282522] bg-[#282522] text-[#F1EFEA]'
                                  : 'border-[#D9D2C5] bg-[#F1EFEA] text-[#282522] hover:border-[#8C543A]'
                              }`}
                              style={MONO_FONT}
                            >
                              {tier}
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-2 text-[11.5px] text-[#665F56]">
                        Tiraje mínimo: {MIN_B2B_PIECES} piezas por formato.
                      </p>
                    </div>

                    <div>
                      <span
                        className="block text-[10px] uppercase tracking-[0.2em] text-[#665F56]"
                        style={MONO_FONT}
                      >
                        Esmalte base: {GLAZE_MAP[b2bGlaze].name}
                      </span>
                      <div className="mt-3 flex items-center gap-2.5">
                        {GLAZES.map((glaze) => {
                          const active = b2bGlaze === glaze.id;
                          return (
                            <button
                              key={glaze.id}
                              type="button"
                              onClick={() => setB2bGlaze(glaze.id)}
                              aria-label={`Esmalte base ${glaze.name}`}
                              aria-pressed={active}
                              className={`flex h-9 w-9 cursor-pointer items-center justify-center border p-1 transition-colors ${
                                active
                                  ? 'border-[#282522] bg-[#F1EFEA]'
                                  : 'border-[#D9D2C5] hover:border-[#8C543A]'
                              }`}
                            >
                              <span
                                className="block h-full w-full border"
                                style={{
                                  backgroundColor: glaze.swatch,
                                  borderColor: glaze.swatchBorder,
                                }}
                                aria-hidden="true"
                              />
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-2 text-[11.5px] text-[#665F56]">
                        {GLAZE_MAP[b2bGlaze].formula}.
                      </p>
                    </div>
                  </div>

                  {/* Estimated production timeline */}
                  <div className="mt-8 flex items-baseline justify-between gap-4 border-t border-[#D9D2C5] pt-5">
                    <div>
                      <p
                        className="text-[10px] uppercase tracking-[0.2em] text-[#665F56]"
                        style={MONO_FONT}
                      >
                        Plazo estimado de taller
                      </p>
                      <p className="mt-1 text-[12px] text-[#5A534B]">
                        Incluye 2 semanas de prototipo y prueba de esmalte.
                      </p>
                    </div>
                    <p
                      className="shrink-0 text-[30px] font-normal leading-none text-[#8C543A] tabular-nums sm:text-[36px]"
                      style={SERIF_FONT}
                    >
                      {estimatedB2bWeeks} semanas
                    </p>
                  </div>
                </div>

                {/* Inquiry form */}
                <div className="min-w-0 border border-[#D9D2C5] bg-[#F1EFEA] p-6 sm:p-8 lg:col-span-6 lg:self-start">
                  {commissionConfirmation ? (
                    <div>
                      <div className="flex items-center gap-2 text-[#8C543A]">
                        <Check className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                        <span
                          className="text-[11px] uppercase tracking-[0.2em]"
                          style={MONO_FONT}
                        >
                          Solicitud registrada
                        </span>
                      </div>
                      <h3
                        className="mt-4 text-[30px] font-normal leading-tight text-[#282522]"
                        style={SERIF_FONT}
                      >
                        Gracias, {commissionConfirmation.restaurantName}
                      </h3>
                      <p className="mt-3 text-[13.5px] leading-[1.7] text-[#554E46]">
                        Revisaremos el volumen y el tipo de servicio para enviarte una
                        hoja técnica con muestrario de pastas a{' '}
                        <strong>{commissionConfirmation.contact}</strong>.
                      </p>

                      <dl className="mt-6 space-y-3 border-y border-[#D9D2C5] py-5 text-[12px]">
                        <div className="flex justify-between gap-4">
                          <dt className="uppercase tracking-[0.14em] text-[#665F56]" style={MONO_FONT}>
                            Folio B2B
                          </dt>
                          <dd className="text-[#282522] tabular-nums" style={MONO_FONT}>
                            {commissionConfirmation.folio}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="uppercase tracking-[0.14em] text-[#665F56]" style={MONO_FONT}>
                            Formato
                          </dt>
                          <dd className="text-right text-[#282522]">
                            {commissionConfirmation.venueLabel}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="uppercase tracking-[0.14em] text-[#665F56]" style={MONO_FONT}>
                            Tiraje
                          </dt>
                          <dd className="text-[#282522] tabular-nums">
                            {commissionConfirmation.pieceCount} piezas · Esmalte{' '}
                            {commissionConfirmation.glazeName}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="uppercase tracking-[0.14em] text-[#665F56]" style={MONO_FONT}>
                            Tiempo estimado
                          </dt>
                          <dd className="text-[#8C543A] tabular-nums" style={MONO_FONT}>
                            {commissionConfirmation.estimatedWeeks} semanas
                          </dd>
                        </div>
                      </dl>

                      <button
                        type="button"
                        onClick={() => setCommissionConfirmation(null)}
                        className="mt-6 w-full cursor-pointer border border-[#282522] px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-[#282522] transition-colors hover:bg-[#282522] hover:text-[#F1EFEA]"
                        style={MONO_FONT}
                      >
                        Nueva consulta de vajilla
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleB2bSubmit} noValidate>
                      <p
                        className="text-[10px] uppercase tracking-[0.2em] text-[#8C543A]"
                        style={MONO_FONT}
                      >
                        Ficha de encargo para cocinas y barras
                      </p>
                      <h3
                        className="mt-3 text-[30px] font-normal leading-tight text-[#282522]"
                        style={SERIF_FONT}
                      >
                        Solicitar desarrollo a medida
                      </h3>

                      {prefilledProgramTitle && (
                        <div
                          role="status"
                          className="mt-4 flex items-center justify-between gap-3 border border-[#D9D2C5] bg-[#EAE6DE] px-3.5 py-2.5 text-[11px] text-[#282522]"
                        >
                          <span>
                            Programa cargado:{' '}
                            <strong className="font-medium text-[#8C543A]">
                              {prefilledProgramTitle}
                            </strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => setPrefilledProgramTitle(null)}
                            aria-label="Ocultar aviso de programa precargado"
                            className="cursor-pointer text-[#665F56] transition-colors hover:text-[#282522]"
                          >
                            <X className="h-3.5 w-3.5 stroke-[1.5]" aria-hidden="true" />
                          </button>
                        </div>
                      )}

                      <div className="mt-6 space-y-5">
                        <div>
                          <label
                            htmlFor="b2b-name"
                            className="block text-[10px] uppercase tracking-[0.18em] text-[#5A534B]"
                            style={MONO_FONT}
                          >
                            Restaurante o chef
                          </label>
                          <input
                            id="b2b-name"
                            type="text"
                            value={b2bName}
                            onChange={(event) => setB2bName(event.target.value)}
                            placeholder="Ej. Comedor Marisma"
                            className="mt-2 w-full border-b border-[#C8C0B2] bg-transparent py-2 text-[14px] text-[#282522] placeholder:text-[#8E867B] focus:border-[#8C543A] focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="b2b-contact"
                              className="block text-[10px] uppercase tracking-[0.18em] text-[#5A534B]"
                              style={MONO_FONT}
                            >
                              Correo directo
                            </label>
                            <input
                              id="b2b-contact"
                              type="text"
                              value={b2bContact}
                              onChange={(event) => setB2bContact(event.target.value)}
                              placeholder="cocina@restaurante.pe"
                              className="mt-2 w-full border-b border-[#C8C0B2] bg-transparent py-2 text-[14px] text-[#282522] placeholder:text-[#8E867B] focus:border-[#8C543A] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="b2b-district"
                              className="block text-[10px] uppercase tracking-[0.18em] text-[#5A534B]"
                              style={MONO_FONT}
                            >
                              Distrito / ciudad
                            </label>
                            <input
                              id="b2b-district"
                              type="text"
                              value={b2bDistrict}
                              onChange={(event) => setB2bDistrict(event.target.value)}
                              placeholder="Barranco, Lima"
                              className="mt-2 w-full border-b border-[#C8C0B2] bg-transparent py-2 text-[14px] text-[#282522] placeholder:text-[#8E867B] focus:border-[#8C543A] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="b2b-notes"
                            className="block text-[10px] uppercase tracking-[0.18em] text-[#5A534B]"
                            style={MONO_FONT}
                          >
                            Notas de emplatado o medidas (opcional)
                          </label>
                          <textarea
                            id="b2b-notes"
                            rows={3}
                            value={b2bNotes}
                            onChange={(event) => setB2bNotes(event.target.value)}
                            placeholder="Diámetro aproximado, profundidad para fondos o fecha de apertura."
                            className="mt-2 w-full resize-none border-b border-[#C8C0B2] bg-transparent py-2 text-[14px] text-[#282522] placeholder:text-[#8E867B] focus:border-[#8C543A] focus:outline-none"
                          />
                        </div>
                      </div>

                      {b2bError && (
                        <p className="mt-4 text-[12px] text-[#8C543A]" role="alert">
                          {b2bError}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="mt-7 w-full cursor-pointer border border-[#282522] bg-[#282522] px-4 py-3.5 text-[11px] uppercase tracking-[0.18em] text-[#F1EFEA] transition-colors hover:border-[#8C543A] hover:bg-[#8C543A] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-2"
                        style={MONO_FONT}
                      >
                        Enviar solicitud ({b2bPieces} piezas)
                      </button>

                      <p className="mt-3 text-[11.5px] leading-[1.55] text-[#665F56]">
                        Entregas en Lima Metropolitana y embalaje en caja de madera
                        para envíos a provincias.
                      </p>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
        {/* 6. Stoneware Care & FAQ Accordion */}
        <section
          id="cuidado"
          className="scroll-mt-20 border-t border-[#D9D2C5] bg-[#F1EFEA] py-20 sm:py-28 lg:py-32"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="min-w-0 lg:col-span-4">
                <p
                  className="text-[11px] uppercase tracking-[0.22em] text-[#8C543A]"
                  style={MONO_FONT}
                >
                  05 / Guía de uso
                </p>
                <h2
                  className="mt-4 text-[34px] font-normal leading-[1.08] tracking-[-0.015em] text-[#282522] sm:text-[42px] lg:text-[46px]"
                  style={SERIF_FONT}
                >
                  Cuidado del gres &amp; preguntas frecuentes
                </h2>
                <p className="mt-4 max-w-[38ch] text-[14px] leading-[1.75] text-[#554E46]">
                  Piezas vitrificadas para envejecer bien en mesas domésticas y cocinas
                  exigentes. Revisa los parámetros básicos de lavado, calor y envíos.
                </p>

                <dl className="mt-8 divide-y divide-[#D9D2C5] border-y border-[#D9D2C5]">
                  {CARE_HIGHLIGHTS.map((item) => (
                    <div key={item.label} className="py-3.5">
                      <dt
                        className="text-[10px] uppercase tracking-[0.18em] text-[#665F56]"
                        style={MONO_FONT}
                      >
                        {item.label}
                      </dt>
                      <dd className="mt-1 text-[13.5px] text-[#282522]">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <p className="mt-6 text-[12.5px] leading-[1.65] text-[#5A534B]">
                  ¿Tienes una consulta técnica sobre reposiciones o empaque? Escribe a{' '}
                  <a
                    href="mailto:hola@altamarceramics.pe"
                    className="border-b border-[#282522] text-[#282522] transition-colors hover:border-[#8C543A] hover:text-[#8C543A]"
                  >
                    hola@altamarceramics.pe
                  </a>
                  .
                </p>
              </div>

              <div className="min-w-0 lg:col-span-8">
                <div className="divide-y divide-[#D9D2C5] border-y border-[#D9D2C5]">
                  {FAQ_ITEMS.map((item, idx) => {
                    const isOpen = openFaqId === item.id;
                    const panelId = `faq-panel-${item.id}`;
                    const buttonId = `faq-button-${item.id}`;
                    return (
                      <div key={item.id} className="py-1">
                        <button
                          id={buttonId}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => handleToggleFaq(item.id)}
                          className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left transition-colors hover:text-[#8C543A] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-[-1px] sm:py-6"
                        >
                          <div className="flex min-w-0 items-baseline gap-4 sm:gap-6">
                            <span
                              className="shrink-0 text-[11px] uppercase tracking-[0.16em] text-[#8C543A] tabular-nums"
                              style={MONO_FONT}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span
                              className="text-[22px] font-normal leading-[1.2] text-[#282522] sm:text-[26px]"
                              style={SERIF_FONT}
                            >
                              {item.question}
                            </span>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 stroke-[1.5] text-[#665F56] transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#8C543A]' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        {isOpen && (
                          <div
                            id={panelId}
                            role="region"
                            aria-labelledby={buttonId}
                            className="pb-6 pl-8 pr-6 sm:pl-[52px] sm:pr-12"
                          >
                            <p className="max-w-[64ch] text-[14.5px] leading-[1.78] text-[#554E46]">
                              {item.answer}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. Minimalist Barranco footer with pb-24 breathing room */}
      <footer className="border-t border-[#D9D2C5] bg-[#F1EFEA] pt-16 pb-24 sm:pt-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 gap-10 pb-14 md:grid-cols-12">
            <div className="md:col-span-5">
              <p
                className="text-[20px] font-medium uppercase tracking-[0.28em] text-[#282522]"
                style={SERIF_FONT}
              >
                ALTAMAR
              </p>
              <p
                className="mt-3 text-[11px] uppercase tracking-[0.18em] text-[#665F56]"
                style={MONO_FONT}
              >
                Est. 2017 · Barranco, Lima
              </p>
              <p className="mt-4 max-w-[38ch] text-[13.5px] leading-[1.7] text-[#554E46]">
                Estudio multidisciplinario de cerámica utilitaria y de autor. Piezas en
                gres de alta temperatura hechas en series cortas.
              </p>
            </div>

            <div className="md:col-span-4">
              <p
                className="text-[10px] uppercase tracking-[0.2em] text-[#665F56]"
                style={MONO_FONT}
              >
                Taller &amp; showroom
              </p>
              <p className="mt-3 text-[13.5px] leading-[1.75] text-[#282522]">
                Jr. Domeyer 214, Barranco
                <br />
                Lima 15063, Perú
              </p>
              <p className="mt-3 text-[13px] leading-[1.7] text-[#5A534B]">
                Mié – Sáb · 11:00 – 19:00
                <br />
                hola@altamarceramics.pe
              </p>
            </div>

            <div className="md:col-span-3">
              <p
                className="text-[10px] uppercase tracking-[0.2em] text-[#665F56]"
                style={MONO_FONT}
              >
                Índice
              </p>
              <ul className="mt-3 space-y-2.5 text-[12px] uppercase tracking-[0.16em] text-[#282522]">
                <li>
                  <a
                    href="#catalogo"
                    className="transition-colors hover:text-[#8C543A]"
                    style={MONO_FONT}
                  >
                    Catálogo
                  </a>
                </li>
                <li>
                  <a
                    href="#proceso"
                    className="transition-colors hover:text-[#8C543A]"
                    style={MONO_FONT}
                  >
                    Pastas &amp; cocción
                  </a>
                </li>
                <li>
                  <a
                    href="#vajilla-lima"
                    className="transition-colors hover:text-[#8C543A]"
                    style={MONO_FONT}
                  >
                    Restaurantes B2B
                  </a>
                </li>
                <li>
                  <a
                    href="#talleres"
                    onClick={() => jumpToTab('talleres')}
                    className="transition-colors hover:text-[#8C543A]"
                    style={MONO_FONT}
                  >
                    Talleres
                  </a>
                </li>
                <li>
                  <a
                    href="#cuidado"
                    className="transition-colors hover:text-[#8C543A]"
                    style={MONO_FONT}
                  >
                    Cuidado y FAQ
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#D9D2C5] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p
              className="text-[11px] uppercase tracking-[0.14em] text-[#665F56]"
              style={MONO_FONT}
            >
              Altamar Ceramics · Barranco
            </p>
            <p className="text-[12px] text-[#665F56]">
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </p>
          </div>
        </div>
      </footer>

      {/* 4. Working Slide-Over Cart Drawer */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Bolsa de reserva de Altamar Ceramics"
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Cerrar bolsa"
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 cursor-pointer bg-[#282522]/45"
          />

          {/* Panel */}
          <div className="relative z-10 flex h-full w-full max-w-[440px] flex-col border-l border-[#D9D2C5] bg-[#F1EFEA]">
            <div className="flex items-center justify-between border-b border-[#D9D2C5] px-5 py-5 sm:px-7">
              <div>
                <p
                  className="text-[11px] uppercase tracking-[0.2em] text-[#8C543A]"
                  style={MONO_FONT}
                >
                  Selección de taller
                </p>
                <h2
                  className="mt-1 text-[26px] font-normal leading-none text-[#282522]"
                  style={SERIF_FONT}
                >
                  Bolsa{' '}
                  <span className="text-[18px] text-[#665F56] tabular-nums">
                    ({cartSummary.totalCount})
                  </span>
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Cerrar panel de bolsa"
                className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#D9D2C5] text-[#282522] transition-colors hover:border-[#282522]"
              >
                <X className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
              </button>
            </div>

            <div className="thin-scroll flex-1 overflow-y-auto px-5 py-6 sm:px-7">
              {orderConfirmation ? (
                <div className="py-4">
                  <div className="flex items-center gap-2 text-[#8C543A]">
                    <Check className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                    <span
                      className="text-[11px] uppercase tracking-[0.2em]"
                      style={MONO_FONT}
                    >
                      Reserva confirmada
                    </span>
                  </div>
                  <h3
                    className="mt-4 text-[32px] font-normal leading-tight text-[#282522]"
                    style={SERIF_FONT}
                  >
                    Gracias, {orderConfirmation.customerName}
                  </h3>
                  <p className="mt-3 text-[13.5px] leading-[1.7] text-[#554E46]">
                    Apartamos tus piezas en el taller de Jr. Domeyer 214. Enviaremos los
                    detalles de pago y entrega a{' '}
                    <strong>{orderConfirmation.contact}</strong>.
                  </p>

                  <div className="mt-6 border-y border-[#D9D2C5] py-5">
                    <div
                      className="flex justify-between text-[11px] uppercase tracking-[0.16em] text-[#665F56]"
                      style={MONO_FONT}
                    >
                      <span>Folio</span>
                      <span className="text-[#282522] tabular-nums">
                        {orderConfirmation.folio}
                      </span>
                    </div>

                    <ul className="mt-4 space-y-2.5 text-[13px]">
                      {orderConfirmation.lines.map((line, idx) => (
                        <li key={idx} className="flex justify-between gap-3">
                          <span className="text-[#282522]">
                            {line.quantity}× {line.name}{' '}
                            <span className="text-[#665F56]">({line.glazeName})</span>
                          </span>
                          <span className="shrink-0 tabular-nums text-[#282522]">
                            {formatPEN(line.lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div
                      className="mt-5 flex justify-between border-t border-[#D9D2C5] pt-4 text-[13px] text-[#282522] tabular-nums"
                      style={MONO_FONT}
                    >
                      <span>
                        Total (
                        {orderConfirmation.deliveryMode === 'recojo'
                          ? 'Recojo Barranco'
                          : 'Envío Lima'}
                        )
                      </span>
                      <span>{formatPEN(orderConfirmation.total)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setOrderConfirmation(null);
                      setIsCartOpen(false);
                    }}
                    className="mt-7 w-full cursor-pointer border border-[#282522] bg-[#282522] px-4 py-3.5 text-[11px] uppercase tracking-[0.18em] text-[#F1EFEA] transition-colors hover:border-[#8C543A] hover:bg-[#8C543A]"
                    style={MONO_FONT}
                  >
                    Seguir explorando
                  </button>
                </div>
              ) : cartSummary.items.length === 0 ? (
                <div className="flex h-full flex-col items-start justify-center py-12">
                  <p
                    className="text-[26px] font-normal leading-snug text-[#282522]"
                    style={SERIF_FONT}
                  >
                    Tu bolsa está vacía
                  </p>
                  <p className="mt-3 max-w-[30ch] text-[13.5px] leading-[1.7] text-[#554E46]">
                    Explora la colección de gres, prueba los esmaltes minerales y añade
                    las piezas que deseas reservar.
                  </p>
                  <a
                    href="#catalogo"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-6 inline-flex items-center gap-2 border-b border-[#282522] pb-1 text-[11px] uppercase tracking-[0.18em] text-[#282522] transition-colors hover:border-[#8C543A] hover:text-[#8C543A]"
                    style={MONO_FONT}
                  >
                    <span>Ir al catálogo</span>
                    <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" aria-hidden="true" />
                  </a>
                </div>
              ) : (
                <div className="divide-y divide-[#D9D2C5]">
                  {cartSummary.items.map((item) => (
                    <div key={item.key} className="flex gap-4 py-5 first:pt-0">
                      <div className="h-20 w-24 shrink-0 border border-[#D9D2C5] bg-[#EAE6DE] p-1.5">
                        <CeramicSilhouette
                          pieceId={item.pieceId}
                          glaze={item.glaze}
                          title={item.piece.name}
                          compact
                        />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3
                              className="truncate text-[21px] font-normal leading-tight text-[#282522]"
                              style={SERIF_FONT}
                            >
                              {item.piece.name}
                            </h3>
                            <div className="mt-1 flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#665F56]">
                              <span
                                className="inline-block h-2.5 w-2.5 border"
                                style={{
                                  backgroundColor: item.glaze.swatch,
                                  borderColor: item.glaze.swatchBorder,
                                }}
                                aria-hidden="true"
                              />
                              <span style={MONO_FONT}>{item.glaze.name}</span>
                            </div>
                          </div>

                          <span
                            className="shrink-0 text-[13px] text-[#282522] tabular-nums"
                            style={MONO_FONT}
                          >
                            {formatPEN(item.lineTotal)}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3">
                          <div className="flex items-center border border-[#D9D2C5]">
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(item.key, -1)}
                              aria-label={`Disminuir cantidad de ${item.piece.name}`}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#282522] transition-colors hover:bg-[#EAE6DE]"
                            >
                              <Minus className="h-3 w-3 stroke-[1.5]" />
                            </button>
                            <span
                              className="w-8 text-center text-[11px] tabular-nums"
                              style={MONO_FONT}
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(item.key, 1)}
                              aria-label={`Aumentar cantidad de ${item.piece.name}`}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#282522] transition-colors hover:bg-[#EAE6DE]"
                            >
                              <Plus className="h-3 w-3 stroke-[1.5]" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.key)}
                            aria-label={`Quitar ${item.piece.name} en esmalte ${item.glaze.name}`}
                            className="inline-flex cursor-pointer items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-[#665F56] transition-colors hover:text-[#8C543A]"
                            style={MONO_FONT}
                          >
                            <Trash2 className="h-3 w-3 stroke-[1.5]" aria-hidden="true" />
                            <span>Quitar</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!orderConfirmation && cartSummary.items.length > 0 && (
              <form
                onSubmit={handleOrderSubmit}
                noValidate
                className="border-t border-[#D9D2C5] bg-[#EAE6DE] px-5 py-5 sm:px-7"
              >
                {/* Delivery toggle */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('recojo')}
                    aria-pressed={deliveryMode === 'recojo'}
                    className={`cursor-pointer border px-2 py-2 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                      deliveryMode === 'recojo'
                        ? 'border-[#282522] bg-[#282522] text-[#F1EFEA]'
                        : 'border-[#D9D2C5] bg-[#F1EFEA] text-[#5A534B]'
                    }`}
                    style={MONO_FONT}
                  >
                    Recojo Barranco
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('envio')}
                    aria-pressed={deliveryMode === 'envio'}
                    className={`cursor-pointer border px-2 py-2 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                      deliveryMode === 'envio'
                        ? 'border-[#282522] bg-[#282522] text-[#F1EFEA]'
                        : 'border-[#D9D2C5] bg-[#F1EFEA] text-[#5A534B]'
                    }`}
                    style={MONO_FONT}
                  >
                    Envío Lima
                  </button>
                </div>

                {/* Totals */}
                <div className="mt-4 space-y-1.5 text-[12px]">
                  <div className="flex justify-between text-[#5A534B]">
                    <span>Subtotal</span>
                    <span className="tabular-nums" style={MONO_FONT}>
                      {formatPEN(cartSummary.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5A534B]">
                    <span>
                      {deliveryMode === 'recojo'
                        ? 'Recojo en Jr. Domeyer 214'
                        : 'Courier Lima Metropolitana'}
                    </span>
                    <span className="tabular-nums" style={MONO_FONT}>
                      {cartSummary.shipping === 0
                        ? 'Gratis'
                        : formatPEN(cartSummary.shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#D9D2C5] pt-2.5 text-[14px] text-[#282522]">
                    <span className="uppercase tracking-[0.14em]" style={MONO_FONT}>
                      Total
                    </span>
                    <span className="font-medium tabular-nums" style={MONO_FONT}>
                      {formatPEN(cartSummary.total)}
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-[11px] leading-[1.5] text-[#665F56]">
                  Envío gratis en Lima desde {formatPEN(FREE_SHIPPING_THRESHOLD)}.
                  Embalaje en cartón corrugado reciclado.
                </p>

                {/* One-step reservation fields */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    aria-label="Tu nombre"
                    value={checkoutName}
                    onChange={(event) => setCheckoutName(event.target.value)}
                    placeholder="Nombre"
                    className="w-full border-b border-[#B8B0A2] bg-transparent py-1.5 text-[13px] text-[#282522] placeholder:text-[#7D756A] focus:border-[#8C543A] focus:outline-none"
                  />
                  <input
                    type="text"
                    aria-label="Correo o WhatsApp"
                    value={checkoutContact}
                    onChange={(event) => setCheckoutContact(event.target.value)}
                    placeholder="Correo o WhatsApp"
                    className="w-full border-b border-[#B8B0A2] bg-transparent py-1.5 text-[13px] text-[#282522] placeholder:text-[#7D756A] focus:border-[#8C543A] focus:outline-none"
                  />
                </div>

                {checkoutError && (
                  <p className="mt-2.5 text-[11.5px] text-[#8C543A]" role="alert">
                    {checkoutError}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-4 w-full cursor-pointer border border-[#282522] bg-[#282522] px-4 py-3.5 text-[11px] uppercase tracking-[0.18em] text-[#F1EFEA] transition-colors hover:border-[#8C543A] hover:bg-[#8C543A] focus-visible:outline-1 focus-visible:outline-[#8C543A] focus-visible:outline-offset-2"
                  style={MONO_FONT}
                >
                  Reservar pedido
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AltamarCeramicsSite;
