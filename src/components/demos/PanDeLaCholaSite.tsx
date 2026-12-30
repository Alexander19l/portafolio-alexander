'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Coffee,
  Copy,
  Flame,
  MapPin,
  Menu,
  Minus,
  Plus,
  ShoppingBag,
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

const FILTER_OPTIONS: FilterCategory[] = [
  'Todo',
  'Masa Madre',
  'Bollería',
  'Integral',
  'Vegano',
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
    shortLabel: 'Mediodía',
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
    statusNote: 'Cierre de mostrador',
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
    if (!isBagOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsBagOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBagOpen]);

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
      setFormError('Escribe el nombre para etiquetar tu bolsa de recojo.');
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

  const closeMenuAndScroll = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#FBF7EE] text-[#2E2620]"
      style={SANS_STYLE}
    >
      {/* 1. HEADER ALMANAQUE */}
      <header className="sticky top-0 z-40 w-full border-b border-[#2E2620]/20 bg-[#FBF7EE]/95 backdrop-blur-sm">
        <div className="hidden border-b border-[#2E2620]/12 sm:block">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-1.5 lg:px-10">
            <span
              className="text-[10px] uppercase tracking-[0.18em] text-[#2E2620]/70"
              style={MONO_STYLE}
            >
              Lima · Panadería de masa madre · Harinas molidas en piedra
            </span>
            <span
              className="text-[10px] uppercase tracking-[0.18em] text-[#2E2620]/70"
              style={MONO_STYLE}
            >
              4 sedes · Horno continuo 07:00 – 16:30
            </span>
          </div>
        </div>

        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:h-18 sm:gap-3 sm:px-6 lg:px-10">
          <a
            href="#inicio"
            className="min-w-0 truncate text-lg italic leading-none tracking-[-0.01em] text-[#2E2620] sm:text-2xl"
            style={SERIF_STYLE}
          >
            El Pan de la Chola
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-7 md:flex"
          >
            <a
              href="#horneado"
              className="text-sm text-[#2E2620]/80 transition-colors hover:text-[#8C531E]"
            >
              Horneado
            </a>
            <a
              href="#carta"
              className="text-sm text-[#2E2620]/80 transition-colors hover:text-[#8C531E]"
            >
              Carta
            </a>
            <a
              href="#oficio"
              className="text-sm text-[#2E2620]/80 transition-colors hover:text-[#8C531E]"
            >
              El Oficio
            </a>
            <a
              href="#sedes"
              className="text-sm text-[#2E2620]/80 transition-colors hover:text-[#8C531E]"
            >
              Sedes
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className={`inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-2 text-[11px] font-medium tracking-[0.04em] transition-colors sm:gap-2 sm:px-4 sm:text-xs ${
                totalItems > 0
                  ? 'border-[#2E2620] bg-[#2E2620] text-[#FBF7EE] hover:bg-[#8C531E] hover:border-[#8C531E]'
                  : 'border-[#2E2620] bg-transparent text-[#2E2620] hover:bg-[#EDE4D3]'
              }`}
              aria-label={`Abrir canasta con ${totalItems} ${totalItems === 1 ? 'producto' : 'productos'}`}
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span className="tabular-nums" style={MONO_STYLE}>
                Canasta ({totalItems})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#2E2620]/30 text-[#2E2620] transition-colors hover:bg-[#EDE4D3] md:hidden"
              aria-expanded={isMobileMenuOpen}
              aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {isMobileMenuOpen ? (
                <X className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        {/* Menú móvil */}
        {isMobileMenuOpen && (
          <div className="border-t border-[#2E2620]/20 bg-[#FBF7EE] md:hidden">
            <nav
              aria-label="Navegación móvil"
              className="mx-auto flex max-w-6xl flex-col divide-y divide-[#2E2620]/12 px-4"
            >
              <a
                href="#horneado"
                onClick={closeMenuAndScroll}
                className="flex items-center justify-between py-3.5 text-sm text-[#2E2620]"
              >
                <span>Horneado del día</span>
                <span className="text-[11px] text-[#8C531E]" style={MONO_STYLE}>
                  01
                </span>
              </a>
              <a
                href="#carta"
                onClick={closeMenuAndScroll}
                className="flex items-center justify-between py-3.5 text-sm text-[#2E2620]"
              >
                <span>Carta del obrador</span>
                <span className="text-[11px] text-[#8C531E]" style={MONO_STYLE}>
                  02
                </span>
              </a>
              <a
                href="#oficio"
                onClick={closeMenuAndScroll}
                className="flex items-center justify-between py-3.5 text-sm text-[#2E2620]"
              >
                <span>El oficio y los granos</span>
                <span className="text-[11px] text-[#8C531E]" style={MONO_STYLE}>
                  03
                </span>
              </a>
              <a
                href="#sedes"
                onClick={closeMenuAndScroll}
                className="flex items-center justify-between py-3.5 text-sm text-[#2E2620]"
              >
                <span>Cuatro sedes en Lima</span>
                <span className="text-[11px] text-[#8C531E]" style={MONO_STYLE}>
                  04
                </span>
              </a>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* 2. HERO EDITORIAL CALMADO */}
        <section id="inicio" className="mx-auto max-w-6xl px-4 pt-8 pb-14 sm:px-6 sm:pt-12 sm:pb-20 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-b border-[#2E2620] py-2.5">
            <span
              className="text-[10px] uppercase tracking-[0.18em] text-[#8C531E] sm:text-[11px]"
              style={MONO_STYLE}
            >
              Almanaque del Horno · Edición Lima
            </span>
            <span
              className="text-[10px] uppercase tracking-[0.18em] text-[#2E2620]/70 sm:text-[11px]"
              style={MONO_STYLE}
            >
              Miraflores · San Isidro · Surco · La Molina
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 py-6 sm:py-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="min-w-0 lg:col-span-7">
              <h1
                className="text-[2.65rem] italic leading-[0.98] tracking-[-0.02em] text-[#2E2620] sm:text-6xl lg:text-[4.5rem]"
                style={SERIF_STYLE}
              >
                Harina, agua, sal y tiempo
              </h1>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <p className="text-[15px] leading-[1.68] text-[#2E2620]/85 sm:text-base">
                Desde nuestro primer obrador en Lima trabajamos con masa madre
                viva, granos peruanos molidos en piedra y fermentaciones lentas
                de 24 a 48 horas. Sin mejorantes ni apuros: solo corteza
                tostada, bollería laminada a mano y café de especialidad.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#horneado"
                  className="inline-flex items-center gap-2 border border-[#2E2620] bg-[#2E2620] px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#FBF7EE] transition-colors hover:border-[#8C531E] hover:bg-[#8C531E]"
                  style={MONO_STYLE}
                >
                  <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  Horneado de hoy
                </a>
                <a
                  href="#carta"
                  className="inline-flex items-center border border-[#2E2620] bg-transparent px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#2E2620] transition-colors hover:bg-[#EDE4D3]"
                  style={MONO_STYLE}
                >
                  Ver carta completa
                </a>
              </div>
            </div>
          </div>

          <figure className="border-t border-b border-[#2E2620]/25 bg-[#EDE4D3]/40">
            <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9] lg:aspect-[21/9]">
              <img
                src="/images/projects/el-pan-de-la-chola.webp"
                alt="Hogazas de pan de masa madre de El Pan de la Chola recién salidas del horno sobre mesa de madera"
                className="h-full w-full object-cover object-[50%_62%]"
              />
            </div>
            <figcaption className="flex flex-col justify-between gap-2 border-t border-[#2E2620]/15 px-3 py-2.5 sm:flex-row sm:items-center sm:px-4">
              <span className="text-xs italic text-[#2E2620]/80" style={SERIF_STYLE}>
                Fig. 01 — Hogazas de piso de 36 horas, salidas de solera con corteza de trigo dorado.
              </span>
              <span
                className="shrink-0 text-[10px] uppercase tracking-[0.15em] text-[#2E2620]/65"
                style={MONO_STYLE}
              >
                245 °C · Vapor natural · Sal de Maras
              </span>
            </figcaption>
          </figure>
        </section>

        {/* 3. CRONOGRAMA INTERACTIVO 'HORNEADO DEL DÍA' */}
        <section
          id="horneado"
          className="scroll-mt-20 border-t border-[#2E2620]/20 bg-[#EDE4D3]/35 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-4 border-b border-[#2E2620]/20 pb-6 md:flex-row md:items-end">
              <div className="min-w-0">
                <p
                  className="text-[11px] uppercase tracking-[0.2em] text-[#8C531E]"
                  style={MONO_STYLE}
                >
                  01 · Cronograma del horno de piso
                </p>
                <h2
                  className="mt-2 text-3xl italic leading-[1.05] text-[#2E2620] sm:text-5xl"
                  style={SERIF_STYLE}
                >
                  Horneado del día
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#2E2620]/80">
                Elige una franja horaria para saber exactamente qué hogazas y
                laminados salen calientes, a qué temperatura se hornean y cuántas
                horas descansaron en frío.
              </p>
            </div>

            {/* Selector de franjas horarias */}
            <div
              role="tablist"
              aria-label="Franjas horarias de horneado"
              className="mt-8 grid grid-cols-5 border-t-2 border-b border-[#2E2620]"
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
                    className={`min-w-0 cursor-pointer border-r border-[#2E2620]/20 px-1.5 py-3 text-left transition-colors last:border-r-0 sm:px-4 sm:py-4 ${
                      isActive
                        ? 'bg-[#2E2620] text-[#FBF7EE]'
                        : 'bg-transparent text-[#2E2620] hover:bg-[#EDE4D3]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="text-xs font-semibold tabular-nums sm:text-base"
                        style={MONO_STYLE}
                      >
                        {batch.time}
                      </span>
                      <span
                        className={`hidden h-2 w-2 shrink-0 sm:inline-block ${
                          isActive ? 'bg-[#B67332]' : 'border border-[#2E2620]/35'
                        }`}
                      />
                    </div>
                    <p
                      className={`mt-1 hidden truncate text-[11px] uppercase tracking-[0.12em] sm:block ${
                        isActive ? 'text-[#EDE4D3]/85' : 'text-[#2E2620]/65'
                      }`}
                      style={MONO_STYLE}
                    >
                      {batch.shortLabel}
                    </p>
                    <p
                      className={`mt-1 hidden text-xs italic lg:block ${
                        isActive ? 'text-[#FBF7EE]/90' : 'text-[#2E2620]/70'
                      }`}
                      style={SERIF_STYLE}
                    >
                      {batch.ovenTempC} °C · {batch.items.length} piezas
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Panel editorial de la tanda seleccionada */}
            <div className="border-b-2 border-[#2E2620] bg-[#FBF7EE]">
              <div className="grid grid-cols-2 border-b border-[#2E2620]/15 sm:grid-cols-4">
                <div className="border-r border-b border-[#2E2620]/15 p-3.5 sm:border-b-0 sm:p-5">
                  <p
                    className="text-[10px] uppercase tracking-[0.16em] text-[#2E2620]/60"
                    style={MONO_STYLE}
                  >
                    Tanda
                  </p>
                  <p
                    className="mt-1 text-base font-medium tabular-nums text-[#2E2620] sm:text-lg"
                    style={MONO_STYLE}
                  >
                    {currentBatch.batchNumber}
                  </p>
                </div>

                <div className="border-b border-[#2E2620]/15 p-3.5 sm:border-r sm:border-b-0 sm:p-5">
                  <p
                    className="text-[10px] uppercase tracking-[0.16em] text-[#2E2620]/60"
                    style={MONO_STYLE}
                  >
                    Horno de piedra
                  </p>
                  <p
                    className="mt-1 inline-flex items-center gap-1.5 text-base font-medium tabular-nums text-[#8C531E] sm:text-lg"
                    style={MONO_STYLE}
                  >
                    <Flame className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    {currentBatch.ovenTempC} °C
                  </p>
                </div>

                <div className="border-r border-[#2E2620]/15 p-3.5 sm:p-5">
                  <p
                    className="text-[10px] uppercase tracking-[0.16em] text-[#2E2620]/60"
                    style={MONO_STYLE}
                  >
                    Fermentación
                  </p>
                  <p
                    className="mt-1 text-base font-medium tabular-nums text-[#2E2620] sm:text-lg"
                    style={MONO_STYLE}
                  >
                    {currentBatch.fermentationRange}
                  </p>
                </div>

                <div className="p-3.5 sm:p-5">
                  <p
                    className="text-[10px] uppercase tracking-[0.16em] text-[#2E2620]/60"
                    style={MONO_STYLE}
                  >
                    Punto de vitrina
                  </p>
                  <p
                    className="mt-1 text-sm italic text-[#2E2620] sm:text-base"
                    style={SERIF_STYLE}
                  >
                    {currentBatch.statusNote}
                  </p>
                </div>
              </div>

              <div className="border-b border-[#2E2620]/15 px-4 py-5 sm:px-6">
                <h3
                  className="text-2xl italic text-[#2E2620] sm:text-3xl"
                  style={SERIF_STYLE}
                >
                  {currentBatch.time} — {currentBatch.label}
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#2E2620]/80">
                  {currentBatch.description}
                </p>
              </div>

              <ul className="divide-y divide-[#2E2620]/15">
                {currentBatch.items.map((slotEntry) => {
                  const item = itemsById.get(slotEntry.itemId);
                  if (!item) {
                    return null;
                  }
                  const qty = cart[item.id] ?? 0;

                  return (
                    <li
                      key={`${currentBatch.time}-${item.id}`}
                      className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-[#EDE4D3]/35 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <h4
                            className="text-xl text-[#2E2620]"
                            style={SERIF_STYLE}
                          >
                            {item.name}
                          </h4>
                          <span
                            className="text-[11px] tabular-nums text-[#2E2620]/60"
                            style={MONO_STYLE}
                          >
                            {item.weightLabel}
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-[#2E2620]/75">
                          {slotEntry.tastingNote}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span
                            className="inline-flex items-center border border-[#B67332]/60 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[#8C531E]"
                            style={MONO_STYLE}
                          >
                            {item.fermentation} ferm.
                          </span>
                          <span
                            className="inline-flex items-center border border-[#2E2620]/20 px-2 py-0.5 text-[10px] tabular-nums text-[#2E2620]/80"
                            style={MONO_STYLE}
                          >
                            {slotEntry.ovenTempC} °C
                          </span>
                          {item.categories.includes('Vegano') && (
                            <span
                              className="inline-flex items-center border border-[#2E2620]/20 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[#2E2620]/75"
                              style={MONO_STYLE}
                            >
                              Vegano
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#2E2620]/10 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                        <span
                          className="text-base font-medium tabular-nums text-[#2E2620]"
                          style={MONO_STYLE}
                        >
                          {formatSoles(item.price)}
                        </span>

                        <button
                          type="button"
                          onClick={() => addItem(item.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 border border-[#2E2620] px-3.5 py-2 text-xs uppercase tracking-[0.12em] text-[#2E2620] transition-colors hover:bg-[#2E2620] hover:text-[#FBF7EE]"
                          style={MONO_STYLE}
                        >
                          <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                          <span>{qty > 0 ? `Añadir (${qty})` : 'Añadir'}</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Nota de oficio */}
            <div
              id="oficio"
              className="mt-12 scroll-mt-24 grid grid-cols-1 divide-y divide-[#2E2620]/15 border-t border-b border-[#2E2620]/25 bg-[#FBF7EE]/80 md:grid-cols-3 md:divide-x md:divide-y-0"
            >
              <div className="p-5 sm:p-6">
                <div className="flex items-center gap-2 text-[#8C531E]">
                  <Wheat className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span
                    className="text-[10px] uppercase tracking-[0.18em]"
                    style={MONO_STYLE}
                  >
                    Molienda en piedra
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#2E2620]/80">
                  Trabajamos con trigos orgánicos y centeno de altura molidos a
                  baja temperatura para conservar el germen, el color crema y el
                  aroma del cereal.
                </p>
              </div>
              <div className="p-5 sm:p-6">
                <div className="flex items-center gap-2 text-[#8C531E]">
                  <Clock className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span
                    className="text-[10px] uppercase tracking-[0.18em]"
                    style={MONO_STYLE}
                  >
                    Fermentación lenta
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#2E2620]/80">
                  Cada hogaza descansa entre 24 y 48 horas en cámaras frías con
                  nuestro fermento natural de centeno, logrando mejor miga y
                  digestibilidad.
                </p>
              </div>
              <div className="p-5 sm:p-6">
                <div className="flex items-center gap-2 text-[#8C531E]">
                  <Coffee className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span
                    className="text-[10px] uppercase tracking-[0.18em]"
                    style={MONO_STYLE}
                  >
                    Café de especialidad
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#2E2620]/80">
                  En las cuatro sedes servimos espresso, flat white y filtrados
                  V60 de origen peruano pensados para maridar con bollería
                  laminada recién horneada.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. CARTA ARTESANAL FILTRABLE (ESTILO RECETARIO TABULAR) */}
        <section id="carta" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-[#2E2620]/20 pb-6 md:flex-row md:items-end">
            <div className="min-w-0">
              <p
                className="text-[11px] uppercase tracking-[0.2em] text-[#8C531E]"
                style={MONO_STYLE}
              >
                02 · Carta del obrador
              </p>
              <h2
                className="mt-2 text-3xl italic leading-[1.05] text-[#2E2620] sm:text-5xl"
                style={SERIF_STYLE}
              >
                Panes y bollería
              </h2>
            </div>
            <p
              className="text-[11px] uppercase tracking-[0.16em] text-[#2E2620]/70 tabular-nums"
              style={MONO_STYLE}
            >
              Mostrando {filteredItems.length} de {BAKERY_ITEMS.length} piezas
            </p>
          </div>

          {/* Filtros de categoría / dieta */}
          <div
            role="tablist"
            aria-label="Filtrar carta de panadería"
            className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#2E2620]/15 pb-6"
          >
            {FILTER_OPTIONS.map((filter) => {
              const isSelected = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(filter)}
                  className={`inline-flex cursor-pointer items-center gap-2 border px-3.5 py-2 text-xs transition-colors sm:px-4 ${
                    isSelected
                      ? 'border-[#2E2620] bg-[#2E2620] text-[#FBF7EE]'
                      : 'border-[#2E2620]/25 bg-transparent text-[#2E2620] hover:border-[#B67332] hover:bg-[#EDE4D3]'
                  }`}
                >
                  <span className="font-medium">{filter}</span>
                  <span
                    className={`text-[10px] tabular-nums ${
                      isSelected ? 'text-[#EDE4D3]/80' : 'text-[#2E2620]/60'
                    }`}
                    style={MONO_STYLE}
                  >
                    {categoryCounts[filter]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Encabezado tabular en escritorio */}
          <div
            className="hidden grid-cols-12 gap-4 border-t-2 border-b border-[#2E2620] px-2 py-3 text-[10px] uppercase tracking-[0.18em] text-[#2E2620]/65 lg:grid"
            style={MONO_STYLE}
          >
            <div className="col-span-5">Pieza e ingredientes</div>
            <div className="col-span-2">Alérgenos</div>
            <div className="col-span-2">Fermentación</div>
            <div className="col-span-1 text-right">Precio</div>
            <div className="col-span-2 text-right">Canasta</div>
          </div>

          {/* Filas tipo recetario */}
          <ul className="divide-y divide-[#2E2620]/15 border-t-2 border-b-2 border-[#2E2620] lg:border-t-0">
            {filteredItems.map((item) => {
              const qty = cart[item.id] ?? 0;

              return (
                <li
                  key={item.id}
                  className={`grid grid-cols-1 gap-4 px-1 py-5 transition-colors hover:bg-[#EDE4D3]/35 sm:px-2 lg:grid-cols-12 lg:items-center ${
                    qty > 0 ? 'bg-[#EDE4D3]/25' : ''
                  }`}
                >
                  {/* Nombre + ingredientes */}
                  <div className="min-w-0 lg:col-span-5">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <h3
                        className="text-[1.35rem] leading-snug text-[#2E2620]"
                        style={SERIF_STYLE}
                      >
                        {item.name}
                      </h3>
                      <span
                        className="text-[11px] tabular-nums text-[#2E2620]/55"
                        style={MONO_STYLE}
                      >
                        {item.weightLabel}
                      </span>
                    </div>
                    <p
                      className="mt-0.5 text-xs italic text-[#8C531E]"
                      style={SERIF_STYLE}
                    >
                      {item.originNote}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#2E2620]/78">
                      {item.ingredients}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#2E2620]/65">
                      <span style={MONO_STYLE}>Horneado:</span>
                      {item.bakeSlots.map((slot) => (
                        <button
                          key={`${item.id}-${slot}`}
                          type="button"
                          onClick={() => jumpToBakeSlot(slot)}
                          className="cursor-pointer border-b border-[#B67332]/60 tabular-nums text-[#8C531E] transition-colors hover:border-[#2E2620] hover:text-[#2E2620]"
                          style={MONO_STYLE}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Alérgenos */}
                  <div className="flex flex-wrap items-center gap-1.5 lg:col-span-2">
                    <span
                      className="mr-1 text-[10px] uppercase tracking-[0.14em] text-[#2E2620]/55 lg:hidden"
                      style={MONO_STYLE}
                    >
                      Alérgenos:
                    </span>
                    {item.allergens.map((allergen) => (
                      <span
                        key={`${item.id}-${allergen}`}
                        className="border border-[#2E2620]/20 bg-[#FBF7EE] px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[#2E2620]/75"
                        style={MONO_STYLE}
                      >
                        {allergen}
                      </span>
                    ))}
                  </div>

                  {/* Fermentación + dieta */}
                  <div className="flex flex-wrap items-center gap-2 lg:col-span-2 lg:flex-col lg:items-start lg:gap-1.5">
                    <span
                      className="inline-flex items-center border border-[#B67332]/70 bg-[#EDE4D3]/45 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-[#8C531E]"
                      style={MONO_STYLE}
                    >
                      {item.fermentation} masa lenta
                    </span>
                    {item.categories.includes('Vegano') && (
                      <span
                        className="text-[10px] uppercase tracking-[0.14em] text-[#2E2620]/65"
                        style={MONO_STYLE}
                      >
                        Vegano
                      </span>
                    )}
                    {!item.categories.includes('Vegano') &&
                      item.categories.includes('Bollería') && (
                        <span
                          className="text-[10px] uppercase tracking-[0.14em] text-[#2E2620]/65"
                          style={MONO_STYLE}
                        >
                          Laminado a mano
                        </span>
                      )}
                  </div>

                  {/* Precio + Acción (responsive) */}
                  <div className="flex items-center justify-between gap-4 border-t border-[#2E2620]/10 pt-3 lg:col-span-3 lg:grid lg:grid-cols-3 lg:border-t-0 lg:pt-0">
                    <div className="lg:col-span-1 lg:text-right">
                      <span
                        className="text-base font-medium tabular-nums text-[#2E2620]"
                        style={MONO_STYLE}
                      >
                        {formatSoles(item.price)}
                      </span>
                    </div>

                    <div className="flex justify-end lg:col-span-2">
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => addItem(item.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 border border-[#2E2620] px-4 py-2 text-xs uppercase tracking-[0.12em] text-[#2E2620] transition-colors hover:bg-[#2E2620] hover:text-[#FBF7EE]"
                          style={MONO_STYLE}
                        >
                          <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                          Añadir
                        </button>
                      ) : (
                        <div className="inline-flex items-center border border-[#2E2620] bg-[#FBF7EE]">
                          <button
                            type="button"
                            onClick={() => decrementItem(item.id)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#2E2620] transition-colors hover:bg-[#EDE4D3]"
                            aria-label={`Quitar una unidad de ${item.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                          <span
                            className="min-w-8 border-x border-[#2E2620]/20 px-2 text-center text-xs font-semibold tabular-nums text-[#2E2620]"
                            style={MONO_STYLE}
                          >
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => addItem(item.id)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#2E2620] transition-colors hover:bg-[#EDE4D3]"
                            aria-label={`Añadir otra unidad de ${item.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Nota editorial sobre café de especialidad y barra */}
          <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#2E2620]/70 sm:flex-row sm:items-center">
            <p className="italic" style={SERIF_STYLE}>
              Todos los panes pueden pedirse enteros o rebanados en mostrador una
              vez enfriados.
            </p>
            <span className="tabular-nums" style={MONO_STYLE}>
              Precios en Soles (PEN) · Incluye IGV
            </span>
          </div>
        </section>
      </main>

      {/* Acceso rápido inferior a la canasta cuando hay productos */}
      {totalItems > 0 && !isBagOpen && (
        <div className="fixed right-4 bottom-4 left-4 z-30 flex justify-end sm:left-auto sm:right-6 sm:bottom-6">
          <button
            type="button"
            onClick={() => setIsBagOpen(true)}
            className="flex w-full cursor-pointer items-center justify-between gap-6 border-2 border-[#2E2620] bg-[#2E2620] px-4 py-3 text-[#FBF7EE] transition-colors hover:border-[#8C531E] hover:bg-[#8C531E] sm:w-auto"
          >
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em]" style={MONO_STYLE}>
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              Canasta ({totalItems})
            </span>
            <span className="text-sm font-semibold tabular-nums" style={MONO_STYLE}>
              {formatSoles(totalPrice)} →
            </span>
          </button>
        </div>
      )}

      {/* 5. CANASTA DESLIZABLE DE PRE-PEDIDO Y RECOJO */}
      {isBagOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Canasta de pre-pedido para recojo en tienda"
        >
          <button
            type="button"
            onClick={() => setIsBagOpen(false)}
            className="absolute inset-0 cursor-pointer bg-[#2E2620]/45"
            aria-label="Cerrar canasta"
          />

          <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l-2 border-[#2E2620] bg-[#FBF7EE]">
            {/* Header del drawer */}
            <div className="flex items-center justify-between border-b border-[#2E2620] px-5 py-4 sm:px-6">
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[#8C531E]"
                  style={MONO_STYLE}
                >
                  Pre-pedido de mostrador
                </p>
                <h2
                  className="mt-0.5 text-2xl italic text-[#2E2620]"
                  style={SERIF_STYLE}
                >
                  Tu canasta ({totalItems})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsBagOpen(false)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#2E2620]/30 text-[#2E2620] transition-colors hover:bg-[#EDE4D3]"
                aria-label="Cerrar panel de canasta"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* Cuerpo deslizable */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {confirmation ? (
                <div className="border-t-2 border-b-2 border-[#2E2620] bg-[#EDE4D3]/45 p-5">
                  <div className="flex items-center gap-2 text-[#8C531E]">
                    <Check className="h-4 w-4 shrink-0" strokeWidth={2} />
                    <span
                      className="text-[10px] uppercase tracking-[0.18em]"
                      style={MONO_STYLE}
                    >
                      Pre-pedido registrado
                    </span>
                  </div>

                  <h3
                    className="mt-2 text-2xl italic text-[#2E2620]"
                    style={SERIF_STYLE}
                  >
                    Nos vemos en {confirmation.branch.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#2E2620]/80">
                    Presenta este código en caja a nombre de{' '}
                    <span className="font-medium text-[#2E2620]">
                      {confirmation.customerName}
                    </span>
                    . Guardamos tu bolsa durante 30 minutos desde la franja
                    elegida.
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border border-[#2E2620] bg-[#FBF7EE] px-4 py-3">
                    <div className="min-w-0">
                      <p
                        className="text-[10px] uppercase tracking-[0.16em] text-[#2E2620]/60"
                        style={MONO_STYLE}
                      >
                        Código de recojo
                      </p>
                      <p
                        className="mt-0.5 truncate text-lg font-semibold tracking-[0.06em] tabular-nums text-[#2E2620]"
                        style={MONO_STYLE}
                      >
                        {confirmation.code}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(confirmation.code)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[#2E2620] px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-[#2E2620] transition-colors hover:bg-[#2E2620] hover:text-[#FBF7EE]"
                      style={MONO_STYLE}
                    >
                      {copiedCode ? (
                        <>
                          <Check className="h-3 w-3" strokeWidth={2} />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" strokeWidth={1.75} />
                          Copiar
                        </>
                      )}
                    </button>
                  </div>

                  <dl className="mt-4 space-y-2 border-t border-[#2E2620]/15 pt-4 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#2E2620]/65">Sede</dt>
                      <dd className="text-right font-medium text-[#2E2620]">
                        {confirmation.branch.name} — {confirmation.branch.address}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#2E2620]/65">Horario de recojo</dt>
                      <dd
                        className="font-medium tabular-nums text-[#2E2620]"
                        style={MONO_STYLE}
                      >
                        {confirmation.pickupTime}
                      </dd>
                    </div>
                  </dl>

                  <ul className="mt-4 divide-y divide-[#2E2620]/15 border-t border-b border-[#2E2620]/15 py-1">
                    {confirmation.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-2 text-sm"
                      >
                        <span className="min-w-0 truncate text-[#2E2620]">
                          {item.quantity} × {item.name}
                        </span>
                        <span
                          className="shrink-0 tabular-nums text-[#2E2620]/85"
                          style={MONO_STYLE}
                        >
                          {formatSoles(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-3 flex items-center justify-between text-sm font-medium text-[#2E2620]">
                    <span>Total a pagar en tienda</span>
                    <span className="tabular-nums" style={MONO_STYLE}>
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
                    className="mt-5 w-full cursor-pointer border border-[#2E2620] bg-[#2E2620] py-2.5 text-xs uppercase tracking-[0.14em] text-[#FBF7EE] transition-colors hover:border-[#8C531E] hover:bg-[#8C531E]"
                    style={MONO_STYLE}
                  >
                    Volver al almanaque
                  </button>
                </div>
              ) : cartEntries.length === 0 ? (
                <div className="border-t border-b border-[#2E2620]/20 py-10 text-center">
                  <p
                    className="text-xl italic text-[#2E2620]"
                    style={SERIF_STYLE}
                  >
                    Tu canasta aún está vacía
                  </p>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-[#2E2620]/70">
                    Explora el cronograma del horno o la carta filtrable para
                    separar tus hogazas antes de que se agoten.
                  </p>
                  <button
                    type="button"
                    onClick={() => addItem('pan-campesino')}
                    className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-[#2E2620] px-4 py-2 text-xs uppercase tracking-[0.12em] text-[#2E2620] transition-colors hover:bg-[#2E2620] hover:text-[#FBF7EE]"
                    style={MONO_STYLE}
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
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
                  {/* Lista de piezas */}
                  <ul className="divide-y divide-[#2E2620]/15 border-t border-b border-[#2E2620]/25">
                    {cartEntries.map(({ item, quantity }) => (
                      <li
                        key={item.id}
                        className="flex flex-col gap-2.5 py-3.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3
                              className="text-lg leading-snug text-[#2E2620]"
                              style={SERIF_STYLE}
                            >
                              {item.name}
                            </h3>
                            <p
                              className="mt-0.5 text-[11px] tabular-nums text-[#2E2620]/60"
                              style={MONO_STYLE}
                            >
                              {item.fermentation} · {formatSoles(item.price)} c/u
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="shrink-0 cursor-pointer p-1 text-[#2E2620]/50 transition-colors hover:text-[#8C531E]"
                            aria-label={`Eliminar ${item.name} de la canasta`}
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#2E2620]/40 bg-[#FBF7EE]">
                            <button
                              type="button"
                              onClick={() => decrementItem(item.id)}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-[#2E2620] transition-colors hover:bg-[#EDE4D3]"
                              aria-label={`Disminuir ${item.name}`}
                            >
                              <Minus className="h-3 w-3" strokeWidth={1.75} />
                            </button>
                            <span
                              className="min-w-7 border-x border-[#2E2620]/20 px-1.5 text-center text-xs font-medium tabular-nums"
                              style={MONO_STYLE}
                            >
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => addItem(item.id)}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-[#2E2620] transition-colors hover:bg-[#EDE4D3]"
                              aria-label={`Aumentar ${item.name}`}
                            >
                              <Plus className="h-3 w-3" strokeWidth={1.75} />
                            </button>
                          </div>

                          <span
                            className="text-sm font-medium tabular-nums text-[#2E2620]"
                            style={MONO_STYLE}
                          >
                            {formatSoles(item.price * quantity)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Sede de recojo */}
                  <fieldset>
                    <legend
                      className="text-[10px] uppercase tracking-[0.18em] text-[#2E2620]/70"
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
                            className={`cursor-pointer border p-2.5 text-left transition-colors ${
                              isSelected
                                ? 'border-[#2E2620] bg-[#2E2620] text-[#FBF7EE]'
                                : 'border-[#2E2620]/25 bg-transparent text-[#2E2620] hover:border-[#B67332] hover:bg-[#EDE4D3]/60'
                            }`}
                          >
                            <span className="block text-xs font-medium">
                              {branch.name}
                            </span>
                            <span
                              className={`mt-0.5 block text-[10px] ${
                                isSelected ? 'text-[#EDE4D3]/80' : 'text-[#2E2620]/60'
                              }`}
                            >
                              {branch.address}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Horario de recojo */}
                  <fieldset>
                    <legend
                      className="text-[10px] uppercase tracking-[0.18em] text-[#2E2620]/70"
                      style={MONO_STYLE}
                    >
                      2. Horario de recojo
                    </legend>
                    <div className="mt-2.5 grid grid-cols-5 border border-[#2E2620]/25">
                      {PICKUP_TIME_SLOTS.map((slot) => {
                        const isSelected = slot === pickupTime;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setPickupTime(slot)}
                            className={`cursor-pointer border-r border-[#2E2620]/20 py-2 text-center text-[11px] font-medium tabular-nums transition-colors last:border-r-0 ${
                              isSelected
                                ? 'bg-[#2E2620] text-[#FBF7EE]'
                                : 'bg-transparent text-[#2E2620] hover:bg-[#EDE4D3]'
                            }`}
                            style={MONO_STYLE}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Nombre para la bolsa */}
                  <div>
                    <label
                      htmlFor="chola-customer-name"
                      className="block text-[10px] uppercase tracking-[0.18em] text-[#2E2620]/70"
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
                      className="mt-2 w-full border-0 border-b border-[#2E2620] bg-[#EDE4D3]/35 px-3 py-2.5 text-sm text-[#2E2620] placeholder:text-[#2E2620]/40 focus:border-[#B67332] focus:outline-none"
                    />
                    {formError && (
                      <p className="mt-1.5 text-xs text-[#8C3B1E]" role="alert">
                        {formError}
                      </p>
                    )}
                  </div>
                </form>
              )}
            </div>

            {/* Footer fijo del drawer */}
            {!confirmation && cartEntries.length > 0 && (
              <div className="border-t-2 border-[#2E2620] bg-[#EDE4D3]/50 px-5 py-4 sm:px-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-[#2E2620]/80">
                    Total estimado en tienda
                  </span>
                  <span
                    className="text-xl font-semibold tabular-nums text-[#2E2620]"
                    style={MONO_STYLE}
                  >
                    {formatSoles(totalPrice)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#2E2620]/65">
                  Recojo en {selectedBranch} a las {pickupTime} · Pago al recoger.
                </p>
                <button
                  type="submit"
                  form="pickup-preorder-form"
                  className="mt-3.5 w-full cursor-pointer border border-[#2E2620] bg-[#2E2620] py-3 text-xs uppercase tracking-[0.16em] text-[#FBF7EE] transition-colors hover:border-[#8C531E] hover:bg-[#8C531E]"
                  style={MONO_STYLE}
                >
                  Confirmar pre-pedido
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* 6. FOOTER ALMANAQUE */}
      <footer
        id="sedes"
        className="scroll-mt-20 border-t-2 border-[#2E2620] bg-[#EDE4D3]/55 pt-14 pb-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-8 border-b border-[#2E2620]/20 pb-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-5">
              <p
                className="text-3xl italic text-[#2E2620] sm:text-4xl"
                style={SERIF_STYLE}
              >
                El Pan de la Chola
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#2E2620]/78">
                Panadería artesanal contemporánea de Lima. Masa madre de
                fermentación larga, harinas molidas en piedra, laminados a mano
                y café de especialidad de origen peruano.
              </p>
            </div>

            <div className="min-w-0 lg:col-span-7 lg:flex lg:items-end lg:justify-end">
              <div className="border-t border-b border-[#2E2620]/25 py-3 text-left lg:text-right">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[#8C531E]"
                  style={MONO_STYLE}
                >
                  Horarios de horno central
                </p>
                <p
                  className="mt-1 text-sm tabular-nums text-[#2E2620]"
                  style={MONO_STYLE}
                >
                  07:00 · 09:30 · 11:30 · 14:00 · 16:30
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[#2E2620]/15 border-b border-[#2E2620]/20 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
            {BRANCHES.map((branch, idx) => (
              <div
                key={branch.name}
                className={`py-6 sm:pr-6 ${
                  idx % 2 === 1 ? 'sm:border-l sm:border-[#2E2620]/15 sm:pl-6' : ''
                } ${idx >= 2 ? 'sm:border-t sm:border-[#2E2620]/15 lg:border-t-0' : ''} ${
                  idx > 0 ? 'lg:border-l lg:border-[#2E2620]/15 lg:pl-6' : ''
                }`}
              >
                <div className="flex items-center gap-1.5 text-[#8C531E]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  <span
                    className="text-[10px] uppercase tracking-[0.18em]"
                    style={MONO_STYLE}
                  >
                    Sede 0{idx + 1}
                  </span>
                </div>
                <h3
                  className="mt-1.5 text-xl italic text-[#2E2620]"
                  style={SERIF_STYLE}
                >
                  {branch.name}
                </h3>
                <p className="mt-1 text-sm text-[#2E2620]/85">{branch.address}</p>
                <p
                  className="mt-1.5 text-[11px] tabular-nums text-[#2E2620]/65"
                  style={MONO_STYLE}
                >
                  {branch.hours}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#2E2620]/70">
                  {branch.feature}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#2E2620]/65 sm:flex-row sm:items-center">
            <span style={MONO_STYLE}>
              El Pan de la Chola · Lima, Perú
            </span>
            <span className="italic" style={SERIF_STYLE}>
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PanDeLaCholaSite;
