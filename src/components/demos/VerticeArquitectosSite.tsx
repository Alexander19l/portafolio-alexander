'use client';

import React, { useState, useEffect, useId, useRef } from 'react';
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  ArrowDownRight,
  Check,
  Copy,
  Menu,
  X,
} from 'lucide-react';

type Typology = 'Multifamiliar' | 'Casas de Playa' | 'Comercial' | 'Urbano';
type FilterOption = 'Todas' | Typology;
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
  brief: string;
  notes: readonly [string, string, string];
  specs: readonly ProjectSpec[];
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

const FILTER_TABS: readonly FilterOption[] = [
  'Todas',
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
  { href: '#archivo', label: 'Archivo', index: '01' },
  { href: '#oficio', label: 'Oficio', index: '02' },
  { href: '#metodo', label: 'Método', index: '03' },
  { href: '#encargo', label: 'Encargo', index: '04' },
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
    value: 'Lima &',
    subValue: 'Costa Sur',
    label: 'ámbito operativo',
    detail: 'Miraflores, San Isidro, Barranco, Surquillo y Asia.',
    code: 'IND-04',
  },
] as const;

const METHODOLOGY_ITEMS = [
  {
    code: 'M-01',
    title: 'Coordinación BIM',
    summary:
      'Desarrollo tridimensional paramétrico desde el anteproyecto para detectar interferencias entre estructuras, sanitarias y mecánicas antes de excavar.',
    specs: ['Modelo IFC federado', 'Metrados por partida', 'Control de versiones en obra'],
  },
  {
    code: 'M-02',
    title: 'Eficiencia térmica costera',
    summary:
      'Estrategias pasivas calibradas para la humedad y radiación de Lima: aleros profundos, ventilación cruzada orientada al suroeste e inercia térmica equilibrada.',
    specs: ['Estudio solar por equinoccio', 'Celosías y parasoles ventilados', 'Aislamiento en cubiertas expuestas'],
  },
  {
    code: 'M-03',
    title: 'Concreto visto y durabilidad',
    summary:
      'Modulación estricta de encofrados fenólicos, bruñas alineadas con vanos y dosificaciones con aditivos anticorrosivos pensadas para resistir la brisa marina.',
    specs: ['Aditivo inhibidor de cloruros', 'Juntas modulares 1.22 × 2.44 m', 'Mantenimiento mínimo a largo plazo'],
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
/* Architectural Elevation SVG Line Drawings (Card + Modal View Toggle)       */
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
              <line x1="0" y1="0" x2="0" y2="6" stroke="#6B6B68" strokeWidth="0.6" strokeOpacity="0.45" />
            </pattern>
          </defs>
          {/* Drafting axes */}
          {[78, 162, 246, 306].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1={18} x2={x} y2={176} stroke="#6B6B68" strokeWidth="0.45" strokeDasharray="4 3" />
              <circle cx={x} cy={14} r={6} fill="#FFFFFF" stroke="#6B6B68" strokeWidth="0.6" />
              <text x={x} y={16.5} textAnchor="middle" fontSize="6" fill="#111111" fontFamily="var(--font-mono), monospace">
                {String.fromCharCode(65 + idx)}
              </text>
            </g>
          ))}
          {/* Level markers */}
          <g fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">
            <line x1={16} y1={58} x2={342} y2={58} stroke="#6B6B68" strokeWidth="0.35" strokeDasharray="2 3" />
            <text x={18} y={55}>+6.40</text>
            <line x1={16} y1={102} x2={342} y2={102} stroke="#6B6B68" strokeWidth="0.35" strokeDasharray="2 3" />
            <text x={18} y={99}>+3.20</text>
            <line x1={16} y1={146} x2={342} y2={146} stroke="#6B6B68" strokeWidth="0.35" />
            <text x={18} y={143}>+0.00</text>
          </g>
          {/* Cliff ground hatch */}
          <polygon points="16,162 110,162 138,146 344,146 344,174 16,174" fill={`url(#${hatchPatternId})`} stroke="#111111" strokeWidth="1" />
          {/* Sea horizon tick */}
          <line x1={16} y1={155} x2={114} y2={155} stroke="#6B6B68" strokeWidth="0.5" strokeDasharray="8 3" />
          {/* Lower concrete plinth */}
          <rect x={138} y={102} width={168} height={44} fill="#E5E5E3" stroke="#111111" strokeWidth="1.4" />
          <rect x={162} y={108} width={66} height={38} fill="#FFFFFF" stroke="#111111" strokeWidth="0.9" />
          <line x1={195} y1={108} x2={195} y2={146} stroke="#111111" strokeWidth="0.7" />
          <rect x={246} y={102} width={60} height={44} fill="#D5D5D2" stroke="#111111" strokeWidth="0.9" />
          {/* Slats lower right */}
          {[254, 260, 266, 272, 278, 284, 290, 296].map((x) => (
            <line key={x} x1={x} y1={102} x2={x} y2={146} stroke="#111111" strokeWidth="0.6" />
          ))}
          {/* Upper cantilevered volume */}
          <rect x={78} y={58} width={228} height={44} fill="#FFFFFF" stroke="#111111" strokeWidth="1.6" />
          {/* Thick top & bottom slab edges */}
          <rect x={68} y={54} width={246} height={8} fill="#111111" />
          <rect x={74} y={98} width={238} height={6} fill="#E5E5E3" stroke="#111111" strokeWidth="1.2" />
          {/* Deep loggia glazing */}
          <rect x={86} y={62} width={132} height={36} fill="#E5E5E3" stroke="#111111" strokeWidth="0.9" />
          <rect x={102} y={62} width={86} height={36} fill="#FFFFFF" stroke="#111111" strokeWidth="0.7" />
          {[124, 146, 168].map((x) => (
            <line key={x} x1={x} y1={62} x2={x} y2={98} stroke="#111111" strokeWidth="0.6" />
          ))}
          {/* Timber brise-soleil panel */}
          {[226, 232, 238, 244, 250, 256, 262, 268, 274, 280, 286, 292].map((x) => (
            <line key={x} x1={x} y1={62} x2={x} y2={98} stroke="#111111" strokeWidth="0.8" />
          ))}
          {/* Cantilever underside shadow wedge */}
          <polygon points="78,104 138,104 138,112" fill="#111111" fillOpacity="0.12" />
          {/* Glass balustrade */}
          <line x1={78} y1={86} x2={162} y2={86} stroke="#111111" strokeWidth="0.55" />
          {/* Bottom dimension bar */}
          <line x1={78} y1={186} x2={306} y2={186} stroke="#111111" strokeWidth="0.6" />
          <line x1={78} y1={182} x2={78} y2={190} stroke="#111111" strokeWidth="0.6" />
          <line x1={306} y1={182} x2={306} y2={190} stroke="#111111" strokeWidth="0.6" />
          <text x={192} y={194} textAnchor="middle" fontSize="6" fill="#111111" fontFamily="var(--font-mono), monospace">
            21.40 m · VOLADIZO 5.20 m
          </text>
        </svg>
      );

    case 'pardo-1120':
      return (
        <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Elevación Edificio Pardo 1120">
          {/* Axes */}
          {[124, 180, 236].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1={18} x2={x} y2={176} stroke="#6B6B68" strokeWidth="0.45" strokeDasharray="4 3" />
              <circle cx={x} cy={13} r={5.5} fill="#FFFFFF" stroke="#6B6B68" strokeWidth="0.6" />
              <text x={x} y={15.5} textAnchor="middle" fontSize="5.5" fill="#111111" fontFamily="var(--font-mono), monospace">
                {idx + 1}
              </text>
            </g>
          ))}
          {/* Neighbor party wall ghost outlines */}
          <rect x={44} y={96} width={72} height={74} fill="#F4F4F2" stroke="#6B6B68" strokeWidth="0.5" strokeDasharray="3 2" />
          <rect x={244} y={114} width={72} height={56} fill="#F4F4F2" stroke="#6B6B68" strokeWidth="0.5" strokeDasharray="3 2" />
          {/* Tower core */}
          <rect x={124} y={36} width={112} height={134} fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" />
          {/* Penthouse recessed volume */}
          <rect x={136} y={24} width={88} height={12} fill="#E5E5E3" stroke="#111111" strokeWidth="1.2" />
          <line x1={124} y1={24} x2={136} y2={24} stroke="#111111" strokeWidth="0.7" />
          <line x1={224} y1={24} x2={236} y2={24} stroke="#111111" strokeWidth="0.7" />
          {/* 6 staggered slab balcony trays */}
          {[54, 72, 90, 108, 126, 144].map((y, idx) => {
            const offset = idx % 2 === 0 ? -8 : 8;
            return (
              <g key={y}>
                <line x1={124} y1={y} x2={236} y2={y} stroke="#111111" strokeWidth="0.9" />
                <rect x={124} y={y - 12} width={112} height={12} fill={idx % 2 === 0 ? '#FFFFFF' : '#F4F4F2'} />
                {/* Glazing mullions */}
                {[142, 162, 180, 198, 218].map((mx) => (
                  <line key={mx} x1={mx} y1={y - 18} x2={mx} y2={y} stroke="#111111" strokeWidth="0.45" />
                ))}
                {/* Projecting cantilevered planter/balcony box */}
                <rect
                  x={124 + (offset < 0 ? -6 : 16)}
                  y={y - 4}
                  width={102}
                  height={5}
                  fill="#111111"
                />
                <rect
                  x={124 + (offset < 0 ? -6 : 16)}
                  y={y - 10}
                  width={102}
                  height={6}
                  fill="#E5E5E3"
                  fillOpacity="0.65"
                  stroke="#111111"
                  strokeWidth="0.6"
                />
              </g>
            );
          })}
          {/* Ground floor recessed colonnade */}
          <rect x={124} y={144} width={112} height={26} fill="#E5E5E3" stroke="#111111" strokeWidth="1.2" />
          {[142, 166, 194, 218].map((cx) => (
            <rect key={cx} x={cx} y={144} width={3.5} height={26} fill="#111111" />
          ))}
          {/* Ground line */}
          <line x1={26} y1={170} x2={334} y2={170} stroke="#111111" strokeWidth="1.4" />
          {/* Height dimension right */}
          <line x1={262} y1={24} x2={262} y2={170} stroke="#111111" strokeWidth="0.6" />
          <line x1={257} y1={24} x2={267} y2={24} stroke="#111111" strokeWidth="0.6" />
          <line x1={257} y1={170} x2={267} y2={170} stroke="#111111" strokeWidth="0.6" />
          <text x={270} y={100} fontSize="5.8" fill="#111111" fontFamily="var(--font-mono), monospace">
            H = 21.80 m
          </text>
          <text x={270} y={109} fontSize="5.2" fill="#6B6B68" fontFamily="var(--font-mono), monospace">
            7 PISOS + 2 SÓT.
          </text>
          <text x={180} y={188} textAnchor="middle" fontSize="6" fill="#111111" fontFamily="var(--font-mono), monospace">
            FACHADA NORTE · 15.00 m FRENTE
          </text>
        </svg>
      );

    case 'pabellon-surquillo':
      return (
        <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Elevación Pabellón Surquillo">
          {/* Sawtooth north-light roof monitors */}
          {[48, 108, 168, 228].map((x) => (
            <g key={x}>
              <polygon
                points={`${x},92 ${x},58 ${x + 60},92`}
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth="1.4"
              />
              {/* Clerestory glazing band */}
              <line x1={x} y1={62} x2={x + 60} y2={92} stroke="#111111" strokeWidth="0.5" strokeDasharray="3 2" />
              <rect x={x + 2} y={62} width={5} height={28} fill="#E5E5E3" stroke="#111111" strokeWidth="0.6" />
            </g>
          ))}
          {/* Main horizontal ring beam */}
          <rect x={44} y={92} width={248} height={9} fill="#111111" />
          {/* Rear wall bays */}
          <rect x={48} y={101} width={240} height={58} fill="#FFFFFF" stroke="#111111" strokeWidth="1.3" />
          {/* Perforated masonry screen bay */}
          <rect x={54} y={107} width={52} height={46} fill="#E5E5E3" stroke="#111111" strokeWidth="0.8" />
          {[115, 123, 131, 139, 147].map((ry) => (
            <line key={ry} x1={54} y1={ry} x2={106} y2={ry} stroke="#111111" strokeWidth="0.45" strokeDasharray="5 3" />
          ))}
          {/* Open colonnade glazing */}
          <rect x={112} y={107} width={114} height={52} fill="#F4F4F2" stroke="#111111" strokeWidth="0.8" />
          {/* Masonry screen right */}
          <rect x={232} y={107} width={50} height={46} fill="#E5E5E3" stroke="#111111" strokeWidth="0.8" />
          {[115, 123, 131, 139, 147].map((ry) => (
            <line key={ry} x1={232} y1={ry} x2={282} y2={ry} stroke="#111111" strokeWidth="0.45" strokeDasharray="5 3" />
          ))}
          {/* Slender steel portal columns */}
          {[48, 108, 168, 228, 288].map((cx) => (
            <rect key={cx} x={cx - 1.8} y={101} width={3.6} height={58} fill="#111111" />
          ))}
          {/* Public plaza plinth steps */}
          <rect x={30} y={159} width={286} height={6} fill="#E5E5E3" stroke="#111111" strokeWidth="0.9" />
          <line x1={18} y1={165} x2={342} y2={165} stroke="#111111" strokeWidth="1.4" />
          {/* Sun rays indication */}
          <g stroke="#6B6B68" strokeWidth="0.55" strokeDasharray="2 2">
            <line x1={40} y1={34} x2={52} y2={58} />
            <line x1={100} y1={34} x2={112} y2={58} />
            <line x1={160} y1={34} x2={172} y2={58} />
            <line x1={220} y1={34} x2={232} y2={58} />
          </g>
          {/* Scale annotations */}
          <text x={302} y={64} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+6.35</text>
          <text x={302} y={97} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+4.80</text>
          <text x={302} y={162} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+0.00</text>
          <text x={168} y={188} textAnchor="middle" fontSize="6" fill="#111111" fontFamily="var(--font-mono), monospace">
            CRUJÍAS 6.00 m · LUZ CENITAL NORTE
          </text>
        </svg>
      );

    case 'asia-terracota':
      return (
        <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Elevación Casa Asia Terracota">
          {/* Dune profile */}
          <path d="M16 154 Q 88 142 152 150 T 344 146 L 344 166 L 16 166 Z" fill="#E5E5E3" stroke="#6B6B68" strokeWidth="0.8" />
          {/* Elevated horizontal podium */}
          <rect x={44} y={142} width={272} height={10} fill="#FFFFFF" stroke="#111111" strokeWidth="1.2" />
          {/* Left wing - master pavilion */}
          <rect x={48} y={94} width={96} height={48} fill="#E5E5E3" stroke="#111111" strokeWidth="1.5" />
          <rect x={42} y={88} width={110} height={6} fill="#111111" />
          <rect x={60} y={102} width={72} height={40} fill="#FFFFFF" stroke="#111111" strokeWidth="0.8" />
          {[78, 96, 114].map((x) => (
            <line key={x} x1={x} y1={102} x2={x} y2={142} stroke="#111111" strokeWidth="0.55" />
          ))}
          {/* Central open breeze-passage & pergola */}
          <rect x={144} y={90} width={66} height={4} fill="#111111" />
          {[152, 160, 168, 176, 184, 192, 200].map((x) => (
            <line key={x} x1={x} y1={94} x2={x} y2={98} stroke="#111111" strokeWidth="0.9" />
          ))}
          {/* Distance tree/horizon stroke */}
          <line x1={144} y1={122} x2={210} y2={122} stroke="#6B6B68" strokeWidth="0.5" strokeDasharray="3 3" />
          {/* Right two-level wing */}
          <rect x={210} y={66} width={102} height={76} fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" />
          <rect x={204} y={60} width={114} height={6} fill="#111111" />
          <line x1={210} y1={104} x2={312} y2={104} stroke="#111111" strokeWidth="1.1" />
          {/* Deep angled louvers upper right */}
          {[220, 228, 236, 244, 252, 260, 268, 276, 284, 292, 300].map((x) => (
            <line key={x} x1={x} y1={66} x2={x + 4} y2={104} stroke="#111111" strokeWidth="0.7" />
          ))}
          {/* Lower right aperture */}
          <rect x={224} y={110} width={74} height={32} fill="#E5E5E3" stroke="#111111" strokeWidth="0.8" />
          {/* Lap pool front cut */}
          <rect x={86} y={152} width={118} height={6} fill="#FFFFFF" stroke="#111111" strokeWidth="0.9" />
          {/* Level callouts */}
          <line x1={18} y1={60} x2={204} y2={60} stroke="#6B6B68" strokeWidth="0.35" strokeDasharray="2 3" />
          <text x={20} y={56} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+6.80</text>
          <text x={20} y={86} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+3.60</text>
          <text x={20} y={140} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+0.40</text>
          <text x={180} y={188} textAnchor="middle" fontSize="6" fill="#111111" fontFamily="var(--font-mono), monospace">
            ZAGUÁN COSTERO · PÉRGOLA 18.00 m
          </text>
        </svg>
      );

    case 'oficinas-conquistadores':
      return (
        <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Elevación Oficinas Conquistadores">
          {/* Main rectangular office frame */}
          <rect x={76} y={34} width={208} height={132} fill="#FFFFFF" stroke="#111111" strokeWidth="1.6" />
          {/* Deep cornice parapet */}
          <rect x={72} y={28} width={216} height={6} fill="#111111" />
          {/* Horizontal slab lines */}
          {[56, 80, 104, 128].map((y) => (
            <rect key={y} x={76} y={y} width={208} height={3.5} fill="#E5E5E3" stroke="#111111" strokeWidth="0.8" />
          ))}
          {/* Planted stepped corner terrace floor 5 */}
          <rect x={236} y={34} width={48} height={22} fill="#E5E5E3" stroke="#111111" strokeWidth="0.9" />
          {[242, 248, 254, 260, 266, 272].map((px) => (
            <line key={px} x1={px} y1={56} x2={px} y2={48} stroke="#6B6B68" strokeWidth="0.8" />
          ))}
          {/* Planted corner terrace floor 3 */}
          <rect x={76} y={83.5} width={44} height={20.5} fill="#E5E5E3" stroke="#111111" strokeWidth="0.9" />
          {/* Vertical brise-soleil fins across glazed grid */}
          {Array.from({ length: 13 }).map((_, idx) => {
            const x = 90 + idx * 15;
            return (
              <rect
                key={x}
                x={x}
                y={34}
                width={2.5}
                height={94}
                fill={idx === 10 || idx === 11 ? '#6B6B68' : '#111111'}
                fillOpacity={0.85}
              />
            );
          })}
          {/* Double-height lobby glazing */}
          <rect x={76} y={131.5} width={208} height={34.5} fill="#F4F4F2" stroke="#111111" strokeWidth="1.2" />
          {[104, 132, 160, 188, 216, 244, 268].map((x) => (
            <line key={x} x1={x} y1={131.5} x2={x} y2={166} stroke="#111111" strokeWidth="0.8" />
          ))}
          {/* Canopy mark */}
          <rect x={144} y={145} width={72} height={3} fill="#111111" />
          {/* Datum line */}
          <line x1={28} y1={166} x2={332} y2={166} stroke="#111111" strokeWidth="1.4" />
          {/* Dimensioning */}
          <text x={296} y={36} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+19.20</text>
          <text x={296} y={85} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+11.20</text>
          <text x={296} y={134} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+4.80</text>
          <text x={296} y={168} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+0.00</text>
          <text x={180} y={188} textAnchor="middle" fontSize="6" fill="#111111" fontFamily="var(--font-mono), monospace">
            ALETAS 0.65 m · MÓDULO FACHADA 1.50 m
          </text>
        </svg>
      );

    case 'galeria-malecon':
    default:
      return (
        <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Elevación Galería Malecón">
          {/* Skylight lanterns on roof */}
          <rect x={106} y={40} width={38} height={18} fill="#FFFFFF" stroke="#111111" strokeWidth="1.2" />
          <rect x={160} y={40} width={38} height={18} fill="#FFFFFF" stroke="#111111" strokeWidth="1.2" />
          <rect x={214} y={40} width={38} height={18} fill="#FFFFFF" stroke="#111111" strokeWidth="1.2" />
          {[106, 160, 214].map((x) => (
            <line key={x} x1={x} y1={48} x2={x + 38} y2={48} stroke="#6B6B68" strokeWidth="0.6" />
          ))}
          {/* Main monolithic concrete gallery mass */}
          <rect x={68} y={58} width={224} height={64} fill="#E5E5E3" stroke="#111111" strokeWidth="1.6" />
          {/* Board-formed joint lines */}
          {[74, 90, 106].map((y) => (
            <line key={y} x1={68} y1={y} x2={292} y2={y} stroke="#6B6B68" strokeWidth="0.35" strokeOpacity="0.55" />
          ))}
          {/* Single deep horizontal ocean aperture */}
          <rect x={92} y={76} width={118} height={24} fill="#FFFFFF" stroke="#111111" strokeWidth="1.4" />
          <rect x={96} y={80} width={110} height={16} fill="#111111" fillOpacity="0.08" stroke="#111111" strokeWidth="0.6" />
          <line x1={151} y1={76} x2={151} y2={100} stroke="#111111" strokeWidth="0.8" />
          {/* Corten accent vertical slot */}
          <rect x={242} y={58} width={10} height={64} fill="#111111" />
          {/* Recessed pedestrian arcade */}
          <rect x={82} y={122} width={196} height={38} fill="#FFFFFF" stroke="#111111" strokeWidth="1.3" />
          <rect x={82} y={122} width={66} height={38} fill="#111111" fillOpacity="0.07" />
          {/* Arcade monolithic piers */}
          <rect x={148} y={122} width={8} height={38} fill="#111111" />
          <rect x={222} y={122} width={8} height={38} fill="#111111" />
          {/* Cliff slope hint left */}
          <polygon points="18,160 82,160 82,174 18,174" fill="#E5E5E3" stroke="#111111" strokeWidth="0.9" />
          <line x1={18} y1={160} x2={342} y2={160} stroke="#111111" strokeWidth="1.4" />
          <text x={302} y={62} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+8.20</text>
          <text x={302} y={124} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+3.40</text>
          <text x={302} y={162} fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">+0.00</text>
          <text x={180} y={188} textAnchor="middle" fontSize="6" fill="#111111" fontFamily="var(--font-mono), monospace">
            MURO ABUJARDADO · VANO PANORÁMICO OESTE
          </text>
        </svg>
      );
  }
}

/* -------------------------------------------------------------------------- */
/* Architectural Floorplan Sketch SVG (Modal Technical Blueprint View)        */
/* -------------------------------------------------------------------------- */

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
      {/* Subtle outer margin border */}
      <rect x={8} y={8} width={544} height={344} fill="#FFFFFF" stroke="#111111" strokeWidth="0.8" />
      <rect x={12} y={12} width={536} height={336} fill="none" stroke="#111111" strokeWidth="0.35" />

      {children}

      {/* North arrow top-right */}
      <g transform="translate(510, 44)">
        <circle cx={0} cy={0} r={14} fill="#FFFFFF" stroke="#111111" strokeWidth="0.7" />
        <polygon points="0,-12 4,3 0,0 -4,3" fill="#111111" />
        <line x1={0} y1={0} x2={0} y2={12} stroke="#111111" strokeWidth="0.7" />
        <text x={0} y={24} textAnchor="middle" fontSize="7" fill="#111111" fontFamily="var(--font-mono), monospace">
          N
        </text>
      </g>

      {/* Graphic scale bar bottom-left */}
      <g transform="translate(28, 326)" fontFamily="var(--font-mono), monospace" fontSize="6.5" fill="#111111">
        <rect x={0} y={0} width={22} height={4} fill="#111111" />
        <rect x={22} y={0} width={22} height={4} fill="#FFFFFF" stroke="#111111" strokeWidth="0.6" />
        <rect x={44} y={0} width={22} height={4} fill="#111111" />
        <rect x={66} y={0} width={22} height={4} fill="#FFFFFF" stroke="#111111" strokeWidth="0.6" />
        <text x={0} y={13}>0</text>
        <text x={44} y={13} textAnchor="middle">4m</text>
        <text x={88} y={13} textAnchor="middle">8m</text>
        <text x={110} y={4} fill="#6B6B68">{scaleLabel}</text>
      </g>
    </svg>
  );
}

function ProjectFloorplanSvg({ project }: { project: ArchProject }) {
  switch (project.id) {
    case 'punta-hermosa-iv':
      return (
        <BlueprintFrame scaleLabel={project.scaleLabel} title={project.title}>
          {/* Axis grid */}
          {[96, 196, 296, 396, 466].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1={38} x2={x} y2={292} stroke="#6B6B68" strokeWidth="0.4" strokeDasharray="5 3" />
              <circle cx={x} cy={30} r={8} fill="#FFFFFF" stroke="#6B6B68" strokeWidth="0.6" />
              <text x={x} y={33} textAnchor="middle" fontSize="7" fill="#111111" fontFamily="var(--font-mono), monospace">
                {String.fromCharCode(65 + idx)}
              </text>
            </g>
          ))}
          {[90, 180, 260].map((y, idx) => (
            <g key={y}>
              <line x1={52} y1={y} x2={490} y2={y} stroke="#6B6B68" strokeWidth="0.4" strokeDasharray="5 3" />
              <circle cx={42} cy={y} r={8} fill="#FFFFFF" stroke="#6B6B68" strokeWidth="0.6" />
              <text x={42} y={y + 2.5} textAnchor="middle" fontSize="7" fill="#111111" fontFamily="var(--font-mono), monospace">
                {idx + 1}
              </text>
            </g>
          ))}
          {/* Ocean terrace & mirror pool */}
          <rect x={96} y={90} width={100} height={170} fill="#F4F4F2" stroke="#111111" strokeWidth="1" />
          <rect x={108} y={108} width={28} height={134} fill="#E5E5E3" stroke="#111111" strokeWidth="0.8" />
          <text x={122} y={175} textAnchor="middle" fontSize="6" fill="#6B6B68" transform="rotate(-90 122 175)" fontFamily="var(--font-mono), monospace">
            ESPEJO DE AGUA
          </text>
          <text x={165} y={175} textAnchor="middle" fontSize="6.5" fill="#111111" fontFamily="var(--font-mono), monospace">
            TERRAZA
          </text>
          <text x={165} y={185} textAnchor="middle" fontSize="5.5" fill="#6B6B68" fontFamily="var(--font-mono), monospace">
            MAR · +3.20
          </text>
          {/* Main enclosed house volume */}
          <rect x={196} y={90} width={270} height={170} fill="#FFFFFF" stroke="#111111" strokeWidth="2.2" />
          {/* Sliding west glass wall */}
          <line x1={196} y1={104} x2={196} y2={244} stroke="#FFFFFF" strokeWidth="3.5" />
          <line x1={195} y1={104} x2={195} y2={244} stroke="#111111" strokeWidth="0.7" />
          <line x1={198} y1={104} x2={198} y2={244} stroke="#111111" strokeWidth="0.7" />
          {/* Interior partitions */}
          <line x1={296} y1={90} x2={296} y2={195} stroke="#111111" strokeWidth="1.2" />
          <line x1={296} y1={225} x2={296} y2={260} stroke="#111111" strokeWidth="1.2" />
          <line x1={396} y1={90} x2={396} y2={260} stroke="#111111" strokeWidth="1.2" />
          <line x1={296} y1={165} x2={466} y2={165} stroke="#111111" strokeWidth="1.2" />
          {/* Living/dining furniture schematic */}
          <rect x={218} y={114} width={54} height={22} fill="none" stroke="#6B6B68" strokeWidth="0.7" />
          <rect x={222} y={144} width={46} height={12} fill="none" stroke="#6B6B68" strokeWidth="0.6" />
          <rect x={224} y={190} width={48} height={26} fill="none" stroke="#6B6B68" strokeWidth="0.7" />
          {/* Stair core */}
          <rect x={310} y={195} width={68} height={52} fill="#F4F4F2" stroke="#111111" strokeWidth="0.8" />
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={i} x1={310 + i * 8.5} y1={195} x2={310 + i * 8.5} y2={247} stroke="#111111" strokeWidth="0.55" />
          ))}
          {/* Kitchen counter */}
          <rect x={312} y={102} width={68} height={18} fill="#E5E5E3" stroke="#111111" strokeWidth="0.7" />
          {/* Column poché */}
          {[
            [193, 87], [293, 87], [393, 87], [463, 87],
            [193, 257], [293, 257], [393, 257], [463, 257],
          ].map(([cx, cy]) => (
            <rect key={`${cx}-${cy}`} x={cx} y={cy} width={6} height={6} fill="#111111" />
          ))}
          {/* Door swing arc */}
          <path d="M296 225 A 22 22 0 0 1 274 203" fill="none" stroke="#6B6B68" strokeWidth="0.6" />
          {/* Room labels */}
          <g textAnchor="middle" fontFamily="var(--font-mono), monospace">
            <text x={246} y={176} fontSize="7" fill="#111111">ESTAR / COMEDOR</text>
            <text x={246} y={185} fontSize="5.5" fill="#6B6B68">92 m² · DOBLE ALTURA</text>
            <text x={346} y={142} fontSize="6.5" fill="#111111">COCINA</text>
            <text x={344} y={224} fontSize="5.5" fill="#6B6B68">ESC.</text>
            <text x={431} y={130} fontSize="6.5" fill="#111111">DORM. PPAL.</text>
            <text x={431} y={214} fontSize="6.5" fill="#111111">SUITE 02</text>
          </g>
          {/* Overall dimension */}
          <line x1={96} y1={284} x2={466} y2={284} stroke="#111111" strokeWidth="0.65" />
          <text x={281} y={297} textAnchor="middle" fontSize="6.5" fill="#111111" fontFamily="var(--font-mono), monospace">
            LONGITUD TOTAL 28.40 m (INC. TERRAZA)
          </text>
        </BlueprintFrame>
      );

    case 'pardo-1120':
      return (
        <BlueprintFrame scaleLabel={project.scaleLabel} title={project.title}>
          {[96, 200, 280, 360, 464].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1={42} x2={x} y2={292} stroke="#6B6B68" strokeWidth="0.4" strokeDasharray="5 3" />
              <circle cx={x} cy={30} r={8} fill="#FFFFFF" stroke="#6B6B68" strokeWidth="0.6" />
              <text x={x} y={33} textAnchor="middle" fontSize="7" fill="#111111" fontFamily="var(--font-mono), monospace">
                {String.fromCharCode(65 + idx)}
              </text>
            </g>
          ))}
          {/* Outer apartment plate */}
          <rect x={96} y={76} width={368} height={198} fill="#FFFFFF" stroke="#111111" strokeWidth="2.2" />
          {/* Front projecting balconies */}
          <rect x={96} y={56} width={144} height={20} fill="#E5E5E3" stroke="#111111" strokeWidth="1.2" />
          <rect x={320} y={56} width={144} height={20} fill="#E5E5E3" stroke="#111111" strokeWidth="1.2" />
          {/* Central vertical core */}
          <rect x={240} y={120} width={80} height={96} fill="#F4F4F2" stroke="#111111" strokeWidth="1.6" />
          <rect x={248} y={128} width={30} height={38} fill="#FFFFFF" stroke="#111111" strokeWidth="0.9" />
          <line x1={248} y1={128} x2={278} y2={166} stroke="#6B6B68" strokeWidth="0.6" />
          <line x1={278} y1={128} x2={248} y2={166} stroke="#6B6B68" strokeWidth="0.6" />
          <rect x={284} y={128} width={28} height={58} fill="#FFFFFF" stroke="#111111" strokeWidth="0.9" />
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={i} x1={284} y1={134 + i * 7.5} x2={312} y2={134 + i * 7.5} stroke="#111111" strokeWidth="0.5" />
          ))}
          {/* Lightwells / ventilation ducts */}
          <rect x={240} y={226} width={80} height={48} fill="#E5E5E3" stroke="#111111" strokeWidth="1" />
          <line x1={240} y1={226} x2={320} y2={274} stroke="#6B6B68" strokeWidth="0.6" />
          <line x1={320} y1={226} x2={240} y2={274} stroke="#6B6B68" strokeWidth="0.6" />
          {/* Unit dividing wall */}
          <line x1={280} y1={76} x2={280} y2={120} stroke="#111111" strokeWidth="1.6" />
          {/* Interior room partitions left & right */}
          <line x1={96} y1={164} x2={240} y2={164} stroke="#111111" strokeWidth="1.1" />
          <line x1={166} y1={164} x2={166} y2={274} stroke="#111111" strokeWidth="1.1" />
          <line x1={320} y1={164} x2={464} y2={164} stroke="#111111" strokeWidth="1.1" />
          <line x1={394} y1={164} x2={394} y2={274} stroke="#111111" strokeWidth="1.1" />
          {/* Structural shear walls */}
          {[
            [96, 76], [236, 76], [318, 76], [458, 76],
            [96, 268], [236, 268], [318, 268], [458, 268],
          ].map(([cx, cy]) => (
            <rect key={`${cx}-${cy}`} x={cx} y={cy} width={6} height={6} fill="#111111" />
          ))}
          <g textAnchor="middle" fontFamily="var(--font-mono), monospace">
            <text x={168} y={69} fontSize="6" fill="#111111">BALCÓN AV. PARDO</text>
            <text x={392} y={69} fontSize="6" fill="#111111">BALCÓN AV. PARDO</text>
            <text x={182} y={124} fontSize="7" fill="#111111">DPTO. A · 138 m²</text>
            <text x={182} y={134} fontSize="5.5" fill="#6B6B68">SALA / COMEDOR</text>
            <text x={378} y={124} fontSize="7" fill="#111111">DPTO. B · 138 m²</text>
            <text x={378} y={134} fontSize="5.5" fill="#6B6B68">SALA / COMEDOR</text>
            <text x={280} y={204} fontSize="5.5" fill="#111111">HALL</text>
            <text x={280} y={253} fontSize="5.5" fill="#6B6B68">DUCTO</text>
            <text x={131} y={222} fontSize="6" fill="#111111">DORM. 1</text>
            <text x={203} y={222} fontSize="6" fill="#111111">DORM. 2</text>
            <text x={357} y={222} fontSize="6" fill="#111111">DORM. 2</text>
            <text x={429} y={222} fontSize="6" fill="#111111">DORM. 1</text>
          </g>
          <text x={280} y={297} textAnchor="middle" fontSize="6.5" fill="#111111" fontFamily="var(--font-mono), monospace">
            PLANTA TÍPICA PISOS 2—6 · 15.00 × 36.00 m
          </text>
        </BlueprintFrame>
      );

    case 'pabellon-surquillo':
      return (
        <BlueprintFrame scaleLabel={project.scaleLabel} title={project.title}>
          {/* Perimeter structural grid */}
          {[92, 182, 272, 362, 452].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1={42} x2={x} y2={292} stroke="#6B6B68" strokeWidth="0.4" strokeDasharray="5 3" />
              <circle cx={x} cy={30} r={8} fill="#FFFFFF" stroke="#6B6B68" strokeWidth="0.6" />
              <text x={x} y={33} textAnchor="middle" fontSize="7" fill="#111111" fontFamily="var(--font-mono), monospace">
                {idx + 1}
              </text>
            </g>
          ))}
          {/* Outer colonnade boundary */}
          <rect x={92} y={74} width={360} height={204} fill="#FFFFFF" stroke="#111111" strokeWidth="2.2" />
          {/* Open central gravel patio */}
          <rect x={182} y={134} width={180} height={84} fill="#E5E5E3" stroke="#111111" strokeWidth="1.4" />
          <line x1={182} y1={134} x2={362} y2={218} stroke="#6B6B68" strokeWidth="0.5" strokeDasharray="4 3" />
          <line x1={362} y1={134} x2={182} y2={218} stroke="#6B6B68" strokeWidth="0.5" strokeDasharray="4 3" />
          {/* Courtyard trees schematic */}
          <circle cx={216} cy={176} r={14} fill="none" stroke="#111111" strokeWidth="0.7" strokeDasharray="2 2" />
          <circle cx={328} cy={176} r={14} fill="none" stroke="#111111" strokeWidth="0.7" strokeDasharray="2 2" />
          {/* Exhibition hall & workshop bays */}
          <line x1={182} y1={74} x2={182} y2={134} stroke="#111111" strokeWidth="1" strokeDasharray="6 3" />
          <line x1={362} y1={74} x2={362} y2={134} stroke="#111111" strokeWidth="1" strokeDasharray="6 3" />
          <line x1={182} y1={218} x2={182} y2={278} stroke="#111111" strokeWidth="1" strokeDasharray="6 3" />
          <line x1={362} y1={218} x2={362} y2={278} stroke="#111111" strokeWidth="1" strokeDasharray="6 3" />
          {/* Steel columns at every 6m intersection */}
          {[92, 182, 272, 362, 452].map((cx) =>
            [74, 134, 218, 278].map((cy) => (
              <rect key={`${cx}-${cy}`} x={cx - 3} y={cy - 3} width={6} height={6} fill="#111111" />
            )),
          )}
          {/* Entry ramp bottom */}
          <polygon points="244,278 300,278 300,294 244,294" fill="#F4F4F2" stroke="#111111" strokeWidth="0.9" />
          <g textAnchor="middle" fontFamily="var(--font-mono), monospace">
            <text x={272} y={108} fontSize="7" fill="#111111">SALA DE EXPOSICIÓN PRINCIPAL</text>
            <text x={272} y={180} fontSize="7" fill="#111111">PATIO CENTRAL</text>
            <text x={137} y={180} fontSize="6.5" fill="#111111">TALLER</text>
            <text x={407} y={180} fontSize="6.5" fill="#111111">LECTURA</text>
            <text x={272} y={252} fontSize="6.5" fill="#111111">ATRIO / COLUMNATA</text>
            <text x={272} y={289} fontSize="5.5" fill="#6B6B68">INGRESO</text>
          </g>
        </BlueprintFrame>
      );

    case 'asia-terracota':
      return (
        <BlueprintFrame scaleLabel={project.scaleLabel} title={project.title}>
          {/* Axis bubbles */}
          {[92, 212, 332, 452].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1={42} x2={x} y2={292} stroke="#6B6B68" strokeWidth="0.4" strokeDasharray="5 3" />
              <circle cx={x} cy={30} r={8} fill="#FFFFFF" stroke="#6B6B68" strokeWidth="0.6" />
              <text x={x} y={33} textAnchor="middle" fontSize="7" fill="#111111" fontFamily="var(--font-mono), monospace">
                {String.fromCharCode(65 + idx)}
              </text>
            </g>
          ))}
          {/* L-shaped wing north */}
          <rect x={92} y={76} width={360} height={82} fill="#FFFFFF" stroke="#111111" strokeWidth="2.2" />
          {/* Guest wing east */}
          <rect x={332} y={158} width={120} height={116} fill="#FFFFFF" stroke="#111111" strokeWidth="2.2" />
          {/* Central sheltered patio & lap pool */}
          <rect x={92} y={158} width={240} height={116} fill="#F4F4F2" stroke="#111111" strokeWidth="1" />
          <rect x={110} y={226} width={196} height={32} fill="#E5E5E3" stroke="#111111" strokeWidth="1" />
          {/* Breeze-passage break (zaguán) */}
          <rect x={212} y={76} width={36} height={82} fill="#E5E5E3" stroke="#111111" strokeWidth="1" strokeDasharray="4 2" />
          {/* Partitions */}
          <line x1={332} y1={76} x2={332} y2={158} stroke="#111111" strokeWidth="1.2" />
          <line x1={332} y1={216} x2={452} y2={216} stroke="#111111" strokeWidth="1.2" />
          <g textAnchor="middle" fontFamily="var(--font-mono), monospace">
            <text x={152} y={120} fontSize="7" fill="#111111">PABELLÓN PPAL.</text>
            <text x={230} y={120} fontSize="5.5" fill="#6B6B68" transform="rotate(-90 230 120)">ZAGUÁN</text>
            <text x={290} y={120} fontSize="6.5" fill="#111111">ESTAR / COC.</text>
            <text x={392} y={120} fontSize="6.5" fill="#111111">COMEDOR</text>
            <text x={392} y={190} fontSize="6.5" fill="#111111">INVITADOS 01</text>
            <text x={392} y={248} fontSize="6.5" fill="#111111">INVITADOS 02</text>
            <text x={212} y={196} fontSize="7" fill="#111111">TERRAZA SOTAVENTO</text>
            <text x={208} y={245} fontSize="6.5" fill="#111111">PISCINA 18.00 m</text>
          </g>
        </BlueprintFrame>
      );

    case 'oficinas-conquistadores':
      return (
        <BlueprintFrame scaleLabel={project.scaleLabel} title={project.title}>
          {[96, 186, 276, 366, 456].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1={42} x2={x} y2={292} stroke="#6B6B68" strokeWidth="0.4" strokeDasharray="5 3" />
              <circle cx={x} cy={30} r={8} fill="#FFFFFF" stroke="#6B6B68" strokeWidth="0.6" />
              <text x={x} y={33} textAnchor="middle" fontSize="7" fill="#111111" fontFamily="var(--font-mono), monospace">
                {String.fromCharCode(65 + idx)}
              </text>
            </g>
          ))}
          {/* Outer free-plan office perimeter */}
          <rect x={96} y={76} width={360} height={198} fill="#FFFFFF" stroke="#111111" strokeWidth="2.2" />
          {/* Vertical fins ticks along west/north edge */}
          {Array.from({ length: 18 }).map((_, i) => (
            <line key={i} x1={104 + i * 20} y1={68} x2={104 + i * 20} y2={76} stroke="#111111" strokeWidth="1.2" />
          ))}
          {/* Off-center rear structural core */}
          <rect x={312} y={182} width={144} height={92} fill="#E5E5E3" stroke="#111111" strokeWidth="1.8" />
          <rect x={324} y={194} width={40} height={36} fill="#FFFFFF" stroke="#111111" strokeWidth="0.9" />
          <rect x={372} y={194} width={34} height={66} fill="#FFFFFF" stroke="#111111" strokeWidth="0.9" />
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={i} x1={372} y1={201 + i * 7.5} x2={406} y2={201 + i * 7.5} stroke="#111111" strokeWidth="0.5" />
          ))}
          {/* Corner planted terrace */}
          <rect x={366} y={76} width={90} height={64} fill="#F4F4F2" stroke="#111111" strokeWidth="1.1" strokeDasharray="5 2" />
          {/* Open desk rows schematic */}
          {[122, 162, 202].map((y) => (
            <rect key={y} x={128} y={y} width={140} height={16} fill="none" stroke="#6B6B68" strokeWidth="0.65" />
          ))}
          {/* Perimeter columns */}
          {[
            [93, 73], [183, 73], [273, 73], [363, 73], [453, 73],
            [93, 271], [183, 271], [273, 271],
          ].map(([cx, cy]) => (
            <rect key={`${cx}-${cy}`} x={cx} y={cy} width={6} height={6} fill="#111111" />
          ))}
          <g textAnchor="middle" fontFamily="var(--font-mono), monospace">
            <text x={200} y={108} fontSize="7" fill="#111111">PLANTA LIBRE POSTENSADA · 420 m²</text>
            <text x={411} y={110} fontSize="6" fill="#6B6B68">TERRAZA VERDE</text>
            <text x={344} y={214} fontSize="5.5" fill="#111111">ASC.</text>
            <text x={432} y={230} fontSize="5.5" fill="#111111">SSHH</text>
            <text x={280} y={297} fontSize="6.5" fill="#111111">NÚCLEO DESPLAZADO · TRIPLE FRENTE DE LUZ</text>
          </g>
        </BlueprintFrame>
      );

    case 'galeria-malecon':
    default:
      return (
        <BlueprintFrame scaleLabel={project.scaleLabel} title={project.title}>
          {/* Main gallery bar */}
          <rect x={80} y={84} width={400} height={180} fill="#FFFFFF" stroke="#111111" strokeWidth="2.2" />
          {/* Cliffside viewing loggia left */}
          <rect x={80} y={84} width={52} height={180} fill="#F4F4F2" stroke="#111111" strokeWidth="1.2" />
          {/* Enfilade exhibition walls */}
          <line x1={224} y1={84} x2={224} y2={150} stroke="#111111" strokeWidth="2" />
          <line x1={224} y1={182} x2={224} y2={264} stroke="#111111" strokeWidth="2" />
          <line x1={336} y1={84} x2={336} y2={150} stroke="#111111" strokeWidth="2" />
          <line x1={336} y1={182} x2={336} y2={264} stroke="#111111" strokeWidth="2" />
          {/* Skylight projection dashes */}
          {[148, 250, 360].map((x) => (
            <rect key={x} x={x} y={118} width={60} height={96} fill="none" stroke="#6B6B68" strokeWidth="0.6" strokeDasharray="5 3" />
          ))}
          {/* Linear ramp along south wall */}
          <rect x={132} y={232} width={296} height={32} fill="#E5E5E3" stroke="#111111" strokeWidth="0.9" />
          <line x1={142} y1={248} x2={414} y2={248} stroke="#111111" strokeWidth="0.7" />
          <polygon points="142,248 152,244 152,252" fill="#111111" />
          {/* Café bar right corner */}
          <rect x={428} y={84} width={52} height={180} fill="#E5E5E3" stroke="#111111" strokeWidth="1.2" />
          <g textAnchor="middle" fontFamily="var(--font-mono), monospace">
            <text x={106} y={174} fontSize="6" fill="#111111" transform="rotate(-90 106 174)">
              MIRADOR OESTE
            </text>
            <text x={178} y={168} fontSize="7" fill="#111111">SALA 01</text>
            <text x={280} y={168} fontSize="7" fill="#111111">SALA 02</text>
            <text x={386} y={168} fontSize="7" fill="#111111">SALA 03</text>
            <text x={280} y={259} fontSize="5.5" fill="#111111">RAMPA ACCESIBLE (+0.00 → +1.20)</text>
            <text x={454} y={174} fontSize="6" fill="#111111" transform="rotate(-90 454 174)">
              CAFÉ / ARCHIVO
            </text>
            <text x={280} y={297} fontSize="6.5" fill="#111111">RECORRIDO EN ENFILADA · LUCERNARIOS NORTE</text>
          </g>
        </BlueprintFrame>
      );
  }
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function VerticeArquitectosSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterOption>('Todas');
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

  const filteredProjects =
    activeFilter === 'Todas'
      ? PROJECTS
      : PROJECTS.filter((p) => p.typology === activeFilter);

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

  // Proportional schematic square size for live dossier preview (44px..98px)
  const scaleFactor = (areaM2 - 120) / (2500 - 120);
  const schematicSide = Math.round(40 + Math.sqrt(Math.max(0, scaleFactor)) * 56);

  return (
    <div
      className="min-h-screen bg-[#FFFFFF] text-[#111111] overflow-x-clip selection:bg-[#111111] selection:text-[#FFFFFF]"
      style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
    >
      {/* ------------------------------------------------------------------ */}
      {/* 01 · Swiss Razor-Sharp Header                                      */}
      {/* ------------------------------------------------------------------ */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-black/15">
        <div className="max-w-[1440px] mx-auto grid grid-cols-12 items-stretch">
          {/* Brand block */}
          <div className="col-span-8 md:col-span-4 px-4 sm:px-6 lg:px-8 py-4 border-r border-black/15 flex items-center justify-between gap-3">
            <a
              href="#inicio"
              onClick={() => setMobileMenuOpen(false)}
              className="flex flex-col sm:flex-row sm:items-baseline sm:gap-3 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#111111]"
            >
              <span
                className="text-lg sm:text-xl font-bold tracking-[0.14em] uppercase leading-none text-[#111111]"
                style={{ fontFamily: 'var(--font-space), sans-serif' }}
              >
                VÉRTICE
              </span>
              <span
                className="text-[10px] tracking-[0.12em] uppercase text-[#6B6B68] mt-1 sm:mt-0 whitespace-nowrap"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                2000—2027 / LIMA
              </span>
            </a>
          </div>

          {/* Desktop nav */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex md:col-span-6 items-stretch"
          >
            {NAV_LINKS.slice(0, 3).map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="flex-1 flex items-center justify-center gap-2 border-r border-black/15 px-3 text-[11px] tracking-[0.12em] uppercase text-[#111111] hover:bg-[#E5E5E3]/70 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#111111]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <span className="text-[#6B6B68]">{item.index}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex md:col-span-2 items-stretch">
            <a
              href="#encargo"
              className="w-full flex items-center justify-center gap-2 bg-[#111111] text-[#FFFFFF] hover:bg-[#2a2a28] transition-colors px-4 text-[11px] font-medium tracking-[0.16em] uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FFFFFF]"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              <span>ENCARGO</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          {/* Mobile menu toggle */}
          <div className="col-span-4 md:hidden flex items-stretch">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-panel"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="w-full flex items-center justify-center gap-2 px-4 text-[11px] tracking-[0.14em] uppercase text-[#111111] hover:bg-[#E5E5E3]/60 transition-colors"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              <span>{mobileMenuOpen ? 'Cerrar' : 'Menú'}</span>
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Panel */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-panel"
            aria-label="Menú móvil"
            className="md:hidden border-t border-black/15 bg-[#FFFFFF]"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-5 py-4 border-b border-black/15 text-xs tracking-[0.14em] uppercase text-[#111111] active:bg-[#E5E5E3]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <span className="flex items-center gap-3">
                  <span className="text-[#6B6B68]">{item.index}</span>
                  <span>{item.label}</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#6B6B68]" aria-hidden="true" />
              </a>
            ))}
            <div className="px-5 py-4 bg-[#E5E5E3]/40 text-[10px] tracking-[0.12em] uppercase text-[#6B6B68]" style={{ fontFamily: 'var(--font-mono), monospace' }}>
              Miraflores, Lima · 12°07&apos;S 77°01&apos;O
            </div>
          </nav>
        )}
      </header>

      <main id="inicio">
        {/* ------------------------------------------------------------------ */}
        {/* 02 · Architectural Hero                                            */}
        {/* ------------------------------------------------------------------ */}
        <section className="border-b border-black/15">
          {/* Meta strip */}
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 sm:grid-cols-12 border-b border-black/15 text-[10px] sm:text-[11px] tracking-[0.14em] uppercase text-[#6B6B68]" style={{ fontFamily: 'var(--font-mono), monospace' }}>
            <div className="sm:col-span-5 px-4 sm:px-6 lg:px-8 py-3 border-b sm:border-b-0 sm:border-r border-black/15 text-[#111111]">
              MIRAFLORES · EST. 2000
            </div>
            <div className="sm:col-span-4 px-4 sm:px-6 py-3 border-b sm:border-b-0 sm:border-r border-black/15">
              ARQUITECTURA Y DISEÑO URBANO
            </div>
            <div className="sm:col-span-3 px-4 sm:px-6 lg:px-8 py-3 sm:text-right">
              LÁMINA 00 / PORTADA
            </div>
          </div>

          {/* Headline band */}
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-9 px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-12 lg:py-16 border-b lg:border-b-0 lg:border-r border-black/15">
              <h1
                className="text-[clamp(2.35rem,6.6vw,5.75rem)] font-medium tracking-[-0.04em] leading-[0.95] text-[#111111] break-words"
                style={{ fontFamily: 'var(--font-space), sans-serif' }}
              >
                Arquitectura hecha para el tiempo y la costa
              </h1>
            </div>

            <div className="lg:col-span-3 px-4 sm:px-6 lg:px-8 py-6 lg:py-16 flex flex-col justify-between gap-8 bg-[#FFFFFF]">
              <p className="text-sm leading-relaxed text-[#444441]">
                Proyectamos edificios multifamiliares, casas de playa en la costa sur y espacios urbanos concebidos desde la honestidad estructural y el clima de Lima.
              </p>

              <div className="flex flex-col gap-2.5">
                <a
                  href="#archivo"
                  className="inline-flex items-center justify-between px-4 py-3 bg-[#111111] text-[#FFFFFF] text-[11px] tracking-[0.14em] uppercase hover:bg-[#2a2a28] transition-colors"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  <span>Explorar archivo</span>
                  <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a
                  href="#encargo"
                  className="inline-flex items-center justify-between px-4 py-3 border border-black/25 text-[#111111] text-[11px] tracking-[0.14em] uppercase hover:bg-[#E5E5E3]/70 transition-colors"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  <span>Mesa de encargos</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Hero photograph frame */}
          <div className="max-w-[1440px] mx-auto border-t border-black/15">
            <div className="relative bg-[#E5E5E3] overflow-hidden">
              {/* Hairline corner crosshairs */}
              <span aria-hidden="true" className="hidden sm:block absolute top-3 left-3 w-4 h-4 border-t border-l border-white/70 z-10 pointer-events-none" />
              <span aria-hidden="true" className="hidden sm:block absolute top-3 right-3 w-4 h-4 border-t border-r border-white/70 z-10 pointer-events-none" />
              <span aria-hidden="true" className="hidden sm:block absolute bottom-3 left-3 w-4 h-4 border-b border-l border-white/70 z-10 pointer-events-none" />
              <span aria-hidden="true" className="hidden sm:block absolute bottom-3 right-3 w-4 h-4 border-b border-r border-white/70 z-10 pointer-events-none" />

              <img
                src="/images/projects/vertice-arquitectos.webp"
                alt="Residencia contemporánea en concreto expuesto diseñada por Vértice Arquitectos en la costa de Lima"
                className="w-full aspect-[16/10] sm:aspect-[21/9] object-cover object-center grayscale-[14%] contrast-[1.03] block"
              />
            </div>

            {/* Caption datum strip */}
            <div className="grid grid-cols-1 sm:grid-cols-12 border-t border-black/15 text-[10px] tracking-[0.12em] uppercase text-[#6B6B68]" style={{ fontFamily: 'var(--font-mono), monospace' }}>
              <div className="sm:col-span-6 px-4 sm:px-6 lg:px-8 py-3 border-b sm:border-b-0 sm:border-r border-black/15 text-[#111111]">
                FIG. 01 — CONCRETO VISTO EN ENCOFRADO FENÓLICO · COSTA SUR, LIMA
              </div>
              <div className="sm:col-span-3 px-4 sm:px-6 py-3 border-b sm:border-b-0 sm:border-r border-black/15">
                SISTEMA: PÓRTICOS CA
              </div>
              <div className="sm:col-span-3 px-4 sm:px-6 lg:px-8 py-3 sm:text-right">
                12°07&apos;24&quot;S · 77°01&apos;48&quot;O
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* 03 · Interactive Filterable Architectural Archive                  */}
        {/* ------------------------------------------------------------------ */}
        <section id="archivo" className="border-b border-black/15 scroll-mt-16">
          <div className="max-w-[1440px] mx-auto">
            {/* Section Header */}
            <div className="grid grid-cols-1 md:grid-cols-12 border-b border-black/15">
              <div className="md:col-span-8 px-4 sm:px-6 lg:px-8 py-8 sm:py-10 border-b md:border-b-0 md:border-r border-black/15">
                <p
                  className="text-[11px] tracking-[0.16em] uppercase text-[#6B6B68] mb-3"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  01 / ARCHIVO SELECCIONADO
                </p>
                <h2
                  className="text-3xl sm:text-4xl lg:text-[2.75rem] font-medium tracking-[-0.03em] leading-[1.02] text-[#111111]"
                  style={{ fontFamily: 'var(--font-space), sans-serif' }}
                >
                  Obras y expedientes técnicos
                </h2>
              </div>

              <div className="md:col-span-4 px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex flex-col justify-end gap-2 bg-[#E5E5E3]/25">
                <p className="text-xs leading-relaxed text-[#444441]">
                  Cada ficha incluye elevación dibujada, planta esquemática acotada y especificaciones constructivas.
                </p>
                <p
                  className="text-[11px] tracking-[0.14em] uppercase text-[#111111]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  MOSTRANDO {String(filteredProjects.length).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')} OBRAS
                </p>
              </div>
            </div>

            {/* Filter tabs */}
            <div
              role="tablist"
              aria-label="Filtrar obras por tipología"
              className="flex flex-wrap border-b border-black/15"
            >
              {FILTER_TABS.map((tab) => {
                const count =
                  tab === 'Todas'
                    ? PROJECTS.length
                    : PROJECTS.filter((p) => p.typology === tab).length;
                const isActive = activeFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab)}
                    className={`flex-1 min-w-[130px] sm:flex-none px-4 sm:px-6 py-3.5 border-r border-b sm:border-b-0 border-black/15 text-[11px] tracking-[0.12em] uppercase transition-colors flex items-center justify-between sm:justify-start gap-2.5 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#111111] ${
                      isActive
                        ? 'bg-[#111111] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#E5E5E3]/70'
                    }`}
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>{tab}</span>
                    <span className={isActive ? 'text-[#FFFFFF]/65' : 'text-[#6B6B68]'}>
                      {String(count).padStart(2, '0')}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Works Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project, index) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => openProjectModal(project.id)}
                  className="group text-left bg-[#FFFFFF] border-b border-black/15 md:border-r md:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(3n)]:border-r-0 flex flex-col justify-between transition-colors hover:bg-[#F7F7F5] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
                >
                  <div className="w-full">
                    {/* Card sheet header */}
                    <div
                      className="px-5 py-3 border-b border-black/15 flex items-center justify-between text-[10px] tracking-[0.14em] uppercase"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <span className="text-[#111111] font-medium">
                        {project.code} · {project.typology}
                      </span>
                      <span className="text-[#6B6B68]">{project.year}</span>
                    </div>

                    {/* Elevation SVG canvas */}
                    <div className="p-4 sm:p-5 border-b border-black/15 swiss-grid-bg">
                      <div className="bg-[#FFFFFF] border border-black/15 p-2 transition-colors group-hover:border-[#111111]">
                        <ProjectElevationSvg id={project.id} />
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="px-5 py-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3
                          className="text-xl font-medium tracking-[-0.025em] leading-snug text-[#111111]"
                          style={{ fontFamily: 'var(--font-space), sans-serif' }}
                        >
                          {project.title}
                        </h3>
                        <span
                          className="text-[10px] tracking-[0.12em] text-[#6B6B68] shrink-0 pt-1"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <p className="text-xs text-[#6B6B68] mt-1.5">{project.location}</p>

                      {/* Specs micro-table */}
                      <div
                        className="mt-5 grid grid-cols-2 border-t border-l border-black/15 text-[11px]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        <div className="p-2.5 border-r border-b border-black/15">
                          <span className="block text-[9px] tracking-[0.12em] uppercase text-[#6B6B68]">
                            Área
                          </span>
                          <span className="block mt-0.5 text-[#111111]">
                            {formatNumber(project.areaM2)} m²
                          </span>
                        </div>
                        <div className="p-2.5 border-r border-b border-black/15">
                          <span className="block text-[9px] tracking-[0.12em] uppercase text-[#6B6B68]">
                            Estado
                          </span>
                          <span className="block mt-0.5 text-[#111111] truncate">
                            {project.status}
                          </span>
                        </div>
                        <div className="col-span-2 p-2.5 border-r border-b border-black/15">
                          <span className="block text-[9px] tracking-[0.12em] uppercase text-[#6B6B68]">
                            Materialidad
                          </span>
                          <span className="block mt-0.5 text-[#111111]">
                            {project.materiality}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action footer strip */}
                  <div
                    className="w-full px-5 py-3.5 border-t border-black/15 flex items-center justify-between text-[10px] tracking-[0.14em] uppercase text-[#111111] group-hover:bg-[#111111] group-hover:text-[#FFFFFF] transition-colors"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>Abrir plano técnico</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* 04 · Practice & Numbers Band + Methodology                         */}
        {/* ------------------------------------------------------------------ */}
        <section id="oficio" className="border-b border-black/15 swiss-grid-bg scroll-mt-16">
          <div className="max-w-[1440px] mx-auto">
            {/* Practice lead */}
            <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-black/15 bg-[#FFFFFF]/80">
              <div className="lg:col-span-4 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 border-b lg:border-b-0 lg:border-r border-black/15">
                <p
                  className="text-[11px] tracking-[0.16em] uppercase text-[#6B6B68] mb-3"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  02 / OFICIO Y CIFRAS
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.04] text-[#111111]"
                  style={{ fontFamily: 'var(--font-space), sans-serif' }}
                >
                  Rigor constructivo sobre modas pasajeras
                </h2>
              </div>
              <div className="lg:col-span-8 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex items-center">
                <p className="text-base sm:text-lg leading-relaxed text-[#333330] max-w-[68ch]">
                  Desde nuestra oficina en Miraflores acompañamos cada encargo como un documento ejecutable: cabida normativa honesta, coordinación multidisciplinaria en BIM y control estricto de juntas, sombras y materiales frente al entorno costero peruano.
                </p>
              </div>
            </div>

            {/* 4 Swiss Stat Blocks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b border-black/15 bg-[#FFFFFF]/90">
              {STUDIO_STATS.map((stat, idx) => (
                <div
                  key={stat.code}
                  className={`px-5 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col justify-between gap-8 border-black/15 ${
                    idx < 3 ? 'border-b lg:border-b-0' : ''
                  } ${
                    idx % 2 === 0 ? 'sm:border-r' : ''
                  } ${
                    idx < 3 ? 'lg:border-r' : ''
                  } ${
                    idx === 2 ? 'sm:border-b-0' : ''
                  }`}
                >
                  <div
                    className="flex items-center justify-between text-[10px] tracking-[0.14em] uppercase text-[#6B6B68]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>{stat.code}</span>
                    <span>—</span>
                  </div>
                  <div>
                    <p
                      className="text-4xl sm:text-5xl font-medium tracking-[-0.04em] leading-none text-[#111111]"
                      style={{ fontFamily: 'var(--font-space), sans-serif' }}
                    >
                      {stat.value}
                      {'subValue' in stat && (
                        <span className="block text-3xl sm:text-[2.25rem] mt-1 tracking-[-0.03em]">
                          {stat.subValue}
                        </span>
                      )}
                    </p>
                    <p
                      className="mt-3 text-[11px] tracking-[0.12em] uppercase text-[#111111]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {stat.label}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#6B6B68]">{stat.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Methodology matrix */}
            <div id="metodo" className="scroll-mt-16 bg-[#FFFFFF]/95">
              <div className="px-4 sm:px-6 lg:px-8 py-6 border-b border-black/15 flex flex-wrap items-center justify-between gap-3">
                <p
                  className="text-[11px] tracking-[0.16em] uppercase text-[#111111]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  03 / METODOLOGÍA DE PROYECTO
                </p>
                <p
                  className="text-[10px] tracking-[0.14em] uppercase text-[#6B6B68]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  BIM · CLIMA COSTERO · CONCRETO VISTO
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 border-b border-black/15">
                {METHODOLOGY_ITEMS.map((item, idx) => (
                  <article
                    key={item.code}
                    className={`px-5 sm:px-6 lg:px-8 py-8 flex flex-col justify-between gap-6 border-black/15 ${
                      idx < 2 ? 'border-b lg:border-b-0 lg:border-r' : ''
                    }`}
                  >
                    <div>
                      <p
                        className="text-[10px] tracking-[0.16em] uppercase text-[#6B6B68] mb-4"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {item.code}
                      </p>
                      <h3
                        className="text-xl sm:text-2xl font-medium tracking-[-0.025em] text-[#111111]"
                        style={{ fontFamily: 'var(--font-space), sans-serif' }}
                      >
                        {item.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#444441]">{item.summary}</p>
                    </div>

                    <ul
                      className="border-t border-black/15 pt-4 space-y-2 text-[11px] text-[#111111]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {item.specs.map((spec) => (
                        <li key={spec} className="flex items-center gap-2.5">
                          <span className="w-1.5 h-1.5 bg-[#111111] shrink-0" aria-hidden="true" />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>

              {/* Project stages strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 bg-[#E5E5E3]/35">
                {WORKFLOW_STAGES.map((stage, idx) => (
                  <div
                    key={stage.step}
                    className={`px-4 sm:px-6 lg:px-8 py-5 border-black/15 ${
                      idx % 2 === 0 ? 'border-r' : ''
                    } ${idx < 2 ? 'border-b lg:border-b-0' : ''} ${
                      idx < 3 ? 'lg:border-r' : ''
                    }`}
                  >
                    <p
                      className="text-[10px] tracking-[0.14em] uppercase text-[#6B6B68]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      ETAPA {stage.step} · {stage.weeks}
                    </p>
                    <p
                      className="mt-1.5 text-sm font-medium text-[#111111]"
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

        {/* ------------------------------------------------------------------ */}
        {/* 05 · Interactive Project Brief Form (Mesa de Encargos)             */}
        {/* ------------------------------------------------------------------ */}
        <section id="encargo" className="border-b border-black/15 scroll-mt-16">
          <div className="max-w-[1440px] mx-auto">
            {/* Section Header */}
            <div className="px-4 sm:px-6 lg:px-8 py-8 sm:py-12 border-b border-black/15 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p
                  className="text-[11px] tracking-[0.16em] uppercase text-[#6B6B68] mb-3"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  04 / MESA DE ENCARGOS
                </p>
                <h2
                  className="text-3xl sm:text-4xl lg:text-[2.75rem] font-medium tracking-[-0.03em] leading-[1.02] text-[#111111]"
                  style={{ fontFamily: 'var(--font-space), sans-serif' }}
                >
                  Solicitar evaluación preliminar
                </h2>
              </div>
              <p className="text-sm text-[#444441] max-w-[44ch]">
                Completa los parámetros base del terreno o de la intervención. Emitimos una hoja de ingreso con referencia y alcance estimado en 5 días hábiles.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left live architectural dossier card */}
              <aside className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-black/15 bg-[#E5E5E3]/25 p-5 sm:p-8 flex flex-col justify-between gap-8">
                <div className="lg:sticky lg:top-24 space-y-6">
                  <div className="bg-[#FFFFFF] border border-black/20">
                    <div
                      className="px-4 py-3 border-b border-black/15 flex items-center justify-between text-[10px] tracking-[0.14em] uppercase"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <span className="text-[#111111] font-medium">PREVISUALIZACIÓN DE FICHA</span>
                      <span className="text-[#6B6B68]">BORRADOR</span>
                    </div>

                    {/* Proportional area diagram */}
                    <div className="p-6 border-b border-black/15 swiss-grid-bg flex flex-col items-center justify-center min-h-[164px]">
                      <div
                        className="border border-[#111111] bg-[#E5E5E3]/60 flex items-center justify-center transition-all duration-200"
                        style={{ width: `${schematicSide}px`, height: `${schematicSide}px` }}
                      >
                        <span
                          className="text-[9px] tracking-[0.06em] text-[#111111]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {formatNumber(areaM2)}
                        </span>
                      </div>
                      <span
                        className="mt-3 text-[10px] tracking-[0.12em] uppercase text-[#6B6B68]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        MÓDULO REFERENCIAL · {formatNumber(areaM2)} m²
                      </span>
                    </div>

                    <dl
                      className="divide-y divide-black/15 text-[11px]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <div className="px-4 py-3 flex items-center justify-between gap-3">
                        <dt className="uppercase tracking-[0.1em] text-[#6B6B68]">Tipología</dt>
                        <dd className="text-[#111111] text-right">{typology}</dd>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between gap-3">
                        <dt className="uppercase tracking-[0.1em] text-[#6B6B68]">Zona</dt>
                        <dd className="text-[#111111] text-right">{zone}</dd>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between gap-3">
                        <dt className="uppercase tracking-[0.1em] text-[#6B6B68]">Superficie est.</dt>
                        <dd className="text-[#111111] text-right">{formatNumber(areaM2)} m²</dd>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between gap-3">
                        <dt className="uppercase tracking-[0.1em] text-[#6B6B68]">Año objetivo</dt>
                        <dd className="text-[#111111] text-right">{targetYear}</dd>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between gap-3 bg-[#E5E5E3]/30">
                        <dt className="uppercase tracking-[0.1em] text-[#6B6B68]">Plazo técnico</dt>
                        <dd className="text-[#111111] text-right">{getTimelineEstimate(typology, areaM2)}</dd>
                      </div>
                    </dl>
                  </div>

                  {/* Studio address metadata */}
                  <div
                    className="border-t border-black/15 pt-5 space-y-1.5 text-[11px] text-[#444441]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <p className="text-[#111111] uppercase tracking-[0.12em]">Oficina Miraflores</p>
                    <p>Calle Alcanfores 485, Of. 402 · Lima 18</p>
                    <p>estudio@verticearquitectos.pe</p>
                    <p className="text-[#6B6B68]">Atención con cita · L–V 09:00—18:30</p>
                  </div>
                </div>
              </aside>

              {/* Right form or dossier confirmation */}
              <div className="lg:col-span-7 p-5 sm:p-8 lg:p-12 bg-[#FFFFFF]">
                {confirmation ? (
                  <div className="border border-[#111111] bg-[#FFFFFF]" role="status" aria-live="polite">
                    <div className="bg-[#111111] text-[#FFFFFF] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span
                          className="text-[11px] tracking-[0.16em] uppercase font-medium"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Dossier de encargo registrado
                        </span>
                      </div>
                      <span
                        className="text-[10px] tracking-[0.12em] uppercase text-[#FFFFFF]/70"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        ESTADO: EN REVISIÓN
                      </span>
                    </div>

                    <div className="p-5 sm:p-8 border-b border-black/15 swiss-grid-bg">
                      <p
                        className="text-[10px] tracking-[0.14em] uppercase text-[#6B6B68]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Código de referencia asignado
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
                        <p
                          className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#111111]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {confirmation.referenceId}
                        </p>
                        <button
                          type="button"
                          onClick={handleCopyReference}
                          className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#111111] bg-[#FFFFFF] text-[10px] tracking-[0.14em] uppercase text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {copiedRef ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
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
                      <p className="mt-4 text-sm leading-relaxed text-[#444441] max-w-[58ch]">
                        Hemos registrado los parámetros preliminares a nombre de{' '}
                        <strong className="text-[#111111] font-medium">{confirmation.contactName}</strong>.
                        Un socio del estudio responderá a{' '}
                        <strong className="text-[#111111] font-medium">{confirmation.contactEmail}</strong>{' '}
                        para coordinar la visita técnica al predio.
                      </p>
                    </div>

                    <dl
                      className="grid grid-cols-1 sm:grid-cols-2 border-b border-black/15 text-[11px]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <div className="p-4 border-b sm:border-r border-black/15">
                        <dt className="text-[9px] tracking-[0.14em] uppercase text-[#6B6B68]">Tipología</dt>
                        <dd className="mt-1 text-[#111111]">{confirmation.typology}</dd>
                      </div>
                      <div className="p-4 border-b border-black/15">
                        <dt className="text-[9px] tracking-[0.14em] uppercase text-[#6B6B68]">Distrito / Zona</dt>
                        <dd className="mt-1 text-[#111111]">{confirmation.zone}</dd>
                      </div>
                      <div className="p-4 border-b sm:border-b-0 sm:border-r border-black/15">
                        <dt className="text-[9px] tracking-[0.14em] uppercase text-[#6B6B68]">Área estimada</dt>
                        <dd className="mt-1 text-[#111111]">{formatNumber(confirmation.areaM2)} m²</dd>
                      </div>
                      <div className="p-4">
                        <dt className="text-[9px] tracking-[0.14em] uppercase text-[#6B6B68]">Año objetivo</dt>
                        <dd className="mt-1 text-[#111111]">{confirmation.targetYear}</dd>
                      </div>
                    </dl>

                    <div className="p-5 sm:px-8 border-b border-black/15">
                      <p
                        className="text-[9px] tracking-[0.14em] uppercase text-[#6B6B68]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Plazo proyectado · Notas registradas
                      </p>
                      <p className="mt-1.5 text-xs text-[#111111] font-medium">{confirmation.estimatedMonths}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#444441]">{confirmation.notes}</p>
                    </div>

                    <div className="p-5 sm:px-8 flex flex-wrap items-center justify-between gap-4">
                      <span
                        className="text-[10px] tracking-[0.12em] uppercase text-[#6B6B68]"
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
                        className="px-5 py-3 border border-[#111111] text-[11px] tracking-[0.14em] uppercase text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Registrar nuevo encargo
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitBrief} noValidate className="space-y-8">
                    {/* Tipología selector */}
                    <fieldset>
                      <legend
                        className="text-[11px] tracking-[0.14em] uppercase text-[#111111] mb-3"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        01 · Tipología de obra
                      </legend>
                      <div className="grid grid-cols-2 border-t border-l border-black/20">
                        {TYPOLOGY_OPTIONS.map((option) => {
                          const active = typology === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setTypology(option)}
                              className={`px-4 py-3.5 border-r border-b border-black/20 text-left text-xs tracking-[0.06em] transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#111111] ${
                                active
                                  ? 'bg-[#111111] text-[#FFFFFF]'
                                  : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#E5E5E3]/60'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* Distrito / Zona selector */}
                    <fieldset>
                      <legend
                        className="text-[11px] tracking-[0.14em] uppercase text-[#111111] mb-3"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        02 · Distrito / Zona
                      </legend>
                      <div className="grid grid-cols-2 sm:grid-cols-3 border-t border-l border-black/20">
                        {ZONE_OPTIONS.map((option) => {
                          const active = zone === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setZone(option)}
                              className={`px-3.5 py-3 border-r border-b border-black/20 text-left text-xs transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#111111] ${
                                active
                                  ? 'bg-[#111111] text-[#FFFFFF]'
                                  : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#E5E5E3]/60'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* Area range slider */}
                    <div>
                      <div className="flex items-baseline justify-between gap-4 mb-3">
                        <label
                          htmlFor={areaSliderId}
                          className="text-[11px] tracking-[0.14em] uppercase text-[#111111]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          03 · Área techada estimada
                        </label>
                        <span
                          className="text-lg font-medium tracking-[-0.02em] text-[#111111]"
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
                        className="w-full h-[2px] bg-black/25 appearance-none cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#111111] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#111111] [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:border-0 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-[#111111] [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-0"
                      />
                      <div
                        className="mt-2 flex justify-between text-[10px] tracking-[0.1em] uppercase text-[#6B6B68]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        <span>120 m²</span>
                        <span>1,250 m²</span>
                        <span>2,500 m²</span>
                      </div>
                    </div>

                    {/* Target year */}
                    <fieldset>
                      <legend
                        className="text-[11px] tracking-[0.14em] uppercase text-[#111111] mb-3"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        04 · Año objetivo de inicio de obra
                      </legend>
                      <div className="grid grid-cols-4 border-t border-l border-black/20">
                        {TARGET_YEARS.map((yr) => {
                          const active = targetYear === yr;
                          return (
                            <button
                              key={yr}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setTargetYear(yr)}
                              className={`py-3 border-r border-b border-black/20 text-xs transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#111111] ${
                                active
                                  ? 'bg-[#111111] text-[#FFFFFF]'
                                  : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#E5E5E3]/60'
                              }`}
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {yr}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* Contact inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label
                          htmlFor={nameInputId}
                          className="block text-[11px] tracking-[0.14em] uppercase text-[#111111] mb-2"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          05 · Nombre y apellido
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
                          className="w-full px-3.5 py-3 border border-black/25 bg-[#FFFFFF] text-sm text-[#111111] placeholder:text-[#6B6B68]/70 focus:outline-none focus:border-[#111111]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={emailInputId}
                          className="block text-[11px] tracking-[0.14em] uppercase text-[#111111] mb-2"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          06 · Correo electrónico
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
                          className="w-full px-3.5 py-3 border border-black/25 bg-[#FFFFFF] text-sm text-[#111111] placeholder:text-[#6B6B68]/70 focus:outline-none focus:border-[#111111]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={notesInputId}
                        className="block text-[11px] tracking-[0.14em] uppercase text-[#111111] mb-2"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        07 · Contexto del terreno (opcional)
                      </label>
                      <textarea
                        id={notesInputId}
                        rows={3}
                        value={projectNotes}
                        onChange={(e) => setProjectNotes(e.target.value)}
                        placeholder="Frente del lote, esquina, parámetros conocidos o programa requerido..."
                        className="w-full px-3.5 py-3 border border-black/25 bg-[#FFFFFF] text-sm text-[#111111] placeholder:text-[#6B6B68]/70 focus:outline-none focus:border-[#111111] resize-none"
                      />
                    </div>

                    {formError && (
                      <div
                        role="alert"
                        className="px-4 py-3 border border-[#111111] bg-[#E5E5E3]/70 text-xs text-[#111111]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        ERROR: {formError}
                      </div>
                    )}

                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <span
                        className="text-[10px] tracking-[0.12em] uppercase text-[#6B6B68]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Respuesta estimada: 5 días hábiles
                      </span>
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-3 px-6 py-4 bg-[#111111] text-[#FFFFFF] text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#2a2a28] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#111111]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        <span>Registrar dossier</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ------------------------------------------------------------------ */}
      {/* 06 · Monochrome Architectural Footer (pb-24 breathing room)        */}
      {/* ------------------------------------------------------------------ */}
      <footer className="bg-[#FFFFFF] pb-24">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 border-b border-black/15">
            <div className="md:col-span-5 px-4 sm:px-6 lg:px-8 py-10 border-b md:border-b-0 md:border-r border-black/15">
              <p
                className="text-2xl font-bold tracking-[0.14em] uppercase text-[#111111]"
                style={{ fontFamily: 'var(--font-space), sans-serif' }}
              >
                VÉRTICE
              </p>
              <p className="mt-3 text-sm text-[#444441]">
                Vértice Arquitectos · Miraflores, Lima
              </p>
              <p
                className="mt-2 text-[10px] tracking-[0.14em] uppercase text-[#6B6B68]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                Oficina de arquitectura y diseño urbano · Est. 2000
              </p>
            </div>

            <div className="md:col-span-3 px-4 sm:px-6 lg:px-8 py-10 border-b md:border-b-0 md:border-r border-black/15">
              <p
                className="text-[10px] tracking-[0.14em] uppercase text-[#6B6B68] mb-4"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                Índice
              </p>
              <ul className="space-y-2.5 text-xs text-[#111111]">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="inline-flex items-center gap-2 hover:underline underline-offset-4"
                    >
                      <span
                        className="text-[10px] text-[#6B6B68]"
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

            <div className="md:col-span-4 px-4 sm:px-6 lg:px-8 py-10 flex flex-col justify-between gap-4">
              <div>
                <p
                  className="text-[10px] tracking-[0.14em] uppercase text-[#6B6B68] mb-4"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Coordenadas
                </p>
                <p className="text-xs leading-relaxed text-[#444441]">
                  Calle Alcanfores 485, Oficina 402
                  <br />
                  Miraflores, Lima 15074 — Perú
                </p>
              </div>
              <p
                className="text-[10px] tracking-[0.12em] uppercase text-[#6B6B68]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                12°07&apos;24&quot;S · 77°01&apos;48&quot;O
              </p>
            </div>
          </div>

          <div
            className="px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] tracking-[0.1em] uppercase text-[#6B6B68]"
            style={{ fontFamily: 'var(--font-mono), monospace' }}
          >
            <span>2000—2027 Vértice Arquitectos</span>
            <span>Concepto de rediseño funcional — Caso de estudio de portafolio</span>
          </div>
        </div>
      </footer>

      {/* ------------------------------------------------------------------ */}
      {/* Interactive Technical Blueprint Modal                              */}
      {/* ------------------------------------------------------------------ */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-[#111111]/65 backdrop-blur-[2px] flex items-center justify-center p-2.5 sm:p-6"
          onClick={() => setSelectedProjectId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="blueprint-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[1160px] max-h-[92vh] bg-[#FFFFFF] border border-[#111111] flex flex-col overflow-hidden"
          >
            {/* Modal top bar */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-black/15 flex items-center justify-between gap-3 bg-[#FFFFFF] shrink-0">
              <div
                className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] sm:text-[11px] tracking-[0.14em] uppercase"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <span className="text-[#111111] font-medium">
                  LÁM. {selectedProject.code}
                </span>
                <span className="text-[#6B6B68]">/</span>
                <span className="text-[#6B6B68]">{selectedProject.typology}</span>
                <span className="hidden sm:inline text-[#6B6B68]">·</span>
                <span className="hidden sm:inline text-[#6B6B68]">
                  {String(selectedIndex + 1).padStart(2, '0')} DE {String(PROJECTS.length).padStart(2, '0')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProjectId(null)}
                aria-label="Cerrar plano técnico"
                className="inline-flex items-center gap-2 px-3 py-1.5 border border-black/20 text-[10px] tracking-[0.14em] uppercase text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <span className="hidden sm:inline">Cerrar</span>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto thin-scroll flex-1">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left blueprint pane */}
                <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-black/15 swiss-grid-bg flex flex-col">
                  {/* View switcher */}
                  <div className="flex border-b border-black/15 bg-[#FFFFFF]">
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
                          className={`flex-1 py-3 px-3 border-r last:border-r-0 border-black/15 text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#111111] text-[#FFFFFF]'
                              : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#E5E5E3]/60'
                          }`}
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* SVG Drawing area */}
                  <div className="p-4 sm:p-6 flex-1 flex flex-col justify-center">
                    <div className="bg-[#FFFFFF] border border-black/20 p-2 sm:p-3">
                      {drawingView === 'planta' ? (
                        <ProjectFloorplanSvg project={selectedProject} />
                      ) : (
                        <ProjectElevationSvg id={selectedProject.id} />
                      )}
                    </div>

                    {/* Drawing caption bar */}
                    <div
                      className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[0.12em] uppercase text-[#6B6B68]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <span>
                        {drawingView === 'planta' ? 'PLANTA ESQUEMÁTICA ACOTADA' : 'ELEVACIÓN FRONTAL'}
                      </span>
                      <span>
                        {selectedProject.scaleLabel} · {selectedProject.year}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right spec pane */}
                <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between gap-6 bg-[#FFFFFF]">
                  <div className="space-y-6">
                    <div>
                      <h3
                        id="blueprint-modal-title"
                        className="text-2xl sm:text-3xl font-medium tracking-[-0.03em] leading-[1.06] text-[#111111]"
                        style={{ fontFamily: 'var(--font-space), sans-serif' }}
                      >
                        {selectedProject.title}
                      </h3>
                      <p
                        className="mt-2 text-[11px] tracking-[0.1em] uppercase text-[#6B6B68]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {selectedProject.location} · {selectedProject.status}
                      </p>
                      <p className="mt-4 text-sm leading-relaxed text-[#333330]">
                        {selectedProject.brief}
                      </p>
                    </div>

                    {/* Structural specs table */}
                    <div>
                      <p
                        className="text-[10px] tracking-[0.14em] uppercase text-[#6B6B68] mb-2"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Cuadro de especificaciones
                      </p>
                      <div className="border-t border-l border-black/15">
                        <table className="w-full text-xs border-collapse">
                          <tbody>
                            {selectedProject.specs.map((spec) => (
                              <tr key={spec.label}>
                                <th
                                  scope="row"
                                  className="text-left font-normal p-2.5 border-r border-b border-black/15 bg-[#E5E5E3]/35 text-[#6B6B68] uppercase text-[10px] tracking-[0.1em] w-[42%]"
                                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                                >
                                  {spec.label}
                                </th>
                                <td className="p-2.5 border-r border-b border-black/15 text-[#111111]">
                                  {spec.value}
                                </td>
                              </tr>
                            ))}
                            <tr>
                              <th
                                scope="row"
                                className="text-left font-normal p-2.5 border-r border-b border-black/15 bg-[#E5E5E3]/35 text-[#6B6B68] uppercase text-[10px] tracking-[0.1em]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                Niveles
                              </th>
                              <td className="p-2.5 border-r border-b border-black/15 text-[#111111]">
                                {selectedProject.levels}
                              </td>
                            </tr>
                            <tr>
                              <th
                                scope="row"
                                className="text-left font-normal p-2.5 border-r border-b border-black/15 bg-[#E5E5E3]/35 text-[#6B6B68] uppercase text-[10px] tracking-[0.1em]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                Orientación
                              </th>
                              <td className="p-2.5 border-r border-b border-black/15 text-[#111111]">
                                {selectedProject.orientation}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Key technical notes */}
                    <div>
                      <p
                        className="text-[10px] tracking-[0.14em] uppercase text-[#6B6B68] mb-2.5"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Criterios constructivos
                      </p>
                      <ul className="space-y-2 text-xs leading-relaxed text-[#444441]">
                        {selectedProject.notes.map((note) => (
                          <li key={note} className="flex items-start gap-2.5">
                            <span
                              className="w-1.5 h-1.5 bg-[#111111] mt-1.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{note}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Modal action CTA */}
                  <button
                    type="button"
                    onClick={() => handleRequestSimilar(selectedProject)}
                    className="w-full flex items-center justify-between px-4 py-3.5 bg-[#111111] text-[#FFFFFF] text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#2a2a28] transition-colors cursor-pointer"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span>Solicitar encargo similar</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Modal bottom navigation bar */}
            <div className="border-t border-black/15 grid grid-cols-2 shrink-0 bg-[#FFFFFF]">
              <button
                type="button"
                onClick={() => navigateModal(-1)}
                className="flex items-center justify-start gap-2.5 px-4 sm:px-6 py-3.5 border-r border-black/15 text-[10px] tracking-[0.14em] uppercase text-[#111111] hover:bg-[#E5E5E3]/70 transition-colors cursor-pointer"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Obra anterior</span>
              </button>
              <button
                type="button"
                onClick={() => navigateModal(1)}
                className="flex items-center justify-end gap-2.5 px-4 sm:px-6 py-3.5 text-[10px] tracking-[0.14em] uppercase text-[#111111] hover:bg-[#E5E5E3]/70 transition-colors cursor-pointer"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <span>Siguiente obra</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default VerticeArquitectosSite;
