'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';

type SpecialtyId =
  | 'seco'
  | 'zapatillas'
  | 'cama'
  | 'novias'
  | 'carteras'
  | 'peso';

type GarmentId =
  | 'terno'
  | 'saco'
  | 'camisa'
  | 'abrigo'
  | 'edredon'
  | 'zapatillas'
  | 'vestido'
  | 'cartera'
  | 'peso';

type PickupWindowId = 'manana' | 'tarde' | 'noche';

type DistrictName =
  | 'San Miguel'
  | 'Jesús María'
  | 'Magdalena'
  | 'Pueblo Libre'
  | 'Lince'
  | 'Miraflores'
  | 'San Isidro'
  | 'Surco'
  | 'San Borja'
  | 'Barranco';

interface SpecialtyDetail {
  id: SpecialtyId;
  label: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  objectPosition: string;
  turnaround: string;
  fromPrice: string;
  targetGarment: GarmentId;
  processSteps: readonly string[];
}

interface GarmentItem {
  id: GarmentId;
  name: string;
  detail: string;
  unitLabel: string;
  unitPrice: number;
  category: 'Sastrería' | 'Especiales' | 'Hogar';
}

interface PickupWindowOption {
  id: PickupWindowId;
  label: string;
  hours: string;
}

interface EditorialPlate {
  index: string;
  tag: string;
  title: string;
  body: string;
  caption: string;
  image: string;
  alt: string;
  aspectClass: string;
}

interface ReviewCard {
  name: string;
  district: DistrictName;
  service: string;
  rating: number;
  quote: string;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const WHATSAPP_NUMBER = '51963395580';
const PHONE_DISPLAY = '+51 963 395 580';
const EMAIL = 'info@classicpremium.pe';
const WEBSITE_URL = 'https://classicpremium.pe';
const FLAGSHIP_ADDRESS = 'Av. Ricardo Tizón y Bueno 580, Jesús María';
const FREE_PICKUP_THRESHOLD = 90;
const MAX_PER_ITEM = 30;

const FONT_DISPLAY: React.CSSProperties = {
  fontFamily: 'var(--font-cormorant), Georgia, serif',
};

const FONT_BODY: React.CSSProperties = {
  fontFamily: 'var(--font-dm-sans), sans-serif',
};

const FONT_MONO: React.CSSProperties = {
  fontFamily: 'var(--font-mono), monospace',
};

const COUTURE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const NAV_LINKS = [
  { label: 'Servicios', href: '#servicios' },
  { label: 'Cómo funciona', href: '#como-funciona' },
  { label: 'San Miguel', href: '#san-miguel' },
  { label: 'Precios', href: '#precios' },
  { label: 'Nosotros', href: '#nosotros' },
] as const;

const MARQUEE_SPECIALTIES = [
  'LAVADO AL SECO',
  'ZAPATILLAS',
  'ROPA DE CAMA',
  'VESTIDOS DE NOVIA',
  'CARTERAS',
  'LAVADO AL PESO',
] as const;

const DISTRICTS: readonly DistrictName[] = [
  'San Miguel',
  'Jesús María',
  'Magdalena',
  'Pueblo Libre',
  'Lince',
  'Miraflores',
  'San Isidro',
  'Surco',
  'San Borja',
  'Barranco',
];

const SPECIALTIES: readonly SpecialtyDetail[] = [
  {
    id: 'seco',
    label: 'Lavado al seco',
    eyebrow: 'Sastrería & prendas finas',
    title: 'Limpieza en seco de precisión para lana, seda y sastrería',
    subtitle: 'Ternos, sacos, abrigos y etiquetas de diseñador',
    description:
      'Inspeccionamos cada costura, botón y forro antes de tratar la prenda. Solventes delicados y vaporizado estructurado conservan la caída original de tus sacos, ternos y abrigos sin brillo indeseado.',
    image: '/images/propuestas/real/classic-lavanderia/delicadas.webp',
    imageAlt:
      'Especialista con guantes negros limpiando manualmente una prenda de diseñador con cepillo de madera',
    objectPosition: 'object-center',
    turnaround: '48–72 h',
    fromPrice: 'Desde S/ 28 ref.',
    targetGarment: 'terno',
    processSteps: [
      'Inspección manual de manchas, botones y etiquetas',
      'Ciclo controlado en seco según composición de fibra',
      'Prensado anatómico y entrega en percha protectora',
    ],
  },
  {
    id: 'zapatillas',
    label: 'Zapatillas',
    eyebrow: 'Sneaker care artesanal',
    title: 'Restauración profunda para calzado urbano y de diseñador',
    subtitle: 'Cuero, gamuza, nubuck, malla técnica y mediasuelas',
    description:
      'Lavado manual por partes con cepillos de distinta suavidad y espuma neutra. Retiramos suciedad acumulada en costuras, pasadores y mediasuelas sin decolorar ni deformar la horma.',
    image: '/images/propuestas/real/classic-lavanderia/tienda.webp',
    imageAlt:
      'Fachada principal de Classic Lavandería Premium en Jesús María con atención boutique',
    objectPosition: 'object-center',
    turnaround: '72 h',
    fromPrice: 'Desde S/ 35 ref.',
    targetGarment: 'zapatillas',
    processSteps: [
      'Limpieza diferenciada para suela, upper y pasadores',
      'Secado a temperatura controlada para proteger adhesivos',
      'Desodorización ligera y hormado antes de entregar',
    ],
  },
  {
    id: 'cama',
    label: 'Ropa de cama',
    eyebrow: 'Hogar & descanso',
    title: 'Edredones, plumones y lencería con frescura hotelera',
    subtitle: 'Limpieza profunda que respeta el volumen del relleno',
    description:
      'Equipos de gran capacidad que higienizan edredones, plumones, frazadas y sábanas sin apelmazar las fibras internas. Empaque respirable listo para guardar o vestir tu dormitorio.',
    image: '/images/propuestas/classic-lavanderia.webp',
    imageAlt:
      'Atelier luminoso con camisas, sacos en perchas de latón y ropa de cama doblada',
    objectPosition: 'object-right',
    turnaround: '48–72 h',
    fromPrice: 'Desde S/ 55 ref.',
    targetGarment: 'edredon',
    processSteps: [
      'Revisión de relleno, costuras y manchas localizadas',
      'Lavado profundo hipoalergénico de volumen completo',
      'Secado gradual y doblado en bolsa protectora',
    ],
  },
  {
    id: 'novias',
    label: 'Vestidos de novia',
    eyebrow: 'Alta costura & ceremonias',
    title: 'Cuidado y preservación para vestidos con pedrería y encaje',
    subtitle: 'Tul, organza, gasa, bordados y vestidos de gala',
    description:
      'Cada vestido de novia o gala se evalúa individualmente en mesa de inspección. Protegemos aplicaciones metálicas, pedrería cosida a mano y bastas largas con tratamiento artesanal delicado.',
    image: '/images/propuestas/real/classic-lavanderia/hero-couture.webp',
    imageAlt:
      'Detalle cercano de vestido de alta costura con pedrería y bordado artesanal en tono profundo',
    objectPosition: 'object-center',
    turnaround: '5–7 días',
    fromPrice: 'Desde S/ 120 ref.',
    targetGarment: 'vestido',
    processSteps: [
      'Evaluación textil de pedrería, encajes y basta',
      'Desmanchado localizado y limpieza manual suave',
      'Vaporizado vertical y empaque de preservación',
    ],
  },
  {
    id: 'carteras',
    label: 'Carteras',
    eyebrow: 'Marroquinería fina',
    title: 'Limpieza e hidratación para carteras y bolsos delicados',
    subtitle: 'Cuero liso, gamuza, charol y textiles de lujo',
    description:
      'Tratamos exterior, forro interno, asas y herrajes con productos neutros específicos para marroquinería. Recuperamos suavidad y presencia cuidando el color y el acabado original.',
    image: '/images/propuestas/real/classic-lavanderia/delicadas.webp',
    imageAlt:
      'Tratamiento manual cuidadoso sobre material delicado con etiqueta de diseñador',
    objectPosition: 'object-[60%_35%]',
    turnaround: '4–5 días',
    fromPrice: 'Desde S/ 65 ref.',
    targetGarment: 'cartera',
    processSteps: [
      'Diagnóstico del cuero, forro y estado de herrajes',
      'Limpieza delicada por paneles sin saturar de humedad',
      'Hidratación mate o satinada y relleno de soporte',
    ],
  },
  {
    id: 'peso',
    label: 'Lavado al peso',
    eyebrow: 'Rutina semanal sin esfuerzo',
    title: 'Tu ropa cotidiana clasificada, lavada y doblada por kilo',
    subtitle: 'Separación por color y entrega lista para el clóset',
    description:
      'Ideal para la carga semanal en San Miguel y distritos cercanos. Separamos prendas claras y oscuras, lavamos con detergentes suaves y doblamos de forma compacta para ahorrarte horas.',
    image: '/images/propuestas/classic-lavanderia.webp',
    imageAlt:
      'Ropa doblada sobre repisas de madera clara junto a camisas recién planchadas en el atelier',
    objectPosition: 'object-left',
    turnaround: '24–48 h',
    fromPrice: 'Desde S/ 9.50 / kg ref.',
    targetGarment: 'peso',
    processSteps: [
      'Pesaje transparente al recibir y clasificación por tono',
      'Lavado y secado cuidadoso según etiqueta diaria',
      'Doblado prolijo en paquete sellado para entrega',
    ],
  },
];

const EDITORIAL_PLATES: readonly EditorialPlate[] = [
  {
    index: 'A1',
    tag: 'Prendas delicadas',
    title: 'Inspección a mano, fibra por fibra',
    body: 'Antes de ingresar a máquina, cada etiqueta de diseñador, bordado o zona sensible recibe cepillado manual con insumos neutros pensados para prolongar su vida útil.',
    caption: 'Taller de desmanchado · Prendas delicadas y alta gama',
    image: '/images/propuestas/real/classic-lavanderia/delicadas.webp',
    alt: 'Manos con guantes negros limpiando manualmente una casaca delicada con espuma y cepillo de madera',
    aspectClass: 'aspect-[4/3]',
  },
  {
    index: 'A2',
    tag: 'Acabado atelier',
    title: 'Sastrería en percha y lencería impecable',
    body: 'Camisas blancas, sacos estructurados y edredones salen con frescura equilibrada, vaporizado de precisión y una presentación digna de tu vestidor.',
    caption: 'Sección de perchas, camisería y ropa de cama',
    image: '/images/propuestas/classic-lavanderia.webp',
    alt: 'Atelier textil con camisas blancas, sacos sastre en barras de latón y ropa de cama doblada',
    aspectClass: 'aspect-[16/10]',
  },
  {
    index: 'A3',
    tag: 'Boutique física',
    title: 'Respaldo real en Jesús María',
    body: 'Tu ropa nunca pasa por locales improvisados. Operamos desde nuestra tienda principal en Av. Ricardo Tizón y Bueno 580, conectando rutas diarias hacia San Miguel y más de 10 distritos.',
    caption: 'Tienda insignia · Av. Ricardo Tizón y Bueno 580, Jesús María',
    image: '/images/propuestas/real/classic-lavanderia/tienda.webp',
    alt: 'Vista exterior real de la tienda boutique Classic Lavandería Premium con fachada negra e interior cálido',
    aspectClass: 'aspect-[4/3]',
  },
];

const DELIVERY_STEPS = [
  {
    num: '01',
    title: 'Agenda tu franja',
    body: 'Selecciona tus prendas, distrito y ventana de mañana, tarde o noche desde el estimador.',
  },
  {
    num: '02',
    title: 'Recojo en tu puerta',
    body: 'Retiramos tu pedido en San Miguel o cualquiera de nuestros distritos con código único de orden.',
  },
  {
    num: '03',
    title: 'Tratamiento artesanal',
    body: 'Cada pieza pasa por clasificación, desmanchado puntual, lavado especializado y vaporizado.',
  },
  {
    num: '04',
    title: 'Entrega lista para usar',
    body: 'Devolvemos tus prendas en percha protectora o dobladas con precisión directo en tu domicilio.',
  },
] as const;

const GARMENT_ITEMS: readonly GarmentItem[] = [
  {
    id: 'terno',
    name: 'Terno 2 piezas',
    detail: 'Lavado al seco de saco y pantalón en percha',
    unitLabel: 'c/u',
    unitPrice: 45,
    category: 'Sastrería',
  },
  {
    id: 'saco',
    name: 'Saco / Blazer',
    detail: 'Limpieza en seco y vaporizado de hombros',
    unitLabel: 'c/u',
    unitPrice: 28,
    category: 'Sastrería',
  },
  {
    id: 'camisa',
    name: 'Camisa / Blusa',
    detail: 'Lavado suave y planchado de cuellos y puños',
    unitLabel: 'c/u',
    unitPrice: 14,
    category: 'Sastrería',
  },
  {
    id: 'abrigo',
    name: 'Abrigo / Tapado',
    detail: 'Lana, paño, cashmere y tejidos de invierno',
    unitLabel: 'c/u',
    unitPrice: 48,
    category: 'Sastrería',
  },
  {
    id: 'edredon',
    name: 'Edredón 2 plazas',
    detail: 'Limpieza profunda de volumen y relleno',
    unitLabel: 'c/u',
    unitPrice: 55,
    category: 'Hogar',
  },
  {
    id: 'zapatillas',
    name: 'Par de zapatillas',
    detail: 'Lavado artesanal de suela, capellada y pasadores',
    unitLabel: 'par',
    unitPrice: 35,
    category: 'Especiales',
  },
  {
    id: 'vestido',
    name: 'Vestido de fiesta / novia',
    detail: 'Evaluación delicada para encajes y pedrería',
    unitLabel: 'desde',
    unitPrice: 120,
    category: 'Especiales',
  },
  {
    id: 'cartera',
    name: 'Cartera delicada',
    detail: 'Limpieza de cuero, gamuza, forro y herrajes',
    unitLabel: 'desde',
    unitPrice: 65,
    category: 'Especiales',
  },
  {
    id: 'peso',
    name: 'Lavado al peso (kg)',
    detail: 'Ropa cotidiana clasificada, lavada y doblada',
    unitLabel: 'kg',
    unitPrice: 9.5,
    category: 'Hogar',
  },
];

const PICKUP_WINDOWS: readonly PickupWindowOption[] = [
  { id: 'manana', label: 'Mañana', hours: '09:00–13:00' },
  { id: 'tarde', label: 'Tarde', hours: '14:00–18:00' },
  { id: 'noche', label: 'Noche', hours: '18:00–20:30' },
];

const INITIAL_COUNTS: Record<GarmentId, number> = {
  terno: 1,
  saco: 0,
  camisa: 2,
  abrigo: 0,
  edredon: 0,
  zapatillas: 1,
  vestido: 0,
  cartera: 0,
  peso: 0,
};

const EMPTY_COUNTS: Record<GarmentId, number> = {
  terno: 0,
  saco: 0,
  camisa: 0,
  abrigo: 0,
  edredon: 0,
  zapatillas: 0,
  vestido: 0,
  cartera: 0,
  peso: 0,
};

const REVIEWS: readonly ReviewCard[] = [
  {
    name: 'Valeria Paredes',
    district: 'San Miguel',
    service: 'Ternos y camisas',
    rating: 5,
    quote:
      'Coordiné el recojo en San Miguel por la tarde y mis sacos llegaron impecables en percha, sin olor fuerte y dentro del plazo acordado.',
  },
  {
    name: 'Renzo Salazar',
    district: 'Jesús María',
    service: 'Zapatillas y lavado al seco',
    rating: 5,
    quote:
      'Dejé unas zapatillas claras de gamuza junto con un abrigo de lana. La atención en la tienda de Tizón y Bueno es seria y sumamente prolija.',
  },
  {
    name: 'Camila Mendoza',
    district: 'Miraflores',
    service: 'Vestido delicado y edredón',
    rating: 5,
    quote:
      'Me daba temor enviar un vestido con pedrería, pero me explicaron cada paso antes de tratarlo. Excelente cuidado y comunicación por WhatsApp.',
  },
];

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'faq-distritos',
    question: '¿A qué distritos llegan y cómo funciona el recojo gratis?',
    answer:
      'Atendemos San Miguel como ruta destacada junto con Jesús María, Magdalena, Pueblo Libre, Lince, Miraflores, San Isidro, Surco, San Borja y Barranco. El umbral referencial de S/ 90 en el estimador orienta el recojo y entrega sin costo adicional; la tarifa exacta y cobertura de calle se confirman al validar tu orden por WhatsApp.',
  },
  {
    id: 'faq-tiempos',
    question: '¿Cuál es el tiempo estimado de entrega?',
    answer:
      'El lavado al peso toma entre 24 y 48 h; lavado al seco, camisería y edredones entre 48 y 72 h; zapatillas 72 h; carteras de 4 a 5 días y vestidos de novia o alta costura entre 5 y 7 días según nivel de detalle.',
  },
  {
    id: 'faq-delicadas',
    question: '¿Cómo cuidan prendas de diseñador, seda o vestidos con pedrería?',
    answer:
      'Cada prenda delicada pasa por una revisión previa de etiquetas, costuras y manchas. Protegemos bordados, botones y herrajes antes del tratamiento y te avisamos por WhatsApp si alguna mancha antigua requiere un proceso especial.',
  },
  {
    id: 'faq-precios',
    question: '¿Los montos del estimador son tarifas finales?',
    answer:
      'Son valores referenciales en soles (S/) para ayudarte a organizar tu pedido en segundos. El importe exacto —en especial en vestidos de novia, carteras o manchas complejas— lo confirma nuestro equipo antes de iniciar el servicio.',
  },
  {
    id: 'faq-tienda',
    question: '¿Puedo dejar o recoger mis prendas directamente en tienda?',
    answer:
      'Sí. Nuestra boutique principal está ubicada en Av. Ricardo Tizón y Bueno 580, Jesús María. También puedes combinar entrega en tienda con devolución a domicilio en tu distrito.',
  },
];

function formatSoles(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

function generateOrderCode(
  counts: Record<GarmentId, number>,
  district: DistrictName,
  windowId: PickupWindowId
): string {
  let hash = 2417;
  for (const item of GARMENT_ITEMS) {
    hash = (hash * 31 + counts[item.id] * (item.id.charCodeAt(0) + 7)) % 9000;
  }
  hash = (hash + district.length * 137 + windowId.charCodeAt(0) * 19) % 9000;
  return `CLP-${String(hash + 1000).padStart(4, '0')}`;
}

export function ClassicLavanderiaProposal() {
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [activeSpecialty, setActiveSpecialty] = useState<SpecialtyId>('seco');
  const [counts, setCounts] =
    useState<Record<GarmentId, number>>(INITIAL_COUNTS);
  const [district, setDistrict] = useState<DistrictName>('San Miguel');
  const [pickupWindow, setPickupWindow] = useState<PickupWindowId>('manana');
  const [streetReference, setStreetReference] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(false);
  const [openFaqId, setOpenFaqId] = useState<string>('faq-distritos');
  const [addedBanner, setAddedBanner] = useState<string | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const stepsRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const threadLeftY = useTransform(heroScroll, [0, 1], ['0%', '22%']);
  const threadRightY = useTransform(heroScroll, [0, 1], ['0%', '-18%']);
  const threadCrossX = useTransform(heroScroll, [0, 1], ['0%', '6%']);
  const heroTextY = useTransform(heroScroll, [0, 1], ['0px', '42px']);

  const { scrollYProgress: stepsProgress } = useScroll({
    target: stepsRef,
    offset: ['start 0.8', 'end 0.55'],
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
    };
  }, []);

  const currentSpecialty = useMemo<SpecialtyDetail>(() => {
    return (
      SPECIALTIES.find((item) => item.id === activeSpecialty) ?? SPECIALTIES[0]
    );
  }, [activeSpecialty]);

  const selectedWindow = useMemo<PickupWindowOption>(() => {
    return (
      PICKUP_WINDOWS.find((item) => item.id === pickupWindow) ??
      PICKUP_WINDOWS[0]
    );
  }, [pickupWindow]);

  const selectedItems = useMemo(() => {
    return GARMENT_ITEMS.filter((item) => counts[item.id] > 0).map((item) => ({
      ...item,
      quantity: counts[item.id],
      lineTotal: counts[item.id] * item.unitPrice,
    }));
  }, [counts]);

  const totalUnits = useMemo(() => {
    return selectedItems.reduce((acc, item) => acc + item.quantity, 0);
  }, [selectedItems]);

  const subtotal = useMemo(() => {
    return selectedItems.reduce((acc, item) => acc + item.lineTotal, 0);
  }, [selectedItems]);

  const freePickupPct = Math.min(
    100,
    Math.round((subtotal / FREE_PICKUP_THRESHOLD) * 100)
  );
  const amountForFreePickup = Math.max(0, FREE_PICKUP_THRESHOLD - subtotal);
  const hasFreePickup = subtotal >= FREE_PICKUP_THRESHOLD;

  const orderCode = useMemo(
    () => generateOrderCode(counts, district, pickupWindow),
    [counts, district, pickupWindow]
  );

  const trimmedReference = streetReference.trim();

  const orderSummaryText = useMemo(() => {
    const windowText = `${selectedWindow.label} ${selectedWindow.hours}`;
    const locationLine = trimmedReference
      ? `${district} (${trimmedReference})`
      : `${district} (por confirmar dirección exacta)`;

    if (selectedItems.length === 0) {
      return [
        `Solicitud de recojo — Classic Lavandería Premium`,
        `Orden: ${orderCode}`,
        `Distrito: ${locationLine}`,
        `Franja preferida: ${windowText}`,
        `Detalle: Deseo coordinar recojo y confirmar tarifas vigentes.`,
        `Nota: Sujeto a confirmación por tienda en Av. Ricardo Tizón y Bueno 580, Jesús María.`,
      ].join('\n');
    }

    const lines = selectedItems.map(
      (item) =>
        `- ${item.quantity} × ${item.name} (${formatSoles(item.lineTotal)} ref.)`
    );

    return [
      `Solicitud de recojo — Classic Lavandería Premium`,
      `Orden: ${orderCode}`,
      `Distrito: ${locationLine}`,
      `Franja preferida: ${windowText}`,
      ``,
      `Detalle estimado (${totalUnits} ${totalUnits === 1 ? 'ítem' : 'ítems'}):`,
      ...lines,
      ``,
      `Subtotal referencial: ${formatSoles(subtotal)}`,
      hasFreePickup
        ? `Recojo/entrega: Umbral referencial de envío gratis alcanzado (S/ ${FREE_PICKUP_THRESHOLD})`
        : `Recojo/entrega: Por confirmar según distrito`,
      `Nota: Tarifas orientativas en S/. El monto final se confirma al validar las prendas.`,
    ].join('\n');
  }, [
    district,
    hasFreePickup,
    orderCode,
    selectedItems,
    selectedWindow,
    subtotal,
    totalUnits,
    trimmedReference,
  ]);

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    orderSummaryText
  )}`;

  const mailtoHref = `mailto:${EMAIL}?subject=${encodeURIComponent(
    `Solicitud de recojo ${orderCode} — ${district}`
  )}&body=${encodeURIComponent(orderSummaryText)}`;

  function adjustCount(id: GarmentId, delta: number) {
    setCounts((prev) => {
      const nextVal = Math.min(MAX_PER_ITEM, Math.max(0, prev[id] + delta));
      if (nextVal === prev[id]) return prev;
      return { ...prev, [id]: nextVal };
    });
  }

  function handleAddFromSpecialty(specialty: SpecialtyDetail) {
    const garment = GARMENT_ITEMS.find((g) => g.id === specialty.targetGarment);
    setCounts((prev) => ({
      ...prev,
      [specialty.targetGarment]: Math.min(
        MAX_PER_ITEM,
        prev[specialty.targetGarment] + 1
      ),
    }));
    if (garment) {
      setAddedBanner(`+1 ${garment.name} añadido a tu orden`);
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      bannerTimerRef.current = window.setTimeout(() => {
        setAddedBanner(null);
      }, 3200);
    }
    const estimatorEl = document.getElementById('precios');
    if (estimatorEl) {
      estimatorEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleSelectDistrictAndScroll(nextDistrict: DistrictName) {
    setDistrict(nextDistrict);
    const estimatorEl = document.getElementById('precios');
    if (estimatorEl) {
      estimatorEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function triggerCopiedState() {
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2400);
  }

  async function handleCopySummary() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(orderSummaryText);
        triggerCopiedState();
        return;
      }
    } catch {
      // Fallback below handles restricted clipboard contexts.
    }
    const textarea = document.createElement('textarea');
    textarea.value = orderSummaryText;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      triggerCopiedState();
    } finally {
      document.body.removeChild(textarea);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="inicio"
        style={FONT_BODY}
        className="min-h-screen w-full overflow-x-clip bg-[#0B0B0D] text-[#F9F8F5] selection:bg-[#FFCB5D] selection:text-[#0B0B0D]"
      >
        {/* 1. Noir Velvet Sticky Header */}
        <header
          className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
            scrolled
              ? 'border-b border-[#FFCB5D]/45 bg-[#0B0B0D]/95 backdrop-blur-md'
              : 'border-b border-[#252529] bg-[#0B0B0D]/90 backdrop-blur-sm'
          }`}
        >
          <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
            <a
              href="#inicio"
              className="group flex shrink-0 flex-col leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCB5D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0B0B0D]"
            >
              <span
                style={FONT_DISPLAY}
                className="text-[1.55rem] font-semibold tracking-[0.26em] text-[#FFCB5D] transition-colors group-hover:text-[#F5A623]"
              >
                CLASSIC
              </span>
              <span
                style={FONT_MONO}
                className="mt-1 text-[9px] font-medium uppercase tracking-[0.28em] text-[#D6D1C7]"
              >
                Lavandería Premium
              </span>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-5 lg:flex xl:gap-8"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="whitespace-nowrap py-1 text-[11px] font-medium uppercase tracking-[0.11em] text-[#D6D1C7] transition-colors hover:text-[#FFCB5D] xl:text-[12px] xl:tracking-[0.14em]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#precios"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap bg-[#FFCB5D] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#0B0B0D] transition-colors hover:bg-[#F5A623] xl:px-5 xl:tracking-[0.16em]"
              >
                Programar recojo
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="classic-mobile-drawer"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#FFCB5D]/40 text-[#FFCB5D] transition-colors hover:border-[#FFCB5D] hover:bg-[#FFCB5D]/10 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                id="classic-mobile-drawer"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: COUTURE_EASE }}
                className="overflow-hidden border-t border-[#FFCB5D]/25 bg-[#0B0B0D] lg:hidden"
              >
                <nav
                  aria-label="Menú móvil"
                  className="flex flex-col divide-y divide-[#252529] px-5 py-3"
                >
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between py-4 text-[14px] font-medium uppercase tracking-[0.14em] text-[#F9F8F5]"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[#FFCB5D]"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                  <div className="space-y-3 py-5">
                    <a
                      href="#precios"
                      onClick={() => setMobileMenuOpen(false)}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#FFCB5D] px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0D]"
                    >
                      Programar recojo
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileMenuOpen(false)}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#018885] bg-[#018885]/15 px-5 py-2.5 text-[13px] font-medium text-[#F9F8F5]"
                    >
                      <MessageCircle
                        className="h-4 w-4 text-[#018885]"
                        aria-hidden="true"
                      />
                      WhatsApp {PHONE_DISPLAY}
                    </a>
                    <p
                      style={FONT_MONO}
                      className="pt-1 text-[10px] uppercase tracking-[0.16em] text-[#B9B4AA]"
                    >
                      {FLAGSHIP_ADDRESS}
                    </p>
                  </div>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* 2. Michael Kors Full-Bleed Couture Video Hero */}
          <section
            ref={heroRef}
            className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden bg-[#0B0B0D]"
          >
            {/* Full-bleed looping couture video */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <video
                src="/videos/propuesta-classic.mp4"
                poster="/images/propuestas/real/classic-lavanderia/hero-couture.webp"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="h-full w-full object-cover object-center"
              />
              {/* Flat noir scrim + editorial edge gradients */}
              <div className="absolute inset-0 bg-[#0B0B0D]/62" />
              <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0B0B0D] to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/70 to-transparent" />
            </div>

            {/* Subtle parallax gold fabric-thread hairline rules */}
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              aria-hidden="true"
            >
              <motion.div
                style={{ y: threadLeftY }}
                className="absolute left-[6%] top-[-10%] hidden h-[120%] w-px bg-[#FFCB5D]/20 lg:block"
              />
              <motion.div
                style={{ y: threadRightY }}
                className="absolute right-[8%] top-[-10%] hidden h-[120%] w-px bg-[#FFCB5D]/20 lg:block"
              />
              <motion.div
                style={{ x: threadCrossX }}
                className="absolute left-[-5%] top-[24%] h-px w-[110%] bg-[#FFCB5D]/14"
              />
              <motion.div
                style={{ x: threadCrossX }}
                className="absolute left-[-5%] bottom-[22%] h-px w-[110%] bg-[#F5A623]/14"
              />
            </div>

            {/* Hero content */}
            <motion.div
              style={{ y: heroTextY }}
              className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pb-14 pt-16 sm:px-8 sm:pt-20 lg:px-10"
            >
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: COUTURE_EASE }}
                className="max-w-4xl"
              >
                <div className="inline-flex flex-wrap items-center gap-2.5 border border-[#FFCB5D]/45 bg-[#0B0B0D]/70 px-3.5 py-1.5 backdrop-blur-sm">
                  <Star
                    className="h-3.5 w-3.5 fill-[#FFCB5D] text-[#FFCB5D]"
                    aria-hidden="true"
                  />
                  <span
                    style={FONT_MONO}
                    className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#FFCB5D] sm:text-[11px]"
                  >
                    4.5 ★ Google · San Miguel &amp; +10 distritos
                  </span>
                </div>

                <h1 className="mt-7 max-w-3xl">
                  <span
                    style={FONT_DISPLAY}
                    className="block text-[clamp(2.7rem,5.8vw,4.9rem)] font-medium italic leading-[0.98] tracking-[-0.02em] text-[#FFCB5D]"
                  >
                    Lavandería premium
                  </span>
                  <span
                    style={FONT_DISPLAY}
                    className="mt-1 block text-[clamp(2.35rem,4.9vw,4.2rem)] font-normal leading-[1.03] tracking-[-0.015em] text-[#F9F8F5] whitespace-nowrap"
                  >
                    en Lima
                  </span>
                  <span className="mt-4 block max-w-2xl text-[clamp(1.05rem,2vw,1.35rem)] font-normal leading-[1.5] tracking-[-0.005em] text-[#E4DFD5]">
                    con recojo y entrega a domicilio.
                  </span>
                </h1>

                <p className="mt-5 max-w-xl text-[14px] leading-[1.7] text-[#D6D1C7] sm:text-[15px]">
                  Desde nuestra tienda insignia en{' '}
                  <span className="font-medium text-[#F9F8F5]">
                    {FLAGSHIP_ADDRESS}
                  </span>
                  , cuidamos sastrería, vestidos de novia, zapatillas, carteras
                  y ropa de cama con rutas diarias a San Miguel y más de 10
                  distritos.
                </p>

                <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4">
                  <a
                    href="#precios"
                    className="inline-flex min-h-[52px] items-center justify-center gap-2.5 bg-[#FFCB5D] px-8 py-3.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0D] transition-colors hover:bg-[#F5A623]"
                  >
                    Estimar mi pedido
                    <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#servicios"
                    className="inline-flex min-h-[52px] items-center justify-center gap-2 border border-[#F9F8F5]/45 bg-[#0B0B0D]/40 px-8 py-3.5 text-[12px] font-medium uppercase tracking-[0.16em] text-[#F9F8F5] backdrop-blur-sm transition-colors hover:border-[#FFCB5D] hover:text-[#FFCB5D]"
                  >
                    Explorar servicios
                  </a>
                </div>
              </motion.div>
            </motion.div>

            {/* Bottom slow couture marquee of all 6 specialties */}
            <div className="relative z-10 w-full overflow-hidden border-t border-[#FFCB5D]/30 bg-[#0B0B0D]/82 py-4 backdrop-blur-sm">
              <motion.div
                animate={{ x: ['0%', '-50%'] }}
                transition={{
                  repeat: Infinity,
                  repeatType: 'loop',
                  duration: 34,
                  ease: 'linear',
                }}
                className="flex w-max items-center"
                aria-hidden="true"
              >
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex shrink-0 items-center">
                    {MARQUEE_SPECIALTIES.map((label) => (
                      <span
                        key={`${dup}-${label}`}
                        style={FONT_MONO}
                        className="inline-flex items-center whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.26em] text-[#E4DFD5]"
                      >
                        <span className="px-6 sm:px-9">{label}</span>
                        <span className="h-1.5 w-1.5 rotate-45 bg-[#FFCB5D]" />
                      </span>
                    ))}
                  </div>
                ))}
              </motion.div>
            </div>
          </section>

          {/* 3. Interactive Specialties Atelier Grid (#F9F8F5 silk contrast band) */}
          <section
            id="servicios"
            className="border-t border-[#E4DFD5] bg-[#F9F8F5] py-20 text-[#0B0B0D] sm:py-28"
          >
            <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, ease: COUTURE_EASE }}
                className="flex flex-col justify-between gap-6 border-b border-[#E4DFD5] pb-10 lg:flex-row lg:items-end"
              >
                <div className="max-w-2xl">
                  <p
                    style={FONT_MONO}
                    className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#018885]"
                  >
                    01 · Atelier de especialidades
                  </p>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-3 text-[clamp(2.3rem,4.6vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.02em] text-[#0B0B0D]"
                  >
                    Cada fibra exige su{' '}
                    <span className="italic text-[#8A5A08]">propio ritual</span>
                  </h2>
                </div>
                <p className="max-w-md text-[14px] leading-[1.7] text-[#4A4640] sm:text-[15px]">
                  Explora nuestras seis especialidades textiles y añade cada
                  prenda directamente al estimador de recojo en un solo clic.
                </p>
              </motion.div>

              {/* Interactive category tabs with layoutId gold rule */}
              <div
                role="tablist"
                aria-label="Especialidades de lavandería"
                className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-b border-[#E4DFD5] pb-px sm:gap-x-8"
              >
                {SPECIALTIES.map((spec) => {
                  const isActive = spec.id === activeSpecialty;
                  return (
                    <button
                      key={spec.id}
                      role="tab"
                      type="button"
                      id={`tab-${spec.id}`}
                      aria-selected={isActive}
                      aria-controls={`panel-${spec.id}`}
                      onClick={() => setActiveSpecialty(spec.id)}
                      className={`relative whitespace-nowrap pb-4 pt-2 text-[13px] font-medium tracking-[0.04em] transition-colors ${
                        isActive
                          ? 'text-[#0B0B0D]'
                          : 'text-[#666057] hover:text-[#0B0B0D]'
                      }`}
                    >
                      {spec.label}
                      {isActive && (
                        <motion.span
                          layoutId="specialty-tab-rule"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 36,
                          }}
                          className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#F5A623]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Active specialty spotlight panel */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSpecialty.id}
                  id={`panel-${currentSpecialty.id}`}
                  role="tabpanel"
                  aria-labelledby={`tab-${currentSpecialty.id}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: COUTURE_EASE }}
                  className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
                >
                  <div className="min-w-0 lg:col-span-6">
                    <div className="border border-[#E4DFD5] bg-[#FFFFFF] p-2.5">
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141418]">
                        <img
                          src={currentSpecialty.image}
                          alt={currentSpecialty.imageAlt}
                          className={`h-full w-full object-cover ${currentSpecialty.objectPosition} transition-transform duration-700 hover:scale-[1.03]`}
                        />
                        <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-[#0B0B0D]/88 px-3 py-1.5 backdrop-blur-sm">
                          <Clock
                            className="h-3.5 w-3.5 text-[#FFCB5D]"
                            aria-hidden="true"
                          />
                          <span
                            style={FONT_MONO}
                            className="text-[11px] font-medium tabular-nums text-[#F9F8F5]"
                          >
                            {currentSpecialty.turnaround}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="min-w-0 lg:col-span-6">
                    <p
                      style={FONT_MONO}
                      className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#8A5A08]"
                    >
                      {currentSpecialty.eyebrow}
                    </p>
                    <h3
                      style={FONT_DISPLAY}
                      className="mt-2.5 text-[clamp(2rem,3.4vw,2.85rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[#0B0B0D]"
                    >
                      {currentSpecialty.title}
                    </h3>
                    <p className="mt-2 text-[14px] font-medium text-[#018885]">
                      {currentSpecialty.subtitle}
                    </p>
                    <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-[#4A4640]">
                      {currentSpecialty.description}
                    </p>

                    <ol className="mt-6 space-y-2.5 border-y border-[#E4DFD5] py-5">
                      {currentSpecialty.processSteps.map((step, i) => (
                        <li
                          key={step}
                          className="flex items-start gap-3 text-[14px] leading-snug text-[#252529]"
                        >
                          <span
                            style={FONT_MONO}
                            className="mt-0.5 shrink-0 text-[11px] font-semibold text-[#8A5A08]"
                          >
                            0{i + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p
                          style={FONT_MONO}
                          className="text-[10px] uppercase tracking-[0.18em] text-[#666057]"
                        >
                          Tarifa orientativa
                        </p>
                        <p
                          style={FONT_MONO}
                          className="mt-0.5 text-[16px] font-semibold tabular-nums text-[#0B0B0D]"
                        >
                          {currentSpecialty.fromPrice}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddFromSpecialty(currentSpecialty)}
                        className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#0B0B0D] px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#FFCB5D] transition-colors hover:bg-[#1E1E24]"
                      >
                        Añadir al estimador
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* April Ford alternating real-photo editorial storytelling */}
              <div className="mt-24 space-y-16 border-t border-[#E4DFD5] pt-16 sm:space-y-24 sm:pt-20">
                {EDITORIAL_PLATES.map((plate, idx) => {
                  const isReversed = idx % 2 === 1;
                  return (
                    <motion.article
                      key={plate.index}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.6, ease: COUTURE_EASE }}
                      className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
                    >
                      <figure
                        className={`min-w-0 lg:col-span-7 ${
                          isReversed ? 'lg:order-2' : 'lg:order-1'
                        }`}
                      >
                        <div className="border border-[#E4DFD5] bg-[#FFFFFF] p-2">
                          <div
                            className={`relative ${plate.aspectClass} w-full overflow-hidden bg-[#141418]`}
                          >
                            <img
                              src={plate.image}
                              alt={plate.alt}
                              className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                            />
                          </div>
                        </div>
                        <figcaption
                          style={FONT_MONO}
                          className="mt-3 text-[11px] uppercase tracking-[0.14em] text-[#666057]"
                        >
                          {plate.caption}
                        </figcaption>
                      </figure>

                      <div
                        className={`min-w-0 lg:col-span-5 ${
                          isReversed ? 'lg:order-1' : 'lg:order-2'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            style={FONT_MONO}
                            className="text-[11px] font-semibold tracking-[0.18em] text-[#8A5A08]"
                          >
                            {plate.index}
                          </span>
                          <span
                            className="h-px w-8 bg-[#F5A623]"
                            aria-hidden="true"
                          />
                          <span
                            style={FONT_MONO}
                            className="text-[11px] uppercase tracking-[0.18em] text-[#018885]"
                          >
                            {plate.tag}
                          </span>
                        </div>
                        <h3
                          style={FONT_DISPLAY}
                          className="mt-4 text-[clamp(2rem,3.6vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.015em] text-[#0B0B0D]"
                        >
                          {plate.title}
                        </h3>
                        <p className="mt-4 text-[15px] leading-[1.75] text-[#4A4640]">
                          {plate.body}
                        </p>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4. How Delivery Works (4 Kinetic Steps) + #san-miguel District Hub */}
          <section
            id="como-funciona"
            className="border-t border-[#252529] bg-[#0B0B0D] py-20 text-[#F9F8F5] sm:py-28"
          >
            <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, ease: COUTURE_EASE }}
                className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
              >
                <div className="max-w-2xl">
                  <p
                    style={FONT_MONO}
                    className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFCB5D]"
                  >
                    02 · Cómo funciona el delivery
                  </p>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-3 text-[clamp(2.3rem,4.5vw,3.7rem)] font-medium leading-[1.05] tracking-[-0.015em] text-[#F9F8F5]"
                  >
                    De tu clóset al atelier{' '}
                    <span className="italic text-[#FFCB5D]">en cuatro pasos</span>
                  </h2>
                </div>
                <p className="max-w-sm text-[14px] leading-[1.7] text-[#B9B4AA]">
                  Logística puntual coordinada desde Jesús María hacia San
                  Miguel y los principales distritos residenciales de Lima.
                </p>
              </motion.div>

              {/* Scroll-linked kinetic timeline */}
              <div ref={stepsRef} className="relative mt-14">
                {/* Horizontal track (desktop) */}
                <div
                  className="pointer-events-none absolute left-0 right-0 top-[26px] hidden h-px bg-[#252529] lg:block"
                  aria-hidden="true"
                >
                  <motion.div
                    style={{ scaleX: stepsProgress, transformOrigin: '0% 50%' }}
                    className="h-full w-full bg-[#FFCB5D]"
                  />
                </div>
                {/* Vertical track (mobile/tablet) */}
                <div
                  className="pointer-events-none absolute bottom-4 left-[25px] top-4 w-px bg-[#252529] lg:hidden"
                  aria-hidden="true"
                >
                  <motion.div
                    style={{ scaleY: stepsProgress, transformOrigin: '50% 0%' }}
                    className="h-full w-full bg-[#FFCB5D]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-4 lg:gap-7">
                  {DELIVERY_STEPS.map((step, idx) => (
                    <motion.div
                      key={step.num}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.5,
                        delay: idx * 0.08,
                        ease: COUTURE_EASE,
                      }}
                      className="relative flex gap-5 lg:flex-col lg:gap-0"
                    >
                      <div className="relative z-10 flex h-[52px] w-[52px] shrink-0 items-center justify-center border border-[#FFCB5D]/60 bg-[#0B0B0D]">
                        <span
                          style={FONT_MONO}
                          className="text-[13px] font-semibold tracking-[0.08em] text-[#FFCB5D]"
                        >
                          {step.num}
                        </span>
                      </div>
                      <div className="min-w-0 lg:mt-6">
                        <h3
                          style={FONT_DISPLAY}
                          className="text-[1.75rem] font-medium leading-tight text-[#F9F8F5]"
                        >
                          {step.title}
                        </h3>
                        <p className="mt-2.5 text-[14px] leading-[1.68] text-[#B9B4AA]">
                          {step.body}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* #san-miguel Coverage Hub */}
              <motion.div
                id="san-miguel"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, ease: COUTURE_EASE }}
                className="mt-20 border border-[#252529] border-t-2 border-t-[#FFCB5D] bg-[#141418] p-6 sm:p-9"
              >
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                  <div className="max-w-xl">
                    <p
                      style={FONT_MONO}
                      className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#018885]"
                    >
                      <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                      San Miguel &amp; +10 distritos de Lima
                    </p>
                    <h3
                      style={FONT_DISPLAY}
                      className="mt-2 text-[clamp(1.75rem,3vw,2.35rem)] font-medium leading-[1.1] text-[#F9F8F5]"
                    >
                      Selecciona tu distrito para calcular tu recojo
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#B9B4AA]">
                      Rutas diarias desde{' '}
                      <span className="text-[#F9F8F5]">{FLAGSHIP_ADDRESS}</span>{' '}
                      con foco prioritario en{' '}
                      <span className="text-[#FFCB5D]">San Miguel</span>.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 lg:max-w-xl lg:justify-end">
                    {DISTRICTS.map((item) => {
                      const isSanMiguel = item === 'San Miguel';
                      const isSelected = district === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => handleSelectDistrictAndScroll(item)}
                          className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-[12px] font-medium tracking-[0.03em] transition-colors ${
                            isSelected
                              ? 'border-[#FFCB5D] bg-[#FFCB5D] text-[#0B0B0D]'
                              : isSanMiguel
                                ? 'border-[#FFCB5D]/70 bg-[#FFCB5D]/12 text-[#FFCB5D] hover:bg-[#FFCB5D] hover:text-[#0B0B0D]'
                                : 'border-[#252529] bg-[#0B0B0D] text-[#D6D1C7] hover:border-[#FFCB5D]/60 hover:text-[#F9F8F5]'
                          }`}
                        >
                          {isSanMiguel && (
                            <MapPin className="h-3 w-3" aria-hidden="true" />
                          )}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* 5. Interactive Pickup & Garment Price Estimator (#141418 velvet slate) */}
          <section
            id="precios"
            className="border-t border-[#252529] bg-[#141418] py-20 text-[#F9F8F5] sm:py-28"
          >
            <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, ease: COUTURE_EASE }}
                className="flex flex-col justify-between gap-6 border-b border-[#252529] pb-10 lg:flex-row lg:items-end"
              >
                <div className="max-w-2xl">
                  <p
                    style={FONT_MONO}
                    className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFCB5D]"
                  >
                    03 · Estimador &amp; agenda de recojo
                  </p>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-3 text-[clamp(2.25rem,4.5vw,3.65rem)] font-medium leading-[1.04] tracking-[-0.015em] text-[#F9F8F5]"
                  >
                    Arma tu orden en{' '}
                    <span className="italic text-[#FFCB5D]">segundos</span>
                  </h2>
                </div>
                <p className="max-w-md border-l-2 border-[#018885] pl-4 text-[13px] leading-relaxed text-[#D6D1C7]">
                  <strong className="font-semibold text-[#F9F8F5]">
                    Precios referenciales (S/):
                  </strong>{' '}
                  calcula un aproximado al instante y genera tu código{' '}
                  <span style={FONT_MONO} className="text-[#FFCB5D]">
                    {orderCode}
                  </span>{' '}
                  para enviarlo directo por WhatsApp o correo.
                </p>
              </motion.div>

              <AnimatePresence>
                {addedBanner && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="mt-6 flex items-center gap-2 border border-[#018885] bg-[#018885]/20 px-4 py-2.5 text-[13px] text-[#F9F8F5]"
                  >
                    <Check className="h-4 w-4 text-[#018885]" aria-hidden="true" />
                    <span>{addedBanner}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left: 9 garment counters + district + pickup window */}
                <div className="min-w-0 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252529] pb-3.5">
                    <span
                      style={FONT_MONO}
                      className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFCB5D]"
                    >
                      Prendas y especialidades (9)
                    </span>
                    <button
                      type="button"
                      onClick={() => setCounts(EMPTY_COUNTS)}
                      disabled={totalUnits === 0}
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#B9B4AA] transition-colors hover:text-[#FFCB5D] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Limpiar pedido
                    </button>
                  </div>

                  <div className="divide-y divide-[#252529] border-b border-[#252529]">
                    {GARMENT_ITEMS.map((item) => {
                      const qty = counts[item.id];
                      const active = qty > 0;
                      return (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between gap-3 py-4 transition-colors sm:gap-5 ${
                            active
                              ? 'bg-[#0B0B0D]/75 px-3 sm:px-4'
                              : 'hover:bg-[#0B0B0D]/35'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                              <h3 className="text-[15px] font-medium text-[#F9F8F5]">
                                {item.name}
                              </h3>
                              <span
                                style={FONT_MONO}
                                className="text-[12px] tabular-nums text-[#FFCB5D]"
                              >
                                {formatSoles(item.unitPrice)} {item.unitLabel}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[12.5px] leading-snug text-[#B9B4AA]">
                              {item.detail}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center border border-[#252529] bg-[#0B0B0D]">
                            <button
                              type="button"
                              onClick={() => adjustCount(item.id, -1)}
                              disabled={qty === 0}
                              aria-label={`Reducir ${item.name}`}
                              className="inline-flex h-10 w-10 items-center justify-center text-[#F9F8F5] transition-colors hover:bg-[#252529] disabled:cursor-not-allowed disabled:text-[#5C5852]"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span
                              style={FONT_MONO}
                              aria-live="polite"
                              className={`flex h-10 w-9 items-center justify-center border-x border-[#252529] text-[13px] font-semibold tabular-nums ${
                                active ? 'text-[#FFCB5D]' : 'text-[#D6D1C7]'
                              }`}
                            >
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustCount(item.id, 1)}
                              disabled={qty >= MAX_PER_ITEM}
                              aria-label={`Aumentar ${item.name}`}
                              className="inline-flex h-10 w-10 items-center justify-center text-[#F9F8F5] transition-colors hover:bg-[#FFCB5D] hover:text-[#0B0B0D] disabled:cursor-not-allowed disabled:text-[#5C5852]"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* District picker */}
                  <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="classic-district-select"
                        style={FONT_MONO}
                        className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#FFCB5D]"
                      >
                        Distrito de recojo
                      </label>
                      <select
                        id="classic-district-select"
                        value={district}
                        onChange={(e) =>
                          setDistrict(e.target.value as DistrictName)
                        }
                        className="mt-2.5 h-[50px] w-full border border-[#252529] bg-[#0B0B0D] px-4 text-[14px] text-[#F9F8F5] focus:border-[#FFCB5D] focus:outline-none"
                      >
                        {DISTRICTS.map((item) => (
                          <option key={item} value={item} className="bg-[#0B0B0D]">
                            {item}
                            {item === 'San Miguel' ? ' (Ruta destacada)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="classic-street-reference"
                        style={FONT_MONO}
                        className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#FFCB5D]"
                      >
                        Referencia o calle (opcional)
                      </label>
                      <input
                        id="classic-street-reference"
                        type="text"
                        value={streetReference}
                        onChange={(e) => setStreetReference(e.target.value)}
                        maxLength={120}
                        placeholder={
                          district === 'San Miguel'
                            ? 'Ej. Av. La Marina cdra. 24'
                            : `Ej. Calle principal en ${district}`
                        }
                        className="mt-2.5 h-[50px] w-full border border-[#252529] bg-[#0B0B0D] px-4 text-[14px] text-[#F9F8F5] placeholder:text-[#7E7970] focus:border-[#FFCB5D] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Pickup windows (3 real windows) */}
                  <div className="mt-7">
                    <p
                      style={FONT_MONO}
                      className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#FFCB5D]"
                    >
                      Franja horaria preferida
                    </p>
                    <div
                      role="group"
                      aria-label="Franja horaria preferida de recojo"
                      className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3"
                    >
                      {PICKUP_WINDOWS.map((option) => {
                        const isSelected = pickupWindow === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setPickupWindow(option.id)}
                            className={`flex min-h-[58px] flex-col items-start justify-center border px-4 py-2.5 text-left transition-colors ${
                              isSelected
                                ? 'border-[#FFCB5D] bg-[#FFCB5D] text-[#0B0B0D]'
                                : 'border-[#252529] bg-[#0B0B0D] text-[#F9F8F5] hover:border-[#FFCB5D]/60'
                            }`}
                          >
                            <span className="text-[13px] font-semibold">
                              {option.label}
                            </span>
                            <span
                              style={FONT_MONO}
                              className={`mt-0.5 text-[11px] tabular-nums ${
                                isSelected ? 'text-[#252529]' : 'text-[#B9B4AA]'
                              }`}
                            >
                              {option.hours}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right: Sticky Couture Order Card */}
                <aside
                  aria-label="Resumen de tu orden estimada"
                  className="min-w-0 lg:sticky lg:top-[96px] lg:col-span-5"
                >
                  <div className="border border-[#252529] border-t-2 border-t-[#FFCB5D] bg-[#0B0B0D] p-5 sm:p-7">
                    <div className="flex items-start justify-between gap-4 border-b border-dashed border-[#252529] pb-5">
                      <div>
                        <p
                          style={FONT_MONO}
                          className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#FFCB5D]"
                        >
                          Orden instantánea
                        </p>
                        <h3
                          style={FONT_DISPLAY}
                          className="mt-1 text-[1.9rem] font-medium leading-none text-[#F9F8F5]"
                        >
                          Boleta referencial
                        </h3>
                      </div>
                      <span
                        style={FONT_MONO}
                        className="shrink-0 border border-[#FFCB5D]/50 bg-[#141418] px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#FFCB5D] tabular-nums"
                      >
                        {orderCode}
                      </span>
                    </div>

                    {/* Atelier Teal Free-Pickup Meter */}
                    <div className="border-b border-[#252529] py-4">
                      <div className="flex items-center justify-between gap-2 text-[12px]">
                        <span className="flex items-center gap-1.5 font-medium text-[#F9F8F5]">
                          <Sparkles
                            className="h-3.5 w-3.5 text-[#018885]"
                            aria-hidden="true"
                          />
                          {hasFreePickup
                            ? 'Recojo y entrega gratis (umbral alcanzado)'
                            : `Te faltan ${formatSoles(amountForFreePickup)} para recojo gratis`}
                        </span>
                        <span
                          style={FONT_MONO}
                          className="shrink-0 text-[11px] tabular-nums text-[#018885]"
                        >
                          {freePickupPct}%
                        </span>
                      </div>
                      <div className="mt-2.5 h-2 w-full overflow-hidden bg-[#252529]">
                        <motion.div
                          initial={false}
                          animate={{ width: `${freePickupPct}%` }}
                          transition={{ duration: 0.4, ease: COUTURE_EASE }}
                          className="h-full bg-[#018885]"
                        />
                      </div>
                      <p className="mt-1.5 text-[11px] text-[#B9B4AA]">
                        Umbral referencial: {formatSoles(FREE_PICKUP_THRESHOLD)}{' '}
                        (sujeto a confirmación según zona).
                      </p>
                    </div>

                    {/* Line items */}
                    <div className="py-5">
                      {selectedItems.length === 0 ? (
                        <p className="py-2 text-[13.5px] leading-relaxed text-[#B9B4AA]">
                          Aún no agregas prendas. Elige cantidades arriba o
                          escríbenos para coordinar una cotización abierta.
                        </p>
                      ) : (
                        <ul className="space-y-3">
                          {selectedItems.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-baseline justify-between gap-3 text-[13.5px]"
                            >
                              <span className="min-w-0 text-[#F9F8F5]">
                                <span
                                  style={FONT_MONO}
                                  className="mr-1.5 text-[12px] font-semibold tabular-nums text-[#FFCB5D]"
                                >
                                  {item.quantity}×
                                </span>
                                {item.name}
                              </span>
                              <span
                                style={FONT_MONO}
                                className="shrink-0 text-[12.5px] tabular-nums text-[#D6D1C7]"
                              >
                                {formatSoles(item.lineTotal)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Meta */}
                    <dl className="space-y-2 border-t border-dashed border-[#252529] py-4 text-[12.5px]">
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-[#B9B4AA]">Distrito</dt>
                        <dd className="text-right font-medium text-[#F9F8F5]">
                          {district}
                          {trimmedReference ? ` · ${trimmedReference}` : ''}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-[#B9B4AA]">Franja horaria</dt>
                        <dd
                          style={FONT_MONO}
                          className="text-right text-[11.5px] tabular-nums text-[#F9F8F5]"
                        >
                          {selectedWindow.label} {selectedWindow.hours}
                        </dd>
                      </div>
                    </dl>

                    {/* Subtotal */}
                    <div className="border-t border-[#FFCB5D]/30 pt-4">
                      <div className="flex items-baseline justify-between gap-4">
                        <div>
                          <p className="text-[13px] font-medium text-[#F9F8F5]">
                            Subtotal estimado
                          </p>
                          <p className="text-[11.5px] text-[#B9B4AA]">
                            {totalUnits} {totalUnits === 1 ? 'ítem' : 'ítems'}{' '}
                            seleccionados
                          </p>
                        </div>
                        <p
                          style={FONT_MONO}
                          aria-live="polite"
                          className="text-[1.75rem] font-semibold tabular-nums tracking-[-0.02em] text-[#FFCB5D]"
                        >
                          {formatSoles(subtotal)}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-6 flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#FFCB5D] px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0D] transition-colors hover:bg-[#F5A623]"
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            Orden {orderCode} copiada
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" aria-hidden="true" />
                            Copiar orden {orderCode}
                          </>
                        )}
                      </button>

                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#018885] px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#F9F8F5] transition-colors hover:bg-[#017370]"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        Enviar por WhatsApp · {PHONE_DISPLAY}
                      </a>

                      <a
                        href={mailtoHref}
                        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#252529] bg-[#141418] px-4 py-2.5 text-[12.5px] font-medium text-[#E4DFD5] transition-colors hover:border-[#FFCB5D]/60 hover:text-[#FFCB5D]"
                      >
                        <Mail className="h-4 w-4 text-[#FFCB5D]" aria-hidden="true" />
                        Enviar a {EMAIL}
                      </a>

                      <button
                        type="button"
                        onClick={() => setShowPreview((prev) => !prev)}
                        aria-expanded={showPreview}
                        className="mt-1 py-1.5 text-center text-[12px] font-medium text-[#B9B4AA] underline-offset-4 transition-colors hover:text-[#FFCB5D] hover:underline"
                      >
                        {showPreview
                          ? 'Ocultar vista previa del mensaje'
                          : 'Ver mensaje listo para enviar'}
                      </button>

                      <AnimatePresence>
                        {showPreview && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25, ease: COUTURE_EASE }}
                            className="overflow-hidden"
                          >
                            <pre
                              style={FONT_MONO}
                              className="mt-1 whitespace-pre-wrap break-words border border-[#252529] bg-[#141418] p-3.5 text-[11px] leading-relaxed text-[#D6D1C7]"
                            >
                              {orderSummaryText}
                            </pre>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </section>

          {/* 6. Flagship Boutique Proof & Google 4.5 ★ Reviews (#F9F8F5 pure silk) */}
          <section
            id="nosotros"
            className="border-t border-[#E4DFD5] bg-[#F9F8F5] py-20 text-[#0B0B0D] sm:py-28"
          >
            <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
                <motion.figure
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.6, ease: COUTURE_EASE }}
                  className="min-w-0 lg:col-span-7"
                >
                  <div className="relative border border-[#E4DFD5] bg-[#FFFFFF] p-2.5">
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141418]">
                      <img
                        src="/images/propuestas/real/classic-lavanderia/tienda.webp"
                        alt="Fachada e interior de la boutique Classic Lavandería Premium en Av. Ricardo Tizón y Bueno 580, Jesús María"
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                    <div className="absolute left-5 top-5 flex items-center gap-2 bg-[#0B0B0D]/90 px-3.5 py-2 backdrop-blur-sm">
                      <Star
                        className="h-4 w-4 fill-[#F5A623] text-[#F5A623]"
                        aria-hidden="true"
                      />
                      <span
                        style={FONT_MONO}
                        className="text-[12px] font-semibold tabular-nums text-[#F9F8F5]"
                      >
                        4.5 ★
                      </span>
                      <span
                        style={FONT_MONO}
                        className="text-[10px] uppercase tracking-[0.12em] text-[#D6D1C7]"
                      >
                        Google
                      </span>
                    </div>
                  </div>
                </motion.figure>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.6, delay: 0.08, ease: COUTURE_EASE }}
                  className="min-w-0 lg:col-span-5"
                >
                  <p
                    style={FONT_MONO}
                    className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#018885]"
                  >
                    04 · Boutique insignia
                  </p>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-3 text-[clamp(2.2rem,4vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.015em] text-[#0B0B0D]"
                  >
                    Respaldo real en{' '}
                    <span className="italic text-[#8A5A08]">Jesús María</span>
                  </h2>
                  <p className="mt-4 text-[15px] leading-[1.75] text-[#4A4640]">
                    Classic Lavandería Premium combina la confianza de una
                    boutique física abierta al público con la comodidad de
                    coordinar recojo y entrega a domicilio en San Miguel y más
                    de 10 distritos de Lima.
                  </p>

                  <div className="mt-6 space-y-3 border-y border-[#E4DFD5] py-5 text-[14px] text-[#252529]">
                    <p className="flex items-start gap-3">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5A08]"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold">
                          Av. Ricardo Tizón y Bueno 580
                        </strong>
                        , Jesús María, Lima
                      </span>
                    </p>
                    <p className="flex items-center gap-3">
                      <Phone
                        className="h-4 w-4 shrink-0 text-[#8A5A08]"
                        aria-hidden="true"
                      />
                      <a
                        href={`tel:+${WHATSAPP_NUMBER}`}
                        className="font-medium underline-offset-4 transition-colors hover:text-[#018885] hover:underline"
                      >
                        {PHONE_DISPLAY}
                      </a>
                    </p>
                    <p className="flex items-center gap-3">
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-[#018885]"
                        aria-hidden="true"
                      />
                      <span>
                        4.5 ★ calificación promedio de clientes en Google
                      </span>
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#0B0B0D] px-6 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#FFCB5D] transition-colors hover:bg-[#1E1E24]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Escribir ahora
                    </a>
                    <a
                      href={WEBSITE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] items-center justify-center gap-1.5 border border-[#0B0B0D]/25 px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0D] transition-colors hover:border-[#0B0B0D]"
                    >
                      classicpremium.pe
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </motion.div>
              </div>

              {/* 3 editorial testimonial cards */}
              <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
                {REVIEWS.map((review, idx) => (
                  <motion.blockquote
                    key={review.name}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.08,
                      ease: COUTURE_EASE,
                    }}
                    className="flex flex-col justify-between border border-[#E4DFD5] border-t-2 border-t-[#FFCB5D] bg-[#FFFFFF] p-6 sm:p-7"
                  >
                    <div>
                      <div
                        className="flex items-center gap-1"
                        aria-label={`${review.rating} de 5 estrellas`}
                      >
                        {Array.from({ length: review.rating }).map((_, s) => (
                          <Star
                            key={s}
                            className="h-3.5 w-3.5 fill-[#F5A623] text-[#F5A623]"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <p
                        style={FONT_DISPLAY}
                        className="mt-4 text-[1.28rem] italic leading-[1.45] text-[#0B0B0D]"
                      >
                        “{review.quote}”
                      </p>
                    </div>
                    <footer className="mt-6 border-t border-[#E4DFD5] pt-4">
                      <p className="text-[14px] font-semibold text-[#0B0B0D]">
                        {review.name}
                      </p>
                      <p
                        style={FONT_MONO}
                        className="mt-0.5 text-[10.5px] uppercase tracking-[0.14em] text-[#666057]"
                      >
                        {review.district} · {review.service}
                      </p>
                    </footer>
                  </motion.blockquote>
                ))}
              </div>
            </div>
          </section>

          {/* 7. Concierge FAQ & Noir Gold Footer */}
          <section className="border-t border-[#252529] bg-[#0B0B0D] pt-20 text-[#F9F8F5] sm:pt-24">
            <div className="mx-auto max-w-5xl px-5 sm:px-8 lg:px-10">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, ease: COUTURE_EASE }}
                className="text-center"
              >
                <p
                  style={FONT_MONO}
                  className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFCB5D]"
                >
                  05 · Preguntas frecuentes
                </p>
                <h2
                  style={FONT_DISPLAY}
                  className="mt-3 text-[clamp(2.2rem,4vw,3.3rem)] font-medium leading-[1.06] text-[#F9F8F5]"
                >
                  Concierge y cuidado de prendas
                </h2>
              </motion.div>

              <div className="mt-12 divide-y divide-[#252529] border-y border-[#252529]">
                {FAQ_ITEMS.map((item) => {
                  const isOpen = openFaqId === item.id;
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                        className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[#FFCB5D]"
                      >
                        <span className="text-[15px] font-medium sm:text-[16px]">
                          {item.question}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#FFCB5D] transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.28, ease: COUTURE_EASE }}
                            className="overflow-hidden"
                          >
                            <p className="max-w-3xl pb-6 pr-8 text-[14px] leading-[1.75] text-[#B9B4AA]">
                              {item.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer with pb-28 clearance for floating bar */}
            <footer className="mt-20 border-t border-[#FFCB5D]/25 bg-[#0B0B0D] pb-28 pt-14">
              <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
                <div className="grid grid-cols-1 gap-10 border-b border-[#252529] pb-12 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <p
                      style={FONT_DISPLAY}
                      className="text-[2rem] font-semibold tracking-[0.26em] text-[#FFCB5D]"
                    >
                      CLASSIC
                    </p>
                    <p
                      style={FONT_MONO}
                      className="mt-1 text-[10px] font-medium uppercase tracking-[0.28em] text-[#D6D1C7]"
                    >
                      Lavandería Premium
                    </p>
                    <p className="mt-5 max-w-sm text-[13.5px] leading-relaxed text-[#B9B4AA]">
                      {FLAGSHIP_ADDRESS}. Recojo y entrega a domicilio en San
                      Miguel y más de 10 distritos de Lima.
                    </p>
                  </div>

                  <div className="space-y-2.5 md:col-span-4">
                    <p
                      style={FONT_MONO}
                      className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#FFCB5D]"
                    >
                      Contacto directo
                    </p>
                    <a
                      href={`tel:+${WHATSAPP_NUMBER}`}
                      style={FONT_MONO}
                      className="block text-[14px] text-[#F9F8F5] transition-colors hover:text-[#FFCB5D]"
                    >
                      {PHONE_DISPLAY}
                    </a>
                    <a
                      href={`mailto:${EMAIL}`}
                      className="block break-all text-[14px] text-[#D6D1C7] transition-colors hover:text-[#FFCB5D]"
                    >
                      {EMAIL}
                    </a>
                    <a
                      href={WEBSITE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13px] text-[#018885] transition-colors hover:text-[#FFCB5D]"
                    >
                      classicpremium.pe
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <nav
                    aria-label="Enlaces del pie de página"
                    className="flex flex-col items-start gap-2.5 md:col-span-3 md:items-end"
                  >
                    <p
                      style={FONT_MONO}
                      className="mb-1 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#FFCB5D]"
                    >
                      Secciones
                    </p>
                    {NAV_LINKS.map((link) => (
                      <a
                        key={`footer-${link.href}`}
                        href={link.href}
                        className="text-[13px] text-[#D6D1C7] transition-colors hover:text-[#FFCB5D]"
                      >
                        {link.label}
                      </a>
                    ))}
                  </nav>
                </div>

                <div className="flex flex-col items-start justify-between gap-3 pt-7 text-[12px] text-[#8E8980] sm:flex-row sm:items-center">
                  <p>
                    © {new Date().getFullYear()} Classic Lavandería Premium ·
                    Lima, Perú.
                  </p>
                  <p style={FONT_MONO} className="text-[11px] tracking-[0.06em]">
                    4.5 ★ Google · San Miguel &amp; +10 distritos
                  </p>
                </div>
              </div>
            </footer>
          </section>
        </main>
      </div>
    </MotionConfig>
  );
}
