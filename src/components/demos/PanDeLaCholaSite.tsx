'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Coffee,
  Copy,
  Flame,
  Leaf,
  MapPin,
  Menu,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Wheat,
  X,
} from 'lucide-react';

type FilterCategory = 'Todo' | 'Masa Madre' | 'Bollería' | 'Integral' | 'Vegano';
type BakeSlotTime = '07:00' | '09:30' | '11:30' | '14:00' | '16:30';
type BranchName = 'Miraflores' | 'San Isidro' | 'Surco' | 'La Molina';
type PickupTimeSlot = '07:30' | '10:00' | '12:00' | '14:30' | '17:00';
type AllergenTag = 'Gluten' | 'Lácteos' | 'Huevo' | 'Sésamo' | 'Frutos secos';

interface BakeryItem {
  id: string;
  name: string;
  originNote: string;
  ingredients: string;
  allergens: AllergenTag[];
  categories: Exclude<FilterCategory, 'Todo'>[];
  fermentation: '24h' | '36h' | '48h';
  price: number;
  weightLabel: string;
  bakeSlots: BakeSlotTime[];
}

interface BakeBatch {
  time: BakeSlotTime;
  batchNumber: string;
  label: string;
  shortLabel: string;
  ovenTempC: number;
  fermentationRange: string;
  statusNote: string;
  description: string;
  items: {
    itemId: string;
    ovenTempC: number;
    tastingNote: string;
  }[];
}

interface BranchInfo {
  name: BranchName;
  code: string;
  address: string;
  hours: string;
  feature: string;
}

interface OrderConfirmation {
  code: string;
  branch: BranchInfo;
  pickupTime: PickupTimeSlot;
  customerName: string;
  items: {
    id: string;
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
}

const SERIF_STYLE: React.CSSProperties = {
  fontFamily: 'var(--font-newsreader), Georgia, serif',
};

const SANS_STYLE: React.CSSProperties = {
  fontFamily: 'var(--font-dm-sans), sans-serif',
};

const MONO_STYLE: React.CSSProperties = {
  fontFamily: 'var(--font-mono), monospace',
};

const FILTER_OPTIONS: { value: FilterCategory; label: string }[] = [
  { value: 'Todo', label: 'Todos' },
  { value: 'Masa Madre', label: 'Masa madre' },
  { value: 'Vegano', label: 'Vegano' },
  { value: 'Integral', label: 'Integral' },
  { value: 'Bollería', label: 'Bollería' },
];

const PICKUP_TIME_SLOTS: PickupTimeSlot[] = [
  '07:30',
  '10:00',
  '12:00',
  '14:30',
  '17:00',
];

const BRANCHES: BranchInfo[] = [
  {
    name: 'Miraflores',
    code: 'MIR',
    address: 'Av. Mariscal La Mar 918',
    hours: 'Lun–Dom · 07:00–20:00',
    feature: 'Horno de piso central y barra de filtrados',
  },
  {
    name: 'San Isidro',
    code: 'SIS',
    address: 'Av. Miguel Dasso 113',
    hours: 'Lun–Dom · 07:00–20:00',
    feature: 'Vitrina de fermentación y café de especialidad',
  },
  {
    name: 'Surco',
    code: 'SUR',
    address: 'Av. El Polo 405',
    hours: 'Lun–Dom · 07:30–19:30',
    feature: 'Terraza, tostadero aliado y pan caliente',
  },
  {
    name: 'La Molina',
    code: 'LMO',
    address: 'Av. La Fontana 740',
    hours: 'Lun–Dom · 07:30–19:30',
    feature: 'Recojo rápido de hogazas y bollería diaria',
  },
];

const BAKERY_ITEMS: BakeryItem[] = [
  {
    id: 'pan-campesino',
    name: 'Pan Campesino de la Casa',
    originNote: 'Hogaza insignia · 78% hidratación',
    ingredients:
      'Harina blanca sin blanquear, 20% trigo integral molido en piedra, masa madre de centeno, agua filtrada y sal de Maras.',
    allergens: ['Gluten'],
    categories: ['Masa Madre', 'Integral', 'Vegano'],
    fermentation: '36h',
    price: 18,
    weightLabel: '750 g',
    bakeSlots: ['07:00', '11:30', '16:30'],
  },
  {
    id: 'hogaza-centeno-semillas',
    name: 'Hogaza de Centeno & Semillas',
    originNote: 'Molino de altura · Corteza oscura',
    ingredients:
      'Harina de centeno integral, trigo de la sierra, linaza dorada, girasol, ajonjolí negro tostado, chía y sal de Maras.',
    allergens: ['Gluten', 'Sésamo'],
    categories: ['Masa Madre', 'Integral', 'Vegano'],
    fermentation: '48h',
    price: 22,
    weightLabel: '800 g',
    bakeSlots: ['07:00', '14:00'],
  },
  {
    id: 'baguette-tradicion',
    name: 'Baguette de Tradición',
    originNote: 'Suela de piedra · Miga alveolada',
    ingredients:
      'Harina panadera sin aditivos, masa madre joven, agua de mesa y sal marina fina.',
    allergens: ['Gluten'],
    categories: ['Masa Madre', 'Vegano'],
    fermentation: '24h',
    price: 11,
    weightLabel: '280 g',
    bakeSlots: ['07:00', '11:30', '16:30'],
  },
  {
    id: 'croissant-mantequilla',
    name: 'Croissant de Mantequilla',
    originNote: 'Laminado manual en 3 vueltas',
    ingredients:
      'Harina de fuerza, mantequilla fermentada 82% grasa, masa madre dulce, leche entera, huevo de granja y azúcar rubia.',
    allergens: ['Gluten', 'Lácteos', 'Huevo'],
    categories: ['Bollería'],
    fermentation: '48h',
    price: 12,
    weightLabel: '85 g',
    bakeSlots: ['07:00', '09:30'],
  },
  {
    id: 'pain-au-chocolat',
    name: 'Pain au Chocolat Cacao 70%',
    originNote: 'Cacao amazónico en barra doble',
    ingredients:
      'Masa laminada de fermentación lenta, doble barra de chocolate peruano 70% de Amazonas, mantequilla de pasto y huevo.',
    allergens: ['Gluten', 'Lácteos', 'Huevo'],
    categories: ['Bollería'],
    fermentation: '48h',
    price: 14,
    weightLabel: '95 g',
    bakeSlots: ['09:30', '14:00'],
  },
  {
    id: 'rollo-cardamomo',
    name: 'Rollo de Cardamomo & Naranja',
    originNote: 'Especias molidas en mortero',
    ingredients:
      'Masa brioche de masa madre, mantequilla fermentada, semillas de cardamomo, ralladura de naranja Huando y azúcar de caña.',
    allergens: ['Gluten', 'Lácteos', 'Huevo'],
    categories: ['Bollería'],
    fermentation: '36h',
    price: 13,
    weightLabel: '110 g',
    bakeSlots: ['09:30', '16:30'],
  },
  {
    id: 'focaccia-romero',
    name: 'Focaccia de Romero & Sal de Maras',
    originNote: 'Aceite extra virgen de Tacna',
    ingredients:
      'Harina sin blanquear, aceite de oliva extra virgen prensado en frío, romero fresco, aceituna verde y escamas de sal de Maras.',
    allergens: ['Gluten'],
    categories: ['Masa Madre', 'Vegano'],
    fermentation: '36h',
    price: 19,
    weightLabel: '420 g',
    bakeSlots: ['11:30', '14:00'],
  },
  {
    id: 'pan-quinua-avena',
    name: 'Pan de Quinua Roja & Avena',
    originNote: 'Grano de Puno · Corteza tierna',
    ingredients:
      'Trigo integral molido en piedra, quinua roja cocida al dente, hojuelas de avena orgánica, agua filtrada y sal de Maras.',
    allergens: ['Gluten'],
    categories: ['Masa Madre', 'Integral', 'Vegano'],
    fermentation: '36h',
    price: 21,
    weightLabel: '760 g',
    bakeSlots: ['11:30', '16:30'],
  },
  {
    id: 'hogaza-higos-nueces',
    name: 'Hogaza de Higos & Nueces',
    originNote: 'Edición de tarde · Miga perfumada',
    ingredients:
      'Trigo integral en piedra, masa madre de centeno, higos negros secos hidratados, nueces tostadas y sal marina.',
    allergens: ['Gluten', 'Frutos secos'],
    categories: ['Masa Madre', 'Integral', 'Vegano'],
    fermentation: '48h',
    price: 26,
    weightLabel: '720 g',
    bakeSlots: ['14:00', '16:30'],
  },
  {
    id: 'ciabatta-hidratada',
    name: 'Ciabatta de Alta Hidratación',
    originNote: '82% agua · Ideal para sándwich',
    ingredients:
      'Harina blanca de trigo orgánico, fermento líquido natural, aceite de oliva suave y sal de Maras.',
    allergens: ['Gluten'],
    categories: ['Masa Madre', 'Vegano'],
    fermentation: '24h',
    price: 9,
    weightLabel: '160 g',
    bakeSlots: ['11:30', '14:00'],
  },
  {
    id: 'molde-multigrano',
    name: 'Pan de Molde Multigrano',
    originNote: 'Rebanada firme para tostadas',
    ingredients:
      'Trigo integral en piedra, harina de cebada, ajonjolí blanco, linaza marrón, aceite de oliva extra virgen y sal marina.',
    allergens: ['Gluten', 'Sésamo'],
    categories: ['Integral', 'Vegano'],
    fermentation: '24h',
    price: 20,
    weightLabel: '700 g',
    bakeSlots: ['07:00', '14:00'],
  },
  {
    id: 'kouign-amann',
    name: 'Kouign-Amann Caramelizado',
    originNote: 'Base crujiente de azúcar rubia',
    ingredients:
      'Masa laminada fermentada 48h, mantequilla con sal de Maras en pliegues sucesivos y azúcar rubia orgánica caramelizada en horno.',
    allergens: ['Gluten', 'Lácteos'],
    categories: ['Bollería'],
    fermentation: '48h',
    price: 15,
    weightLabel: '100 g',
    bakeSlots: ['09:30', '16:30'],
  },
  {
    id: 'galleta-avena-pecana',
    name: 'Galleta de Avena, Pecana & Cacao',
    originNote: 'Sin lácteos · Chancaca de caña',
    ingredients:
      'Avena integral, harina de espelta, aceite de oliva, miel de chancaca, pecanas de Ica tostadas y nibs de cacao peruano.',
    allergens: ['Gluten', 'Frutos secos'],
    categories: ['Bollería', 'Integral', 'Vegano'],
    fermentation: '24h',
    price: 10,
    weightLabel: '90 g',
    bakeSlots: ['09:30', '14:00'],
  },
];

const BAKE_SCHEDULE: BakeBatch[] = [
  {
    time: '07:00',
    batchNumber: '01 / 05',
    label: 'Apertura de horno',
    shortLabel: 'Apertura',
    ovenTempC: 245,
    fermentationRange: '24h – 48h',
    statusNote: 'Primera suela del día',
    description:
      'Con el horno de piedra en temperatura alta salen las primeras hogazas de reposo nocturno y la tanda inicial de croissants tibios.',
    items: [
      {
        itemId: 'pan-campesino',
        ovenTempC: 245,
        tastingNote: 'Corteza caramelizada y vapor denso; reposo ideal de 20 minutos antes de rebanar.',
      },
      {
        itemId: 'hogaza-centeno-semillas',
        ovenTempC: 240,
        tastingNote: 'Aroma tostado de ajonjolí y centeno, perfecta para mantequilla y mermeladas.',
      },
      {
        itemId: 'baguette-tradicion',
        ovenTempC: 248,
        tastingNote: 'Punta crujiente y miga abierta recién salida de la pala de madera.',
      },
      {
        itemId: 'croissant-mantequilla',
        ovenTempC: 205,
        tastingNote: 'Primera hornada de laminado en frío para acompañar espresso o flat white.',
      },
    ],
  },
  {
    time: '09:30',
    batchNumber: '02 / 05',
    label: 'Laminados de media mañana',
    shortLabel: 'Bollería',
    ovenTempC: 200,
    fermentationRange: '24h – 48h',
    statusNote: 'Mantequilla tibia en vitrina',
    description:
      'Bajamos la cámara de convección a 200 °C para sellar los pliegues de mantequilla, el cacao amazónico y las masas especiadas.',
    items: [
      {
        itemId: 'croissant-mantequilla',
        ovenTempC: 205,
        tastingNote: 'Capas finas y sonido seco al partir; segunda tanda de la mañana.',
      },
      {
        itemId: 'pain-au-chocolat',
        ovenTempC: 200,
        tastingNote: 'Centro de cacao 70% ligeramente fundido sobre masa dorada.',
      },
      {
        itemId: 'rollo-cardamomo',
        ovenTempC: 195,
        tastingNote: 'Glaseado ligero de naranja Huando y aroma intenso a cardamomo fresco.',
      },
      {
        itemId: 'kouign-amann',
        ovenTempC: 200,
        tastingNote: 'Caramelo crocante de azúcar rubia con un punto salado de Maras.',
      },
    ],
  },
  {
    time: '11:30',
    batchNumber: '03 / 05',
    label: 'Tanda de mediodía',
    shortLabel: 'Almuerzo',
    ovenTempC: 238,
    fermentationRange: '24h – 36h',
    statusNote: 'Ideal para mesa y cocina',
    description:
      'Horneado pensado para el almuerzo: panes de alta hidratación con romero fresco, quinua roja y baguettes para compartir.',
    items: [
      {
        itemId: 'focaccia-romero',
        ovenTempC: 232,
        tastingNote: 'Bordes dorados en aceite de oliva de Tacna con sal en escamas.',
      },
      {
        itemId: 'ciabatta-hidratada',
        ovenTempC: 238,
        tastingNote: 'Miga ligera de grandes alveolos pensada para sándwiches tibios.',
      },
      {
        itemId: 'pan-quinua-avena',
        ovenTempC: 235,
        tastingNote: 'Textura húmeda y cereal suave gracias a la quinua roja cocida.',
      },
      {
        itemId: 'pan-campesino',
        ovenTempC: 245,
        tastingNote: 'Segunda descarga de la hogaza insignia para reponer mostrador.',
      },
    ],
  },
  {
    time: '14:00',
    batchNumber: '04 / 05',
    label: 'Hogazas de sobremesa',
    shortLabel: 'Sobremesa',
    ovenTempC: 235,
    fermentationRange: '24h – 48h',
    statusNote: 'Piezas de larga maduración',
    description:
      'Las masas que descansaron 48 horas en frío entran en la piedra junto al molde multigrano y las galletas de chancaca y pecana.',
    items: [
      {
        itemId: 'hogaza-higos-nueces',
        ovenTempC: 235,
        tastingNote: 'Dulzor contenido de higos negros; ideal con quesos maduros de altura.',
      },
      {
        itemId: 'hogaza-centeno-semillas',
        ovenTempC: 240,
        tastingNote: 'Tanda de tarde para llevar a casa y conservar toda la semana.',
      },
      {
        itemId: 'molde-multigrano',
        ovenTempC: 220,
        tastingNote: 'Corteza delgada y miga equilibrada para los desayunos siguientes.',
      },
      {
        itemId: 'galleta-avena-pecana',
        ovenTempC: 190,
        tastingNote: 'Borde firme y centro suave con pecanas de Ica recién salidas.',
      },
    ],
  },
  {
    time: '16:30',
    batchNumber: '05 / 05',
    label: 'Última palada de la tarde',
    shortLabel: 'Tarde',
    ovenTempC: 242,
    fermentationRange: '24h – 48h',
    statusNote: 'Cierre hasta las 17:00',
    description:
      'La horneada que perfuma la cuadra al atardecer: última oportunidad para asegurar pan campesino, baguette tibia y dulces del cierre.',
    items: [
      {
        itemId: 'pan-campesino',
        ovenTempC: 245,
        tastingNote: 'Última hornada del día; se recomienda reservar con anticipación antes de las 15:30.',
      },
      {
        itemId: 'baguette-tradicion',
        ovenTempC: 248,
        tastingNote: 'Recién salida para la cena o para el café con mantequilla salada.',
      },
      {
        itemId: 'hogaza-higos-nueces',
        ovenTempC: 235,
        tastingNote: 'Edición reducida de 18 piezas por sede.',
      },
      {
        itemId: 'rollo-cardamomo',
        ovenTempC: 195,
        tastingNote: 'Tanda final de bollería tibia para el lonche limeño.',
      },
    ],
  },
];

const CRAFT_PILLARS = [
  {
    number: '01',
    title: 'Molienda en piedra',
    body: 'Trabajamos con trigos orgánicos y centeno de altura molidos a baja temperatura para conservar el germen, el color crema y el aroma del cereal.',
    icon: Wheat,
  },
  {
    number: '02',
    title: 'Fermentación lenta',
    body: 'Cada hogaza descansa entre 24 y 48 horas en cámaras frías con nuestro fermento natural de centeno, logrando corteza profunda y mejor digestibilidad.',
    icon: Clock,
  },
  {
    number: '03',
    title: 'Café de especialidad',
    body: 'En las cuatro sedes servimos espresso, flat white y filtrados V60 de origen peruano pensados para acompañar bollería laminada recién horneada.',
    icon: Coffee,
  },
];

function formatSoles(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

function buildDeterministicPickupCode(
  branchCode: string,
  pickupTime: PickupTimeSlot,
  customerName: string,
  total: number,
  sequence: number
): string {
  const timeDigits = pickupTime.replace(':', '');
  const seedText = `${branchCode}-${timeDigits}-${customerName.trim().toLowerCase()}-${total}-${sequence}`;
  let checksum = 173;
  for (let i = 0; i < seedText.length; i += 1) {
    checksum = (checksum * 31 + seedText.charCodeAt(i)) % 900;
  }
  const suffix = String(checksum + 100).padStart(3, '0');
  return `CH-${branchCode}-${timeDigits}-${suffix}`;
}

export function PanDeLaCholaSite() {
  const [activeSlot, setActiveSlot] = useState<BakeSlotTime>('09:30');
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('Todo');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<BranchName>('Miraflores');
  const [pickupTime, setPickupTime] = useState<PickupTimeSlot>('10:00');
  const [customerName, setCustomerName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [orderCounter, setOrderCounter] = useState(1);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const itemsById = useMemo(() => {
    const map = new Map<string, BakeryItem>();
    for (const item of BAKERY_ITEMS) {
      map.set(item.id, item);
    }
    return map;
  }, []);

  const currentBatch = useMemo(() => {
    return BAKE_SCHEDULE.find((batch) => batch.time === activeSlot) ?? BAKE_SCHEDULE[0];
  }, [activeSlot]);

  const activeSlotIndex = useMemo(() => {
    return Math.max(
      0,
      BAKE_SCHEDULE.findIndex((batch) => batch.time === activeSlot)
    );
  }, [activeSlot]);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'Todo') {
      return BAKERY_ITEMS;
    }
    return BAKERY_ITEMS.filter((item) => item.categories.includes(activeFilter));
  }, [activeFilter]);

  const categoryCounts = useMemo(() => {
    const counts: Record<FilterCategory, number> = {
      Todo: BAKERY_ITEMS.length,
      'Masa Madre': 0,
      Bollería: 0,
      Integral: 0,
      Vegano: 0,
    };
    for (const item of BAKERY_ITEMS) {
      for (const cat of item.categories) {
        counts[cat] += 1;
      }
    }
    return counts;
  }, []);

  const cartEntries = useMemo(() => {
    const list: { item: BakeryItem; quantity: number }[] = [];
    for (const [id, qty] of Object.entries(cart)) {
      if (qty > 0) {
        const item = itemsById.get(id);
        if (item) {
          list.push({ item, quantity: qty });
        }
      }
    }
    return list;
  }, [cart, itemsById]);

  const totalItems = useMemo(() => {
    return cartEntries.reduce((sum, entry) => sum + entry.quantity, 0);
  }, [cartEntries]);

  const totalPrice = useMemo(() => {
    return cartEntries.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
  }, [cartEntries]);

  const selectedBranchInfo = useMemo(() => {
    return BRANCHES.find((b) => b.name === selectedBranch) ?? BRANCHES[0];
  }, [selectedBranch]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isBagOpen && !isMobileMenuOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsBagOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBagOpen, isMobileMenuOpen]);

  const addItem = (id: string) => {
    setConfirmation(null);
    setCopiedCode(false);
    setCart((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) + 1,
    }));
  };

  const decrementItem = (id: string) => {
    setCart((prev) => {
      const current = prev[id] ?? 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return {
        ...prev,
        [id]: current - 1,
      };
    });
  };

  const removeItem = (id: string) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleConfirmOrder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanedName = customerName.trim();
    if (cartEntries.length === 0) {
      setFormError('Agrega al menos un pan o pieza de bollería a tu canasta.');
      return;
    }
    if (cleanedName.length < 2) {
      setFormError('Escribe tu nombre para etiquetar tu bolsa de recojo.');
      return;
    }

    setFormError(null);
    const code = buildDeterministicPickupCode(
      selectedBranchInfo.code,
      pickupTime,
      cleanedName,
      totalPrice,
      orderCounter
    );

    const summaryItems = cartEntries.map((entry) => ({
      id: entry.item.id,
      name: entry.item.name,
      quantity: entry.quantity,
      price: entry.item.price,
    }));

    setConfirmation({
      code,
      branch: selectedBranchInfo,
      pickupTime,
      customerName: cleanedName,
      items: summaryItems,
      total: totalPrice,
    });
    setOrderCounter((prev) => prev + 1);
    setCart({});
    setCopiedCode(false);
  };

  const handleCopyCode = async (code: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(code);
        setCopiedCode(true);
      }
    } catch {
      setCopiedCode(false);
    }
  };

  const jumpToBakeSlot = (slot: BakeSlotTime) => {
    setActiveSlot(slot);
    const target = document.getElementById('horneado');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const chooseBranchAndOpenBag = (branchName: BranchName) => {
    setSelectedBranch(branchName);
    setIsBagOpen(true);
  };

  const closeMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full overflow-x-clip bg-[#1D1511] text-[#FFF9F0]"
        style={SANS_STYLE}
      >
        {/* 1. NAVBAR OVERLAY — TRANSPARENTE / GLASS -> SOLIDO #1D1511 AL HACER SCROLL */}
        <header
          className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
            isScrolled || isMobileMenuOpen
              ? 'border-b border-[#F6D88C]/25 bg-[#1D1511] shadow-[0_12px_36px_rgba(0,0,0,0.34)]'
              : 'border-b border-[#FFF9F0]/15 bg-[#1D1511]/35 backdrop-blur-md'
          }`}
        >
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6 lg:px-10">
            <a
              href="#inicio"
              className="group flex min-w-0 items-center gap-2.5 text-[#FFF9F0]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F6D88C] text-[#1D1511] transition-transform duration-300 group-hover:rotate-12">
                <Wheat className="h-4 w-4" strokeWidth={1.9} />
              </span>
              <span
                className="truncate text-lg italic leading-none tracking-[-0.01em] sm:text-2xl"
                style={SERIF_STYLE}
              >
                El Pan de la Chola
              </span>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-8 md:flex"
            >
              <a
                href="#horneado"
                className="text-xs font-medium uppercase tracking-[0.16em] text-[#FFF9F0]/85 transition-colors hover:text-[#F6D88C]"
                style={MONO_STYLE}
              >
                Horneado
              </a>
              <a
                href="#carta"
                className="text-xs font-medium uppercase tracking-[0.16em] text-[#FFF9F0]/85 transition-colors hover:text-[#F6D88C]"
                style={MONO_STYLE}
              >
                Carta
              </a>
              <a
                href="#sedes"
                className="text-xs font-medium uppercase tracking-[0.16em] text-[#FFF9F0]/85 transition-colors hover:text-[#F6D88C]"
                style={MONO_STYLE}
              >
                Sedes
              </a>
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setIsBagOpen(true)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition-all sm:px-4 sm:py-2.5 sm:text-xs ${
                  totalItems > 0
                    ? 'bg-[#F6D88C] text-[#1D1511] hover:bg-[#FBE5AB]'
                    : 'border border-[#FFF9F0]/35 bg-[#1D1511]/45 text-[#FFF9F0] hover:border-[#F6D88C] hover:text-[#F6D88C]'
                }`}
                aria-label={`Abrir canasta con ${totalItems} ${totalItems === 1 ? 'producto' : 'productos'}`}
                style={MONO_STYLE}
              >
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
                <span className="hidden sm:inline">Canasta</span>
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums ${
                    totalItems > 0
                      ? 'bg-[#8E3B23] text-[#FFF9F0]'
                      : 'bg-[#FFF9F0]/15 text-[#FFF9F0]'
                  }`}
                >
                  {totalItems}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#FFF9F0]/30 bg-[#1D1511]/40 text-[#FFF9F0] transition-colors hover:border-[#F6D88C] hover:text-[#F6D88C] md:hidden"
                aria-expanded={isMobileMenuOpen}
                aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              >
                {isMobileMenuOpen ? (
                  <X className="h-4 w-4" strokeWidth={1.85} />
                ) : (
                  <Menu className="h-4 w-4" strokeWidth={1.85} />
                )}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="overflow-hidden border-t border-[#F6D88C]/20 bg-[#1D1511] md:hidden"
              >
                <nav
                  aria-label="Navegación móvil"
                  className="mx-auto flex max-w-7xl flex-col px-4 py-4"
                >
                  <a
                    href="#horneado"
                    onClick={closeMenu}
                    className="flex items-center justify-between border-b border-[#FFF9F0]/12 py-3.5 text-[#FFF9F0] transition-colors hover:text-[#F6D88C]"
                  >
                    <span className="text-2xl italic" style={SERIF_STYLE}>
                      Horneado del día
                    </span>
                    <span
                      className="text-[11px] uppercase tracking-[0.16em] text-[#F6D88C]"
                      style={MONO_STYLE}
                    >
                      01
                    </span>
                  </a>
                  <a
                    href="#carta"
                    onClick={closeMenu}
                    className="flex items-center justify-between border-b border-[#FFF9F0]/12 py-3.5 text-[#FFF9F0] transition-colors hover:text-[#F6D88C]"
                  >
                    <span className="text-2xl italic" style={SERIF_STYLE}>
                      Carta y bollería
                    </span>
                    <span
                      className="text-[11px] uppercase tracking-[0.16em] text-[#F6D88C]"
                      style={MONO_STYLE}
                    >
                      02
                    </span>
                  </a>
                  <a
                    href="#sedes"
                    onClick={closeMenu}
                    className="flex items-center justify-between py-3.5 text-[#FFF9F0] transition-colors hover:text-[#F6D88C]"
                  >
                    <span className="text-2xl italic" style={SERIF_STYLE}>
                      Cuatro sedes en Lima
                    </span>
                    <span
                      className="text-[11px] uppercase tracking-[0.16em] text-[#F6D88C]"
                      style={MONO_STYLE}
                    >
                      03
                    </span>
                  </a>

                  <div className="mt-3 rounded-xl border border-[#F6D88C]/25 bg-[#2A1D16] px-4 py-3">
                    <p
                      className="text-[10px] uppercase tracking-[0.18em] text-[#F6D88C]"
                      style={MONO_STYLE}
                    >
                      Horno continuo · 4 sedes
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#FFF9F0]/75">
                      Miraflores · San Isidro · Surco · La Molina. Tandas frescas de 07:00 a 17:00.
                    </p>
                  </div>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* 2. HERO POSTER FULL-BLEED 92VH */}
          <section
            id="inicio"
            className="relative flex min-h-[92svh] w-full flex-col justify-end overflow-hidden bg-[#1D1511]"
          >
            {/* Fotografía full-bleed con zoom suave de entrada */}
            <motion.img
              src="/images/projects/el-pan-de-la-chola.webp"
              alt="Hogaza de masa madre y croissants laminados recién salidos del horno sobre mesa de piedra en El Pan de la Chola"
              initial={{ scale: 1.07 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover object-[50%_58%]"
            />

            {/* Viñeta editorial caramelo-espresso + calidez terracota */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(29,21,17,0.72) 0%, rgba(29,21,17,0.18) 36%, rgba(44,19,12,0.46) 66%, rgba(29,21,17,0.94) 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(96deg, rgba(29,21,17,0.82) 0%, rgba(142,59,35,0.28) 46%, rgba(29,21,17,0.14) 100%)',
              }}
            />

            {/* Contenido del póster */}
            <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-4 pt-28 pb-6 sm:px-6 sm:pt-32 sm:pb-8 lg:px-10 lg:pb-10">
              <div className="max-w-5xl">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.1 }}
                  className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#F6D88C] px-3.5 py-1.5 text-[#1D1511] shadow-[0_8px_24px_rgba(29,21,17,0.32)]"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#8E3B23] motion-safe:animate-pulse" />
                  <span
                    className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] sm:text-[11px]"
                    style={MONO_STYLE}
                  >
                    Horno activo · Masa madre 48 h
                  </span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.72, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-5 font-normal leading-[0.93] tracking-[-0.03em] text-[#FFF9F0] drop-shadow-[0_4px_24px_rgba(29,21,17,0.45)]"
                  style={{
                    ...SERIF_STYLE,
                    fontSize: 'clamp(3rem, 8vw, 6.8rem)',
                  }}
                >
                  Harina, agua, sal{' '}
                  <span className="italic text-[#F6D88C]">y tiempo.</span>
                </motion.h1>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.3 }}
                  className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
                >
                  <p className="max-w-xl text-sm leading-relaxed text-[#FFF9F0]/90 sm:text-base lg:text-[17px]">
                    Obrador artesanal de Lima con harinas orgánicas molidas en
                    piedra, sal de Maras y fermentación natural en frío. Bollería
                    laminada a mano y café peruano en cuatro barrios.
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="#horneado"
                      className="inline-flex items-center gap-2 rounded-full bg-[#8E3B23] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFF9F0] transition-colors hover:bg-[#A6482B]"
                      style={MONO_STYLE}
                    >
                      <Flame className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
                      Ver tandas de hoy
                    </a>
                    <a
                      href="#carta"
                      className="inline-flex items-center gap-2 rounded-full border border-[#FFF9F0]/45 bg-[#1D1511]/45 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFF9F0] backdrop-blur-sm transition-colors hover:border-[#F6D88C] hover:text-[#F6D88C]"
                      style={MONO_STYLE}
                    >
                      Explorar carta
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
                    </a>
                  </div>
                </motion.div>
              </div>

              {/* Dock flotante inferior dentro del póster */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.42 }}
                className="mt-8 w-full overflow-hidden rounded-2xl border border-[#F6D88C]/35 bg-[#1D1511]/88 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.42)] lg:mt-10"
              >
                <div className="flex flex-col divide-y divide-[#FFF9F0]/12 sm:flex-row sm:items-center sm:justify-between sm:divide-x sm:divide-y-0">
                  <div className="grid flex-1 grid-cols-2 divide-x divide-[#FFF9F0]/12 sm:flex sm:items-center">
                    <a
                      href="#sedes"
                      className="flex min-w-0 items-center gap-2.5 px-4 py-3.5 transition-colors hover:bg-[#FFF9F0]/6 sm:px-5 sm:py-4"
                    >
                      <MapPin
                        className="h-4 w-4 shrink-0 text-[#F6D88C]"
                        strokeWidth={1.8}
                      />
                      <span
                        className="truncate text-[11px] uppercase tracking-[0.13em] text-[#FFF9F0] sm:text-xs"
                        style={MONO_STYLE}
                      >
                        4 sedes
                      </span>
                    </a>
                    <a
                      href="#horneado"
                      className="flex min-w-0 items-center gap-2.5 px-4 py-3.5 transition-colors hover:bg-[#FFF9F0]/6 sm:px-5 sm:py-4"
                    >
                      <Clock
                        className="h-4 w-4 shrink-0 text-[#F6D88C]"
                        strokeWidth={1.8}
                      />
                      <span
                        className="truncate text-[11px] uppercase tracking-[0.13em] tabular-nums text-[#FFF9F0] sm:text-xs"
                        style={MONO_STYLE}
                      >
                        Tandas 07:00–17:00
                      </span>
                    </a>
                    <div className="hidden items-center gap-2.5 px-5 py-4 lg:flex">
                      <Sparkles
                        className="h-4 w-4 shrink-0 text-[#F6D88C]"
                        strokeWidth={1.8}
                      />
                      <span
                        className="text-xs uppercase tracking-[0.13em] text-[#FFF9F0]/80"
                        style={MONO_STYLE}
                      >
                        Sin mejorantes · Sal de Maras
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsBagOpen(true)}
                    className="flex w-full shrink-0 cursor-pointer items-center justify-between gap-4 bg-[#F6D88C] px-5 py-3.5 text-[#1D1511] transition-colors hover:bg-[#FBE5AB] sm:w-auto sm:justify-center sm:py-4"
                  >
                    <span
                      className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] sm:text-xs"
                      style={MONO_STYLE}
                    >
                      <ShoppingBag className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                      {totalItems > 0
                        ? `Ir a canasta (${totalItems})`
                        : 'Ir a canasta'}
                    </span>
                    <span
                      className="text-xs font-bold tabular-nums"
                      style={MONO_STYLE}
                    >
                      {totalItems > 0 ? formatSoles(totalPrice) : '→'}
                    </span>
                  </button>
                </div>
              </motion.div>
            </div>
          </section>

          {/* 3. #horneado — BANDA COMPLETA MANTEQUILLA #F6D88C */}
          <section
            id="horneado"
            className="scroll-mt-16 w-full bg-[#F6D88C] py-16 text-[#1D1511] sm:py-24"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
              {/* Encabezado editorial */}
              <div className="flex flex-col justify-between gap-6 border-b-2 border-[#1D1511] pb-8 lg:flex-row lg:items-end">
                <div className="min-w-0">
                  <p
                    className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8E3B23]"
                    style={MONO_STYLE}
                  >
                    <Flame className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                    01 · Cronograma del horno de piso
                  </p>
                  <h2
                    className="mt-3 text-4xl italic leading-[0.98] tracking-[-0.025em] text-[#1D1511] sm:text-6xl lg:text-[4.25rem]"
                    style={SERIF_STYLE}
                  >
                    Horneado del día
                  </h2>
                </div>
                <div className="max-w-md space-y-2">
                  <p className="text-sm leading-relaxed text-[#1D1511]/85 sm:text-[15px]">
                    Selecciona una hora entre las 07:00 y las 17:00 para ver qué
                    piezas salen tibias de piedra, su temperatura y sus horas de
                    reposo en frío.
                  </p>
                  <p
                    className="text-[11px] font-semibold uppercase tracking-[0.15em] tabular-nums text-[#8E3B23]"
                    style={MONO_STYLE}
                  >
                    5 tandas diarias · Cierre de mostrador 17:00
                  </p>
                </div>
              </div>

              {/* Línea de tiempo interactiva 07:00 -> 17:00 */}
              <div className="mt-10">
                <div className="mb-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1D1511]/70">
                  <span style={MONO_STYLE}>Apertura 07:00</span>
                  <span className="tabular-nums" style={MONO_STYLE}>
                    Tanda activa: {currentBatch.time}
                  </span>
                  <span style={MONO_STYLE}>Cierre 17:00</span>
                </div>

                {/* Pista visual de progreso del horno */}
                <div className="relative mb-5 h-2 w-full overflow-hidden rounded-full bg-[#1D1511]/15">
                  <motion.div
                    className="h-full rounded-full bg-[#8E3B23]"
                    initial={false}
                    animate={{
                      width: `${((activeSlotIndex + 1) / BAKE_SCHEDULE.length) * 100}%`,
                    }}
                    transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  />
                </div>

                {/* Botones de franjas horarias */}
                <div
                  role="tablist"
                  aria-label="Franjas horarias de horneado"
                  className="grid grid-cols-5 gap-1.5 sm:gap-3"
                >
                  {BAKE_SCHEDULE.map((batch) => {
                    const isActive = batch.time === activeSlot;
                    return (
                      <button
                        key={batch.time}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveSlot(batch.time)}
                        className={`relative min-w-0 cursor-pointer overflow-hidden rounded-xl border-2 px-1 py-3 text-left transition-colors sm:px-4 sm:py-4 ${
                          isActive
                            ? 'border-[#1D1511] text-[#F6D88C]'
                            : 'border-[#1D1511]/25 bg-[#FFF9F0]/55 text-[#1D1511] hover:border-[#8E3B23] hover:bg-[#FFF9F0]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="activeBakeSlot"
                            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                            className="absolute inset-0 bg-[#1D1511]"
                          />
                        )}
                        <div className="relative z-10 flex flex-col">
                          <span
                            className="text-center text-[11px] font-bold tabular-nums sm:text-left sm:text-lg"
                            style={MONO_STYLE}
                          >
                            {batch.time}
                          </span>
                          <span
                            className={`mt-1 hidden truncate text-[10px] font-semibold uppercase tracking-[0.14em] sm:block ${
                              isActive ? 'text-[#F6D88C]/85' : 'text-[#8E3B23]'
                            }`}
                            style={MONO_STYLE}
                          >
                            {batch.shortLabel}
                          </span>
                          <span
                            className={`mt-1 hidden text-xs italic lg:block ${
                              isActive ? 'text-[#FFF9F0]/85' : 'text-[#1D1511]/70'
                            }`}
                            style={SERIF_STYLE}
                          >
                            {batch.ovenTempC} °C · {batch.items.length} piezas
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tarjeta contraste de la tanda seleccionada */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentBatch.time}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                  className="mt-6 grid grid-cols-1 overflow-hidden rounded-2xl border-2 border-[#1D1511] shadow-[0_18px_40px_rgba(29,21,17,0.16)] lg:grid-cols-12"
                >
                  {/* Panel izquierdo oscuro #1D1511 */}
                  <div className="flex flex-col justify-between bg-[#1D1511] p-6 text-[#FFF9F0] sm:p-8 lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="rounded-full bg-[#8E3B23] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFF9F0]"
                          style={MONO_STYLE}
                        >
                          Tanda {currentBatch.batchNumber}
                        </span>
                        <span
                          className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-[#F6D88C]"
                          style={MONO_STYLE}
                        >
                          <Flame className="h-3.5 w-3.5" strokeWidth={2} />
                          {currentBatch.ovenTempC} °C
                        </span>
                      </div>

                      <p
                        className="mt-6 text-6xl font-bold leading-none tracking-[-0.03em] tabular-nums text-[#F6D88C] sm:text-7xl"
                        style={MONO_STYLE}
                      >
                        {currentBatch.time}
                      </p>
                      <h3
                        className="mt-3 text-3xl italic leading-tight text-[#FFF9F0] sm:text-4xl"
                        style={SERIF_STYLE}
                      >
                        {currentBatch.label}
                      </h3>
                      <p className="mt-4 text-sm leading-relaxed text-[#FFF9F0]/80 sm:text-[15px]">
                        {currentBatch.description}
                      </p>
                    </div>

                    <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#FFF9F0]/15 pt-5">
                      <div>
                        <p
                          className="text-[10px] uppercase tracking-[0.16em] text-[#F6D88C]/80"
                          style={MONO_STYLE}
                        >
                          Fermentación
                        </p>
                        <p
                          className="mt-1 text-base font-semibold tabular-nums text-[#FFF9F0]"
                          style={MONO_STYLE}
                        >
                          {currentBatch.fermentationRange}
                        </p>
                      </div>
                      <div>
                        <p
                          className="text-[10px] uppercase tracking-[0.16em] text-[#F6D88C]/80"
                          style={MONO_STYLE}
                        >
                          Punto de vitrina
                        </p>
                        <p
                          className="mt-1 text-sm italic text-[#FFF9F0]"
                          style={SERIF_STYLE}
                        >
                          {currentBatch.statusNote}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Panel derecho crema cálida de alto contraste #FFF9F0 */}
                  <ul className="divide-y divide-[#1D1511]/12 bg-[#FFF9F0] text-[#1D1511] lg:col-span-7">
                    {currentBatch.items.map((slotEntry) => {
                      const item = itemsById.get(slotEntry.itemId);
                      if (!item) {
                        return null;
                      }
                      const qty = cart[item.id] ?? 0;

                      return (
                        <li
                          key={`${currentBatch.time}-${item.id}`}
                          className="flex flex-col gap-3 p-5 transition-colors hover:bg-[#F6D88C]/20 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-6"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                              <h4
                                className="text-xl leading-snug text-[#1D1511] sm:text-2xl"
                                style={SERIF_STYLE}
                              >
                                {item.name}
                              </h4>
                              <span
                                className="text-[11px] font-medium tabular-nums text-[#1D1511]/55"
                                style={MONO_STYLE}
                              >
                                {item.weightLabel}
                              </span>
                            </div>
                            <p className="mt-1 text-sm leading-relaxed text-[#1D1511]/75">
                              {slotEntry.tastingNote}
                            </p>
                            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                              <span
                                className="rounded-full bg-[#8E3B23]/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8E3B23]"
                                style={MONO_STYLE}
                              >
                                {item.fermentation} ferm.
                              </span>
                              <span
                                className="rounded-full border border-[#1D1511]/20 px-2.5 py-0.5 text-[10px] font-medium tabular-nums text-[#1D1511]/80"
                                style={MONO_STYLE}
                              >
                                {slotEntry.ovenTempC} °C
                              </span>
                              {item.categories.includes('Vegano') && (
                                <span
                                  className="inline-flex items-center gap-1 rounded-full bg-[#1D1511] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#F6D88C]"
                                  style={MONO_STYLE}
                                >
                                  <Leaf className="h-2.5 w-2.5" strokeWidth={2} />
                                  Vegano
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#1D1511]/10 pt-3 sm:flex-col sm:items-end sm:gap-2 sm:border-t-0 sm:pt-0">
                            <span
                              className="text-base font-bold tabular-nums text-[#1D1511]"
                              style={MONO_STYLE}
                            >
                              {formatSoles(item.price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => addItem(item.id)}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] transition-colors ${
                                qty > 0
                                  ? 'bg-[#8E3B23] text-[#FFF9F0] hover:bg-[#6F2B18]'
                                  : 'bg-[#1D1511] text-[#F6D88C] hover:bg-[#8E3B23] hover:text-[#FFF9F0]'
                              }`}
                              style={MONO_STYLE}
                            >
                              <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                              <span>{qty > 0 ? `Añadir (${qty})` : 'Añadir'}</span>
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              </AnimatePresence>

              {/* Pilares del oficio */}
              <div
                id="oficio"
                className="mt-14 scroll-mt-24 grid grid-cols-1 gap-6 border-t-2 border-[#1D1511] pt-10 md:grid-cols-3 md:gap-8"
              >
                {CRAFT_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.number}
                      className="flex flex-col border-b border-[#1D1511]/20 pb-6 md:border-b-0 md:pb-0"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1D1511] text-[#F6D88C]"
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.85} />
                        </span>
                        <span
                          className="text-xs font-bold tracking-[0.16em] text-[#8E3B23]"
                          style={MONO_STYLE}
                        >
                          {pillar.number}
                        </span>
                      </div>
                      <h3
                        className="mt-4 text-2xl italic text-[#1D1511]"
                        style={SERIF_STYLE}
                      >
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#1D1511]/82">
                        {pillar.body}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4. #carta — SECCIÓN DE CONTRASTE TERRACOTA #8E3B23 & CARBÓN #1D1511 */}
          <section
            id="carta"
            className="scroll-mt-16 w-full bg-[#8E3B23] py-16 text-[#FFF9F0] sm:py-24"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
              {/* Encabezado */}
              <div className="flex flex-col justify-between gap-6 border-b border-[#F6D88C]/35 pb-8 lg:flex-row lg:items-end">
                <div className="min-w-0">
                  <p
                    className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F6D88C]"
                    style={MONO_STYLE}
                  >
                    02 · Carta del obrador
                  </p>
                  <h2
                    className="mt-3 text-4xl italic leading-[0.98] tracking-[-0.025em] text-[#FFF9F0] sm:text-6xl lg:text-[4.25rem]"
                    style={SERIF_STYLE}
                  >
                    Panes y bollería
                  </h2>
                </div>
                <div className="flex flex-col items-start gap-2 lg:items-end">
                  <p
                    className="rounded-full bg-[#1D1511] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] tabular-nums text-[#F6D88C]"
                    style={MONO_STYLE}
                  >
                    Mostrando {filteredItems.length} de {BAKERY_ITEMS.length} piezas
                  </p>
                  <p className="max-w-sm text-sm text-[#FFF9F0]/85 lg:text-right">
                    Filtra por masa o dieta, consulta alérgenos y pulsa cualquier
                    hora para ubicarla en el horno.
                  </p>
                </div>
              </div>

              {/* Filtros interactivos */}
              <div
                role="tablist"
                aria-label="Filtrar carta de panadería"
                className="mt-8 flex flex-wrap items-center gap-2.5"
              >
                {FILTER_OPTIONS.map((filter) => {
                  const isSelected = activeFilter === filter.value;
                  return (
                    <button
                      key={filter.value}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveFilter(filter.value)}
                      className={`relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'border-[#F6D88C] text-[#1D1511]'
                          : 'border-[#FFF9F0]/35 bg-[#1D1511]/25 text-[#FFF9F0] hover:border-[#F6D88C] hover:text-[#F6D88C]'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="activeMenuFilter"
                          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                          className="absolute inset-0 bg-[#F6D88C]"
                        />
                      )}
                      <span className="relative z-10">{filter.label}</span>
                      <span
                        className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                          isSelected
                            ? 'bg-[#8E3B23] text-[#FFF9F0]'
                            : 'bg-[#FFF9F0]/15 text-[#FFF9F0]/90'
                        }`}
                        style={MONO_STYLE}
                      >
                        {categoryCounts[filter.value]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Contenedor de contraste #1D1511 para las piezas filtrables */}
              <div className="mt-8 rounded-2xl border border-[#F6D88C]/25 bg-[#1D1511] p-4 shadow-[0_24px_60px_rgba(29,21,17,0.38)] sm:p-6 lg:p-8">
                <motion.ul
                  layout
                  className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5"
                >
                  <AnimatePresence mode="popLayout">
                    {filteredItems.map((item) => {
                      const qty = cart[item.id] ?? 0;
                      const isVegan = item.categories.includes('Vegano');
                      const isIntegral = item.categories.includes('Integral');
                      const isPastry = item.categories.includes('Bollería');

                      return (
                        <motion.li
                          key={item.id}
                          layout
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.97 }}
                          transition={{ duration: 0.2 }}
                          className={`flex flex-col justify-between rounded-xl border p-5 transition-colors sm:p-6 ${
                            qty > 0
                              ? 'border-[#F6D88C] bg-[#2B1F19]'
                              : 'border-[#FFF9F0]/14 bg-[#251A15] hover:border-[#F6D88C]/50'
                          }`}
                        >
                          <div>
                            {/* Título, peso y precio */}
                            <div className="flex items-start justify-between gap-4">
                              <div className="min-w-0">
                                <h3
                                  className="text-2xl leading-tight text-[#FFF9F0]"
                                  style={SERIF_STYLE}
                                >
                                  {item.name}
                                </h3>
                                <p
                                  className="mt-1 text-xs italic text-[#F6D88C]"
                                  style={SERIF_STYLE}
                                >
                                  {item.originNote} · {item.weightLabel}
                                </p>
                              </div>
                              <span
                                className="shrink-0 text-lg font-bold tabular-nums text-[#F6D88C]"
                                style={MONO_STYLE}
                              >
                                {formatSoles(item.price)}
                              </span>
                            </div>

                            {/* Ingredientes */}
                            <p className="mt-3 text-sm leading-relaxed text-[#FFF9F0]/75">
                              {item.ingredients}
                            </p>

                            {/* Badges de dieta / fermentación */}
                            <div className="mt-4 flex flex-wrap items-center gap-1.5">
                              <span
                                className="rounded-full bg-[#8E3B23] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#FFF9F0]"
                                style={MONO_STYLE}
                              >
                                {item.fermentation} ferm.
                              </span>
                              {isVegan && (
                                <span
                                  className="inline-flex items-center gap-1 rounded-full bg-[#F6D88C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#1D1511]"
                                  style={MONO_STYLE}
                                >
                                  <Leaf className="h-2.5 w-2.5" strokeWidth={2.2} />
                                  Vegano
                                </span>
                              )}
                              {isIntegral && (
                                <span
                                  className="rounded-full border border-[#F6D88C]/40 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F6D88C]"
                                  style={MONO_STYLE}
                                >
                                  Integral
                                </span>
                              )}
                              {!isVegan && isPastry && (
                                <span
                                  className="rounded-full border border-[#FFF9F0]/25 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FFF9F0]/80"
                                  style={MONO_STYLE}
                                >
                                  Laminado
                                </span>
                              )}
                              {item.allergens.map((allergen) => (
                                <span
                                  key={`${item.id}-${allergen}`}
                                  className="rounded-full bg-[#FFF9F0]/8 px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[#FFF9F0]/60"
                                  style={MONO_STYLE}
                                >
                                  {allergen}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Pie de tarjeta: horarios + botón + / stepper */}
                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#FFF9F0]/12 pt-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className="text-[10px] uppercase tracking-[0.12em] text-[#FFF9F0]/50"
                                style={MONO_STYLE}
                              >
                                Sale:
                              </span>
                              {item.bakeSlots.map((slot) => (
                                <button
                                  key={`${item.id}-${slot}`}
                                  type="button"
                                  onClick={() => jumpToBakeSlot(slot)}
                                  className="cursor-pointer rounded-md border border-[#F6D88C]/25 bg-[#1D1511] px-2 py-0.5 text-[10px] font-medium tabular-nums text-[#F6D88C] transition-colors hover:border-[#F6D88C] hover:bg-[#F6D88C] hover:text-[#1D1511]"
                                  style={MONO_STYLE}
                                  title={`Ver tanda de las ${slot}`}
                                >
                                  {slot}
                                </button>
                              ))}
                            </div>

                            {qty === 0 ? (
                              <button
                                type="button"
                                onClick={() => addItem(item.id)}
                                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#F6D88C] px-4 text-[11px] font-bold uppercase tracking-[0.1em] text-[#1D1511] transition-colors hover:bg-[#FBE5AB]"
                                style={MONO_STYLE}
                                aria-label={`Agregar ${item.name} a la canasta`}
                              >
                                <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                                <span>Agregar</span>
                              </button>
                            ) : (
                              <div className="inline-flex items-center overflow-hidden rounded-full border border-[#F6D88C] bg-[#1D1511]">
                                <button
                                  type="button"
                                  onClick={() => decrementItem(item.id)}
                                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-[#F6D88C] transition-colors hover:bg-[#8E3B23] hover:text-[#FFF9F0]"
                                  aria-label={`Quitar una unidad de ${item.name}`}
                                >
                                  <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                                </button>
                                <span
                                  className="min-w-8 px-1 text-center text-xs font-bold tabular-nums text-[#FFF9F0]"
                                  style={MONO_STYLE}
                                >
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => addItem(item.id)}
                                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center bg-[#F6D88C] text-[#1D1511] transition-colors hover:bg-[#FBE5AB]"
                                  aria-label={`Añadir otra unidad de ${item.name}`}
                                >
                                  <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
                                </button>
                              </div>
                            )}
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </motion.ul>
              </div>

              <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#FFF9F0]/85 sm:flex-row sm:items-center">
                <p className="italic" style={SERIF_STYLE}>
                  Todos los panes pueden pedirse enteros o rebanados en mostrador
                  una vez enfriados.
                </p>
                <span className="tabular-nums" style={MONO_STYLE}>
                  Precios en Soles (PEN) · Incluye IGV
                </span>
              </div>
            </div>
          </section>
        </main>

        {/* Acceso rápido flotante a la canasta (elevado en móvil para no cruzar ShowcaseFloatingBar) */}
        <AnimatePresence>
          {totalItems > 0 && !isBagOpen && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className="fixed right-4 bottom-[4.35rem] z-30 sm:right-6 sm:bottom-6"
            >
              <button
                type="button"
                onClick={() => setIsBagOpen(true)}
                className="flex cursor-pointer items-center gap-3 rounded-full border-2 border-[#1D1511] bg-[#F6D88C] px-4 py-3 text-[#1D1511] shadow-[0_14px_34px_rgba(0,0,0,0.38)] transition-colors hover:bg-[#FBE5AB]"
              >
                <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span
                  className="text-[11px] font-bold uppercase tracking-[0.12em] tabular-nums"
                  style={MONO_STYLE}
                >
                  {totalItems} · {formatSoles(totalPrice)}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 5. CANASTA DESLIZABLE (PRE-PEDIDO, SEDE, HORARIO Y TICKET) */}
        <AnimatePresence>
          {isBagOpen && (
            <div
              className="fixed inset-0 z-50 flex justify-end"
              role="dialog"
              aria-modal="true"
              aria-label="Canasta de pre-pedido para recojo en tienda"
            >
              <motion.button
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setIsBagOpen(false)}
                className="absolute inset-0 cursor-pointer bg-[#1D1511]/65 backdrop-blur-[2px]"
                aria-label="Cerrar canasta"
              />

              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 34 }}
                className="relative z-10 flex h-full w-full max-w-md flex-col border-l-2 border-[#F6D88C]/40 bg-[#FFF9F0] text-[#1D1511] shadow-2xl"
              >
                {/* Header del drawer en carbón #1D1511 */}
                <div className="flex items-center justify-between bg-[#1D1511] px-5 py-4 text-[#FFF9F0] sm:px-6 sm:py-5">
                  <div>
                    <p
                      className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F6D88C]"
                      style={MONO_STYLE}
                    >
                      Pre-pedido de mostrador
                    </p>
                    <h2
                      className="mt-0.5 text-2xl italic text-[#FFF9F0]"
                      style={SERIF_STYLE}
                    >
                      Tu canasta ({totalItems})
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsBagOpen(false)}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#FFF9F0]/25 text-[#FFF9F0] transition-colors hover:border-[#F6D88C] hover:text-[#F6D88C]"
                    aria-label="Cerrar panel de canasta"
                  >
                    <X className="h-4 w-4" strokeWidth={1.85} />
                  </button>
                </div>

                {/* Cuerpo */}
                <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                  {confirmation ? (
                    <div className="overflow-hidden rounded-2xl border-2 border-[#1D1511] bg-[#FFF9F0] shadow-[0_12px_28px_rgba(29,21,17,0.14)]">
                      {/* Cabecera del ticket */}
                      <div className="bg-[#F6D88C] px-5 py-5 text-[#1D1511]">
                        <div className="flex items-center gap-2 text-[#8E3B23]">
                          <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                          <span
                            className="text-[10px] font-bold uppercase tracking-[0.18em]"
                            style={MONO_STYLE}
                          >
                            Ticket de recojo confirmado
                          </span>
                        </div>
                        <h3
                          className="mt-2 text-2xl italic leading-tight text-[#1D1511]"
                          style={SERIF_STYLE}
                        >
                          Nos vemos en {confirmation.branch.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#1D1511]/80">
                          Presenta este código en caja a nombre de{' '}
                          <span className="font-semibold text-[#1D1511]">
                            {confirmation.customerName}
                          </span>
                          . Guardamos tu bolsa 30 minutos desde tu hora elegida.
                        </p>
                      </div>

                      {/* Línea punteada de ticket */}
                      <div className="border-t-2 border-dashed border-[#1D1511]/30 bg-[#1D1511] px-5 py-4 text-[#FFF9F0]">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p
                              className="text-[10px] uppercase tracking-[0.16em] text-[#F6D88C]/80"
                              style={MONO_STYLE}
                            >
                              Código de recojo
                            </p>
                            <p
                              className="mt-0.5 truncate text-xl font-bold tracking-[0.06em] tabular-nums text-[#F6D88C]"
                              style={MONO_STYLE}
                            >
                              {confirmation.code}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(confirmation.code)}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#F6D88C] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#1D1511] transition-colors hover:bg-[#FBE5AB]"
                            style={MONO_STYLE}
                          >
                            {copiedCode ? (
                              <>
                                <Check className="h-3 w-3" strokeWidth={2.5} />
                                Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" strokeWidth={2} />
                                Copiar
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="px-5 py-5">
                        <dl className="space-y-2 text-xs">
                          <div className="flex justify-between gap-3">
                            <dt className="text-[#1D1511]/60">Sede</dt>
                            <dd className="text-right font-semibold text-[#1D1511]">
                              {confirmation.branch.name} — {confirmation.branch.address}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-3">
                            <dt className="text-[#1D1511]/60">Horario</dt>
                            <dd
                              className="font-bold tabular-nums text-[#8E3B23]"
                              style={MONO_STYLE}
                            >
                              {confirmation.pickupTime}
                            </dd>
                          </div>
                        </dl>

                        <ul className="mt-4 divide-y divide-[#1D1511]/12 border-t border-b border-dashed border-[#1D1511]/25 py-1">
                          {confirmation.items.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-center justify-between gap-3 py-2 text-sm"
                            >
                              <span className="min-w-0 truncate text-[#1D1511]">
                                {item.quantity} × {item.name}
                              </span>
                              <span
                                className="shrink-0 font-medium tabular-nums text-[#1D1511]/85"
                                style={MONO_STYLE}
                              >
                                {formatSoles(item.price * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-3 flex items-center justify-between text-sm font-bold text-[#1D1511]">
                          <span>Total a pagar en tienda</span>
                          <span className="tabular-nums text-[#8E3B23]" style={MONO_STYLE}>
                            {formatSoles(confirmation.total)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setConfirmation(null);
                            setCustomerName('');
                            setIsBagOpen(false);
                          }}
                          className="mt-5 w-full cursor-pointer rounded-full bg-[#1D1511] py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#F6D88C] transition-colors hover:bg-[#8E3B23] hover:text-[#FFF9F0]"
                          style={MONO_STYLE}
                        >
                          Seguir explorando
                        </button>
                      </div>
                    </div>
                  ) : cartEntries.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-[#1D1511]/20 bg-[#F6D88C]/25 px-5 py-12 text-center">
                      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#8E3B23] text-[#FFF9F0]">
                        <ShoppingBag className="h-5 w-5" strokeWidth={1.85} />
                      </span>
                      <p
                        className="mt-4 text-2xl italic text-[#1D1511]"
                        style={SERIF_STYLE}
                      >
                        Tu canasta aún está vacía
                      </p>
                      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-[#1D1511]/70">
                        Elige tus hogazas o bollería en el cronograma del horno
                        o en la carta filtrable para separar tu bolsa.
                      </p>
                      <button
                        type="button"
                        onClick={() => addItem('pan-campesino')}
                        className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1D1511] px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#F6D88C] transition-colors hover:bg-[#8E3B23] hover:text-[#FFF9F0]"
                        style={MONO_STYLE}
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                        Añadir Pan Campesino (S/ 18.00)
                      </button>
                    </div>
                  ) : (
                    <form
                      id="pickup-preorder-form"
                      onSubmit={handleConfirmOrder}
                      className="space-y-6"
                      noValidate
                    >
                      {/* Lista de productos */}
                      <ul className="divide-y divide-[#1D1511]/12 rounded-xl border border-[#1D1511]/18 bg-[#F6D88C]/18 px-4">
                        {cartEntries.map(({ item, quantity }) => (
                          <li key={item.id} className="flex flex-col gap-2.5 py-3.5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <h3
                                  className="text-lg leading-snug text-[#1D1511]"
                                  style={SERIF_STYLE}
                                >
                                  {item.name}
                                </h3>
                                <p
                                  className="mt-0.5 text-[11px] tabular-nums text-[#8E3B23]"
                                  style={MONO_STYLE}
                                >
                                  {item.fermentation} · {formatSoles(item.price)} c/u
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                className="shrink-0 cursor-pointer rounded-full p-1.5 text-[#1D1511]/45 transition-colors hover:bg-[#8E3B23]/10 hover:text-[#8E3B23]"
                                aria-label={`Eliminar ${item.name} de la canasta`}
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.85} />
                              </button>
                            </div>

                            <div className="flex items-center justify-between">
                              <div className="inline-flex items-center overflow-hidden rounded-full border border-[#1D1511]/25 bg-[#FFF9F0]">
                                <button
                                  type="button"
                                  onClick={() => decrementItem(item.id)}
                                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-[#1D1511] transition-colors hover:bg-[#F6D88C]"
                                  aria-label={`Disminuir ${item.name}`}
                                >
                                  <Minus className="h-3 w-3" strokeWidth={2} />
                                </button>
                                <span
                                  className="min-w-7 px-1.5 text-center text-xs font-bold tabular-nums text-[#1D1511]"
                                  style={MONO_STYLE}
                                >
                                  {quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => addItem(item.id)}
                                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-[#1D1511] transition-colors hover:bg-[#F6D88C]"
                                  aria-label={`Aumentar ${item.name}`}
                                >
                                  <Plus className="h-3 w-3" strokeWidth={2} />
                                </button>
                              </div>

                              <span
                                className="text-sm font-bold tabular-nums text-[#1D1511]"
                                style={MONO_STYLE}
                              >
                                {formatSoles(item.price * quantity)}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>

                      {/* Sede */}
                      <fieldset>
                        <legend
                          className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8E3B23]"
                          style={MONO_STYLE}
                        >
                          1. Sede de recojo
                        </legend>
                        <div className="mt-2.5 grid grid-cols-2 gap-2">
                          {BRANCHES.map((branch) => {
                            const isSelected = branch.name === selectedBranch;
                            return (
                              <button
                                key={branch.name}
                                type="button"
                                onClick={() => setSelectedBranch(branch.name)}
                                className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                                  isSelected
                                    ? 'border-[#1D1511] bg-[#1D1511] text-[#FFF9F0]'
                                    : 'border-[#1D1511]/20 bg-[#F6D88C]/14 text-[#1D1511] hover:border-[#8E3B23]'
                                }`}
                              >
                                <span
                                  className={`block text-xs font-bold ${
                                    isSelected ? 'text-[#F6D88C]' : 'text-[#1D1511]'
                                  }`}
                                >
                                  {branch.name}
                                </span>
                                <span
                                  className={`mt-0.5 block text-[10px] ${
                                    isSelected
                                      ? 'text-[#FFF9F0]/75'
                                      : 'text-[#1D1511]/60'
                                  }`}
                                >
                                  {branch.address}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                      {/* Horario */}
                      <fieldset>
                        <legend
                          className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8E3B23]"
                          style={MONO_STYLE}
                        >
                          2. Horario de recojo
                        </legend>
                        <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                          {PICKUP_TIME_SLOTS.map((slot) => {
                            const isSelected = slot === pickupTime;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setPickupTime(slot)}
                                className={`cursor-pointer rounded-lg border py-2 text-center text-[11px] font-bold tabular-nums transition-colors ${
                                  isSelected
                                    ? 'border-[#8E3B23] bg-[#8E3B23] text-[#FFF9F0]'
                                    : 'border-[#1D1511]/20 bg-[#F6D88C]/14 text-[#1D1511] hover:border-[#1D1511]'
                                }`}
                                style={MONO_STYLE}
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                      {/* Nombre */}
                      <div>
                        <label
                          htmlFor="chola-customer-name"
                          className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#8E3B23]"
                          style={MONO_STYLE}
                        >
                          3. Nombre para tu bolsa
                        </label>
                        <input
                          id="chola-customer-name"
                          type="text"
                          value={customerName}
                          onChange={(event) => {
                            setCustomerName(event.target.value);
                            if (formError) {
                              setFormError(null);
                            }
                          }}
                          placeholder="Ej. Lucía Paredes"
                          autoComplete="name"
                          className="mt-2 w-full rounded-xl border border-[#1D1511]/25 bg-[#F6D88C]/16 px-3.5 py-2.5 text-sm text-[#1D1511] placeholder:text-[#1D1511]/45 focus:border-[#8E3B23] focus:bg-[#FFF9F0] focus:outline-none"
                        />
                        {formError && (
                          <p
                            className="mt-1.5 text-xs font-medium text-[#8E3B23]"
                            role="alert"
                          >
                            {formError}
                          </p>
                        )}
                      </div>
                    </form>
                  )}
                </div>

                {/* Footer fijo del drawer */}
                {!confirmation && cartEntries.length > 0 && (
                  <div className="bg-[#1D1511] px-5 py-4 text-[#FFF9F0] sm:px-6 sm:py-5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm text-[#FFF9F0]/80">
                        Subtotal en tienda
                      </span>
                      <span
                        className="text-2xl font-bold tabular-nums text-[#F6D88C]"
                        style={MONO_STYLE}
                      >
                        {formatSoles(totalPrice)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#FFF9F0]/65">
                      Recojo en {selectedBranch} a las {pickupTime} · Pago al recoger.
                    </p>
                    <button
                      type="submit"
                      form="pickup-preorder-form"
                      className="mt-4 w-full cursor-pointer rounded-full bg-[#F6D88C] py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1D1511] transition-colors hover:bg-[#FBE5AB]"
                      style={MONO_STYLE}
                    >
                      Confirmar pre-pedido
                    </button>
                  </div>
                )}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* 6. #sedes — FOOTER PROFUNDO #1D1511 CON DESPEJE pb-24 */}
        <footer
          id="sedes"
          className="scroll-mt-16 w-full bg-[#1D1511] pt-16 pb-24 text-[#FFF9F0] sm:pt-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-8 border-b border-[#FFF9F0]/15 pb-12 lg:grid-cols-12 lg:items-end">
              <div className="min-w-0 lg:col-span-7">
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F6D88C]"
                  style={MONO_STYLE}
                >
                  03 · Cuatro hornos y vitrinas en Lima
                </p>
                <p
                  className="mt-3 italic leading-[0.95] tracking-[-0.025em] text-[#FFF9F0]"
                  style={{
                    ...SERIF_STYLE,
                    fontSize: 'clamp(2.5rem, 6vw, 4.75rem)',
                  }}
                >
                  El Pan de la Chola
                </p>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#FFF9F0]/75 sm:text-[15px]">
                  Masa madre de fermentación lenta, harinas molidas en piedra,
                  bollería laminada a mano y café de especialidad de origen
                  peruano servido todos los días.
                </p>
              </div>

              <div className="min-w-0 lg:col-span-5 lg:flex lg:justify-end">
                <div className="rounded-2xl border border-[#F6D88C]/30 bg-[#251A15] p-5 lg:text-right">
                  <p
                    className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F6D88C]"
                    style={MONO_STYLE}
                  >
                    Tandas del horno central
                  </p>
                  <p
                    className="mt-2 text-sm font-semibold tabular-nums text-[#FFF9F0] sm:text-base"
                    style={MONO_STYLE}
                  >
                    07:00 · 09:30 · 11:30 · 14:00 · 16:30
                  </p>
                  <p className="mt-1.5 text-xs text-[#FFF9F0]/60">
                    Reservas de recojo abiertas hasta las 17:00
                  </p>
                </div>
              </div>
            </div>

            {/* Tarjetas de las 4 sedes */}
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {BRANCHES.map((branch, idx) => (
                <div
                  key={branch.name}
                  className="flex flex-col justify-between rounded-2xl border border-[#FFF9F0]/14 bg-[#251A15] p-5 transition-colors hover:border-[#F6D88C]/45"
                >
                  <div>
                    <div className="flex items-center justify-between text-[#F6D88C]">
                      <span
                        className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em]"
                        style={MONO_STYLE}
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
                        Sede 0{idx + 1}
                      </span>
                      <span
                        className="rounded-full bg-[#8E3B23]/40 px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-[#F6D88C]"
                        style={MONO_STYLE}
                      >
                        {branch.code}
                      </span>
                    </div>

                    <h3
                      className="mt-3 text-2xl italic text-[#FFF9F0]"
                      style={SERIF_STYLE}
                    >
                      {branch.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#FFF9F0]/85">{branch.address}</p>
                    <p
                      className="mt-2 text-[11px] tabular-nums text-[#F6D88C]/85"
                      style={MONO_STYLE}
                    >
                      {branch.hours}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#FFF9F0]/62">
                      {branch.feature}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => chooseBranchAndOpenBag(branch.name)}
                    className="mt-5 inline-flex w-full cursor-pointer items-center justify-between rounded-full border border-[#FFF9F0]/20 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFF9F0] transition-colors hover:border-[#F6D88C] hover:bg-[#F6D88C] hover:text-[#1D1511]"
                    style={MONO_STYLE}
                  >
                    <span>Recoger aquí</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-12 flex flex-col justify-between gap-2 border-t border-[#FFF9F0]/12 pt-6 text-xs text-[#FFF9F0]/58 sm:flex-row sm:items-center">
              <span style={MONO_STYLE}>El Pan de la Chola · Lima, Perú</span>
              <span className="italic" style={SERIF_STYLE}>
                Concepto de rediseño funcional — Caso de estudio de portafolio
              </span>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default PanDeLaCholaSite;
