'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Shirt,
  Truck,
  X,
} from 'lucide-react';

type GarmentId =
  | 'camisa'
  | 'saco'
  | 'terno'
  | 'vestido'
  | 'edredon'
  | 'abrigo';

type PickupWindowId = 'manana' | 'tarde';

interface GarmentItem {
  id: GarmentId;
  name: string;
  detail: string;
  unitPrice: number;
  category: string;
}

interface CareService {
  index: string;
  title: string;
  description: string;
  tag: string;
  note: string;
}

interface PickupWindowOption {
  id: PickupWindowId;
  label: string;
  hours: string;
}

const REFERENCE_CODE = 'CLP-SM-101';
const WHATSAPP_NUMBER = '51963395580';
const PHONE_DISPLAY = '+51 963 395 580';
const EMAIL = 'info@classicpremium.pe';
const WEBSITE_URL = 'https://classicpremium.pe';
const FLAGSHIP_ADDRESS =
  'Av. Ricardo Tizón y Bueno 580, Jesús María, Lima';
const SAMPLE_CONTACT_EMAIL = 'gatodurmiendo1342@gmail.com';
const MAX_PER_ITEM = 20;

const FONT_DISPLAY: React.CSSProperties = {
  fontFamily: 'var(--font-cormorant), Georgia, serif',
};

const FONT_BODY: React.CSSProperties = {
  fontFamily: 'var(--font-dm-sans), sans-serif',
};

const FONT_MONO: React.CSSProperties = {
  fontFamily: 'var(--font-mono), monospace',
};

const CARE_SERVICES: readonly CareService[] = [
  {
    index: '01',
    title: 'Lavado al seco',
    description:
      'Cuidado especializado para prendas delicadas, lana, seda y tejidos estructurados que exigen limpieza controlada y acabado en percha.',
    tag: 'PRENDAS DELICADAS',
    note: '48–72 h estimadas',
  },
  {
    index: '02',
    title: 'Camisería y sastrería',
    description:
      'Lavandería premium por prenda para camisas, blusas, sacos, blazers y ternos de dos piezas con planchado preciso y presentación impecable.',
    tag: 'POR PRENDA',
    note: 'Acabado en percha',
  },
  {
    index: '03',
    title: 'Edredones y ropa de cama',
    description:
      'Limpieza profunda para edredones, plumones y ropa de cama, preservando suavidad, volumen y frescura sin maltratar las fibras.',
    tag: 'ROPA DE CAMA',
    note: 'Higiene y cuidado textil',
  },
  {
    index: '04',
    title: 'Recojo y entrega en San Miguel',
    description:
      'Coordinación directa a domicilio en San Miguel desde nuestra tienda principal en Jesús María, en franjas de mañana o tarde.',
    tag: 'DELIVERY DISTRITAL',
    note: 'Franjas AM / PM',
  },
];

const GARMENT_ITEMS: readonly GarmentItem[] = [
  {
    id: 'camisa',
    name: 'Camisa / blusa',
    detail: 'Lavandería premium por prenda y planchado',
    unitPrice: 14,
    category: 'Camisería',
  },
  {
    id: 'saco',
    name: 'Saco o blazer',
    detail: 'Lavado al seco y vaporizado de hombros',
    unitPrice: 28,
    category: 'Sastrería',
  },
  {
    id: 'terno',
    name: 'Terno 2 piezas',
    detail: 'Saco y pantalón entregados en percha',
    unitPrice: 45,
    category: 'Sastrería',
  },
  {
    id: 'vestido',
    name: 'Vestido delicado',
    detail: 'Tratamiento al seco para telas finas',
    unitPrice: 38,
    category: 'Delicadas',
  },
  {
    id: 'edredon',
    name: 'Edredón 2 plazas',
    detail: 'Limpieza profunda de volumen y relleno',
    unitPrice: 55,
    category: 'Ropa de cama',
  },
  {
    id: 'abrigo',
    name: 'Abrigo',
    detail: 'Lana, paño o tejidos de invierno',
    unitPrice: 48,
    category: 'Delicadas',
  },
];

const PICKUP_WINDOWS: readonly PickupWindowOption[] = [
  { id: 'manana', label: 'Mañana', hours: '09:00–13:00' },
  { id: 'tarde', label: 'Tarde', hours: '14:00–18:00' },
];

const INITIAL_COUNTS: Record<GarmentId, number> = {
  camisa: 2,
  saco: 1,
  terno: 0,
  vestido: 0,
  edredon: 0,
  abrigo: 0,
};

const EMPTY_COUNTS: Record<GarmentId, number> = {
  camisa: 0,
  saco: 0,
  terno: 0,
  vestido: 0,
  edredon: 0,
  abrigo: 0,
};

const NAV_LINKS = [
  { label: 'Classic', href: '#inicio' },
  { label: 'Servicios', href: '#servicios' },
  { label: 'Recojo', href: '#recojo' },
  { label: 'Cobertura', href: '#cobertura' },
] as const;

const ATELIER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function formatSoles(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

export function ClassicLavanderiaProposal() {
  const [counts, setCounts] =
    useState<Record<GarmentId, number>>(INITIAL_COUNTS);
  const [pickupWindow, setPickupWindow] = useState<PickupWindowId>('manana');
  const [streetReference, setStreetReference] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(false);

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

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

  const totalPieces = useMemo(() => {
    return selectedItems.reduce((acc, item) => acc + item.quantity, 0);
  }, [selectedItems]);

  const subtotal = useMemo(() => {
    return selectedItems.reduce((acc, item) => acc + item.lineTotal, 0);
  }, [selectedItems]);

  const trimmedReference = streetReference.trim();

  const orderSummaryText = useMemo(() => {
    const windowText = `${selectedWindow.label} ${selectedWindow.hours}`;
    const locationLine = trimmedReference
      ? `San Miguel (${trimmedReference})`
      : 'San Miguel (por confirmar dirección exacta)';

    if (selectedItems.length === 0) {
      return [
        `Solicitud de recojo — Classic Lavandería Premium`,
        `Referencia: ${REFERENCE_CODE}`,
        `Zona: ${locationLine}`,
        `Franja preferida: ${windowText}`,
        `Detalle: Deseo coordinar recojo y confirmar tarifas vigentes.`,
        `Nota: Sujeto a confirmación de tarifa exacta y monto mínimo de delivery por tienda.`,
      ].join('\n');
    }

    const lines = selectedItems.map(
      (item) =>
        `- ${item.quantity} × ${item.name} (${formatSoles(item.lineTotal)} ref.)`
    );

    return [
      `Solicitud de recojo — Classic Lavandería Premium`,
      `Código de referencia: ${REFERENCE_CODE}`,
      `Zona: ${locationLine}`,
      `Franja preferida: ${windowText}`,
      ``,
      `Prendas estimadas (${totalPieces}):`,
      ...lines,
      ``,
      `Subtotal referencial: ${formatSoles(subtotal)}`,
      `Tiempo estimado: 48–72 h`,
      `Nota: Tarifas orientativas en S/. La tienda confirmará el importe exacto y si aplica monto mínimo de delivery en San Miguel.`,
    ].join('\n');
  }, [selectedItems, selectedWindow, subtotal, totalPieces, trimmedReference]);

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    orderSummaryText
  )}`;

  const mailtoHref = `mailto:${EMAIL}?subject=${encodeURIComponent(
    `Solicitud de recojo en San Miguel — ${REFERENCE_CODE}`
  )}&body=${encodeURIComponent(orderSummaryText)}`;

  function adjustCount(id: GarmentId, delta: number) {
    setCounts((prev) => {
      const nextValue = Math.min(MAX_PER_ITEM, Math.max(0, prev[id] + delta));
      if (nextValue === prev[id]) return prev;
      return { ...prev, [id]: nextValue };
    });
  }

  function handleReset() {
    setCounts(EMPTY_COUNTS);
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
        className="min-h-screen w-full overflow-x-clip bg-[#F8F7F4] text-[#1E293B] selection:bg-[#1E293B] selection:text-[#F8F7F4]"
      >
        {/* Ultra-light sticky atelier navbar */}
        <header className="sticky top-0 z-40 w-full border-b border-[#DFD7CA]/85 bg-[#F8F7F4]/92 backdrop-blur-md">
          <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-5 sm:px-8">
            <a
              href="#inicio"
              className="group flex shrink-0 flex-col leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E845E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F8F7F4]"
            >
              <span
                style={FONT_DISPLAY}
                className="text-[1.4rem] font-semibold tracking-[0.2em] text-[#1E293B]"
              >
                CLASSIC
              </span>
              <span
                style={FONT_MONO}
                className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-[#7D6543]"
              >
                Lavandería Premium
              </span>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-7 md:flex"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="relative py-1 text-[13px] font-medium tracking-[0.04em] text-[#475569] transition-colors hover:text-[#1E293B]"
                >
                  {link.label}
                </a>
              ))}
              <span className="h-4 w-px bg-[#DFD7CA]" aria-hidden="true" />
              <a
                href="#recojo"
                className="inline-flex items-center gap-2 border border-[#1E293B] px-4 py-2 text-[12px] font-medium uppercase tracking-[0.1em] text-[#1E293B] transition-colors hover:bg-[#1E293B] hover:text-[#F8F7F4]"
              >
                Estimar recojo
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="atelier-mobile-menu"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="inline-flex h-11 w-11 items-center justify-center border border-[#DFD7CA] text-[#1E293B] transition-colors hover:border-[#9E845E] md:hidden"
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
                id="atelier-mobile-menu"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: ATELIER_EASE }}
                className="overflow-hidden border-t border-[#DFD7CA] bg-[#F8F7F4] md:hidden"
              >
                <nav
                  aria-label="Menú móvil"
                  className="flex flex-col divide-y divide-[#DFD7CA]/80 px-5 py-2"
                >
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between py-4 text-[15px] font-medium text-[#1E293B]"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[#9E845E]"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                  <div className="py-4">
                    <p
                      style={FONT_MONO}
                      className="text-[11px] uppercase tracking-[0.14em] text-[#7D6543]"
                    >
                      Tienda principal · Jesús María
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#475569]">
                      {FLAGSHIP_ADDRESS}
                    </p>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileMenuOpen(false)}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 bg-[#1E293B] px-4 py-3 text-[13px] font-medium text-[#F8F7F4]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      WhatsApp {PHONE_DISPLAY}
                    </a>
                  </div>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* Bright calm textile hero */}
          <section className="mx-auto max-w-6xl px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-16">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: ATELIER_EASE }}
                className="min-w-0 lg:col-span-6"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-px w-8 shrink-0 bg-[#9E845E]"
                    aria-hidden="true"
                  />
                  <span
                    style={FONT_MONO}
                    className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#7D6543]"
                  >
                    San Miguel, Lima · Delivery
                  </span>
                </div>

                <h1
                  style={FONT_DISPLAY}
                  className="mt-5 text-[clamp(2.55rem,5.2vw,4.35rem)] font-medium leading-[1.03] tracking-[-0.02em] text-[#1E293B]"
                >
                  Cuidado{' '}
                  <span className="italic font-normal text-[#7D6543]">
                    impecable
                  </span>{' '}
                  de prendas con recojo a domicilio en San Miguel
                </h1>

                <p className="mt-6 max-w-xl text-[15px] leading-[1.7] text-[#475569] sm:text-[16px]">
                  Lavado al seco, camisería, sastrería y limpieza de edredones
                  con atención desde nuestra tienda principal en{' '}
                  <span className="font-medium text-[#1E293B]">
                    Av. Ricardo Tizón y Bueno 580, Jesús María
                  </span>
                  , y cobertura de recojo y entrega a domicilio en{' '}
                  <span className="font-medium text-[#1E293B]">San Miguel</span>
                  .
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                  <a
                    href="#recojo"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-[#1E293B] px-7 py-3.5 text-[13px] font-medium uppercase tracking-[0.1em] text-[#F8F7F4] transition-colors hover:bg-[#2E3C52]"
                  >
                    Calcular recojo
                    <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#servicios"
                    className="inline-flex min-h-[48px] items-center justify-center border-b border-[#9E845E] px-1 py-2 text-[14px] font-medium text-[#1E293B] transition-colors hover:text-[#7D6543] sm:justify-start"
                  >
                    Ver menú de cuidado
                  </a>
                </div>
              </motion.div>

              <motion.figure
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.08, ease: ATELIER_EASE }}
                className="min-w-0 lg:col-span-6"
              >
                <div className="border border-[#DFD7CA] bg-[#FFFFFF] p-2 sm:p-2.5">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EDE8DF]">
                    <img
                      src="/images/propuestas/classic-lavanderia.webp"
                      alt="Camisas blancas y sacos sastre colgados en perchas de latón dentro de un atelier textil luminoso"
                      className="h-full w-full object-cover object-center"
                      loading="eager"
                    />
                  </div>
                </div>
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 px-0.5">
                  <span
                    style={FONT_MONO}
                    className="text-[11px] uppercase tracking-[0.12em] text-[#7D6543]"
                  >
                    Atelier textil · Perchas y ropa de cama
                  </span>
                  <span
                    style={FONT_MONO}
                    className="text-[11px] tracking-[0.04em] text-[#475569]"
                  >
                    Jesús María → San Miguel
                  </span>
                </figcaption>
              </motion.figure>
            </div>

            {/* Quiet hairline baseline facts */}
            <div className="mt-12 grid grid-cols-1 divide-y divide-[#DFD7CA] border-y border-[#DFD7CA] sm:mt-16 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="flex items-center gap-3.5 py-4 sm:py-5 sm:pr-6">
                <Clock
                  className="h-4 w-4 shrink-0 text-[#9E845E]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p
                    style={FONT_MONO}
                    className="text-[11px] uppercase tracking-[0.12em] text-[#7D6543]"
                  >
                    Entrega estimada
                  </p>
                  <p className="mt-0.5 text-[14px] font-medium text-[#1E293B]">
                    48–72 h según prenda
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3.5 py-4 sm:px-6 sm:py-5">
                <Truck
                  className="h-4 w-4 shrink-0 text-[#9E845E]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p
                    style={FONT_MONO}
                    className="text-[11px] uppercase tracking-[0.12em] text-[#7D6543]"
                  >
                    Recojo y delivery
                  </p>
                  <p className="mt-0.5 text-[14px] font-medium text-[#1E293B]">
                    San Miguel, Lima
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3.5 py-4 sm:py-5 sm:pl-6">
                <Shirt
                  className="h-4 w-4 shrink-0 text-[#9E845E]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p
                    style={FONT_MONO}
                    className="text-[11px] uppercase tracking-[0.12em] text-[#7D6543]"
                  >
                    Coordinación directa
                  </p>
                  <a
                    href={`tel:+${WHATSAPP_NUMBER}`}
                    className="mt-0.5 block text-[14px] font-medium text-[#1E293B] transition-colors hover:text-[#7D6543]"
                  >
                    {PHONE_DISPLAY}
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Curated Care Menu — 4 hairline rows */}
          <section
            id="servicios"
            className="border-t border-[#DFD7CA] bg-[#F3F0EA]/45 py-16 sm:py-24"
          >
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, ease: ATELIER_EASE }}
                className="flex flex-col justify-between gap-4 pb-10 sm:flex-row sm:items-end sm:pb-12"
              >
                <div className="max-w-xl">
                  <p
                    style={FONT_MONO}
                    className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#7D6543]"
                  >
                    01 · Servicios
                  </p>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-2.5 text-[clamp(2rem,4vw,3.15rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[#1E293B]"
                  >
                    Menú de cuidado textil
                  </h2>
                </div>
                <p className="max-w-sm text-[14px] leading-relaxed text-[#475569]">
                  Procesos dedicados para prendas de vestir, sastrería fina y
                  ropa de cama con entrega a domicilio en San Miguel.
                </p>
              </motion.div>

              <div className="border-t border-[#DFD7CA]">
                {CARE_SERVICES.map((service, idx) => (
                  <motion.div
                    key={service.index}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.05,
                      ease: ATELIER_EASE,
                    }}
                    className="group grid grid-cols-1 gap-4 border-b border-[#DFD7CA] py-7 transition-colors hover:bg-[#F8F7F4]/85 sm:grid-cols-12 sm:items-center sm:gap-6 sm:px-3 sm:py-9"
                  >
                    <div className="flex items-baseline gap-4 sm:col-span-5">
                      <span
                        style={FONT_MONO}
                        className="shrink-0 text-[12px] font-medium tracking-[0.1em] text-[#7D6543]"
                      >
                        {service.index}
                      </span>
                      <h3
                        style={FONT_DISPLAY}
                        className="text-[1.7rem] font-medium leading-tight text-[#1E293B] sm:text-[2rem]"
                      >
                        {service.title}
                      </h3>
                    </div>

                    <p className="text-[14px] leading-[1.65] text-[#475569] sm:col-span-4">
                      {service.description}
                    </p>

                    <div className="flex items-center justify-between gap-4 sm:col-span-3 sm:flex-col sm:items-end sm:justify-center sm:gap-1.5 sm:text-right">
                      <div>
                        <p
                          style={FONT_MONO}
                          className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#7D6543]"
                        >
                          {service.tag}
                        </p>
                        <p className="mt-0.5 text-[13px] text-[#475569]">
                          {service.note}
                        </p>
                      </div>
                      <a
                        href="#recojo"
                        className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1E293B] underline-offset-4 transition-colors hover:text-[#7D6543] hover:underline"
                      >
                        Cotizar
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-[#9E845E]"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Interactive Garment & Duvet Pickup Estimator */}
          <section
            id="recojo"
            className="border-t border-[#DFD7CA] bg-[#F8F7F4] py-16 sm:py-24"
          >
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, ease: ATELIER_EASE }}
                className="flex flex-col justify-between gap-5 pb-10 lg:flex-row lg:items-end lg:pb-12"
              >
                <div className="max-w-xl">
                  <p
                    style={FONT_MONO}
                    className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#7D6543]"
                  >
                    02 · Recojo en San Miguel
                  </p>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-2.5 text-[clamp(2rem,4vw,3.15rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[#1E293B]"
                  >
                    Estima tu pedido de recojo
                  </h2>
                </div>
                <p className="max-w-md border-l-2 border-[#9E845E] pl-4 text-[13px] leading-relaxed text-[#475569]">
                  <strong className="font-medium text-[#1E293B]">
                    Tarifas referenciales (S/):
                  </strong>{' '}
                  precios orientativos para organizar tu recojo. El costo final
                  y un posible monto mínimo de delivery se confirman en tienda.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left: garment counters + pickup preferences */}
                <div className="min-w-0 lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-[#DFD7CA] pb-3">
                    <span
                      style={FONT_MONO}
                      className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#7D6543]"
                    >
                      Prendas y edredones
                    </span>
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={totalPieces === 0}
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#475569] transition-colors hover:text-[#1E293B] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Limpiar
                    </button>
                  </div>

                  <div className="divide-y divide-[#DFD7CA] border-b border-[#DFD7CA]">
                    {GARMENT_ITEMS.map((item) => {
                      const qty = counts[item.id];
                      const active = qty > 0;
                      return (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between gap-3 py-5 transition-colors sm:gap-5 ${
                            active ? 'bg-[#F3F0EA]/55 px-2.5 sm:px-3.5' : ''
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                              <h3 className="text-[15px] font-medium text-[#1E293B] sm:text-[16px]">
                                {item.name}
                              </h3>
                              <span
                                style={FONT_MONO}
                                className="text-[12px] tabular-nums text-[#7D6543]"
                              >
                                {formatSoles(item.unitPrice)} ref.
                              </span>
                            </div>
                            <p className="mt-1 text-[13px] leading-snug text-[#475569]">
                              {item.detail}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center border border-[#DFD7CA] bg-[#FFFFFF]">
                            <button
                              type="button"
                              onClick={() => adjustCount(item.id, -1)}
                              disabled={qty === 0}
                              aria-label={`Reducir ${item.name}`}
                              className="inline-flex h-10 w-10 items-center justify-center text-[#1E293B] transition-colors hover:bg-[#F3F0EA] disabled:cursor-not-allowed disabled:text-[#94A3B8] sm:h-11 sm:w-11"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span
                              style={FONT_MONO}
                              aria-live="polite"
                              className="flex h-10 w-9 items-center justify-center border-x border-[#DFD7CA] text-[14px] font-medium tabular-nums text-[#1E293B] sm:h-11 sm:w-10"
                            >
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustCount(item.id, 1)}
                              disabled={qty >= MAX_PER_ITEM}
                              aria-label={`Aumentar ${item.name}`}
                              className="inline-flex h-10 w-10 items-center justify-center text-[#1E293B] transition-colors hover:bg-[#F3F0EA] disabled:cursor-not-allowed disabled:text-[#94A3B8] sm:h-11 sm:w-11"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pickup window selector */}
                  <div className="mt-9">
                    <p
                      style={FONT_MONO}
                      className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#7D6543]"
                    >
                      Franja preferida de recojo · San Miguel
                    </p>
                    <div
                      role="group"
                      aria-label="Franja preferida de recojo en San Miguel"
                      className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"
                    >
                      {PICKUP_WINDOWS.map((option) => {
                        const isSelected = pickupWindow === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setPickupWindow(option.id)}
                            className={`flex min-h-[56px] items-center justify-between border px-4 py-3 text-left transition-colors ${
                              isSelected
                                ? 'border-[#1E293B] bg-[#1E293B] text-[#F8F7F4]'
                                : 'border-[#DFD7CA] bg-[#FFFFFF] text-[#1E293B] hover:border-[#9E845E]'
                            }`}
                          >
                            <span className="text-[14px] font-medium">
                              {option.label}
                            </span>
                            <span
                              style={FONT_MONO}
                              className={`text-[12px] tabular-nums ${
                                isSelected
                                  ? 'text-[#DFD7CA]'
                                  : 'text-[#475569]'
                              }`}
                            >
                              {option.hours}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional street / zone reference */}
                  <div className="mt-7">
                    <label
                      htmlFor="san-miguel-reference"
                      style={FONT_MONO}
                      className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#7D6543]"
                    >
                      Referencia de calle o zona en San Miguel (opcional)
                    </label>
                    <input
                      id="san-miguel-reference"
                      type="text"
                      value={streetReference}
                      onChange={(e) => setStreetReference(e.target.value)}
                      autoComplete="street-address"
                      maxLength={120}
                      placeholder="Ej. Av. La Marina cdra. 24, cerca al Parque Media Luna"
                      className="mt-2.5 w-full border border-[#DFD7CA] bg-[#FFFFFF] px-4 py-3.5 text-[14px] text-[#1E293B] placeholder:text-[#64748B] focus:border-[#1E293B] focus:outline-none focus:ring-1 focus:ring-[#1E293B]"
                    />
                  </div>
                </div>

                {/* Right: Sticky cotton claim ticket */}
                <aside
                  aria-label="Resumen del pedido estimado"
                  className="min-w-0 lg:sticky lg:top-[92px] lg:col-span-5"
                >
                  <div className="border border-[#DFD7CA] border-t-2 border-t-[#9E845E] bg-[#FFFFFF] p-5 sm:p-7">
                    <div className="flex items-start justify-between gap-4 border-b border-dashed border-[#DFD7CA] pb-5">
                      <div>
                        <p
                          style={FONT_MONO}
                          className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#7D6543]"
                        >
                          Resumen orientativo
                        </p>
                        <h3
                          style={FONT_DISPLAY}
                          className="mt-1 text-[1.75rem] font-medium leading-none text-[#1E293B]"
                        >
                          Orden de recojo
                        </h3>
                      </div>
                      <span
                        style={FONT_MONO}
                        className="shrink-0 border border-[#DFD7CA] bg-[#F8F7F4] px-2.5 py-1 text-[11px] font-medium tracking-[0.08em] text-[#1E293B]"
                      >
                        {REFERENCE_CODE}
                      </span>
                    </div>

                    {/* Selected items */}
                    <div className="py-5">
                      {selectedItems.length === 0 ? (
                        <p className="py-3 text-[14px] leading-relaxed text-[#475569]">
                          Aún no agregas prendas. Puedes seleccionar una o más
                          arriba, o enviar una consulta general de recojo en San
                          Miguel.
                        </p>
                      ) : (
                        <ul className="space-y-3">
                          {selectedItems.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-baseline justify-between gap-3 text-[14px]"
                            >
                              <span className="min-w-0 text-[#1E293B]">
                                <span
                                  style={FONT_MONO}
                                  className="mr-1.5 text-[12px] font-medium tabular-nums text-[#7D6543]"
                                >
                                  {item.quantity}×
                                </span>
                                {item.name}
                              </span>
                              <span
                                style={FONT_MONO}
                                className="shrink-0 text-[13px] tabular-nums text-[#475569]"
                              >
                                {formatSoles(item.lineTotal)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Meta details */}
                    <dl className="space-y-2.5 border-t border-dashed border-[#DFD7CA] py-4 text-[13px]">
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-[#475569]">Zona de recojo</dt>
                        <dd className="text-right font-medium text-[#1E293B]">
                          San Miguel
                          {trimmedReference ? ` · ${trimmedReference}` : ''}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-[#475569]">Franja preferida</dt>
                        <dd
                          style={FONT_MONO}
                          className="text-right text-[12px] font-medium tabular-nums text-[#1E293B]"
                        >
                          {selectedWindow.label} {selectedWindow.hours}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-[#475569]">Entrega estimada</dt>
                        <dd
                          style={FONT_MONO}
                          className="text-right text-[12px] font-medium text-[#1E293B]"
                        >
                          48–72 h
                        </dd>
                      </div>
                    </dl>

                    {/* Subtotal */}
                    <div className="border-t border-[#1E293B]/15 pt-4">
                      <div className="flex items-baseline justify-between gap-4">
                        <div>
                          <p className="text-[13px] font-medium text-[#1E293B]">
                            Subtotal referencial
                          </p>
                          <p className="text-[12px] text-[#475569]">
                            {totalPieces}{' '}
                            {totalPieces === 1 ? 'prenda' : 'prendas'}
                          </p>
                        </div>
                        <p
                          style={FONT_MONO}
                          aria-live="polite"
                          className="text-[1.65rem] font-medium tabular-nums tracking-[-0.02em] text-[#1E293B]"
                        >
                          {formatSoles(subtotal)}
                        </p>
                      </div>
                      <p className="mt-3 text-[12px] leading-relaxed text-[#475569]">
                        Tarifa orientativa en S/. La tienda confirmará el total
                        exacto y si aplica un monto mínimo de delivery antes del
                        recojo.
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-6 flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#1E293B] px-5 py-3 text-[13px] font-medium text-[#F8F7F4] transition-colors hover:bg-[#2E3C52]"
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            Resumen copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" aria-hidden="true" />
                            Copiar resumen del pedido
                          </>
                        )}
                      </button>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#1E293B] px-3 py-2.5 text-[13px] font-medium text-[#1E293B] transition-colors hover:bg-[#F3F0EA]"
                        >
                          <MessageCircle
                            className="h-4 w-4 shrink-0 text-[#7D6543]"
                            aria-hidden="true"
                          />
                          WhatsApp
                        </a>
                        <a
                          href={mailtoHref}
                          className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#DFD7CA] px-3 py-2.5 text-[13px] font-medium text-[#1E293B] transition-colors hover:border-[#9E845E] hover:bg-[#F3F0EA]"
                        >
                          <Mail
                            className="h-4 w-4 shrink-0 text-[#7D6543]"
                            aria-hidden="true"
                          />
                          Correo
                        </a>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowPreview((prev) => !prev)}
                        aria-expanded={showPreview}
                        className="mt-1 py-1.5 text-center text-[12px] font-medium text-[#475569] underline-offset-4 transition-colors hover:text-[#1E293B] hover:underline"
                      >
                        {showPreview
                          ? 'Ocultar texto del resumen'
                          : 'Ver texto listo para enviar'}
                      </button>

                      <AnimatePresence>
                        {showPreview && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25, ease: ATELIER_EASE }}
                            className="overflow-hidden"
                          >
                            <pre
                              style={FONT_MONO}
                              className="mt-1 whitespace-pre-wrap break-words border border-[#DFD7CA] bg-[#F8F7F4] p-3.5 text-[11px] leading-relaxed text-[#334155]"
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

          {/* Coverage & flagship store strip */}
          <section
            id="cobertura"
            className="bg-[#1E293B] py-16 text-[#F8F7F4] sm:py-20"
          >
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-8 sm:flex-row sm:items-end">
                <div>
                  <p
                    style={FONT_MONO}
                    className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C8B08A]"
                  >
                    03 · Cobertura y tienda
                  </p>
                  <h2
                    style={FONT_DISPLAY}
                    className="mt-2 text-[clamp(1.9rem,3.6vw,2.75rem)] font-medium leading-[1.1] text-[#F8F7F4]"
                  >
                    Atención en tienda y delivery en San Miguel
                  </h2>
                </div>
                <p className="max-w-sm text-[13px] leading-relaxed text-[#CBD5E1]">
                  Recepcionamos pedidos en nuestra sede principal de Jesús María
                  con recojo y entrega a domicilio en San Miguel.
                </p>
              </div>

              <div className="grid grid-cols-1 divide-y divide-white/15 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
                <div className="py-6 sm:pr-6 lg:border-r lg:border-white/15">
                  <p
                    style={FONT_MONO}
                    className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#C8B08A]"
                  >
                    <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                    Delivery destacado
                  </p>
                  <p className="mt-2.5 text-[16px] font-medium text-[#F8F7F4]">
                    San Miguel, Lima
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#CBD5E1]">
                    Recojo y entrega a domicilio previa coordinación de franja
                    AM o PM.
                  </p>
                </div>

                <div className="py-6 sm:pl-6 lg:border-r lg:border-white/15 lg:px-6">
                  <p
                    style={FONT_MONO}
                    className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#C8B08A]"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Tienda física principal
                  </p>
                  <p className="mt-2.5 text-[15px] font-medium leading-snug text-[#F8F7F4]">
                    {FLAGSHIP_ADDRESS}
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#CBD5E1]">
                    Con servicio de recojo y entrega a domicilio en San Miguel.
                  </p>
                </div>

                <div className="py-6 sm:border-t sm:border-white/15 sm:pr-6 lg:border-r lg:border-t-0 lg:border-white/15 lg:px-6">
                  <p
                    style={FONT_MONO}
                    className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#C8B08A]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Teléfono / WhatsApp
                  </p>
                  <a
                    href={`tel:+${WHATSAPP_NUMBER}`}
                    style={FONT_MONO}
                    className="mt-2.5 block text-[15px] font-medium text-[#F8F7F4] transition-colors hover:text-[#DFD7CA]"
                  >
                    {PHONE_DISPLAY}
                  </a>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-[13px] text-[#CBD5E1] underline underline-offset-4 transition-colors hover:text-[#F8F7F4]"
                  >
                    Escribir por WhatsApp
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div className="py-6 sm:border-t sm:border-white/15 sm:pl-6 lg:border-t-0">
                  <p
                    style={FONT_MONO}
                    className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#C8B08A]"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    Correo y sitio web
                  </p>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="mt-2.5 block break-all text-[14px] font-medium text-[#F8F7F4] transition-colors hover:text-[#DFD7CA]"
                  >
                    {EMAIL}
                  </a>
                  <a
                    href={WEBSITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-[13px] text-[#CBD5E1] underline underline-offset-4 transition-colors hover:text-[#F8F7F4]"
                  >
                    classicpremium.pe
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Footer with required pb-24 and discreet sample note */}
        <footer className="border-t border-[#DFD7CA] bg-[#F8F7F4] pb-24 pt-12">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-6 border-b border-[#DFD7CA] pb-8 md:flex-row md:items-center">
              <div>
                <p
                  style={FONT_DISPLAY}
                  className="text-[1.35rem] font-semibold tracking-[0.18em] text-[#1E293B]"
                >
                  CLASSIC LAVANDERÍA PREMIUM
                </p>
                <p className="mt-1.5 text-[13px] text-[#475569]">
                  {FLAGSHIP_ADDRESS} · Delivery en San Miguel
                </p>
              </div>
              <nav
                aria-label="Enlaces del pie de página"
                className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#475569]"
              >
                <a
                  href="#servicios"
                  className="transition-colors hover:text-[#1E293B]"
                >
                  Servicios
                </a>
                <a
                  href="#recojo"
                  className="transition-colors hover:text-[#1E293B]"
                >
                  Recojo
                </a>
                <a
                  href="#cobertura"
                  className="transition-colors hover:text-[#1E293B]"
                >
                  Cobertura
                </a>
                <a
                  href={WEBSITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#1E293B]"
                >
                  Sitio oficial
                </a>
              </nav>
            </div>

            <p className="mt-6 text-[12px] leading-relaxed text-[#475569]">
              Muestra web inicial preparada para Classic Lavandería Premium
              (San Miguel) · ¿Deseas la versión completa con mayor diseño,
              animaciones e impacto? Escribe a{' '}
              <a
                href={`mailto:${SAMPLE_CONTACT_EMAIL}`}
                className="break-all font-medium text-[#1E293B] underline decoration-[#9E845E] underline-offset-4 transition-colors hover:text-[#7D6543]"
              >
                {SAMPLE_CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
