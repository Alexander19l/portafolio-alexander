'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  MotionConfig,
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calculator,
  Check,
  Compass,
  Copy,
  Dumbbell,
  Flame,
  Gamepad2,
  MapPin,
  Sparkles,
  Sun,
  Waves,
  WashingMachine,
  Wine,
  Calendar,
  Clock,
  Layers,
  X,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Constants & Types — Grounded in Connect Barranco · Edifica
// ---------------------------------------------------------------------------

const HERO_IMAGE = '/images/projects/connect-barranco-edifica.webp';
const FX_RATE_PEN_PER_USD = 3.72; // Tipo de cambio referencial
const VISIT_CONFIRMATION_CODE = 'EDB-1350-04';
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const FONT_DISPLAY: React.CSSProperties = {
  fontFamily: 'var(--font-syne), sans-serif',
};
const FONT_SUB: React.CSSProperties = {
  fontFamily: 'var(--font-space), sans-serif',
};
const FONT_BODY: React.CSSProperties = {
  fontFamily: 'var(--font-dm-sans), sans-serif',
};
const FONT_MONO: React.CSSProperties = {
  fontFamily: 'var(--font-mono), monospace',
};

type SectionId =
  | 'portada'
  | 'torre'
  | 'tipologias'
  | 'areas'
  | 'hipotecario'
  | 'visita';

type OrientationId = 'oceano' | 'grau' | 'parque';
type TypologyKey = '1d' | '2d' | '3d';
type Currency = 'PEN' | 'USD';
type BankId = 'bcp' | 'bbva' | 'interbank' | 'scotiabank';
type VisitModality = 'presencial' | 'videollamada';

interface MenuSection {
  id: SectionId;
  index: string;
  label: string;
  scope: string;
  previewTitle: string;
  previewMeta: string;
  previewDetail: string;
  swatch: string;
  accentHex: string;
  objectPosition: string;
  tintOverlay: string;
}

interface FloorSpec {
  id: string;
  level: number;
  label: string;
  shortLabel: string;
  elevationM: number;
  ceilingM: string;
  zoneTag: string;
  unitsLabel: string;
  typologyKeys: readonly TypologyKey[];
  highlight: string;
  sunsetScore: string;
}

interface OrientationSpec {
  id: OrientationId;
  label: string;
  shortLabel: string;
  azimuthRad: number;
  compass: string;
  lightNote: string;
  viewNote: string;
}

interface BlueprintRoom {
  id: string;
  name: string;
  areaM2: number;
  sharePct: number;
  gridArea: string;
  kind: 'social' | 'private' | 'service' | 'outdoor';
  note: string;
}

interface UnitVariant {
  id: string;
  name: string;
  areaM2: number;
  terraceM2: number;
  bathrooms: number;
  orientation: string;
  floorRange: string;
  pricePen: number;
  gridCols: string;
  gridRows: string;
  rooms: readonly BlueprintRoom[];
}

interface TypologyGroup {
  key: TypologyKey;
  tabLabel: string;
  rangeLabel: string;
  headline: string;
  summary: string;
  variants: readonly UnitVariant[];
}

interface AmenityItem {
  id: string;
  index: string;
  name: string;
  level: string;
  schedule: string;
  category: string;
  tagline: string;
  description: string;
  highlights: readonly string[];
  featured?: boolean;
  iconName:
    | 'building'
    | 'wine'
    | 'gamepad'
    | 'dumbbell'
    | 'waves'
    | 'flame'
    | 'washing';
}

interface BankSpec {
  id: BankId;
  name: string;
  shortName: string;
  teaPct: number;
  maxTermYears: number;
  note: string;
}

interface AttachedSimulation {
  unitName: string;
  areaM2: number;
  bankName: string;
  currency: Currency;
  monthlyPayment: number;
  downPaymentPct: number;
  termYears: number;
}

const MENU_SECTIONS: readonly MenuSection[] = [
  {
    id: 'portada',
    index: '01',
    label: 'PORTADA',
    scope: 'arquitectura • barranco • vista',
    previewTitle: 'Connect Barranco · Edifica',
    previewMeta: 'Av. Almirante Grau 1350 · Desde 36 m²',
    previewDetail:
      'Concreto expuesto, terrazas en voladizo y una silueta contemporánea frente al horizonte del Pacífico.',
    swatch: '#1D39F6',
    accentHex: '#6F86FF',
    objectPosition: '50% 42%',
    tintOverlay: 'linear-gradient(145deg, rgba(29,57,246,0.34), rgba(11,13,20,0.58))',
  },
  {
    id: 'torre',
    index: '02',
    label: 'TORRE 3D',
    scope: 'pisos • orientación • altura',
    previewTitle: 'Explorador de niveles',
    previewMeta: 'Piso 03 al Rooftop 18 · 3 vistas',
    previewDetail:
      'Gira el modelo volumétrico interactivo y evalúa orientación solar, brisa marina y perfil de pisos.',
    swatch: '#0F2299',
    accentHex: '#93A7FF',
    objectPosition: '18% 35%',
    tintOverlay: 'linear-gradient(160deg, rgba(11,13,20,0.52), rgba(29,57,246,0.42))',
  },
  {
    id: 'tipologias',
    index: '03',
    label: 'TIPOLOGÍAS',
    scope: '1–3 dorms • planos • precios',
    previewTitle: 'Espacios desde 36 m² hasta 96 m²',
    previewMeta: 'Distribución funcional y terraza',
    previewDetail:
      'Revisa la proporción de cada ambiente en planta y traslada el valor referencial directo al simulador.',
    swatch: '#2744FF',
    accentHex: '#B6C3FF',
    objectPosition: '24% 62%',
    tintOverlay: 'linear-gradient(145deg, rgba(29,57,246,0.22), rgba(11,13,20,0.62))',
  },
  {
    id: 'areas',
    index: '04',
    label: 'ÁREAS COMUNES',
    scope: 'rooftop • piscina • social',
    previewTitle: '7 ambientes para vivir todo el día',
    previewMeta: 'Lobby a Piscina rooftop',
    previewDetail:
      'Sala Bar, Game Zone, Gimnasio, Piscina rooftop, Grill & Lounge, Lobby y Laundry Room integrados.',
    swatch: '#1A34DC',
    accentHex: '#7B93FF',
    objectPosition: '76% 68%',
    tintOverlay: 'linear-gradient(155deg, rgba(18,32,82,0.28), rgba(11,13,20,0.52))',
  },
  {
    id: 'hipotecario',
    index: '05',
    label: 'HIPOTECARIO',
    scope: 'bcp • bbva • interbank • scotiabank',
    previewTitle: 'Simulador financiero en vivo',
    previewMeta: 'PEN S/ ↔ USD $ · TEA referencial',
    previewDetail:
      'Calcula tu cuota mensual con fórmula real TEA → TEM, inicial entre 10% y 30% y plazos de 10 a 25 años.',
    swatch: '#1327B2',
    accentHex: '#A7B6FF',
    objectPosition: '88% 45%',
    tintOverlay: 'linear-gradient(140deg, rgba(11,13,20,0.65), rgba(29,57,246,0.34))',
  },
  {
    id: 'visita',
    index: '06',
    label: 'VISITA',
    scope: 'sala de ventas • agenda • contacto',
    previewTitle: 'Agenda tu recorrido privado',
    previewMeta: 'Av. Almirante Grau 1350, Barranco',
    previewDetail:
      'Coordina visita presencial o videollamada guiada con código de confirmación y resumen para compartir.',
    swatch: '#1D39F6',
    accentHex: '#C5CFFF',
    objectPosition: '58% 58%',
    tintOverlay: 'linear-gradient(150deg, rgba(29,57,246,0.26), rgba(11,13,20,0.62))',
  },
];

const FLOOR_SPECS: readonly FloorSpec[] = [
  {
    id: 'p03',
    level: 3,
    label: 'Piso 03',
    shortLabel: 'P03',
    elevationM: 9.2,
    ceilingM: '2.55 m',
    zoneTag: 'Zócalo urbano',
    unitsLabel: '1 y 2 dormitorios · Unidades compactas',
    typologyKeys: ['1d', '2d'],
    highlight:
      'Conexión inmediata con la copa de los árboles de Av. Grau y fácil acceso peatonal desde el lobby.',
    sunsetScore: 'Luz indirecta · Fresco',
  },
  {
    id: 'p07',
    level: 7,
    label: 'Piso 07',
    shortLabel: 'P07',
    elevationM: 20.8,
    ceilingM: '2.60 m',
    zoneTag: 'Nivel intermedio',
    unitsLabel: '1, 2 y 3 dormitorios · Balcón corrido',
    typologyKeys: ['1d', '2d', '3d'],
    highlight:
      'Altura equilibrada sobre el perfil vecinal con ventilación cruzada y vista despejada al distrito.',
    sunsetScore: 'Sol de tarde · Balanceado',
  },
  {
    id: 'p12',
    level: 12,
    label: 'Piso 12',
    shortLabel: 'P12',
    elevationM: 35.4,
    ceilingM: '2.60 m',
    zoneTag: 'Cota alta',
    unitsLabel: '2 y 3 dormitorios · Esquinas panorámicas',
    typologyKeys: ['2d', '3d'],
    highlight:
      'Apertura franca hacia el horizonte marino de la Costa Verde y menor ruido de la avenida.',
    sunsetScore: 'Atardecer despejado',
  },
  {
    id: 'p16',
    level: 16,
    label: 'Piso 16',
    shortLabel: 'P16',
    elevationM: 47.0,
    ceilingM: '2.65 m',
    zoneTag: 'Terrazas altas',
    unitsLabel: '2 y 3 dormitorios · Voladizo superior',
    typologyKeys: ['2d', '3d'],
    highlight:
      'Pisos de mayor amplitud visual con mamparas piso-techo y sombra profunda en terrazas.',
    sunsetScore: 'Panorámica oeste plena',
  },
  {
    id: 'p18',
    level: 18,
    label: 'Rooftop 18',
    shortLabel: 'R18',
    elevationM: 53.5,
    ceilingM: 'Exterior abierto',
    zoneTag: 'Nivel social común',
    unitsLabel: 'Piscina rooftop · Grill & Lounge · Sala Bar',
    typologyKeys: ['1d', '2d', '3d'],
    highlight:
      'Corona arquitectónica con borde infinito hacia el océano, zona de parrillas y estar al atardecer.',
    sunsetScore: '360° Barranco – Pacífico',
  },
];

const ORIENTATIONS: readonly OrientationSpec[] = [
  {
    id: 'oceano',
    label: 'Vista Océano',
    shortLabel: 'Océano',
    azimuthRad: -0.68,
    compass: 'Oeste · Pacífico',
    lightNote: 'Luz cálida de tarde y puesta de sol directa.',
    viewNote: 'Horizonte marino y perfil de la Costa Verde.',
  },
  {
    id: 'grau',
    label: 'Vista Grau',
    shortLabel: 'Grau',
    azimuthRad: 0.42,
    compass: 'Este · Av. Grau',
    lightNote: 'Iluminación matinal suave y clara.',
    viewNote: 'Eje arborizado y casonas de Barranco tradicional.',
  },
  {
    id: 'parque',
    label: 'Vista Parque',
    shortLabel: 'Parque',
    azimuthRad: 1.48,
    compass: 'Sur · Entorno verde',
    lightNote: 'Claridad difusa todo el día sin encandilamiento.',
    viewNote: 'Menor tránsito visual y mayor resguardo acústico.',
  },
];

const TYPOLOGIES: readonly TypologyGroup[] = [
  {
    key: '1d',
    tabLabel: '1 Dorm · 36–44 m²',
    rangeLabel: '36 – 44 m²',
    headline: 'Eficiencia arquitectónica para vivir o invertir en Barranco',
    summary:
      'Plantas integradas con cocina abierta, balcón hacia la luz natural y circulación compacta sin metros perdidos.',
    variants: [
      {
        id: '1d-36',
        name: 'Tipo A · 1 Dorm Compact',
        areaM2: 36,
        terraceM2: 4,
        bathrooms: 1,
        orientation: 'Vista Grau',
        floorRange: 'Pisos 03 – 12',
        pricePen: 349000,
        gridCols: '1.15fr 1fr 0.85fr',
        gridRows: '1.25fr 0.72fr',
        rooms: [
          {
            id: 'sala',
            name: 'Sala / Kitchenette',
            areaM2: 16,
            sharePct: 44,
            gridArea: '1 / 1 / 2 / 3',
            kind: 'social',
            note: 'Barra integrada y punto de comedor para dos personas con salida al balcón.',
          },
          {
            id: 'dorm',
            name: 'Dormitorio principal',
            areaM2: 12,
            sharePct: 33,
            gridArea: '1 / 3 / 2 / 4',
            kind: 'private',
            note: 'Espacio para cama queen y clóset empotrado de piso a techo.',
          },
          {
            id: 'balcon',
            name: 'Balcón',
            areaM2: 4,
            sharePct: 11,
            gridArea: '2 / 1 / 3 / 2',
            kind: 'outdoor',
            note: 'Borde ventilado con baranda de vidrio templado.',
          },
          {
            id: 'bano',
            name: 'Baño completo',
            areaM2: 4,
            sharePct: 12,
            gridArea: '2 / 2 / 3 / 4',
            kind: 'service',
            note: 'Ducha con mampara y nicho para lava-seca compacta.',
          },
        ],
      },
      {
        id: '1d-44',
        name: 'Tipo B · 1 Dorm Terrace',
        areaM2: 44,
        terraceM2: 7,
        bathrooms: 1.5,
        orientation: 'Vista Océano',
        floorRange: 'Pisos 05 – 16',
        pricePen: 418000,
        gridCols: '1.2fr 1fr 0.95fr',
        gridRows: '1.2fr 0.78fr',
        rooms: [
          {
            id: 'sala',
            name: 'Estar + Cocina abierta',
            areaM2: 19,
            sharePct: 43,
            gridArea: '1 / 1 / 2 / 3',
            kind: 'social',
            note: 'Frente más ancho que recibe luz lateral y permite escritorio en casa.',
          },
          {
            id: 'dorm',
            name: 'Suite + Walk-in',
            areaM2: 14,
            sharePct: 32,
            gridArea: '1 / 3 / 2 / 4',
            kind: 'private',
            note: 'Dormitorio independiente con clóset de acceso directo al baño.',
          },
          {
            id: 'terraza',
            name: 'Terraza exterior',
            areaM2: 7,
            sharePct: 16,
            gridArea: '2 / 1 / 3 / 3',
            kind: 'outdoor',
            note: 'Profundidad apta para mesa bistró y jardineras.',
          },
          {
            id: 'bano',
            name: 'Baño + Lavandería',
            areaM2: 4,
            sharePct: 9,
            gridArea: '2 / 3 / 3 / 4',
            kind: 'service',
            note: 'Medio baño de visitas opcional según nivel y clóset técnico.',
          },
        ],
      },
    ],
  },
  {
    key: '2d',
    tabLabel: '2 Dorms · 58–68 m²',
    rangeLabel: '58 – 68 m²',
    headline: 'Equilibrio entre trabajo remoto, vida social y descanso',
    summary:
      'Dos dormitorios bien separados por el eje social, doble baño y balcón corrido para aprovechar la brisa barrancana.',
    variants: [
      {
        id: '2d-58',
        name: 'Tipo C · 2 Dorms Corner',
        areaM2: 58,
        terraceM2: 6,
        bathrooms: 2,
        orientation: 'Vista Parque',
        floorRange: 'Pisos 03 – 14',
        pricePen: 538000,
        gridCols: '1fr 1.25fr 1fr',
        gridRows: '1.15fr 0.72fr',
        rooms: [
          {
            id: 'dorm2',
            name: 'Dorm. secundario / Estudio',
            areaM2: 10,
            sharePct: 17,
            gridArea: '1 / 1 / 2 / 2',
            kind: 'private',
            note: 'Ideal como habitación de huéspedes o estudio cerrado con luz natural.',
          },
          {
            id: 'social',
            name: 'Sala / Comedor / Cocina',
            areaM2: 24,
            sharePct: 41,
            gridArea: '1 / 2 / 2 / 3',
            kind: 'social',
            note: 'Eje central pasante que articula ambas alas privadas.',
          },
          {
            id: 'dorm1',
            name: 'Dormitorio principal',
            areaM2: 13,
            sharePct: 22,
            gridArea: '1 / 3 / 2 / 4',
            kind: 'private',
            note: 'Orientación privilegiada con baño incorporado.',
          },
          {
            id: 'bano2',
            name: '2 Baños + Servicio',
            areaM2: 5,
            sharePct: 9,
            gridArea: '2 / 1 / 3 / 2',
            kind: 'service',
            note: 'Zonas húmedas agrupadas para ventilación mecánica e insonorización.',
          },
          {
            id: 'balcon',
            name: 'Balcón corrido',
            areaM2: 6,
            sharePct: 11,
            gridArea: '2 / 2 / 3 / 4',
            kind: 'outdoor',
            note: 'Conecta visualmente la sala con el dormitorio principal.',
          },
        ],
      },
      {
        id: '2d-68',
        name: 'Tipo D · 2 Dorms Horizonte',
        areaM2: 68,
        terraceM2: 9,
        bathrooms: 2,
        orientation: 'Vista Océano',
        floorRange: 'Pisos 07 – 16',
        pricePen: 629000,
        gridCols: '1.05fr 1.3fr 1.05fr',
        gridRows: '1.18fr 0.78fr',
        rooms: [
          {
            id: 'dorm2',
            name: 'Dormitorio 2',
            areaM2: 12,
            sharePct: 18,
            gridArea: '1 / 1 / 2 / 2',
            kind: 'private',
            note: 'Admite cama de plaza y media con escritorio y clóset amplio.',
          },
          {
            id: 'social',
            name: 'Gran Sala + Isla',
            areaM2: 26,
            sharePct: 38,
            gridArea: '1 / 2 / 2 / 3',
            kind: 'social',
            note: 'Cocina con isla social y doble hoja corrediza hacia la terraza.',
          },
          {
            id: 'dorm1',
            name: 'Suite principal',
            areaM2: 15,
            sharePct: 22,
            gridArea: '1 / 3 / 2 / 4',
            kind: 'private',
            note: 'Walk-in clóset doble y vista lateral despejada al mar.',
          },
          {
            id: 'servicio',
            name: 'Baños + Lavandería',
            areaM2: 6,
            sharePct: 9,
            gridArea: '2 / 1 / 3 / 2',
            kind: 'service',
            note: 'Área de lavado ventilada e independiente del estar.',
          },
          {
            id: 'terraza',
            name: 'Terraza panorámica',
            areaM2: 9,
            sharePct: 13,
            gridArea: '2 / 2 / 3 / 4',
            kind: 'outdoor',
            note: 'Espacio suficiente para comedor exterior de cuatro puestos.',
          },
        ],
      },
    ],
  },
  {
    key: '3d',
    tabLabel: '3 Dorms · 82–96 m²',
    rangeLabel: '82 – 96 m²',
    headline: 'Escala familiar en cota alta con terraza frente al cielo limeño',
    summary:
      'Departamentos de esquina con doble frente de luz, sala independiente, lavandería cerrada y máxima privacidad.',
    variants: [
      {
        id: '3d-82',
        name: 'Tipo E · 3 Dorms Pacífico',
        areaM2: 82,
        terraceM2: 10,
        bathrooms: 2.5,
        orientation: 'Vista Océano',
        floorRange: 'Pisos 07 – 16',
        pricePen: 749000,
        gridCols: '1fr 1.35fr 1fr',
        gridRows: '1.05fr 0.85fr 0.65fr',
        rooms: [
          {
            id: 'dorm2',
            name: 'Dormitorio 2',
            areaM2: 12,
            sharePct: 15,
            gridArea: '1 / 1 / 2 / 2',
            kind: 'private',
            note: 'Orientación tranquila con iluminación uniforme.',
          },
          {
            id: 'social',
            name: 'Sala / Comedor amplio',
            areaM2: 26,
            sharePct: 32,
            gridArea: '1 / 2 / 3 / 3',
            kind: 'social',
            note: 'Volumen continuo pensado para reuniones de hasta 8 personas.',
          },
          {
            id: 'dorm1',
            name: 'Master Suite',
            areaM2: 16,
            sharePct: 20,
            gridArea: '1 / 3 / 2 / 4',
            kind: 'private',
            note: 'Cabecera orientada al horizonte con baño privado.',
          },
          {
            id: 'dorm3',
            name: 'Dormitorio 3',
            areaM2: 11,
            sharePct: 13,
            gridArea: '2 / 1 / 3 / 2',
            kind: 'private',
            note: 'Flexible entre dormitorio juvenil o despacho profesional.',
          },
          {
            id: 'cocina',
            name: 'Cocina + Lavandería',
            areaM2: 7,
            sharePct: 8,
            gridArea: '2 / 3 / 3 / 4',
            kind: 'service',
            note: 'Circulación cerrada opcional y despensa vertical.',
          },
          {
            id: 'terraza',
            name: 'Terraza longitudinal',
            areaM2: 10,
            sharePct: 12,
            gridArea: '3 / 1 / 4 / 4',
            kind: 'outdoor',
            note: 'Alero superior profundo que protege del sol directo.',
          },
        ],
      },
      {
        id: '3d-96',
        name: 'Tipo F · 3 Dorms Gran Suite',
        areaM2: 96,
        terraceM2: 14,
        bathrooms: 3,
        orientation: 'Vista Océano + Parque',
        floorRange: 'Pisos 12 – 16',
        pricePen: 889000,
        gridCols: '1.08fr 1.4fr 1.08fr',
        gridRows: '1.1fr 0.86fr 0.72fr',
        rooms: [
          {
            id: 'dorm2',
            name: 'Dormitorio 2',
            areaM2: 13,
            sharePct: 14,
            gridArea: '1 / 1 / 2 / 2',
            kind: 'private',
            note: 'Ventanal amplio y baño compartido independiente.',
          },
          {
            id: 'social',
            name: 'Living / Comedor / Bar',
            areaM2: 31,
            sharePct: 32,
            gridArea: '1 / 2 / 3 / 3',
            kind: 'social',
            note: 'Doble orientación en esquina con apertura panorámica total.',
          },
          {
            id: 'dorm1',
            name: 'Master Suite + Walk-in',
            areaM2: 18,
            sharePct: 19,
            gridArea: '1 / 3 / 2 / 4',
            kind: 'private',
            note: 'Rincón de lectura, vestidor doble y vista despejada.',
          },
          {
            id: 'dorm3',
            name: 'Dormitorio 3 / Suite Jr.',
            areaM2: 12,
            sharePct: 12,
            gridArea: '2 / 1 / 3 / 2',
            kind: 'private',
            note: 'Acceso independiente desde el hall de distribución.',
          },
          {
            id: 'cocina',
            name: 'Cocina cerrada + Lavandería',
            areaM2: 8,
            sharePct: 8,
            gridArea: '2 / 3 / 3 / 4',
            kind: 'service',
            note: 'Equipamiento lineal con espacio para lavadora y secadora separadas.',
          },
          {
            id: 'terraza',
            name: 'Terraza de esquina',
            areaM2: 14,
            sharePct: 15,
            gridArea: '3 / 1 / 4 / 4',
            kind: 'outdoor',
            note: 'Estar exterior principal protegido por voladizo arquitectónico.',
          },
        ],
      },
    ],
  },
];

const AMENITIES: readonly AmenityItem[] = [
  {
    id: 'piscina',
    index: '01',
    name: 'Piscina rooftop',
    level: 'Azotea · Nivel 18',
    schedule: '07:00 – 22:00',
    category: 'Océano & Relax',
    tagline: 'Borde infinito sobre el horizonte de Barranco.',
    description:
      'Espejo de agua temperado rodeado de deck de piedra clara, reposeras bajas y vista despejada hacia la curvatura de la Costa Verde.',
    highlights: [
      'Vista abierta al Pacífico',
      'Deck solárium y duchas exteriores',
      'Iluminación cálida nocturna',
    ],
    featured: true,
    iconName: 'waves',
  },
  {
    id: 'lobby',
    index: '02',
    name: 'Lobby',
    level: 'Nivel 01 · Av. Grau',
    schedule: '24 horas',
    category: 'Acceso & Seguridad',
    tagline: 'Recepción de doble altura en concreto y madera cálida.',
    description:
      'Ingreso controlado desde Av. Almirante Grau con conserjería permanente, recepción de paquetería y sala de espera de escala serena.',
    highlights: [
      'Conserjería y control de accesos',
      'Zona de espera para visitas',
      'Casillero para pedidos y entregas',
    ],
    iconName: 'building',
  },
  {
    id: 'sala-bar',
    index: '03',
    name: 'Sala Bar',
    level: 'Nivel 18 · Interior',
    schedule: '12:00 – 23:00',
    category: 'Social',
    tagline: 'Barra nocturna privada para reuniones sin salir de casa.',
    description:
      'Ambiente interior con barra equipada, mobiliario lounge de líneas limpias y conexión acústica directa con la terraza.',
    highlights: [
      'Barra de coctelería y frigobar',
      'Mesas altas y zona lounge',
      'Reserva para eventos privados',
    ],
    iconName: 'wine',
  },
  {
    id: 'grill',
    index: '04',
    name: 'Grill & Lounge',
    level: 'Azotea · Nivel 18',
    schedule: '11:00 – 23:00',
    category: 'Gastronomía',
    tagline: 'Estaciones de parrilla y estar exterior frente al atardecer.',
    description:
      'Terrazas equipadas con parrillas empotradas, mesadas de servicio y pérgolas pensadas para almuerzos de fin de semana.',
    highlights: [
      'Parrillas de acero inoxidable',
      'Mesas comunitarias protegidas del viento',
      'Conexión inmediata con la Sala Bar',
    ],
    iconName: 'flame',
  },
  {
    id: 'gimnasio',
    index: '05',
    name: 'Gimnasio',
    level: 'Nivel 02 · Frente Grau',
    schedule: '06:00 – 22:00',
    category: 'Bienestar',
    tagline: 'Entrenamiento funcional, cardio y fuerza con luz natural.',
    description:
      'Equipado con máquinas cardiovasculares, racks de peso libre y colchonetas sobre piso técnico de absorción acústica.',
    highlights: [
      'Máquinas de cardio y poleas',
      'Zona de peso libre y movilidad',
      'Ventilación y luz natural',
    ],
    iconName: 'dumbbell',
  },
  {
    id: 'game-zone',
    index: '06',
    name: 'Game Zone',
    level: 'Nivel 02 · Social',
    schedule: '10:00 – 22:30',
    category: 'Entretenimiento',
    tagline: 'Espacio recreativo para compartir entre amigos y vecinos.',
    description:
      'Ambiente acondicionado para partidas nocturnas, mesa recreativa y pantallas integradas con tratamiento acústico.',
    highlights: [
      'Zona para consolas y pantalla',
      'Mesa de juego y sillones amplios',
      'Wi-Fi dedicado de alta estabilidad',
    ],
    iconName: 'gamepad',
  },
  {
    id: 'laundry',
    index: '07',
    name: 'Laundry Room',
    level: 'Nivel 02 · Servicio',
    schedule: '07:00 – 22:00',
    category: 'Practicidad',
    tagline: 'Lavandería compartida de ciclo rápido para optimizar tu área útil.',
    description:
      'Estación equipada con lavadoras y secadoras de alta eficiencia que libera espacio valioso dentro de los departamentos compactos.',
    highlights: [
      'Lavadoras y secadoras industriales',
      'Mesa amplia de doblado',
      'Ideal para unidades de 1 dormitorio',
    ],
    iconName: 'washing',
  },
];

const BANKS: readonly BankSpec[] = [
  {
    id: 'bcp',
    name: 'BCP',
    shortName: 'BCP',
    teaPct: 8.65,
    maxTermYears: 25,
    note: 'Banco financiador referencial · Sujeto a calificación',
  },
  {
    id: 'bbva',
    name: 'BBVA',
    shortName: 'BBVA',
    teaPct: 8.4,
    maxTermYears: 25,
    note: 'Tasa referencial en soles · Varía según perfil',
  },
  {
    id: 'interbank',
    name: 'Interbank',
    shortName: 'Interbank',
    teaPct: 8.55,
    maxTermYears: 25,
    note: 'TEA referencial para vivienda nueva',
  },
  {
    id: 'scotiabank',
    name: 'Scotiabank',
    shortName: 'Scotia',
    teaPct: 8.3,
    maxTermYears: 25,
    note: 'Tasa referencial · No incluye seguro de desgravamen',
  },
];

const VISIT_DAYS = [
  'Próximo jueves',
  'Próximo viernes',
  'Sábado',
  'Domingo',
] as const;

const VISIT_TIMES = ['10:30', '12:30', '15:30', '17:30'] as const;

const INTEREST_OPTIONS = [
  '1 Dormitorio',
  '2 Dormitorios',
  '3 Dormitorios',
  'Inversión',
] as const;

// ---------------------------------------------------------------------------
// Utility Helpers (Zero Math.random / Zero new Date)
// ---------------------------------------------------------------------------

function formatMoney(amount: number, currency: Currency): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return currency === 'PEN' ? `S/ ${formatted}` : `US$ ${formatted}`;
}

function calcMortgage(
  priceAmount: number,
  downPaymentPct: number,
  teaPct: number,
  termYears: number
) {
  const downPayment = priceAmount * (downPaymentPct / 100);
  const principal = Math.max(0, priceAmount - downPayment);
  const months = Math.max(12, termYears * 12);
  const annualRate = teaPct / 100;
  const tem = Math.pow(1 + annualRate, 1 / 12) - 1;
  const factor = Math.pow(1 + tem, months);
  const monthlyPayment =
    tem > 0 ? (principal * (tem * factor)) / (factor - 1) : principal / months;
  const totalPaid = monthlyPayment * months;
  const totalInterest = Math.max(0, totalPaid - principal);
  const suggestedIncome = monthlyPayment / 0.35;

  return {
    downPayment,
    principal,
    months,
    temPct: tem * 100,
    monthlyPayment,
    totalPaid,
    totalInterest,
    suggestedIncome,
  };
}

function renderAmenityIcon(name: AmenityItem['iconName'], className: string) {
  switch (name) {
    case 'waves':
      return <Waves className={className} />;
    case 'building':
      return <Building2 className={className} />;
    case 'wine':
      return <Wine className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'dumbbell':
      return <Dumbbell className={className} />;
    case 'gamepad':
      return <Gamepad2 className={className} />;
    case 'washing':
      return <WashingMachine className={className} />;
  }
}

// ---------------------------------------------------------------------------
// Ambient Audio Hook (OFF by default, Web Audio harmonic architectural drone)
// ---------------------------------------------------------------------------

interface AudioGraph {
  ctx: AudioContext;
  master: GainNode;
  oscillators: OscillatorNode[];
}

function useAmbientAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const graphRef = useRef<AudioGraph | null>(null);

  const stopAudio = useCallback(() => {
    const graph = graphRef.current;
    if (!graph) return;
    try {
      const now = graph.ctx.currentTime;
      graph.master.gain.cancelScheduledValues(now);
      graph.master.gain.setTargetAtTime(0.0001, now, 0.14);
      window.setTimeout(() => {
        if (graphRef.current === graph) {
          graph.oscillators.forEach((osc) => {
            try {
              osc.stop();
            } catch {
              // ignore already stopped
            }
          });
          void graph.ctx.close();
          graphRef.current = null;
        }
      }, 480);
    } catch {
      graphRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const toggleAudio = useCallback(() => {
    if (isPlaying) {
      stopAudio();
      return;
    }
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = 'lowpass';
      filter.frequency.value = 340;
      filter.Q.value = 1.2;

      master.gain.value = 0.0001;
      filter.connect(master);
      master.connect(ctx.destination);

      const freqs = [110, 164.81, 220, 277.18];
      const oscillators = freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = (idx - 1.5) * 3.5;
        oscGain.gain.value = idx === 0 ? 0.24 : 0.1 / (idx + 0.5);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        return osc;
      });

      const now = ctx.currentTime;
      master.gain.setTargetAtTime(0.055, now, 0.35);

      graphRef.current = { ctx, master, oscillators };
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }, [isPlaying, stopAudio]);

  useEffect(() => {
    return () => {
      const graph = graphRef.current;
      if (graph) {
        graph.oscillators.forEach((osc) => {
          try {
            osc.stop();
          } catch {
            // ignore
          }
        });
        void graph.ctx.close();
        graphRef.current = null;
      }
    };
  }, []);

  return { isPlaying, toggleAudio };
}

// ---------------------------------------------------------------------------
// Custom Subtle Magnetic Cursor (Desktop pointer: fine ONLY)
// ---------------------------------------------------------------------------

function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [activeLabel, setActiveLabel] = useState<string>('');
  const [isPressed, setIsPressed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const ringX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.45 });
  const ringY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.45 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(finePointer.matches && !reduced.matches);
    update();
    finePointer.addEventListener('change', update);
    reduced.addEventListener('change', update);
    return () => {
      finePointer.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: MouseEvent) => {
      setIsVisible(true);
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      const target = e.target as HTMLElement | null;
      const tagged = target?.closest('[data-cursor]') as HTMLElement | null;
      if (tagged) {
        setActiveLabel(tagged.getAttribute('data-cursor') ?? '•');
      } else if (target?.closest('a, button, input, select, textarea')) {
        setActiveLabel('•');
      } else {
        setActiveLabel('');
      }
    };
    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);
    const onLeave = () => setIsVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  const hasTextLabel = activeLabel.length > 1;
  const isInteractive = activeLabel.length > 0;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[80] overflow-hidden"
      aria-hidden="true"
    >
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          opacity: isVisible ? 1 : 0,
          scale: isPressed ? 0.86 : hasTextLabel ? 1.05 : isInteractive ? 1.35 : 1,
          width: hasTextLabel ? 84 : 32,
          height: hasTextLabel ? 32 : 32,
          marginLeft: hasTextLabel ? -42 : -16,
          marginTop: hasTextLabel ? -16 : -16,
          backgroundColor: hasTextLabel
            ? 'rgba(29, 57, 246, 0.92)'
            : isInteractive
              ? 'rgba(29, 57, 246, 0.14)'
              : 'rgba(29, 57, 246, 0.0)',
          borderColor: hasTextLabel
            ? 'rgba(29, 57, 246, 1)'
            : isInteractive
              ? 'rgba(29, 57, 246, 0.72)'
              : 'rgba(29, 57, 246, 0.38)',
        }}
        transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
        className="flex items-center justify-center rounded-full border backdrop-blur-[2px]"
      >
        {hasTextLabel ? (
          <span
            style={FONT_MONO}
            className="text-[10px] font-medium uppercase tracking-[0.14em] text-white"
          >
            {activeLabel}
          </span>
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-[#1D39F6]" />
        )}
      </motion.div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Magnetic Pill Wrapper
// ---------------------------------------------------------------------------

function MagneticWrap({
  children,
  className = '',
  strength = 0.22,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20 });
  const springY = useSpring(y, { stiffness: 260, damping: 20 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Interactive 3D Projected Architectural Tower Canvas (HTML5 Canvas 2D, 60fps)
// ---------------------------------------------------------------------------

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Projected {
  x: number;
  y: number;
  z: number;
  scale: number;
}

interface TowerCanvasProps {
  activeFloorLevel: number;
  orientation: OrientationSpec;
  theme: 'light' | 'dark';
  scrollBias?: number;
  className?: string;
  showFloorTag?: boolean;
  labelText?: string;
  elevationText?: string;
}

function TowerCanvas3D({
  activeFloorLevel,
  orientation,
  theme,
  scrollBias = 0,
  className = '',
  showFloorTag = true,
  labelText,
  elevationText,
}: TowerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ targetX: 0, targetY: 0, currentX: 0, currentY: 0 });
  const yawRef = useRef(orientation.azimuthRad);
  const stateRef = useRef({
    activeFloorLevel,
    orientationAzimuth: orientation.azimuthRad,
    theme,
    scrollBias,
    showFloorTag,
    labelText: labelText ?? '',
    elevationText: elevationText ?? '',
  });

  useEffect(() => {
    stateRef.current = {
      activeFloorLevel,
      orientationAzimuth: orientation.azimuthRad,
      theme,
      scrollBias,
      showFloorTag,
      labelText: labelText ?? '',
      elevationText: elevationText ?? '',
    };
  }, [
    activeFloorLevel,
    orientation.azimuthRad,
    theme,
    scrollBias,
    showFloorTag,
    labelText,
    elevationText,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 600;
    let height = 560;
    let time = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(240, rect.width);
      height = Math.max(260, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      pointerRef.current.targetX = Math.max(-1.2, Math.min(1.2, nx));
      pointerRef.current.targetY = Math.max(-1, Math.min(1, ny));
    };

    const onWindowMouse = (e: MouseEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      pointerRef.current.targetX = nx;
      pointerRef.current.targetY = ny;
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousemove', onWindowMouse, { passive: true });

    const draw = () => {
      const st = stateRef.current;
      const isDark = st.theme === 'dark';

      // Smooth pointer & yaw interpolation
      pointerRef.current.currentX +=
        (pointerRef.current.targetX - pointerRef.current.currentX) * 0.055;
      pointerRef.current.currentY +=
        (pointerRef.current.targetY - pointerRef.current.currentY) * 0.055;

      const drift = reducedMotion ? 0 : Math.sin(time * 0.36) * 0.16;
      const scrollYaw = (typeof window !== 'undefined' ? window.scrollY : 0) * 0.00045;
      const targetYaw =
        st.orientationAzimuth +
        pointerRef.current.currentX * 0.42 +
        drift +
        (st.theme === 'light' ? scrollYaw : 0);

      yawRef.current += (targetYaw - yawRef.current) * 0.06;
      const pitch =
        0.34 +
        pointerRef.current.currentY * 0.085 +
        st.scrollBias * 0.06;

      const cosY = Math.cos(yawRef.current);
      const sinY = Math.sin(yawRef.current);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      const fov = Math.min(width, height) * 1.15;
      const camDist = 6.9;
      const cx = width * 0.5;
      const cy = height * (st.theme === 'light' ? 0.56 : 0.54);
      const totalFloors = 18;
      const floorStep = 0.162;
      const towerBaseY = -((totalFloors * floorStep) / 2);

      const project = (v: Vec3): Projected => {
        // Rotate Y
        const x1 = v.x * cosY - v.z * sinY;
        const z1 = v.x * sinY + v.z * cosY;
        // Rotate X (pitch)
        const y2 = v.y * cosP - z1 * sinP;
        const z2 = v.y * sinP + z1 * cosP;
        const depth = z2 + camDist;
        const scale = fov / Math.max(depth, 1.5);
        return {
          x: cx + x1 * scale,
          y: cy - y2 * scale,
          z: depth,
          scale,
        };
      };

      ctx.clearRect(0, 0, width, height);

      // Subtle architectural backdrop aura
      const aura = ctx.createRadialGradient(
        cx,
        cy * 0.92,
        width * 0.02,
        cx,
        cy,
        Math.max(width, height) * 0.55
      );
      if (isDark) {
        aura.addColorStop(0, 'rgba(29, 57, 246, 0.28)');
        aura.addColorStop(0.55, 'rgba(29, 57, 246, 0.06)');
        aura.addColorStop(1, 'rgba(11, 13, 20, 0)');
      } else {
        aura.addColorStop(0, 'rgba(29, 57, 246, 0.14)');
        aura.addColorStop(0.55, 'rgba(29, 57, 246, 0.04)');
        aura.addColorStop(1, 'rgba(234, 235, 242, 0)');
      }
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      // Compass base rings & cardinal axes
      const baseY = towerBaseY - 0.12;
      const ringRadii = [1.55, 2.08];
      ringRadii.forEach((radius, rIdx) => {
        ctx.beginPath();
        const segs = 64;
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const pt = project({
            x: Math.cos(a) * radius,
            y: baseY,
            z: Math.sin(a) * radius,
          });
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = isDark
          ? rIdx === 0
            ? 'rgba(255,255,255,0.16)'
            : 'rgba(29,57,246,0.34)'
          : rIdx === 0
            ? 'rgba(11,13,20,0.12)'
            : 'rgba(29,57,246,0.22)';
        ctx.lineWidth = rIdx === 0 ? 1 : 1.1;
        if (rIdx === 1) ctx.setLineDash([4, 6]);
        else ctx.setLineDash([]);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Ground architectural site cross lines
      const crossAxes: Array<[Vec3, Vec3]> = [
        [
          { x: -2.4, y: baseY, z: 0 },
          { x: 2.4, y: baseY, z: 0 },
        ],
        [
          { x: 0, y: baseY, z: -2.4 },
          { x: 0, y: baseY, z: 2.4 },
        ],
      ];
      crossAxes.forEach(([a, b]) => {
        const pa = project(a);
        const pb = project(b);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle = isDark
          ? 'rgba(255,255,255,0.09)'
          : 'rgba(11,13,20,0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Vertical corner spine guide lines (full structural datum)
      const slabSizeForFloor = (lvl: number) => {
        // Real architectural inspiration: podium lobby wider, rhythmic upper cantilevers, inset rooftop crown
        if (lvl === 1) return { w: 1.08, d: 0.78, offsetX: 0, offsetZ: 0 };
        if (lvl === 2) return { w: 1.02, d: 0.75, offsetX: 0.02, offsetZ: 0 };
        if (lvl >= 14 && lvl <= 17) {
          const step = lvl % 2 === 0 ? 0.08 : -0.02;
          return { w: 0.96, d: 0.72, offsetX: step, offsetZ: 0.04 };
        }
        if (lvl === 18) return { w: 0.88, d: 0.68, offsetX: 0.04, offsetZ: 0.02 };
        const rhythm = lvl % 4 === 0 ? 0.06 : lvl % 4 === 2 ? -0.04 : 0;
        return { w: 0.92, d: 0.7, offsetX: rhythm, offsetZ: 0 };
      };

      // Draw stacked 3D slabs bottom -> top (painter's order using Y height)
      let highlightAnchor: Projected | null = null;
      const slabHeight = floorStep * 0.76;

      for (let lvl = 1; lvl <= totalFloors; lvl++) {
        const isActive = lvl === st.activeFloorLevel;
        const isRoof = lvl === 18;
        const isLobby = lvl === 1;
        const { w, d, offsetX, offsetZ } = slabSizeForFloor(lvl);
        const y0 = towerBaseY + (lvl - 1) * floorStep;
        const y1 = y0 + (isLobby ? slabHeight * 1.12 : slabHeight);
        const hw = w * 0.5;
        const hd = d * 0.5;

        const cornersBottom: Vec3[] = [
          { x: offsetX - hw, y: y0, z: offsetZ - hd },
          { x: offsetX + hw, y: y0, z: offsetZ - hd },
          { x: offsetX + hw, y: y0, z: offsetZ + hd },
          { x: offsetX - hw, y: y0, z: offsetZ + hd },
        ];
        const cornersTop: Vec3[] = cornersBottom.map((c) => ({ ...c, y: y1 }));

        const pb = cornersBottom.map(project);
        const pt = cornersTop.map(project);

        // Side faces sorted back-to-front by average z depth
        const faces = [
          { idx: [0, 1], normShade: 0.86 },
          { idx: [1, 2], normShade: 1.0 },
          { idx: [2, 3], normShade: 0.78 },
          { idx: [3, 0], normShade: 0.92 },
        ].map((f) => {
          const [i0, i1] = f.idx;
          const avgZ = (pb[i0].z + pb[i1].z + pt[i0].z + pt[i1].z) * 0.25;
          return { ...f, i0, i1, avgZ };
        });

        faces.sort((a, b) => b.avgZ - a.avgZ);

        // Draw side walls
        faces.forEach((f) => {
          ctx.beginPath();
          ctx.moveTo(pb[f.i0].x, pb[f.i0].y);
          ctx.lineTo(pb[f.i1].x, pb[f.i1].y);
          ctx.lineTo(pt[f.i1].x, pt[f.i1].y);
          ctx.lineTo(pt[f.i0].x, pt[f.i0].y);
          ctx.closePath();

          if (isActive) {
            const alpha = f.normShade > 0.9 ? 0.95 : 0.78;
            ctx.fillStyle = `rgba(29, 57, 246, ${alpha})`;
            ctx.strokeStyle = 'rgba(204, 214, 255, 0.95)';
            ctx.lineWidth = 1.2;
          } else if (isRoof) {
            ctx.fillStyle = isDark
              ? `rgba(116, 145, 255, ${0.28 * f.normShade})`
              : `rgba(29, 57, 246, ${0.18 * f.normShade})`;
            ctx.strokeStyle = isDark
              ? 'rgba(147, 167, 255, 0.6)'
              : 'rgba(29, 57, 246, 0.45)';
            ctx.lineWidth = 0.85;
          } else if (isDark) {
            const baseAlpha = 0.16 + (lvl / totalFloors) * 0.12;
            ctx.fillStyle = `rgba(190, 202, 238, ${baseAlpha * f.normShade})`;
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.16 + f.normShade * 0.14})`;
            ctx.lineWidth = 0.75;
          } else {
            const lum = Math.round(212 + (f.normShade - 0.78) * 145);
            ctx.fillStyle = `rgba(${lum}, ${lum + 3}, ${Math.min(255, lum + 12)}, 0.82)`;
            ctx.strokeStyle = 'rgba(11, 13, 20, 0.16)';
            ctx.lineWidth = 0.75;
          }

          ctx.fill();
          ctx.stroke();

          // Subtle vertical facade mullions on visible walls
          if (!isLobby && f.avgZ < camDist + 0.15) {
            const divs = 3;
            ctx.beginPath();
            for (let m = 1; m < divs; m++) {
              const t = m / divs;
              const bx = pb[f.i0].x + (pb[f.i1].x - pb[f.i0].x) * t;
              const by = pb[f.i0].y + (pb[f.i1].y - pb[f.i0].y) * t;
              const tx = pt[f.i0].x + (pt[f.i1].x - pt[f.i0].x) * t;
              const ty = pt[f.i0].y + (pt[f.i1].y - pt[f.i0].y) * t;
              ctx.moveTo(bx, by);
              ctx.lineTo(tx, ty);
            }
            ctx.strokeStyle = isActive
              ? 'rgba(255, 255, 255, 0.42)'
              : isDark
                ? 'rgba(255, 255, 255, 0.08)'
                : 'rgba(11, 13, 20, 0.07)';
            ctx.lineWidth = 0.65;
            ctx.stroke();
          }
        });

        // Draw top roof slab of floor
        ctx.beginPath();
        ctx.moveTo(pt[0].x, pt[0].y);
        ctx.lineTo(pt[1].x, pt[1].y);
        ctx.lineTo(pt[2].x, pt[2].y);
        ctx.lineTo(pt[3].x, pt[3].y);
        ctx.closePath();

        if (isActive) {
          ctx.fillStyle = 'rgba(72, 98, 255, 0.96)';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.3;
        } else if (isRoof) {
          ctx.fillStyle = isDark
            ? 'rgba(29, 57, 246, 0.52)'
            : 'rgba(29, 57, 246, 0.28)';
          ctx.strokeStyle = '#6B83FF';
          ctx.lineWidth = 1.0;
        } else if (isDark) {
          ctx.fillStyle = 'rgba(30, 38, 66, 0.58)';
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.lineWidth = 0.7;
        } else {
          ctx.fillStyle = 'rgba(244, 245, 250, 0.9)';
          ctx.strokeStyle = 'rgba(11, 13, 20, 0.14)';
          ctx.lineWidth = 0.7;
        }
        ctx.fill();
        ctx.stroke();

        // Rooftop infinity pool water shimmer inset on floor 18
        if (isRoof) {
          const inset = 0.18;
          const poolPts = [
            project({ x: offsetX - hw + inset, y: y1 + 0.008, z: offsetZ - hd + inset }),
            project({ x: offsetX - hw * 0.08, y: y1 + 0.008, z: offsetZ - hd + inset }),
            project({ x: offsetX - hw * 0.08, y: y1 + 0.008, z: offsetZ + hd - inset }),
            project({ x: offsetX - hw + inset, y: y1 + 0.008, z: offsetZ + hd - inset }),
          ];
          ctx.beginPath();
          ctx.moveTo(poolPts[0].x, poolPts[0].y);
          ctx.lineTo(poolPts[1].x, poolPts[1].y);
          ctx.lineTo(poolPts[2].x, poolPts[2].y);
          ctx.lineTo(poolPts[3].x, poolPts[3].y);
          ctx.closePath();
          ctx.fillStyle = isDark
            ? 'rgba(115, 195, 255, 0.72)'
            : 'rgba(29, 108, 246, 0.52)';
          ctx.fill();
        }

        if (isActive) {
          // Anchor leader point on the rightmost edge of the active slab
          const rightmost = pt.reduce((best, p) => (p.x > best.x ? p : best), pt[0]);
          highlightAnchor = rightmost;

          // Subtle cobalt halo ring around active level
          ctx.beginPath();
          const pulse = reducedMotion ? 1 : 1 + Math.sin(time * 2.8) * 0.04;
          const ringR = 0.88 * pulse;
          for (let i = 0; i <= 48; i++) {
            const a = (i / 48) * Math.PI * 2;
            const rp = project({
              x: offsetX + Math.cos(a) * ringR,
              y: (y0 + y1) * 0.5,
              z: offsetZ + Math.sin(a) * ringR,
            });
            if (i === 0) ctx.moveTo(rp.x, rp.y);
            else ctx.lineTo(rp.x, rp.y);
          }
          ctx.strokeStyle = isDark
            ? 'rgba(110, 134, 255, 0.65)'
            : 'rgba(29, 57, 246, 0.45)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      // Leader callout line & spec tag rendered cleanly on canvas
      if (st.showFloorTag && highlightAnchor && width > 390) {
        const anchor: Projected = highlightAnchor;
        const flipLeft = anchor.x > width - 165;
        const elbowX = flipLeft
          ? Math.max(150, anchor.x - 30)
          : Math.min(width - 150, anchor.x + 34);
        const endX = flipLeft
          ? Math.max(16, elbowX - 118)
          : Math.min(width - 16, elbowX + 118);
        const tagY = Math.max(48, Math.min(height - 34, anchor.y - 12));

        ctx.beginPath();
        ctx.moveTo(anchor.x, anchor.y);
        ctx.lineTo(elbowX, tagY);
        ctx.lineTo(endX, tagY);
        ctx.strokeStyle = isDark ? '#7B93FF' : '#1D39F6';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(anchor.x, anchor.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? '#FFFFFF' : '#1D39F6';
        ctx.fill();

        const title = st.labelText || `PISO ${String(st.activeFloorLevel).padStart(2, '0')}`;
        const sub = st.elevationText || 'CONNECT BARRANCO';

        ctx.textAlign = flipLeft ? 'right' : 'left';
        const textX = flipLeft ? elbowX - 4 : elbowX + 4;
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillStyle = isDark ? '#F4F5FA' : '#0B0D14';
        ctx.fillText(title.toUpperCase(), textX, tagY - 7);

        ctx.font = '500 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = isDark ? '#9BA8D9' : '#1D39F6';
        ctx.fillText(sub, textX, tagY + 13);
        ctx.textAlign = 'left';
      }

      time += 0.016;
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    // If reduced motion is enabled, re-render on pointer/prop intervals via light timerless resize/frame on demand
    const refreshInterval = reducedMotion
      ? window.setInterval(draw, 120)
      : null;

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (refreshInterval) window.clearInterval(refreshInterval);
      ro.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousemove', onWindowMouse);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-full w-full ${className}`}
      aria-label="Modelo arquitectónico 3D interactivo de Connect Barranco"
    />
  );
}

// ---------------------------------------------------------------------------
// Full-Screen Dynamic Lusion Menu Overlay
// ---------------------------------------------------------------------------

function FullScreenMenu({
  isOpen,
  activeSection,
  onClose,
  onSelectSection,
}: {
  isOpen: boolean;
  activeSection: SectionId;
  onClose: () => void;
  onSelectSection: (id: SectionId) => void;
}) {
  const [hoveredId, setHoveredId] = useState<SectionId>(activeSection);

  useEffect(() => {
    if (isOpen) {
      setHoveredId(activeSection);
    }
  }, [isOpen, activeSection]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const previewItem =
    MENU_SECTIONS.find((s) => s.id === hoveredId) ?? MENU_SECTIONS[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal de navegación"
          initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(100% 0% 0% 0%)' }}
          transition={{ duration: 0.52, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0B0D14] text-[#F4F5FA]"
        >
          {/* Ambient blueprint lines & dynamic cobalt glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
              backgroundSize: '88px 88px',
            }}
          />
          <motion.div
            aria-hidden="true"
            animate={{ backgroundColor: previewItem.swatch }}
            transition={{ duration: 0.55 }}
            className="pointer-events-none absolute -right-24 top-1/4 h-[28rem] w-[28rem] rounded-full opacity-20 blur-[120px]"
          />

          {/* Top spacer for floating header */}
          <div className="h-20 shrink-0 sm:h-24" />

          {/* Main 2-column menu canvas */}
          <div className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-8 overflow-y-auto px-5 py-4 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12">
            {/* Left column: Giant stacked kinetic nav items */}
            <nav
              aria-label="Secciones de Connect Barranco"
              className="flex flex-col gap-1 lg:col-span-7"
            >
              {MENU_SECTIONS.map((item, idx) => {
                const isActive = item.id === hoveredId;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.1 + idx * 0.045,
                      duration: 0.48,
                      ease: EASE_OUT_EXPO,
                    }}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onFocus={() => setHoveredId(item.id)}
                    onClick={() => onSelectSection(item.id)}
                    data-cursor="IR"
                    className="group flex w-full flex-col border-b border-white/10 py-2.5 text-left transition-colors sm:py-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <motion.div
                        animate={{ x: isActive ? 14 : 0 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="flex items-baseline gap-3 sm:gap-5"
                      >
                        <span
                          style={FONT_MONO}
                          className={`text-xs tracking-[0.14em] transition-colors sm:text-sm ${
                            isActive ? 'text-[#7B93FF]' : 'text-white/40'
                          }`}
                        >
                          {item.index}
                        </span>
                        <span
                          style={FONT_DISPLAY}
                          className={`text-[clamp(1.55rem,3.2vw,2.7rem)] font-bold leading-[1.0] tracking-[-0.03em] transition-colors sm:whitespace-nowrap ${
                            isActive
                              ? 'text-white'
                              : 'text-white/55 group-hover:text-white'
                          }`}
                        >
                          {item.label}
                        </span>
                      </motion.div>

                      <motion.span
                        animate={{
                          scale: isActive ? 1 : 0.4,
                          opacity: isActive ? 1 : 0,
                        }}
                        transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                        className="h-3.5 w-3.5 shrink-0 rounded-full bg-[#1D39F6] shadow-[0_0_24px_rgba(29,57,246,0.9)]"
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between pl-7 sm:pl-11">
                      <span
                        style={FONT_MONO}
                        className={`text-[10px] uppercase tracking-[0.16em] transition-colors sm:text-[11px] ${
                          isActive ? 'text-[#9BAEFF]' : 'text-white/35'
                        }`}
                      >
                        {item.scope}
                      </span>
                      <ArrowUpRight
                        className={`h-4 w-4 transition-all duration-200 ${
                          isActive
                            ? 'translate-x-0 text-[#7B93FF] opacity-100'
                            : '-translate-x-2 text-white/30 opacity-0'
                        }`}
                      />
                    </div>
                  </motion.button>
                );
              })}

              {/* Mobile quick CTA */}
              <div className="mt-5 sm:hidden">
                <button
                  type="button"
                  onClick={() => onSelectSection('visita')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1D39F6] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#0B0D14]"
                >
                  <span style={FONT_SUB}>HABLEMOS</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </nav>

            {/* Right column (desktop): LIVE Dynamic Preview Panel */}
            <div className="hidden lg:col-span-5 lg:block">
              <div className="overflow-hidden rounded-[24px] border border-white/14 bg-white/[0.04] p-4 backdrop-blur-md">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={previewItem.id}
                    initial={{ opacity: 0, y: 12, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.985 }}
                    transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[18px]">
                      <img
                        src={HERO_IMAGE}
                        alt="Connect Barranco — piscina rooftop con vista al Pacífico"
                        style={{ objectPosition: previewItem.objectPosition }}
                        className="h-full w-full object-cover transition-transform duration-700"
                      />
                      <div
                        className="absolute inset-0 transition-opacity duration-500"
                        style={{ background: previewItem.tintOverlay }}
                      />
                      <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                        <span
                          style={FONT_MONO}
                          className="rounded-full border border-white/25 bg-[#0B0D14]/65 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-white backdrop-blur-sm"
                        >
                          {previewItem.index} · {previewItem.label}
                        </span>
                        <span
                          className="h-3 w-3 rounded-full border border-white/40"
                          style={{ backgroundColor: previewItem.swatch }}
                        />
                      </div>
                      <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
                        <div>
                          <p
                            style={FONT_SUB}
                            className="text-lg font-semibold leading-tight text-white"
                          >
                            {previewItem.previewTitle}
                          </p>
                          <p
                            style={FONT_MONO}
                            className="mt-1 text-[11px] uppercase tracking-[0.1em] text-white/80"
                          >
                            {previewItem.previewMeta}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-start justify-between gap-4 px-1 pb-1">
                      <p
                        style={FONT_BODY}
                        className="text-sm leading-relaxed text-[#C7CDE0]"
                      >
                        {previewItem.previewDetail}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectSection(previewItem.id)}
                        className="shrink-0 rounded-full border border-white/20 p-2.5 text-white transition-colors hover:border-[#1D39F6] hover:bg-[#1D39F6]"
                        aria-label={`Ir a ${previewItem.label}`}
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="relative z-10 border-t border-white/12 px-5 py-4 sm:px-8 lg:px-12">
            <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3">
              <p
                style={FONT_MONO}
                className="text-[11px] tracking-[0.06em] text-[#B8C0D9]"
              >
                Av. Almirante Grau 1350, Barranco, Lima · Sala de ventas · Esc para cerrar
              </p>
              <button
                type="button"
                onClick={onClose}
                className="hidden items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-white/70 transition-colors hover:text-white sm:inline-flex"
                style={FONT_MONO}
              >
                <X className="h-3.5 w-3.5" />
                Cerrar
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// Stylized Architectural Room-Proportion Grid (Pure CSS Grid, Zero Cartoon SVG)
// ---------------------------------------------------------------------------

function ArchitecturalBlueprint({
  variant,
  activeRoomId,
  onSelectRoom,
}: {
  variant: UnitVariant;
  activeRoomId: string;
  onSelectRoom: (id: string) => void;
}) {
  const roomStyles: Record<BlueprintRoom['kind'], string> = {
    social: 'bg-[#FFFFFF] text-[#0B0D14] border-[#0B0D14]/25',
    private: 'bg-[#EAEBF2] text-[#0B0D14] border-[#0B0D14]/22',
    service: 'bg-[#DFE2EC] text-[#0B0D14] border-[#0B0D14]/22',
    outdoor:
      'bg-[repeating-linear-gradient(-45deg,rgba(29,57,246,0.06),rgba(29,57,246,0.06)_6px,transparent_6px,transparent_12px)] text-[#0B0D14] border-[#1D39F6]/45',
  };

  return (
    <div className="rounded-[20px] border border-[#0B0D14]/14 bg-[#F4F5FA] p-4 sm:p-6">
      {/* Blueprint drafting ruler header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#0B0D14]/15 pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#1D39F6]" />
          <span
            style={FONT_MONO}
            className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0B0D14]"
          >
            Esquema proporcional · {variant.areaM2} m² totales
          </span>
        </div>
        <span
          style={FONT_MONO}
          className="text-[10px] uppercase tracking-[0.12em] text-[#4A4F63]"
        >
          Escala esquemática referencial
        </span>
      </div>

      {/* Structural outer wall frame */}
      <div className="relative rounded-[10px] border-[3px] border-[#0B0D14]/85 bg-[#0B0D14]/10 p-2 sm:p-2.5">
        <div
          className="grid min-h-[250px] gap-1.5 sm:min-h-[300px] sm:gap-2"
          style={{
            gridTemplateColumns: variant.gridCols,
            gridTemplateRows: variant.gridRows,
          }}
        >
          {variant.rooms.map((room) => {
            const isSelected = room.id === activeRoomId;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => onSelectRoom(room.id)}
                style={{ gridArea: room.gridArea }}
                data-cursor="DETALLE"
                className={`group relative flex flex-col justify-between overflow-hidden rounded-[4px] border p-2.5 text-left transition-all sm:p-3.5 ${
                  isSelected
                    ? 'border-[#1D39F6] bg-[#1D39F6] text-white shadow-[0_12px_30px_rgba(29,57,246,0.28)]'
                    : `${roomStyles[room.kind]} hover:border-[#1D39F6]`
                }`}
              >
                {/* Micro architectural corner tick */}
                <span
                  aria-hidden="true"
                  className={`absolute right-0 top-0 h-2.5 w-2.5 border-b border-l ${
                    isSelected
                      ? 'border-white/40'
                      : 'border-[#0B0D14]/15 group-hover:border-[#1D39F6]/50'
                  }`}
                />

                <div className="flex items-start justify-between gap-1">
                  <span
                    style={FONT_MONO}
                    className={`text-[10px] font-medium uppercase tracking-[0.1em] ${
                      isSelected ? 'text-white/80' : 'text-[#4A4F63]'
                    }`}
                  >
                    {room.sharePct}%
                  </span>
                  <span
                    style={FONT_MONO}
                    className={`text-[10px] font-semibold ${
                      isSelected ? 'text-white' : 'text-[#1D39F6]'
                    }`}
                  >
                    {room.areaM2} m²
                  </span>
                </div>

                <span
                  style={FONT_SUB}
                  className={`mt-2 text-xs font-semibold leading-snug sm:text-sm ${
                    isSelected ? 'text-white' : 'text-[#0B0D14]'
                  }`}
                >
                  {room.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[#4A4F63]">
        <span className="inline-flex items-center gap-1.5" style={FONT_MONO}>
          <span className="h-2.5 w-2.5 border border-[#0B0D14]/25 bg-white" />
          Social
        </span>
        <span className="inline-flex items-center gap-1.5" style={FONT_MONO}>
          <span className="h-2.5 w-2.5 border border-[#0B0D14]/25 bg-[#EAEBF2]" />
          Privado
        </span>
        <span className="inline-flex items-center gap-1.5" style={FONT_MONO}>
          <span className="h-2.5 w-2.5 border border-[#0B0D14]/25 bg-[#DFE2EC]" />
          Servicio
        </span>
        <span className="inline-flex items-center gap-1.5" style={FONT_MONO}>
          <span className="h-2.5 w-2.5 border border-[#1D39F6]/50 bg-[#1D39F6]/15" />
          Exterior
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export function ConnectBarrancoSite() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('portada');
  const [isScrolled, setIsScrolled] = useState(false);

  // Interactive Tower 3D state
  const [selectedFloorId, setSelectedFloorId] = useState<string>('p12');
  const [orientationId, setOrientationId] = useState<OrientationId>('oceano');

  // Typologies state
  const [activeTypologyKey, setActiveTypologyKey] = useState<TypologyKey>('1d');
  const [activeVariantIdx, setActiveVariantIdx] = useState<number>(0);
  const [activeRoomId, setActiveRoomId] = useState<string>('sala');

  // Amenities state
  const [activeAmenityId, setActiveAmenityId] = useState<string>('piscina');

  // Mortgage Simulator state
  const [currency, setCurrency] = useState<Currency>('PEN');
  const [selectedBankId, setSelectedBankId] = useState<BankId>('bcp');
  const [downPaymentPct, setDownPaymentPct] = useState<number>(15);
  const [termYears, setTermYears] = useState<number>(20);
  const [simPricePen, setSimPricePen] = useState<number>(349000);
  const [simUnitLabel, setSimUnitLabel] = useState<string>('Tipo A · 1 Dorm Compact (36 m²)');
  const [simUnitArea, setSimUnitArea] = useState<number>(36);
  const [simFlash, setSimFlash] = useState<boolean>(false);

  // Visit Scheduler state
  const [attachedSim, setAttachedSim] = useState<AttachedSimulation | null>(null);
  const [modality, setModality] = useState<VisitModality>('presencial');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [interest, setInterest] = useState<string>('1 Dormitorio');
  const [visitDay, setVisitDay] = useState<string>(VISIT_DAYS[2]);
  const [visitTime, setVisitTime] = useState<string>(VISIT_TIMES[1]);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const { isPlaying: audioPlaying, toggleAudio } = useAmbientAudio();

  // Scroll-linked rooftop photograph showcase reveal
  const showcaseRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: showcaseProgress } = useScroll({
    target: showcaseRef,
    offset: ['start end', 'end start'],
  });
  const photoScale = useTransform(showcaseProgress, [0, 0.5, 1], [1.1, 1.0, 1.06]);
  const photoY = useTransform(showcaseProgress, [0, 1], [28, -28]);
  const frameRadius = useTransform(showcaseProgress, [0, 0.45], [32, 16]);

  // Hero scroll parallax
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroTitleY = useTransform(heroScroll, [0, 1], [0, 48]);

  // Track scrolled state + active section for header pill contrast
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 40);
      const ids: SectionId[] = [
        'portada',
        'torre',
        'tipologias',
        'areas',
        'hipotecario',
        'visita',
      ];
      const probe = window.scrollY + window.innerHeight * 0.35;
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.offsetTop <= probe) {
          setActiveSection(ids[i]);
          break;
        }
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navigateToSection = useCallback((id: SectionId) => {
    setMenuOpen(false);
    setActiveSection(id);
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  }, []);

  // Derived data
  const activeFloor = useMemo(
    () => FLOOR_SPECS.find((f) => f.id === selectedFloorId) ?? FLOOR_SPECS[2],
    [selectedFloorId]
  );

  const activeOrientation = useMemo(
    () => ORIENTATIONS.find((o) => o.id === orientationId) ?? ORIENTATIONS[0],
    [orientationId]
  );

  const activeTypology = useMemo(
    () =>
      TYPOLOGIES.find((t) => t.key === activeTypologyKey) ?? TYPOLOGIES[0],
    [activeTypologyKey]
  );

  const activeVariant =
    activeTypology.variants[activeVariantIdx] ?? activeTypology.variants[0];

  const activeRoom =
    activeVariant.rooms.find((r) => r.id === activeRoomId) ??
    activeVariant.rooms[0];

  const activeAmenity = useMemo(
    () => AMENITIES.find((a) => a.id === activeAmenityId) ?? AMENITIES[0],
    [activeAmenityId]
  );

  const activeBank = useMemo(
    () => BANKS.find((b) => b.id === selectedBankId) ?? BANKS[0],
    [selectedBankId]
  );

  const simPriceCurrent =
    currency === 'PEN' ? simPricePen : simPricePen / FX_RATE_PEN_PER_USD;

  const mortgage = useMemo(
    () =>
      calcMortgage(simPriceCurrent, downPaymentPct, activeBank.teaPct, termYears),
    [simPriceCurrent, downPaymentPct, activeBank.teaPct, termYears]
  );

  const allUnitOptions = useMemo(
    () =>
      TYPOLOGIES.flatMap((group) =>
        group.variants.map((variant) => ({
          id: variant.id,
          label: `${variant.name} (${variant.areaM2} m²)`,
          areaM2: variant.areaM2,
          pricePen: variant.pricePen,
          groupKey: group.key,
        }))
      ),
    []
  );

  const handleSwitchTypology = (key: TypologyKey) => {
    setActiveTypologyKey(key);
    setActiveVariantIdx(0);
    const nextGroup = TYPOLOGIES.find((t) => t.key === key) ?? TYPOLOGIES[0];
    setActiveRoomId(nextGroup.variants[0].rooms[0].id);
  };

  const handleSwitchVariant = (idx: number) => {
    setActiveVariantIdx(idx);
    const nextVariant = activeTypology.variants[idx] ?? activeTypology.variants[0];
    setActiveRoomId(nextVariant.rooms[0].id);
  };

  const handleLoadUnitIntoSimulator = (variant: UnitVariant) => {
    setSimPricePen(variant.pricePen);
    setSimUnitLabel(`${variant.name} (${variant.areaM2} m²)`);
    setSimUnitArea(variant.areaM2);
    setSimFlash(true);
    window.setTimeout(() => setSimFlash(false), 2600);
    navigateToSection('hipotecario');
  };

  const handleAttachSimulationToVisit = () => {
    setAttachedSim({
      unitName: simUnitLabel,
      areaM2: simUnitArea,
      bankName: activeBank.name,
      currency,
      monthlyPayment: mortgage.monthlyPayment,
      downPaymentPct,
      termYears,
    });
    if (simUnitArea <= 46) setInterest('1 Dormitorio');
    else if (simUnitArea <= 72) setInterest('2 Dormitorios');
    else setInterest('3 Dormitorios');
    navigateToSection('visita');
  };

  const handleSubmitVisit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (fullName.trim().length < 3) {
      setFormError('Por favor, ingresa tu nombre y apellido.');
      return;
    }
    const emailClean = email.trim();
    if (!emailClean.includes('@') || !emailClean.includes('.')) {
      setFormError('Ingresa un correo electrónico válido.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setFormError('Ingresa un número de celular o WhatsApp válido.');
      return;
    }
    setFormError(null);
    setSubmitted(true);
    setCopiedSummary(false);
  };

  const buildSummaryText = () => {
    const lines = [
      `CONNECT BARRANCO · EDIFICA — VISITA AGENDADA`,
      `Código: ${VISIT_CONFIRMATION_CODE}`,
      `Lugar: Av. Almirante Grau 1350, Barranco, Lima`,
      `Modalidad: ${modality === 'presencial' ? 'Presencial en sala de ventas' : 'Videollamada guiada'}`,
      `Nombre: ${fullName.trim()}`,
      `Correo: ${email.trim()}`,
      `Celular: ${phone.trim()}`,
      `Interés: ${interest}`,
      `Fecha referencial: ${visitDay} · ${visitTime} h`,
    ];
    if (attachedSim) {
      lines.push(
        `Simulación adjunta: ${attachedSim.unitName} · ${attachedSim.bankName} · Inicial ${attachedSim.downPaymentPct}% · ${attachedSim.termYears} años · Cuota ref. ${formatMoney(attachedSim.monthlyPayment, attachedSim.currency)}/mes`
      );
    }
    if (notes.trim()) {
      lines.push(`Nota: ${notes.trim()}`);
    }
    return lines.join('\n');
  };

  const handleCopySummary = async () => {
    const text = buildSummaryText();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        setCopiedSummary(true);
      } catch {
        setCopiedSummary(false);
      }
      document.body.removeChild(area);
    }
    window.setTimeout(() => setCopiedSummary(false), 2600);
  };

  const isHeaderDark =
    menuOpen || activeSection === 'torre' || activeSection === 'areas';

  const principalSharePct = Math.min(
    100,
    Math.round((mortgage.principal / Math.max(mortgage.totalPaid + mortgage.downPayment, 1)) * 100)
  );
  const downSharePct = Math.min(
    100,
    Math.round((mortgage.downPayment / Math.max(mortgage.totalPaid + mortgage.downPayment, 1)) * 100)
  );
  const interestSharePct = Math.max(0, 100 - principalSharePct - downSharePct);

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={FONT_BODY}
        className="relative min-h-screen w-full overflow-x-clip bg-[#EAEBF2] text-[#0B0D14] selection:bg-[#1D39F6] selection:text-white"
      >
        <CustomCursor />

        {/* ================================================================= */}
        {/* FLOATING MINIMAL HEADER (Lusion.co Grammar)                       */}
        {/* ================================================================= */}
        <header className="fixed inset-x-0 top-0 z-[60] px-4 pt-3.5 sm:px-7 sm:pt-5">
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2">
            {/* Left: Geometric emblem + CONNECT BARRANCO */}
            <button
              type="button"
              onClick={() => navigateToSection('portada')}
              data-cursor="INICIO"
              className={`group inline-flex items-center gap-2.5 rounded-full border px-3 py-2 backdrop-blur-md transition-colors duration-300 sm:px-4 ${
                isHeaderDark
                  ? 'border-white/15 bg-[#0B0D14]/75 text-white'
                  : isScrolled
                    ? 'border-[#0B0D14]/12 bg-white/80 text-[#0B0D14]'
                    : 'border-[#0B0D14]/10 bg-[#EAEBF2]/70 text-[#0B0D14]'
              }`}
            >
              {/* Crisp geometric cantilever mark */}
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect
                  x="2"
                  y="3"
                  width="13"
                  height="4.5"
                  fill={isHeaderDark ? '#FFFFFF' : '#0B0D14'}
                />
                <rect
                  x="6"
                  y="9.75"
                  width="16"
                  height="4.5"
                  fill="#1D39F6"
                />
                <rect
                  x="2"
                  y="16.5"
                  width="12"
                  height="4.5"
                  fill={isHeaderDark ? '#FFFFFF' : '#0B0D14'}
                />
              </svg>
              <span
                style={FONT_SUB}
                className="text-[11px] font-bold uppercase tracking-[0.16em] whitespace-nowrap sm:text-xs"
              >
                CONNECT BARRANCO
              </span>
            </button>

            {/* Right capsule cluster */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* 1. Ambient audio pulse toggle (OFF by default) */}
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={
                  audioPlaying
                    ? 'Desactivar sonido ambiente'
                    : 'Activar sonido ambiente'
                }
                aria-pressed={audioPlaying}
                data-cursor={audioPlaying ? 'MUTE' : 'AUDIO'}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors duration-300 sm:h-10 sm:w-10 ${
                  isHeaderDark
                    ? 'border-white/16 bg-[#0B0D14]/75 text-white hover:border-[#7B93FF]'
                    : 'border-[#0B0D14]/12 bg-white/80 text-[#0B0D14] hover:border-[#1D39F6]'
                }`}
              >
                <span className="flex h-3.5 items-end gap-[2.5px]">
                  {[0.38, 0.85, 0.55, 0.72].map((h, i) => (
                    <motion.span
                      key={i}
                      animate={
                        audioPlaying
                          ? { scaleY: [0.35, 1, 0.45, 0.9, 0.35] }
                          : { scaleY: h * 0.42 }
                      }
                      transition={
                        audioPlaying
                          ? {
                              duration: 0.9 + i * 0.14,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                          : { duration: 0.25 }
                      }
                      style={{ transformOrigin: 'bottom' }}
                      className={`h-3.5 w-[2px] rounded-full ${
                        audioPlaying
                          ? 'bg-[#1D39F6]'
                          : isHeaderDark
                            ? 'bg-white/75'
                            : 'bg-[#0B0D14]/70'
                      }`}
                    />
                  ))}
                </span>
              </button>

              {/* 2. Magnetic pill CTA HABLEMOS -> (shown sm+ so 390px header breathes cleanly) */}
              <MagneticWrap className="hidden sm:inline-flex">
                <button
                  type="button"
                  onClick={() => navigateToSection('visita')}
                  data-cursor="AGENDA"
                  className={`group inline-flex h-10 items-center gap-2 rounded-full border px-4 text-xs font-medium tracking-[0.08em] backdrop-blur-md transition-colors duration-300 ${
                    isHeaderDark
                      ? 'border-white/20 bg-white text-[#0B0D14] hover:border-[#1D39F6] hover:bg-[#1D39F6] hover:text-white'
                      : 'border-[#0B0D14] bg-[#0B0D14] text-white hover:border-[#1D39F6] hover:bg-[#1D39F6]'
                  }`}
                >
                  <span style={FONT_SUB}>HABLEMOS</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </MagneticWrap>

              {/* 3. Morphing pill MENÚ • <-> CERRAR — */}
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                data-cursor={menuOpen ? 'CERRAR' : 'MENÚ'}
                className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[11px] font-medium uppercase tracking-[0.12em] backdrop-blur-md transition-all duration-300 sm:h-10 sm:px-4 sm:text-xs ${
                  menuOpen
                    ? 'border-[#1D39F6] bg-[#1D39F6] text-white'
                    : isHeaderDark
                      ? 'border-white/16 bg-[#0B0D14]/75 text-white hover:border-white/40'
                      : 'border-[#0B0D14]/14 bg-white/85 text-[#0B0D14] hover:border-[#0B0D14]'
                }`}
              >
                <span style={FONT_SUB}>{menuOpen ? 'CERRAR' : 'MENÚ'}</span>
                <span className="inline-flex h-3 w-3 items-center justify-center">
                  {menuOpen ? (
                    <span className="block h-[2px] w-2.5 rounded-full bg-white" />
                  ) : (
                    <span className="block h-2 w-2 rounded-full bg-[#1D39F6]" />
                  )}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Full-screen Dynamic Interactive Menu Overlay */}
        <FullScreenMenu
          isOpen={menuOpen}
          activeSection={activeSection}
          onClose={() => setMenuOpen(false)}
          onSelectSection={navigateToSection}
        />

        <main>
          {/* =============================================================== */}
          {/* 01 · HERO — Luminous Lavender-Alabaster #EAEBF2 + 3D Tower      */}
          {/* =============================================================== */}
          <section
            id="portada"
            ref={heroRef}
            className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-[#EAEBF2] pt-20 sm:pt-24"
          >
            {/* Subtle Swiss-Lusion blueprint lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(11,13,20,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,13,20,0.045) 1px, transparent 1px)',
                backgroundSize: '96px 96px',
              }}
            />

            {/* Interactive 3D Architectural Tower Canvas Background */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-full opacity-55 sm:w-[68%] sm:opacity-85 lg:w-[62%] lg:opacity-100">
              <TowerCanvas3D
                activeFloorLevel={activeFloor.level}
                orientation={activeOrientation}
                theme="light"
                showFloorTag={true}
                labelText={activeFloor.label}
                elevationText={`${activeFloor.elevationM.toFixed(1)} m · ${activeOrientation.shortLabel}`}
              />
            </div>

            {/* Soft left readability scrim for mobile */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#EAEBF2]/80 via-[#EAEBF2]/65 to-[#EAEBF2]/95 sm:bg-gradient-to-r sm:from-[#EAEBF2] sm:via-[#EAEBF2]/78 sm:to-transparent"
            />

            {/* Hero editorial composition */}
            <motion.div
              style={{ y: heroTitleY }}
              className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 pb-12 pt-8 sm:px-8 lg:px-12"
            >
              {/* Cobalt project pill */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                className="mb-6 inline-flex w-fit flex-wrap items-center gap-2 rounded-full bg-[#1D39F6] px-4 py-1.5 text-white shadow-[0_10px_28px_rgba(29,57,246,0.24)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                <span
                  style={FONT_MONO}
                  className="text-[10px] font-medium uppercase tracking-[0.14em] sm:text-[11px]"
                >
                  Av. Almirante Grau 1350 · Desde 36 m²
                </span>
              </motion.div>

              {/* Monumental Syne Headline */}
              <h1
                style={FONT_DISPLAY}
                className="max-w-[13ch] text-[clamp(2.85rem,9.2vw,7.4rem)] font-bold leading-[0.9] tracking-[-0.04em] text-[#0B0D14]"
              >
                {['VIVIR', 'SOBRE EL', 'PACÍFICO'].map((line, i) => (
                  <span key={line} className="block overflow-hidden">
                    <motion.span
                      className="block"
                      initial={{ y: '108%' }}
                      animate={{ y: '0%' }}
                      transition={{
                        delay: 0.08 + i * 0.09,
                        duration: 0.72,
                        ease: EASE_OUT_EXPO,
                      }}
                    >
                      {line === 'PACÍFICO' ? (
                        <span className="text-[#1D39F6]">{line}</span>
                      ) : (
                        line
                      )}
                    </motion.span>
                  </span>
                ))}
              </h1>

              {/* Concise real project intro */}
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.34, duration: 0.58, ease: EASE_OUT_EXPO }}
                className="mt-6 max-w-[46ch] text-base leading-relaxed text-[#383D50] sm:text-lg"
              >
                Departamentos de 1, 2 y 3 dormitorios diseñados por{' '}
                <strong className="font-semibold text-[#0B0D14]">Edifica</strong>{' '}
                en el eje cultural de Barranco. Concreto visto, terrazas abiertas
                y piscina rooftop mirando la Costa Verde.
              </motion.p>

              {/* Hero CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.44, duration: 0.55, ease: EASE_OUT_EXPO }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <MagneticWrap>
                  <button
                    type="button"
                    onClick={() => navigateToSection('torre')}
                    data-cursor="3D"
                    className="group inline-flex items-center gap-2.5 rounded-full bg-[#0B0D14] px-6 py-3.5 text-sm font-medium text-white transition-colors duration-300 hover:bg-[#1D39F6]"
                  >
                    <span style={FONT_SUB}>Explorar torre 3D</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                </MagneticWrap>

                <button
                  type="button"
                  onClick={() => navigateToSection('hipotecario')}
                  data-cursor="CUOTA"
                  className="inline-flex items-center gap-2 rounded-full border border-[#0B0D14]/20 bg-white/75 px-5 py-3.5 text-sm font-medium text-[#0B0D14] backdrop-blur-sm transition-colors duration-200 hover:border-[#1D39F6] hover:text-[#1D39F6]"
                >
                  <Calculator className="h-4 w-4" />
                  <span style={FONT_SUB}>Simular cuota</span>
                </button>
              </motion.div>

              {/* Quick floor & specs bar */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.56, duration: 0.55, ease: EASE_OUT_EXPO }}
                className="mt-10 flex max-w-xl flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#0B0D14]/12 pt-5"
              >
                <div>
                  <span
                    style={FONT_MONO}
                    className="block text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                  >
                    Tipologías
                  </span>
                  <span
                    style={FONT_SUB}
                    className="text-sm font-semibold text-[#0B0D14]"
                  >
                    1, 2 y 3 dorms
                  </span>
                </div>
                <div className="h-7 w-px bg-[#0B0D14]/12" />
                <div>
                  <span
                    style={FONT_MONO}
                    className="block text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                  >
                    Superficie
                  </span>
                  <span
                    style={FONT_SUB}
                    className="text-sm font-semibold text-[#0B0D14]"
                  >
                    Desde 36 m²
                  </span>
                </div>
                <div className="h-7 w-px bg-[#0B0D14]/12" />
                <div>
                  <span
                    style={FONT_MONO}
                    className="block text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                  >
                    Áreas comunes
                  </span>
                  <span
                    style={FONT_SUB}
                    className="text-sm font-semibold text-[#0B0D14]"
                  >
                    7 espacios
                  </span>
                </div>
                <div className="h-7 w-px bg-[#0B0D14]/12" />
                <div>
                  <span
                    style={FONT_MONO}
                    className="block text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                  >
                    Nivel activo
                  </span>
                  <span
                    style={FONT_SUB}
                    className="text-sm font-semibold text-[#1D39F6]"
                  >
                    {activeFloor.label}
                  </span>
                </div>
              </motion.div>
            </motion.div>

            {/* Bottom architectural editorial strip */}
            <div className="relative z-10 border-t border-[#0B0D14]/10 bg-[#EAEBF2]/85 px-5 py-3.5 backdrop-blur-sm sm:px-8 lg:px-12">
              <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3">
                <p
                  style={FONT_MONO}
                  className="text-[10px] uppercase tracking-[0.16em] text-[#4A4F63] sm:text-[11px]"
                >
                  Connect Barranco · Edifica · Lima 04
                </p>
                <button
                  type="button"
                  onClick={() => navigateToSection('torre')}
                  style={FONT_MONO}
                  className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#0B0D14] transition-colors hover:text-[#1D39F6] sm:text-[11px]"
                >
                  Desliza para explorar
                  <span className="inline-block h-px w-8 bg-current" />
                </button>
              </div>
            </div>
          </section>

          {/* =============================================================== */}
          {/* SCROLL-REVEAL TWILIGHT ROOFTOP PHOTOGRAPH SHOWCASE              */}
          {/* =============================================================== */}
          <section
            ref={showcaseRef}
            className="relative bg-[#EAEBF2] px-4 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20"
          >
            <div className="mx-auto w-full max-w-[1440px]">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p
                    style={FONT_MONO}
                    className="text-[11px] uppercase tracking-[0.16em] text-[#1D39F6]"
                  >
                    Azotea panorámica · Vista referencial
                  </p>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-2 text-[clamp(1.65rem,3.6vw,3rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#0B0D14]"
                  >
                    Concreto expuesto frente al crepúsculo de la Costa Verde
                  </h2>
                </div>
                <p
                  style={FONT_BODY}
                  className="max-w-sm text-sm leading-relaxed text-[#4A4F63]"
                >
                  Piscina de borde infinito en la corona del edificio, conectada
                  al Lounge, la Sala Bar y la zona de parrillas.
                </p>
              </div>

              <motion.div
                style={{ borderRadius: frameRadius }}
                className="relative aspect-[16/10] w-full overflow-hidden border border-[#0B0D14]/12 bg-[#0B0D14] sm:aspect-[16/8.2]"
              >
                <motion.img
                  src={HERO_IMAGE}
                  alt="Piscina rooftop infinity de Connect Barranco al atardecer frente al mar"
                  style={{ scale: photoScale, y: photoY }}
                  className="h-full w-full object-cover object-center will-change-transform"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D14]/65 via-transparent to-[#0B0D14]/12"
                />
                <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 sm:inset-x-7 sm:bottom-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={FONT_MONO}
                      className="rounded-full border border-white/25 bg-[#0B0D14]/60 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-white backdrop-blur-md"
                    >
                      Piscina rooftop · Nivel 18
                    </span>
                    <span
                      style={FONT_MONO}
                      className="hidden rounded-full border border-white/25 bg-[#0B0D14]/60 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-white backdrop-blur-md sm:inline-flex"
                    >
                      Horizonte Oeste · Pacífico
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToSection('areas')}
                    data-cursor="ÁREAS"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-[#0B0D14] transition-colors hover:bg-[#1D39F6] hover:text-white"
                  >
                    <span style={FONT_SUB}>Ver las 7 áreas comunes</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            </div>
          </section>

          {/* =============================================================== */}
          {/* 02 · #torre — Obsidian #0B0D14 Interactive 3D Floor Explorer    */}
          {/* =============================================================== */}
          <section
            id="torre"
            className="relative overflow-x-clip bg-[#0B0D14] py-20 text-[#F4F5FA] sm:py-24 lg:py-28"
          >
            <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
              {/* Section header */}
              <div className="flex flex-col gap-5 border-b border-white/14 pb-8 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <span
                    style={FONT_MONO}
                    className="text-[11px] uppercase tracking-[0.18em] text-[#7B93FF]"
                  >
                    02 · Torre interactiva 3D
                  </span>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-2.5 text-[clamp(2rem,5vw,4.1rem)] font-bold leading-[0.98] tracking-[-0.03em] text-white"
                  >
                    Elige tu altura y orientación
                  </h2>
                </div>
                <p
                  style={FONT_BODY}
                  className="max-w-md text-sm leading-relaxed text-[#A8B0C8] sm:text-base"
                >
                  Selecciona un piso y gira la proyección arquitectónica según
                  tu vista favorita. El modelo responde a tu cursor y al ángulo
                  elegido.
                </p>
              </div>

              {/* Interactive Stage */}
              <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                {/* Left: Vertical floor selector pills */}
                <div className="flex flex-col gap-3 lg:col-span-3">
                  <p
                    style={FONT_MONO}
                    className="text-[10px] uppercase tracking-[0.16em] text-[#A8B0C8]"
                  >
                    Niveles destacados
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
                    {[...FLOOR_SPECS].reverse().map((floor) => {
                      const active = floor.id === activeFloor.id;
                      return (
                        <button
                          key={floor.id}
                          type="button"
                          onClick={() => setSelectedFloorId(floor.id)}
                          data-cursor="NIVEL"
                          className={`group flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all duration-200 ${
                            active
                              ? 'border-[#1D39F6] bg-[#1D39F6] text-white shadow-[0_14px_34px_rgba(29,57,246,0.34)]'
                              : 'border-white/14 bg-white/[0.03] text-[#F4F5FA] hover:border-white/35 hover:bg-white/[0.07]'
                          }`}
                        >
                          <div>
                            <span
                              style={FONT_SUB}
                              className="block text-sm font-semibold"
                            >
                              {floor.label}
                            </span>
                            <span
                              style={FONT_MONO}
                              className={`text-[10px] uppercase tracking-[0.1em] ${
                                active ? 'text-white/80' : 'text-[#A8B0C8]'
                              }`}
                            >
                              +{floor.elevationM.toFixed(1)} m
                            </span>
                          </div>
                          <span
                            style={FONT_MONO}
                            className={`text-[10px] uppercase ${
                              active ? 'text-white' : 'text-white/35'
                            }`}
                          >
                            {floor.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Orientation toggle */}
                  <div className="mt-4 border-t border-white/12 pt-5">
                    <div className="mb-2.5 flex items-center gap-2">
                      <Compass className="h-3.5 w-3.5 text-[#7B93FF]" />
                      <span
                        style={FONT_MONO}
                        className="text-[10px] uppercase tracking-[0.16em] text-[#A8B0C8]"
                      >
                        Orientación del modelo
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {ORIENTATIONS.map((orient) => {
                        const active = orient.id === activeOrientation.id;
                        return (
                          <button
                            key={orient.id}
                            type="button"
                            onClick={() => setOrientationId(orient.id)}
                            className={`rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                              active
                                ? 'border-white bg-white text-[#0B0D14]'
                                : 'border-white/16 bg-transparent text-[#C7CDE0] hover:border-white/40 hover:text-white'
                            }`}
                          >
                            <span style={FONT_SUB}>{orient.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Center: 3D Projected Tower Hologram Canvas */}
                <div className="relative h-[380px] overflow-hidden rounded-[26px] border border-white/14 bg-[#0E111B] sm:h-[480px] lg:col-span-5 lg:h-[540px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
                      backgroundSize: '26px 26px',
                    }}
                  />
                  <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
                    <span
                      style={FONT_MONO}
                      className="rounded-full border border-white/15 bg-[#0B0D14]/70 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-[#C7CDE0] backdrop-blur-sm"
                    >
                      Proyección 3D · 60fps
                    </span>
                    <span
                      style={FONT_MONO}
                      className="rounded-full border border-[#1D39F6]/60 bg-[#1D39F6]/20 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-[#B8C6FF]"
                    >
                      {activeOrientation.compass}
                    </span>
                  </div>

                  <TowerCanvas3D
                    activeFloorLevel={activeFloor.level}
                    orientation={activeOrientation}
                    theme="dark"
                    scrollBias={0.18}
                    showFloorTag={true}
                    labelText={activeFloor.label}
                    elevationText={`Cota +${activeFloor.elevationM.toFixed(1)} m`}
                  />

                  <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex items-center justify-between gap-2">
                    <span
                      style={FONT_MONO}
                      className="text-[10px] uppercase tracking-[0.12em] text-white/55"
                    >
                      Mueve el cursor para rotar
                    </span>
                    <span
                      style={FONT_MONO}
                      className="text-[10px] uppercase tracking-[0.12em] text-[#9BAEFF]"
                    >
                      {activeFloor.shortLabel} / 18
                    </span>
                  </div>
                </div>

                {/* Right: Dynamic Floor Specification Readout */}
                <div className="rounded-[24px] border border-white/14 bg-white/[0.03] p-6 sm:p-7 lg:col-span-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${activeFloor.id}-${activeOrientation.id}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span
                          style={FONT_MONO}
                          className="rounded-full bg-[#1D39F6]/20 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#9BAEFF]"
                        >
                          {activeFloor.zoneTag}
                        </span>
                        <Layers className="h-4 w-4 text-[#7B93FF]" />
                      </div>

                      <h3
                        style={FONT_DISPLAY}
                        className="mt-4 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl"
                      >
                        {activeFloor.label}
                      </h3>
                      <p
                        style={FONT_SUB}
                        className="mt-1 text-sm font-medium text-[#9BAEFF]"
                      >
                        {activeFloor.unitsLabel}
                      </p>

                      <p
                        style={FONT_BODY}
                        className="mt-4 text-sm leading-relaxed text-[#C7CDE0]"
                      >
                        {activeFloor.highlight}
                      </p>

                      <div className="mt-6 grid grid-cols-2 gap-3 border-y border-white/12 py-4">
                        <div>
                          <span
                            style={FONT_MONO}
                            className="block text-[10px] uppercase tracking-[0.12em] text-[#A8B0C8]"
                          >
                            Cota referencial
                          </span>
                          <span
                            style={FONT_SUB}
                            className="mt-1 block text-lg font-semibold text-white"
                          >
                            +{activeFloor.elevationM.toFixed(1)} m
                          </span>
                        </div>
                        <div>
                          <span
                            style={FONT_MONO}
                            className="block text-[10px] uppercase tracking-[0.12em] text-[#A8B0C8]"
                          >
                            Altura libre
                          </span>
                          <span
                            style={FONT_SUB}
                            className="mt-1 block text-lg font-semibold text-white"
                          >
                            {activeFloor.ceilingM}
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 space-y-2.5 text-sm">
                        <div className="flex items-start gap-2.5">
                          <Sun className="mt-0.5 h-4 w-4 shrink-0 text-[#7B93FF]" />
                          <div>
                            <span className="font-medium text-white">
                              {activeFloor.sunsetScore}
                            </span>
                            <p className="text-xs text-[#A8B0C8]">
                              {activeOrientation.lightNote}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#7B93FF]" />
                          <div>
                            <span className="font-medium text-white">
                              {activeOrientation.label}
                            </span>
                            <p className="text-xs text-[#A8B0C8]">
                              {activeOrientation.viewNote}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            const firstKey = activeFloor.typologyKeys[0];
                            handleSwitchTypology(firstKey);
                            navigateToSection('tipologias');
                          }}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#0B0D14] transition-colors hover:bg-[#1D39F6] hover:text-white"
                        >
                          <span style={FONT_SUB}>Ver tipologías</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </section>

          {/* =============================================================== */}
          {/* 03 · #tipologias — Platinum #F4F5FA Unit Explorer & Blueprint   */}
          {/* =============================================================== */}
          <section
            id="tipologias"
            className="relative overflow-x-clip bg-[#F4F5FA] py-20 text-[#0B0D14] sm:py-24 lg:py-28"
          >
            <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
              <div className="flex flex-col gap-6 border-b border-[#0B0D14]/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <span
                    style={FONT_MONO}
                    className="text-[11px] uppercase tracking-[0.18em] text-[#1D39F6]"
                  >
                    03 · Tipologías y planos
                  </span>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-2.5 text-[clamp(2rem,5vw,4.1rem)] font-bold leading-[0.98] tracking-[-0.03em] text-[#0B0D14]"
                  >
                    Espacios pensados desde 36 m²
                  </h2>
                </div>

                {/* Typology tabs */}
                <div
                  role="tablist"
                  aria-label="Tipologías de departamento"
                  className="flex flex-wrap gap-2"
                >
                  {TYPOLOGIES.map((group) => {
                    const active = group.key === activeTypologyKey;
                    return (
                      <button
                        key={group.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSwitchTypology(group.key)}
                        className={`rounded-full border px-4 py-2.5 text-xs font-medium transition-all sm:text-sm ${
                          active
                            ? 'border-[#0B0D14] bg-[#0B0D14] text-white'
                            : 'border-[#0B0D14]/14 bg-white text-[#0B0D14] hover:border-[#1D39F6] hover:text-[#1D39F6]'
                        }`}
                      >
                        <span style={FONT_SUB}>{group.tabLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTypology.key}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
                  className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12"
                >
                  {/* Left: Blueprint & variant switcher */}
                  <div className="lg:col-span-7">
                    {/* Variant selector */}
                    <div className="mb-4 flex flex-wrap gap-2">
                      {activeTypology.variants.map((variant, idx) => {
                        const isActive = idx === activeVariantIdx;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => handleSwitchVariant(idx)}
                            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-left transition-colors ${
                              isActive
                                ? 'border-[#1D39F6] bg-[#1D39F6]/8 text-[#0B0D14]'
                                : 'border-[#0B0D14]/12 bg-white text-[#4A4F63] hover:border-[#0B0D14]/35'
                            }`}
                          >
                            <span
                              style={FONT_SUB}
                              className="text-xs font-semibold sm:text-sm"
                            >
                              {variant.name}
                            </span>
                            <span
                              style={FONT_MONO}
                              className="rounded-md bg-[#0B0D14]/6 px-1.5 py-0.5 text-[10px] text-[#0B0D14]"
                            >
                              {variant.areaM2} m²
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <ArchitecturalBlueprint
                      variant={activeVariant}
                      activeRoomId={activeRoom.id}
                      onSelectRoom={setActiveRoomId}
                    />

                    {/* Active room detail bar */}
                    <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-[#0B0D14]/12 bg-white p-4 sm:flex-row sm:items-center sm:p-5">
                      <div>
                        <p
                          style={FONT_MONO}
                          className="text-[10px] uppercase tracking-[0.14em] text-[#1D39F6]"
                        >
                          Ambiente seleccionado · {activeRoom.areaM2} m² ({activeRoom.sharePct}% del área)
                        </p>
                        <p
                          style={FONT_SUB}
                          className="mt-1 text-base font-semibold text-[#0B0D14]"
                        >
                          {activeRoom.name}
                        </p>
                        <p className="mt-0.5 text-sm text-[#4A4F63]">
                          {activeRoom.note}
                        </p>
                      </div>
                      <span
                        style={FONT_MONO}
                        className="shrink-0 text-[10px] uppercase tracking-[0.12em] text-[#4A4F63]"
                      >
                        Pulsa otro bloque para inspeccionar
                      </span>
                    </div>
                  </div>

                  {/* Right: Pricing & specs card */}
                  <div className="flex flex-col justify-between rounded-[24px] border border-[#0B0D14]/14 bg-white p-6 sm:p-8 lg:col-span-5">
                    <div>
                      <span
                        style={FONT_MONO}
                        className="text-[10px] uppercase tracking-[0.16em] text-[#4A4F63]"
                      >
                        {activeVariant.floorRange} · {activeVariant.orientation}
                      </span>
                      <h3
                        style={FONT_DISPLAY}
                        className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#0B0D14] sm:text-3xl"
                      >
                        {activeVariant.name}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#4A4F63]">
                        {activeTypology.headline}. {activeTypology.summary}
                      </p>

                      {/* Referential Dual Currency Price */}
                      <div className="mt-6 rounded-2xl bg-[#EAEBF2] p-5">
                        <span
                          style={FONT_MONO}
                          className="block text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                        >
                          Precio referencial desde
                        </span>
                        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <span
                            style={FONT_DISPLAY}
                            className="text-3xl font-bold tracking-[-0.03em] text-[#0B0D14] sm:text-4xl"
                          >
                            {formatMoney(activeVariant.pricePen, 'PEN')}
                          </span>
                          <span
                            style={FONT_MONO}
                            className="text-sm font-medium text-[#1D39F6]"
                          >
                            ≈{' '}
                            {formatMoney(
                              activeVariant.pricePen / FX_RATE_PEN_PER_USD,
                              'USD'
                            )}
                          </span>
                        </div>
                        <p
                          style={FONT_MONO}
                          className="mt-2 text-[10px] text-[#4A4F63]"
                        >
                          T.C. referencial S/ {FX_RATE_PEN_PER_USD.toFixed(2)} · No incluye estacionamiento ni depósito
                        </p>
                      </div>

                      {/* Unit metrics */}
                      <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#0B0D14]/12 pt-5">
                        <div>
                          <span
                            style={FONT_MONO}
                            className="block text-[10px] uppercase tracking-[0.1em] text-[#4A4F63]"
                          >
                            Área total
                          </span>
                          <span
                            style={FONT_SUB}
                            className="mt-1 block text-lg font-bold text-[#0B0D14]"
                          >
                            {activeVariant.areaM2} m²
                          </span>
                        </div>
                        <div>
                          <span
                            style={FONT_MONO}
                            className="block text-[10px] uppercase tracking-[0.1em] text-[#4A4F63]"
                          >
                            Terraza
                          </span>
                          <span
                            style={FONT_SUB}
                            className="mt-1 block text-lg font-bold text-[#0B0D14]"
                          >
                            {activeVariant.terraceM2} m²
                          </span>
                        </div>
                        <div>
                          <span
                            style={FONT_MONO}
                            className="block text-[10px] uppercase tracking-[0.1em] text-[#4A4F63]"
                          >
                            Baños
                          </span>
                          <span
                            style={FONT_SUB}
                            className="mt-1 block text-lg font-bold text-[#0B0D14]"
                          >
                            {activeVariant.bathrooms}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => handleLoadUnitIntoSimulator(activeVariant)}
                        data-cursor="SIMULAR"
                        className="group inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1D39F6] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#0B0D14]"
                      >
                        <Calculator className="h-4 w-4" />
                        <span style={FONT_SUB}>Simular cuota</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setInterest(
                            activeTypology.key === '1d'
                              ? '1 Dormitorio'
                              : activeTypology.key === '2d'
                                ? '2 Dormitorios'
                                : '3 Dormitorios'
                          );
                          navigateToSection('visita');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#0B0D14]/20 px-5 py-3.5 text-sm font-medium text-[#0B0D14] transition-colors hover:border-[#0B0D14]"
                      >
                        <span style={FONT_SUB}>Agendar</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* =============================================================== */}
          {/* 04 · #areas — Obsidian #0B0D14 Bento Showcase (7 Real Amenities)*/}
          {/* =============================================================== */}
          <section
            id="areas"
            className="relative overflow-x-clip bg-[#0B0D14] py-20 text-[#F4F5FA] sm:py-24 lg:py-28"
          >
            <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
              <div className="flex flex-col gap-5 border-b border-white/14 pb-8 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <span
                    style={FONT_MONO}
                    className="text-[11px] uppercase tracking-[0.18em] text-[#7B93FF]"
                  >
                    04 · Áreas comunes
                  </span>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-2.5 text-[clamp(2rem,5vw,4.1rem)] font-bold leading-[0.98] tracking-[-0.03em] text-white"
                  >
                    Siete espacios reales para compartir
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#A8B0C8] sm:text-base">
                  Del Lobby en Av. Grau a la Piscina rooftop en el último nivel:
                  cada ambiente extiende tu departamento hacia la vida social de
                  Barranco.
                </p>
              </div>

              {/* Bento grid showcasing all 7 real amenities — zero orphan cells */}
              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {AMENITIES.map((item) => {
                  const isActive = item.id === activeAmenity.id;
                  const isFeatured = Boolean(item.featured);
                  const isWideBottom =
                    item.id === 'game-zone' || item.id === 'laundry';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveAmenityId(item.id)}
                      data-cursor="VER"
                      className={`group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-[22px] border p-5 text-left transition-all duration-300 sm:p-6 ${
                        isFeatured
                          ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2 lg:min-h-[436px]'
                          : isWideBottom
                            ? 'lg:col-span-2 lg:min-h-[196px]'
                            : ''
                      } ${
                        isActive
                          ? 'border-[#1D39F6] ring-1 ring-[#1D39F6]/60'
                          : 'border-white/14 hover:border-white/35'
                      } ${isFeatured ? 'bg-[#0E1220]' : 'bg-white/[0.035] hover:bg-white/[0.065]'}`}
                    >
                      {isFeatured && (
                        <>
                          <img
                            src={HERO_IMAGE}
                            alt="Piscina rooftop en Connect Barranco"
                            className="absolute inset-0 h-full w-full object-cover object-right transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#0B0D14]/92 via-[#0B0D14]/38 to-[#0B0D14]/25"
                          />
                        </>
                      )}

                      {!isFeatured && isActive && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#1D39F6]/30 blur-3xl"
                        />
                      )}

                      <div className="relative z-10 flex items-start justify-between gap-3">
                        <span
                          style={FONT_MONO}
                          className={`rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] ${
                            isActive
                              ? 'border-[#1D39F6] bg-[#1D39F6] text-white'
                              : 'border-white/20 bg-[#0B0D14]/55 text-white/80'
                          }`}
                        >
                          {item.index} · {item.category}
                        </span>
                        <span
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                            isActive
                              ? 'border-white/30 bg-white text-[#0B0D14]'
                              : 'border-white/16 bg-white/5 text-[#9BAEFF] group-hover:border-[#1D39F6] group-hover:bg-[#1D39F6] group-hover:text-white'
                          }`}
                        >
                          {renderAmenityIcon(item.iconName, 'h-4 w-4')}
                        </span>
                      </div>

                      <div className="relative z-10 mt-8">
                        <span
                          style={FONT_MONO}
                          className="text-[10px] uppercase tracking-[0.12em] text-[#B8C2E0]"
                        >
                          {item.level}
                        </span>
                        <h3
                          style={FONT_DISPLAY}
                          className={`mt-1 font-bold tracking-[-0.02em] text-white ${
                            isFeatured
                              ? 'text-3xl sm:text-4xl'
                              : 'text-xl sm:text-2xl'
                          }`}
                        >
                          {item.name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#D0D6EA]">
                          {item.tagline}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Amenity Detail Bar */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeAmenity.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                  className="mt-6 grid grid-cols-1 gap-6 rounded-[24px] border border-white/14 bg-white/[0.04] p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
                >
                  <div className="lg:col-span-6">
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        style={FONT_MONO}
                        className="text-[11px] uppercase tracking-[0.14em] text-[#7B93FF]"
                      >
                        Ficha activa · {activeAmenity.index} / 07
                      </span>
                      <span className="h-1 w-1 rounded-full bg-white/30" />
                      <span
                        style={FONT_MONO}
                        className="text-[11px] text-[#B8C2E0]"
                      >
                        Horario ref. {activeAmenity.schedule}
                      </span>
                    </div>
                    <h3
                      style={FONT_DISPLAY}
                      className="mt-2 text-2xl font-bold text-white sm:text-3xl"
                    >
                      {activeAmenity.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#C7CDE0] sm:text-base">
                      {activeAmenity.description}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:col-span-6">
                    {activeAmenity.highlights.map((hl) => (
                      <div
                        key={hl}
                        className="flex items-start gap-2 rounded-2xl border border-white/12 bg-[#0B0D14]/60 p-3.5"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#7B93FF]" />
                        <span className="text-xs leading-snug text-[#F4F5FA]">
                          {hl}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* =============================================================== */}
          {/* 05 · #hipotecario — Lavender #EAEBF2 Real Mortgage Simulator    */}
          {/* =============================================================== */}
          <section
            id="hipotecario"
            className="relative overflow-x-clip bg-[#EAEBF2] py-20 text-[#0B0D14] sm:py-24 lg:py-28"
          >
            <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
              <div className="flex flex-col gap-5 border-b border-[#0B0D14]/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <span
                    style={FONT_MONO}
                    className="text-[11px] uppercase tracking-[0.18em] text-[#1D39F6]"
                  >
                    05 · Simulador hipotecario referencial
                  </span>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-2.5 text-[clamp(2rem,5vw,4.1rem)] font-bold leading-[0.98] tracking-[-0.03em] text-[#0B0D14]"
                  >
                    Calcula tu cuota mensual
                  </h2>
                </div>

                {/* Currency toggle PEN <-> USD */}
                <div className="inline-flex w-fit items-center rounded-full border border-[#0B0D14]/16 bg-white p-1">
                  {(['PEN', 'USD'] as const).map((curr) => {
                    const active = currency === curr;
                    return (
                      <button
                        key={curr}
                        type="button"
                        onClick={() => setCurrency(curr)}
                        className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#1D39F6] text-white'
                            : 'text-[#0B0D14] hover:text-[#1D39F6]'
                        }`}
                      >
                        <span style={FONT_MONO}>
                          {curr === 'PEN' ? 'PEN S/' : 'USD $'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Loaded unit feedback chip */}
              <AnimatePresence>
                {simFlash && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="mt-6 flex items-center gap-2 rounded-full border border-[#1D39F6]/30 bg-[#1D39F6]/10 px-4 py-2 text-xs font-medium text-[#1D39F6] sm:w-fit"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span style={FONT_SUB}>
                      Unidad cargada desde tipologías: {simUnitLabel}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Left Controls */}
                <div className="space-y-6 rounded-[24px] border border-[#0B0D14]/12 bg-white p-6 sm:p-8 lg:col-span-6">
                  {/* Unit selector */}
                  <div>
                    <label
                      htmlFor="cb-unit-select"
                      style={FONT_MONO}
                      className="block text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                    >
                      Departamento seleccionado
                    </label>
                    <select
                      id="cb-unit-select"
                      value={simUnitLabel}
                      onChange={(e) => {
                        const chosen = allUnitOptions.find(
                          (u) => u.label === e.target.value
                        );
                        if (chosen) {
                          setSimUnitLabel(chosen.label);
                          setSimPricePen(chosen.pricePen);
                          setSimUnitArea(chosen.areaM2);
                        }
                      }}
                      className="mt-2 w-full rounded-xl border border-[#0B0D14]/16 bg-[#F4F5FA] px-4 py-3 text-sm font-medium text-[#0B0D14] outline-none transition-colors focus:border-[#1D39F6]"
                    >
                      {allUnitOptions.map((opt) => (
                        <option key={opt.id} value={opt.label}>
                          {opt.label} —{' '}
                          {formatMoney(
                            currency === 'PEN'
                              ? opt.pricePen
                              : opt.pricePen / FX_RATE_PEN_PER_USD,
                            currency
                          )}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Bank selector */}
                  <div>
                    <span
                      style={FONT_MONO}
                      className="block text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                    >
                      Entidad financiera (TEA referencial)
                    </span>
                    <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {BANKS.map((bank) => {
                        const active = bank.id === activeBank.id;
                        return (
                          <button
                            key={bank.id}
                            type="button"
                            onClick={() => setSelectedBankId(bank.id)}
                            className={`rounded-xl border px-3 py-3 text-left transition-all ${
                              active
                                ? 'border-[#1D39F6] bg-[#1D39F6] text-white'
                                : 'border-[#0B0D14]/14 bg-[#F4F5FA] text-[#0B0D14] hover:border-[#1D39F6]'
                            }`}
                          >
                            <span
                              style={FONT_SUB}
                              className="block text-sm font-semibold"
                            >
                              {bank.shortName}
                            </span>
                            <span
                              style={FONT_MONO}
                              className={`text-[11px] ${
                                active ? 'text-white/85' : 'text-[#4A4F63]'
                              }`}
                            >
                              {bank.teaPct.toFixed(2)}%
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Down payment slider 10% - 30% */}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="cb-down-slider"
                        style={FONT_MONO}
                        className="text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                      >
                        Cuota inicial (10% – 30%)
                      </label>
                      <span
                        style={FONT_SUB}
                        className="text-sm font-bold text-[#0B0D14]"
                      >
                        {downPaymentPct}% ·{' '}
                        {formatMoney(mortgage.downPayment, currency)}
                      </span>
                    </div>
                    <input
                      id="cb-down-slider"
                      type="range"
                      min={10}
                      max={30}
                      step={1}
                      value={downPaymentPct}
                      onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                      className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-[#EAEBF2] accent-[#1D39F6]"
                    />
                    <div
                      style={FONT_MONO}
                      className="mt-1.5 flex justify-between text-[10px] text-[#4A4F63]"
                    >
                      <span>10%</span>
                      <span>20%</span>
                      <span>30%</span>
                    </div>
                  </div>

                  {/* Term slider 10 - 25 years */}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="cb-term-slider"
                        style={FONT_MONO}
                        className="text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                      >
                        Plazo del crédito (10 – 25 años)
                      </label>
                      <span
                        style={FONT_SUB}
                        className="text-sm font-bold text-[#0B0D14]"
                      >
                        {termYears} años ({mortgage.months} cuotas)
                      </span>
                    </div>
                    <input
                      id="cb-term-slider"
                      type="range"
                      min={10}
                      max={25}
                      step={1}
                      value={termYears}
                      onChange={(e) => setTermYears(Number(e.target.value))}
                      className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-[#EAEBF2] accent-[#1D39F6]"
                    />
                    <div
                      style={FONT_MONO}
                      className="mt-1.5 flex justify-between text-[10px] text-[#4A4F63]"
                    >
                      <span>10 años</span>
                      <span>18 años</span>
                      <span>25 años</span>
                    </div>
                  </div>

                  <p className="rounded-xl bg-[#F4F5FA] p-3.5 text-xs leading-relaxed text-[#4A4F63]">
                    <strong className="font-semibold text-[#0B0D14]">
                      Cálculo estrictamente referencial:
                    </strong>{' '}
                    conversión real de TEA ({activeBank.teaPct.toFixed(2)}%) a
                    TEM ({mortgage.temPct.toFixed(3)}%). No incluye seguros de
                    desgravamen, inmueble ni gastos notariales. T.C. referencial
                    S/ {FX_RATE_PEN_PER_USD.toFixed(2)}.
                  </p>
                </div>

                {/* Right Live Result Panel */}
                <div className="flex flex-col justify-between rounded-[24px] bg-[#0B0D14] p-6 text-[#F4F5FA] sm:p-8 lg:col-span-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        style={FONT_MONO}
                        className="text-[10px] uppercase tracking-[0.16em] text-[#9BAEFF]"
                      >
                        Cuota mensual referencial · {activeBank.name}
                      </span>
                      <span
                        style={FONT_MONO}
                        className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] text-white/80"
                      >
                        TEA {activeBank.teaPct.toFixed(2)}%
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-baseline gap-3">
                      <p
                        style={FONT_DISPLAY}
                        className="text-[clamp(2.4rem,6vw,4.35rem)] font-bold leading-none tracking-[-0.04em] text-white"
                      >
                        {formatMoney(mortgage.monthlyPayment, currency)}
                      </p>
                      <span
                        style={FONT_MONO}
                        className="text-xs uppercase tracking-[0.14em] text-[#9BAEFF]"
                      >
                        / mes ref.
                      </span>
                    </div>

                    {/* Stacked composition bar */}
                    <div className="mt-7">
                      <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          style={{ width: `${downSharePct}%` }}
                          className="h-full bg-[#FFFFFF] transition-all duration-300"
                        />
                        <div
                          style={{ width: `${principalSharePct}%` }}
                          className="h-full bg-[#1D39F6] transition-all duration-300"
                        />
                        <div
                          style={{ width: `${interestSharePct}%` }}
                          className="h-full bg-[#52629E] transition-all duration-300"
                        />
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-[#C7CDE0]">
                            <span className="h-2 w-2 rounded-full bg-white" />
                            Inicial
                          </span>
                          <p
                            style={FONT_SUB}
                            className="mt-0.5 font-semibold text-white"
                          >
                            {formatMoney(mortgage.downPayment, currency)}
                          </p>
                        </div>
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-[#C7CDE0]">
                            <span className="h-2 w-2 rounded-full bg-[#1D39F6]" />
                            Financiado
                          </span>
                          <p
                            style={FONT_SUB}
                            className="mt-0.5 font-semibold text-white"
                          >
                            {formatMoney(mortgage.principal, currency)}
                          </p>
                        </div>
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-[#C7CDE0]">
                            <span className="h-2 w-2 rounded-full bg-[#52629E]" />
                            Intereses ref.
                          </span>
                          <p
                            style={FONT_SUB}
                            className="mt-0.5 font-semibold text-white"
                          >
                            {formatMoney(mortgage.totalInterest, currency)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Bank quick comparison */}
                    <div className="mt-7 border-t border-white/12 pt-5">
                      <p
                        style={FONT_MONO}
                        className="mb-3 text-[10px] uppercase tracking-[0.14em] text-[#A8B0C8]"
                      >
                        Comparativa rápida con los mismos parámetros
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {BANKS.map((bank) => {
                          const cmp = calcMortgage(
                            simPriceCurrent,
                            downPaymentPct,
                            bank.teaPct,
                            termYears
                          );
                          const isCurrent = bank.id === activeBank.id;
                          return (
                            <button
                              key={bank.id}
                              type="button"
                              onClick={() => setSelectedBankId(bank.id)}
                              className={`rounded-xl border p-2.5 text-left transition-colors ${
                                isCurrent
                                  ? 'border-[#1D39F6] bg-[#1D39F6]/20'
                                  : 'border-white/10 bg-white/[0.03] hover:border-white/30'
                              }`}
                            >
                              <span
                                style={FONT_MONO}
                                className="block text-[10px] text-[#A8B0C8]"
                              >
                                {bank.shortName} · {bank.teaPct.toFixed(2)}%
                              </span>
                              <span
                                style={FONT_SUB}
                                className="mt-0.5 block text-xs font-semibold text-white"
                              >
                                {formatMoney(cmp.monthlyPayment, currency)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Income reference + CTA */}
                  <div className="mt-7 flex flex-col justify-between gap-4 border-t border-white/12 pt-5 sm:flex-row sm:items-center">
                    <div>
                      <span
                        style={FONT_MONO}
                        className="block text-[10px] uppercase tracking-[0.12em] text-[#A8B0C8]"
                      >
                        Ingreso neto familiar sugerido (35%)
                      </span>
                      <span
                        style={FONT_SUB}
                        className="text-base font-bold text-white"
                      >
                        {formatMoney(mortgage.suggestedIncome, currency)} / mes
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleAttachSimulationToVisit}
                      data-cursor="ENVIAR"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1D39F6] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#0B0D14]"
                    >
                      <span style={FONT_SUB}>Agendar con esta simulación</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =============================================================== */}
          {/* 06 · #visita — Sales Gallery Visit Scheduler                    */}
          {/* =============================================================== */}
          <section
            id="visita"
            className="relative overflow-x-clip bg-[#F4F5FA] py-20 text-[#0B0D14] sm:py-24 lg:py-28"
          >
            <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left Column: Sales Gallery Details */}
                <div className="lg:col-span-5">
                  <span
                    style={FONT_MONO}
                    className="text-[11px] uppercase tracking-[0.18em] text-[#1D39F6]"
                  >
                    06 · Sala de ventas
                  </span>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-2.5 text-[clamp(2rem,4.8vw,3.9rem)] font-bold leading-[0.98] tracking-[-0.03em] text-[#0B0D14]"
                  >
                    Coordina tu visita en Barranco
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#4A4F63] sm:text-base">
                    Te esperamos en la sala de ventas para revisar planos a
                    escala, acabados reales y financiamiento disponible según tu
                    tipología.
                  </p>

                  <div className="mt-8 space-y-4 border-t border-[#0B0D14]/12 pt-6">
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1D39F6] text-white">
                        <MapPin className="h-4 w-4" />
                      </span>
                      <div>
                        <p
                          style={FONT_MONO}
                          className="text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                        >
                          Dirección del proyecto
                        </p>
                        <p
                          style={FONT_SUB}
                          className="text-base font-semibold text-[#0B0D14]"
                        >
                          Av. Almirante Grau 1350, Barranco, Lima
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#0B0D14]/14 bg-white text-[#0B0D14]">
                        <Clock className="h-4 w-4" />
                      </span>
                      <div>
                        <p
                          style={FONT_MONO}
                          className="text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                        >
                          Horario de atención referencial
                        </p>
                        <p
                          style={FONT_SUB}
                          className="text-base font-semibold text-[#0B0D14]"
                        >
                          Lunes a domingo · 10:00 a.m. – 7:00 p.m.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Neighborhood context */}
                  <div className="mt-8 rounded-[20px] border border-[#0B0D14]/12 bg-[#EAEBF2] p-5">
                    <p
                      style={FONT_MONO}
                      className="text-[10px] uppercase tracking-[0.14em] text-[#1D39F6]"
                    >
                      Entorno Barranco
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                      {[
                        'Malecón de Barranco',
                        'Bajada de Baños',
                        'Ciclovía Av. Grau',
                        'Café y galerías locales',
                      ].map((place) => (
                        <div
                          key={place}
                          className="flex items-center gap-2 text-[#0B0D14]"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#1D39F6]" />
                          <span className="text-xs font-medium sm:text-sm">
                            {place}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Attached simulation badge */}
                  {attachedSim && (
                    <div className="mt-5 rounded-2xl border border-[#1D39F6]/30 bg-white p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p
                            style={FONT_MONO}
                            className="text-[10px] uppercase tracking-[0.14em] text-[#1D39F6]"
                          >
                            Simulación adjunta
                          </p>
                          <p
                            style={FONT_SUB}
                            className="mt-1 text-sm font-semibold text-[#0B0D14]"
                          >
                            {attachedSim.unitName}
                          </p>
                          <p
                            style={FONT_MONO}
                            className="mt-0.5 text-[11px] text-[#4A4F63]"
                          >
                            {attachedSim.bankName} · Inicial{' '}
                            {attachedSim.downPaymentPct}% ·{' '}
                            {attachedSim.termYears} años ·{' '}
                            {formatMoney(
                              attachedSim.monthlyPayment,
                              attachedSim.currency
                            )}
                            /mes
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setAttachedSim(null)}
                          className="rounded-full p-1 text-[#4A4F63] hover:bg-[#EAEBF2] hover:text-[#0B0D14]"
                          aria-label="Quitar simulación adjunta"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Scheduler Form or Confirmation */}
                <div className="rounded-[26px] border border-[#0B0D14]/14 bg-white p-6 shadow-[0_20px_50px_rgba(11,13,20,0.04)] sm:p-8 lg:col-span-7">
                  <AnimatePresence mode="wait">
                    {!submitted ? (
                      <motion.form
                        key="form"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                        onSubmit={handleSubmitVisit}
                        noValidate
                        className="space-y-5"
                      >
                        {/* Modality toggle */}
                        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#EAEBF2] p-1.5">
                          {(
                            [
                              ['presencial', 'Presencial en sala'],
                              ['videollamada', 'Videollamada guiada'],
                            ] as const
                          ).map(([value, label]) => {
                            const active = modality === value;
                            return (
                              <button
                                key={value}
                                type="button"
                                onClick={() => setModality(value)}
                                className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                                  active
                                    ? 'bg-[#0B0D14] text-white'
                                    : 'text-[#0B0D14] hover:text-[#1D39F6]'
                                }`}
                              >
                                <span style={FONT_SUB}>{label}</span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="cb-name"
                              style={FONT_MONO}
                              className="block text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                            >
                              Nombre y apellido *
                            </label>
                            <input
                              id="cb-name"
                              type="text"
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              placeholder="Ej. Valeria Paredes"
                              className="mt-1.5 w-full rounded-xl border border-[#0B0D14]/15 bg-[#F4F5FA] px-4 py-3 text-sm text-[#0B0D14] outline-none transition-colors focus:border-[#1D39F6] focus:bg-white"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="cb-phone"
                              style={FONT_MONO}
                              className="block text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                            >
                              Celular / WhatsApp *
                            </label>
                            <input
                              id="cb-phone"
                              type="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="Ej. 994 123 456"
                              className="mt-1.5 w-full rounded-xl border border-[#0B0D14]/15 bg-[#F4F5FA] px-4 py-3 text-sm text-[#0B0D14] outline-none transition-colors focus:border-[#1D39F6] focus:bg-white"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="cb-email"
                              style={FONT_MONO}
                              className="block text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                            >
                              Correo electrónico *
                            </label>
                            <input
                              id="cb-email"
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="valeria@ejemplo.pe"
                              className="mt-1.5 w-full rounded-xl border border-[#0B0D14]/15 bg-[#F4F5FA] px-4 py-3 text-sm text-[#0B0D14] outline-none transition-colors focus:border-[#1D39F6] focus:bg-white"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="cb-interest"
                              style={FONT_MONO}
                              className="block text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                            >
                              Me interesa
                            </label>
                            <select
                              id="cb-interest"
                              value={interest}
                              onChange={(e) => setInterest(e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-[#0B0D14]/15 bg-[#F4F5FA] px-4 py-3 text-sm text-[#0B0D14] outline-none transition-colors focus:border-[#1D39F6] focus:bg-white"
                            >
                              {INTEREST_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Day selection */}
                        <div>
                          <span
                            style={FONT_MONO}
                            className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                          >
                            <Calendar className="h-3.5 w-3.5 text-[#1D39F6]" />
                            Día preferido
                          </span>
                          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {VISIT_DAYS.map((day) => {
                              const active = day === visitDay;
                              return (
                                <button
                                  key={day}
                                  type="button"
                                  onClick={() => setVisitDay(day)}
                                  className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${
                                    active
                                      ? 'border-[#1D39F6] bg-[#1D39F6] text-white'
                                      : 'border-[#0B0D14]/14 bg-[#F4F5FA] text-[#0B0D14] hover:border-[#1D39F6]'
                                  }`}
                                >
                                  {day}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Time selection */}
                        <div>
                          <span
                            style={FONT_MONO}
                            className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                          >
                            <Clock className="h-3.5 w-3.5 text-[#1D39F6]" />
                            Horario preferido
                          </span>
                          <div className="mt-2 grid grid-cols-4 gap-2">
                            {VISIT_TIMES.map((timeSlot) => {
                              const active = timeSlot === visitTime;
                              return (
                                <button
                                  key={timeSlot}
                                  type="button"
                                  onClick={() => setVisitTime(timeSlot)}
                                  className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors ${
                                    active
                                      ? 'border-[#0B0D14] bg-[#0B0D14] text-white'
                                      : 'border-[#0B0D14]/14 bg-[#F4F5FA] text-[#0B0D14] hover:border-[#0B0D14]'
                                  }`}
                                >
                                  <span style={FONT_MONO}>{timeSlot}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="cb-notes"
                            style={FONT_MONO}
                            className="block text-[10px] uppercase tracking-[0.14em] text-[#4A4F63]"
                          >
                            Comentario opcional
                          </label>
                          <textarea
                            id="cb-notes"
                            rows={2}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Ej. Quisiera consultar estacionamientos y pisos con vista al mar."
                            className="mt-1.5 w-full resize-none rounded-xl border border-[#0B0D14]/15 bg-[#F4F5FA] px-4 py-3 text-sm text-[#0B0D14] outline-none transition-colors focus:border-[#1D39F6] focus:bg-white"
                          />
                        </div>

                        {formError && (
                          <p
                            role="alert"
                            className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
                          >
                            {formError}
                          </p>
                        )}

                        <button
                          type="submit"
                          data-cursor="CONFIRMAR"
                          className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1D39F6] px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#0B0D14]"
                        >
                          <span style={FONT_SUB}>Confirmar solicitud de visita</span>
                          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </button>
                      </motion.form>
                    ) : (
                      <motion.div
                        key="confirmation"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
                        className="flex flex-col justify-between gap-6"
                      >
                        <div>
                          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#1D39F6] text-white">
                            <Check className="h-6 w-6" />
                          </div>
                          <p
                            style={FONT_MONO}
                            className="mt-4 text-[11px] uppercase tracking-[0.16em] text-[#1D39F6]"
                          >
                            Solicitud registrada (demo interactiva)
                          </p>
                          <h3
                            style={FONT_DISPLAY}
                            className="mt-1.5 text-2xl font-bold text-[#0B0D14] sm:text-3xl"
                          >
                            Tu visita quedó lista, {fullName.trim().split(' ')[0]}
                          </h3>
                          <p className="mt-2 text-sm text-[#4A4F63]">
                            Usa este código de referencia al llegar a la sala de
                            ventas o compartir la información por correo o
                            WhatsApp.
                          </p>

                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0B0D14] p-5 text-white">
                            <div>
                              <span
                                style={FONT_MONO}
                                className="block text-[10px] uppercase tracking-[0.14em] text-[#9BAEFF]"
                              >
                                Código de confirmación
                              </span>
                              <span
                                style={FONT_MONO}
                                className="mt-1 block text-2xl font-bold tracking-[0.08em]"
                              >
                                {VISIT_CONFIRMATION_CODE}
                              </span>
                            </div>
                            <span
                              style={FONT_MONO}
                              className="rounded-full border border-white/20 px-3 py-1 text-[10px] uppercase tracking-[0.12em]"
                            >
                              {visitDay} · {visitTime}
                            </span>
                          </div>

                          <pre
                            style={FONT_MONO}
                            className="mt-4 whitespace-pre-wrap rounded-2xl border border-[#0B0D14]/12 bg-[#F4F5FA] p-4 text-[11px] leading-relaxed text-[#0B0D14]"
                          >
                            {buildSummaryText()}
                          </pre>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                          <button
                            type="button"
                            onClick={handleCopySummary}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1D39F6] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B0D14]"
                          >
                            {copiedSummary ? (
                              <>
                                <Check className="h-4 w-4" />
                                <span style={FONT_SUB}>¡Resumen copiado!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-4 w-4" />
                                <span style={FONT_SUB}>Copiar resumen</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSubmitted(false)}
                            className="inline-flex items-center justify-center rounded-full border border-[#0B0D14]/20 px-5 py-3.5 text-sm font-medium text-[#0B0D14] transition-colors hover:border-[#0B0D14]"
                          >
                            <span style={FONT_SUB}>Editar datos</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* ================================================================= */}
        {/* OBSIDIAN #0B0D14 FOOTER (pb-28 clearance for ShowcaseFloatingBar) */}
        {/* ================================================================= */}
        <footer className="relative overflow-x-clip bg-[#0B0D14] pb-28 pt-16 text-[#F4F5FA] sm:pt-20">
          <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
            {/* Top footer grid */}
            <div className="grid grid-cols-1 gap-10 border-b border-white/12 pb-12 sm:grid-cols-2 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p
                  style={FONT_MONO}
                  className="text-[11px] uppercase tracking-[0.16em] text-[#7B93FF]"
                >
                  Edifica · Proyecto en Barranco
                </p>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#A8B0C8]">
                  Av. Almirante Grau 1350, Barranco, Lima. Departamentos de 1, 2
                  y 3 dormitorios desde 36 m² con Piscina rooftop, Sala Bar,
                  Game Zone, Gimnasio, Grill &amp; Lounge, Lobby y Laundry Room.
                </p>
              </div>

              <div className="lg:col-span-3">
                <p
                  style={FONT_MONO}
                  className="text-[10px] uppercase tracking-[0.16em] text-white/50"
                >
                  Navegación
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {MENU_SECTIONS.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => navigateToSection(s.id)}
                        className="text-[#C7CDE0] transition-colors hover:text-[#7B93FF]"
                      >
                        {s.index} · {s.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-4">
                <p
                  style={FONT_MONO}
                  className="text-[10px] uppercase tracking-[0.16em] text-white/50"
                >
                  Sala de ventas
                </p>
                <p
                  style={FONT_SUB}
                  className="mt-3 text-base font-semibold text-white"
                >
                  Av. Almirante Grau 1350
                </p>
                <p className="text-sm text-[#A8B0C8]">Barranco, Lima — Perú</p>
                <button
                  type="button"
                  onClick={() => navigateToSection('visita')}
                  className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#1D39F6] hover:bg-[#1D39F6]"
                >
                  <span style={FONT_SUB}>Agendar visita</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Monumental wordmark */}
            <div className="py-8 sm:py-12">
              <p
                style={FONT_DISPLAY}
                className="select-none text-[clamp(2.8rem,12.5vw,10.5rem)] font-bold leading-[0.86] tracking-[-0.05em] text-white/[0.92]"
              >
                CONNECT<span className="text-[#1D39F6]">.</span>
              </p>
            </div>

            {/* Legal / reference note */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-5 text-[11px] text-[#9BA3BC]">
              <p style={FONT_MONO}>
                Connect Barranco · Edifica — Experiencia interactiva de referencia
              </p>
              <p style={FONT_MONO}>
                Precios, cuotas y TEA mostrados son referenciales
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default ConnectBarrancoSite;
