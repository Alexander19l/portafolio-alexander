'use client';

import React, { useState, useEffect, useId, useRef } from 'react';
import {
  MotionConfig,
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
} from 'framer-motion';
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  ArrowDownRight,
  Check,
  Copy,
  Menu,
  X,
  Maximize2,
  Compass,
} from 'lucide-react';

type Typology = 'Multifamiliar' | 'Casas de Playa' | 'Comercial' | 'Urbano';
type FilterOption = 'Todos' | Typology;
type ZoneOption =
  | 'Miraflores'
  | 'San Isidro'
  | 'Barranco'
  | 'Asia / Sur'
  | 'La Molina'
  | 'Otro';
type DrawingView = 'planta' | 'elevacion';

interface ProjectSpec {
  label: string;
  value: string;
}

interface ArchProject {
  id: string;
  code: string;
  title: string;
  typology: Typology;
  location: string;
  zone: ZoneOption;
  year: string;
  areaM2: number;
  siteAreaM2: number;
  materiality: string;
  system: string;
  levels: string;
  orientation: string;
  status: string;
  scaleLabel: string;
  datumHeight: string;
  datumTicks: readonly [string, string, string];
  brief: string;
  notes: readonly [string, string, string];
  specs: readonly ProjectSpec[];
}

interface FeaturedHeroMeta {
  slot: string;
  projectId: string;
  objectPosition: string;
  zoom: number;
  reticleX: number;
  reticleY: number;
  needlePercent: number;
  axisCode: string;
  elevationReadout: string;
}

interface DossierConfirmation {
  referenceId: string;
  typology: Typology;
  zone: ZoneOption;
  areaM2: number;
  targetYear: string;
  contactName: string;
  contactEmail: string;
  notes: string;
  estimatedMonths: string;
}

const ARCH_EASE = [0.22, 1, 0.36, 1] as const;

const FILTER_TABS: readonly FilterOption[] = [
  'Todos',
  'Multifamiliar',
  'Casas de Playa',
  'Comercial',
  'Urbano',
];

const TYPOLOGY_OPTIONS: readonly Typology[] = [
  'Multifamiliar',
  'Casas de Playa',
  'Comercial',
  'Urbano',
];

const ZONE_OPTIONS: readonly ZoneOption[] = [
  'Miraflores',
  'San Isidro',
  'Barranco',
  'Asia / Sur',
  'La Molina',
  'Otro',
];

const TARGET_YEARS: readonly string[] = ['2027', '2028', '2029', '2030'];

const NAV_LINKS = [
  { href: '#obras', label: 'Obras', index: '01' },
  { href: '#estudio', label: 'Estudio', index: '02' },
  { href: '#encargo', label: 'Encargo', index: '03' },
] as const;

const STUDIO_STATS = [
  {
    value: '25+',
    label: 'años de oficio',
    detail: 'Práctica continua en Miraflores desde el año 2000.',
    code: 'IND-01',
  },
  {
    value: '110k+',
    label: 'm² proyectados',
    detail: 'Vivienda colectiva, costa sur y arquitectura comercial.',
    code: 'IND-02',
  },
  {
    value: '38',
    label: 'obras ejecutadas',
    detail: 'Dirección integral desde la cabida hasta la entrega.',
    code: 'IND-03',
  },
  {
    value: 'Lima & Sur',
    label: 'ámbito operativo',
    detail: 'Miraflores, San Isidro, Barranco, Surquillo y Asia.',
    code: 'IND-04',
  },
] as const;

const TIMELINE_MILESTONES = [
  {
    year: '2000',
    tag: 'FASE 01',
    title: 'Fundación en Miraflores',
    detail:
      'Apertura del taller en Calle Alcanfores con foco en vivienda unifamiliar entre medianeras.',
  },
  {
    year: '2006',
    tag: 'FASE 02',
    title: 'Costa Sur y concreto visto',
    detail:
      'Primeras residencias escalonadas en Punta Hermosa con encofrado fenólico y cedro tratado.',
  },
  {
    year: '2013',
    tag: 'FASE 03',
    title: 'Consolidación multifamiliar',
    detail:
      'Edificios residenciales de mediana altura sobre corredores arborizados de Miraflores y Barranco.',
  },
  {
    year: '2019',
    tag: 'FASE 04',
    title: 'Coordinación integral BIM',
    detail:
      'Modelos federados paramétricos para eliminar interferencias estructurales antes de excavar.',
  },
  {
    year: '2026',
    tag: 'FASE 05',
    title: 'Legado y escala cívica',
    detail:
      'Más de 110,000 m² proyectados entre costa, vivienda colectiva, oficinas y galerías urbanas.',
  },
] as const;

const METHODOLOGY_ITEMS = [
  {
    code: 'M-01',
    title: 'Coordinación BIM',
    summary:
      'Desarrollo tridimensional paramétrico desde el anteproyecto para detectar interferencias entre estructuras, sanitarias y mecánicas antes de excavar.',
    specs: [
      'Modelo IFC federado',
      'Metrados por partida',
      'Control de versiones en obra',
    ],
  },
  {
    code: 'M-02',
    title: 'Eficiencia térmica costera',
    summary:
      'Estrategias pasivas calibradas para la humedad y radiación de Lima: aleros profundos, ventilación cruzada orientada al suroeste e inercia térmica equilibrada.',
    specs: [
      'Estudio solar por equinoccio',
      'Celosías y parasoles ventilados',
      'Aislamiento en cubiertas expuestas',
    ],
  },
  {
    code: 'M-03',
    title: 'Concreto visto y durabilidad',
    summary:
      'Modulación estricta de encofrados fenólicos, bruñas alineadas con vanos y dosificaciones con aditivos anticorrosivos pensadas para resistir la brisa marina.',
    specs: [
      'Aditivo inhibidor de cloruros',
      'Juntas modulares 1.22 × 2.44 m',
      'Mantenimiento mínimo a largo plazo',
    ],
  },
] as const;

const WORKFLOW_STAGES = [
  { step: '01', name: 'Cabida normativa', weeks: '2–3 sem.' },
  { step: '02', name: 'Anteproyecto', weeks: '5–8 sem.' },
  { step: '03', name: 'Proyecto ejecutivo BIM', weeks: '10–14 sem.' },
  { step: '04', name: 'Supervisión arquitectónica', weeks: 'Durante obra' },
] as const;

const PROJECTS: readonly ArchProject[] = [
  {
    id: 'punta-hermosa-iv',
    code: 'OBR-01',
    title: 'Casa Punta Hermosa IV',
    typology: 'Casas de Playa',
    location: 'Punta Hermosa, Lima Sur',
    zone: 'Asia / Sur',
    year: '2025',
    areaM2: 480,
    siteAreaM2: 610,
    materiality: 'Concreto visto y cedro tratado',
    system: 'Pórticos y placas de concreto armado',
    levels: '2 pisos + terraza mirador',
    orientation: 'Oeste / frente al océano',
    status: 'Obra construida',
    scaleLabel: 'ESC. 1:150',
    datumHeight: '+6.40 m',
    datumTicks: ['+6.40', '+3.20', '+0.00'],
    brief:
      'Residencia escalonada sobre un acantilado de baja pendiente. Un basamento de concreto ciclópeo ancla el programa privado a la roca mientras un volumen superior en voladizo enmarca el horizonte sin exponer el estar principal a los vientos vespertinos del sur.',
    notes: [
      'Alero horizontal de 3.20 m que protege el frente vidriado durante los meses de verano.',
      'Celosías corredizas de cedro seco al horno con herrajes en acero inoxidable 316.',
      'Espejo de agua perimetral que amortigua la brisa y refleja la luz rasante hacia el comedor.',
    ],
    specs: [
      { label: 'Área techada', value: '480 m²' },
      { label: 'Terreno', value: '610 m²' },
      { label: 'Sistema', value: 'Pórticos y placas CA' },
      { label: 'Materialidad', value: 'Concreto visto y cedro' },
    ],
  },
  {
    id: 'pardo-1120',
    code: 'OBR-02',
    title: 'Edificio Pardo 1120',
    typology: 'Multifamiliar',
    location: 'Miraflores, Lima',
    zone: 'Miraflores',
    year: '2024',
    areaM2: 3420,
    siteAreaM2: 540,
    materiality: 'Concreto caravista y aluminio anodizado',
    system: 'Placas estructurales y losas macizas',
    levels: '7 pisos + 2 sótanos',
    orientation: 'Norte / fachada Av. Pardo',
    status: 'Obra construida',
    scaleLabel: 'ESC. 1:200',
    datumHeight: '+21.80 m',
    datumTicks: ['+21.80', '+10.90', '+0.00'],
    brief:
      'Edificio residencial de doce departamentos en un lote angosto entre medianeras. La fachada se organiza mediante losas alternadas que funcionan como balcones habitables y deflectores solares, recuperando privacidad visual sobre el corredor arborizado de la avenida.',
    notes: [
      'Planta simétrica articulada alrededor de un núcleo compacto de circulación y dos ductos de luz.',
      'Zócalo comercial permeable en primer piso con pórtico retraído 2.40 m de la línea de propiedad.',
      'Carpintería termoacústica con vidrio laminado de baja emisividad en todos los dormitorios.',
    ],
    specs: [
      { label: 'Área techada', value: '3,420 m²' },
      { label: 'Terreno', value: '540 m²' },
      { label: 'Sistema', value: 'Placas CA y losa maciza' },
      { label: 'Materialidad', value: 'Concreto y aluminio' },
    ],
  },
  {
    id: 'pabellon-surquillo',
    code: 'OBR-03',
    title: 'Pabellón Surquillo',
    typology: 'Urbano',
    location: 'Surquillo, Lima',
    zone: 'Otro',
    year: '2023',
    areaM2: 1150,
    siteAreaM2: 980,
    materiality: 'Acero estructural y bloque sílico-calcáreo',
    system: 'Marcos metálicos con cobertura diente de sierra',
    levels: '1 nivel doble altura',
    orientation: 'Norte / luz cenital difusa',
    status: 'Obra construida',
    scaleLabel: 'ESC. 1:175',
    datumHeight: '+6.35 m',
    datumTicks: ['+6.35', '+4.80', '+0.00'],
    brief:
      'Espacio cívico y taller de oficios concebido alrededor de un patio central sombreado. La cubierta en diente de sierra captura luz norte indirecta todo el año, evitando el encandilamiento y reduciendo drásticamente el consumo energético durante el día.',
    notes: [
      'Columnata perimetral que ofrece banca corrida y resguardo peatonal continuo hacia el barrio.',
      'Muros de bloque sílico-calcáreo con traba perforada para ventilación cruzada natural.',
      'Planta modular de crujías de 6.00 m que permite reconfigurar salas de exposición y talleres.',
    ],
    specs: [
      { label: 'Área techada', value: '1,150 m²' },
      { label: 'Terreno', value: '980 m²' },
      { label: 'Sistema', value: 'Estructura metálica' },
      { label: 'Materialidad', value: 'Acero y sílico-calcáreo' },
    ],
  },
  {
    id: 'asia-terracota',
    code: 'OBR-04',
    title: 'Casa Asia Terracota',
    typology: 'Casas de Playa',
    location: 'Playa Las Palmas, Asia',
    zone: 'Asia / Sur',
    year: '2026',
    areaM2: 620,
    siteAreaM2: 890,
    materiality: 'Concreto pigmentado gris cálido y travertino',
    system: 'Muros portantes y vigas postensadas',
    levels: '2 pabellones en L',
    orientation: 'Suroeste / protegida al patio',
    status: 'En acabados finales',
    scaleLabel: 'ESC. 1:150',
    datumHeight: '+6.80 m',
    datumTicks: ['+6.80', '+3.60', '+0.40'],
    brief:
      'Vivienda unifamiliar dispuesta en dos alas ortogonales que resguardan una terraza de estar y una piscina lineal a sotavento. El concreto expuesto se entona con arena mineral de la zona para fundir la silueta en las dunas sin renunciar a la sobriedad geométrica.',
    notes: [
      'Zaguán abierto transversal que separa el ala social del pabellón independiente de invitados.',
      'Pérgola de vigas esbeltas postensadas sin apoyos intermedios frente a la piscina de 18 metros.',
      'Pisos continuos de travertino apomazado antideslizante en continuidad interior-exterior.',
    ],
    specs: [
      { label: 'Área techada', value: '620 m²' },
      { label: 'Terreno', value: '890 m²' },
      { label: 'Sistema', value: 'Vigas postensadas CA' },
      { label: 'Materialidad', value: 'Concreto y travertino' },
    ],
  },
  {
    id: 'oficinas-conquistadores',
    code: 'OBR-05',
    title: 'Oficinas Conquistadores',
    typology: 'Comercial',
    location: 'San Isidro, Lima',
    zone: 'San Isidro',
    year: '2022',
    areaM2: 2840,
    siteAreaM2: 620,
    materiality: 'Pórticos de concreto y brise-soleil grafito',
    system: 'Losas postensadas de planta libre',
    levels: '5 pisos + terraza técnica',
    orientation: 'Este–Oeste / esquina comercial',
    status: 'Obra construida',
    scaleLabel: 'ESC. 1:200',
    datumHeight: '+19.20 m',
    datumTicks: ['+19.20', '+11.20', '+0.00'],
    brief:
      'Edificio de oficinas boutique para firmas independientes. El núcleo vertical se desplaza hacia la medianera trasera para liberar plantas diáfanas con triple frente iluminado y balcones ajardinados que actúan como pausas laborales en los niveles tres y cinco.',
    notes: [
      'Aletas verticales profundas de 0.65 m que calibran la ganancia térmica del sol de la tarde.',
      'Lobby de doble altura revestido en piedra gris apomazada con acceso peatonal directo.',
      'Modulación interior de 1.50 m adaptable a estudios privados o estaciones colaborativas.',
    ],
    specs: [
      { label: 'Área techada', value: '2,840 m²' },
      { label: 'Terreno', value: '620 m²' },
      { label: 'Sistema', value: 'Losa postensada libre' },
      { label: 'Materialidad', value: 'Concreto y acero grafito' },
    ],
  },
  {
    id: 'galeria-malecon',
    code: 'OBR-06',
    title: 'Galería Malecón',
    typology: 'Urbano',
    location: 'Barranco, Lima',
    zone: 'Barranco',
    year: '2021',
    areaM2: 890,
    siteAreaM2: 470,
    materiality: 'Concreto abujardado y acero corten grafito',
    system: 'Muros portantes con lucernarios norte',
    levels: '2 niveles + patio café',
    orientation: 'Oeste / acantilado de Barranco',
    status: 'Obra construida',
    scaleLabel: 'ESC. 1:150',
    datumHeight: '+8.20 m',
    datumTicks: ['+8.20', '+3.40', '+0.00'],
    brief:
      'Galería de arte contemporáneo y librería editorial implantada al borde del acantilado barranquino. El recorrido interior enlaza salas silenciosas de proporción museográfica iluminadas por lucernarios controlados hasta desembocar en un único vano panorámico hacia el mar.',
    notes: [
      'Rampa lineal perimetral que resuelve la transición de nivel entre la calle y la sala mayor.',
      'Acabado abujardado en muros exteriores para dialogar con la textura de la casona vecina.',
      'Patio de ingreso con barra de café y banca en concreto monolítico abierta al barrio.',
    ],
    specs: [
      { label: 'Área techada', value: '890 m²' },
      { label: 'Terreno', value: '470 m²' },
      { label: 'Sistema', value: 'Muros portantes CA' },
      { label: 'Materialidad', value: 'Concreto abujardado' },
    ],
  },
];

const FEATURED_HERO_WORKS: readonly FeaturedHeroMeta[] = [
  {
    slot: '01',
    projectId: 'punta-hermosa-iv',
    objectPosition: '62% 38%',
    zoom: 1.02,
    reticleX: 60,
    reticleY: 36,
    needlePercent: 28,
    axisCode: 'EJE A—D',
    elevationReadout: 'N.P.T. +6.40 m',
  },
  {
    slot: '02',
    projectId: 'pardo-1120',
    objectPosition: '36% 42%',
    zoom: 1.08,
    reticleX: 38,
    reticleY: 42,
    needlePercent: 72,
    axisCode: 'EJE 1—3',
    elevationReadout: 'H = 21.80 m',
  },
  {
    slot: '03',
    projectId: 'oficinas-conquistadores',
    objectPosition: '76% 44%',
    zoom: 1.12,
    reticleX: 70,
    reticleY: 46,
    needlePercent: 60,
    axisCode: 'EJE A—E',
    elevationReadout: 'N.P.T. +19.20 m',
  },
  {
    slot: '04',
    projectId: 'pabellon-surquillo',
    objectPosition: '48% 66%',
    zoom: 1.06,
    reticleX: 46,
    reticleY: 64,
    needlePercent: 34,
    axisCode: 'CRUJÍA 6.00 m',
    elevationReadout: 'N.P.T. +6.35 m',
  },
];

function formatNumber(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function computeDossierReference(
  typology: Typology,
  zone: ZoneOption,
  areaM2: number,
  targetYear: string,
  contactName: string,
): string {
  const typCodeMap: Record<Typology, string> = {
    Multifamiliar: 'MF',
    'Casas de Playa': 'CP',
    Comercial: 'CM',
    Urbano: 'UR',
  };
  const zoneCodeMap: Record<ZoneOption, string> = {
    Miraflores: 'MIR',
    'San Isidro': 'SIS',
    Barranco: 'BAR',
    'Asia / Sur': 'SUR',
    'La Molina': 'MOL',
    Otro: 'LIM',
  };
  const seed = `${typology}:${zone}:${areaM2}:${targetYear}:${contactName.trim().toUpperCase()}`;
  let acc = 0;
  for (let i = 0; i < seed.length; i += 1) {
    acc = (acc * 31 + seed.charCodeAt(i)) % 997;
  }
  const suffix = String((acc % 90) + 10);
  return `VT-${typCodeMap[typology]}-${zoneCodeMap[zone]}-${areaM2}-${targetYear.slice(-2)}${suffix}`;
}

function getTimelineEstimate(typology: Typology, areaM2: number): string {
  if (typology === 'Multifamiliar' || areaM2 >= 1600) {
    return '18—24 semanas (cabida a expediente)';
  }
  if (typology === 'Comercial' || areaM2 >= 900) {
    return '14—18 semanas (cabida a expediente)';
  }
  return '10—14 semanas (cabida a expediente)';
}

/* -------------------------------------------------------------------------- */
/* Architectural Elevation SVG Line Drawings (Archive Preview + Modal View)   */
/* -------------------------------------------------------------------------- */

function ProjectElevationSvg({
  id,
  className = 'w-full h-auto block',
}: {
  id: string;
  className?: string;
}) {
  const hatchPatternId = useId();

  switch (id) {
    case 'punta-hermosa-iv':
      return (
        <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Elevación Casa Punta Hermosa IV">
          <defs>
            <pattern id={hatchPatternId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="#666662" strokeWidth="0.6" strokeOpacity="0.45" />
            </pattern>
          </defs>
          {[78, 162, 246, 306].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1={18} x2={x} y2={176} stroke="#C49A6C" strokeWidth="0.45" strokeDasharray="4 3" strokeOpacity="0.85" />
              <circle cx={x} cy={14} r={6} fill="#FFFFFF" stroke="#C49A6C" strokeWidth="0.8" />
              <text x={x} y={16.5} textAnchor="middle" fontSize="6" fill="#111214" fontFamily="var(--font-mono), monospace">
                {String.fromCharCode(65 + idx)}
              </text>
            </g>
          ))}
          <g fontSize="5.5" fill="#666662" fontFamily="var(--font-mono), monospace">
            <line x1={16} y1={58} x2={342} y2={58} stroke="#666662" strokeWidth="0.35" strokeDasharray="2 3" />
            <text x={18} y={55}>+6.40</text>
            <line x1={16} y1={102} x2={342} y2={102} stroke="#666662" strokeWidth="0.35" strokeDasharray="2 3" />
            <text x={18} y={99}>+3.20</text>
            <line x1={16} y1={146} x2={342} y2={146} stroke="#C49A6C" strokeWidth="0.55" />
            <text x={18} y={143} fill="#8F683E">+0.00</text>
          </g>
          <polygon points="16,162 110,162 138,146 344,146 344,174 16,174" fill={`url(#${hatchPatternId})`} stroke="#111214" strokeWidth="1" />
          <line x1={16} y1={155} x2={114} y2={155} stroke="#666662" strokeWidth="0.5" strokeDasharray="8 3" />
          <rect x={138} y={102} width={168} height={44} fill="#E5E5E0" stroke="#111214" strokeWidth="1.4" />
          <rect x={162} y={108} width={66} height={38} fill="#FFFFFF" stroke="#111214" strokeWidth="0.9" />
          <line x1={195} y1={108} x2={195} y2={146} stroke="#111214" strokeWidth="0.7" />
          <rect x={246} y={102} width={60} height={44} fill="#D8D8D4" stroke="#111214" strokeWidth="0.9" />
          {[254, 260, 266, 272, 278, 284, 290, 296].map((x) => (
            <line key={x} x1={x} y1={102} x2={x} y2={146} stroke="#111214" strokeWidth="0.6" />
          ))}
          <rect x={78} y={58} width={228} height={44} fill="#FFFFFF" stroke="#111214" strokeWidth="1.6" />
          <rect x={68} y={54} width={246} height={8} fill="#111214" />
          <rect x={74} y={98} width={238} height={6} fill="#E5E5E0" stroke="#111214" strokeWidth="1.2" />
          <rect x={86} y={62} width={132} height={36} fill="#E5E5E0" stroke="#111214" strokeWidth="0.9" />
          <rect x={102} y={62} width={86} height={36} fill="#FFFFFF" stroke="#111214" strokeWidth="0.7" />
          {[124, 146, 168].map((x) => (
            <line key={x} x1={x} y1={62} x2={x} y2={98} stroke="#111214" strokeWidth="0.6" />
          ))}
          {[226, 232, 238, 244, 250, 256, 262, 268, 274, 280, 286, 292].map((x) => (
            <line key={x} x1={x} y1={62} x2={x} y2={98} stroke="#8F683E" strokeWidth="0.85" />
          ))}
          <polygon points="78,104 138,104 138,112" fill="#111214" fillOpacity="0.12" />
          <line x1={78} y1={86} x2={162} y2={86} stroke="#111214" strokeWidth="0.55" />
          <line x1={78} y1={186} x2={306} y2={186} stroke="#111214" strokeWidth="0.6" />
          <line x1={78} y1={182} x2={78} y2={190} stroke="#111214" strokeWidth="0.6" />
          <line x1={306} y1={182} x2={306} y2={190} stroke="#111214" strokeWidth="0.6" />
          <text x={192} y={194} textAnchor="middle" fontSize="6" fill="#111214" fontFamily="var(--font-mono), monospace">
            21.40 m · VOLADIZO 5.20 m
          </text>
        </svg>
      );

    case 'pardo-1120':
      return (
        <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Elevación Edificio Pardo 1120">
          {[124, 180, 236].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1={18} x2={x} y2={176} stroke="#C49A6C" strokeWidth="0.45" strokeDasharray="4 3" strokeOpacity="0.85" />
              <circle cx={x} cy={13} r={5.5} fill="#FFFFFF" stroke="#C49A6C" strokeWidth="0.8" />
              <text x={x} y={15.5} textAnchor="middle" fontSize="5.5" fill="#111214" fontFamily="var(--font-mono), monospace">
                {idx + 1}
              </text>
            </g>
          ))}
          <rect x={44} y={96} width={72} height={74} fill="#F8F8F6" stroke="#666662" strokeWidth="0.5" strokeDasharray="3 2" />
          <rect x={244} y={114} width={72} height={56} fill="#F8F8F6" stroke="#666662" strokeWidth="0.5" strokeDasharray="3 2" />
          <rect x={124} y={36} width={112} height={134} fill="#FFFFFF" stroke="#111214" strokeWidth="1.5" />
          <rect x={136} y={24} width={88} height={12} fill="#E5E5E0" stroke="#111214" strokeWidth="1.2" />
          <line x1={124} y1={24} x2={136} y2={24} stroke="#111214" strokeWidth="0.7" />
          <line x1={224} y1={24} x2={236} y2={24} stroke="#111214" strokeWidth="0.7" />
          {[54, 72, 90, 108, 126, 144].map((y, idx) => {
            const offset = idx % 2 === 0 ? -8 : 8;
            return (
              <g key={y}>
                <line x1={124} y1={y} x2={236} y2={y} stroke="#111214" strokeWidth="0.9" />
                <rect x={124} y={y - 12} width={112} height={12} fill={idx % 2 === 0 ? '#FFFFFF' : '#F4F4F0'} />
                {[142, 162, 180, 198, 218].map((mx) => (
                  <line key={mx} x1={mx} y1={y - 18} x2={mx} y2={y} stroke="#111214" strokeWidth="0.45" />
                ))}
                <rect x={124 + (offset < 0 ? -6 : 16)} y={y - 4} width={102} height={5} fill="#111214" />
                <rect
                  x={124 + (offset < 0 ? -6 : 16)}
                  y={y - 10}
                  width={102}
                  height={6}
                  fill="#D8D8D4"
                  fillOpacity="0.65"
                  stroke="#111214"
                  strokeWidth="0.6"
                />
              </g>
            );
          })}
          <rect x={124} y={144} width={112} height={26} fill="#E5E5E0" stroke="#111214" strokeWidth="1.2" />
          {[142, 166, 194, 218].map((cx) => (
            <rect key={cx} x={cx} y={144} width={3.5} height={26} fill="#111214" />
          ))}
          <line x1={26} y1={170} x2={334} y2={170} stroke="#C49A6C" strokeWidth="1.1" />
          <line x1={262} y1={24} x2={262} y2={170} stroke="#111214" strokeWidth="0.6" />
          <line x1={257} y1={24} x2={267} y2={24} stroke="#111214" strokeWidth="0.6" />
          <line x1={257} y1={170} x2={267} y2={170} stroke="#111214" strokeWidth="0.6" />
          <text x={270} y={100} fontSize="5.8" fill="#111214" fontFamily="var(--font-mono), monospace">
            H = 21.80 m
          </text>
          <text x={270} y={109} fontSize="5.2" fill="#8F683E" fontFamily="var(--font-mono), monospace">
            7 PISOS + 2 SÓT.
          </text>
          <text x={180} y={188} textAnchor="middle" fontSize="6" fill="#111214" fontFamily="var(--font-mono), monospace">
            FACHADA NORTE · 15.00 m FRENTE
          </text>
        </svg>
      );

    case 'pabellon-surquillo':
      return (
        <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Elevación Pabellón Surquillo">
          {[48, 108, 168, 228].map((x) => (
            <g key={x}>
              <polygon points={`${x},92 ${x},58 ${x + 60},92`} fill="#FFFFFF" stroke="#111214" strokeWidth="1.4" />
              <line x1={x} y1={62} x2={x + 60} y2={92} stroke="#C49A6C" strokeWidth="0.6" strokeDasharray="3 2" />
              <rect x={x + 2} y={62} width={5} height={28} fill="#E5E5E0" stroke="#111214" strokeWidth="0.6" />
            </g>
          ))}
          <rect x={44} y={92} width={248} height={9} fill="#111214" />
          <rect x={48} y={101} width={240} height={58} fill="#FFFFFF" stroke="#111214" strokeWidth="1.3" />
          <rect x={54} y={107} width={52} height={46} fill="#E5E5E0" stroke="#111214" strokeWidth="0.8" />
          {[115, 123, 131, 139, 147].map((ry) => (
            <line key={ry} x1={54} y1={ry} x2={106} y2={ry} stroke="#111214" strokeWidth="0.45" strokeDasharray="5 3" />
          ))}
          <rect x={112} y={107} width={114} height={52} fill="#F8F8F6" stroke="#111214" strokeWidth="0.8" />
          <rect x={232} y={107} width={50} height={46} fill="#E5E5E0" stroke="#111214" strokeWidth="0.8" />
          {[115, 123, 131, 139, 147].map((ry) => (
            <line key={ry} x1={232} y1={ry} x2={282} y2={ry} stroke="#111214" strokeWidth="0.45" strokeDasharray="5 3" />
          ))}
          {[48, 108, 168, 228, 288].map((cx) => (
            <rect key={cx} x={cx - 1.8} y={101} width={3.6} height={58} fill="#111214" />
          ))}
          <rect x={30} y={159} width={286} height={6} fill="#D8D8D4" stroke="#111214" strokeWidth="0.9" />
          <line x1={18} y1={165} x2={342} y2={165} stroke="#C49A6C" strokeWidth="1.1" />
          <g stroke="#C49A6C" strokeWidth="0.6" strokeDasharray="2 2">
            <line x1={40} y1={34} x2={52} y2={58} />
            <line x1={100} y1={34} x2={112} y2={58} />
            <line x1={160} y1={34} x2={172} y2={58} />
            <line x1={220} y1={34} x2={232} y2={58} />
          </g>
          <text x={302} y={64} fontSize="5.5" fill="#8F683E" fontFamily="var(--font-mono), monospace">+6.35</text>
          <text x={302} y={97} fontSize="5.5" fill="#666662" fontFamily="var(--font-mono), monospace">+4.80</text>
          <text x={302} y={162} fontSize="5.5" fill="#8F683E" fontFamily="var(--font-mono), monospace">+0.00</text>
          <text x={168} y={188} textAnchor="middle" fontSize="6" fill="#111214" fontFamily="var(--font-mono), monospace">
            CRUJÍAS 6.00 m · LUZ CENITAL NORTE
          </text>
        </svg>
      );

    case 'asia-terracota':
      return (
        <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Elevación Casa Asia Terracota">
          <path d="M16 154 Q 88 142 152 150 T 344 146 L 344 166 L 16 166 Z" fill="#E5E5E0" stroke="#C49A6C" strokeWidth="0.9" />
          <rect x={44} y={142} width={272} height={10} fill="#FFFFFF" stroke="#111214" strokeWidth="1.2" />
          <rect x={48} y={94} width={96} height={48} fill="#D8D8D4" stroke="#111214" strokeWidth="1.5" />
          <rect x={42} y={88} width={110} height={6} fill="#111214" />
          <rect x={60} y={102} width={72} height={40} fill="#FFFFFF" stroke="#111214" strokeWidth="0.8" />
          {[78, 96, 114].map((x) => (
            <line key={x} x1={x} y1={102} x2={x} y2={142} stroke="#111214" strokeWidth="0.55" />
          ))}
          <rect x={144} y={90} width={66} height={4} fill="#111214" />
          {[152, 160, 168, 176, 184, 192, 200].map((x) => (
            <line key={x} x1={x} y1={94} x2={x} y2={98} stroke="#8F683E" strokeWidth="0.95" />
          ))}
          <line x1={144} y1={122} x2={210} y2={122} stroke="#C49A6C" strokeWidth="0.55" strokeDasharray="3 3" />
          <rect x={210} y={66} width={102} height={76} fill="#FFFFFF" stroke="#111214" strokeWidth="1.5" />
          <rect x={204} y={60} width={114} height={6} fill="#111214" />
          <line x1={210} y1={104} x2={312} y2={104} stroke="#111214" strokeWidth="1.1" />
          {[220, 228, 236, 244, 252, 260, 268, 276, 284, 292, 300].map((x) => (
            <line key={x} x1={x} y1={66} x2={x + 4} y2={104} stroke="#8F683E" strokeWidth="0.75" />
          ))}
          <rect x={224} y={110} width={74} height={32} fill="#E5E5E0" stroke="#111214" strokeWidth="0.8" />
          <rect x={86} y={152} width={118} height={6} fill="#FFFFFF" stroke="#111214" strokeWidth="0.9" />
          <line x1={18} y1={60} x2={204} y2={60} stroke="#C49A6C" strokeWidth="0.45" strokeDasharray="2 3" />
          <text x={20} y={56} fontSize="5.5" fill="#8F683E" fontFamily="var(--font-mono), monospace">+6.80</text>
          <text x={20} y={86} fontSize="5.5" fill="#666662" fontFamily="var(--font-mono), monospace">+3.60</text>
          <text x={20} y={140} fontSize="5.5" fill="#666662" fontFamily="var(--font-mono), monospace">+0.40</text>
          <text x={180} y={188} textAnchor="middle" fontSize="6" fill="#111214" fontFamily="var(--font-mono), monospace">
            ZAGUÁN COSTERO · PÉRGOLA 18.00 m
          </text>
        </svg>
      );

    case 'oficinas-conquistadores':
      return (
        <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Elevación Oficinas Conquistadores">
          <rect x={76} y={34} width={208} height={132} fill="#FFFFFF" stroke="#111214" strokeWidth="1.6" />
          <rect x={72} y={28} width={216} height={6} fill="#111214" />
          {[56, 80, 104, 128].map((y) => (
            <rect key={y} x={76} y={y} width={208} height={3.5} fill="#D8D8D4" stroke="#111214" strokeWidth="0.8" />
          ))}
          <rect x={236} y={34} width={48} height={22} fill="#E5E5E0" stroke="#111214" strokeWidth="0.9" />
          {[242, 248, 254, 260, 266, 272].map((px) => (
            <line key={px} x1={px} y1={56} x2={px} y2={48} stroke="#8F683E" strokeWidth="0.85" />
          ))}
          <rect x={76} y={83.5} width={44} height={20.5} fill="#E5E5E0" stroke="#111214" strokeWidth="0.9" />
          {Array.from({ length: 13 }).map((_, idx) => {
            const x = 90 + idx * 15;
            return (
              <rect
                key={x}
                x={x}
                y={34}
                width={2.5}
                height={94}
                fill={idx === 10 || idx === 11 ? '#C49A6C' : '#111214'}
                fillOpacity={0.9}
              />
            );
          })}
          <rect x={76} y={131.5} width={208} height={34.5} fill="#F8F8F6" stroke="#111214" strokeWidth="1.2" />
          {[104, 132, 160, 188, 216, 244, 268].map((x) => (
            <line key={x} x1={x} y1={131.5} x2={x} y2={166} stroke="#111214" strokeWidth="0.8" />
          ))}
          <rect x={144} y={145} width={72} height={3} fill="#C49A6C" />
          <line x1={28} y1={166} x2={332} y2={166} stroke="#C49A6C" strokeWidth="1.1" />
          <text x={296} y={36} fontSize="5.5" fill="#8F683E" fontFamily="var(--font-mono), monospace">+19.20</text>
          <text x={296} y={85} fontSize="5.5" fill="#666662" fontFamily="var(--font-mono), monospace">+11.20</text>
          <text x={296} y={134} fontSize="5.5" fill="#666662" fontFamily="var(--font-mono), monospace">+4.80</text>
          <text x={296} y={168} fontSize="5.5" fill="#8F683E" fontFamily="var(--font-mono), monospace">+0.00</text>
          <text x={180} y={188} textAnchor="middle" fontSize="6" fill="#111214" fontFamily="var(--font-mono), monospace">
            ALETAS 0.65 m · MÓDULO FACHADA 1.50 m
          </text>
        </svg>
      );

    case 'galeria-malecon':
    default:
      return (
        <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Elevación Galería Malecón">
          <rect x={106} y={40} width={38} height={18} fill="#FFFFFF" stroke="#111214" strokeWidth="1.2" />
          <rect x={160} y={40} width={38} height={18} fill="#FFFFFF" stroke="#111214" strokeWidth="1.2" />
          <rect x={214} y={40} width={38} height={18} fill="#FFFFFF" stroke="#111214" strokeWidth="1.2" />
          {[106, 160, 214].map((x) => (
            <line key={x} x1={x} y1={48} x2={x + 38} y2={48} stroke="#C49A6C" strokeWidth="0.65" />
          ))}
          <rect x={68} y={58} width={224} height={64} fill="#D8D8D4" stroke="#111214" strokeWidth="1.6" />
          {[74, 90, 106].map((y) => (
            <line key={y} x1={68} y1={y} x2={292} y2={y} stroke="#666662" strokeWidth="0.35" strokeOpacity="0.55" />
          ))}
          <rect x={92} y={76} width={118} height={24} fill="#FFFFFF" stroke="#111214" strokeWidth="1.4" />
          <rect x={96} y={80} width={110} height={16} fill="#111214" fillOpacity="0.08" stroke="#111214" strokeWidth="0.6" />
          <line x1={151} y1={76} x2={151} y2={100} stroke="#111214" strokeWidth="0.8" />
          <rect x={242} y={58} width={10} height={64} fill="#C49A6C" />
          <rect x={82} y={122} width={196} height={38} fill="#FFFFFF" stroke="#111214" strokeWidth="1.3" />
          <rect x={82} y={122} width={66} height={38} fill="#111214" fillOpacity="0.07" />
          <rect x={148} y={122} width={8} height={38} fill="#111214" />
          <rect x={222} y={122} width={8} height={38} fill="#111214" />
          <polygon points="18,160 82,160 82,174 18,174" fill="#E5E5E0" stroke="#111214" strokeWidth="0.9" />
          <line x1={18} y1={160} x2={342} y2={160} stroke="#C49A6C" strokeWidth="1.1" />
          <text x={302} y={62} fontSize="5.5" fill="#8F683E" fontFamily="var(--font-mono), monospace">+8.20</text>
          <text x={302} y={124} fontSize="5.5" fill="#666662" fontFamily="var(--font-mono), monospace">+3.40</text>
          <text x={302} y={162} fontSize="5.5" fill="#8F683E" fontFamily="var(--font-mono), monospace">+0.00</text>
          <text x={180} y={188} textAnchor="middle" fontSize="6" fill="#111214" fontFamily="var(--font-mono), monospace">
            MURO ABUJARDADO · VANO PANORÁMICO OESTE
          </text>
        </svg>
      );
  }
}

/* -------------------------------------------------------------------------- */
/* Architectural Floorplan Sketch SVG (Modal Technical Blueprint View)        */
/* -------------------------------------------------------------------------- */

function DraftLine({
  delay = 0.2,
  duration = 0.52,
  strokeDasharray,
  strokeOpacity = 1,
  ...props
}: React.ComponentProps<typeof motion.line> & {
  delay?: number;
  duration?: number;
}) {
  if (strokeDasharray) {
    return (
      <motion.line
        strokeDasharray={strokeDasharray}
        initial={{ opacity: 0 }}
        animate={{ opacity: Number(strokeOpacity) }}
        transition={{ duration: Math.min(0.45, duration), delay, ease: ARCH_EASE }}
        {...props}
      />
    );
  }
  return (
    <motion.line
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{
        pathLength: { duration, delay, ease: ARCH_EASE },
        opacity: { duration: 0.16, delay },
      }}
      strokeOpacity={strokeOpacity}
      {...props}
    />
  );
}

function DraftRect({
  delay = 0.14,
  duration = 0.62,
  strokeDasharray,
  fill = 'none',
  fillOpacity = 1,
  ...props
}: React.ComponentProps<typeof motion.rect> & {
  delay?: number;
  duration?: number;
}) {
  const hasFill = fill !== 'none' && fill !== 'transparent';
  if (strokeDasharray) {
    return (
      <motion.rect
        fill={fill}
        strokeDasharray={strokeDasharray}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: Math.min(0.45, duration), delay, ease: ARCH_EASE }}
        fillOpacity={fillOpacity}
        {...props}
      />
    );
  }
  return (
    <motion.rect
      fill={fill}
      initial={
        hasFill
          ? { pathLength: 0, opacity: 0, fillOpacity: 0 }
          : { pathLength: 0, opacity: 0 }
      }
      animate={
        hasFill
          ? { pathLength: 1, opacity: 1, fillOpacity: Number(fillOpacity) }
          : { pathLength: 1, opacity: 1 }
      }
      transition={{
        pathLength: { duration, delay, ease: ARCH_EASE },
        opacity: { duration: 0.16, delay },
        fillOpacity: { duration: 0.32, delay: delay + duration * 0.55, ease: ARCH_EASE },
      }}
      {...props}
    />
  );
}

function DraftCircle({
  delay = 0.1,
  duration = 0.42,
  fill = 'none',
  fillOpacity = 1,
  strokeDasharray,
  ...props
}: React.ComponentProps<typeof motion.circle> & {
  delay?: number;
  duration?: number;
}) {
  const hasFill = fill !== 'none' && fill !== 'transparent';
  if (strokeDasharray) {
    return (
      <motion.circle
        fill={fill}
        strokeDasharray={strokeDasharray}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: Math.min(0.4, duration), delay, ease: ARCH_EASE }}
        fillOpacity={fillOpacity}
        {...props}
      />
    );
  }
  return (
    <motion.circle
      fill={fill}
      initial={
        hasFill
          ? { pathLength: 0, opacity: 0, fillOpacity: 0 }
          : { pathLength: 0, opacity: 0 }
      }
      animate={
        hasFill
          ? { pathLength: 1, opacity: 1, fillOpacity: Number(fillOpacity) }
          : { pathLength: 1, opacity: 1 }
      }
      transition={{
        pathLength: { duration, delay, ease: ARCH_EASE },
        opacity: { duration: 0.16, delay },
        fillOpacity: { duration: 0.25, delay: delay + duration * 0.55, ease: ARCH_EASE },
      }}
      {...props}
    />
  );
}

function DraftPath({
  delay = 0.38,
  duration = 0.48,
  ...props
}: React.ComponentProps<typeof motion.path> & {
  delay?: number;
  duration?: number;
}) {
  return (
    <motion.path
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{
        pathLength: { duration, delay, ease: ARCH_EASE },
        opacity: { duration: 0.16, delay },
      }}
      {...props}
    />
  );
}

function DraftPolygon({
  delay = 0.38,
  duration = 0.45,
  fill = 'none',
  fillOpacity = 1,
  ...props
}: React.ComponentProps<typeof motion.polygon> & {
  delay?: number;
  duration?: number;
}) {
  const hasFill = fill !== 'none' && fill !== 'transparent';
  return (
    <motion.polygon
      fill={fill}
      initial={
        hasFill
          ? { pathLength: 0, opacity: 0, fillOpacity: 0 }
          : { pathLength: 0, opacity: 0 }
      }
      animate={
        hasFill
          ? { pathLength: 1, opacity: 1, fillOpacity: Number(fillOpacity) }
          : { pathLength: 1, opacity: 1 }
      }
      transition={{
        pathLength: { duration, delay, ease: ARCH_EASE },
        opacity: { duration: 0.16, delay },
        fillOpacity: { duration: 0.28, delay: delay + duration * 0.55, ease: ARCH_EASE },
      }}
      {...props}
    />
  );
}

function DraftLabels({
  delay = 0.58,
  duration = 0.34,
  ...props
}: React.ComponentProps<typeof motion.g> & {
  delay?: number;
  duration?: number;
}) {
  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration, delay, ease: ARCH_EASE }}
      {...props}
    />
  );
}

function BlueprintFrame({
  scaleLabel,
  title,
  children,
}: {
  scaleLabel: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <svg viewBox="0 0 560 360" className="w-full h-auto block" role="img" aria-label={`Plano arquitectónico de ${title}`}>
      <DraftRect x={8} y={8} width={544} height={344} fill="#FFFFFF" stroke="#111214" strokeWidth="0.8" delay={0} duration={0.55} />
      <DraftRect x={12} y={12} width={536} height={336} fill="none" stroke="#C49A6C" strokeWidth="0.5" delay={0.08} duration={0.52} />

      {children}

      {/* North arrow top-right */}
      <g transform="translate(510, 44)">
        <DraftCircle cx={0} cy={0} r={14} fill="#FFFFFF" stroke="#C49A6C" strokeWidth="0.9" delay={0.44} duration={0.38} />
        <DraftPolygon points="0,-12 4,3 0,0 -4,3" fill="#111214" delay={0.52} duration={0.3} />
        <DraftLine x1={0} y1={0} x2={0} y2={12} stroke="#111214" strokeWidth="0.7" delay={0.56} duration={0.28} />
        <motion.text
          x={0}
          y={24}
          textAnchor="middle"
          fontSize="7"
          fill="#111214"
          fontFamily="var(--font-mono), monospace"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, delay: 0.64 }}
        >
          N
        </motion.text>
      </g>

      {/* Graphic scale bar bottom-left */}
      <DraftLabels delay={0.58} duration={0.32} transform="translate(28, 326)" fontFamily="var(--font-mono), monospace" fontSize="6.5" fill="#111214">
        <rect x={0} y={0} width={22} height={4} fill="#111214" />
        <rect x={22} y={0} width={22} height={4} fill="#FFFFFF" stroke="#111214" strokeWidth="0.6" />
        <rect x={44} y={0} width={22} height={4} fill="#C49A6C" />
        <rect x={66} y={0} width={22} height={4} fill="#FFFFFF" stroke="#111214" strokeWidth="0.6" />
        <text x={0} y={13}>0</text>
        <text x={44} y={13} textAnchor="middle">4m</text>
        <text x={88} y={13} textAnchor="middle">8m</text>
        <text x={110} y={4} fill="#8F683E">{scaleLabel}</text>
      </DraftLabels>
    </svg>
  );
}

function ProjectFloorplanSvg({ project }: { project: ArchProject }) {
  switch (project.id) {
    case 'punta-hermosa-iv':
      return (
        <BlueprintFrame scaleLabel={project.scaleLabel} title={project.title}>
          {[96, 196, 296, 396, 466].map((x, idx) => (
            <g key={x}>
              <DraftLine x1={x} y1={38} x2={x} y2={292} stroke="#C49A6C" strokeWidth="0.45" strokeDasharray="5 3" strokeOpacity="0.8" delay={0.08 + idx * 0.04} duration={0.42} />
              <DraftCircle cx={x} cy={30} r={8} fill="#FFFFFF" stroke="#C49A6C" strokeWidth="0.8" delay={0.1 + idx * 0.04} duration={0.34} />
              <motion.text
                x={x}
                y={33}
                textAnchor="middle"
                fontSize="7"
                fill="#111214"
                fontFamily="var(--font-mono), monospace"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.34 + idx * 0.03 }}
              >
                {String.fromCharCode(65 + idx)}
              </motion.text>
            </g>
          ))}
          {[90, 180, 260].map((y, idx) => (
            <g key={y}>
              <DraftLine x1={52} y1={y} x2={490} y2={y} stroke="#C49A6C" strokeWidth="0.45" strokeDasharray="5 3" strokeOpacity="0.8" delay={0.12 + idx * 0.05} duration={0.4} />
              <DraftCircle cx={42} cy={y} r={8} fill="#FFFFFF" stroke="#C49A6C" strokeWidth="0.8" delay={0.14 + idx * 0.05} duration={0.34} />
              <motion.text
                x={42}
                y={y + 2.5}
                textAnchor="middle"
                fontSize="7"
                fill="#111214"
                fontFamily="var(--font-mono), monospace"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.38 + idx * 0.03 }}
              >
                {idx + 1}
              </motion.text>
            </g>
          ))}
          <DraftRect x={96} y={90} width={100} height={170} fill="#F8F8F6" stroke="#111214" strokeWidth="1" delay={0.18} duration={0.55} />
          <DraftRect x={108} y={108} width={28} height={134} fill="#E5E5E0" stroke="#111214" strokeWidth="0.8" delay={0.28} duration={0.48} />
          <DraftLabels delay={0.6}>
            <text x={122} y={175} textAnchor="middle" fontSize="6" fill="#666662" transform="rotate(-90 122 175)" fontFamily="var(--font-mono), monospace">
              ESPEJO DE AGUA
            </text>
            <text x={165} y={175} textAnchor="middle" fontSize="6.5" fill="#111214" fontFamily="var(--font-mono), monospace">
              TERRAZA
            </text>
            <text x={165} y={185} textAnchor="middle" fontSize="5.5" fill="#8F683E" fontFamily="var(--font-mono), monospace">
              MAR · +3.20
            </text>
          </DraftLabels>
          <DraftRect x={196} y={90} width={270} height={170} fill="#FFFFFF" stroke="#111214" strokeWidth="2.2" delay={0.16} duration={0.65} />
          <DraftLine x1={196} y1={104} x2={196} y2={244} stroke="#FFFFFF" strokeWidth="3.5" delay={0.42} duration={0.32} />
          <DraftLine x1={195} y1={104} x2={195} y2={244} stroke="#111214" strokeWidth="0.7" delay={0.44} duration={0.36} />
          <DraftLine x1={198} y1={104} x2={198} y2={244} stroke="#111214" strokeWidth="0.7" delay={0.46} duration={0.36} />
          <DraftLine x1={296} y1={90} x2={296} y2={195} stroke="#111214" strokeWidth="1.2" delay={0.32} duration={0.42} />
          <DraftLine x1={296} y1={225} x2={296} y2={260} stroke="#111214" strokeWidth="1.2" delay={0.36} duration={0.32} />
          <DraftLine x1={396} y1={90} x2={396} y2={260} stroke="#111214" strokeWidth="1.2" delay={0.34} duration={0.46} />
          <DraftLine x1={296} y1={165} x2={466} y2={165} stroke="#111214" strokeWidth="1.2" delay={0.38} duration={0.44} />
          <DraftRect x={218} y={114} width={54} height={22} fill="none" stroke="#666662" strokeWidth="0.7" delay={0.44} duration={0.36} />
          <DraftRect x={222} y={144} width={46} height={12} fill="none" stroke="#666662" strokeWidth="0.6" delay={0.47} duration={0.34} />
          <DraftRect x={224} y={190} width={48} height={26} fill="none" stroke="#666662" strokeWidth="0.7" delay={0.5} duration={0.36} />
          <DraftRect x={310} y={195} width={68} height={52} fill="#F8F8F6" stroke="#111214" strokeWidth="0.8" delay={0.42} duration={0.42} />
          {Array.from({ length: 8 }).map((_, i) => (
            <DraftLine key={i} x1={310 + i * 8.5} y1={195} x2={310 + i * 8.5} y2={247} stroke="#111214" strokeWidth="0.55" delay={0.46 + i * 0.02} duration={0.26} />
          ))}
          <DraftRect x={312} y={102} width={68} height={18} fill="#E5E5E0" stroke="#111214" strokeWidth="0.7" delay={0.44} duration={0.38} />
          {[
            [193, 87], [293, 87], [393, 87], [463, 87],
            [193, 257], [293, 257], [393, 257], [463, 257],
          ].map(([cx, cy], idx) => (
            <motion.rect
              key={`${cx}-${cy}`}
              x={cx}
              y={cy}
              width={6}
              height={6}
              fill="#111214"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.24, delay: 0.5 + idx * 0.025, ease: ARCH_EASE }}
            />
          ))}
          <DraftPath d="M296 225 A 22 22 0 0 1 274 203" fill="none" stroke="#C49A6C" strokeWidth="0.75" delay={0.5} duration={0.4} />
          <DraftLabels delay={0.62} textAnchor="middle" fontFamily="var(--font-mono), monospace">
            <text x={246} y={176} fontSize="7" fill="#111214">ESTAR / COMEDOR</text>
            <text x={246} y={185} fontSize="5.5" fill="#666662">92 m² · DOBLE ALTURA</text>
            <text x={346} y={142} fontSize="6.5" fill="#111214">COCINA</text>
            <text x={344} y={224} fontSize="5.5" fill="#666662">ESC.</text>
            <text x={431} y={130} fontSize="6.5" fill="#111214">DORM. PPAL.</text>
            <text x={431} y={214} fontSize="6.5" fill="#111214">SUITE 02</text>
          </DraftLabels>
          <DraftLine x1={96} y1={284} x2={466} y2={284} stroke="#111214" strokeWidth="0.65" delay={0.54} duration={0.45} />
          <DraftLabels delay={0.7}>
            <text x={281} y={297} textAnchor="middle" fontSize="6.5" fill="#111214" fontFamily="var(--font-mono), monospace">
              LONGITUD TOTAL 28.40 m (INC. TERRAZA)
            </text>
          </DraftLabels>
        </BlueprintFrame>
      );

    case 'pardo-1120':
      return (
        <BlueprintFrame scaleLabel={project.scaleLabel} title={project.title}>
          {[96, 200, 280, 360, 464].map((x, idx) => (
            <g key={x}>
              <DraftLine x1={x} y1={42} x2={x} y2={292} stroke="#C49A6C" strokeWidth="0.45" strokeDasharray="5 3" strokeOpacity="0.8" delay={0.08 + idx * 0.04} duration={0.42} />
              <DraftCircle cx={x} cy={30} r={8} fill="#FFFFFF" stroke="#C49A6C" strokeWidth="0.8" delay={0.1 + idx * 0.04} duration={0.34} />
              <motion.text
                x={x}
                y={33}
                textAnchor="middle"
                fontSize="7"
                fill="#111214"
                fontFamily="var(--font-mono), monospace"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.34 + idx * 0.03 }}
              >
                {String.fromCharCode(65 + idx)}
              </motion.text>
            </g>
          ))}
          <DraftRect x={96} y={76} width={368} height={198} fill="#FFFFFF" stroke="#111214" strokeWidth="2.2" delay={0.14} duration={0.68} />
          <DraftRect x={96} y={56} width={144} height={20} fill="#E5E5E0" stroke="#111214" strokeWidth="1.2" delay={0.28} duration={0.44} />
          <DraftRect x={320} y={56} width={144} height={20} fill="#E5E5E0" stroke="#111214" strokeWidth="1.2" delay={0.3} duration={0.44} />
          <DraftRect x={240} y={120} width={80} height={96} fill="#F8F8F6" stroke="#111214" strokeWidth="1.6" delay={0.32} duration={0.48} />
          <DraftRect x={248} y={128} width={30} height={38} fill="#FFFFFF" stroke="#111214" strokeWidth="0.9" delay={0.4} duration={0.36} />
          <DraftLine x1={248} y1={128} x2={278} y2={166} stroke="#C49A6C" strokeWidth="0.65" delay={0.48} duration={0.3} />
          <DraftLine x1={278} y1={128} x2={248} y2={166} stroke="#C49A6C" strokeWidth="0.65" delay={0.5} duration={0.3} />
          <DraftRect x={284} y={128} width={28} height={58} fill="#FFFFFF" stroke="#111214" strokeWidth="0.9" delay={0.4} duration={0.36} />
          {Array.from({ length: 7 }).map((_, i) => (
            <DraftLine key={i} x1={284} y1={134 + i * 7.5} x2={312} y2={134 + i * 7.5} stroke="#111214" strokeWidth="0.5" delay={0.46 + i * 0.02} duration={0.22} />
          ))}
          <DraftRect x={240} y={226} width={80} height={48} fill="#E5E5E0" stroke="#111214" strokeWidth="1" delay={0.38} duration={0.4} />
          <DraftLine x1={240} y1={226} x2={320} y2={274} stroke="#666662" strokeWidth="0.6" delay={0.48} duration={0.32} />
          <DraftLine x1={320} y1={226} x2={240} y2={274} stroke="#666662" strokeWidth="0.6" delay={0.5} duration={0.32} />
          <DraftLine x1={280} y1={76} x2={280} y2={120} stroke="#111214" strokeWidth="1.6" delay={0.34} duration={0.34} />
          <DraftLine x1={96} y1={164} x2={240} y2={164} stroke="#111214" strokeWidth="1.1" delay={0.36} duration={0.42} />
          <DraftLine x1={166} y1={164} x2={166} y2={274} stroke="#111214" strokeWidth="1.1" delay={0.4} duration={0.38} />
          <DraftLine x1={320} y1={164} x2={464} y2={164} stroke="#111214" strokeWidth="1.1" delay={0.36} duration={0.42} />
          <DraftLine x1={394} y1={164} x2={394} y2={274} stroke="#111214" strokeWidth="1.1" delay={0.4} duration={0.38} />
          {[
            [96, 76], [236, 76], [318, 76], [458, 76],
            [96, 268], [236, 268], [318, 268], [458, 268],
          ].map(([cx, cy], idx) => (
            <motion.rect
              key={`${cx}-${cy}`}
              x={cx}
              y={cy}
              width={6}
              height={6}
              fill="#111214"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.24, delay: 0.5 + idx * 0.025, ease: ARCH_EASE }}
            />
          ))}
          <DraftLabels delay={0.62} textAnchor="middle" fontFamily="var(--font-mono), monospace">
            <text x={168} y={69} fontSize="6" fill="#111214">BALCÓN AV. PARDO</text>
            <text x={392} y={69} fontSize="6" fill="#111214">BALCÓN AV. PARDO</text>
            <text x={182} y={124} fontSize="7" fill="#111214">DPTO. A · 138 m²</text>
            <text x={182} y={134} fontSize="5.5" fill="#666662">SALA / COMEDOR</text>
            <text x={378} y={124} fontSize="7" fill="#111214">DPTO. B · 138 m²</text>
            <text x={378} y={134} fontSize="5.5" fill="#666662">SALA / COMEDOR</text>
            <text x={280} y={204} fontSize="5.5" fill="#111214">HALL</text>
            <text x={280} y={253} fontSize="5.5" fill="#666662">DUCTO</text>
            <text x={131} y={222} fontSize="6" fill="#111214">DORM. 1</text>
            <text x={203} y={222} fontSize="6" fill="#111214">DORM. 2</text>
            <text x={357} y={222} fontSize="6" fill="#111214">DORM. 2</text>
            <text x={429} y={222} fontSize="6" fill="#111214">DORM. 1</text>
          </DraftLabels>
          <DraftLabels delay={0.7}>
            <text x={280} y={297} textAnchor="middle" fontSize="6.5" fill="#111214" fontFamily="var(--font-mono), monospace">
              PLANTA TÍPICA PISOS 2—6 · 15.00 × 36.00 m
            </text>
          </DraftLabels>
        </BlueprintFrame>
      );

    case 'pabellon-surquillo':
      return (
        <BlueprintFrame scaleLabel={project.scaleLabel} title={project.title}>
          {[92, 182, 272, 362, 452].map((x, idx) => (
            <g key={x}>
              <DraftLine x1={x} y1={42} x2={x} y2={292} stroke="#C49A6C" strokeWidth="0.45" strokeDasharray="5 3" strokeOpacity="0.8" delay={0.08 + idx * 0.04} duration={0.42} />
              <DraftCircle cx={x} cy={30} r={8} fill="#FFFFFF" stroke="#C49A6C" strokeWidth="0.8" delay={0.1 + idx * 0.04} duration={0.34} />
              <motion.text
                x={x}
                y={33}
                textAnchor="middle"
                fontSize="7"
                fill="#111214"
                fontFamily="var(--font-mono), monospace"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.34 + idx * 0.03 }}
              >
                {idx + 1}
              </motion.text>
            </g>
          ))}
          <DraftRect x={92} y={74} width={360} height={204} fill="#FFFFFF" stroke="#111214" strokeWidth="2.2" delay={0.14} duration={0.68} />
          <DraftRect x={182} y={134} width={180} height={84} fill="#E5E5E0" stroke="#111214" strokeWidth="1.4" delay={0.28} duration={0.5} />
          <DraftLine x1={182} y1={134} x2={362} y2={218} stroke="#C49A6C" strokeWidth="0.6" strokeDasharray="4 3" delay={0.46} duration={0.36} />
          <DraftLine x1={362} y1={134} x2={182} y2={218} stroke="#C49A6C" strokeWidth="0.6" strokeDasharray="4 3" delay={0.48} duration={0.36} />
          <DraftCircle cx={216} cy={176} r={14} fill="none" stroke="#111214" strokeWidth="0.7" strokeDasharray="2 2" delay={0.52} duration={0.34} />
          <DraftCircle cx={328} cy={176} r={14} fill="none" stroke="#111214" strokeWidth="0.7" strokeDasharray="2 2" delay={0.54} duration={0.34} />
          <DraftLine x1={182} y1={74} x2={182} y2={134} stroke="#111214" strokeWidth="1" strokeDasharray="6 3" delay={0.38} duration={0.36} />
          <DraftLine x1={362} y1={74} x2={362} y2={134} stroke="#111214" strokeWidth="1" strokeDasharray="6 3" delay={0.4} duration={0.36} />
          <DraftLine x1={182} y1={218} x2={182} y2={278} stroke="#111214" strokeWidth="1" strokeDasharray="6 3" delay={0.42} duration={0.36} />
          <DraftLine x1={362} y1={218} x2={362} y2={278} stroke="#111214" strokeWidth="1" strokeDasharray="6 3" delay={0.44} duration={0.36} />
          {[92, 182, 272, 362, 452].map((cx, ci) =>
            [74, 134, 218, 278].map((cy, ri) => (
              <motion.rect
                key={`${cx}-${cy}`}
                x={cx - 3}
                y={cy - 3}
                width={6}
                height={6}
                fill="#111214"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: 0.48 + (ci + ri) * 0.018, ease: ARCH_EASE }}
              />
            )),
          )}
          <DraftPolygon points="244,278 300,278 300,294 244,294" fill="#F8F8F6" stroke="#111214" strokeWidth="0.9" delay={0.46} duration={0.4} />
          <DraftLabels delay={0.62} textAnchor="middle" fontFamily="var(--font-mono), monospace">
            <text x={272} y={108} fontSize="7" fill="#111214">SALA DE EXPOSICIÓN PRINCIPAL</text>
            <text x={272} y={180} fontSize="7" fill="#111214">PATIO CENTRAL</text>
            <text x={137} y={180} fontSize="6.5" fill="#111214">TALLER</text>
            <text x={407} y={180} fontSize="6.5" fill="#111214">LECTURA</text>
            <text x={272} y={252} fontSize="6.5" fill="#111214">ATRIO / COLUMNATA</text>
            <text x={272} y={289} fontSize="5.5" fill="#8F683E">INGRESO</text>
          </DraftLabels>
        </BlueprintFrame>
      );

    case 'asia-terracota':
      return (
        <BlueprintFrame scaleLabel={project.scaleLabel} title={project.title}>
          {[92, 212, 332, 452].map((x, idx) => (
            <g key={x}>
              <DraftLine x1={x} y1={42} x2={x} y2={292} stroke="#C49A6C" strokeWidth="0.45" strokeDasharray="5 3" strokeOpacity="0.8" delay={0.08 + idx * 0.05} duration={0.42} />
              <DraftCircle cx={x} cy={30} r={8} fill="#FFFFFF" stroke="#C49A6C" strokeWidth="0.8" delay={0.1 + idx * 0.05} duration={0.34} />
              <motion.text
                x={x}
                y={33}
                textAnchor="middle"
                fontSize="7"
                fill="#111214"
                fontFamily="var(--font-mono), monospace"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.34 + idx * 0.03 }}
              >
                {String.fromCharCode(65 + idx)}
              </motion.text>
            </g>
          ))}
          <DraftRect x={92} y={76} width={360} height={82} fill="#FFFFFF" stroke="#111214" strokeWidth="2.2" delay={0.16} duration={0.62} />
          <DraftRect x={332} y={158} width={120} height={116} fill="#FFFFFF" stroke="#111214" strokeWidth="2.2" delay={0.24} duration={0.58} />
          <DraftRect x={92} y={158} width={240} height={116} fill="#F8F8F6" stroke="#111214" strokeWidth="1" delay={0.3} duration={0.52} />
          <DraftRect x={110} y={226} width={196} height={32} fill="#E5E5E0" stroke="#111214" strokeWidth="1" delay={0.4} duration={0.46} />
          <DraftRect x={212} y={76} width={36} height={82} fill="#E5E5E0" stroke="#C49A6C" strokeWidth="1.1" strokeDasharray="4 2" delay={0.46} duration={0.36} />
          <DraftLine x1={332} y1={76} x2={332} y2={158} stroke="#111214" strokeWidth="1.2" delay={0.38} duration={0.38} />
          <DraftLine x1={332} y1={216} x2={452} y2={216} stroke="#111214" strokeWidth="1.2" delay={0.42} duration={0.38} />
          <DraftLabels delay={0.62} textAnchor="middle" fontFamily="var(--font-mono), monospace">
            <text x={152} y={120} fontSize="7" fill="#111214">PABELLÓN PPAL.</text>
            <text x={230} y={120} fontSize="5.5" fill="#8F683E" transform="rotate(-90 230 120)">ZAGUÁN</text>
            <text x={290} y={120} fontSize="6.5" fill="#111214">ESTAR / COC.</text>
            <text x={392} y={120} fontSize="6.5" fill="#111214">COMEDOR</text>
            <text x={392} y={190} fontSize="6.5" fill="#111214">INVITADOS 01</text>
            <text x={392} y={248} fontSize="6.5" fill="#111214">INVITADOS 02</text>
            <text x={212} y={196} fontSize="7" fill="#111214">TERRAZA SOTAVENTO</text>
            <text x={208} y={245} fontSize="6.5" fill="#111214">PISCINA 18.00 m</text>
          </DraftLabels>
        </BlueprintFrame>
      );

    case 'oficinas-conquistadores':
      return (
        <BlueprintFrame scaleLabel={project.scaleLabel} title={project.title}>
          {[96, 186, 276, 366, 456].map((x, idx) => (
            <g key={x}>
              <DraftLine x1={x} y1={42} x2={x} y2={292} stroke="#C49A6C" strokeWidth="0.45" strokeDasharray="5 3" strokeOpacity="0.8" delay={0.08 + idx * 0.04} duration={0.42} />
              <DraftCircle cx={x} cy={30} r={8} fill="#FFFFFF" stroke="#C49A6C" strokeWidth="0.8" delay={0.1 + idx * 0.04} duration={0.34} />
              <motion.text
                x={x}
                y={33}
                textAnchor="middle"
                fontSize="7"
                fill="#111214"
                fontFamily="var(--font-mono), monospace"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.34 + idx * 0.03 }}
              >
                {String.fromCharCode(65 + idx)}
              </motion.text>
            </g>
          ))}
          <DraftRect x={96} y={76} width={360} height={198} fill="#FFFFFF" stroke="#111214" strokeWidth="2.2" delay={0.14} duration={0.68} />
          {Array.from({ length: 18 }).map((_, i) => (
            <DraftLine key={i} x1={104 + i * 20} y1={68} x2={104 + i * 20} y2={76} stroke="#C49A6C" strokeWidth="1.2" delay={0.34 + i * 0.015} duration={0.22} />
          ))}
          <DraftRect x={312} y={182} width={144} height={92} fill="#E5E5E0" stroke="#111214" strokeWidth="1.8" delay={0.28} duration={0.5} />
          <DraftRect x={324} y={194} width={40} height={36} fill="#FFFFFF" stroke="#111214" strokeWidth="0.9" delay={0.4} duration={0.36} />
          <DraftRect x={372} y={194} width={34} height={66} fill="#FFFFFF" stroke="#111214" strokeWidth="0.9" delay={0.42} duration={0.38} />
          {Array.from({ length: 8 }).map((_, i) => (
            <DraftLine key={i} x1={372} y1={201 + i * 7.5} x2={406} y2={201 + i * 7.5} stroke="#111214" strokeWidth="0.5" delay={0.48 + i * 0.02} duration={0.2} />
          ))}
          <DraftRect x={366} y={76} width={90} height={64} fill="#F8F8F6" stroke="#111214" strokeWidth="1.1" strokeDasharray="5 2" delay={0.38} duration={0.38} />
          {[122, 162, 202].map((y, idx) => (
            <DraftRect key={y} x={128} y={y} width={140} height={16} fill="none" stroke="#666662" strokeWidth="0.65" delay={0.42 + idx * 0.05} duration={0.36} />
          ))}
          {[
            [93, 73], [183, 73], [273, 73], [363, 73], [453, 73],
            [93, 271], [183, 271], [273, 271],
          ].map(([cx, cy], idx) => (
            <motion.rect
              key={`${cx}-${cy}`}
              x={cx}
              y={cy}
              width={6}
              height={6}
              fill="#111214"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.24, delay: 0.5 + idx * 0.025, ease: ARCH_EASE }}
            />
          ))}
          <DraftLabels delay={0.62} textAnchor="middle" fontFamily="var(--font-mono), monospace">
            <text x={200} y={108} fontSize="7" fill="#111214">PLANTA LIBRE POSTENSADA · 420 m²</text>
            <text x={411} y={110} fontSize="6" fill="#8F683E">TERRAZA VERDE</text>
            <text x={344} y={214} fontSize="5.5" fill="#111214">ASC.</text>
            <text x={432} y={230} fontSize="5.5" fill="#111214">SSHH</text>
            <text x={280} y={297} fontSize="6.5" fill="#111214">NÚCLEO DESPLAZADO · TRIPLE FRENTE DE LUZ</text>
          </DraftLabels>
        </BlueprintFrame>
      );

    case 'galeria-malecon':
    default:
      return (
        <BlueprintFrame scaleLabel={project.scaleLabel} title={project.title}>
          <DraftRect x={80} y={84} width={400} height={180} fill="#FFFFFF" stroke="#111214" strokeWidth="2.2" delay={0.14} duration={0.68} />
          <DraftRect x={80} y={84} width={52} height={180} fill="#F8F8F6" stroke="#111214" strokeWidth="1.2" delay={0.26} duration={0.48} />
          <DraftLine x1={224} y1={84} x2={224} y2={150} stroke="#111214" strokeWidth="2" delay={0.32} duration={0.36} />
          <DraftLine x1={224} y1={182} x2={224} y2={264} stroke="#111214" strokeWidth="2" delay={0.36} duration={0.38} />
          <DraftLine x1={336} y1={84} x2={336} y2={150} stroke="#111214" strokeWidth="2" delay={0.34} duration={0.36} />
          <DraftLine x1={336} y1={182} x2={336} y2={264} stroke="#111214" strokeWidth="2" delay={0.38} duration={0.38} />
          {[148, 250, 360].map((x, idx) => (
            <DraftRect key={x} x={x} y={118} width={60} height={96} fill="none" stroke="#C49A6C" strokeWidth="0.7" strokeDasharray="5 3" delay={0.42 + idx * 0.06} duration={0.36} />
          ))}
          <DraftRect x={132} y={232} width={296} height={32} fill="#E5E5E0" stroke="#111214" strokeWidth="0.9" delay={0.38} duration={0.48} />
          <DraftLine x1={142} y1={248} x2={414} y2={248} stroke="#111214" strokeWidth="0.7" delay={0.5} duration={0.46} />
          <DraftPolygon points="142,248 152,244 152,252" fill="#C49A6C" delay={0.58} duration={0.28} />
          <DraftRect x={428} y={84} width={52} height={180} fill="#E5E5E0" stroke="#111214" strokeWidth="1.2" delay={0.28} duration={0.48} />
          <DraftLabels delay={0.62} textAnchor="middle" fontFamily="var(--font-mono), monospace">
            <text x={106} y={174} fontSize="6" fill="#111214" transform="rotate(-90 106 174)">
              MIRADOR OESTE
            </text>
            <text x={178} y={168} fontSize="7" fill="#111214">SALA 01</text>
            <text x={280} y={168} fontSize="7" fill="#111214">SALA 02</text>
            <text x={386} y={168} fontSize="7" fill="#111214">SALA 03</text>
            <text x={280} y={259} fontSize="5.5" fill="#111214">RAMPA ACCESIBLE (+0.00 → +1.20)</text>
            <text x={454} y={174} fontSize="6" fill="#111214" transform="rotate(-90 454 174)">
              CAFÉ / ARCHIVO
            </text>
            <text x={280} y={297} fontSize="6.5" fill="#111214">RECORRIDO EN ENFILADA · LUCERNARIOS NORTE</text>
          </DraftLabels>
        </BlueprintFrame>
      );
  }
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function VerticeArquitectosSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFeaturedIdx, setActiveFeaturedIdx] = useState<number>(0);
  const [activeFilter, setActiveFilter] = useState<FilterOption>('Todos');
  const [hoveredArchiveId, setHoveredArchiveId] = useState<string>(PROJECTS[0].id);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [drawingView, setDrawingView] = useState<DrawingView>('planta');

  // Mesa de Encargos form state
  const [typology, setTypology] = useState<Typology>('Casas de Playa');
  const [zone, setZone] = useState<ZoneOption>('Asia / Sur');
  const [areaM2, setAreaM2] = useState<number>(480);
  const [targetYear, setTargetYear] = useState<string>('2027');
  const [contactName, setContactName] = useState<string>('');
  const [contactEmail, setContactEmail] = useState<string>('');
  const [projectNotes, setProjectNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<DossierConfirmation | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const areaSliderId = useId();
  const nameInputId = useId();
  const emailInputId = useId();
  const notesInputId = useId();
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroVisualRef = useRef<HTMLDivElement | null>(null);
  const cadCoordTextRef = useRef<HTMLSpanElement | null>(null);

  const [isFinePointer, setIsFinePointer] = useState(false);
  const [cadCrosshairActive, setCadCrosshairActive] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroMediaY = useTransform(heroScrollProgress, [0, 1], ['-4%', '6%']);
  const heroMediaScale = useTransform(heroScrollProgress, [0, 1], [1.0, 1.07]);

  const rawCursorX = useMotionValue(0);
  const rawCursorY = useMotionValue(0);
  const rawBadgeX = useMotionValue(12);
  const rawBadgeY = useMotionValue(12);
  const crosshairX = useSpring(rawCursorX, { stiffness: 620, damping: 44, mass: 0.25 });
  const crosshairY = useSpring(rawCursorY, { stiffness: 620, damping: 44, mass: 0.25 });
  const badgeX = useSpring(rawBadgeX, { stiffness: 520, damping: 42, mass: 0.3 });
  const badgeY = useSpring(rawBadgeY, { stiffness: 520, damping: 42, mass: 0.3 });

  const activeFeaturedMeta = FEATURED_HERO_WORKS[activeFeaturedIdx] ?? FEATURED_HERO_WORKS[0];
  const activeFeaturedProject =
    PROJECTS.find((p) => p.id === activeFeaturedMeta.projectId) ?? PROJECTS[0];

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncPointer = () => setIsFinePointer(mq.matches);
    syncPointer();
    mq.addEventListener('change', syncPointer);
    return () => mq.removeEventListener('change', syncPointer);
  }, []);

  const handleHeroPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isFinePointer || event.pointerType !== 'mouse' || !heroVisualRef.current) return;
    const rect = heroVisualRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
    rawCursorX.set(x);
    rawCursorY.set(y);
    const nextBadgeX = x > rect.width - 216 ? Math.max(12, x - 208) : x + 12;
    const nextBadgeY = y < 44 ? Math.min(rect.height - 34, y + 12) : y - 30;
    rawBadgeX.set(nextBadgeX);
    rawBadgeY.set(nextBadgeY);
    if (cadCoordTextRef.current) {
      const rx = String(Math.round(x)).padStart(4, '0');
      const ry = String(Math.round(y)).padStart(4, '0');
      const scaleText = activeFeaturedProject.scaleLabel.replace('.', '');
      cadCoordTextRef.current.textContent = `X: ${rx} · Y: ${ry} · ${scaleText}`;
    }
    if (!cadCrosshairActive) setCadCrosshairActive(true);
  };

  const handleHeroPointerLeave = () => {
    setCadCrosshairActive(false);
  };

  const filteredProjects =
    activeFilter === 'Todos'
      ? PROJECTS
      : PROJECTS.filter((p) => p.typology === activeFilter);

  const previewArchiveProject =
    filteredProjects.find((p) => p.id === hoveredArchiveId) ??
    filteredProjects[0] ??
    PROJECTS[0];

  const selectedIndex =
    selectedProjectId === null
      ? -1
      : PROJECTS.findIndex((p) => p.id === selectedProjectId);
  const selectedProject = selectedIndex >= 0 ? PROJECTS[selectedIndex] : null;

  useEffect(() => {
    if (!selectedProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProjectId(null);
      } else if (event.key === 'ArrowRight') {
        const next = PROJECTS[(selectedIndex + 1) % PROJECTS.length];
        setSelectedProjectId(next.id);
      } else if (event.key === 'ArrowLeft') {
        const prev = PROJECTS[(selectedIndex - 1 + PROJECTS.length) % PROJECTS.length];
        setSelectedProjectId(prev.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedProject, selectedIndex]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [mobileMenuOpen]);

  const openProjectModal = (projectId: string) => {
    setDrawingView('planta');
    setSelectedProjectId(projectId);
  };

  const navigateModal = (direction: 1 | -1) => {
    if (selectedIndex < 0) return;
    const nextIdx = (selectedIndex + direction + PROJECTS.length) % PROJECTS.length;
    setSelectedProjectId(PROJECTS[nextIdx].id);
  };

  const handleRequestSimilar = (project: ArchProject) => {
    setTypology(project.typology);
    setZone(project.zone);
    const clampedArea = Math.min(2500, Math.max(120, Math.round(project.areaM2 / 10) * 10));
    setAreaM2(clampedArea);
    setProjectNotes(`Referencia del archivo: ${project.title} (${project.code}).`);
    setConfirmation(null);
    setFormError(null);
    setSelectedProjectId(null);
    const section = document.getElementById('encargo');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 350);
  };

  const handleSubmitBrief = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = contactName.trim();
    const trimmedEmail = contactEmail.trim();

    if (trimmedName.length < 2) {
      setFormError('Indica tu nombre o razón social para registrar el dossier.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setFormError('Ingresa un correo electrónico válido para enviar la ficha preliminar.');
      return;
    }

    setFormError(null);
    setCopiedRef(false);
    setConfirmation({
      referenceId: computeDossierReference(typology, zone, areaM2, targetYear, trimmedName),
      typology,
      zone,
      areaM2,
      targetYear,
      contactName: trimmedName,
      contactEmail: trimmedEmail,
      notes: projectNotes.trim() || 'Sin observaciones adicionales.',
      estimatedMonths: getTimelineEstimate(typology, areaM2),
    });
  };

  const handleCopyReference = () => {
    if (!confirmation) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(confirmation.referenceId);
    }
    setCopiedRef(true);
  };

  const scaleFactor = (areaM2 - 120) / (2500 - 120);
  const schematicSide = Math.round(44 + Math.sqrt(Math.max(0, scaleFactor)) * 60);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-[#F8F8F6] text-[#111214] overflow-x-clip selection:bg-[#C49A6C] selection:text-[#111214]"
        style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
      >
        {/* ---------------------------------------------------------------- */}
        {/* 01 · Split-Grammar Minimal Top Bar                               */}
        {/* ---------------------------------------------------------------- */}
        <header className="sticky top-0 z-40 w-full">
          <div className="relative">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Left dark panel half */}
            <div className="bg-[#111214] text-[#F8F8F6] border-b border-[#F8F8F6]/12 px-5 sm:px-8 lg:px-12 xl:px-14 h-16 flex items-center justify-between gap-4">
              <a
                href="#inicio"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-3.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C49A6C]"
              >
                {/* Minimal geometric architectural corner mark */}
                <span
                  aria-hidden="true"
                  className="relative w-5 h-5 shrink-0 border-l-2 border-t-2 border-[#C49A6C] flex items-end justify-end"
                >
                  <span className="w-1.5 h-1.5 bg-[#F8F8F6]" />
                </span>
                <span
                  className="text-base sm:text-lg font-bold tracking-[0.2em] uppercase leading-none text-[#F8F8F6]"
                  style={{ fontFamily: 'var(--font-space), sans-serif' }}
                >
                  VÉRTICE
                </span>
                <span
                  className="hidden sm:inline-block text-[10px] tracking-[0.16em] uppercase text-[#C49A6C] border-l border-[#F8F8F6]/20 pl-3"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  EST. 2000 · LIMA
                </span>
              </a>

              <span
                className="hidden lg:inline-block text-[10px] tracking-[0.14em] uppercase text-[#F8F8F6]/55"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                12°07&apos;24&quot;S · 77°01&apos;48&quot;O
              </span>

              {/* Mobile drawer trigger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                className="lg:hidden inline-flex items-center gap-2 px-3 py-1.5 border border-[#F8F8F6]/20 text-[10px] tracking-[0.16em] uppercase text-[#F8F8F6] hover:border-[#C49A6C] hover:text-[#C49A6C] transition-colors cursor-pointer"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <span>{mobileMenuOpen ? 'Cerrar' : 'Menú'}</span>
                {mobileMenuOpen ? (
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Menu className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* Right gallery-white nav half (desktop) */}
            <div className="hidden lg:flex bg-[#F8F8F6] text-[#111214] border-b border-[#D8D8D4] px-10 xl:px-14 h-16 items-center justify-between gap-6">
              <nav aria-label="Navegación principal" className="flex items-center gap-8">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="group inline-flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-[#111214]/80 hover:text-[#111214] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#111214]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span className="text-[#8F683E] transition-colors group-hover:text-[#111214]">
                      {item.index}
                    </span>
                    <span className="relative">
                      {item.label}
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-[#C49A6C] transition-all duration-300 group-hover:w-full"
                      />
                    </span>
                  </a>
                ))}
              </nav>

              <a
                href="#encargo"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#111214] text-[#F8F8F6] hover:bg-[#C49A6C] hover:text-[#111214] transition-colors text-[10px] font-medium tracking-[0.16em] uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A6C]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <span>Nuevo encargo</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothScrollProgress, transformOrigin: '0% 50%' }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#C49A6C] z-10"
          />
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="mobile-nav-drawer"
                aria-label="Menú móvil"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: ARCH_EASE }}
                className="lg:hidden overflow-hidden bg-[#111214] text-[#F8F8F6] border-b border-[#C49A6C]/40"
              >
                <div className="divide-y divide-[#F8F8F6]/10">
                  {NAV_LINKS.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between px-5 py-4 text-xs tracking-[0.16em] uppercase text-[#F8F8F6] active:bg-[#1C1E22]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <span className="flex items-center gap-3">
                        <span className="text-[#C49A6C]">{item.index}</span>
                        <span>{item.label}</span>
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-[#C49A6C]" aria-hidden="true" />
                    </a>
                  ))}
                  <div
                    className="px-5 py-4 flex items-center justify-between text-[10px] tracking-[0.14em] uppercase text-[#A6A6A1]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>Miraflores, Lima</span>
                    <span>12°07&apos;24&quot;S · 77°01&apos;48&quot;O</span>
                  </div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main id="inicio">
          {/* -------------------------------------------------------------- */}
          {/* 02 · True 50/50 Split-Screen Architectural Hero                */}
          {/* -------------------------------------------------------------- */}
          <section
            ref={heroSectionRef}
            className="grid grid-cols-1 lg:grid-cols-2 min-h-[88vh] border-b border-[#D8D8D4]"
          >
            {/* LEFT 50% — Obsidian Architectural Panel */}
            <div className="bg-[#111214] text-[#F8F8F6] px-5 sm:px-8 lg:px-12 xl:px-14 py-10 sm:py-12 lg:py-12 flex flex-col justify-between gap-10">
              {/* Top metadata strip */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: ARCH_EASE }}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F8F8F6]/12 pb-4 text-[10px] tracking-[0.16em] uppercase"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <span className="inline-flex items-center gap-2 text-[#C49A6C]">
                  <span className="w-1.5 h-1.5 bg-[#C49A6C]" aria-hidden="true" />
                  <span>MIRAFLORES · EST. 2000</span>
                </span>
                <span className="text-[#A6A6A1]">ARQUITECTURA &amp; DISEÑO URBANO</span>
              </motion.div>

              {/* Monumental headline + lead + CTAs */}
              <div className="space-y-6 lg:space-y-7 my-auto py-2">
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.06, ease: ARCH_EASE }}
                  className="text-[11px] tracking-[0.2em] uppercase text-[#C49A6C]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  CONCRETO VISTO · CLIMA COSTERO · BIM
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.12, ease: ARCH_EASE }}
                  className="text-[clamp(2.45rem,5.4vw,5.1rem)] font-medium tracking-[-0.04em] leading-[0.94] uppercase text-[#F8F8F6] break-words"
                  style={{ fontFamily: 'var(--font-space), sans-serif' }}
                >
                  ESPACIO,
                  <br />
                  LUZ Y{' '}
                  <span className="text-[#C49A6C]">ESTRUCTURA</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2, ease: ARCH_EASE }}
                  className="text-sm sm:text-[15px] leading-relaxed text-[#D8D8D4]/80 max-w-[46ch]"
                >
                  Oficina de arquitectura en Lima especializada en vivienda multifamiliar, residencias frente al Pacífico y edificios cívicos de rigor estructural.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.26, ease: ARCH_EASE }}
                  className="flex flex-wrap items-center gap-3 pt-1"
                >
                  <a
                    href="#obras"
                    className="inline-flex items-center gap-3 px-6 py-3.5 bg-[#C49A6C] text-[#111214] text-[11px] font-semibold tracking-[0.16em] uppercase hover:bg-[#d5b085] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8F8F6]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>Explorar obras</span>
                    <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="#encargo"
                    className="inline-flex items-center gap-3 px-6 py-3.5 border border-[#F8F8F6]/25 text-[#F8F8F6] text-[11px] font-medium tracking-[0.16em] uppercase hover:border-[#C49A6C] hover:text-[#C49A6C] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A6C]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>Solicitar encargo</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </motion.div>
              </div>

              {/* Interactive Featured Work Switcher (01–04) */}
              <div className="border-t border-[#F8F8F6]/12 pt-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="text-[10px] tracking-[0.16em] uppercase text-[#A6A6A1]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    OBRA DESTACADA
                  </span>
                  <div
                    role="tablist"
                    aria-label="Seleccionar obra destacada"
                    className="flex items-center gap-1"
                  >
                    {FEATURED_HERO_WORKS.map((item, idx) => {
                      const isActive = idx === activeFeaturedIdx;
                      return (
                        <button
                          key={item.slot}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`Ver obra destacada ${item.slot}`}
                          onClick={() => setActiveFeaturedIdx(idx)}
                          className={`relative px-3 py-1.5 text-[11px] tracking-[0.14em] transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C49A6C] ${
                            isActive
                              ? 'text-[#111214] font-semibold'
                              : 'text-[#A6A6A1] hover:text-[#F8F8F6]'
                          }`}
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="featured-slot-bg"
                              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                              className="absolute inset-0 bg-[#C49A6C]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{item.slot}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live metrics readout */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFeaturedProject.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: ARCH_EASE }}
                    className="space-y-3"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2
                        className="text-xl sm:text-2xl font-medium tracking-[-0.025em] text-[#F8F8F6]"
                        style={{ fontFamily: 'var(--font-space), sans-serif' }}
                      >
                        {activeFeaturedProject.title}
                      </h2>
                      <button
                        type="button"
                        onClick={() => openProjectModal(activeFeaturedProject.id)}
                        className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase text-[#C49A6C] hover:text-[#F8F8F6] transition-colors cursor-pointer"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        <span>Ver plano</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div
                      className="grid grid-cols-2 sm:grid-cols-4 border-t border-l border-[#F8F8F6]/12 text-[11px]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <div className="p-2.5 border-r border-b border-[#F8F8F6]/12">
                        <span className="block text-[9px] tracking-[0.14em] uppercase text-[#A6A6A1]">
                          Superficie
                        </span>
                        <span className="block mt-0.5 text-[#F8F8F6]">
                          {formatNumber(activeFeaturedProject.areaM2)} m²
                        </span>
                      </div>
                      <div className="p-2.5 border-r border-b border-[#F8F8F6]/12">
                        <span className="block text-[9px] tracking-[0.14em] uppercase text-[#A6A6A1]">
                          Año
                        </span>
                        <span className="block mt-0.5 text-[#F8F8F6]">
                          {activeFeaturedProject.year}
                        </span>
                      </div>
                      <div className="p-2.5 border-r border-b border-[#F8F8F6]/12">
                        <span className="block text-[9px] tracking-[0.14em] uppercase text-[#A6A6A1]">
                          Tipología
                        </span>
                        <span className="block mt-0.5 text-[#C49A6C] truncate">
                          {activeFeaturedProject.typology}
                        </span>
                      </div>
                      <div className="p-2.5 border-r border-b border-[#F8F8F6]/12">
                        <span className="block text-[9px] tracking-[0.14em] uppercase text-[#A6A6A1]">
                          Material
                        </span>
                        <span className="block mt-0.5 text-[#F8F8F6] truncate">
                          {activeFeaturedProject.materiality}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* RIGHT 50% — Full-Bleed Looping Architectural Video with Parallax & CAD Crosshair */}
            <div
              ref={heroVisualRef}
              onPointerMove={handleHeroPointerMove}
              onPointerLeave={handleHeroPointerLeave}
              className="relative min-h-[420px] sm:min-h-[520px] lg:min-h-full bg-[#1C1E22] overflow-hidden lg:cursor-crosshair"
            >
              <motion.div
                style={{ y: heroMediaY, scale: heroMediaScale }}
                className="absolute inset-x-0 -top-[8%] -bottom-[8%] will-change-transform"
              >
                <motion.video
                  src="/videos/demo-vertice.mp4"
                  poster="/images/projects/vertice-arquitectos.webp"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Arquitectura contemporánea en concreto visto y madera diseñada por Vértice Arquitectos en la costa de Lima"
                  className="w-full h-full object-cover block"
                  animate={{
                    objectPosition: activeFeaturedMeta.objectPosition,
                    scale: activeFeaturedMeta.zoom,
                  }}
                  transition={{ duration: 0.85, ease: ARCH_EASE }}
                />
              </motion.div>

              {/* Subtle tonal edge scrim for crisp dimension callout legibility */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111214]/35 via-transparent to-[#111214]/15"
              />

              {/* Featured-Work Technical Ochre Axis Lines */}
              <motion.div
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-px bg-[#C49A6C]/65 pointer-events-none"
                animate={{
                  left: `${activeFeaturedMeta.reticleX}%`,
                  opacity: cadCrosshairActive ? 0.3 : 1,
                }}
                transition={{ duration: 0.7, ease: ARCH_EASE }}
              />
              <motion.div
                aria-hidden="true"
                className="absolute left-0 right-0 h-px bg-[#C49A6C]/65 pointer-events-none"
                animate={{
                  top: `${activeFeaturedMeta.reticleY}%`,
                  opacity: cadCrosshairActive ? 0.3 : 1,
                }}
                transition={{ duration: 0.7, ease: ARCH_EASE }}
              />

              {/* Moving precision optical reticle circle */}
              <motion.div
                aria-hidden="true"
                className="absolute w-14 h-14 -ml-7 -mt-7 border border-[#C49A6C] pointer-events-none flex items-center justify-center"
                animate={{
                  left: `${activeFeaturedMeta.reticleX}%`,
                  top: `${activeFeaturedMeta.reticleY}%`,
                }}
                transition={{ duration: 0.7, ease: ARCH_EASE }}
              >
                <span className="w-2 h-2 bg-[#C49A6C]" />
                <span className="absolute -top-5 left-0 whitespace-nowrap text-[9px] tracking-[0.14em] uppercase text-[#F8F8F6] bg-[#111214] px-1.5 py-0.5"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  {activeFeaturedMeta.axisCode}
                </span>
              </motion.div>

              {/* Desktop Fine-Pointer Cursor-Tracking CAD Crosshair Overlay */}
              {isFinePointer && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-150"
                  style={{ opacity: cadCrosshairActive ? 1 : 0 }}
                >
                  <motion.div
                    style={{ x: crosshairX }}
                    className="absolute top-0 bottom-0 left-0 w-px bg-[#C49A6C]/45"
                  />
                  <motion.div
                    style={{ y: crosshairY }}
                    className="absolute left-0 right-0 top-0 h-px bg-[#C49A6C]/45"
                  />
                  <motion.div
                    style={{ x: crosshairX, y: crosshairY }}
                    className="absolute top-0 left-0 -ml-1.5 -mt-1.5 w-3 h-3 border border-[#C49A6C]"
                  />
                  <motion.div
                    style={{ x: badgeX, y: badgeY, fontFamily: 'var(--font-mono), monospace' }}
                    className="absolute top-0 left-0 bg-[#111214]/92 border border-[#C49A6C]/55 px-2 py-1 text-[9px] tracking-[0.12em] uppercase text-[#F8F8F6] whitespace-nowrap"
                  >
                    <span ref={cadCoordTextRef}>
                      X: 0420 · Y: 0280 · {activeFeaturedProject.scaleLabel.replace('.', '')}
                    </span>
                  </motion.div>
                </div>
              )}

              {/* Corner drafting brackets */}
              <span aria-hidden="true" className="hidden sm:block absolute top-5 left-5 w-6 h-6 border-t-2 border-l-2 border-[#C49A6C] pointer-events-none" />
              <span aria-hidden="true" className="hidden sm:block absolute top-5 right-5 w-6 h-6 border-t-2 border-r-2 border-[#C49A6C] pointer-events-none" />

              {/* Top-left scale & code pill */}
              <div
                className="absolute top-6 left-6 sm:top-8 sm:left-8 flex items-center gap-2.5 bg-[#111214] border border-[#C49A6C]/50 px-3.5 py-2 text-[10px] tracking-[0.14em] uppercase text-[#F8F8F6]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <span className="text-[#C49A6C] font-semibold">
                  {activeFeaturedProject.code}
                </span>
                <span className="text-[#F8F8F6]/35">/</span>
                <span>{activeFeaturedProject.scaleLabel}</span>
                <span className="hidden sm:inline text-[#F8F8F6]/35">·</span>
                <span className="hidden sm:inline text-[#C49A6C]">
                  {activeFeaturedMeta.elevationReadout}
                </span>
              </div>

              {/* Right-edge vertical elevation ruler */}
              <div
                aria-hidden="true"
                className="hidden sm:flex absolute right-6 top-20 bottom-28 w-14 flex-col justify-between items-end pointer-events-none"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                {activeFeaturedProject.datumTicks.map((tick) => (
                  <div key={tick} className="flex items-center gap-1.5">
                    <span className="text-[9px] tracking-[0.1em] text-[#F8F8F6] bg-[#111214] px-1 py-0.5">
                      {tick}
                    </span>
                    <span className="w-2.5 h-px bg-[#C49A6C]" />
                  </div>
                ))}
                {/* Sliding datum needle */}
                <div className="absolute right-0 top-0 bottom-0 w-px bg-[#F8F8F6]/30" />
                <motion.span
                  className="absolute right-[-3px] w-2 h-2 bg-[#C49A6C]"
                  animate={{ top: `${100 - activeFeaturedMeta.needlePercent}%` }}
                  transition={{ duration: 0.7, ease: ARCH_EASE }}
                />
              </div>

              {/* Bottom datum caption bar */}
              <div className="absolute inset-x-0 bottom-0 bg-[#111214] border-t border-[#C49A6C]/50 px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p
                    className="text-[10px] tracking-[0.14em] uppercase text-[#C49A6C]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    LÁMINA {activeFeaturedMeta.slot} / 04 · {activeFeaturedProject.location}
                  </p>
                  <p className="text-xs sm:text-sm text-[#F8F8F6]/90 truncate mt-0.5">
                    {activeFeaturedProject.system}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openProjectModal(activeFeaturedProject.id)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#C49A6C]/60 text-[#F8F8F6] hover:bg-[#C49A6C] hover:text-[#111214] transition-colors text-[10px] tracking-[0.14em] uppercase shrink-0 cursor-pointer"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  <Maximize2 className="w-3 h-3" aria-hidden="true" />
                  <span>Abrir expediente</span>
                </button>
              </div>
            </div>
          </section>

          {/* -------------------------------------------------------------- */}
          {/* 03 · #obras Monumental Horizontal / Tabular Project Archive    */}
          {/* -------------------------------------------------------------- */}
          <section id="obras" className="bg-[#F8F8F6] text-[#111214] border-b border-[#D8D8D4] scroll-mt-16">
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 py-16 sm:py-24">
              {/* Section Heading */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, ease: ARCH_EASE }}
                className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#111214]"
              >
                <div>
                  <p
                    className="text-[11px] tracking-[0.18em] uppercase text-[#8F683E] mb-3"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    01 / ARCHIVO DE OBRAS
                  </p>
                  <h2
                    className="text-[clamp(2rem,4.5vw,3.6rem)] font-medium tracking-[-0.035em] leading-[0.98] text-[#111214]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Índice técnico seleccionado
                  </h2>
                </div>

                <div className="flex flex-col lg:items-end gap-2">
                  <p className="text-sm text-[#4B4B47] max-w-[40ch] lg:text-right">
                    Pasa el cursor sobre cada fila para previsualizar su elevación o haz clic para abrir planta, corte y especificaciones.
                  </p>
                  <span
                    className="text-[11px] tracking-[0.14em] uppercase text-[#111214]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    MOSTRANDO {String(filteredProjects.length).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')} EXPEDIENTES
                  </span>
                </div>
              </motion.div>

              {/* Typology filter bar */}
              <div
                role="tablist"
                aria-label="Filtrar obras por tipología"
                className="flex flex-wrap items-center gap-x-2 gap-y-2 py-6 border-b border-[#D8D8D4]"
              >
                {FILTER_TABS.map((tab) => {
                  const count =
                    tab === 'Todos'
                      ? PROJECTS.length
                      : PROJECTS.filter((p) => p.typology === tab).length;
                  const isActive = activeFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveFilter(tab);
                        const firstMatch =
                          tab === 'Todos'
                            ? PROJECTS[0]
                            : PROJECTS.find((p) => p.typology === tab);
                        if (firstMatch) setHoveredArchiveId(firstMatch.id);
                      }}
                      className={`relative px-4 py-2.5 text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#111214] ${
                        isActive
                          ? 'text-[#F8F8F6]'
                          : 'text-[#111214] hover:text-[#8F683E]'
                      }`}
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="archive-filter-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 bg-[#111214]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-2">
                        <span>{tab}</span>
                        <span className={isActive ? 'text-[#C49A6C]' : 'text-[#666662]'}>
                          {String(count).padStart(2, '0')}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Split Tabular Archive + Sticky Elevation Inspector */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-4">
                {/* Tabular rows */}
                <div className="lg:col-span-8">
                  {/* Column header strip (desktop) */}
                  <div
                    className="hidden sm:grid sm:grid-cols-12 gap-4 py-3 border-b border-[#D8D8D4] text-[10px] tracking-[0.14em] uppercase text-[#666662]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span className="sm:col-span-1">N°</span>
                    <span className="sm:col-span-5">Obra / Ubicación</span>
                    <span className="sm:col-span-2">Tipología</span>
                    <span className="sm:col-span-2 text-right">Área</span>
                    <span className="sm:col-span-2 text-right">Año</span>
                  </div>

                  <AnimatePresence mode="popLayout">
                    {filteredProjects.map((project, index) => {
                      const isPreviewed = previewArchiveProject.id === project.id;
                      return (
                        <motion.button
                          key={project.id}
                          layout
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.28, ease: ARCH_EASE }}
                          type="button"
                          onMouseEnter={() => setHoveredArchiveId(project.id)}
                          onFocus={() => setHoveredArchiveId(project.id)}
                          onClick={() => openProjectModal(project.id)}
                          className={`group relative w-full text-left border-b border-[#D8D8D4] py-6 sm:py-7 transition-colors cursor-pointer focus:outline-none focus-visible:bg-[#EAEAE6] ${
                            isPreviewed ? 'bg-[#EAEAE6]/55' : 'hover:bg-[#EAEAE6]/40'
                          }`}
                        >
                          {/* Active left ochre accent rule */}
                          <span
                            aria-hidden="true"
                            className={`absolute left-0 top-0 bottom-0 w-[3px] bg-[#C49A6C] transition-opacity duration-200 ${
                              isPreviewed ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          />

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-center pl-4 pr-2 sm:pr-4">
                            <span
                              className="hidden sm:block sm:col-span-1 text-xs tracking-[0.12em] text-[#8F683E] font-medium"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {String(index + 1).padStart(2, '0')}
                            </span>

                            <div className="sm:col-span-5 min-w-0">
                              <div className="flex items-center gap-2 sm:hidden mb-1">
                                <span
                                  className="text-[10px] tracking-[0.14em] uppercase text-[#8F683E]"
                                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                                >
                                  {project.code} · {project.typology}
                                </span>
                              </div>
                              <h3
                                className="text-xl sm:text-2xl xl:text-[1.85rem] font-medium tracking-[-0.03em] leading-tight text-[#111214] transition-transform duration-300 group-hover:translate-x-1.5"
                                style={{ fontFamily: 'var(--font-space), sans-serif' }}
                              >
                                {project.title}
                              </h3>
                              <p className="mt-1 text-xs text-[#666662] transition-transform duration-300 group-hover:translate-x-1.5">
                                {project.location}
                              </p>
                            </div>

                            <span
                              className="hidden sm:block sm:col-span-2 text-[10px] tracking-[0.12em] uppercase text-[#4B4B47]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {project.typology}
                            </span>

                            <div
                              className="hidden sm:block sm:col-span-2 text-right text-xs text-[#111214]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {formatNumber(project.areaM2)} m²
                            </div>

                            <div className="hidden sm:flex sm:col-span-2 items-center justify-end gap-3">
                              <span
                                className="text-xs text-[#666662]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                {project.year}
                              </span>
                              <span className="w-8 h-8 border border-[#D8D8D4] flex items-center justify-center text-[#111214] transition-colors group-hover:bg-[#111214] group-hover:border-[#111214] group-hover:text-[#C49A6C]">
                                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                              </span>
                            </div>

                            {/* Mobile compact metrics row */}
                            <div
                              className="flex sm:hidden items-center justify-between pt-2 border-t border-[#D8D8D4]/70 text-[11px] text-[#4B4B47]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              <span>{formatNumber(project.areaM2)} m² · {project.year}</span>
                              <span className="inline-flex items-center gap-1 text-[#111214] font-medium">
                                Ver plano
                                <ArrowUpRight className="w-3.5 h-3.5 text-[#8F683E]" aria-hidden="true" />
                              </span>
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* Sticky Desktop Elevation Preview Column */}
                <aside className="hidden lg:block lg:col-span-4">
                  <div className="sticky top-24 bg-[#111214] text-[#F8F8F6] border border-[#111214]">
                    <div
                      className="px-5 py-3.5 border-b border-[#F8F8F6]/12 flex items-center justify-between text-[10px] tracking-[0.14em] uppercase"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <span className="text-[#C49A6C] font-medium">
                        {previewArchiveProject.code} · ELEVACIÓN
                      </span>
                      <span className="text-[#A6A6A1]">
                        {previewArchiveProject.scaleLabel}
                      </span>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={previewArchiveProject.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: ARCH_EASE }}
                      >
                        <div className="p-4 bg-[#EAEAE6] border-b border-[#D8D8D4]">
                          <div className="bg-[#FFFFFF] border border-[#111214]/15 p-2">
                            <ProjectElevationSvg id={previewArchiveProject.id} />
                          </div>
                        </div>

                        <div className="p-5 space-y-4">
                          <div>
                            <h3
                              className="text-xl font-medium tracking-[-0.025em] text-[#F8F8F6]"
                              style={{ fontFamily: 'var(--font-space), sans-serif' }}
                            >
                              {previewArchiveProject.title}
                            </h3>
                            <p className="mt-1 text-xs text-[#A6A6A1]">
                              {previewArchiveProject.materiality}
                            </p>
                          </div>

                          <dl
                            className="grid grid-cols-2 border-t border-l border-[#F8F8F6]/12 text-[11px]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            <div className="p-2.5 border-r border-b border-[#F8F8F6]/12">
                              <dt className="text-[9px] tracking-[0.12em] uppercase text-[#A6A6A1]">
                                Niveles
                              </dt>
                              <dd className="mt-0.5 text-[#F8F8F6] truncate">
                                {previewArchiveProject.levels}
                              </dd>
                            </div>
                            <div className="p-2.5 border-r border-b border-[#F8F8F6]/12">
                              <dt className="text-[9px] tracking-[0.12em] uppercase text-[#A6A6A1]">
                                Altura máx.
                              </dt>
                              <dd className="mt-0.5 text-[#C49A6C]">
                                {previewArchiveProject.datumHeight}
                              </dd>
                            </div>
                          </dl>

                          <button
                            type="button"
                            onClick={() => openProjectModal(previewArchiveProject.id)}
                            className="w-full inline-flex items-center justify-between px-4 py-3 bg-[#C49A6C] text-[#111214] text-[10px] font-semibold tracking-[0.16em] uppercase hover:bg-[#d5b085] transition-colors cursor-pointer"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            <span>Inspeccionar planta y corte</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </aside>
              </div>
            </div>
          </section>

          {/* -------------------------------------------------------------- */}
          {/* 04 · #estudio Dark Obsidian Structural Philosophy Band         */}
          {/* -------------------------------------------------------------- */}
          <section id="estudio" className="bg-[#111214] text-[#F8F8F6] scroll-mt-16">
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 py-20 sm:py-28 space-y-20">
              {/* Philosophy thesis */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, ease: ARCH_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 border-t border-[#C49A6C] pt-10"
              >
                <div className="lg:col-span-5">
                  <p
                    className="text-[11px] tracking-[0.18em] uppercase text-[#C49A6C] mb-4"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    02 / ESTUDIO &amp; FILOSOFÍA
                  </p>
                  <h2
                    className="text-[clamp(2rem,4.2vw,3.5rem)] font-medium tracking-[-0.035em] leading-[1.02] text-[#F8F8F6]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Rigor constructivo sobre modas pasajeras
                  </h2>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                  <p className="text-base sm:text-lg leading-relaxed text-[#D8D8D4]/90 max-w-[62ch]">
                    Desde nuestra oficina en Miraflores acompañamos cada encargo como un documento ejecutable: cabida normativa honesta, coordinación multidisciplinaria en BIM y control estricto de juntas, sombras y materiales frente a la salinidad y luz rasante del Pacífico peruano.
                  </p>
                  <div
                    className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] tracking-[0.16em] uppercase text-[#C49A6C]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>EST. 2000</span>
                    <span className="text-[#F8F8F6]/25">/</span>
                    <span>MIRAFLORES, LIMA</span>
                    <span className="text-[#F8F8F6]/25">/</span>
                    <span>BIM · CONCRETO VISTO · CLIMA COSTERO</span>
                  </div>
                </div>
              </motion.div>

              {/* 4 Studio Metric Blocks */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#F8F8F6]/12">
                {STUDIO_STATS.map((stat) => (
                  <div
                    key={stat.code}
                    className="p-6 sm:p-8 border-r border-b border-[#F8F8F6]/12 flex flex-col justify-between gap-8 hover:bg-[#181A1D] transition-colors"
                  >
                    <div
                      className="flex items-center justify-between text-[10px] tracking-[0.14em] uppercase"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <span className="text-[#C49A6C]">{stat.code}</span>
                      <span className="w-4 h-px bg-[#C49A6C]/60" aria-hidden="true" />
                    </div>
                    <div>
                      <p
                        className="text-4xl sm:text-[2.75rem] font-medium tracking-[-0.04em] leading-none text-[#F8F8F6]"
                        style={{ fontFamily: 'var(--font-space), sans-serif' }}
                      >
                        {stat.value}
                      </p>
                      <p
                        className="mt-3 text-[11px] tracking-[0.12em] uppercase text-[#C49A6C]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {stat.label}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#A6A6A1]">
                        {stat.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* 2000–2026 Timeline Strip */}
              <div className="space-y-8">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <p
                    className="text-[11px] tracking-[0.18em] uppercase text-[#C49A6C]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    CRONOLOGÍA DEL ESTUDIO · 2000—2026
                  </p>
                  <p
                    className="text-[10px] tracking-[0.14em] uppercase text-[#A6A6A1]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    26 AÑOS DE OBRA CONTINUA EN PERÚ
                  </p>
                </div>

                <div className="relative">
                  {/* Horizontal ochre datum line (desktop) */}
                  <motion.div
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.85, ease: ARCH_EASE }}
                    style={{ transformOrigin: '0% 50%' }}
                    className="hidden lg:block absolute left-0 right-0 top-[21px] h-px bg-[#C49A6C]/65"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6">
                    {TIMELINE_MILESTONES.map((milestone) => (
                      <div
                        key={milestone.year}
                        className="relative border-l border-[#C49A6C]/50 pl-5 lg:border-l-0 lg:pl-0 lg:pt-10"
                      >
                        {/* Ochre node square */}
                        <span
                          aria-hidden="true"
                          className="absolute left-[-4.5px] top-1 lg:left-0 lg:top-[17px] w-2 h-2 bg-[#C49A6C]"
                        />
                        <p
                          className="text-[10px] tracking-[0.16em] uppercase text-[#C49A6C]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {milestone.tag}
                        </p>
                        <p
                          className="mt-1 text-3xl font-medium tracking-[-0.03em] text-[#F8F8F6]"
                          style={{ fontFamily: 'var(--font-space), sans-serif' }}
                        >
                          {milestone.year}
                        </p>
                        <h3
                          className="mt-2.5 text-sm font-medium text-[#F8F8F6]"
                          style={{ fontFamily: 'var(--font-space), sans-serif' }}
                        >
                          {milestone.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#A6A6A1]">
                          {milestone.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Methodology Pillars */}
              <div className="space-y-8 border-t border-[#F8F8F6]/12 pt-14">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p
                    className="text-[11px] tracking-[0.18em] uppercase text-[#F8F8F6]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    METODOLOGÍA DE PROYECTO
                  </p>
                  <p
                    className="text-[10px] tracking-[0.14em] uppercase text-[#C49A6C]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    COORDINACIÓN BIM · CLIMA · DURABILIDAD
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {METHODOLOGY_ITEMS.map((item) => (
                    <article
                      key={item.code}
                      className="p-6 sm:p-8 border border-[#F8F8F6]/12 bg-[#16181B] hover:border-[#C49A6C]/60 transition-colors flex flex-col justify-between gap-8"
                    >
                      <div>
                        <p
                          className="text-[10px] tracking-[0.18em] uppercase text-[#C49A6C] mb-4"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {item.code}
                        </p>
                        <h3
                          className="text-xl sm:text-2xl font-medium tracking-[-0.025em] text-[#F8F8F6]"
                          style={{ fontFamily: 'var(--font-space), sans-serif' }}
                        >
                          {item.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#A6A6A1]">
                          {item.summary}
                        </p>
                      </div>

                      <ul
                        className="border-t border-[#F8F8F6]/12 pt-4 space-y-2 text-[11px] text-[#D8D8D4]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {item.specs.map((spec) => (
                          <li key={spec} className="flex items-center gap-2.5">
                            <span
                              className="w-1.5 h-1.5 bg-[#C49A6C] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>

                {/* Workflow Stages Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#F8F8F6]/12">
                  {WORKFLOW_STAGES.map((stage) => (
                    <div
                      key={stage.step}
                      className="px-5 py-5 border-r border-b border-[#F8F8F6]/12"
                    >
                      <p
                        className="text-[10px] tracking-[0.14em] uppercase text-[#C49A6C]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        ETAPA {stage.step} · {stage.weeks}
                      </p>
                      <p
                        className="mt-1.5 text-sm font-medium text-[#F8F8F6]"
                        style={{ fontFamily: 'var(--font-space), sans-serif' }}
                      >
                        {stage.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* -------------------------------------------------------------- */}
          {/* 05 · #encargo Structured Architectural Brief Form              */}
          {/* -------------------------------------------------------------- */}
          <section id="encargo" className="bg-[#F8F8F6] text-[#111214] border-b border-[#D8D8D4] scroll-mt-16">
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 py-16 sm:py-24">
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#111214]">
                <div>
                  <p
                    className="text-[11px] tracking-[0.18em] uppercase text-[#8F683E] mb-3"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    03 / MESA DE ENCARGOS
                  </p>
                  <h2
                    className="text-[clamp(2rem,4.5vw,3.5rem)] font-medium tracking-[-0.035em] leading-[1.0] text-[#111214]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Solicitar evaluación preliminar
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-[#4B4B47] max-w-[42ch]">
                  Completa los parámetros base del terreno o intervención. Emitimos una ficha de ingreso con código de referencia y alcance estimado en 5 días hábiles.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-10">
                {/* Left Obsidian Live Dossier Preview Card */}
                <aside className="lg:col-span-5">
                  <div className="lg:sticky lg:top-24 space-y-6">
                    <div className="bg-[#111214] text-[#F8F8F6] border border-[#111214]">
                      <div
                        className="px-5 py-3.5 border-b border-[#F8F8F6]/12 flex items-center justify-between text-[10px] tracking-[0.14em] uppercase"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        <span className="text-[#C49A6C] font-medium">
                          PREVISUALIZACIÓN DE FICHA
                        </span>
                        <span className="text-[#A6A6A1]">BORRADOR</span>
                      </div>

                      {/* Proportional footprint diagram */}
                      <div className="relative p-8 border-b border-[#F8F8F6]/12 flex flex-col items-center justify-center min-h-[188px] overflow-hidden">
                        {/* Subtle crosshair axes behind square */}
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 top-1/2 h-px bg-[#C49A6C]/20 pointer-events-none"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-0 left-1/2 w-px bg-[#C49A6C]/20 pointer-events-none"
                        />
                        <div
                          className="relative border border-[#C49A6C] bg-[#C49A6C]/15 flex items-center justify-center transition-all duration-200"
                          style={{
                            width: `${schematicSide}px`,
                            height: `${schematicSide}px`,
                          }}
                        >
                          <span
                            className="text-[10px] font-medium tracking-[0.06em] text-[#F8F8F6]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {formatNumber(areaM2)}
                          </span>
                        </div>
                        <span
                          className="relative mt-4 text-[10px] tracking-[0.14em] uppercase text-[#C49A6C]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          MÓDULO REFERENCIAL · {formatNumber(areaM2)} m²
                        </span>
                      </div>

                      <dl
                        className="divide-y divide-[#F8F8F6]/12 text-[11px]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        <div className="px-5 py-3 flex items-center justify-between gap-3">
                          <dt className="uppercase tracking-[0.1em] text-[#A6A6A1]">Tipología</dt>
                          <dd className="text-[#F8F8F6] text-right">{typology}</dd>
                        </div>
                        <div className="px-5 py-3 flex items-center justify-between gap-3">
                          <dt className="uppercase tracking-[0.1em] text-[#A6A6A1]">Distrito / Zona</dt>
                          <dd className="text-[#F8F8F6] text-right">{zone}</dd>
                        </div>
                        <div className="px-5 py-3 flex items-center justify-between gap-3">
                          <dt className="uppercase tracking-[0.1em] text-[#A6A6A1]">Superficie est.</dt>
                          <dd className="text-[#F8F8F6] text-right">{formatNumber(areaM2)} m²</dd>
                        </div>
                        <div className="px-5 py-3 flex items-center justify-between gap-3">
                          <dt className="uppercase tracking-[0.1em] text-[#A6A6A1]">Año objetivo</dt>
                          <dd className="text-[#F8F8F6] text-right">{targetYear}</dd>
                        </div>
                        <div className="px-5 py-3.5 flex items-center justify-between gap-3 bg-[#181A1D]">
                          <dt className="uppercase tracking-[0.1em] text-[#C49A6C]">Plazo técnico</dt>
                          <dd className="text-[#F8F8F6] text-right">
                            {getTimelineEstimate(typology, areaM2)}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Studio contact meta */}
                    <div
                      className="border-t border-[#D8D8D4] pt-5 space-y-1.5 text-[11px] text-[#4B4B47]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <p className="text-[#111214] uppercase tracking-[0.14em] flex items-center gap-2">
                        <Compass className="w-3.5 h-3.5 text-[#8F683E]" aria-hidden="true" />
                        <span>Oficina Miraflores</span>
                      </p>
                      <p>Calle Alcanfores 485, Of. 402 · Lima 18</p>
                      <p>estudio@verticearquitectos.pe</p>
                      <p className="text-[#666662]">Atención con cita · L–V 09:00—18:30</p>
                    </div>
                  </div>
                </aside>

                {/* Right Form or Confirmation Card */}
                <div className="lg:col-span-7">
                  <AnimatePresence mode="wait">
                    {confirmation ? (
                      <motion.div
                        key="confirmation"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.3, ease: ARCH_EASE }}
                        role="status"
                        aria-live="polite"
                        className="border border-[#111214] bg-[#FFFFFF]"
                      >
                        <div className="bg-[#111214] text-[#F8F8F6] px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span className="w-5 h-5 bg-[#C49A6C] text-[#111214] flex items-center justify-center shrink-0">
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                            <span
                              className="text-[11px] tracking-[0.16em] uppercase font-medium"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              Dossier de encargo registrado
                            </span>
                          </div>
                          <span
                            className="text-[10px] tracking-[0.14em] uppercase text-[#C49A6C]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            ESTADO: EN REVISIÓN
                          </span>
                        </div>

                        <div className="p-6 sm:p-8 border-b border-[#D8D8D4] bg-[#EAEAE6]/40">
                          <p
                            className="text-[10px] tracking-[0.14em] uppercase text-[#666662]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Código de referencia asignado
                          </p>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
                            <p
                              className="text-xl sm:text-3xl font-medium tracking-[-0.02em] text-[#111214] break-all"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {confirmation.referenceId}
                            </p>
                            <button
                              type="button"
                              onClick={handleCopyReference}
                              className="inline-flex items-center gap-2 px-4 py-2 border border-[#111214] bg-[#FFFFFF] text-[10px] tracking-[0.14em] uppercase text-[#111214] hover:bg-[#111214] hover:text-[#F8F8F6] transition-colors cursor-pointer"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {copiedRef ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#8F683E]" aria-hidden="true" />
                                  <span>Copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Copiar código</span>
                                </>
                              )}
                            </button>
                          </div>
                          <p className="mt-4 text-sm leading-relaxed text-[#4B4B47] max-w-[58ch]">
                            Hemos registrado los parámetros preliminares a nombre de{' '}
                            <strong className="text-[#111214] font-medium">
                              {confirmation.contactName}
                            </strong>
                            . Un socio del estudio responderá a{' '}
                            <strong className="text-[#111214] font-medium">
                              {confirmation.contactEmail}
                            </strong>{' '}
                            para coordinar la visita técnica al predio.
                          </p>
                        </div>

                        <dl
                          className="grid grid-cols-1 sm:grid-cols-2 border-b border-[#D8D8D4] text-[11px]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          <div className="p-5 border-b sm:border-r border-[#D8D8D4]">
                            <dt className="text-[9px] tracking-[0.14em] uppercase text-[#666662]">
                              Tipología
                            </dt>
                            <dd className="mt-1 text-[#111214]">{confirmation.typology}</dd>
                          </div>
                          <div className="p-5 border-b border-[#D8D8D4]">
                            <dt className="text-[9px] tracking-[0.14em] uppercase text-[#666662]">
                              Distrito / Zona
                            </dt>
                            <dd className="mt-1 text-[#111214]">{confirmation.zone}</dd>
                          </div>
                          <div className="p-5 border-b sm:border-b-0 sm:border-r border-[#D8D8D4]">
                            <dt className="text-[9px] tracking-[0.14em] uppercase text-[#666662]">
                              Área estimada
                            </dt>
                            <dd className="mt-1 text-[#111214]">
                              {formatNumber(confirmation.areaM2)} m²
                            </dd>
                          </div>
                          <div className="p-5">
                            <dt className="text-[9px] tracking-[0.14em] uppercase text-[#666662]">
                              Año objetivo
                            </dt>
                            <dd className="mt-1 text-[#111214]">{confirmation.targetYear}</dd>
                          </div>
                        </dl>

                        <div className="p-5 sm:px-8 border-b border-[#D8D8D4]">
                          <p
                            className="text-[9px] tracking-[0.14em] uppercase text-[#8F683E]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Plazo proyectado · Notas registradas
                          </p>
                          <p className="mt-1.5 text-xs text-[#111214] font-medium">
                            {confirmation.estimatedMonths}
                          </p>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#4B4B47]">
                            {confirmation.notes}
                          </p>
                        </div>

                        <div className="p-5 sm:px-8 flex flex-wrap items-center justify-between gap-4">
                          <span
                            className="text-[10px] tracking-[0.12em] uppercase text-[#666662]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Simulación local · Sin envío externo
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmation(null);
                              setCopiedRef(false);
                            }}
                            className="px-5 py-3 bg-[#111214] text-[#F8F8F6] hover:bg-[#C49A6C] hover:text-[#111214] transition-colors text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Registrar nuevo encargo
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="form"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.3, ease: ARCH_EASE }}
                        onSubmit={handleSubmitBrief}
                        noValidate
                        className="bg-[#FFFFFF] border border-[#D8D8D4] p-5 sm:p-8 lg:p-10 space-y-8"
                      >
                        {/* 01 · Tipología */}
                        <fieldset>
                          <legend
                            className="text-[11px] tracking-[0.14em] uppercase text-[#111214] mb-3"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            <span className="text-[#8F683E]">01</span> · Tipología de obra
                          </legend>
                          <div className="grid grid-cols-2 border-t border-l border-[#D8D8D4]">
                            {TYPOLOGY_OPTIONS.map((option) => {
                              const active = typology === option;
                              return (
                                <button
                                  key={option}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => setTypology(option)}
                                  className={`px-4 py-3.5 border-r border-b border-[#D8D8D4] text-left text-xs tracking-[0.04em] transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#111214] ${
                                    active
                                      ? 'bg-[#111214] text-[#C49A6C] font-medium'
                                      : 'bg-[#FFFFFF] text-[#111214] hover:bg-[#EAEAE6]'
                                  }`}
                                >
                                  {option}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        {/* 02 · Distrito / Zona */}
                        <fieldset>
                          <legend
                            className="text-[11px] tracking-[0.14em] uppercase text-[#111214] mb-3"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            <span className="text-[#8F683E]">02</span> · Distrito / Zona
                          </legend>
                          <div className="grid grid-cols-2 sm:grid-cols-3 border-t border-l border-[#D8D8D4]">
                            {ZONE_OPTIONS.map((option) => {
                              const active = zone === option;
                              return (
                                <button
                                  key={option}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => setZone(option)}
                                  className={`px-3.5 py-3 border-r border-b border-[#D8D8D4] text-left text-xs transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#111214] ${
                                    active
                                      ? 'bg-[#111214] text-[#C49A6C] font-medium'
                                      : 'bg-[#FFFFFF] text-[#111214] hover:bg-[#EAEAE6]'
                                  }`}
                                >
                                  {option}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        {/* 03 · Área techada slider */}
                        <div>
                          <div className="flex items-baseline justify-between gap-4 mb-3">
                            <label
                              htmlFor={areaSliderId}
                              className="text-[11px] tracking-[0.14em] uppercase text-[#111214]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              <span className="text-[#8F683E]">03</span> · Área techada estimada
                            </label>
                            <span
                              className="text-lg font-medium tracking-[-0.02em] text-[#111214]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {formatNumber(areaM2)} m²
                            </span>
                          </div>
                          <input
                            id={areaSliderId}
                            type="range"
                            min={120}
                            max={2500}
                            step={10}
                            value={areaM2}
                            onChange={(e) => setAreaM2(Number(e.target.value))}
                            className="w-full h-[2px] bg-[#D8D8D4] appearance-none cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C49A6C] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#111214] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#C49A6C] [&::-webkit-slider-thumb]:rounded-none [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-[#111214] [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#C49A6C] [&::-moz-range-thumb]:rounded-none"
                          />
                          <div
                            className="mt-2 flex justify-between text-[10px] tracking-[0.1em] uppercase text-[#666662]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            <span>120 m²</span>
                            <span>1,250 m²</span>
                            <span>2,500 m²</span>
                          </div>
                        </div>

                        {/* 04 · Año objetivo */}
                        <fieldset>
                          <legend
                            className="text-[11px] tracking-[0.14em] uppercase text-[#111214] mb-3"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            <span className="text-[#8F683E]">04</span> · Año objetivo de inicio de obra
                          </legend>
                          <div className="grid grid-cols-4 border-t border-l border-[#D8D8D4]">
                            {TARGET_YEARS.map((yr) => {
                              const active = targetYear === yr;
                              return (
                                <button
                                  key={yr}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => setTargetYear(yr)}
                                  className={`py-3 border-r border-b border-[#D8D8D4] text-xs transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#111214] ${
                                    active
                                      ? 'bg-[#111214] text-[#C49A6C] font-medium'
                                      : 'bg-[#FFFFFF] text-[#111214] hover:bg-[#EAEAE6]'
                                  }`}
                                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                                >
                                  {yr}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        {/* 05 & 06 · Contacto */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                          <div>
                            <label
                              htmlFor={nameInputId}
                              className="block text-[11px] tracking-[0.14em] uppercase text-[#111214] mb-2"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              <span className="text-[#8F683E]">05</span> · Nombre y apellido
                            </label>
                            <input
                              ref={nameInputRef}
                              id={nameInputId}
                              type="text"
                              required
                              autoComplete="name"
                              value={contactName}
                              onChange={(e) => {
                                setContactName(e.target.value);
                                if (formError) setFormError(null);
                              }}
                              placeholder="Ej. Valeria Mendoza"
                              className="w-full px-3.5 py-3 border border-[#D8D8D4] bg-[#F8F8F6] text-sm text-[#111214] placeholder:text-[#666662]/70 focus:outline-none focus:border-[#111214] focus:bg-[#FFFFFF]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={emailInputId}
                              className="block text-[11px] tracking-[0.14em] uppercase text-[#111214] mb-2"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              <span className="text-[#8F683E]">06</span> · Correo electrónico
                            </label>
                            <input
                              id={emailInputId}
                              type="email"
                              required
                              autoComplete="email"
                              value={contactEmail}
                              onChange={(e) => {
                                setContactEmail(e.target.value);
                                if (formError) setFormError(null);
                              }}
                              placeholder="nombre@dominio.pe"
                              className="w-full px-3.5 py-3 border border-[#D8D8D4] bg-[#F8F8F6] text-sm text-[#111214] placeholder:text-[#666662]/70 focus:outline-none focus:border-[#111214] focus:bg-[#FFFFFF]"
                            />
                          </div>
                        </div>

                        {/* 07 · Contexto del terreno */}
                        <div>
                          <label
                            htmlFor={notesInputId}
                            className="block text-[11px] tracking-[0.14em] uppercase text-[#111214] mb-2"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            <span className="text-[#8F683E]">07</span> · Contexto del terreno (opcional)
                          </label>
                          <textarea
                            id={notesInputId}
                            rows={3}
                            value={projectNotes}
                            onChange={(e) => setProjectNotes(e.target.value)}
                            placeholder="Frente del lote, esquina, parámetros conocidos o programa requerido..."
                            className="w-full px-3.5 py-3 border border-[#D8D8D4] bg-[#F8F8F6] text-sm text-[#111214] placeholder:text-[#666662]/70 focus:outline-none focus:border-[#111214] focus:bg-[#FFFFFF] resize-none"
                          />
                        </div>

                        {formError && (
                          <div
                            role="alert"
                            className="px-4 py-3 border-l-2 border-[#C49A6C] bg-[#111214] text-xs text-[#F8F8F6]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            AVISO: {formError}
                          </div>
                        )}

                        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <span
                            className="text-[10px] tracking-[0.12em] uppercase text-[#666662]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Respuesta estimada: 5 días hábiles
                          </span>
                          <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-3 px-7 py-4 bg-[#111214] text-[#F8F8F6] hover:bg-[#C49A6C] hover:text-[#111214] transition-colors text-[11px] font-semibold tracking-[0.16em] uppercase cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#111214]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            <span>Registrar dossier</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* ---------------------------------------------------------------- */}
        {/* 06 · Crisp #111214 Footer (pb-24 for ShowcaseFloatingBar)        */}
        {/* ---------------------------------------------------------------- */}
        <footer className="bg-[#111214] text-[#F8F8F6] pb-24 border-t border-[#C49A6C]/50">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 py-14 border-b border-[#F8F8F6]/12">
              <div className="md:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="w-5 h-5 border-l-2 border-t-2 border-[#C49A6C] flex items-end justify-end"
                  >
                    <span className="w-1.5 h-1.5 bg-[#F8F8F6]" />
                  </span>
                  <p
                    className="text-2xl font-bold tracking-[0.18em] uppercase text-[#F8F8F6]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    VÉRTICE
                  </p>
                </div>
                <p className="text-sm text-[#D8D8D4]/80 max-w-[38ch]">
                  Vértice Arquitectos · Arquitectura contemporánea, vivienda colectiva y diseño urbano en la costa peruana.
                </p>
                <p
                  className="text-[10px] tracking-[0.14em] uppercase text-[#C49A6C]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Miraflores, Lima · Est. 2000
                </p>
              </div>

              <div className="md:col-span-3">
                <p
                  className="text-[10px] tracking-[0.16em] uppercase text-[#C49A6C] mb-4"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Índice
                </p>
                <ul className="space-y-2.5 text-sm text-[#D8D8D4]">
                  {NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className="inline-flex items-center gap-2.5 hover:text-[#C49A6C] transition-colors"
                      >
                        <span
                          className="text-[10px] text-[#C49A6C]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {link.index}
                        </span>
                        <span>{link.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-4 flex flex-col justify-between gap-4">
                <div>
                  <p
                    className="text-[10px] tracking-[0.16em] uppercase text-[#C49A6C] mb-4"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Coordenadas
                  </p>
                  <p className="text-sm leading-relaxed text-[#D8D8D4]/85">
                    Calle Alcanfores 485, Oficina 402
                    <br />
                    Miraflores, Lima 15074 — Perú
                  </p>
                </div>
                <p
                  className="text-[10px] tracking-[0.14em] uppercase text-[#A6A6A1]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  12°07&apos;24&quot;S · 77°01&apos;48&quot;O
                </p>
              </div>
            </div>

            <div
              className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] tracking-[0.12em] uppercase text-[#A6A6A1]"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              <span>2000—2027 Vértice Arquitectos</span>
              <span>Concepto de rediseño funcional — Caso de estudio de portafolio</span>
            </div>
          </div>
        </footer>

        {/* ---------------------------------------------------------------- */}
        {/* Interactive Technical Blueprint Modal                            */}
        {/* ---------------------------------------------------------------- */}
        <AnimatePresence>
          {selectedProject && (
            <motion.div
              key="modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-50 bg-[#111214]/85 flex items-center justify-center p-2.5 sm:p-6"
              onClick={() => setSelectedProjectId(null)}
            >
              <motion.div
                key="modal-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="blueprint-modal-title"
                initial={{ opacity: 0, y: 20, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.985 }}
                transition={{ duration: 0.28, ease: ARCH_EASE }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[1160px] max-h-[92vh] bg-[#F8F8F6] border border-[#C49A6C]/50 flex flex-col overflow-hidden"
              >
                {/* Modal dark obsidian top bar */}
                <div className="px-4 sm:px-6 py-3.5 bg-[#111214] text-[#F8F8F6] flex items-center justify-between gap-3 shrink-0">
                  <div
                    className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] sm:text-[11px] tracking-[0.14em] uppercase"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span className="text-[#C49A6C] font-semibold">
                      LÁM. {selectedProject.code}
                    </span>
                    <span className="text-[#F8F8F6]/30">/</span>
                    <span className="text-[#D8D8D4]">{selectedProject.typology}</span>
                    <span className="hidden sm:inline text-[#F8F8F6]/30">·</span>
                    <span className="hidden sm:inline text-[#A6A6A1]">
                      {String(selectedIndex + 1).padStart(2, '0')} DE {String(PROJECTS.length).padStart(2, '0')}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(null)}
                    aria-label="Cerrar plano técnico"
                    className="inline-flex items-center gap-2 px-3 py-1.5 border border-[#F8F8F6]/25 text-[10px] tracking-[0.14em] uppercase text-[#F8F8F6] hover:border-[#C49A6C] hover:text-[#C49A6C] transition-colors cursor-pointer"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span className="hidden sm:inline">Cerrar</span>
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Scrollable body */}
                <div className="overflow-y-auto thin-scroll flex-1">
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Left blueprint drafting pane */}
                    <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[#D8D8D4] bg-[#EAEAE6] flex flex-col">
                      <div className="flex border-b border-[#D8D8D4] bg-[#F8F8F6]">
                        {(
                          [
                            { key: 'planta', label: 'Planta arquitectónica' },
                            { key: 'elevacion', label: 'Elevación / corte' },
                          ] as const
                        ).map((option) => {
                          const active = drawingView === option.key;
                          return (
                            <button
                              key={option.key}
                              type="button"
                              onClick={() => setDrawingView(option.key)}
                              className={`relative flex-1 py-3.5 px-3 border-r last:border-r-0 border-[#D8D8D4] text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#111214] text-[#C49A6C] font-medium'
                                  : 'bg-[#F8F8F6] text-[#111214] hover:bg-[#EAEAE6]'
                              }`}
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {option.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="p-4 sm:p-6 flex-1 flex flex-col justify-center">
                        <div className="bg-[#FFFFFF] border border-[#111214]/20 p-2 sm:p-3">
                          <AnimatePresence mode="wait">
                            <motion.div
                              key={`${selectedProject.id}-${drawingView}`}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.16, ease: ARCH_EASE }}
                            >
                              {drawingView === 'planta' ? (
                                <ProjectFloorplanSvg project={selectedProject} />
                              ) : (
                                <ProjectElevationSvg id={selectedProject.id} />
                              )}
                            </motion.div>
                          </AnimatePresence>
                        </div>

                        <div
                          className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[0.12em] uppercase text-[#4B4B47]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          <span>
                            {drawingView === 'planta'
                              ? 'PLANTA ESQUEMÁTICA ACOTADA'
                              : 'ELEVACIÓN FRONTAL'}
                          </span>
                          <span>
                            {selectedProject.scaleLabel} · {selectedProject.year}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right specification pane */}
                    <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between gap-6 bg-[#F8F8F6]">
                      <div className="space-y-6">
                        <div>
                          <h3
                            id="blueprint-modal-title"
                            className="text-2xl sm:text-3xl font-medium tracking-[-0.03em] leading-[1.06] text-[#111214]"
                            style={{ fontFamily: 'var(--font-space), sans-serif' }}
                          >
                            {selectedProject.title}
                          </h3>
                          <p
                            className="mt-2 text-[11px] tracking-[0.1em] uppercase text-[#8F683E]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {selectedProject.location} · {selectedProject.status}
                          </p>
                          <p className="mt-4 text-sm leading-relaxed text-[#3F3F3B]">
                            {selectedProject.brief}
                          </p>
                        </div>

                        <div>
                          <p
                            className="text-[10px] tracking-[0.14em] uppercase text-[#666662] mb-2"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Cuadro de especificaciones
                          </p>
                          <div className="border-t border-l border-[#D8D8D4]">
                            <table className="w-full text-xs border-collapse">
                              <tbody>
                                {selectedProject.specs.map((spec) => (
                                  <tr key={spec.label}>
                                    <th
                                      scope="row"
                                      className="text-left font-normal p-2.5 border-r border-b border-[#D8D8D4] bg-[#EAEAE6]/70 text-[#4B4B47] uppercase text-[10px] tracking-[0.1em] w-[42%]"
                                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                                    >
                                      {spec.label}
                                    </th>
                                    <td className="p-2.5 border-r border-b border-[#D8D8D4] bg-[#FFFFFF] text-[#111214]">
                                      {spec.value}
                                    </td>
                                  </tr>
                                ))}
                                <tr>
                                  <th
                                    scope="row"
                                    className="text-left font-normal p-2.5 border-r border-b border-[#D8D8D4] bg-[#EAEAE6]/70 text-[#4B4B47] uppercase text-[10px] tracking-[0.1em]"
                                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                                  >
                                    Niveles
                                  </th>
                                  <td className="p-2.5 border-r border-b border-[#D8D8D4] bg-[#FFFFFF] text-[#111214]">
                                    {selectedProject.levels}
                                  </td>
                                </tr>
                                <tr>
                                  <th
                                    scope="row"
                                    className="text-left font-normal p-2.5 border-r border-b border-[#D8D8D4] bg-[#EAEAE6]/70 text-[#4B4B47] uppercase text-[10px] tracking-[0.1em]"
                                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                                  >
                                    Orientación
                                  </th>
                                  <td className="p-2.5 border-r border-b border-[#D8D8D4] bg-[#FFFFFF] text-[#111214]">
                                    {selectedProject.orientation}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div>
                          <p
                            className="text-[10px] tracking-[0.14em] uppercase text-[#666662] mb-2.5"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Criterios constructivos
                          </p>
                          <ul className="space-y-2 text-xs leading-relaxed text-[#3F3F3B]">
                            {selectedProject.notes.map((note) => (
                              <li key={note} className="flex items-start gap-2.5">
                                <span
                                  className="w-1.5 h-1.5 bg-[#C49A6C] mt-1.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{note}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRequestSimilar(selectedProject)}
                        className="w-full flex items-center justify-between px-4 py-3.5 bg-[#111214] text-[#F8F8F6] hover:bg-[#C49A6C] hover:text-[#111214] transition-colors text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        <span>Solicitar encargo similar</span>
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Modal bottom navigation bar */}
                <div className="border-t border-[#D8D8D4] grid grid-cols-2 shrink-0 bg-[#FFFFFF]">
                  <button
                    type="button"
                    onClick={() => navigateModal(-1)}
                    className="flex items-center justify-start gap-2.5 px-4 sm:px-6 py-3.5 border-r border-[#D8D8D4] text-[10px] tracking-[0.14em] uppercase text-[#111214] hover:bg-[#111214] hover:text-[#C49A6C] transition-colors cursor-pointer"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Obra anterior</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateModal(1)}
                    className="flex items-center justify-end gap-2.5 px-4 sm:px-6 py-3.5 text-[10px] tracking-[0.14em] uppercase text-[#111214] hover:bg-[#111214] hover:text-[#C49A6C] transition-colors cursor-pointer"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>Siguiente obra</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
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

export default VerticeArquitectosSite;
